import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Initialize server-side Gemini client
const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const GEMINI_MODEL = 'gemini-helium';

// -----------------------------------------------------------------------------
// Server-side persistent store (scrypt password hashes + per-user records)
// -----------------------------------------------------------------------------

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // saltHex:derivedHex
  goalSummary: string;
  riskDefault: 'Low' | 'Moderate' | 'High';
  currency: 'INR' | 'USD' | 'EUR' | 'GBP';
  createdAt: string;
  resetCodeHash?: string;
  resetCodeExpiresAt?: number;
}

interface StoredDecision {
  id: string;
  userId: string;
  title: string;
  category: string;
  createdAt: string;
  updatedAt: string;
  notes: string;
  input: Record<string, unknown>;
  analysis: Record<string, unknown>;
}

interface StoredScenario {
  id: string;
  userId: string;
  title: string;
  category: string;
  createdAt: string;
  variables: Record<string, unknown>;
  mathSummary: Record<string, unknown>;
  aiEstimate?: Record<string, unknown> | null;
}

interface PersistedDatabase {
  users: StoredUser[];
  decisions: StoredDecision[];
  scenarios: StoredScenario[];
}

const DATA_DIR = path.resolve(__dirname, '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

function loadStore(): PersistedDatabase {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedDatabase>;
      return {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        decisions: Array.isArray(parsed.decisions) ? parsed.decisions : [],
        scenarios: Array.isArray(parsed.scenarios) ? parsed.scenarios : [],
      };
    }
  } catch (err) {
    console.error('Could not load local store, starting fresh:', err);
  }
  return { users: [], decisions: [], scenarios: [] };
}

let db: PersistedDatabase = loadStore();

function saveStore() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = path.resolve(DATA_DIR, `store.${process.pid}.tmp`);
    fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    console.error('Failed to persist store:', err);
  }
}

// In-memory bearer sessions: sha256(token) -> { userId, expiresAt }
const sessions = new Map<string, { userId: string; expiresAt: number }>();
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function issueSession(userId: string): string {
  const token = crypto.randomBytes(32).toString('base64url');
  sessions.set(hashToken(token), {
    userId,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return token;
}

function publicUser(user: StoredUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    goalSummary: user.goalSummary,
    riskDefault: user.riskDefault,
    currency: user.currency,
    createdAt: user.createdAt,
  };
}

interface AuthedRequest extends Request {
  authUser?: StoredUser;
  authTokenHash?: string;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication token missing.' });
    return;
  }
  const tokenHash = hashToken(token);
  const session = sessions.get(tokenHash);
  if (!session || session.expiresAt < Date.now()) {
    sessions.delete(tokenHash);
    res.status(401).json({ error: 'Session expired. Please log in again.' });
    return;
  }
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) {
    sessions.delete(tokenHash);
    res.status(401).json({ error: 'Account not found.' });
    return;
  }
  req.authUser = user;
  req.authTokenHash = tokenHash;
  next();
}

// Lightweight per-IP rate limiter for AI endpoints
const aiHits = new Map<string, number[]>();
function aiRateLimit(req: Request, res: Response, next: NextFunction) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const windowMs = 60_000;
  const maxPerMin = 20;
  const prev = (aiHits.get(key) || []).filter((t) => now - t < windowMs);
  if (prev.length >= maxPerMin) {
    res.status(429).json({ error: 'Too many AI requests. Please wait a minute and try again.' });
    return;
  }
  prev.push(now);
  aiHits.set(key, prev);
  next();
}

// -----------------------------------------------------------------------------
// Validation Schemas
// -----------------------------------------------------------------------------

const signupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160).transform((s) => s.toLowerCase()),
  password: z.string().min(8).max(128),
  goalSummary: z.string().trim().max(240).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(160).transform((s) => s.toLowerCase()),
  password: z.string().min(1).max(128),
});

const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  goalSummary: z.string().trim().max(240).optional(),
  riskDefault: z.enum(['Low', 'Moderate', 'High']).optional(),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP']).optional(),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(160).transform((s) => s.toLowerCase()),
});

const resetPasswordSchema = z.object({
  email: z.string().trim().email().max(160).transform((s) => s.toLowerCase()),
  code: z.string().trim().min(6).max(10),
  newPassword: z.string().min(8).max(128),
});

const analyzeDecisionSchema = z.object({
  question: z.string().trim().min(5).max(400),
  category: z.enum([
    'Career',
    'Education',
    'Finance',
    'Business',
    'Relocation',
    'Personal Development',
    'Lifestyle',
    'Relationships',
  ]),
  options: z.array(z.string().trim().min(1).max(200)).min(2).max(5),
  currentSituation: z.string().trim().min(5).max(1200),
  mainObjective: z.string().trim().min(3).max(400),
  budget: z.string().trim().max(120).optional().default('Not specified'),
  timeAvailable: z.string().trim().max(120).optional().default('Not specified'),
  riskTolerance: z.enum(['Low', 'Moderate', 'High']),
  horizon: z.enum(['Short-term (< 1 year)', 'Medium-term (1–3 years)', 'Long-term (3+ years)']),
  additionalGoals: z.string().trim().max(600).optional().default(''),
});

const whatIfSchema = z.object({
  title: z.string().trim().min(3).max(200),
  category: z.string().trim().min(2).max(60),
  variablesSummary: z.string().trim().min(5).max(1000),
  mathSummary: z.string().trim().min(5).max(1000),
});

const careerRoadmapSchema = z.object({
  currentRole: z.string().trim().min(2).max(120),
  targetRole: z.string().trim().min(2).max(120),
  currentSkills: z.string().trim().min(2).max(500),
  timeframeMonths: z.number().int().min(3).max(60),
  weeklyHours: z.number().int().min(2).max(50),
  educationBackground: z.string().trim().max(200).optional().default(''),
  location: z.string().trim().max(120).optional().default('India'),
});

const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().trim().min(1).max(3000),
      }),
    )
    .min(1)
    .max(24),
  contextSummary: z.string().trim().max(1200).optional(),
});

const saveDecisionSchema = z.object({
  title: z.string().trim().min(2).max(240),
  category: z.string().trim().min(2).max(60),
  notes: z.string().max(4000).optional().default(''),
  input: z.record(z.string(), z.unknown()),
  analysis: z.record(z.string(), z.unknown()),
});

const updateDecisionSchema = z.object({
  title: z.string().trim().min(2).max(240).optional(),
  notes: z.string().max(4000).optional(),
});

const saveScenarioSchema = z.object({
  title: z.string().trim().min(2).max(200),
  category: z.string().trim().min(2).max(60),
  variables: z.record(z.string(), z.unknown()),
  mathSummary: z.record(z.string(), z.unknown()),
  aiEstimate: z.record(z.string(), z.unknown()).nullable().optional(),
});

// -----------------------------------------------------------------------------
// JSON Extraction & Gemini Helper
// -----------------------------------------------------------------------------

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|PERMISSION_DENIED|401|403/i.test(raw)) {
    return {
      status: 502,
      message: 'The AI service rejected the request. Please check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429|quota/i.test(raw)) {
    return {
      status: 429,
      message: 'AI usage limit reached right now. Please try again shortly or review your billing quota in Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: 'Could not complete the AI analysis right now. Please try again.',
  };
}

function safeParseJson(text: string | undefined): unknown {
  if (!text) return null;
  const trimmed = text.trim();
  const withoutFence = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
  return JSON.parse(withoutFence);
}

// -----------------------------------------------------------------------------
// Express App
// -----------------------------------------------------------------------------

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '1mb' }));

// Security headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Health endpoint
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(ai) });
});

// --- Auth Routes ---

app.post('/api/auth/signup', (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a valid name, email, and password (minimum 8 characters).' });
    return;
  }
  const { name, email, password, goalSummary } = parsed.data;
  if (db.users.some((u) => u.email === email)) {
    res.status(409).json({ error: 'An account with this email already exists. Please log in instead.' });
    return;
  }
  const user: StoredUser = {
    id: crypto.randomUUID(),
    name,
    email,
    passwordHash: hashPassword(password),
    goalSummary: goalSummary || 'Clarity across career, financial, and personal decisions',
    riskDefault: 'Moderate',
    currency: 'INR',
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  saveStore();
  const token = issueSession(user.id);
  res.status(201).json({ token, user: publicUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email and password.' });
    return;
  }
  const { email, password } = parsed.data;
  const user = db.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: 'Incorrect email or password.' });
    return;
  }
  const token = issueSession(user.id);
  res.json({ token, user: publicUser(user) });
});

app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
  if (req.authTokenHash) {
    sessions.delete(req.authTokenHash);
  }
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
  res.json({ user: publicUser(req.authUser!) });
});

app.patch('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid profile fields.' });
    return;
  }
  const user = req.authUser!;
  if (parsed.data.name !== undefined) user.name = parsed.data.name;
  if (parsed.data.goalSummary !== undefined) user.goalSummary = parsed.data.goalSummary;
  if (parsed.data.riskDefault !== undefined) user.riskDefault = parsed.data.riskDefault;
  if (parsed.data.currency !== undefined) user.currency = parsed.data.currency;
  saveStore();
  res.json({ user: publicUser(user) });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const parsed = forgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  const user = db.users.find((u) => u.email === parsed.data.email);
  if (!user) {
    // Generic message so account existence isn't leaked blindly
    res.json({
      message: 'If an account matches that email, a one-time reset code has been generated.',
      previewResetCode: null,
    });
    return;
  }
  const code = String(crypto.randomInt(100000, 999999));
  user.resetCodeHash = hashToken(code);
  user.resetCodeExpiresAt = Date.now() + 15 * 60_000;
  saveStore();
  res.json({
    message: 'Reset code generated (valid for 15 minutes). Because email delivery is not connected in local preview mode, your code is shown below.',
    previewResetCode: code,
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide your email, 6-digit code, and a new password (minimum 8 characters).' });
    return;
  }
  const { email, code, newPassword } = parsed.data;
  const user = db.users.find((u) => u.email === email);
  if (!user || !user.resetCodeHash || !user.resetCodeExpiresAt || user.resetCodeExpiresAt < Date.now()) {
    res.status(400).json({ error: 'Invalid or expired reset code.' });
    return;
  }
  const expected = Buffer.from(user.resetCodeHash, 'hex');
  const provided = Buffer.from(hashToken(code), 'hex');
  if (expected.length !== provided.length || !crypto.timingSafeEqual(expected, provided)) {
    res.status(400).json({ error: 'Invalid or expired reset code.' });
    return;
  }
  user.passwordHash = hashPassword(newPassword);
  delete user.resetCodeHash;
  delete user.resetCodeExpiresAt;
  // Invalidate existing sessions for this user
  for (const [key, sess] of sessions.entries()) {
    if (sess.userId === user.id) sessions.delete(key);
  }
  saveStore();
  res.json({ message: 'Password updated successfully. You can now log in with your new password.' });
});

app.delete('/api/auth/account', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.authUser!.id;
  db.users = db.users.filter((u) => u.id !== userId);
  db.decisions = db.decisions.filter((d) => d.userId !== userId);
  db.scenarios = db.scenarios.filter((s) => s.userId !== userId);
  for (const [key, sess] of sessions.entries()) {
    if (sess.userId === userId) sessions.delete(key);
  }
  saveStore();
  res.json({ ok: true });
});

// --- Decisions CRUD ---

app.get('/api/decisions', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.authUser!.id;
  const items = db.decisions
    .filter((d) => d.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ decisions: items });
});

app.post('/api/decisions', requireAuth, (req: AuthedRequest, res) => {
  const parsed = saveDecisionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid decision payload.' });
    return;
  }
  const now = new Date().toISOString();
  const item: StoredDecision = {
    id: crypto.randomUUID(),
    userId: req.authUser!.id,
    title: parsed.data.title,
    category: parsed.data.category,
    notes: parsed.data.notes,
    input: parsed.data.input,
    analysis: parsed.data.analysis,
    createdAt: now,
    updatedAt: now,
  };
  db.decisions.push(item);
  saveStore();
  res.status(201).json({ decision: item });
});

app.patch('/api/decisions/:id', requireAuth, (req: AuthedRequest, res) => {
  const parsed = updateDecisionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid update payload.' });
    return;
  }
  const item = db.decisions.find((d) => d.id === req.params.id && d.userId === req.authUser!.id);
  if (!item) {
    res.status(404).json({ error: 'Decision not found.' });
    return;
  }
  if (parsed.data.title !== undefined) item.title = parsed.data.title;
  if (parsed.data.notes !== undefined) item.notes = parsed.data.notes;
  item.updatedAt = new Date().toISOString();
  saveStore();
  res.json({ decision: item });
});

app.delete('/api/decisions/:id', requireAuth, (req: AuthedRequest, res) => {
  const before = db.decisions.length;
  db.decisions = db.decisions.filter((d) => !(d.id === req.params.id && d.userId === req.authUser!.id));
  if (db.decisions.length === before) {
    res.status(404).json({ error: 'Decision not found.' });
    return;
  }
  saveStore();
  res.json({ ok: true });
});

// --- Saved Scenarios CRUD ---

app.get('/api/scenarios', requireAuth, (req: AuthedRequest, res) => {
  const userId = req.authUser!.id;
  const items = db.scenarios
    .filter((s) => s.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ scenarios: items });
});

app.post('/api/scenarios', requireAuth, (req: AuthedRequest, res) => {
  const parsed = saveScenarioSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid scenario payload.' });
    return;
  }
  const item: StoredScenario = {
    id: crypto.randomUUID(),
    userId: req.authUser!.id,
    title: parsed.data.title,
    category: parsed.data.category,
    variables: parsed.data.variables,
    mathSummary: parsed.data.mathSummary,
    aiEstimate: parsed.data.aiEstimate ?? null,
    createdAt: new Date().toISOString(),
  };
  db.scenarios.push(item);
  saveStore();
  res.status(201).json({ scenario: item });
});

app.delete('/api/scenarios/:id', requireAuth, (req: AuthedRequest, res) => {
  const before = db.scenarios.length;
  db.scenarios = db.scenarios.filter((s) => !(s.id === req.params.id && s.userId === req.authUser!.id));
  if (db.scenarios.length === before) {
    res.status(404).json({ error: 'Scenario not found.' });
    return;
  }
  saveStore();
  res.json({ ok: true });
});

// --- Gemini AI Routes ---

app.post('/api/ai/analyze-decision', aiRateLimit, async (req, res) => {
  if (!ai) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }
  const parsed = analyzeDecisionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete the decision question, at least two options, current situation, and main objective.' });
    return;
  }

  const d = parsed.data;
  const prompt = [
    `Decision Question: ${d.question}`,
    `Category: ${d.category}`,
    `Options to compare:\n${d.options.map((opt, i) => `  - Option ${String.fromCharCode(65 + i)}: ${opt}`).join('\n')}`,
    `Current Situation: ${d.currentSituation}`,
    `Main Objective: ${d.mainObjective}`,
    `Available Budget: ${d.budget}`,
    `Time Available: ${d.timeAvailable}`,
    `Risk Tolerance: ${d.riskTolerance}`,
    `Goal Horizon: ${d.horizon}`,
    d.additionalGoals ? `Additional Short/Long-term Goals: ${d.additionalGoals}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const analysisSchema = {
    type: 'object',
    properties: {
      overview: {
        type: 'object',
        properties: {
          summary: { type: 'string' },
          coreTension: { type: 'string' },
          professionalAdviceNotice: { type: 'string' },
        },
        required: ['summary', 'coreTension', 'professionalAdviceNotice'],
      },
      options: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            label: { type: 'string' },
            name: { type: 'string' },
            advantages: { type: 'array', items: { type: 'string' } },
            disadvantages: { type: 'array', items: { type: 'string' } },
            financialImplications: { type: 'string' },
            timeRequirements: { type: 'string' },
            opportunities: { type: 'array', items: { type: 'string' } },
            risks: { type: 'array', items: { type: 'string' } },
            scores: {
              type: 'object',
              properties: {
                alignment: { type: 'number' },
                feasibility: { type: 'number' },
                financialStability: { type: 'number' },
                growthPotential: { type: 'number' },
                flexibility: { type: 'number' },
                riskLevel: { type: 'number' },
              },
              required: ['alignment', 'feasibility', 'financialStability', 'growthPotential', 'flexibility', 'riskLevel'],
            },
          },
          required: ['label', 'name', 'advantages', 'disadvantages', 'financialImplications', 'timeRequirements', 'opportunities', 'risks', 'scores'],
        },
      },
      scenarios: {
        type: 'object',
        properties: {
          bestCase: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              timeframe: { type: 'string' },
              description: { type: 'string' },
              keyDrivers: { type: 'array', items: { type: 'string' } },
            },
            required: ['title', 'timeframe', 'description', 'keyDrivers'],
          },
          expected: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              timeframe: { type: 'string' },
              description: { type: 'string' },
              keyDrivers: { type: 'array', items: { type: 'string' } },
            },
            required: ['title', 'timeframe', 'description', 'keyDrivers'],
          },
          worstCase: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              timeframe: { type: 'string' },
              description: { type: 'string' },
              keyDrivers: { type: 'array', items: { type: 'string' } },
            },
            required: ['title', 'timeframe', 'description', 'keyDrivers'],
          },
        },
        required: ['bestCase', 'expected', 'worstCase'],
      },
      riskAnalysis: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            risk: { type: 'string' },
            optionAffected: { type: 'string' },
            likelihood: { type: 'string' },
            impact: { type: 'string' },
            mitigation: { type: 'string' },
          },
          required: ['risk', 'optionAffected', 'likelihood', 'impact', 'mitigation'],
        },
      },
      opportunityAnalysis: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            optionName: { type: 'string' },
            opportunity: { type: 'string' },
            unlockCondition: { type: 'string' },
          },
          required: ['optionName', 'opportunity', 'unlockCondition'],
        },
      },
      personalisedInsights: {
        type: 'array',
        items: { type: 'string' },
      },
      guidance: {
        type: 'object',
        properties: {
          moreAlignedOption: { type: 'string' },
          reasoning: { type: 'string' },
          keyTradeoff: { type: 'string' },
          suggestedNextStep: { type: 'string' },
          uncertaintyDisclaimer: { type: 'string' },
        },
        required: ['moreAlignedOption', 'reasoning', 'keyTradeoff', 'suggestedNextStep', 'uncertaintyDisclaimer'],
      },
      riskVsOpportunity: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            optionName: { type: 'string' },
            riskScore: { type: 'number' },
            opportunityScore: { type: 'number' },
            note: { type: 'string' },
          },
          required: ['optionName', 'riskScore', 'opportunityScore', 'note'],
        },
      },
    },
    required: ['overview', 'options', 'scenarios', 'riskAnalysis', 'opportunityAnalysis', 'personalisedInsights', 'guidance', 'riskVsOpportunity'],
  };

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction:
        'You are Decision Mirror, a calm, analytical, responsible decision-support specialist. ' +
        'Analyze the user\'s options fairly and deeply without making the decision for them. ' +
        'Never pretend that uncertain future outcomes are guaranteed. ' +
        'Keep all numeric scores between 1 and 100 as illustrative qualitative estimates (higher riskLevel means higher risk; higher alignment/feasibility/financialStability/growthPotential/flexibility/opportunityScore means stronger). ' +
        'Provide balanced advantages, disadvantages, risks, hidden opportunities, and personalised insights tied to the user\'s stated budget, time, horizon, and risk tolerance. ' +
        'In professionalAdviceNotice, if the topic touches medical, legal, or high-stakes finance/investing, clearly encourage consulting a qualified licensed professional; otherwise give a concise reminder that AI analyses support reflection rather than guarantee outcomes.',
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: analysisSchema,
      },
    });

    const parsedOutput = safeParseJson(interaction.output_text);
    if (!parsedOutput || typeof parsedOutput !== 'object') {
      res.status(502).json({ error: 'Received an unexpected format from the AI service. Please try again.' });
      return;
    }
    res.json({ analysis: parsedOutput, generatedAt: new Date().toISOString() });
  } catch (err) {
    console.error('Decision analysis error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/ai/what-if-insights', aiRateLimit, async (req, res) => {
  if (!ai) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }
  const parsed = whatIfSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide valid scenario details.' });
    return;
  }

  const schema = {
    type: 'object',
    properties: {
      qualitativeOutlook: { type: 'string' },
      keyLevers: { type: 'array', items: { type: 'string' } },
      blindSpots: { type: 'array', items: { type: 'string' } },
      upsideFactors: { type: 'array', items: { type: 'string' } },
      suggestedExperiment: { type: 'string' },
      estimateDisclaimer: { type: 'string' },
    },
    required: ['qualitativeOutlook', 'keyLevers', 'blindSpots', 'upsideFactors', 'suggestedExperiment', 'estimateDisclaimer'],
  };

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction:
        'You provide concise qualitative commentary alongside deterministic mathematical scenario projections. ' +
        'Do NOT recalculate or contradict the math figures given; instead explain real-world factors, blind spots, leverage points, and small testable experiments. ' +
        'Always label insights clearly as qualitative estimates, never guaranteed predictions.',
      input: `Scenario: ${parsed.data.title} (${parsed.data.category})\nVariables: ${parsed.data.variablesSummary}\nMathematical Projection Summary: ${parsed.data.mathSummary}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    });
    const out = safeParseJson(interaction.output_text);
    res.json({ aiEstimate: out });
  } catch (err) {
    console.error('What-if insight error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/ai/career-roadmap', aiRateLimit, async (req, res) => {
  if (!ai) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }
  const parsed = careerRoadmapSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete your current role, target role, skills, timeframe, and weekly hours.' });
    return;
  }

  const schema = {
    type: 'object',
    properties: {
      transitionSummary: { type: 'string' },
      roleComparison: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            dimension: { type: 'string' },
            currentRole: { type: 'string' },
            targetRole: { type: 'string' },
          },
          required: ['dimension', 'currentRole', 'targetRole'],
        },
      },
      skillsGap: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            skill: { type: 'string' },
            priority: { type: 'string' },
            currentLevelEstimate: { type: 'number' },
            targetLevel: { type: 'number' },
            howToBuild: { type: 'string' },
          },
          required: ['skill', 'priority', 'currentLevelEstimate', 'targetLevel', 'howToBuild'],
        },
      },
      educationRequirements: { type: 'array', items: { type: 'string' } },
      growthPossibilities: { type: 'array', items: { type: 'string' } },
      salaryRangeNote: { type: 'string' },
      roadmapPhases: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            phase: { type: 'string' },
            duration: { type: 'string' },
            focus: { type: 'string' },
            milestones: { type: 'array', items: { type: 'string' } },
          },
          required: ['phase', 'duration', 'focus', 'milestones'],
        },
      },
    },
    required: [
      'transitionSummary',
      'roleComparison',
      'skillsGap',
      'educationRequirements',
      'growthPossibilities',
      'salaryRangeNote',
      'roadmapPhases',
    ],
  };

  const d = parsed.data;
  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction:
        'You are a practical career strategist for Decision Mirror. Create an actionable, realistic career comparison, skills gap breakdown (scores 1–100 as illustrative estimates), education/certification options, growth paths, and phased learning roadmap. ' +
        'For salary ranges, explicitly note that figures are broad illustrative market estimates that vary heavily by company, experience, and region—never present them as guaranteed compensation.',
      input:
        `Current Role: ${d.currentRole}\n` +
        `Target Role: ${d.targetRole}\n` +
        `Current Skills: ${d.currentSkills}\n` +
        `Education Background: ${d.educationBackground || 'Not specified'}\n` +
        `Region/Market: ${d.location}\n` +
        `Target Timeframe: ${d.timeframeMonths} months\n` +
        `Weekly Study/Practice Budget: ${d.weeklyHours} hours/week`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    });
    const out = safeParseJson(interaction.output_text);
    res.json({ roadmap: out });
  } catch (err) {
    console.error('Career roadmap error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/ai/chat', aiRateLimit, async (req, res) => {
  if (!ai) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please send a non-empty message.' });
    return;
  }

  const systemInstruction =
    'You are the Decision Mirror assistant — thoughtful, calm, clear, and practical. ' +
    'Your role: (1) Ask 1–2 meaningful follow-up questions that sharpen the user\'s thinking; ' +
    '(2) Explain complex tradeoffs in plain everyday language; ' +
    '(3) Suggest alternative options the user may not have considered; ' +
    '(4) Never claim uncertain future outcomes are guaranteed; ' +
    '(5) For medical, legal, or high-stakes financial decisions, provide general educational framing and encourage qualified professional advice.' +
    (parsed.data.contextSummary ? `\n\nActive user context: ${parsed.data.contextSummary}` : '');

  const conversationText = parsed.data.messages
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
    .join('\n\n');

  try {
    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: systemInstruction,
      input: conversationText,
      store: false,
    });
    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'The assistant returned an empty response. Please try again.' });
      return;
    }
    res.json({ reply });
  } catch (err) {
    console.error('Chat error:', err);
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// -----------------------------------------------------------------------------
// Static Assets / Vite Dev Middleware
// -----------------------------------------------------------------------------

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Decision Mirror server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Decision Mirror server:', err);
  process.exit(1);
});

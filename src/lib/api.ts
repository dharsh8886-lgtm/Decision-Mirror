import type {
  CareerRoadmap,
  DecisionAnalysis,
  DecisionInput,
  DecisionRecord,
  SavedScenario,
  UserProfile,
  WhatIfAIEstimate,
} from '../types/decision';

// Auth bearer token is kept strictly in JS memory (never localStorage/sessionStorage)
let authToken: string | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  const response = await fetch(path, { ...init, headers });
  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const message =
      payload && typeof payload === 'object' && 'error' in payload && typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : `Request failed (${response.status}). Please try again.`;
    throw new Error(message);
  }
  return payload as T;
}

export const api = {
  health: () => apiRequest<{ ok: boolean; aiConfigured: boolean }>('/api/health'),

  // Auth
  signup: (body: { name: string; email: string; password: string; goalSummary?: string }) =>
    apiRequest<{ token: string; user: UserProfile }>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  logout: () => apiRequest<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  me: () => apiRequest<{ user: UserProfile }>('/api/auth/me'),

  updateProfile: (body: Partial<Pick<UserProfile, 'name' | 'goalSummary' | 'riskDefault' | 'currency'>>) =>
    apiRequest<{ user: UserProfile }>('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  forgotPassword: (email: string) =>
    apiRequest<{ message: string; previewResetCode: string | null }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (body: { email: string; code: string; newPassword: string }) =>
    apiRequest<{ message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  deleteAccount: () => apiRequest<{ ok: boolean }>('/api/auth/account', { method: 'DELETE' }),

  // Decisions CRUD
  listDecisions: () => apiRequest<{ decisions: DecisionRecord[] }>('/api/decisions'),

  saveDecision: (body: {
    title: string;
    category: string;
    notes?: string;
    input: DecisionInput;
    analysis: DecisionAnalysis;
  }) =>
    apiRequest<{ decision: DecisionRecord }>('/api/decisions', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  updateDecision: (id: string, body: { title?: string; notes?: string }) =>
    apiRequest<{ decision: DecisionRecord }>(`/api/decisions/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  deleteDecision: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/decisions/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Scenarios CRUD
  listScenarios: () => apiRequest<{ scenarios: SavedScenario[] }>('/api/scenarios'),

  saveScenario: (body: {
    title: string;
    category: string;
    variables: Record<string, string | number>;
    mathSummary: Record<string, string | number>;
    aiEstimate?: WhatIfAIEstimate | null;
  }) =>
    apiRequest<{ scenario: SavedScenario }>('/api/scenarios', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  deleteScenario: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/scenarios/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // AI endpoints
  analyzeDecision: (input: DecisionInput) =>
    apiRequest<{ analysis: DecisionAnalysis; generatedAt: string }>('/api/ai/analyze-decision', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  getWhatIfInsights: (body: {
    title: string;
    category: string;
    variablesSummary: string;
    mathSummary: string;
  }) =>
    apiRequest<{ aiEstimate: WhatIfAIEstimate }>('/api/ai/what-if-insights', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getCareerRoadmap: (body: {
    currentRole: string;
    targetRole: string;
    currentSkills: string;
    timeframeMonths: number;
    weeklyHours: number;
    educationBackground?: string;
    location?: string;
  }) =>
    apiRequest<{ roadmap: CareerRoadmap }>('/api/ai/career-roadmap', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  chat: (body: { messages: Array<{ role: 'user' | 'assistant'; text: string }>; contextSummary?: string }) =>
    apiRequest<{ reply: string }>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
};

import { useState, useEffect } from 'react';
import { X, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { api, setAuthToken } from '../lib/api';
import type { UserProfile } from '../types/decision';
import { BrandMark } from './BrandMark';

type AuthMode = 'login' | 'signup' | 'forgot' | 'reset';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: 'login' | 'signup';
  onClose: () => void;
  onAuthenticated: (user: UserProfile) => void;
  onExploreDemo: () => void;
}

export function AuthModal({
  isOpen,
  initialMode,
  onClose,
  onAuthenticated,
  onExploreDemo,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [goalSummary, setGoalSummary] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [previewCode, setPreviewCode] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError(null);
      setNotice(null);
      setPreviewCode(null);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email, password });
        setAuthToken(res.token);
        onAuthenticated(res.user);
      } else if (mode === 'signup') {
        if (password.length < 8) {
          throw new Error('Password must be at least 8 characters.');
        }
        const res = await api.signup({ name, email, password, goalSummary: goalSummary || undefined });
        setAuthToken(res.token);
        onAuthenticated(res.user);
      } else if (mode === 'forgot') {
        const res = await api.forgotPassword(email);
        setNotice(res.message);
        setPreviewCode(res.previewResetCode);
        if (res.previewResetCode) {
          setResetCode(res.previewResetCode);
        }
        setMode('reset');
      } else if (mode === 'reset') {
        if (password.length < 8) {
          throw new Error('New password must be at least 8 characters.');
        }
        const res = await api.resetPassword({ email, code: resetCode, newPassword: password });
        setNotice(res.message);
        setPassword('');
        setMode('login');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030712]/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="glass-panel w-full max-w-md rounded-2xl p-6 sm:p-8 relative animate-fade-in shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-6">
          <BrandMark className="w-7 h-7" />
          <span className="font-display font-bold text-lg text-white tracking-tight">Decision Mirror</span>
        </div>

        <h2 id="auth-modal-title" className="text-2xl font-display font-bold text-white tracking-tight">
          {mode === 'login' && 'Welcome back'}
          {mode === 'signup' && 'Create your account'}
          {mode === 'forgot' && 'Reset your password'}
          {mode === 'reset' && 'Enter reset code'}
        </h2>
        <p className="text-sm text-slate-400 mt-1.5">
          {mode === 'login' && 'Log in to access your saved analyses, scenarios, and notes.'}
          {mode === 'signup' && 'Store your decisions privately and compare scenarios over time.'}
          {mode === 'forgot' && 'Enter your email address to generate a one-time reset code.'}
          {mode === 'reset' && 'Choose a new password with at least 8 characters.'}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {notice && (
          <div className="mt-4 rounded-xl border border-blue-400/35 bg-blue-500/10 px-4 py-3 text-sm text-blue-100 space-y-2">
            <p>{notice}</p>
            {previewCode && (
              <p className="font-mono text-base font-semibold tracking-widest text-white">
                Preview code: {previewCode}
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rohan Sharma"
                className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 transition-colors"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-slate-300 mb-1.5">
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 transition-colors"
            />
          </div>

          {mode === 'reset' && (
            <div>
              <label htmlFor="auth-code" className="block text-xs font-medium text-slate-300 mb-1.5">
                6-digit reset code
              </label>
              <input
                id="auth-code"
                type="text"
                required
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                placeholder="123456"
                className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm font-mono tracking-widest text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 transition-colors"
              />
            </div>
          )}

          {(mode === 'login' || mode === 'signup' || mode === 'reset') && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="auth-password" className="block text-xs font-medium text-slate-300">
                  {mode === 'reset' ? 'New password' : 'Password'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError(null);
                      setNotice(null);
                    }}
                    className="text-xs text-blue-300 hover:text-blue-200 transition-colors"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={mode === 'login' ? 1 : 8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'login' ? 'Enter password' : 'At least 8 characters'}
                  className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-goal" className="block text-xs font-medium text-slate-300 mb-1.5">
                Primary decision focus (optional)
              </label>
              <input
                id="auth-goal"
                type="text"
                maxLength={240}
                value={goalSummary}
                onChange={(e) => setGoalSummary(e.target.value)}
                placeholder="e.g. Career transition & long-term savings"
                className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 transition-colors"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            {loading ? (
              <span>Please wait...</span>
            ) : (
              <>
                <span>
                  {mode === 'login' && 'Log In'}
                  {mode === 'signup' && 'Create Account'}
                  {mode === 'forgot' && 'Generate Reset Code'}
                  {mode === 'reset' && 'Update Password'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-white/[0.08] space-y-3">
          <p className="flex items-start gap-2 text-xs text-slate-400 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <span>
              Passwords are stored securely using salted cryptographic hashing. Google sign-in is currently unavailable while cloud authentication is disabled.
            </span>
          </p>

          <div className="flex items-center justify-between text-xs pt-1">
            {mode === 'login' ? (
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                  setNotice(null);
                }}
                className="text-blue-300 hover:text-blue-200 transition-colors"
              >
                Need an account? Sign up
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setNotice(null);
                }}
                className="text-blue-300 hover:text-blue-200 transition-colors"
              >
                Already have an account? Log in
              </button>
            )}

            <button
              type="button"
              onClick={onExploreDemo}
              className="text-slate-300 hover:text-white transition-colors"
            >
              Explore Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Check, ShieldCheck, Trash2 } from 'lucide-react';
import type { CurrencyCode, RiskTolerance, UserProfile } from '../types/decision';

interface ProfileViewProps {
  user: UserProfile | null;
  isDemo: boolean;
  onUpdateProfile: (data: {
    name: string;
    goalSummary: string;
    riskDefault: RiskTolerance;
    currency: CurrencyCode;
  }) => Promise<void>;
  onDeleteAccountOrResetDemo: () => Promise<void>;
  onOpenAuth: () => void;
}

export function ProfileView({
  user,
  isDemo,
  onUpdateProfile,
  onDeleteAccountOrResetDemo,
  onOpenAuth,
}: ProfileViewProps) {
  const [name, setName] = useState(user?.name || 'Demo Explorer');
  const [goalSummary, setGoalSummary] = useState(
    user?.goalSummary || 'Exploring career, education, and financial trade-offs',
  );
  const [riskDefault, setRiskDefault] = useState<RiskTolerance>(user?.riskDefault || 'Moderate');
  const [currency, setCurrency] = useState<CurrencyCode>(user?.currency || 'INR');

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setGoalSummary(user.goalSummary);
      setRiskDefault(user.riskDefault);
      setCurrency(user.currency);
    }
  }, [user]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await onUpdateProfile({ name, goalSummary, riskDefault, currency });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl animate-fade-in">
      <div>
        <p className="text-xs font-medium text-blue-300 mb-1">Account & privacy</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Profile & Preferences
        </h1>
        <p className="text-sm text-slate-300 mt-1.5">
          Manage your default currency, risk comfort, personal goals, and saved data controls.
        </p>
      </div>

      {isDemo && (
        <div className="rounded-xl border border-blue-400/30 bg-blue-500/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-blue-100">
            You are currently exploring in Demo Mode. Create an account to keep your decisions under a personal login.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer whitespace-nowrap shrink-0"
          >
            Create Account
          </button>
        </div>
      )}

      <form onSubmit={handleSave} className="glass-panel rounded-2xl p-6 space-y-5">
        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}
        {saved && (
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>Preferences updated successfully.</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Display name</label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Email</label>
            <input
              type="email"
              disabled
              value={user?.email || 'demo@decisionmirror.local'}
              className="w-full rounded-xl bg-navy-950/40 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-400 cursor-not-allowed"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Primary decision focus</label>
          <input
            type="text"
            maxLength={240}
            value={goalSummary}
            onChange={(e) => setGoalSummary(e.target.value)}
            className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Default risk tolerance</label>
            <select
              value={riskDefault}
              onChange={(e) => setRiskDefault(e.target.value as RiskTolerance)}
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-400"
            >
              <option value="Low" className="bg-navy-900">Low</option>
              <option value="Moderate" className="bg-navy-900">Moderate</option>
              <option value="High" className="bg-navy-900">High</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Display currency</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-400"
            >
              <option value="INR" className="bg-navy-900">INR (₹)</option>
              <option value="USD" className="bg-navy-900">USD ($)</option>
              <option value="EUR" className="bg-navy-900">EUR (€)</option>
              <option value="GBP" className="bg-navy-900">GBP (£)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-white/[0.08]">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>

      {/* Privacy & Account Deletion */}
      <section className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-base font-semibold text-white">Privacy & Data Control</h2>
            <p className="text-sm text-slate-300 mt-1 leading-relaxed">
              Only context you submit is sent for analysis. Saved records remain linked solely to your profile (or local browser storage in Demo Mode), and you can erase them completely below.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-400">
            {isDemo
              ? 'Resetting removes all custom demo edits and restores initial sample data.'
              : 'Deleting your account permanently removes your profile, decisions, and saved scenarios.'}
          </p>
          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onDeleteAccountOrResetDemo();
                  setConfirmDelete(false);
                }}
                className="rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                {isDemo ? 'Confirm Reset' : 'Confirm Delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-2 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-500/45 text-rose-200 hover:bg-rose-500/10 px-4 py-2 text-xs font-medium cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isDemo ? 'Reset Demo Data' : 'Delete My Account'}</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

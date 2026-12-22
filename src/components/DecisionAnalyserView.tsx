import { useState, useEffect } from 'react';
import { Plus, Trash2, ArrowRight, RotateCcw } from 'lucide-react';
import { api } from '../lib/api';
import { AnalysisResultView } from './AnalysisResultView';
import type {
  DecisionAnalysis,
  DecisionCategory,
  DecisionInput,
  RiskTolerance,
  TimeHorizon,
} from '../types/decision';

const CATEGORIES: DecisionCategory[] = [
  'Career',
  'Education',
  'Finance',
  'Business',
  'Relocation',
  'Personal Development',
  'Lifestyle',
  'Relationships',
];

const HORIZONS: TimeHorizon[] = [
  'Short-term (< 1 year)',
  'Medium-term (1–3 years)',
  'Long-term (3+ years)',
];

const QUICK_TEMPLATES: Array<{ label: string; data: DecisionInput }> = [
  {
    label: 'Job Offer vs. Current Role',
    data: {
      question: 'Should I accept a 28% higher salary offer at a fast-growing startup or stay at my stable enterprise role?',
      category: 'Career',
      options: ['Join the startup (+28% salary + equity)', 'Stay at current enterprise role'],
      currentSituation: '3.5 years experience, predictable hours, solid team, moderate emergency fund (6 months expenses).',
      mainObjective: 'Accelerate technical growth and long-term earnings while avoiding unnecessary burnout.',
      budget: '6 months emergency savings cushion',
      timeAvailable: 'Immediate decision window (2 weeks)',
      riskTolerance: 'Moderate',
      horizon: 'Medium-term (1–3 years)',
      additionalGoals: 'Keep weekends protected and continue upskilling in system architecture.',
    },
  },
  {
    label: 'Masters Abroad vs. Work Experience',
    data: {
      question: 'Should I pursue a Master’s degree abroad next year or continue working locally and invest my savings?',
      category: 'Education',
      options: ['Full-time Master’s abroad', 'Work locally + online specialization'],
      currentSituation: 'Software developer with 2 years experience and ₹8L saved.',
      mainObjective: 'Build global career opportunities without taking overwhelming debt.',
      budget: '₹8L savings; would need ₹28L education loan',
      timeAvailable: '2 years full-time study OR 8 hrs/week evening learning',
      riskTolerance: 'Moderate',
      horizon: 'Long-term (3+ years)',
      additionalGoals: 'Stay financially independent within 3 years after completing the plan.',
    },
  },
  {
    label: 'Move to Another City',
    data: {
      question: 'Should I relocate to Bengaluru for broader career options or remain in my hometown working remotely?',
      category: 'Relocation',
      options: ['Relocate to Bengaluru', 'Stay in hometown remote'],
      currentSituation: 'Currently earning well remotely, living close to family with low rent.',
      mainObjective: 'Balance networking growth with savings rate and quality of life.',
      budget: '₹35,000/month max comfortable housing allocation',
      timeAvailable: 'Flexible — can move within 3 months',
      riskTolerance: 'Moderate',
      horizon: 'Medium-term (1–3 years)',
      additionalGoals: 'Maintain high monthly savings rate and close family relationships.',
    },
  },
];

interface DecisionAnalyserViewProps {
  defaultRisk: RiskTolerance;
  prefillInput?: DecisionInput | null;
  onPrefillConsumed?: () => void;
  onSaveDecision: (input: DecisionInput, analysis: DecisionAnalysis) => Promise<void>;
  onDiscussInChat: (contextSummary: string) => void;
}

export function DecisionAnalyserView({
  defaultRisk,
  prefillInput,
  onPrefillConsumed,
  onSaveDecision,
  onDiscussInChat,
}: DecisionAnalyserViewProps) {
  const [question, setQuestion] = useState('');
  const [category, setCategory] = useState<DecisionCategory>('Career');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [currentSituation, setCurrentSituation] = useState('');
  const [mainObjective, setMainObjective] = useState('');
  const [budget, setBudget] = useState('');
  const [timeAvailable, setTimeAvailable] = useState('');
  const [riskTolerance, setRiskTolerance] = useState<RiskTolerance>(defaultRisk);
  const [horizon, setHorizon] = useState<TimeHorizon>('Medium-term (1–3 years)');
  const [additionalGoals, setAdditionalGoals] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ input: DecisionInput; analysis: DecisionAnalysis } | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (prefillInput) {
      setQuestion(prefillInput.question);
      setCategory(prefillInput.category);
      setOptions(prefillInput.options.length >= 2 ? prefillInput.options : ['', '']);
      setCurrentSituation(prefillInput.currentSituation);
      setMainObjective(prefillInput.mainObjective);
      setBudget(prefillInput.budget);
      setTimeAvailable(prefillInput.timeAvailable);
      setRiskTolerance(prefillInput.riskTolerance);
      setHorizon(prefillInput.horizon);
      setAdditionalGoals(prefillInput.additionalGoals || '');
      setResult(null);
      setError(null);
      onPrefillConsumed?.();
    }
  }, [prefillInput, onPrefillConsumed]);

  function applyTemplate(data: DecisionInput) {
    setQuestion(data.question);
    setCategory(data.category);
    setOptions([...data.options]);
    setCurrentSituation(data.currentSituation);
    setMainObjective(data.mainObjective);
    setBudget(data.budget);
    setTimeAvailable(data.timeAvailable);
    setRiskTolerance(data.riskTolerance);
    setHorizon(data.horizon);
    setAdditionalGoals(data.additionalGoals || '');
    setError(null);
    setResult(null);
  }

  function updateOption(idx: number, val: string) {
    setOptions((prev) => prev.map((item, i) => (i === idx ? val : item)));
  }

  function addOption() {
    if (options.length < 5) {
      setOptions((prev) => [...prev, '']);
    }
  }

  function removeOption(idx: number) {
    if (options.length > 2) {
      setOptions((prev) => prev.filter((_, i) => i !== idx));
    }
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);

    const cleanedOptions = options.map((o) => o.trim()).filter(Boolean);
    if (question.trim().length < 5) {
      setError('Please describe the decision you are facing (at least a few words).');
      return;
    }
    if (cleanedOptions.length < 2) {
      setError('Please enter at least two distinct options to compare.');
      return;
    }
    if (currentSituation.trim().length < 5) {
      setError('Please briefly share your current situation for relevant insights.');
      return;
    }
    if (mainObjective.trim().length < 3) {
      setError('Please state your main objective.');
      return;
    }

    const payload: DecisionInput = {
      question: question.trim(),
      category,
      options: cleanedOptions,
      currentSituation: currentSituation.trim(),
      mainObjective: mainObjective.trim(),
      budget: budget.trim() || 'Not specified',
      timeAvailable: timeAvailable.trim() || 'Not specified',
      riskTolerance,
      horizon,
      additionalGoals: additionalGoals.trim(),
    };

    setLoading(true);
    try {
      const res = await api.analyzeDecision(payload);
      setResult({ input: payload, analysis: res.analysis });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyse decision right now.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!result) return;
    setSaving(true);
    setError(null);
    try {
      await onSaveDecision(result.input, result.analysis);
      setSavedNotice('Decision analysis saved to your Decision History.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save analysis.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="glass-panel rounded-2xl p-10 sm:p-16 text-center animate-fade-in">
        <div className="mx-auto w-16 h-16 rounded-full border-2 border-blue-500/30 border-t-blue-400 animate-spin" />
        <h2 className="font-display text-2xl font-bold text-white mt-6">
          Analysing decision pathways
        </h2>
        <p className="text-sm text-slate-300 mt-2 max-w-md mx-auto leading-relaxed">
          Comparing your options across advantages, risks, hidden opportunities, financial pressure, and best / expected / worst-case scenarios...
        </p>
      </div>
    );
  }

  if (result) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setSavedNotice(null);
            }}
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Edit inputs or run a new decision</span>
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        <AnalysisResultView
          input={result.input}
          analysis={result.analysis}
          onSave={handleSave}
          saving={saving}
          savedNotice={savedNotice}
          onDiscuss={() =>
            onDiscussInChat(
              `Decision: ${result.input.question}\nOptions: ${result.input.options.join(', ')}\nObjective: ${result.input.mainObjective}\nMore aligned option noted: ${result.analysis.guidance.moreAlignedOption}`,
            )
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-300 mb-1">Core analysis engine</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            AI Decision Analyser
          </h1>
          <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
            Share the options and constraints shaping your choice. Decision Mirror generates a 7-part structured report with visual charts and scenario framing.
          </p>
        </div>
      </div>

      {/* Quick Start Examples */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-400 mr-1">Try an example:</span>
        {QUICK_TEMPLATES.map((tpl) => (
          <button
            key={tpl.label}
            type="button"
            onClick={() => applyTemplate(tpl.data)}
            className="rounded-lg border border-white/[0.12] bg-white/[0.03] hover:bg-white/[0.07] px-3 py-1.5 text-xs text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            {tpl.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={handleAnalyze} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <label htmlFor="dm-question" className="block text-sm font-medium text-white mb-2">
              What decision are you facing?
            </label>
            <textarea
              id="dm-question"
              required
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. Should I leave my full-time role to pursue a Master's degree or switch to a product team internally?"
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 transition-colors resize-none"
            />
          </div>

          <div>
            <label htmlFor="dm-category" className="block text-sm font-medium text-white mb-2">
              Category
            </label>
            <select
              id="dm-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as DecisionCategory)}
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-400 transition-colors"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-navy-900 text-white">
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dynamic Options */}
        <div className="space-y-3 pt-2 border-t border-white/[0.08]">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-white">Options to compare</label>
            {options.length < 5 && (
              <button
                type="button"
                onClick={addOption}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-300 hover:text-blue-200 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Option {String.fromCharCode(65 + options.length)}</span>
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {options.map((opt, idx) => (
              <div key={idx} className="relative flex items-center gap-2">
                <input
                  type="text"
                  required={idx < 2}
                  value={opt}
                  onChange={(e) => updateOption(idx, e.target.value)}
                  placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                  aria-label={`Option ${String.fromCharCode(65 + idx)}`}
                  className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 transition-colors"
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(idx)}
                    aria-label={`Remove Option ${String.fromCharCode(65 + idx)}`}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-white/[0.05] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Situation & Objective */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2 border-t border-white/[0.08]">
          <div>
            <label htmlFor="dm-situation" className="block text-sm font-medium text-white mb-2">
              Current situation
            </label>
            <textarea
              id="dm-situation"
              required
              rows={3}
              value={currentSituation}
              onChange={(e) => setCurrentSituation(e.target.value)}
              placeholder="Summarize your background, commitments, savings cushion, or constraints..."
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 transition-colors resize-none"
            />
          </div>
          <div>
            <label htmlFor="dm-objective" className="block text-sm font-medium text-white mb-2">
              Main objective
            </label>
            <textarea
              id="dm-objective"
              required
              rows={3}
              value={mainObjective}
              onChange={(e) => setMainObjective(e.target.value)}
              placeholder="What matters most to you in the outcome?"
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 transition-colors resize-none"
            />
          </div>
        </div>

        {/* Constraints */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-white/[0.08]">
          <div>
            <label htmlFor="dm-budget" className="block text-xs font-medium text-slate-300 mb-1.5">
              Available budget
            </label>
            <input
              id="dm-budget"
              type="text"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="e.g. ₹5L savings"
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400"
            />
          </div>
          <div>
            <label htmlFor="dm-time" className="block text-xs font-medium text-slate-300 mb-1.5">
              Time available
            </label>
            <input
              id="dm-time"
              type="text"
              value={timeAvailable}
              onChange={(e) => setTimeAvailable(e.target.value)}
              placeholder="e.g. 12 months / 10 hrs wk"
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400"
            />
          </div>
          <div>
            <label htmlFor="dm-risk" className="block text-xs font-medium text-slate-300 mb-1.5">
              Risk tolerance
            </label>
            <select
              id="dm-risk"
              value={riskTolerance}
              onChange={(e) => setRiskTolerance(e.target.value as RiskTolerance)}
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-400"
            >
              <option value="Low" className="bg-navy-900">Low</option>
              <option value="Moderate" className="bg-navy-900">Moderate</option>
              <option value="High" className="bg-navy-900">High</option>
            </select>
          </div>
          <div>
            <label htmlFor="dm-horizon" className="block text-xs font-medium text-slate-300 mb-1.5">
              Goal horizon
            </label>
            <select
              id="dm-horizon"
              value={horizon}
              onChange={(e) => setHorizon(e.target.value as TimeHorizon)}
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-400"
            >
              {HORIZONS.map((h) => (
                <option key={h} value={h} className="bg-navy-900">
                  {h}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="dm-extra" className="block text-xs font-medium text-slate-300 mb-1.5">
            Short-term or long-term goals (optional)
          </label>
          <input
            id="dm-extra"
            type="text"
            value={additionalGoals}
            onChange={(e) => setAdditionalGoals(e.target.value)}
            placeholder="e.g. Stay close to family, protect emergency fund, grow leadership experience"
            className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400"
          />
        </div>

        <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/[0.08]">
          <p className="text-xs text-slate-400 max-w-lg">
            AI analysis highlights trade-offs and illustrative scenarios — it never predicts the future with certainty or replaces qualified professional advice.
          </p>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Analyse Decision</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

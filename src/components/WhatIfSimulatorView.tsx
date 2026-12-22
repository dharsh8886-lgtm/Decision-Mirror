import { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { BookmarkPlus, Check, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import { formatMoney, getCurrencySymbol } from '../lib/demoData';
import type { CurrencyCode, SavedScenario, WhatIfAIEstimate } from '../types/decision';

type SimulatorPresetId = 'savings' | 'career' | 'education' | 'business' | 'relocation';

interface PresetMeta {
  id: SimulatorPresetId;
  label: string;
  question: string;
  category: string;
}

const PRESETS: PresetMeta[] = [
  { id: 'savings', label: 'Save ₹5k/month', question: 'What if I save ₹5,000 every month?', category: 'Savings & Wealth' },
  { id: 'career', label: 'Career switch', question: 'What if I change my career?', category: 'Career' },
  { id: 'education', label: 'Higher education', question: 'What if I pursue higher education?', category: 'Education' },
  { id: 'business', label: 'Start a business', question: 'What if I start a business?', category: 'Business' },
  { id: 'relocation', label: 'Move city', question: 'What if I move to another city?', category: 'Relocation' },
];

interface WhatIfSimulatorViewProps {
  currency: CurrencyCode;
  onSaveScenario: (scenario: Omit<SavedScenario, 'id' | 'createdAt' | 'isDemo'>) => Promise<void>;
}

export function WhatIfSimulatorView({ currency, onSaveScenario }: WhatIfSimulatorViewProps) {
  const sym = getCurrencySymbol(currency);
  const [preset, setPreset] = useState<SimulatorPresetId>('savings');

  // Shared adjustable variables
  const [initialSavings, setInitialSavings] = useState(50000);
  const [monthlySaveA, setMonthlySaveA] = useState(5000);
  const [monthlySaveB, setMonthlySaveB] = useState(10000);
  const [annualReturn, setAnnualReturn] = useState(10);
  const [years, setYears] = useState(10);

  // Career / Business / Education / Relocation delta variables
  const [currentMonthlyIncome, setCurrentMonthlyIncome] = useState(75000);
  const [transitionMonths, setTransitionMonths] = useState(6);
  const [upfrontCost, setUpfrontCost] = useState(600000);
  const [newMonthlyIncome, setNewMonthlyIncome] = useState(110000);
  const [monthlyExpenseDelta, setMonthlyExpenseDelta] = useState(15000);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiEstimate, setAiEstimate] = useState<WhatIfAIEstimate | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const activePreset = PRESETS.find((p) => p.id === preset)!;

  function selectPreset(id: SimulatorPresetId) {
    setPreset(id);
    setAiEstimate(null);
    setAiError(null);
    setSavedNotice(null);
    if (id === 'savings') {
      setInitialSavings(50000);
      setMonthlySaveA(5000);
      setMonthlySaveB(10000);
      setAnnualReturn(10);
      setYears(10);
    } else if (id === 'career') {
      setCurrentMonthlyIncome(75000);
      setNewMonthlyIncome(108000);
      setTransitionMonths(4);
      setUpfrontCost(120000);
      setMonthlyExpenseDelta(0);
      setYears(5);
    } else if (id === 'education') {
      setCurrentMonthlyIncome(70000);
      setNewMonthlyIncome(125000);
      setTransitionMonths(24);
      setUpfrontCost(1800000);
      setMonthlyExpenseDelta(10000);
      setYears(7);
    } else if (id === 'business') {
      setCurrentMonthlyIncome(85000);
      setNewMonthlyIncome(150000);
      setTransitionMonths(12);
      setUpfrontCost(450000);
      setMonthlyExpenseDelta(20000);
      setYears(5);
    } else if (id === 'relocation') {
      setCurrentMonthlyIncome(80000);
      setNewMonthlyIncome(105000);
      setTransitionMonths(0);
      setUpfrontCost(80000);
      setMonthlyExpenseDelta(18000);
      setYears(5);
    }
  }

  // Deterministic mathematical projection series
  const projection = useMemo(() => {
    const data: Array<{ year: string; scenarioA: number; scenarioB: number; investedA: number }> = [];
    let endA = 0;
    let endB = 0;
    let totalInvestedA = 0;

    if (preset === 'savings') {
      const r = annualReturn / 100 / 12;
      for (let y = 0; y <= years; y++) {
        const n = y * 12;
        const fvA =
          r === 0
            ? initialSavings + monthlySaveA * n
            : initialSavings * Math.pow(1 + r, n) + monthlySaveA * ((Math.pow(1 + r, n) - 1) / r);
        const fvB =
          r === 0
            ? initialSavings + monthlySaveB * n
            : initialSavings * Math.pow(1 + r, n) + monthlySaveB * ((Math.pow(1 + r, n) - 1) / r);
        const contrib = initialSavings + monthlySaveA * n;
        data.push({
          year: `Yr ${y}`,
          scenarioA: Math.round(fvA),
          scenarioB: Math.round(fvB),
          investedA: Math.round(contrib),
        });
        endA = Math.round(fvA);
        endB = Math.round(fvB);
        totalInvestedA = Math.round(contrib);
      }
      return {
        data,
        labelA: `Save ${formatMoney(monthlySaveA, currency)}/mo`,
        labelB: `Save ${formatMoney(monthlySaveB, currency)}/mo`,
        primaryMetricLabel: `Year ${years} value (Scenario A)`,
        primaryMetricValue: formatMoney(endA, currency),
        secondaryMetricLabel: `Year ${years} value (Scenario B)`,
        secondaryMetricValue: formatMoney(endB, currency),
        deltaLabel: 'Difference (B − A)',
        deltaValue: formatMoney(endB - endA, currency),
        summaryText: `Initial ${formatMoney(initialSavings, currency)}, A=${formatMoney(monthlySaveA, currency)}/mo vs B=${formatMoney(monthlySaveB, currency)}/mo at ${annualReturn}% annual return over ${years} years. Projected A=${formatMoney(endA, currency)} (invested ${formatMoney(totalInvestedA, currency)}), Projected B=${formatMoney(endB, currency)}.`,
        numericSummary: { endA, endB, totalInvestedA, difference: endB - endA },
      };
    }

    // Cumulative net earnings comparison (Baseline Stay vs. Making the Change)
    let cumBaseline = 0;
    let cumChange = -upfrontCost;
    const baseNetMonthly = currentMonthlyIncome;
    for (let y = 0; y <= years; y++) {
      if (y > 0) {
        cumBaseline += baseNetMonthly * 12;
        const startM = (y - 1) * 12;
        for (let m = 0; m < 12; m++) {
          const monthIdx = startM + m;
          if (monthIdx < transitionMonths) {
            // During transition (e.g., studying or ramping up business), income may pause
            cumChange -= monthlyExpenseDelta;
          } else {
            cumChange += newMonthlyIncome - monthlyExpenseDelta;
          }
        }
      }
      data.push({
        year: `Yr ${y}`,
        scenarioA: Math.round(cumBaseline),
        scenarioB: Math.round(cumChange),
        investedA: Math.round(cumBaseline),
      });
    }
    endA = Math.round(cumBaseline);
    endB = Math.round(cumChange);
    const diff = endB - endA;
    return {
      data,
      labelA: 'Baseline (Stay Current)',
      labelB: `After ${activePreset.label}`,
      primaryMetricLabel: `Cumulative Baseline (${years}y)`,
      primaryMetricValue: formatMoney(endA, currency),
      secondaryMetricLabel: `Cumulative Change (${years}y)`,
      secondaryMetricValue: formatMoney(endB, currency),
      deltaLabel: 'Net cumulative gap (B − A)',
      deltaValue: `${diff >= 0 ? '+' : ''}${formatMoney(diff, currency)}`,
      summaryText: `Baseline monthly net income ${formatMoney(currentMonthlyIncome, currency)} vs new path ${formatMoney(newMonthlyIncome, currency)}/mo after ${transitionMonths} transition months, upfront cost ${formatMoney(upfrontCost, currency)}, extra monthly cost ${formatMoney(monthlyExpenseDelta, currency)} over ${years} years. Cumulative Baseline=${formatMoney(endA, currency)}, Cumulative Change=${formatMoney(endB, currency)}, Net Gap=${formatMoney(diff, currency)}.`,
      numericSummary: { endA, endB, difference: diff },
    };
  }, [
    preset,
    initialSavings,
    monthlySaveA,
    monthlySaveB,
    annualReturn,
    years,
    currentMonthlyIncome,
    newMonthlyIncome,
    transitionMonths,
    upfrontCost,
    monthlyExpenseDelta,
    currency,
    activePreset.label,
  ]);

  async function handleGenerateAIEstimate() {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await api.getWhatIfInsights({
        title: activePreset.question,
        category: activePreset.category,
        variablesSummary:
          preset === 'savings'
            ? `Initial: ${formatMoney(initialSavings, currency)}, Monthly A: ${formatMoney(monthlySaveA, currency)}, Monthly B: ${formatMoney(monthlySaveB, currency)}, Annual return assumption: ${annualReturn}%, Duration: ${years} years`
            : `Current monthly: ${formatMoney(currentMonthlyIncome, currency)}, New monthly: ${formatMoney(newMonthlyIncome, currency)}, Transition duration: ${transitionMonths} months, Upfront cost: ${formatMoney(upfrontCost, currency)}, Extra monthly cost: ${formatMoney(monthlyExpenseDelta, currency)}, Horizon: ${years} years`,
        mathSummary: projection.summaryText,
      });
      setAiEstimate(res.aiEstimate);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate AI qualitative insights.');
    } finally {
      setAiLoading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setSavedNotice(null);
    try {
      await onSaveScenario({
        title: `${activePreset.label} (${years}-year test)`,
        category: activePreset.category,
        variables:
          preset === 'savings'
            ? { initialSavings, monthlySaveA, monthlySaveB, annualReturn, years }
            : { currentMonthlyIncome, newMonthlyIncome, transitionMonths, upfrontCost, monthlyExpenseDelta, years },
        mathSummary: Object.fromEntries(
          Object.entries(projection.numericSummary).filter(([, v]) => v !== undefined),
        ) as Record<string, string | number>,
        aiEstimate,
      });
      setSavedNotice('Scenario saved to your dashboard and history.');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Could not save scenario.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-300 mb-1">Interactive modeling</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            What-If Simulator
          </h1>
          <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
            Test assumptions with live sliders. Deterministic compound math stays separated from AI-generated qualitative commentary.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-600/70 hover:border-slate-400 px-4 py-2 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <BookmarkPlus className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Scenario'}</span>
        </button>
      </div>

      {/* Preset Selector Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-navy-900/80 border border-white/[0.08] w-fit">
        {PRESETS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => selectPreset(item.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              preset === item.id
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {savedNotice && (
        <div className="rounded-xl border border-blue-400/35 bg-blue-500/10 px-4 py-3 text-sm text-blue-100 flex items-center gap-2">
          <Check className="w-4 h-4 text-blue-300" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Main Split: Controls + Live Mathematical Projection */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-5 glass-panel rounded-2xl p-6 space-y-5">
          <div className="pb-3 border-b border-white/[0.08]">
            <h2 className="font-display text-base font-semibold text-white">{activePreset.question}</h2>
            <p className="text-xs text-slate-400 mt-0.5">Adjust variables to recalculate instantly</p>
          </div>

          {preset === 'savings' ? (
            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300">Starting balance</span>
                  <span className="font-mono text-white tabular-nums">{formatMoney(initialSavings, currency)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={500000}
                  step={10000}
                  value={initialSavings}
                  onChange={(e) => setInitialSavings(Number(e.target.value))}
                  className="dm-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300">Scenario A monthly savings</span>
                  <span className="font-mono text-blue-300 tabular-nums">{formatMoney(monthlySaveA, currency)}</span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={50000}
                  step={500}
                  value={monthlySaveA}
                  onChange={(e) => setMonthlySaveA(Number(e.target.value))}
                  className="dm-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300">Scenario B monthly savings</span>
                  <span className="font-mono text-violet-300 tabular-nums">{formatMoney(monthlySaveB, currency)}</span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={80000}
                  step={500}
                  value={monthlySaveB}
                  onChange={(e) => setMonthlySaveB(Number(e.target.value))}
                  className="dm-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300">Assumed annual return</span>
                  <span className="font-mono text-white tabular-nums">{annualReturn}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={18}
                  step={0.5}
                  value={annualReturn}
                  onChange={(e) => setAnnualReturn(Number(e.target.value))}
                  className="dm-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300">Time horizon</span>
                  <span className="font-mono text-white tabular-nums">{years} years</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={30}
                  step={1}
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="dm-slider w-full"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300">Current monthly income ({sym})</span>
                  <span className="font-mono text-white tabular-nums">{formatMoney(currentMonthlyIncome, currency)}</span>
                </div>
                <input
                  type="range"
                  min={20000}
                  max={300000}
                  step={5000}
                  value={currentMonthlyIncome}
                  onChange={(e) => setCurrentMonthlyIncome(Number(e.target.value))}
                  className="dm-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300">Projected new monthly income</span>
                  <span className="font-mono text-violet-300 tabular-nums">{formatMoney(newMonthlyIncome, currency)}</span>
                </div>
                <input
                  type="range"
                  min={20000}
                  max={400000}
                  step={5000}
                  value={newMonthlyIncome}
                  onChange={(e) => setNewMonthlyIncome(Number(e.target.value))}
                  className="dm-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300">Upfront cost / tuition / setup</span>
                  <span className="font-mono text-white tabular-nums">{formatMoney(upfrontCost, currency)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={4000000}
                  step={25000}
                  value={upfrontCost}
                  onChange={(e) => setUpfrontCost(Number(e.target.value))}
                  className="dm-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300">Income pause / ramp period</span>
                  <span className="font-mono text-white tabular-nums">{transitionMonths} months</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={36}
                  step={1}
                  value={transitionMonths}
                  onChange={(e) => setTransitionMonths(Number(e.target.value))}
                  className="dm-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300">Additional monthly expenses</span>
                  <span className="font-mono text-white tabular-nums">{formatMoney(monthlyExpenseDelta, currency)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100000}
                  step={2000}
                  value={monthlyExpenseDelta}
                  onChange={(e) => setMonthlyExpenseDelta(Number(e.target.value))}
                  className="dm-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300">Comparison horizon</span>
                  <span className="font-mono text-white tabular-nums">{years} years</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={12}
                  step={1}
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="dm-slider w-full"
                />
              </div>
            </div>
          )}
        </section>

        <section className="xl:col-span-7 glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <h2 className="font-display text-base font-semibold text-white">Mathematical Projection</h2>
              <span className="text-xs text-blue-300 font-medium">Deterministic formula · Not AI-generated</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-4">
                <p className="text-xs text-slate-400">{projection.primaryMetricLabel}</p>
                <p className="font-mono text-xl font-semibold text-white mt-1 tabular-nums">
                  {projection.primaryMetricValue}
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-4">
                <p className="text-xs text-slate-400">{projection.secondaryMetricLabel}</p>
                <p className="font-mono text-xl font-semibold text-violet-300 mt-1 tabular-nums">
                  {projection.secondaryMetricValue}
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-4">
                <p className="text-xs text-slate-400">{projection.deltaLabel}</p>
                <p className="font-mono text-xl font-semibold text-blue-300 mt-1 tabular-nums">
                  {projection.deltaValue}
                </p>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={projection.data} margin={{ top: 8, right: 16, left: 10, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="year" tick={{ fill: '#CBD5E1', fontSize: 12 }} />
                  <YAxis
                    tickFormatter={(v) => {
                      const abs = Math.abs(Number(v));
                      if (abs >= 1_000_000) return `${(Number(v) / 1_000_000).toFixed(1)}M`;
                      if (abs >= 1_000) return `${Math.round(Number(v) / 1_000)}k`;
                      return String(v);
                    }}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                  />
                  <Tooltip
                    formatter={(val) => formatMoney(Number(val ?? 0), currency)}
                    contentStyle={{
                      backgroundColor: '#0B1224',
                      borderColor: 'rgba(148,163,184,0.28)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="scenarioA"
                    name={projection.labelA}
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="scenarioB"
                    name={projection.labelB}
                    stroke="#A78BFA"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <p className="text-xs text-slate-400 pt-3 border-t border-white/[0.08]">
            Mathematical formulas assume constant inputs without inflation, taxes, or market volatility. Real outcomes vary.
          </p>
        </section>
      </div>

      {/* Clearly Separated AI Qualitative Estimates */}
      <section className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">AI Qualitative Estimates</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Separate from the math above — surfaces non-numeric blind spots, leverage points, and experiments.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateAIEstimate}
            disabled={aiLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{aiLoading ? 'Generating...' : aiEstimate ? 'Refresh AI Insights' : 'Get AI Commentary'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {aiError && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {aiError}
          </div>
        )}

        {aiEstimate && (
          <div className="pt-4 border-t border-white/[0.08] space-y-5 animate-fade-in">
            <p className="text-sm text-slate-200 leading-relaxed">{aiEstimate.qualitativeOutlook}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
              <div>
                <p className="text-blue-300 font-medium mb-2">Key leverage points</p>
                <ul className="space-y-1.5 text-slate-300 list-disc list-inside leading-relaxed">
                  {aiEstimate.keyLevers.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-amber-300 font-medium mb-2">Blind spots to watch</p>
                <ul className="space-y-1.5 text-slate-300 list-disc list-inside leading-relaxed">
                  {aiEstimate.blindSpots.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-violet-300 font-medium mb-2">Upside factors</p>
                <ul className="space-y-1.5 text-slate-300 list-disc list-inside leading-relaxed">
                  {aiEstimate.upsideFactors.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="pt-3 border-t border-white/[0.08] text-xs space-y-1">
              <p className="text-slate-200">
                <span className="text-slate-400">Small testable experiment:</span> {aiEstimate.suggestedExperiment}
              </p>
              <p className="text-slate-400">{aiEstimate.estimateDisclaimer}</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

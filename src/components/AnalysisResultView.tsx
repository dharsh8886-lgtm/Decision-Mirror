import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ScatterChart,
  Scatter,
  ZAxis,
  Cell,
} from 'recharts';
import { Check, AlertTriangle, Compass, ShieldAlert, BookmarkPlus, MessageSquare } from 'lucide-react';
import type { DecisionAnalysis, DecisionInput } from '../types/decision';

const OPTION_COLORS = ['#3B82F6', '#A78BFA', '#38BDF8', '#818CF8', '#94A3B8'];

interface AnalysisResultViewProps {
  input: DecisionInput;
  analysis: DecisionAnalysis;
  onSave?: () => void;
  saving?: boolean;
  savedNotice?: string | null;
  onDiscuss?: () => void;
  compactHeader?: boolean;
}

export function AnalysisResultView({
  input,
  analysis,
  onSave,
  saving = false,
  savedNotice = null,
  onDiscuss,
  compactHeader = false,
}: AnalysisResultViewProps) {
  const barData = analysis.options.map((opt) => ({
    name: opt.name.length > 22 ? `${opt.name.slice(0, 20)}…` : opt.name,
    Alignment: opt.scores.alignment,
    Feasibility: opt.scores.feasibility,
    Stability: opt.scores.financialStability,
    Growth: opt.scores.growthPotential,
    Flexibility: opt.scores.flexibility,
  }));

  const radarData = [
    {
      factor: 'Alignment',
      ...Object.fromEntries(analysis.options.map((o, i) => [`opt${i}`, o.scores.alignment])),
    },
    {
      factor: 'Feasibility',
      ...Object.fromEntries(analysis.options.map((o, i) => [`opt${i}`, o.scores.feasibility])),
    },
    {
      factor: 'Financial',
      ...Object.fromEntries(analysis.options.map((o, i) => [`opt${i}`, o.scores.financialStability])),
    },
    {
      factor: 'Growth',
      ...Object.fromEntries(analysis.options.map((o, i) => [`opt${i}`, o.scores.growthPotential])),
    },
    {
      factor: 'Flexibility',
      ...Object.fromEntries(analysis.options.map((o, i) => [`opt${i}`, o.scores.flexibility])),
    },
  ];

  const scatterData = analysis.riskVsOpportunity.map((pt, idx) => ({
    name: pt.optionName,
    risk: pt.riskScore,
    opportunity: pt.opportunityScore,
    note: pt.note,
    color: OPTION_COLORS[idx % OPTION_COLORS.length],
  }));

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header & Action Controls */}
      {!compactHeader && (
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-white/[0.08]">
          <div className="max-w-3xl">
            <p className="text-xs text-blue-300 font-medium mb-1.5">
              {input.category} · {input.horizon} · Risk tolerance: {input.riskTolerance}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {input.question}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onDiscuss && (
              <button
                type="button"
                onClick={onDiscuss}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600/70 hover:border-slate-400 px-4 py-2 text-sm font-medium text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Discuss with AI</span>
              </button>
            )}
            {onSave && (
              <button
                type="button"
                onClick={onSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookmarkPlus className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save to History'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {savedNotice && (
        <div className="rounded-xl border border-blue-400/35 bg-blue-500/10 px-4 py-3 text-sm text-blue-100 flex items-center gap-2">
          <Check className="w-4 h-4 text-blue-300 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* A. Decision Overview */}
      <section className="glass-panel rounded-2xl p-6 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-white">A. Decision Overview</h3>
          <span className="text-xs text-slate-400">AI-generated structured reflection</span>
        </div>
        <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{analysis.overview.summary}</p>
        <div className="pt-3 border-t border-white/[0.08] grid md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-400 mb-1">Core tension</p>
            <p className="text-slate-200">{analysis.overview.coreTension}</p>
          </div>
          <div className="flex items-start gap-2.5 text-slate-300">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed">{analysis.overview.professionalAdviceNotice}</p>
          </div>
        </div>
      </section>

      {/* Interactive Analytics Charts */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="font-display text-base font-semibold text-white">Option Factor Comparison</h3>
            <p className="text-xs text-slate-400 mt-0.5">Illustrative AI-estimated scores (1–100 scale)</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="name" tick={{ fill: '#CBD5E1', fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1224',
                    borderColor: 'rgba(148,163,184,0.28)',
                    borderRadius: '12px',
                    color: '#F1F5F9',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#CBD5E1' }} />
                <Bar dataKey="Alignment" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Stability" fill="#60A5FA" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Growth" fill="#A78BFA" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Flexibility" fill="#818CF8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="font-display text-base font-semibold text-white">Multi-Factor Radar</h3>
            <p className="text-xs text-slate-400 mt-0.5">Comparing shape and balance across options</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
                <PolarGrid stroke="rgba(148,163,184,0.22)" />
                <PolarAngleAxis dataKey="factor" tick={{ fill: '#CBD5E1', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 10 }} />
                {analysis.options.map((opt, idx) => (
                  <Radar
                    key={`${opt.name}-${idx}`}
                    name={opt.name.length > 22 ? `${opt.name.slice(0, 20)}…` : opt.name}
                    dataKey={`opt${idx}`}
                    stroke={OPTION_COLORS[idx % OPTION_COLORS.length]}
                    fill={OPTION_COLORS[idx % OPTION_COLORS.length]}
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                ))}
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1224',
                    borderColor: 'rgba(148,163,184,0.28)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 sm:p-6 xl:col-span-2">
          <div className="mb-4">
            <h3 className="font-display text-base font-semibold text-white">Risk vs. Opportunity Matrix</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Further left means lower estimated risk; higher up means stronger upside potential.
            </p>
          </div>
          <div className="grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 12, right: 20, left: -12, bottom: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis
                    type="number"
                    dataKey="risk"
                    name="Risk"
                    domain={[0, 100]}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    label={{ value: 'Estimated Risk →', position: 'insideBottom', offset: -6, fill: '#94A3B8', fontSize: 11 }}
                  />
                  <YAxis
                    type="number"
                    dataKey="opportunity"
                    name="Opportunity"
                    domain={[0, 100]}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    label={{ value: 'Opportunity →', angle: -90, position: 'insideLeft', offset: 18, fill: '#94A3B8', fontSize: 11 }}
                  />
                  <ZAxis range={[180, 180]} />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3', stroke: 'rgba(148,163,184,0.3)' }}
                    content={({ payload }) => {
                      if (!payload || !payload.length) return null;
                      const pt = payload[0].payload as (typeof scatterData)[number];
                      return (
                        <div className="rounded-xl border border-slate-600/60 bg-[#0B1224] px-3.5 py-2.5 text-xs shadow-xl">
                          <p className="font-semibold text-white">{pt.name}</p>
                          <p className="text-slate-300 mt-1 font-mono tabular-nums">
                            Risk: {pt.risk} · Opportunity: {pt.opportunity}
                          </p>
                          <p className="text-slate-400 mt-1 max-w-xs">{pt.note}</p>
                        </div>
                      );
                    }}
                  />
                  <Scatter data={scatterData}>
                    {scatterData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            <div className="lg:col-span-4 space-y-3">
              {scatterData.map((pt, idx) => (
                <div key={`${pt.name}-${idx}`} className="py-2.5 border-b border-white/[0.08] last:border-none">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-white truncate">{pt.name}</span>
                    <span className="font-mono text-xs text-slate-300 tabular-nums shrink-0">
                      R {pt.risk} / O {pt.opportunity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{pt.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* B. Option Comparison */}
      <section className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">B. Option Comparison</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {analysis.options.map((opt, idx) => (
            <article key={`${opt.name}-${idx}`} className="glass-panel rounded-2xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
                <div>
                  <p className="text-xs font-medium text-blue-300">{opt.label}</p>
                  <h4 className="font-display text-lg font-semibold text-white mt-0.5">{opt.name}</h4>
                </div>
                <div className="text-right font-mono tabular-nums shrink-0">
                  <p className="text-sm font-semibold text-white">{opt.scores.alignment}/100</p>
                  <p className="text-xs text-slate-400">Est. alignment</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs font-medium text-emerald-300 mb-2">Advantages</p>
                  <ul className="space-y-1.5 text-slate-200 text-xs leading-relaxed">
                    {opt.advantages.map((a, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-medium text-amber-300 mb-2">Disadvantages</p>
                  <ul className="space-y-1.5 text-slate-300 text-xs leading-relaxed">
                    {opt.disadvantages.map((d, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-white/[0.08] text-xs">
                <div>
                  <p className="text-slate-400 mb-1">Financial implications</p>
                  <p className="text-slate-200 leading-relaxed">{opt.financialImplications}</p>
                </div>
                <div>
                  <p className="text-slate-400 mb-1">Time requirements</p>
                  <p className="text-slate-200 leading-relaxed">{opt.timeRequirements}</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-white/[0.08] text-xs">
                <div>
                  <p className="text-blue-300 font-medium mb-1.5">Opportunities</p>
                  <ul className="space-y-1 text-slate-300 list-disc list-inside">
                    {opt.opportunities.map((o, i) => (
                      <li key={i}>{o}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-rose-300 font-medium mb-1.5">Possible risks</p>
                  <ul className="space-y-1 text-slate-300 list-disc list-inside">
                    {opt.risks.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* C. Future Scenarios */}
      <section className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">C. Future Scenarios</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { label: 'Best-case scenario', tone: 'text-emerald-300', data: analysis.scenarios.bestCase },
            { label: 'Expected scenario', tone: 'text-blue-300', data: analysis.scenarios.expected },
            { label: 'Worst-case scenario', tone: 'text-amber-300', data: analysis.scenarios.worstCase },
          ].map((s) => (
            <div key={s.label} className="glass-panel rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <p className={`text-xs font-medium ${s.tone}`}>
                  {s.label} · {s.data.timeframe}
                </p>
                <h4 className="font-display text-base font-semibold text-white mt-1.5">{s.data.title}</h4>
                <p className="text-sm text-slate-300 leading-relaxed mt-2">{s.data.description}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/[0.08]">
                <p className="text-xs text-slate-400 mb-1.5">Key drivers</p>
                <ul className="space-y-1 text-xs text-slate-200">
                  {s.data.keyDrivers.map((drv, i) => (
                    <li key={i}>· {drv}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* D. Risk Analysis & E. Opportunity Analysis */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-lg font-semibold text-white">D. Risk Analysis</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.1] text-slate-400">
                  <th className="py-2 pr-3 font-medium">Challenge / Risk</th>
                  <th className="py-2 pr-3 font-medium">Level</th>
                  <th className="py-2 font-medium">Mitigation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {analysis.riskAnalysis.map((r, idx) => (
                  <tr key={idx}>
                    <td className="py-3 pr-3 align-top">
                      <p className="text-slate-100 font-medium">{r.risk}</p>
                      <p className="text-slate-400 mt-0.5">{r.optionAffected}</p>
                    </td>
                    <td className="py-3 pr-3 align-top text-slate-300 whitespace-nowrap">
                      {r.likelihood} / {r.impact}
                    </td>
                    <td className="py-3 align-top text-slate-300 leading-relaxed">{r.mitigation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-lg font-semibold text-white">E. Opportunity Analysis</h3>
          <div className="space-y-4">
            {analysis.opportunityAnalysis.map((opp, idx) => (
              <div key={idx} className="pb-4 border-b border-white/[0.08] last:border-none last:pb-0">
                <p className="text-xs text-violet-300 font-medium">{opp.optionName}</p>
                <p className="text-sm text-white font-medium mt-1">{opp.opportunity}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Unlock condition: <span className="text-slate-300">{opp.unlockCondition}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. Personalised Insights & G. Final Decision Guidance */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-lg font-semibold text-white">F. Personalised Insights</h3>
          <ul className="space-y-3 text-sm text-slate-200 leading-relaxed">
            {analysis.personalisedInsights.map((insight, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <Compass className="w-4 h-4 text-blue-400 shrink-0 mt-1" />
                <span>{insight}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7 glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-lg font-semibold text-white">G. Final Decision Guidance</h3>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-slate-400">More aligned with your stated priorities</p>
              <p className="font-display text-xl font-semibold text-blue-300 mt-1">
                {analysis.guidance.moreAlignedOption}
              </p>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{analysis.guidance.reasoning}</p>
            <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-white/[0.08] text-xs">
              <div>
                <p className="text-slate-400 mb-1">Key trade-off to accept</p>
                <p className="text-slate-200 leading-relaxed">{analysis.guidance.keyTradeoff}</p>
              </div>
              <div>
                <p className="text-slate-400 mb-1">Practical next step</p>
                <p className="text-slate-200 leading-relaxed">{analysis.guidance.suggestedNextStep}</p>
              </div>
            </div>
            <p className="pt-3 border-t border-white/[0.08] text-xs text-slate-400 leading-relaxed">
              {analysis.guidance.uncertaintyDisclaimer}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

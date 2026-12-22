import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ArrowRight, GitBranch, Compass, Calculator, Briefcase, MessageSquare } from 'lucide-react';
import type { AppView, DecisionRecord, SavedScenario, UserProfile } from '../types/decision';
import { formatShortDate } from '../lib/demoData';

interface DashboardViewProps {
  user: UserProfile | null;
  isDemo: boolean;
  decisions: DecisionRecord[];
  scenarios: SavedScenario[];
  onNavigate: (view: AppView) => void;
  onSelectDecision: (decision: DecisionRecord) => void;
}

export function DashboardView({
  user,
  isDemo,
  decisions,
  scenarios,
  onNavigate,
  onSelectDecision,
}: DashboardViewProps) {
  const categoryMap = new Map<string, number>();
  for (const d of decisions) {
    categoryMap.set(d.category, (categoryMap.get(d.category) || 0) + 1);
  }
  const categoryData = Array.from(categoryMap.entries()).map(([category, count]) => ({
    category,
    count,
  }));

  const uniqueCategories = categoryMap.size;
  const firstName = user?.name ? user.name.split(' ')[0] : 'Explorer';

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-blue-300 mb-2">
            {isDemo ? 'Demo Workspace · Sample data loaded' : `Personal Workspace · ${user?.email ?? ''}`}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Welcome back, {firstName}.
          </h1>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            {user?.goalSummary ||
              'Explore trade-offs, stress-test financial numbers, and save structured decision analyses in one place.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('analyser')}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-3 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <GitBranch className="w-4 h-4" />
          <span>New Decision Analysis</span>
        </button>
      </div>

      {/* Key Overview Figures */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel-subtle rounded-2xl p-5">
          <p className="text-xs text-slate-400">Total decisions analysed</p>
          <p className="font-mono text-3xl font-semibold text-white mt-2 tabular-nums">{decisions.length}</p>
          <p className="text-xs text-slate-400 mt-1">Saved in {isDemo ? 'demo workspace' : 'your account'}</p>
        </div>
        <div className="glass-panel-subtle rounded-2xl p-5">
          <p className="text-xs text-slate-400">Saved scenarios</p>
          <p className="font-mono text-3xl font-semibold text-white mt-2 tabular-nums">{scenarios.length}</p>
          <p className="text-xs text-slate-400 mt-1">From the What-If Simulator</p>
        </div>
        <div className="glass-panel-subtle rounded-2xl p-5">
          <p className="text-xs text-slate-400">Decision categories explored</p>
          <p className="font-mono text-3xl font-semibold text-white mt-2 tabular-nums">{uniqueCategories}</p>
          <p className="text-xs text-slate-400 mt-1">Across life, work & finance</p>
        </div>
      </div>

      {/* Activity Chart & Quick Launch */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-7 glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">Decisions by Category</h2>
              <p className="text-xs text-slate-400 mt-0.5">Distribution of your saved analyses</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-blue-300 hover:text-blue-200 whitespace-nowrap cursor-pointer"
            >
              View all history
            </button>
          </div>
          {categoryData.length > 0 ? (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="category" tick={{ fill: '#CBD5E1', fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1224',
                      borderColor: 'rgba(148,163,184,0.28)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" name="Decisions" fill="#3B82F6" radius={[6, 6, 0, 0]} maxBarSize={54} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-60 flex flex-col items-center justify-center text-center px-4 border border-dashed border-white/[0.12] rounded-xl">
              <p className="text-sm text-slate-200 font-medium">No analyses saved yet</p>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Run your first AI Decision Analysis to populate your activity chart and category breakdown.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('analyser')}
                className="mt-4 text-xs font-semibold text-blue-300 hover:text-blue-200 cursor-pointer"
              >
                Start an analysis →
              </button>
            </div>
          )}
        </section>

        <section className="xl:col-span-5 glass-panel rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-white mb-1">Explore Tools</h2>
            <p className="text-xs text-slate-400 mb-5">Jump directly into any planning module</p>

            <div className="space-y-2.5">
              {[
                { view: 'simulator' as AppView, title: 'What-If Simulator', desc: 'Interactive sliders & projections', icon: Compass },
                { view: 'financial' as AppView, title: 'Financial Calculators', desc: 'Savings, EMI, education & ROI math', icon: Calculator },
                { view: 'career' as AppView, title: 'Career Transition Planner', desc: 'Skills gap & learning roadmap', icon: Briefcase },
                { view: 'assistant' as AppView, title: 'AI Reflection Assistant', desc: 'Ask follow-up questions freely', icon: MessageSquare },
              ].map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.view}
                    type="button"
                    onClick={() => onNavigate(tool.view)}
                    className="w-full flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-left bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 text-blue-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{tool.title}</p>
                        <p className="text-xs text-slate-400 truncate">{tool.desc}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Recent Decisions & Saved Scenarios */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-7 glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-white">Recent Decisions</h2>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs text-blue-300 hover:text-blue-200 cursor-pointer"
            >
              Manage history
            </button>
          </div>
          {decisions.length === 0 ? (
            <p className="text-sm text-slate-400 py-6">
              Your completed analyses will appear here so you can reopen, annotate, or compare them anytime.
            </p>
          ) : (
            <div className="divide-y divide-white/[0.07]">
              {decisions.slice(0, 4).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onSelectDecision(d)}
                  className="w-full py-3.5 flex items-start justify-between gap-4 text-left hover:bg-white/[0.02] -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{d.title}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      {d.category} · {d.input.options.length} options · {formatShortDate(d.createdAt)}
                      {d.isDemo ? ' · Demo' : ''}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="xl:col-span-5 glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-white">Saved Scenarios</h2>
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="text-xs text-blue-300 hover:text-blue-200 cursor-pointer"
            >
              Open simulator
            </button>
          </div>
          {scenarios.length === 0 ? (
            <p className="text-sm text-slate-400 py-6">
              Save projections from the What-If Simulator to keep track of key financial or relocation assumptions.
            </p>
          ) : (
            <div className="divide-y divide-white/[0.07]">
              {scenarios.slice(0, 4).map((s) => (
                <div key={s.id} className="py-3.5">
                  <p className="text-sm font-medium text-white">{s.title}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {s.category} · {formatShortDate(s.createdAt)}
                    {s.isDemo ? ' · Demo' : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

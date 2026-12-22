import { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ArrowRight, GraduationCap, TrendingUp } from 'lucide-react';
import { api } from '../lib/api';
import type { CareerRoadmap } from '../types/decision';

export function CareerModuleView() {
  const [currentRole, setCurrentRole] = useState('Software Developer');
  const [targetRole, setTargetRole] = useState('Product Manager');
  const [currentSkills, setCurrentSkills] = useState('Python, SQL, REST APIs, Agile sprints, system debugging');
  const [educationBackground, setEducationBackground] = useState('B.Tech in Computer Science');
  const [location, setLocation] = useState('India (Tier-1 Tech Hubs)');
  const [timeframeMonths, setTimeframeMonths] = useState(12);
  const [weeklyHours, setWeeklyHours] = useState(10);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [roadmap, setRoadmap] = useState<CareerRoadmap | null>(null);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.getCareerRoadmap({
        currentRole,
        targetRole,
        currentSkills,
        educationBackground,
        location,
        timeframeMonths,
        weeklyHours,
      });
      setRoadmap(res.roadmap);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate career roadmap.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-medium text-blue-300 mb-1">Career planning</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Career Decision Module
        </h1>
        <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
          Compare roles side by side, map skills gaps, explore education needs, and build a phased transition roadmap.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Current role</label>
            <input
              type="text"
              required
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value)}
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Target role</label>
            <input
              type="text"
              required
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Current skills & strengths</label>
          <input
            type="text"
            required
            value={currentSkills}
            onChange={(e) => setCurrentSkills(e.target.value)}
            className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Education background</label>
            <input
              type="text"
              value={educationBackground}
              onChange={(e) => setEducationBackground(e.target.value)}
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Region / job market</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Timeframe (months)</label>
            <input
              type="number"
              min={3}
              max={60}
              value={timeframeMonths}
              onChange={(e) => setTimeframeMonths(Number(e.target.value))}
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 font-mono text-sm text-white tabular-nums focus:outline-none focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Weekly study hours</label>
            <input
              type="number"
              min={2}
              max={50}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(Number(e.target.value))}
              className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-3.5 py-2.5 font-mono text-sm text-white tabular-nums focus:outline-none focus:border-blue-400"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/[0.08]">
          <p className="text-xs text-slate-400">
            Skill levels and salary notes are AI-generated illustrative estimates, not guaranteed offers.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{loading ? 'Building roadmap...' : 'Generate Career Comparison'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {loading && (
        <div className="glass-panel rounded-2xl p-10 text-center">
          <div className="mx-auto w-12 h-12 rounded-full border-2 border-blue-500/30 border-t-blue-400 animate-spin" />
          <p className="text-sm text-slate-300 mt-4">Analysing skills gap and designing your learning phases...</p>
        </div>
      )}

      {roadmap && !loading && (
        <div className="space-y-6 animate-fade-in">
          <section className="glass-panel rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-lg font-semibold text-white">Transition Summary</h2>
            <p className="text-sm text-slate-200 leading-relaxed">{roadmap.transitionSummary}</p>
            <p className="text-xs text-amber-200/90 pt-2 border-t border-white/[0.08]">{roadmap.salaryRangeNote}</p>
          </section>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <section className="xl:col-span-6 glass-panel rounded-2xl p-6">
              <h2 className="font-display text-base font-semibold text-white mb-4">Role Comparison</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-white/[0.1] text-slate-400">
                      <th className="py-2 pr-3 font-medium">Dimension</th>
                      <th className="py-2 pr-3 font-medium">{currentRole}</th>
                      <th className="py-2 font-medium text-blue-300">{targetRole}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {roadmap.roleComparison.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-3 pr-3 font-medium text-slate-200 align-top">{row.dimension}</td>
                        <td className="py-3 pr-3 text-slate-300 align-top leading-relaxed">{row.currentRole}</td>
                        <td className="py-3 text-slate-100 align-top leading-relaxed">{row.targetRole}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="xl:col-span-6 glass-panel rounded-2xl p-6">
              <h2 className="font-display text-base font-semibold text-white mb-1">Skills Gap Chart</h2>
              <p className="text-xs text-slate-400 mb-4">Current estimate vs. target proficiency (1–100)</p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={roadmap.skillsGap.map((s) => ({
                      skill: s.skill.length > 18 ? `${s.skill.slice(0, 16)}…` : s.skill,
                      Current: s.currentLevelEstimate,
                      Target: s.targetLevel,
                    }))}
                    margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                    <XAxis dataKey="skill" tick={{ fill: '#CBD5E1', fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0B1224',
                        borderColor: 'rgba(148,163,184,0.28)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Current" fill="#60A5FA" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Target" fill="#A78BFA" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-blue-400" />
                <h2 className="font-display text-base font-semibold text-white">Education & Certifications</h2>
              </div>
              <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside leading-relaxed">
                {roadmap.educationRequirements.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="glass-panel rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-violet-400" />
                <h2 className="font-display text-base font-semibold text-white">Growth Possibilities</h2>
              </div>
              <ul className="space-y-2 text-sm text-slate-300 list-disc list-inside leading-relaxed">
                {roadmap.growthPossibilities.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="glass-panel rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-white">Learning Roadmap</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {roadmap.roadmapPhases.map((phase, i) => (
                <div key={i} className="pt-4 border-t border-white/[0.12] space-y-2">
                  <p className="font-mono text-xs text-blue-300">{phase.duration}</p>
                  <h3 className="font-display text-base font-semibold text-white">{phase.phase}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{phase.focus}</p>
                  <ul className="space-y-1 text-xs text-slate-200 pt-1">
                    {phase.milestones.map((m, idx) => (
                      <li key={idx}>· {m}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

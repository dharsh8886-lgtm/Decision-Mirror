import { useState, useMemo, useEffect } from 'react';
import { Trash2, ArrowLeft, Search, Check, MessageSquare, GitCompare } from 'lucide-react';
import { AnalysisResultView } from './AnalysisResultView';
import { formatShortDate } from '../lib/demoData';
import type { DecisionRecord, SavedScenario } from '../types/decision';

interface HistoryViewProps {
  decisions: DecisionRecord[];
  scenarios: SavedScenario[];
  initialSelectedId?: string | null;
  onInitialSelectedConsumed?: () => void;
  onUpdateNotes: (id: string, notes: string) => Promise<void>;
  onDeleteDecision: (id: string) => Promise<void>;
  onDeleteScenario: (id: string) => Promise<void>;
  onDiscussInChat: (contextSummary: string) => void;
}

export function HistoryView({
  decisions,
  scenarios,
  initialSelectedId,
  onInitialSelectedConsumed,
  onUpdateNotes,
  onDeleteDecision,
  onDeleteScenario,
  onDiscussInChat,
}: HistoryViewProps) {
  const [subTab, setSubTab] = useState<'decisions' | 'scenarios'>('decisions');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId ?? null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);

  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteScenarioId, setConfirmDeleteScenarioId] = useState<string | null>(null);

  // Sync initial selection from dashboard click
  const activeDecision = useMemo(() => {
    const id = selectedId ?? initialSelectedId ?? null;
    if (!id) return null;
    return decisions.find((d) => d.id === id) ?? null;
  }, [selectedId, initialSelectedId, decisions]);

  useEffect(() => {
    setNotesDraft(activeDecision ? activeDecision.notes : '');
    setNotesSaved(false);
  }, [activeDecision?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const d of decisions) set.add(d.category);
    return Array.from(set);
  }, [decisions]);

  const filteredDecisions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return decisions.filter((d) => {
      const catOk = categoryFilter === 'All' || d.category === categoryFilter;
      const textOk =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.notes.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [decisions, search, categoryFilter]);

  function openDecision(d: DecisionRecord) {
    setSelectedId(d.id);
    setNotesDraft(d.notes);
    setNotesSaved(false);
    setShowCompare(false);
    onInitialSelectedConsumed?.();
  }

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  }

  async function handleSaveNotes() {
    if (!activeDecision) return;
    setSavingNotes(true);
    setNotesSaved(false);
    try {
      await onUpdateNotes(activeDecision.id, notesDraft);
      setNotesSaved(true);
    } finally {
      setSavingNotes(false);
    }
  }

  // Detail View
  if (activeDecision) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              onInitialSelectedConsumed?.();
            }}
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Decision History</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onDiscussInChat(
                `Saved Decision: ${activeDecision.title}\nOptions: ${activeDecision.input.options.join(', ')}\nObjective: ${activeDecision.input.mainObjective}\nPersonal Notes: ${activeDecision.notes || 'None'}`,
              )
            }
            className="inline-flex items-center gap-2 rounded-xl border border-slate-600/70 hover:border-slate-400 px-3.5 py-2 text-xs font-medium text-white cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Ask AI about this decision</span>
          </button>
        </div>

        {/* Personal Notes Panel */}
        <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-white">Personal Notes</h2>
            <span className="text-xs text-slate-400">
              Saved {formatShortDate(activeDecision.updatedAt)}
            </span>
          </div>
          <textarea
            rows={3}
            value={notesDraft}
            onChange={(e) => {
              setNotesDraft(e.target.value);
              setNotesSaved(false);
            }}
            placeholder="Write down follow-up questions, mentor feedback, or your final reasoning..."
            className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 resize-none"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-emerald-300 flex items-center gap-1.5">
              {notesSaved && (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Notes updated</span>
                </>
              )}
            </span>
            <button
              type="button"
              onClick={handleSaveNotes}
              disabled={savingNotes}
              className="rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {savingNotes ? 'Saving...' : 'Save Notes'}
            </button>
          </div>
        </section>

        <AnalysisResultView input={activeDecision.input} analysis={activeDecision.analysis} />
      </div>
    );
  }

  // Side-by-side comparison mode
  if (showCompare && compareIds.length === 2) {
    const first = decisions.find((d) => d.id === compareIds[0]);
    const second = decisions.find((d) => d.id === compareIds[1]);
    if (first && second) {
      return (
        <div className="space-y-6 animate-fade-in">
          <button
            type="button"
            onClick={() => setShowCompare(false)}
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Decision History</span>
          </button>

          <h1 className="font-display text-2xl font-bold text-white">Side-by-Side Scenario Comparison</h1>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[first, second].map((item) => (
              <div key={item.id} className="glass-panel rounded-2xl p-6 space-y-4">
                <div className="border-b border-white/[0.08] pb-3">
                  <p className="text-xs text-blue-300">
                    {item.category} · {item.input.riskTolerance} risk · {formatShortDate(item.createdAt)}
                  </p>
                  <h2 className="font-display text-lg font-semibold text-white mt-1">{item.title}</h2>
                </div>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-400">Main objective</p>
                    <p className="text-slate-200 mt-0.5">{item.input.mainObjective}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">More aligned direction</p>
                    <p className="text-blue-300 font-medium mt-0.5">{item.analysis.guidance.moreAlignedOption}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Key trade-off</p>
                    <p className="text-slate-300 mt-0.5">{item.analysis.guidance.keyTradeoff}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Expected scenario</p>
                    <p className="text-slate-300 mt-0.5">{item.analysis.scenarios.expected.description}</p>
                  </div>
                  {item.notes && (
                    <div className="pt-2 border-t border-white/[0.08]">
                      <p className="text-xs text-slate-400">Your notes</p>
                      <p className="text-slate-200 mt-0.5">{item.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-300 mb-1">Archive & notes</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Decision History
          </h1>
          <p className="text-sm text-slate-300 mt-1.5">
            Revisit previous analyses, compare any two decisions side by side, update personal notes, or remove records.
          </p>
        </div>
        {subTab === 'decisions' && compareIds.length === 2 && (
          <button
            type="button"
            onClick={() => setShowCompare(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2 text-sm font-semibold text-white cursor-pointer whitespace-nowrap"
          >
            <GitCompare className="w-4 h-4" />
            <span>Compare Selected (2)</span>
          </button>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-navy-900/80 border border-white/[0.08] w-fit">
        <button
          type="button"
          onClick={() => setSubTab('decisions')}
          className={`px-4 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
            subTab === 'decisions' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
          }`}
        >
          Decisions ({decisions.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('scenarios')}
          className={`px-4 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
            subTab === 'scenarios' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
          }`}
        >
          Saved Scenarios ({scenarios.length})
        </button>
      </div>

      {subTab === 'decisions' && (
        <>
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search decisions or personal notes..."
                className="w-full rounded-xl bg-navy-950/70 border border-slate-700/70 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    categoryFilter === cat
                      ? 'bg-white/[0.12] text-white'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredDecisions.length === 0 ? (
            <div className="glass-panel rounded-2xl p-10 text-center">
              <p className="text-base font-medium text-white">No saved decisions match your filter</p>
              <p className="text-sm text-slate-400 mt-1">
                Try clearing your search or run a new analysis in the AI Decision Analyser.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredDecisions.map((d) => {
                const isSelectedForCompare = compareIds.includes(d.id);
                return (
                  <article key={d.id} className="glass-panel rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-400">
                        {d.category} · {d.input.options.length} options · {formatShortDate(d.createdAt)}
                        {d.isDemo ? ' · Demo' : ''}
                      </p>
                      <button
                        type="button"
                        onClick={() => openDecision(d)}
                        className="font-display text-lg font-semibold text-white hover:text-blue-300 transition-colors text-left mt-1 cursor-pointer"
                      >
                        {d.title}
                      </button>
                      <p className="text-xs text-slate-300 mt-1.5 line-clamp-2">
                        Aligned direction: {d.analysis.guidance.moreAlignedOption}
                      </p>
                      {d.notes && (
                        <p className="text-xs text-slate-400 mt-1 truncate">Note: {d.notes}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleCompare(d.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                          isSelectedForCompare
                            ? 'border-blue-400 bg-blue-500/20 text-blue-200'
                            : 'border-white/[0.12] text-slate-300 hover:text-white'
                        }`}
                      >
                        {isSelectedForCompare ? 'Selected' : 'Compare'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openDecision(d)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] text-white cursor-pointer whitespace-nowrap"
                      >
                        Open Report
                      </button>
                      {confirmDeleteId === d.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteDecision(d.id);
                              setConfirmDeleteId(null);
                              setCompareIds((prev) => prev.filter((x) => x !== d.id));
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete ${d.title}`}
                          onClick={() => setConfirmDeleteId(d.id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-white/[0.05] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {subTab === 'scenarios' && (
        <div className="space-y-3">
          {scenarios.length === 0 ? (
            <div className="glass-panel rounded-2xl p-10 text-center">
              <p className="text-base font-medium text-white">No saved scenarios yet</p>
              <p className="text-sm text-slate-400 mt-1">
                Save a projection from the What-If Simulator to revisit it here.
              </p>
            </div>
          ) : (
            scenarios.map((s) => (
              <article key={s.id} className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-slate-400">
                    {s.category} · {formatShortDate(s.createdAt)}
                    {s.isDemo ? ' · Demo' : ''}
                  </p>
                  <h3 className="font-display text-base font-semibold text-white">{s.title}</h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono text-slate-300 pt-1 tabular-nums">
                    {Object.entries(s.mathSummary).map(([k, v]) => (
                      <span key={k}>
                        {k}: {typeof v === 'number' ? v.toLocaleString('en-IN') : v}
                      </span>
                    ))}
                  </div>
                </div>
                {confirmDeleteScenarioId === s.id ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await onDeleteScenario(s.id);
                        setConfirmDeleteScenarioId(null);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteScenarioId(null)}
                      className="px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label={`Delete scenario ${s.title}`}
                    onClick={() => setConfirmDeleteScenarioId(s.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-white/[0.05] cursor-pointer shrink-0 self-start sm:self-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  GitBranch,
  Compass,
  Calculator,
  Briefcase,
  Layers,
  History,
  MessageSquare,
  User,
  LogOut,
  Menu,
  X,
  Home,
} from 'lucide-react';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { BrandMark } from './components/BrandMark';
import { DashboardView } from './components/DashboardView';
import { DecisionAnalyserView } from './components/DecisionAnalyserView';
import { WhatIfSimulatorView } from './components/WhatIfSimulatorView';
import { FinancialModuleView } from './components/FinancialModuleView';
import { CareerModuleView } from './components/CareerModuleView';
import { LifeModuleView } from './components/LifeModuleView';
import { HistoryView } from './components/HistoryView';
import { ChatAssistantView } from './components/ChatAssistantView';
import { ProfileView } from './components/ProfileView';
import { api, setAuthToken } from './lib/api';
import { DEMO_DECISIONS, DEMO_SCENARIOS } from './lib/demoData';
import type {
  AppView,
  CurrencyCode,
  DecisionAnalysis,
  DecisionInput,
  DecisionRecord,
  RiskTolerance,
  SavedScenario,
  UserProfile,
} from './types/decision';

const DEMO_DECISIONS_KEY = 'dm_demo_decisions_v1';
const DEMO_SCENARIOS_KEY = 'dm_demo_scenarios_v1';
const DEMO_PREFS_KEY = 'dm_demo_prefs_v1';

const NAV_ITEMS: Array<{ id: AppView; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analyser', label: 'Decision Analyser', icon: GitBranch },
  { id: 'simulator', label: 'What-If Simulator', icon: Compass },
  { id: 'financial', label: 'Financial Tools', icon: Calculator },
  { id: 'career', label: 'Career Module', icon: Briefcase },
  { id: 'life', label: 'Life Decisions', icon: Layers },
  { id: 'history', label: 'Decision History', icon: History },
  { id: 'assistant', label: 'AI Assistant', icon: MessageSquare },
  { id: 'profile', label: 'Profile', icon: User },
];

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [mode, setMode] = useState<'landing' | 'demo' | 'auth'>('landing');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [view, setView] = useState<AppView>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');

  const [decisions, setDecisions] = useState<DecisionRecord[]>([]);
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [demoCurrency, setDemoCurrency] = useState<CurrencyCode>(() =>
    loadLocal<{ currency?: CurrencyCode }>(DEMO_PREFS_KEY, {}).currency || 'INR',
  );
  const [demoRisk, setDemoRisk] = useState<RiskTolerance>(() =>
    loadLocal<{ riskDefault?: RiskTolerance }>(DEMO_PREFS_KEY, {}).riskDefault || 'Moderate',
  );

  const [prefillInput, setPrefillInput] = useState<DecisionInput | null>(null);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [chatContext, setChatContext] = useState<string | null>(null);

  const isDemo = mode === 'demo';
  const activeCurrency: CurrencyCode = user?.currency || demoCurrency;
  const activeRisk: RiskTolerance = user?.riskDefault || demoRisk;

  // Hydrate demo data when entering demo mode
  const enterDemo = useCallback(() => {
    setMode('demo');
    setUser(null);
    setAuthModalOpen(false);
    setView('dashboard');
    setDecisions(loadLocal<DecisionRecord[]>(DEMO_DECISIONS_KEY, DEMO_DECISIONS));
    setScenarios(loadLocal<SavedScenario[]>(DEMO_SCENARIOS_KEY, DEMO_SCENARIOS));
  }, []);

  // Load user's saved records after login/signup
  const loadAuthenticatedWorkspace = useCallback(async (authedUser: UserProfile) => {
    setUser(authedUser);
    setMode('auth');
    setAuthModalOpen(false);
    setView('dashboard');
    try {
      const [decRes, scenRes] = await Promise.all([api.listDecisions(), api.listScenarios()]);
      setDecisions(decRes.decisions);
      setScenarios(scenRes.scenarios);
    } catch (err) {
      console.error('Failed to load workspace records:', err);
    }
  }, []);

  // Persist demo changes to localStorage only in demo mode
  useEffect(() => {
    if (mode === 'demo') {
      try {
        localStorage.setItem(DEMO_DECISIONS_KEY, JSON.stringify(decisions));
      } catch {
        // Ignore storage quota errors gracefully
      }
    }
  }, [mode, decisions]);

  useEffect(() => {
    if (mode === 'demo') {
      try {
        localStorage.setItem(DEMO_SCENARIOS_KEY, JSON.stringify(scenarios));
      } catch {
        // Ignore storage quota errors gracefully
      }
    }
  }, [mode, scenarios]);

  async function handleSaveDecision(input: DecisionInput, analysis: DecisionAnalysis) {
    const title = input.question.length > 90 ? `${input.question.slice(0, 87)}…` : input.question;
    if (mode === 'auth') {
      const res = await api.saveDecision({
        title,
        category: input.category,
        input,
        analysis,
        notes: '',
      });
      setDecisions((prev) => [res.decision, ...prev]);
    } else {
      const now = new Date().toISOString();
      const record: DecisionRecord = {
        id: crypto.randomUUID(),
        title,
        category: input.category,
        createdAt: now,
        updatedAt: now,
        notes: '',
        input,
        analysis,
        isDemo: true,
      };
      setDecisions((prev) => [record, ...prev]);
    }
  }

  async function handleUpdateNotes(id: string, notes: string) {
    if (mode === 'auth') {
      const res = await api.updateDecision(id, { notes });
      setDecisions((prev) => prev.map((d) => (d.id === id ? res.decision : d)));
    } else {
      const now = new Date().toISOString();
      setDecisions((prev) => prev.map((d) => (d.id === id ? { ...d, notes, updatedAt: now } : d)));
    }
  }

  async function handleDeleteDecision(id: string) {
    if (mode === 'auth') {
      await api.deleteDecision(id);
    }
    setDecisions((prev) => prev.filter((d) => d.id !== id));
  }

  async function handleSaveScenario(payload: Omit<SavedScenario, 'id' | 'createdAt' | 'isDemo'>) {
    if (mode === 'auth') {
      const res = await api.saveScenario(payload);
      setScenarios((prev) => [res.scenario, ...prev]);
    } else {
      const scen: SavedScenario = {
        ...payload,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        isDemo: true,
      };
      setScenarios((prev) => [scen, ...prev]);
    }
  }

  async function handleDeleteScenario(id: string) {
    if (mode === 'auth') {
      await api.deleteScenario(id);
    }
    setScenarios((prev) => prev.filter((s) => s.id !== id));
  }

  async function handleUpdateProfile(data: {
    name: string;
    goalSummary: string;
    riskDefault: RiskTolerance;
    currency: CurrencyCode;
  }) {
    if (mode === 'auth') {
      const res = await api.updateProfile(data);
      setUser(res.user);
    } else {
      setDemoCurrency(data.currency);
      setDemoRisk(data.riskDefault);
      localStorage.setItem(DEMO_PREFS_KEY, JSON.stringify({ currency: data.currency, riskDefault: data.riskDefault }));
    }
  }

  async function handleDeleteAccountOrResetDemo() {
    if (mode === 'auth') {
      await api.deleteAccount();
      setAuthToken(null);
      setUser(null);
      setDecisions([]);
      setScenarios([]);
      setMode('landing');
    } else {
      setDecisions(DEMO_DECISIONS);
      setScenarios(DEMO_SCENARIOS);
      localStorage.setItem(DEMO_DECISIONS_KEY, JSON.stringify(DEMO_DECISIONS));
      localStorage.setItem(DEMO_SCENARIOS_KEY, JSON.stringify(DEMO_SCENARIOS));
    }
  }

  async function handleLogout() {
    if (mode === 'auth') {
      try {
        await api.logout();
      } catch {
        // Ignore logout network hiccups
      }
      setAuthToken(null);
    }
    setUser(null);
    setMode('landing');
    setSidebarOpen(false);
  }

  function handleNavigate(next: AppView) {
    setView(next);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (mode === 'landing') {
    return (
      <>
        <LandingPage
          onGetStarted={() => {
            setAuthModalMode('signup');
            setAuthModalOpen(true);
          }}
          onLogin={() => {
            setAuthModalMode('login');
            setAuthModalOpen(true);
          }}
          onExploreDemo={enterDemo}
        />
        <AuthModal
          isOpen={authModalOpen}
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={loadAuthenticatedWorkspace}
          onExploreDemo={enterDemo}
        />
      </>
    );
  }

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === view)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-[#060B18] text-slate-100 hero-mesh flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-white/[0.08] bg-[#070D1D]/90 backdrop-blur-xl sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-white/[0.08]">
          <BrandMark className="w-6 h-6" />
          <span className="font-display text-base font-bold tracking-tight text-white">Decision Mirror</span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-blue-600/20 text-white border border-blue-400/30'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-300' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/[0.08] space-y-1.5">
          {isDemo && (
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('signup');
                setAuthModalOpen(true);
              }}
              className="w-full rounded-xl bg-blue-600 hover:bg-blue-500 px-3 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              Sign up to save securely
            </button>
          )}
          <button
            type="button"
            onClick={() => setMode('landing')}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-white/[0.04] cursor-pointer"
          >
            <Home className="w-4 h-4 text-slate-400" />
            <span>Back to Home</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-white/[0.04] cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-slate-400" />
            <span>{isDemo ? 'Exit Demo' : 'Log Out'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#030712]/75 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#070D1D] border-r border-white/[0.1] flex flex-col h-full">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <BrandMark className="w-6 h-6" />
                <span className="font-display text-base font-bold text-white">Decision Mirror</span>
              </div>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setSidebarOpen(false)}
                className="p-2 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-blue-600/20 text-white border border-blue-400/30'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-white/[0.08] space-y-1.5">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs text-slate-300 hover:text-white"
              >
                <LogOut className="w-4 h-4" />
                <span>{isDemo ? 'Exit Demo' : 'Log Out'}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-white/[0.08] bg-[#060B18]/80 backdrop-blur-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.06]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-sm font-medium text-slate-300 truncate">
              Workspace <span className="text-slate-500 mx-1.5">/</span>
              <span className="text-white">{activeNavLabel}</span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-slate-400 whitespace-nowrap">
              {isDemo ? 'Demo Mode' : user?.name} · {activeCurrency}
            </span>
            {isDemo ? (
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('login');
                  setAuthModalOpen(true);
                }}
                className="rounded-lg border border-slate-600/70 hover:border-slate-400 px-3 py-1.5 text-xs font-medium text-white cursor-pointer whitespace-nowrap"
              >
                Log In
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleNavigate('profile')}
                className="w-8 h-8 rounded-full bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-xs font-semibold text-white cursor-pointer"
                aria-label="Open profile"
              >
                {(user?.name || 'U').charAt(0).toUpperCase()}
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {view === 'dashboard' && (
            <DashboardView
              user={user}
              isDemo={isDemo}
              decisions={decisions}
              scenarios={scenarios}
              onNavigate={handleNavigate}
              onSelectDecision={(d) => {
                setSelectedHistoryId(d.id);
                handleNavigate('history');
              }}
            />
          )}

          {view === 'analyser' && (
            <DecisionAnalyserView
              defaultRisk={activeRisk}
              prefillInput={prefillInput}
              onPrefillConsumed={() => setPrefillInput(null)}
              onSaveDecision={handleSaveDecision}
              onDiscussInChat={(ctx) => {
                setChatContext(ctx);
                handleNavigate('assistant');
              }}
            />
          )}

          {view === 'simulator' && (
            <WhatIfSimulatorView
              currency={activeCurrency}
              onSaveScenario={handleSaveScenario}
            />
          )}

          {view === 'financial' && <FinancialModuleView currency={activeCurrency} />}

          {view === 'career' && <CareerModuleView />}

          {view === 'life' && (
            <LifeModuleView
              onLaunchTemplate={(tpl) => {
                setPrefillInput(tpl);
                handleNavigate('analyser');
              }}
            />
          )}

          {view === 'history' && (
            <HistoryView
              decisions={decisions}
              scenarios={scenarios}
              initialSelectedId={selectedHistoryId}
              onInitialSelectedConsumed={() => setSelectedHistoryId(null)}
              onUpdateNotes={handleUpdateNotes}
              onDeleteDecision={handleDeleteDecision}
              onDeleteScenario={handleDeleteScenario}
              onDiscussInChat={(ctx) => {
                setChatContext(ctx);
                handleNavigate('assistant');
              }}
            />
          )}

          {view === 'assistant' && (
            <ChatAssistantView
              activeContext={chatContext}
              onClearContext={() => setChatContext(null)}
            />
          )}

          {view === 'profile' && (
            <ProfileView
              user={user}
              isDemo={isDemo}
              onUpdateProfile={handleUpdateProfile}
              onDeleteAccountOrResetDemo={handleDeleteAccountOrResetDemo}
              onOpenAuth={() => {
                setAuthModalMode('signup');
                setAuthModalOpen(true);
              }}
            />
          )}
        </main>
      </div>

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={loadAuthenticatedWorkspace}
        onExploreDemo={enterDemo}
      />
    </div>
  );
}

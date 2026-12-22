import { useState } from 'react';
import {
  ArrowRight,
  Compass,
  GitBranch,
  Calculator,
  Briefcase,
  MessageSquare,
  History,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { SAMPLE_TESTIMONIALS } from '../lib/demoData';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
  onExploreDemo: () => void;
}

const FEATURES = [
  {
    number: '01',
    title: 'AI Decision Analyser',
    description:
      'Enter options, constraints, budget, timeline, and risk tolerance. Receive a structured comparison covering advantages, trade-offs, risks, hidden opportunities, and three future scenarios.',
    icon: GitBranch,
    span: 'lg:col-span-2',
  },
  {
    number: '02',
    title: 'What-If Simulator',
    description:
      'Adjust savings, return rate, income lift, or cost changes with live sliders and charts. Mathematical projections stay clearly separated from AI qualitative estimates.',
    icon: Compass,
    span: 'lg:col-span-1',
  },
  {
    number: '03',
    title: 'Financial Decision Toolkit',
    description:
      'Formula-driven calculators for monthly savings compounding, expense tradeoffs, loan EMI schedules, education ROI comparison, and investment scenarios.',
    icon: Calculator,
    span: 'lg:col-span-1',
  },
  {
    number: '04',
    title: 'Career & Life Roadmaps',
    description:
      'Evaluate career transitions, skills gaps, education requirements, relocation economics, business experiments, and personal milestones in dedicated modules.',
    icon: Briefcase,
    span: 'lg:col-span-2',
  },
  {
    number: '05',
    title: 'Decision History & Comparison',
    description:
      'Save past analyses, annotate them with personal notes, compare scenarios side by side, and delete any record whenever you choose.',
    icon: History,
    span: 'lg:col-span-1',
  },
  {
    number: '06',
    title: 'Reflective AI Assistant',
    description:
      'A calm conversational partner that asks sharp follow-up questions, explains trade-offs simply, and surfaces alternatives without claiming to predict the future.',
    icon: MessageSquare,
    span: 'lg:col-span-2',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Frame the decision',
    detail: 'Describe the choice, list two or more options, and set your budget, time horizon, and risk comfort.',
  },
  {
    step: '02',
    title: 'Run structured analysis',
    detail: 'Combine exact financial math with Gemini-powered scenario framing across best, expected, and worst cases.',
  },
  {
    step: '03',
    title: 'Compare visually',
    detail: 'Review option bars, multi-factor radar comparisons, projection curves, and risk-versus-opportunity plots.',
  },
  {
    step: '04',
    title: 'Decide with ownership',
    detail: 'Save the analysis, add private notes, revisit over time, and keep full control over every final choice.',
  },
];

export function LandingPage({ onGetStarted, onLogin, onExploreDemo }: LandingPageProps) {
  const [selectedPath, setSelectedPath] = useState<'both' | 'A' | 'B'>('both');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#060B18] text-slate-100 hero-mesh">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#060B18]/80 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <a href="#home" className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <BrandMark className="w-6 h-6" />
            <span className="font-display text-lg font-bold tracking-tight text-white">Decision Mirror</span>
          </a>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <a href="#home" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Home
            </a>
            <a href="#features" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#about" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              About
            </a>
            <button
              type="button"
              onClick={onLogin}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Login
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onGetStarted}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-blue-600 hover:bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get Started
            </button>
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.06]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/[0.08] bg-[#0B1224] px-5 py-4 space-y-3">
            <a
              href="#home"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-sm text-slate-200"
            >
              Home
            </a>
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-sm text-slate-200"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-sm text-slate-200"
            >
              How It Works
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-sm text-slate-200"
            >
              About
            </a>
            <div className="pt-2 border-t border-white/[0.08] flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogin();
                }}
                className="flex-1 py-2.5 rounded-lg border border-slate-600/70 text-sm font-medium text-white"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onGetStarted();
                }}
                className="flex-1 py-2.5 rounded-lg bg-blue-600 text-sm font-semibold text-white"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="relative pt-14 pb-20 sm:pt-20 sm:pb-24 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-blue-300 tracking-wide mb-4">
                Decision Mirror · Personal decision intelligence
              </p>
              <h1
                className="font-display font-extrabold text-white tracking-tight leading-[1.08]"
                style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.85rem)', textWrap: 'balance' }}
              >
                Every Decision Shapes Your Future.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Explore possibilities. Understand consequences. Make confident decisions across education, career, finance, business, and life.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onExploreDemo}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-600/70 hover:border-slate-400 hover:bg-white/[0.04] px-6 py-3 text-sm font-medium text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Demo</span>
                </button>
              </div>

              <div className="mt-10 pt-6 border-t border-white/[0.09] grid grid-cols-3 gap-4 text-left">
                <div>
                  <p className="font-mono text-lg font-semibold text-white tabular-nums">7 Sections</p>
                  <p className="text-xs text-slate-400 mt-0.5">Structured AI report</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-semibold text-white tabular-nums">5 Calculators</p>
                  <p className="text-xs text-slate-400 mt-0.5">Exact financial math</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-semibold text-white tabular-nums">4 Charts</p>
                  <p className="text-xs text-slate-400 mt-0.5">Visual risk & upside</p>
                </div>
              </div>
            </div>

            {/* Right Interactive Diverging Paths Visual */}
            <div className="lg:col-span-6 flex">
              <div className="glass-panel rounded-2xl overflow-hidden w-full flex flex-col">
                <div className="relative h-56 sm:h-64 bg-navy-900 overflow-hidden">
                  <img
                    src="/src/assets/images/decision_hero_paths_1797928428658.jpg"
                    alt="Two illuminated architectural paths diverging over a dark reflective pool"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1224] via-[#0B1224]/35 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-300">Interactive preview</p>
                      <p className="text-sm font-semibold text-white">Diverging Decision Paths</p>
                    </div>
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-[#060B18]/80 border border-white/[0.12]">
                      {(['both', 'A', 'B'] as const).map((choice) => (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => setSelectedPath(choice)}
                          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            selectedPath === choice
                              ? 'bg-blue-600 text-white'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {choice === 'both' ? 'Compare' : `Path ${choice}`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Animated Dual-Path SVG Diagram */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div className="w-full">
                    <svg
                      viewBox="0 0 560 156"
                      className="w-full h-auto"
                      role="img"
                      aria-label="Animated visualization comparing two possible decision trajectories over time"
                    >
                      <defs>
                        <linearGradient id="pathAGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#3B82F6" stopOpacity="1" />
                        </linearGradient>
                        <linearGradient id="pathBGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#7C3AED" stopOpacity="1" />
                        </linearGradient>
                      </defs>

                      {/* Grid reference lines */}
                      <line x1="24" y1="78" x2="536" y2="78" stroke="rgba(148,163,184,0.16)" strokeDasharray="3 5" />
                      <line x1="200" y1="16" x2="200" y2="140" stroke="rgba(148,163,184,0.09)" />
                      <line x1="368" y1="16" x2="368" y2="140" stroke="rgba(148,163,184,0.09)" />

                      {/* Path A: High Growth, Higher Variance */}
                      <path
                        d="M 48 78 C 145 78, 195 36, 305 32 C 395 29, 455 18, 512 24"
                        fill="none"
                        stroke="url(#pathAGrad)"
                        strokeWidth={selectedPath === 'B' ? 1.5 : 3}
                        strokeLinecap="round"
                        style={{ opacity: selectedPath === 'B' ? 0.25 : 1, transition: 'opacity 200ms ease' }}
                      />
                      <circle
                        cx="512"
                        cy="24"
                        r={selectedPath === 'A' ? 6 : 4.5}
                        fill="#60A5FA"
                        className="animate-path-pulse"
                        style={{ opacity: selectedPath === 'B' ? 0.25 : 1 }}
                      />

                      {/* Path B: Steady Compounding, Lower Risk */}
                      <path
                        d="M 48 78 C 145 78, 195 104, 305 112 C 395 118, 455 116, 512 108"
                        fill="none"
                        stroke="url(#pathBGrad)"
                        strokeWidth={selectedPath === 'A' ? 1.5 : 3}
                        strokeLinecap="round"
                        style={{ opacity: selectedPath === 'A' ? 0.25 : 1, transition: 'opacity 200ms ease' }}
                      />
                      <circle
                        cx="512"
                        cy="108"
                        r={selectedPath === 'B' ? 6 : 4.5}
                        fill="#A78BFA"
                        className="animate-path-pulse"
                        style={{ opacity: selectedPath === 'A' ? 0.25 : 1 }}
                      />

                      {/* Origin node */}
                      <circle cx="48" cy="78" r="6" fill="#F8FAFC" stroke="#2563EB" strokeWidth="2.5" />

                      {/* Axis labels */}
                      <text x="30" y="102" fill="#CBD5E1" fontSize="11" fontFamily="DM Sans, sans-serif">
                        Today
                      </text>
                      <text x="180" y="148" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                        12 Months
                      </text>
                      <text x="348" y="148" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                        24 Months
                      </text>
                      <text x="486" y="148" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                        36 Months
                      </text>
                    </svg>
                  </div>

                  <div className="mt-4 grid sm:grid-cols-2 gap-4 pt-4 border-t border-white/[0.08]">
                    <div
                      className={`transition-opacity duration-200 ${
                        selectedPath === 'B' ? 'opacity-40' : 'opacity-100'
                      }`}
                    >
                      <p className="text-xs font-medium text-blue-300">Path A · Full-time Pivot / MBA</p>
                      <p className="text-sm text-slate-200 mt-1">
                        Higher upside ceiling, larger upfront investment, wider uncertainty band.
                      </p>
                    </div>
                    <div
                      className={`transition-opacity duration-200 ${
                        selectedPath === 'A' ? 'opacity-40' : 'opacity-100'
                      }`}
                    >
                      <p className="text-xs font-medium text-violet-300">Path B · Stay & Upskill</p>
                      <p className="text-sm text-slate-200 mt-1">
                        Steady savings compounding, preserved flexibility, lower downside exposure.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Overview - Asymmetric Bento Grid */}
      <section id="features" className="py-20 px-5 sm:px-8 border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-blue-300 mb-2">Core capabilities</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight" style={{ textWrap: 'balance' }}>
              Everything needed to examine high-stakes choices clearly.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.number}
                  className={`glass-panel rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${feat.span}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="font-mono text-xs text-slate-400 tabular-nums">{feat.number}.</span>
                      <Icon className="w-5 h-5 text-blue-400" />
                    </div>
                    <h3 className="font-display text-xl font-semibold text-white">{feat.title}</h3>
                    <p className="mt-2.5 text-sm text-slate-300 leading-relaxed max-w-2xl">{feat.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-5 sm:px-8 border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-violet-300 mb-2">How it works</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight" style={{ textWrap: 'balance' }}>
              A repeatable process from uncertainty to action.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((item) => (
              <div key={item.step} className="pt-5 border-t border-white/[0.14]">
                <p className="font-mono text-sm font-medium text-blue-300 tabular-nums">{item.step}</p>
                <h3 className="font-display text-lg font-semibold text-white mt-2">{item.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed mt-2">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Testimonials */}
      <section className="py-20 px-5 sm:px-8 border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-blue-300 mb-2">Illustrative stories</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                How structured reflection shifts real choices.
              </h2>
            </div>
            <p className="text-xs text-slate-400">All quotes below are clearly labelled sample content.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <article key={item.name} className="glass-panel-subtle rounded-2xl p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-slate-400 mb-3">
                    {item.sampleLabel} · {item.decision}
                  </p>
                  <p className="text-sm text-slate-200 leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
                </div>
                <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-full overflow-hidden bg-navy-800 shrink-0">
                    <img
                      src={item.avatar}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.name}</p>
                    <p className="text-xs text-slate-400">
                      {item.role} · {item.location}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* About / Privacy & Responsible AI */}
      <section id="about" className="py-20 px-5 sm:px-8 border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-blue-300 mb-2">About & responsible AI</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight" style={{ textWrap: 'balance' }}>
              Built to clarify your thinking, never to decide for you.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
              Decision Mirror pairs deterministic financial formulas with structured AI scenario analysis so you can spot blind spots, weigh trade-offs calmly, and act with clear reasoning.
            </p>
          </div>
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-5">
            <div className="glass-panel-subtle rounded-2xl p-5">
              <ShieldCheck className="w-5 h-5 text-blue-400 mb-3" />
              <h3 className="font-display text-base font-semibold text-white">No false certainty</h3>
              <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                AI-generated narratives and scores are labelled as illustrative estimates. Exact mathematical calculations are separated clearly from qualitative commentary.
              </p>
            </div>
            <div className="glass-panel-subtle rounded-2xl p-5">
              <ShieldCheck className="w-5 h-5 text-violet-400 mb-3" />
              <h3 className="font-display text-base font-semibold text-white">Privacy & control</h3>
              <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                We ask only for context relevant to your decision. You can delete individual decisions, clear demo history, or remove your account at any time.
              </p>
            </div>
            <div className="glass-panel-subtle rounded-2xl p-5 sm:col-span-2">
              <p className="text-sm text-slate-300 leading-relaxed">
                For medical, legal, tax, or high-stakes investment decisions, Decision Mirror provides general educational framing only. Always consult a qualified, licensed professional before making major commitments.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 px-5 sm:px-8">
        <div className="max-w-5xl mx-auto glass-panel rounded-3xl p-8 sm:p-12 text-center">
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight">
            See the possibilities before making your next move.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
            Create an account to save your personal analyses, or open the interactive workspace immediately with preloaded demo decisions.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Start Free Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onExploreDemo}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-600/70 hover:border-slate-400 px-6 py-3 text-sm font-medium text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Explore Demo</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-white/[0.08] py-10 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-5 h-5" />
            <span className="font-display font-semibold text-slate-200">Decision Mirror</span>
            <span aria-hidden="true">·</span>
            <span>See the possibilities before making your decisions.</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#features" className="hover:text-slate-200 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-200 transition-colors">
              How It Works
            </a>
            <a href="#about" className="hover:text-slate-200 transition-colors">
              Privacy & About
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { ArrowRight, GraduationCap, Briefcase, MapPin, Rocket, BookOpen, Heart } from 'lucide-react';
import type { DecisionInput } from '../types/decision';

interface LifeTemplate {
  id: string;
  title: string;
  category: DecisionInput['category'];
  description: string;
  checklist: string[];
  icon: typeof GraduationCap;
  prefill: DecisionInput;
}

const LIFE_TEMPLATES: LifeTemplate[] = [
  {
    id: 'education',
    title: 'Education Decisions',
    category: 'Education',
    description: 'Weigh degrees, bootcamps, certifications, and scholarships against cost and time.',
    checklist: ['Net cost after aid', 'Forgone earnings', 'Skill transferability'],
    icon: GraduationCap,
    prefill: {
      question: 'Should I pursue a postgraduate degree next year or take specialized online certifications while working?',
      category: 'Education',
      options: ['Postgraduate full-time degree', 'Online certifications while working'],
      currentSituation: 'Working full-time with moderate savings and 10 hours available weekly.',
      mainObjective: 'Strengthen long-term career flexibility without taking unsustainable debt.',
      budget: 'Specify tuition & savings',
      timeAvailable: '1–2 years',
      riskTolerance: 'Moderate',
      horizon: 'Long-term (3+ years)',
    },
  },
  {
    id: 'career',
    title: 'Career Decisions',
    category: 'Career',
    description: 'Evaluate job offers, promotions, domain switches, or sabbaticals objectively.',
    checklist: ['Role scope & learning curve', 'Team health', 'Compensation stability'],
    icon: Briefcase,
    prefill: {
      question: 'Should I switch to a new company offering faster growth or stay in my current stable role for promotion?',
      category: 'Career',
      options: ['Switch to new opportunity', 'Stay for internal promotion track'],
      currentSituation: 'Solid track record in current team; considering growth ceiling and work-life balance.',
      mainObjective: 'Grow responsibility and compensation sustainably.',
      budget: 'Emergency runway available',
      timeAvailable: 'Immediate (30 days)',
      riskTolerance: 'Moderate',
      horizon: 'Medium-term (1–3 years)',
    },
  },
  {
    id: 'relocation',
    title: 'Relocation Decisions',
    category: 'Relocation',
    description: 'Balance housing expenses, commute time, support networks, and city opportunities.',
    checklist: ['Rent & cost-of-living delta', 'Family proximity', 'Local career density'],
    icon: MapPin,
    prefill: {
      question: 'Should I relocate to a major metro city or stay in my current city with remote flexibility?',
      category: 'Relocation',
      options: ['Relocate to major metro city', 'Remain in current city'],
      currentSituation: 'Comparing career network access against higher rent and living away from family.',
      mainObjective: 'Improve overall quality of life while maintaining healthy savings.',
      budget: 'Specify monthly housing target',
      timeAvailable: '2–4 months transition',
      riskTolerance: 'Moderate',
      horizon: 'Medium-term (1–3 years)',
    },
  },
  {
    id: 'business',
    title: 'Business Decisions',
    category: 'Business',
    description: 'Stress-test freelancing, side ventures, partnerships, or going full-time founder.',
    checklist: ['Runway length', 'Early customer proof', 'Reversibility if stalled'],
    icon: Rocket,
    prefill: {
      question: 'Should I validate a side business part-time first or leave my role to build it full-time?',
      category: 'Business',
      options: ['Build & validate part-time first', 'Commit full-time immediately'],
      currentSituation: 'Have an initial concept and some savings, still validating paying demand.',
      mainObjective: 'Test entrepreneurial potential without jeopardizing financial security.',
      budget: 'Specify experiment runway',
      timeAvailable: '6–12 months',
      riskTolerance: 'Moderate',
      horizon: 'Medium-term (1–3 years)',
    },
  },
  {
    id: 'personal',
    title: 'Personal Development',
    category: 'Personal Development',
    description: 'Prioritize habits, skill investments, creative pursuits, and time commitments.',
    checklist: ['Weekly energy budget', 'Compounding value', 'Measurable milestone'],
    icon: BookOpen,
    prefill: {
      question: 'Which high-leverage skill or personal project should I dedicate my free hours to over the next 6 months?',
      category: 'Personal Development',
      options: ['Technical / domain mastery', 'Public speaking & writing portfolio'],
      currentSituation: 'Have ~8 focused hours weekly outside work commitments.',
      mainObjective: 'Build lasting personal capital and confidence.',
      budget: 'Low cost',
      timeAvailable: '6 months',
      riskTolerance: 'Low',
      horizon: 'Short-term (< 1 year)',
    },
  },
  {
    id: 'lifestyle',
    title: 'Lifestyle Decisions',
    category: 'Lifestyle',
    description: 'Reflect on major purchases, pace of living, health routines, and balance shifts.',
    checklist: ['Ongoing maintenance cost', 'Time freedom impact', 'Alignment with values'],
    icon: Heart,
    prefill: {
      question: 'Should I upgrade my housing/lifestyle now or keep fixed expenses low to prioritize savings and travel?',
      category: 'Lifestyle',
      options: ['Upgrade lifestyle comfort now', 'Keep expenses lean & prioritize freedom'],
      currentSituation: 'Comfortable income with opportunity to either upgrade daily living or accelerate savings.',
      mainObjective: 'Design a fulfilling routine without long-term financial stress.',
      budget: 'Specify monthly surplus',
      timeAvailable: 'Ongoing choice',
      riskTolerance: 'Low',
      horizon: 'Long-term (3+ years)',
    },
  },
];

export function LifeModuleView({
  onLaunchTemplate,
}: {
  onLaunchTemplate: (input: DecisionInput) => void;
}) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-medium text-blue-300 mb-1">Guided decision domains</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Life Decision Module
        </h1>
        <p className="text-sm text-slate-300 mt-1.5 max-w-2xl">
          Select a life area to start with tailored trade-off checklists and pre-structured prompts inside the AI Decision Analyser.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {LIFE_TEMPLATES.map((tpl) => {
          const Icon = tpl.icon;
          return (
            <article key={tpl.id} className="glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Icon className="w-5 h-5 text-blue-400" />
                  <span className="text-xs text-slate-400">{tpl.category}</span>
                </div>
                <h2 className="font-display text-lg font-semibold text-white">{tpl.title}</h2>
                <p className="text-sm text-slate-300 leading-relaxed mt-2">{tpl.description}</p>
                <div className="mt-4 pt-3 border-t border-white/[0.08]">
                  <p className="text-xs text-slate-400 mb-1.5">Key questions to weigh</p>
                  <ul className="space-y-1 text-xs text-slate-200">
                    {tpl.checklist.map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onLaunchTemplate(tpl.prefill)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-600/70 hover:border-blue-400 hover:bg-blue-600/15 px-4 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer"
              >
                <span>Open in Analyser</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

import type { CurrencyCode, DecisionRecord, SavedScenario } from '../types/decision';

const CURRENCY_CONFIG: Record<CurrencyCode, { symbol: string; locale: string }> = {
  INR: { symbol: '₹', locale: 'en-IN' },
  USD: { symbol: '$', locale: 'en-US' },
  EUR: { symbol: '€', locale: 'de-DE' },
  GBP: { symbol: '£', locale: 'en-GB' },
};

export function formatMoney(amount: number, currency: CurrencyCode = 'INR', maximumFractionDigits = 0): string {
  const cfg = CURRENCY_CONFIG[currency];
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${cfg.symbol}${Math.round(safe).toLocaleString(cfg.locale, { maximumFractionDigits })}`;
}

export function getCurrencySymbol(currency: CurrencyCode = 'INR'): string {
  return CURRENCY_CONFIG[currency].symbol;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const SAMPLE_TESTIMONIALS = [
  {
    name: 'Priya Nair',
    role: 'Product Manager',
    location: 'Bengaluru',
    avatar: '/src/assets/images/sample_avatar_priya_1797928428521.jpg',
    decision: 'MBA vs. Senior Product Track',
    quote:
      'Comparing tuition debt against two years of missed salary side by side removed the emotional guesswork. I kept my role, took targeted coursework, and built a stronger financial cushion.',
    sampleLabel: 'Sample testimonial',
  },
  {
    name: 'Arjun Deshmukh',
    role: 'Staff Software Engineer',
    location: 'Pune',
    avatar: '/src/assets/images/sample_avatar_arjun_1797928429204.jpg',
    decision: 'Relocating to a Tier-1 Hub',
    quote:
      'The risk and opportunity matrix surfaced commute fatigue and rent escalation that a pure salary comparison hid. I negotiated a hybrid schedule before deciding.',
    sampleLabel: 'Sample testimonial',
  },
  {
    name: 'Meera Kulkarni',
    role: 'Independent Studio Founder',
    location: 'Mumbai',
    avatar: '/src/assets/images/sample_avatar_meera_1797928430843.jpg',
    decision: 'Bootstrapping vs. Seed Round',
    quote:
      'Walking through the worst-case runway numbers alongside qualitative blind spots helped me design a 6-month pilot before leaving steady consulting income.',
    sampleLabel: 'Sample testimonial',
  },
];

export const DEMO_DECISIONS: DecisionRecord[] = [
  {
    id: 'demo-mba-vs-role',
    title: 'Full-time MBA vs. Staying in Role & Upskilling',
    category: 'Education',
    createdAt: '2026-12-10T09:30:00.000Z',
    updatedAt: '2026-12-12T15:10:00.000Z',
    notes: 'Revisit once scholarship decisions arrive in January. Ask mentor about executive program alternatives.',
    isDemo: true,
    input: {
      question: 'Should I pursue a full-time 2-year MBA abroad or stay in my current role and complete an executive analytics certificate?',
      category: 'Education',
      options: [
        'Full-time 2-year MBA',
        'Stay employed + Executive Certificate',
        'Wait 1 year & apply for part-time MBA',
      ],
      currentSituation: 'Working as a senior analyst for 4 years with ₹12L savings and steady income.',
      mainObjective: 'Move into strategic leadership within 3 years without taking excessive debt.',
      budget: '₹12L savings; loan possible up to ₹30L',
      timeAvailable: '2 years full-time OR 10 hrs/week part-time',
      riskTolerance: 'Moderate',
      horizon: 'Long-term (3+ years)',
      additionalGoals: 'Maintain family proximity and keep emergency fund intact.',
    },
    analysis: {
      overview: {
        summary:
          'You are weighing an accelerated career reset with high upfront financial cost against a lower-risk incremental progression that preserves income and liquidity.',
        coreTension:
          'Brand acceleration and global network breadth versus opportunity cost, debt load, and staying close to family.',
        professionalAdviceNotice:
          'Illustrative demo analysis. Education loans and cross-border tax planning benefit from consulting a licensed financial advisor before signing commitments.',
      },
      options: [
        {
          label: 'Option A',
          name: 'Full-time 2-year MBA',
          advantages: [
            'Immersive network across industries and geographies',
            'Structured recruiting pipeline for leadership and strategy roles',
            'Dedicated space to pivot career track cleanly',
          ],
          disadvantages: [
            'Significant direct tuition plus two years of forgone salary',
            'Exposure to loan interest and post-graduation hiring cycles',
            'Temporary separation from family support network',
          ],
          financialImplications: 'High short-term cash outflow and potential debt obligation requiring multi-year payback.',
          timeRequirements: 'Full-time commitment for 24 months plus relocation and recruitment prep.',
          opportunities: [
            'Access to global alumni referrals',
            'Leadership exposure via consulting projects and internships',
          ],
          risks: [
            'Hiring market softness upon graduation',
            'Visa or regional work-permit uncertainty if studying abroad',
          ],
          scores: {
            alignment: 72,
            feasibility: 62,
            financialStability: 42,
            growthPotential: 89,
            flexibility: 45,
            riskLevel: 76,
          },
        },
        {
          label: 'Option B',
          name: 'Stay employed + Executive Certificate',
          advantages: [
            'Zero loss of salary and continued savings compounding',
            'Immediate application of new skills at work',
            'Preserves family proximity and emergency reserves',
          ],
          disadvantages: [
            'Slower credential leap compared to top-tier MBA recruiting',
            'Requires sustained discipline alongside a full-time job',
            'Narrower peer network compared to campus cohorts',
          ],
          financialImplications: 'Low capital commitment with continued cash flow and no new loan pressure.',
          timeRequirements: '8–12 hours weekly over 9–12 months alongside regular employment.',
          opportunities: [
            'Internal promotion pitch backed by real project ROI',
            'Employer sponsorship potential for tuition reimbursement',
          ],
          risks: [
            'Role plateau if current company lacks leadership openings',
            'Burnout from juggling evening coursework and deliverables',
          ],
          scores: {
            alignment: 86,
            feasibility: 90,
            financialStability: 91,
            growthPotential: 68,
            flexibility: 84,
            riskLevel: 28,
          },
        },
        {
          label: 'Option C',
          name: 'Wait 1 year & apply for part-time MBA',
          advantages: [
            'Adds one more year of savings and work-impact stories',
            'Keeps full-time salary while earning a full degree credential',
            'Allows testing scholarship eligibility with stronger profile',
          ],
          disadvantages: [
            'Delays degree completion by roughly 12 months',
            'High weekend/evening workload over 2–3 years',
          ],
          financialImplications: 'Moderate cost spread over time; preserves liquidity and avoids heavy living-cost debt.',
          timeRequirements: '15–20 hours weekly across evenings and weekends once enrolled.',
          opportunities: [
            'Stronger GMAT/GRE score and scholarship negotiation leverage',
            'Transition smoothly into leadership while retaining seniority',
          ],
          risks: [
            'Competing life responsibilities reducing study bandwidth next year',
          ],
          scores: {
            alignment: 81,
            feasibility: 78,
            financialStability: 79,
            growthPotential: 79,
            flexibility: 72,
            riskLevel: 40,
          },
        },
      ],
      scenarios: {
        bestCase: {
          title: 'High-Leverage Leadership Pivot',
          timeframe: '24–36 months',
          description:
            'Targeted upskilling paired with visible cross-functional wins leads to a senior strategy role or strong scholarship offer without eroding core savings.',
          keyDrivers: ['Quantifiable project outcomes', 'Executive sponsorship', 'Disciplined debt ceiling'],
        },
        expected: {
          title: 'Steady Progression with Optionality',
          timeframe: '18–36 months',
          description:
            'Skill credentials open adjacent product/strategy conversations while compounding savings increase future freedom.',
          keyDrivers: ['Consistent weekly learning', 'Quarterly mentor feedback', 'Market awareness'],
        },
        worstCase: {
          title: 'Over-leveraged Transition',
          timeframe: '12–24 months',
          description:
            'Taking large debt into a slower hiring market creates pressure to accept an unaligned role purely for repayment stability.',
          keyDrivers: ['Macro hiring slowdown', 'Insufficient cash buffer', 'Narrow target role list'],
        },
      },
      riskAnalysis: [
        {
          risk: 'Debt-to-income strain post-graduation',
          optionAffected: 'Full-time 2-year MBA',
          likelihood: 'Moderate',
          impact: 'High',
          mitigation: 'Cap borrowing to a ratio serviceable comfortably under conservative starting compensation.',
        },
        {
          risk: 'Career ceiling at current employer',
          optionAffected: 'Stay employed + Executive Certificate',
          likelihood: 'Moderate',
          impact: 'Moderate',
          mitigation: 'Pair coursework with an active external networking cadence every month.',
        },
        {
          risk: 'Weekend schedule fatigue',
          optionAffected: 'Wait 1 year & apply for part-time MBA',
          likelihood: 'High',
          impact: 'Moderate',
          mitigation: 'Block protected study windows and negotiate predictable project cycles ahead of term start.',
        },
      ],
      opportunityAnalysis: [
        {
          optionName: 'Full-time 2-year MBA',
          opportunity: 'Global industry switching via campus recruiting cycles',
          unlockCondition: 'Securing at least 35–50% scholarship funding to reduce breakeven stress',
        },
        {
          optionName: 'Stay employed + Executive Certificate',
          opportunity: 'Company-funded upskilling paired with live internal leadership projects',
          unlockCondition: 'Drafting a written ROI proposal to present to your manager before enrolling',
        },
        {
          optionName: 'Wait 1 year & apply for part-time MBA',
          opportunity: 'Stronger negotiating position and clearer specialization target',
          unlockCondition: 'Completing one high-visibility cross-department initiative during the interim year',
        },
      ],
      personalisedInsights: [
        'Your stated objective explicitly prioritizes avoiding excessive debt — that strongly weights the financial stability dimension.',
        'With moderate risk tolerance and family proximity priorities, keeping optionality intact over the next 12 months lowers irreversible downside.',
        'Before deciding against a full-time MBA permanently, check net cost after realistic scholarships rather than sticker tuition.',
      ],
      guidance: {
        moreAlignedOption: 'Stay employed + Executive Certificate (with Part-time MBA evaluated next year)',
        reasoning:
          'This direction aligns most closely with your goals of reaching strategic leadership without heavy debt while maintaining family proximity and emergency savings.',
        keyTradeoff: 'You trade immediate campus-network acceleration for financial resilience and flexibility.',
        suggestedNextStep:
          'Have 3 informational conversations with alumni from both tracks and ask your current manager what leadership scope is possible over the next 12 months.',
        uncertaintyDisclaimer:
          'These insights are illustrative estimates meant to clarify tradeoffs — actual career and financial outcomes depend on market conditions and execution.',
      },
      riskVsOpportunity: [
        { optionName: 'Full-time MBA', riskScore: 76, opportunityScore: 89, note: 'High leverage with substantial capital risk' },
        { optionName: 'Stay + Certificate', riskScore: 28, opportunityScore: 68, note: 'Low downside with steady growth' },
        { optionName: 'Wait + Part-time MBA', riskScore: 40, opportunityScore: 79, note: 'Balanced debt-free progression' },
      ],
    },
  },
  {
    id: 'demo-side-business',
    title: 'Launching a Niche SaaS vs. Keeping Full-Time Focus',
    category: 'Business',
    createdAt: '2026-12-16T11:20:00.000Z',
    updatedAt: '2026-12-16T11:20:00.000Z',
    notes: 'Validate with 10 paying pilot users before considering reduced work hours.',
    isDemo: true,
    input: {
      question: 'Should I spend my next 6 months building a micro-SaaS side project or focus 100% on preparing for a principal engineer promotion?',
      category: 'Business',
      options: [
        'Build micro-SaaS nights & weekends',
        'Focus on principal engineer promotion',
      ],
      currentSituation: 'Strong backend engineering background, stable income, 12 hours/week free.',
      mainObjective: 'Increase long-term income autonomy while protecting sustainable energy.',
      budget: '₹1.5L initial experiment budget',
      timeAvailable: '12 hours/week',
      riskTolerance: 'Moderate',
      horizon: 'Medium-term (1–3 years)',
    },
    analysis: {
      overview: {
        summary: 'A classic build-equity versus compound-salary tradeoff constrained chiefly by weekly energy rather than cash.',
        coreTension: 'Uncapped independent learning and ownership versus higher-probability near-term compensation step-up.',
        professionalAdviceNotice: 'Illustrative demo analysis. Business incorporation and tax obligations should be checked with a chartered accountant.',
      },
      options: [
        {
          label: 'Option A',
          name: 'Build micro-SaaS nights & weekends',
          advantages: ['Builds distribution, product, and sales skills', 'Potential compounding asset independent of employer'],
          disadvantages: ['High chance of slow early revenue', 'Risk of energy depletion'],
          financialImplications: 'Limited cash downside (capped by experiment budget); slow initial return.',
          timeRequirements: '12 hours/week sustained for at least 6 months.',
          opportunities: ['Reusable audience and customer discovery insights', 'Portfolio piece differentiating future consulting'],
          risks: ['Building before validating customer willingness to pay'],
          scores: {
            alignment: 80,
            feasibility: 74,
            financialStability: 68,
            growthPotential: 86,
            flexibility: 88,
            riskLevel: 54,
          },
        },
        {
          label: 'Option B',
          name: 'Focus on principal engineer promotion',
          advantages: ['Clearer institutional rubric and near-term salary lift', 'Low personal financial outlay'],
          disadvantages: ['Still tied to single employer and promotion cycle', 'Less exposure to end-to-end market selling'],
          financialImplications: 'Zero capital risk with strong expected base-income growth if promoted.',
          timeRequirements: 'Focused deep work during core hours plus light evening architecture reading.',
          opportunities: ['Broader company-wide scope', 'Higher base pay accelerates future savings runway'],
          risks: ['Promotion delays due to organizational re-orgs'],
          scores: {
            alignment: 76,
            feasibility: 88,
            financialStability: 92,
            growthPotential: 72,
            flexibility: 65,
            riskLevel: 26,
          },
        },
      ],
      scenarios: {
        bestCase: {
          title: 'Validated Side Asset + Strong Role',
          timeframe: '12–18 months',
          description: 'Customer discovery yields a focused tool with early paying teams while daytime reliability stays intact.',
          keyDrivers: ['Interview-first validation', 'Strict scope limits', 'Zero IP conflict with employer'],
        },
        expected: {
          title: 'Sharper Skills, Gradual Traction',
          timeframe: '12 months',
          description: 'Either a small niche income stream emerges or promotion readiness improves markedly.',
          keyDrivers: ['Weekly cadence', 'Clear 90-day milestone review'],
        },
        worstCase: {
          title: 'Split Focus & Burnout',
          timeframe: '6 months',
          description: 'Overcommitting erodes both workplace visibility and side-project completion.',
          keyDrivers: ['Unbounded feature creep', 'Skipping rest days'],
        },
      },
      riskAnalysis: [
        {
          risk: 'Employer IP agreement conflict',
          optionAffected: 'Build micro-SaaS nights & weekends',
          likelihood: 'Low',
          impact: 'High',
          mitigation: 'Review your employment contract and build strictly off-hours on personal hardware.',
        },
      ],
      opportunityAnalysis: [
        {
          optionName: 'Build micro-SaaS nights & weekends',
          opportunity: 'Direct customer access that compounds across future ventures',
          unlockCondition: 'Securing 5 customer discovery calls before writing production code',
        },
      ],
      personalisedInsights: [
        'With a capped ₹1.5L budget, your financial exposure is well controlled — your real scarce resource is sustained focus.',
        'Treat the first 60 days as problem validation rather than full software delivery.',
      ],
      guidance: {
        moreAlignedOption: 'Time-boxed micro-SaaS discovery while keeping core job performance strong',
        reasoning: 'This tests long-term autonomy cheaply without sacrificing your stable salary runway.',
        keyTradeoff: 'Slower near-term promotion velocity in exchange for entrepreneurial skill-building.',
        suggestedNextStep: 'Schedule 5 conversations with potential users this month before committing to a full build.',
        uncertaintyDisclaimer: 'Qualitative decision support only — outcomes depend on execution, timing, and market demand.',
      },
      riskVsOpportunity: [
        { optionName: 'Micro-SaaS', riskScore: 54, opportunityScore: 86, note: 'Bounded cash risk, strong skill upside' },
        { optionName: 'Principal Track', riskScore: 26, opportunityScore: 72, note: 'Dependable compounding earnings' },
      ],
    },
  },
];

export const DEMO_SCENARIOS: SavedScenario[] = [
  {
    id: 'demo-scen-savings',
    title: '₹5,000 Monthly SIP Compounding Plan',
    category: 'Savings & Wealth',
    createdAt: '2026-12-14T10:00:00.000Z',
    isDemo: true,
    variables: {
      monthlyContribution: 5000,
      annualReturn: 10,
      years: 10,
      initialAmount: 50000,
    },
    mathSummary: {
      projectedValue: 1159467,
      totalInvested: 650000,
      estimatedGain: 509467,
    },
  },
  {
    id: 'demo-scen-relocation',
    title: 'City Relocation Net Savings Test',
    category: 'Relocation',
    createdAt: '2026-12-18T14:20:00.000Z',
    isDemo: true,
    variables: {
      salaryIncreasePercent: 22,
      monthlyRentDelta: 18000,
      livingExpenseDelta: 6500,
      horizonYears: 3,
    },
    mathSummary: {
      netAnnualChange: -42000,
      breakEvenNote: 'Higher rent offsets much of the raise unless salary lift exceeds ~30%',
    },
  },
];

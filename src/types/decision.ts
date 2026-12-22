export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export type DecisionCategory =
  | 'Career'
  | 'Education'
  | 'Finance'
  | 'Business'
  | 'Relocation'
  | 'Personal Development'
  | 'Lifestyle'
  | 'Relationships';

export type RiskTolerance = 'Low' | 'Moderate' | 'High';

export type TimeHorizon =
  | 'Short-term (< 1 year)'
  | 'Medium-term (1–3 years)'
  | 'Long-term (3+ years)';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  goalSummary: string;
  riskDefault: RiskTolerance;
  currency: CurrencyCode;
  createdAt: string;
}

export interface DecisionInput {
  question: string;
  category: DecisionCategory;
  options: string[];
  currentSituation: string;
  mainObjective: string;
  budget: string;
  timeAvailable: string;
  riskTolerance: RiskTolerance;
  horizon: TimeHorizon;
  additionalGoals?: string;
}

export interface OptionScores {
  alignment: number;
  feasibility: number;
  financialStability: number;
  growthPotential: number;
  flexibility: number;
  riskLevel: number;
}

export interface AnalyzedOption {
  label: string;
  name: string;
  advantages: string[];
  disadvantages: string[];
  financialImplications: string;
  timeRequirements: string;
  opportunities: string[];
  risks: string[];
  scores: OptionScores;
}

export interface FutureScenario {
  title: string;
  timeframe: string;
  description: string;
  keyDrivers: string[];
}

export interface RiskItem {
  risk: string;
  optionAffected: string;
  likelihood: string;
  impact: string;
  mitigation: string;
}

export interface OpportunityItem {
  optionName: string;
  opportunity: string;
  unlockCondition: string;
}

export interface RiskOpportunityPoint {
  optionName: string;
  riskScore: number;
  opportunityScore: number;
  note: string;
}

export interface DecisionAnalysis {
  overview: {
    summary: string;
    coreTension: string;
    professionalAdviceNotice: string;
  };
  options: AnalyzedOption[];
  scenarios: {
    bestCase: FutureScenario;
    expected: FutureScenario;
    worstCase: FutureScenario;
  };
  riskAnalysis: RiskItem[];
  opportunityAnalysis: OpportunityItem[];
  personalisedInsights: string[];
  guidance: {
    moreAlignedOption: string;
    reasoning: string;
    keyTradeoff: string;
    suggestedNextStep: string;
    uncertaintyDisclaimer: string;
  };
  riskVsOpportunity: RiskOpportunityPoint[];
}

export interface DecisionRecord {
  id: string;
  title: string;
  category: DecisionCategory | string;
  createdAt: string;
  updatedAt: string;
  notes: string;
  input: DecisionInput;
  analysis: DecisionAnalysis;
  isDemo?: boolean;
}

export interface WhatIfAIEstimate {
  qualitativeOutlook: string;
  keyLevers: string[];
  blindSpots: string[];
  upsideFactors: string[];
  suggestedExperiment: string;
  estimateDisclaimer: string;
}

export interface SavedScenario {
  id: string;
  title: string;
  category: string;
  createdAt: string;
  variables: Record<string, string | number>;
  mathSummary: Record<string, string | number>;
  aiEstimate?: WhatIfAIEstimate | null;
  isDemo?: boolean;
}

export interface CareerRoadmap {
  transitionSummary: string;
  roleComparison: Array<{
    dimension: string;
    currentRole: string;
    targetRole: string;
  }>;
  skillsGap: Array<{
    skill: string;
    priority: string;
    currentLevelEstimate: number;
    targetLevel: number;
    howToBuild: string;
  }>;
  educationRequirements: string[];
  growthPossibilities: string[];
  salaryRangeNote: string;
  roadmapPhases: Array<{
    phase: string;
    duration: string;
    focus: string;
    milestones: string[];
  }>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export type AppView =
  | 'dashboard'
  | 'analyser'
  | 'simulator'
  | 'financial'
  | 'career'
  | 'life'
  | 'history'
  | 'assistant'
  | 'profile';

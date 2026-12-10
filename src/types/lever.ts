export type ScreenId =
  | 'screen-0'
  | 'screen-1'
  | 'screen-2'
  | 'screen-3'
  | 'screen-4'
  | 'screen-5'
  | 'screen-6'
  | 'deliverables'
  | 'methodology'
  | 'glossary'
  | 'responsible-ai'
  | 'demo-guide';

export type Screen2TabKey = 'feasibility' | 'valuetree' | 'prioritization' | 'businesscase' | 'finance';

export type ScreenStatus = 'Not started' | 'In progress' | 'Validated';

export type LineId = 'L1' | 'L2' | 'L3';

export type ConstraintMode = 'capacity' | 'demand';

export type WaterfallUnit = 'hours' | 'cases' | 'dollars';

export type FlexwareAssessmentType =
  | 'Functional Requirements and Specification'
  | 'OT Network'
  | 'Automation Layer'
  | 'Risk and Safety'
  | 'Industrial Data Management';

export interface DerivationInput {
  label: string;
  value: string;
  source: string;
  assumptionId?: string;
}

export interface DerivationInfo {
  title: string;
  valueFormatted: string;
  formula: string;
  inputs: DerivationInput[];
  note?: string;
}

export interface GlossaryTerm {
  term: string;
  aliases?: string[];
  category: 'Plant & Operations' | 'Systems & Technology' | 'Financial & Consulting';
  definition: string;
}

export interface HierarchyNode {
  enterprise: string;
  site: string;
  area: string;
  line: string;
  workUnit: string;
}

export interface ProductionRun {
  runId: string;
  line: LineId;
  period: 'baseline' | 'post_golive';
  monthIndex: number; // 1..12
  sku: string;
  skuFamily: string;
  startTime: string;
  endTime: string;
  plannedMin: number;
  runMin: number;
  plannedQty: number;
  goodQty: number;
  rejectQty: number;
  ratedSpeed: number; // cases per min
}

export interface DowntimeEvent {
  eventId: string;
  line: LineId;
  period: 'baseline' | 'post_golive';
  monthIndex: number;
  shift: 'Shift 1' | 'Shift 2';
  workUnit: string;
  startTime: string;
  durationMin: number;
  category: 'planned' | 'unplanned' | 'changeover' | 'minor_stop';
  reasonCode: string;
  operatorNote: string;
}

export interface ChangeoverRecord {
  id: string;
  line: LineId;
  period: 'baseline' | 'post_golive';
  monthIndex: number;
  fromFamily: string;
  toFamily: string;
  durationMin: number;
  internalMin: number;
  externalMin: number;
}

export interface QualitySample {
  id: string;
  line: LineId;
  period: 'baseline' | 'post_golive';
  monthIndex: number;
  fillVolumeMl: number;
  targetVolumeMl: number;
  seamPass: boolean;
}

export interface UtilityDaily {
  area: string;
  date: string;
  monthIndex: number;
  period: 'baseline' | 'post_golive';
  kwh: number;
  therms: number;
  waterGal: number;
  cipCycles: number;
  chemicalCost: number;
}

export interface DemandWeekly {
  skuFamily: string;
  line: LineId;
  week: number; // 1..52
  isPeakSeason: boolean;
  orderedCases: number;
  shippedCases: number;
  unmetCases: number;
}

export interface PlantFinancials {
  netRevenueM: number;
  materialsM: number;
  conversionTotalM: number;
  conversionLaborM: number;
  conversionMaintenanceM: number;
  conversionUtilitiesM: number;
  conversionDepreciationM: number;
  conversionOtherM: number;
  freightOtherCogsM: number;
  grossMarginM: number;
  sgaM: number;
  operatingProfitM: number;
  ebitdaM: number;
  casesSoldM: number;
  avgPricePerCase: number;
  contributionMarginPerCase: number;
  operatorWagePerHr: number;
  overtimeRatePerHr: number;
  discountRateWacc: number; // 0.10
  scrapGiveawayPctOfMaterials: number; // 0.028
}

export type AssumptionStatus = 'Proposed' | 'Challenged' | 'Validated by Finance';
export type AssumptionSource = 'MES data' | 'Client interview' | 'Industry benchmark' | 'Consultant estimate';

export interface AssumptionItem {
  id: string;
  category: string;
  description: string;
  value: number;
  unit: string;
  low: number;
  high: number;
  source: AssumptionSource;
  owner: string;
  status: AssumptionStatus;
  challengeValue?: number;
  challengeComment?: string;
}

export type StakeholderFunction =
  | 'Operations'
  | 'Finance'
  | 'Engineering'
  | 'IT'
  | 'OT/Automation'
  | 'Quality'
  | 'Safety';

export type DecisionRole = 'Decides' | 'Influences' | 'Informed';
export type StakeholderStance = 'Champion' | 'Supportive' | 'Neutral' | 'Skeptical';

export interface Stakeholder {
  id: string;
  name: string;
  title: string;
  fn: StakeholderFunction;
  decisionRole: DecisionRole;
  stance: StakeholderStance;
  influence: number; // 1..10
  support: number; // 1..10
  caresAbout: string;
  smeHoursPerWeek: number;
}

export interface EngagementSetup {
  clientName: string;
  plantName: string;
  engagementType:
    | 'Value and Business Case Assessment'
    | 'Organizational Readiness Assessment'
    | 'Executive Alignment'
    | 'Implementation Roadmap';
  linesInScope: LineId[];
  functionsInScope: StakeholderFunction[];
  functionsOutOfScope: string[];
  timelineWeeks: number;
  successCriteria: string[];
}

export type OpportunityCategory =
  | 'Downtime and reliability'
  | 'Changeover'
  | 'Quality'
  | 'Material yield'
  | 'Energy and utilities'
  | 'Planning and scheduling'
  | 'Workforce'
  | 'Data foundation and AI';

export interface FeasibilityScores {
  functionalRequirements: number; // 1..5
  otNetwork: number; // 1..5
  automationLayer: number; // 1..5
  riskAndSafety: number; // 1..5
  dataReadiness: number; // 1..5
  overrideReason?: string;
}

export interface OpportunityIdea {
  id: string;
  name: string;
  category: OpportunityCategory;
  lineScope: string;
  valueLever: string;
  leverFamily: 'Volume' | 'Downtime' | 'Yield' | 'Utilities' | 'Enabler' | 'Workforce';
  hypothesis: string;
  roughLowM: number;
  roughHighM: number;
  inScope: boolean; // false = duplicate/out-of-scope (52 -> 31 filter)
  exclusionReason?: string;
  feasibility: FeasibilityScores;
  blockingGap?: string;
  unlockingAssessment?: FlexwareAssessmentType;
  shortlistedId?: string;
  isEnabler?: boolean;
  unlocksUseCaseIds?: string[];
}

export interface ShortlistUseCase {
  id: string;
  name: string;
  line: LineId | 'Plant-wide';
  mainLever: string;
  leverFamily: 'Volume & Overtime' | 'Reliability & Downtime' | 'Yield & Giveaway' | 'Utilities' | 'Data Foundation';
  annualValueBaseM: number;
  oneTimeCostK: number;
  recurringCostK: number;
  timeToFirstValueMonths: number;
  easeScore: number; // computed or base
  isEnabler: boolean;
  dependencies: string[];
  doubleCountGroup?: string;
  rampY1: number;
  rampY2: number;
  rampY3Plus: number;
  wave: 'Wave 1' | 'Wave 2';
  startMonth: number;
  durationMonths: number;
  assumptionIds: string[];
  hypothesisTemplate: {
    action: string;
    metric: string;
    baseline: string;
    target: string;
    mechanism: string;
    validatedBy: string;
  };
}

export interface PrioritizationWeights {
  financialValue: number;
  feasibility: number;
  timeToValue: number;
  capitalEfficiency: number;
}

export interface PilotSuccessCriterion {
  id: string;
  metric: string;
  targetThreshold: string;
  linkedAssumptionId: string;
  actualResult: string;
  passed: boolean | null;
}

export interface DeploymentChecklistItem {
  id: string;
  category: string;
  requirement: string;
  owner: string;
  status: 'Not started' | 'In progress' | 'Complete' | 'Blocked';
  dueDate: string;
  notes: string;
}

export interface PilotCharter {
  id: string;
  useCaseId: string;
  title: string;
  lineMachine: string;
  durationWeeks: number;
  valueHypothesis: string;
  clientTeam: string[];
  flexwareTeam: string[];
  endUsers: string;
  productionRelevance: {
    liveDataNotHistorical: boolean;
    normalShiftsAndOperators: boolean;
    realProductMix: boolean;
    realisticMachineToScreenPath: boolean;
  };
  successCriteria: PilotSuccessCriterion[];
  checklist: DeploymentChecklistItem[];
  gateDecision: 'Pending' | 'Scale' | 'Extend' | 'Stop';
  gateNotes: string;
  measuredDowntimeReductionPct: number; // feeds Screen 2 & 4 when gate applied
}

export interface ReadinessQuestion {
  id: string;
  group: 'People' | 'Technology' | 'Business Value';
  weightGroupPct: 50 | 30 | 20;
  dimension: string;
  question: string;
  score: number; // 1..5
  requiredForPredictiveMaint: number;
  requiredForMesWave1: number;
}

export interface ChangeSaturationInitiative {
  id: string;
  name: string;
  startMonth: number;
  endMonth: number;
  impactedFunctions: string[];
  intensity: 'High' | 'Medium';
}

export interface DecisionGate {
  id: string;
  month: number;
  name: string;
  criteria: string;
  owner: string;
}

export interface DeploymentRoleAssignment {
  useCaseId: string;
  useCaseName: string;
  otNetworking: 'Flexware' | 'Client' | 'Shared';
  automationControls: 'Flexware' | 'Client' | 'Shared';
  scada: 'Flexware' | 'Client' | 'Shared';
  mes: 'Flexware' | 'Client' | 'Shared';
  dataEngineering: 'Flexware' | 'Client' | 'Shared';
  industrialAi: 'Flexware' | 'Client' | 'Shared' | 'N/A';
}

export interface TrainingCell {
  role: string;
  useCaseId: string;
  level: 'None' | 'Awareness' | 'Hands-on' | 'Power User';
  format: 'Classroom' | 'On the line' | 'Video' | '—';
  hours: number;
  targetDate: string;
}

export interface AdoptionTarget {
  id: string;
  useCaseId: string;
  metricName: string;
  targetPct: number;
  actualEarlyPct: number;
  actualCurrentPct: number;
}

export interface RealizationMonthPoint {
  month: number; // 1..12 post go-live
  label: string;
  useCaseId: string;
  committedK: number;
  actualK: number;
  kpiName: string;
  kpiBaseline: number;
  kpiTarget: number;
  kpiActual: number;
  kpiUnit: string;
  adoptionPct: number;
  confidence: 'Measured from data' | 'Estimated' | 'Finance-confirmed';
}

export interface VarianceLogEntry {
  id: string;
  useCaseId: string;
  useCaseName: string;
  varianceK: number;
  cause: string;
  correctiveAction: string;
  owner: string;
  dueDate: string;
  status: 'Open' | 'In progress' | 'Resolved';
}

export interface NarrativeDraftRecord {
  sectionKey: string;
  text: string;
  mode: 'gemini' | 'template';
  verifiedNumbers: boolean;
  unmatchedNumbers: string[];
  approvedBy?: string;
  approvedAt?: string;
}

export interface AppState {
  setup: EngagementSetup;
  stakeholders: Stakeholder[];
  financials: PlantFinancials;
  l3ConstraintMode: ConstraintMode;
  doubleCountingEnabled: boolean;
  doubleCountingOverlapShare: number; // 0.5 default = 50% of smaller overlap retained
  feasibilityThreshold: number; // 2.5 default
  weights: PrioritizationWeights;
  financeMode: boolean;
  ideas: OpportunityIdea[];
  shortlist: ShortlistUseCase[];
  assumptions: AssumptionItem[];
  pilot: PilotCharter;
  readinessQuestions: ReadinessQuestion[];
  saturationInitiatives: ChangeSaturationInitiative[];
  decisionGates: DecisionGate[];
  deploymentTeams: DeploymentRoleAssignment[];
  trainingCells: TrainingCell[];
  adoptionTargets: AdoptionTarget[];
  varianceLog: VarianceLogEntry[];
  managedServicesMonthlyK: number;
  screenStatuses: Record<string, ScreenStatus>;
  aiEnabled: boolean;
  narrativeDrafts: Record<string, NarrativeDraftRecord>;
}

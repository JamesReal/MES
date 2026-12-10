import {
  createRng,
  getSeededRealizationSeries,
  getSeededTelemetry,
  LINE_BASELINE_CONFIG,
} from '../data/seededGenerator';
import {
  AppState,
  AssumptionItem,
  ConstraintMode,
  DerivationInfo,
  LineId,
  OpportunityIdea,
  PlantFinancials,
  PrioritizationWeights,
  ReadinessQuestion,
  ShortlistUseCase,
} from '../types/lever';

export interface LineOeeMetrics {
  lineId: LineId;
  lineName: string;
  ratedSpeed: number;
  availability: number;
  performance: number;
  quality: number;
  oee: number;
  changeoverMinPerDay: number;
  scrapRatePct: number;
  mtbfHrs: number;
  mttrMin: number;
  plannedMinYear: number;
  runMinYear: number;
  goodCasesYear: number;
  derivation: DerivationInfo;
}

export interface WaterfallStep {
  label: string;
  hours: number;
  cases: number;
  dollars: number;
  isTotal?: boolean;
  isFinal?: boolean;
  derivation: DerivationInfo;
}

export interface SmedComparisonResult {
  timeSavedMinPerDay: number;
  goodCasesPerMin: number;
  extraCasesPerDay: number;
  peakPotentialCases: number;
  peakRecognizedCases: number;
  peakValueDollars: number;
  offPeakSavingsDollars: number;
  defensibleAnnualDollars: number;
  naiveAnnualDollars: number;
  financeValidatedDollars: number;
  explanationSentence: string;
  defensibleDerivation: DerivationInfo;
  naiveDerivation: DerivationInfo;
  financeDerivation: DerivationInfo;
}

export interface DoubleCountingResult {
  grossAnnualM: number;
  overlapReductionM: number;
  netAnnualM: number;
  flaggedPairs: Array<{
    primaryName: string;
    secondaryName: string;
    group: string;
    primaryValueM: number;
    secondaryValueM: number;
    reductionM: number;
    explanation: string;
  }>;
  derivation: DerivationInfo;
}

export interface BusinessCaseMetrics {
  modeledAnnualGrossM: number;
  modeledAnnualNetM: number;
  financeValidatedAnnualNetM: number;
  totalOneTimeCostM: number;
  annualRecurringCostM: number;
  yearlyCashFlows: Array<{
    year: number;
    label: string;
    benefitM: number;
    oneTimeCostM: number;
    recurringCostM: number;
    netCashFlowM: number;
    cumulativeCashFlowM: number;
    presentValueM: number;
  }>;
  npvM: number;
  financeValidatedNpvM: number;
  irrPct: number;
  paybackMonth: number;
  roiPct: number;
  ebitdaBridge: Array<{
    label: string;
    deltaM: number;
    runningTotalM: number;
    isBase?: boolean;
    isEnd?: boolean;
  }>;
  npvDerivation: DerivationInfo;
  paybackDerivation: DerivationInfo;
  roiDerivation: DerivationInfo;
}

export interface TornadoBar {
  assumptionId: string;
  label: string;
  unit: string;
  baseValue: number;
  lowValue: number;
  highValue: number;
  npvAtLowM: number;
  npvAtBaseM: number;
  npvAtHighM: number;
  spreadM: number;
}

export interface MonteCarloResult {
  runs: number;
  seed: number;
  p10M: number;
  p50M: number;
  p90M: number;
  meanM: number;
  probBelowZeroPct: number;
  histogramBins: Array<{
    binLabel: string;
    minM: number;
    maxM: number;
    count: number;
  }>;
  derivation: DerivationInfo;
}

export interface ReadinessSummary {
  overallScore: number;
  peopleScore: number;
  technologyScore: number;
  businessValueScore: number;
  dimensions: Array<{
    dimension: string;
    group: 'People' | 'Technology' | 'Business Value';
    current: number;
    requiredPredMaint: number;
    requiredMesWave1: number;
    gapPredMaint: number;
  }>;
  derivation: DerivationInfo;
}

export interface FunnelCounts {
  totalIdeas: number;
  inScopeIdeas: number;
  feasibleIdeas: number;
  parkedIdeas: number;
  shortlistedCount: number;
}

export interface BannerMetrics {
  valueIdentifiedM: number;
  feasibleValueM: number;
  financeValidatedValueM: number;
  valueRealizedToDateM: number;
  totalModeledAnnualM: number;
  derivations: {
    identified: DerivationInfo;
    feasible: DerivationInfo;
    validated: DerivationInfo;
    realized: DerivationInfo;
  };
}

export function getAssumptionVal(
  assumptions: AssumptionItem[],
  id: string,
  useFinanceChallenge = false
): number {
  const item = assumptions.find((a) => a.id === id);
  if (!item) return 0;
  if (useFinanceChallenge && item.status === 'Challenged' && item.challengeValue !== undefined) {
    return item.challengeValue;
  }
  return item.value;
}

export function computeLineOEE(lineId: LineId): LineOeeMetrics {
  const cfg = LINE_BASELINE_CONFIG[lineId];
  const telemetry = getSeededTelemetry();
  const runs = telemetry.productionRuns.filter((r) => r.line === lineId && r.period === 'baseline');
  const plannedMinYear = runs.reduce((s, r) => s + r.plannedMin, 0);
  const runMinYear = runs.reduce((s, r) => s + r.runMin, 0);
  const goodQty = runs.reduce((s, r) => s + r.goodQty, 0);
  const rejectQty = runs.reduce((s, r) => s + r.rejectQty, 0);
  const totalQty = goodQty + rejectQty;

  const availability = runMinYear / plannedMinYear;
  const performance = (totalQty / runMinYear) / cfg.ratedSpeed;
  const quality = goodQty / totalQty;
  const oee = availability * performance * quality;

  const sp = telemetry.sparklines13Wk[lineId];
  const avg = (arr: number[]) => Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1));

  return {
    lineId,
    lineName: cfg.name,
    ratedSpeed: cfg.ratedSpeed,
    availability,
    performance,
    quality,
    oee,
    changeoverMinPerDay: avg(sp.changeoverMin),
    scrapRatePct: avg(sp.scrapPct),
    mtbfHrs: avg(sp.mtbfHrs),
    mttrMin: avg(sp.mttrMin),
    plannedMinYear,
    runMinYear,
    goodCasesYear: goodQty,
    derivation: {
      title: `${cfg.name} Baseline OEE`,
      valueFormatted: `${(oee * 100).toFixed(1)}%`,
      formula: 'OEE = Availability × Performance × Quality',
      inputs: [
        {
          label: 'Availability (run / planned)',
          value: `${(availability * 100).toFixed(1)}% (${runMinYear.toLocaleString()} / ${plannedMinYear.toLocaleString()} min)`,
          source: 'Baseline MES production_runs (12 mo)',
        },
        {
          label: 'Performance ((units / run) / rated)',
          value: `${(performance * 100).toFixed(1)}% (${(totalQty / runMinYear).toFixed(2)} / ${cfg.ratedSpeed} cases/min)`,
          source: 'Baseline MES production_runs (12 mo)',
        },
        {
          label: 'Quality (good / total units)',
          value: `${(quality * 100).toFixed(1)}% (${goodQty.toLocaleString()} / ${totalQty.toLocaleString()} cases)`,
          source: 'Baseline MES production_runs (12 mo)',
        },
      ],
    },
  };
}

export function computeSMEDWorkedExample(
  assumptions: AssumptionItem[],
  financials: PlantFinancials,
  l3ConstraintMode: ConstraintMode
): SmedComparisonResult {
  const baselineMin = getAssumptionVal(assumptions, 'A-001', false); // 75
  const targetMin = getAssumptionVal(assumptions, 'A-002', false); // 40
  const marginPerCase = getAssumptionVal(assumptions, 'A-003', false); // $9
  const unmetDemandModeled = getAssumptionVal(assumptions, 'A-004', false); // 126,000
  const unmetDemandFin = getAssumptionVal(assumptions, 'A-004', true); // 90,000 if challenged
  const overtimeAvoidableModeledPct = getAssumptionVal(assumptions, 'A-005', false) / 100; // 1.0
  const overtimeAvoidableFinPct = getAssumptionVal(assumptions, 'A-005', true) / 100; // 0.5
  const overtimeRate = getAssumptionVal(assumptions, 'A-006', false) || financials.overtimeRatePerHr; // $48

  const cfg = LINE_BASELINE_CONFIG.L3;
  const changeoversPerDay = cfg.changeoversPerDay; // 4
  const timeSavedMinPerDay = Math.max(0, changeoversPerDay * (baselineMin - targetMin)); // 140 min/day
  const goodCasesPerMin = cfg.ratedSpeed * cfg.performance * cfg.quality; // 20 * 0.86 * 0.934 = 16.0648
  const extraCasesPerDay = timeSavedMinPerDay * goodCasesPerMin; // 2249.072 (~2,250)

  const peakDays = cfg.peakDays; // 126
  const offPeakDays = cfg.offPeakDays; // 155
  const totalDays = cfg.operatingDaysPerYear; // 281

  const peakPotentialCases = extraCasesPerDay * peakDays; // 283,383

  // Naive: every freed minute sold at contribution margin across all 281 days
  const naiveAnnualDollars = extraCasesPerDay * totalDays * marginPerCase; // ~$5,687,903 (~$5.7M)

  // Defensible Modeled
  const peakRecognizedCases =
    l3ConstraintMode === 'capacity' ? Math.min(peakPotentialCases, unmetDemandModeled) : 0;
  const peakValueDollars = peakRecognizedCases * marginPerCase; // 126,000 * 9 = $1,134,000

  const demandConstrainedDays = l3ConstraintMode === 'capacity' ? offPeakDays : totalDays;
  const offPeakSavingsDollars =
    (timeSavedMinPerDay / 60) * cfg.crewSize * overtimeRate * demandConstrainedDays * overtimeAvoidableModeledPct;
  // Capacity mode: (140/60) * 8 * 48 * 155 * 1.0 = $138,880

  const defensibleAnnualDollars = peakValueDollars + offPeakSavingsDollars; // $1,272,880 ($1.27M)

  // Finance-validated calculation using A-004 and A-005 statuses
  const a4 = assumptions.find((a) => a.id === 'A-004');
  const a5 = assumptions.find((a) => a.id === 'A-005');
  const a4Approved = a4 && (a4.status === 'Validated by Finance' || a4.status === 'Challenged');
  const a5Approved = a5 && (a5.status === 'Validated by Finance' || a5.status === 'Challenged');

  const peakFinCases = l3ConstraintMode === 'capacity' && a4Approved ? Math.min(peakPotentialCases, unmetDemandFin) : 0;
  const peakFinDollars = peakFinCases * marginPerCase; // 90,000 * 9 = $810,000
  const offPeakFinDollars = a5Approved
    ? (timeSavedMinPerDay / 60) * cfg.crewSize * overtimeRate * demandConstrainedDays * overtimeAvoidableFinPct
    : 0; // $69,440
  const financeValidatedDollars = peakFinDollars + offPeakFinDollars; // $879,440 ($0.88M)

  const explanationSentence =
    l3ConstraintMode === 'capacity'
      ? `L3 is capacity-constrained only during the 126-day peak summer window (126,000 unmet cases); the remaining 155 days are demand-constrained and value freed minutes at avoided overtime ($${(offPeakSavingsDollars / 1e6).toFixed(2)}M) rather than phantom sales ($${(naiveAnnualDollars / 1e6).toFixed(1)}M naive).`
      : `With L3 set to demand-constrained all 281 operating days, nobody buys extra cases—so all freed changeover time is valued strictly at avoided crew overtime ($${(defensibleAnnualDollars / 1e6).toFixed(2)}M) instead of $${(naiveAnnualDollars / 1e6).toFixed(1)}M naive contribution margin.`;

  return {
    timeSavedMinPerDay,
    goodCasesPerMin,
    extraCasesPerDay,
    peakPotentialCases,
    peakRecognizedCases,
    peakValueDollars,
    offPeakSavingsDollars,
    defensibleAnnualDollars,
    naiveAnnualDollars,
    financeValidatedDollars,
    explanationSentence,
    defensibleDerivation: {
      title: 'L3 SMED Defensible Annual Value',
      valueFormatted: `$${(defensibleAnnualDollars / 1e6).toFixed(2)}M / yr`,
      formula:
        l3ConstraintMode === 'capacity'
          ? 'min(Peak Freed Cases, Unmet Demand) × Margin + (Min/60 × Crew × OT Rate × Off-Peak Days × Avoidable %)'
          : '(Min/60 × Crew × OT Rate × All 281 Days × Avoidable %)',
      inputs: [
        { label: 'Time saved/day (4 × (75 − 40))', value: `${timeSavedMinPerDay.toFixed(0)} min/day`, source: 'A-001, A-002', assumptionId: 'A-001' },
        { label: 'Good cases/running min (20 × 0.86 × 0.934)', value: `${goodCasesPerMin.toFixed(2)} cases/min`, source: 'L3 MES baseline' },
        { label: 'Peak capacity freed (126 days)', value: `${Math.round(peakPotentialCases).toLocaleString()} cases`, source: 'L3 peak calendar' },
        {
          label: 'Peak recognized cases (capped at unmet demand)',
          value: `${Math.round(peakRecognizedCases).toLocaleString()} cases × $${marginPerCase} = $${(peakValueDollars / 1e6).toFixed(2)}M`,
          source: 'A-003, A-004',
          assumptionId: 'A-004',
        },
        {
          label: `Avoided overtime (${demandConstrainedDays} demand-constrained days)`,
          value: `$${Math.round(offPeakSavingsDollars).toLocaleString()} ($${(offPeakSavingsDollars / 1e6).toFixed(2)}M)`,
          source: 'A-005, A-006',
          assumptionId: 'A-005',
        },
      ],
      note: explanationSentence,
    },
    naiveDerivation: {
      title: 'Naive SMED Valuation (Common Inflated Claim)',
      valueFormatted: `$${(naiveAnnualDollars / 1e6).toFixed(2)}M / yr`,
      formula: 'Extra Cases/Day × 281 Operating Days × $9 Contribution Margin',
      inputs: [
        { label: 'Extra cases/day', value: `${Math.round(extraCasesPerDay).toLocaleString()} cases/day`, source: '140 min × 16.06 cases/min' },
        { label: 'All operating days assumed sold out', value: `${totalDays} days`, source: 'Ignores off-peak demand cap' },
        { label: 'Contribution margin per case', value: `$${marginPerCase}/case`, source: 'A-003', assumptionId: 'A-003' },
      ],
      note: 'Finance rejects this number because Cascade Ridge lacks customer demand for extra cases during the 155 off-peak days and above the 126k summer cap.',
    },
    financeDerivation: {
      title: 'L3 SMED Finance-Validated Value',
      valueFormatted: `$${(financeValidatedDollars / 1e6).toFixed(2)}M / yr`,
      formula: 'min(Peak Freed, Challenged Unmet Demand) × $9 + Off-Peak OT × Controller Avoidable %',
      inputs: [
        { label: 'Controller unmet demand cap (A-004)', value: `${Math.round(peakFinCases).toLocaleString()} cases × $${marginPerCase} = $${(peakFinDollars / 1e6).toFixed(2)}M`, source: a4?.challengeComment || 'Finance validation', assumptionId: 'A-004' },
        { label: 'Controller off-peak overtime share (A-005)', value: `${(overtimeAvoidableFinPct * 100).toFixed(0)}% × $${Math.round((timeSavedMinPerDay / 60) * cfg.crewSize * overtimeRate * demandConstrainedDays).toLocaleString()} = $${Math.round(offPeakFinDollars).toLocaleString()}`, source: a5?.challengeComment || 'Finance validation', assumptionId: 'A-005' },
      ],
    },
  };
}

export function computeOEEWaterfall(
  lineId: LineId,
  l3ConstraintMode: ConstraintMode,
  financials: PlantFinancials
): WaterfallStep[] {
  const cfg = LINE_BASELINE_CONFIG[lineId];
  const plannedHrsPerYear = (cfg.plannedMinPerDay * cfg.operatingDaysPerYear) / 60;
  const theoreticalCases = cfg.plannedMinPerDay * cfg.operatingDaysPerYear * cfg.ratedSpeed;

  // Loss breakdown calibrated to baseline A/P/Q
  const totalStopHrs = plannedHrsPerYear * (1 - cfg.availability);
  const changeoverShare = lineId === 'L3' ? 0.72 : lineId === 'L1' ? 0.14 : 0.24;
  const changeoverHrs = totalStopHrs * changeoverShare;
  const unplannedHrs = totalStopHrs * (1 - changeoverShare);

  const runHrs = plannedHrsPerYear - totalStopHrs;
  const perfLossHrs = runHrs * (1 - cfg.performance);
  const minorStopsHrs = perfLossHrs * (lineId === 'L2' ? 0.68 : 0.55);
  const slowRunHrs = perfLossHrs - minorStopsHrs;

  const netRunHrs = runHrs - perfLossHrs;
  const qualLossHrs = netRunHrs * (1 - cfg.quality);
  const goodHrs = netRunHrs - qualLossHrs;

  // Dollar pricing rule:
  // On capacity-constrained L3 peak (44.8% of days = 126/281), lost cases up to unmet cap priced at margin;
  // On demand-constrained days/lines, lost hours priced at crew overtime + variable maintenance/energy (~$48*crew + $65/hr)
  const demandHourlyCost = cfg.crewSize * financials.overtimeRatePerHr + 65;
  const priceLossDollars = (hrs: number, casesLost: number, isQuality = false): number => {
    if (isQuality) {
      // Quality scrap wastes materials + conversion (~$10.50/case)
      return casesLost * 10.5;
    }
    if (lineId === 'L3' && l3ConstraintMode === 'capacity') {
      // Blend of peak unmet-margin exposure (capped realistically) + off-peak overtime cost
      const peakRatio = LINE_BASELINE_CONFIG.L3.peakDays / cfg.operatingDaysPerYear;
      const peakVal = Math.min(casesLost * peakRatio, 126000) * financials.contributionMarginPerCase;
      const offPeakVal = hrs * (1 - peakRatio) * demandHourlyCost;
      return peakVal + offPeakVal;
    }
    return hrs * demandHourlyCost;
  };

  const toCases = (hrs: number) => Math.round(hrs * 60 * cfg.ratedSpeed);
  const unpCases = toCases(unplannedHrs);
  const chgCases = toCases(changeoverHrs);
  const minCases = toCases(minorStopsHrs);
  const slwCases = toCases(slowRunHrs);
  const qualCases = toCases(qualLossHrs);
  const goodCases = toCases(goodHrs);

  const unpDollars = priceLossDollars(unplannedHrs, unpCases);
  const chgDollars = priceLossDollars(changeoverHrs, chgCases);
  const minDollars = priceLossDollars(minorStopsHrs, minCases);
  const slwDollars = priceLossDollars(slowRunHrs, slwCases);
  const qualDollars = priceLossDollars(qualLossHrs, qualCases, true);
  const totalLossDollars = unpDollars + chgDollars + minDollars + slwDollars + qualDollars;

  const makeStep = (label: string, hours: number, cases: number, dollars: number, formula: string, isTotal = false, isFinal = false): WaterfallStep => ({
    label,
    hours: Math.round(hours),
    cases,
    dollars: Math.round(dollars),
    isTotal,
    isFinal,
    derivation: {
      title: `${cfg.name} — ${label}`,
      valueFormatted: `${Math.round(hours).toLocaleString()} hrs · $${(dollars / 1e6).toFixed(2)}M`,
      formula,
      inputs: [
        { label: 'Line Rated Speed', value: `${cfg.ratedSpeed} cases/min`, source: 'Equipment specification' },
        { label: 'Annual Operating Calendar', value: `${cfg.operatingDaysPerYear} days × 16 hrs`, source: 'Plant shift schedule' },
        {
          label: 'Pricing Rule Applied',
          value: lineId === 'L3' && l3ConstraintMode === 'capacity' ? 'Peak Margin ($9/case, capped) + Off-Peak OT' : `Demand-Constrained Cost ($${demandHourlyCost}/hr)`,
          source: 'Capacity vs. Demand Rule',
        },
      ],
    },
  });

  return [
    makeStep('Theoretical Capacity', plannedHrsPerYear, theoreticalCases, totalLossDollars, 'Planned Hours × Rated Speed × 60', true, false),
    makeStep('Unplanned Downtime', -unplannedHrs, -unpCases, -unpDollars, 'Breakdown & jam stop hours priced by constraint rule'),
    makeStep('Changeovers', -changeoverHrs, -chgCases, -chgDollars, 'Product switch stop hours priced by constraint rule'),
    makeStep('Minor Stops', -minorStopsHrs, -minCases, -minDollars, 'Micro-stops < 5 min derived from Performance loss'),
    makeStep('Slow Running', -slowRunHrs, -slwCases, -slwDollars, 'Speed derating derived from Performance loss'),
    makeStep('Quality Loss', -qualLossHrs, -qualCases, -qualDollars, 'Rejected cases × $10.50/case unit scrap cost'),
    makeStep('Good Output (Net)', goodHrs, goodCases, 0, 'Theoretical Capacity − Total OEE Losses', false, true),
  ];
}

export function computeDoubleCounting(
  shortlist: ShortlistUseCase[],
  enabled: boolean,
  overlapShareKept: number // 0.5 default
): DoubleCountingResult {
  const grossAnnualM = shortlist.reduce((s, u) => s + u.annualValueBaseM, 0);
  const groups = new Map<string, ShortlistUseCase[]>();
  shortlist.forEach((u) => {
    if (u.doubleCountGroup && u.annualValueBaseM > 0) {
      const list = groups.get(u.doubleCountGroup) ?? [];
      list.push(u);
      groups.set(u.doubleCountGroup, list);
    }
  });

  let overlapReductionM = 0;
  const flaggedPairs: DoubleCountingResult['flaggedPairs'] = [];

  groups.forEach((items, group) => {
    if (items.length < 2) return;
    const sorted = [...items].sort((a, b) => b.annualValueBaseM - a.annualValueBaseM);
    const primary = sorted[0];
    for (let i = 1; i < sorted.length; i++) {
      const sec = sorted[i];
      const red = enabled ? sec.annualValueBaseM * (1 - overlapShareKept) : 0;
      overlapReductionM += red;
      flaggedPairs.push({
        primaryName: primary.name,
        secondaryName: sec.name,
        group,
        primaryValueM: primary.annualValueBaseM,
        secondaryValueM: sec.annualValueBaseM,
        reductionM: red,
        explanation: enabled
          ? `Both "${primary.name}" and "${sec.name}" claim L1 downtime reduction (${group}). Keeping 100% of larger claim ($${primary.annualValueBaseM.toFixed(2)}M) + ${(overlapShareKept * 100).toFixed(0)}% of secondary ($${(sec.annualValueBaseM * overlapShareKept).toFixed(2)}M) avoids $${red.toFixed(2)}M double-counting.`
          : `Overlap flagged (${group}) but reduction currently toggled off.`,
      });
    }
  });

  const netAnnualM = grossAnnualM - overlapReductionM;

  return {
    grossAnnualM,
    overlapReductionM,
    netAnnualM,
    flaggedPairs,
    derivation: {
      title: 'Double-Counting Adjustment',
      valueFormatted: `−$${overlapReductionM.toFixed(2)}M / yr`,
      formula: 'Combined Overlap = Larger Claim + (Share Kept × Smaller Claim)',
      inputs: [
        { label: 'Gross Shortlist Sum', value: `$${grossAnnualM.toFixed(2)}M / yr`, source: 'Sum of individual use cases' },
        { label: 'Secondary Claim Share Retained', value: `${(overlapShareKept * 100).toFixed(0)}%`, source: 'A-008', assumptionId: 'A-008' },
        { label: 'Net De-Duplicated Annual Benefit', value: `$${netAnnualM.toFixed(2)}M / yr`, source: 'Model Engine' },
      ],
    },
  };
}

export function getDynamicShortlist(state: AppState): ShortlistUseCase[] {
  const smed = computeSMEDWorkedExample(state.assumptions, state.financials, state.l3ConstraintMode);
  const a7 = getAssumptionVal(state.assumptions, 'A-007', false) / 1e6;
  const a10 = getAssumptionVal(state.assumptions, 'A-010', false) / 1e6;
  const a11 = getAssumptionVal(state.assumptions, 'A-011', false) / 1e6;
  const a13 = getAssumptionVal(state.assumptions, 'A-013', false) / 1e6;

  // If pilot gate decision recorded on Screen 3, scale Predictive Maintenance value proportionally
  const pilotScale =
    state.pilot.gateDecision === 'Scale'
      ? state.pilot.measuredDowntimeReductionPct / 30
      : state.pilot.gateDecision === 'Stop'
      ? 0
      : 1;

  return state.shortlist.map((uc) => {
    if (uc.id === 'UC-SMED') return { ...uc, annualValueBaseM: smed.defensibleAnnualDollars / 1e6 };
    if (uc.id === 'UC-MES') return { ...uc, annualValueBaseM: a7 };
    if (uc.id === 'UC-PM') return { ...uc, annualValueBaseM: a10 * pilotScale };
    if (uc.id === 'UC-FILL') return { ...uc, annualValueBaseM: a11 };
    if (uc.id === 'UC-CIP') return { ...uc, annualValueBaseM: a13 };
    return uc;
  });
}

export function computeFinanceValidatedShortlistAnnualM(state: AppState): {
  validatedAnnualNetM: number;
  byUseCaseM: Record<string, number>;
} {
  const smed = computeSMEDWorkedExample(state.assumptions, state.financials, state.l3ConstraintMode);
  const byUseCaseM: Record<string, number> = {};

  const isValidatedOrChallenged = (id: string) => {
    const a = state.assumptions.find((x) => x.id === id);
    return a ? a.status === 'Validated by Finance' || a.status === 'Challenged' : false;
  };

  // SMED uses challenged/validated A-004 & A-005
  byUseCaseM['UC-SMED'] = smed.financeValidatedDollars / 1e6;

  // MES uses A-007
  byUseCaseM['UC-MES'] = isValidatedOrChallenged('A-007')
    ? getAssumptionVal(state.assumptions, 'A-007', true) / 1e6
    : 0;

  // PM uses A-010
  const pilotScale =
    state.pilot.gateDecision === 'Scale'
      ? state.pilot.measuredDowntimeReductionPct / 30
      : state.pilot.gateDecision === 'Stop'
      ? 0
      : 1;
  byUseCaseM['UC-PM'] = isValidatedOrChallenged('A-010')
    ? (getAssumptionVal(state.assumptions, 'A-010', true) / 1e6) * pilotScale
    : 0;

  // Fill uses A-011
  byUseCaseM['UC-FILL'] = isValidatedOrChallenged('A-011')
    ? getAssumptionVal(state.assumptions, 'A-011', true) / 1e6
    : 0;

  // CIP uses A-013
  byUseCaseM['UC-CIP'] = isValidatedOrChallenged('A-013')
    ? getAssumptionVal(state.assumptions, 'A-013', true) / 1e6
    : 0;

  byUseCaseM['UC-HIST'] = 0;

  // Apply same double counting rule on validated L1 downtime claims
  const mesVal = byUseCaseM['UC-MES'];
  const pmVal = byUseCaseM['UC-PM'];
  let overlapDiscount = 0;
  if (state.doubleCountingEnabled && mesVal > 0 && pmVal > 0) {
    const smaller = Math.min(mesVal, pmVal);
    overlapDiscount = smaller * (1 - state.doubleCountingOverlapShare);
  }

  const validatedAnnualNetM =
    Object.values(byUseCaseM).reduce((s, v) => s + v, 0) - overlapDiscount;

  return { validatedAnnualNetM, byUseCaseM };
}

export function solveIRR(cashFlows: number[]): number {
  // Bisection + Newton refinement over [-0.9, 5.0]
  const npvAt = (r: number) =>
    cashFlows.reduce((acc, cf, t) => acc + cf / Math.pow(1 + r, t), 0);

  let low = -0.85;
  let high = 4.0;
  if (npvAt(low) * npvAt(high) > 0) {
    return cashFlows.reduce((a, b) => a + b, 0) > 0 ? 1.5 : -0.5;
  }
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (npvAt(mid) > 0) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

export function computeBusinessCase(
  state: AppState,
  overrides?: {
    annualBenefitNetM?: number;
    oneTimeCostM?: number;
    recurringCostM?: number;
    discountRate?: number;
    rampY1?: number;
    rampY2?: number;
  }
): BusinessCaseMetrics {
  const dynamicShortlist = getDynamicShortlist(state);
  const dc = computeDoubleCounting(
    dynamicShortlist,
    state.doubleCountingEnabled,
    state.doubleCountingOverlapShare
  );

  const modeledAnnualGrossM = dc.grossAnnualM;
  const modeledAnnualNetM = overrides?.annualBenefitNetM ?? dc.netAnnualM;

  const finVal = computeFinanceValidatedShortlistAnnualM(state);
  const financeValidatedAnnualNetM = finVal.validatedAnnualNetM;

  // Costs from assumptions or shortlist sum
  const totalOneTimeCostM =
    overrides?.oneTimeCostM ??
    getAssumptionVal(state.assumptions, 'A-015', false) / 1e6;
  const annualRecurringCostM =
    overrides?.recurringCostM ??
    getAssumptionVal(state.assumptions, 'A-016', false) / 1e6;
  const discountRate =
    overrides?.discountRate ??
    getAssumptionVal(state.assumptions, 'A-014', false) / 100;
  const rampY1 =
    overrides?.rampY1 ?? getAssumptionVal(state.assumptions, 'A-017', false) / 100;
  const rampY2 =
    overrides?.rampY2 ?? getAssumptionVal(state.assumptions, 'A-018', false) / 100;

  const ramps = [0, rampY1, rampY2, 1.0, 1.0, 1.0];
  const yearlyCashFlows: BusinessCaseMetrics['yearlyCashFlows'] = [];
  let cumulative = 0;

  for (let t = 0; t <= 5; t++) {
    const benefitM = t === 0 ? 0 : modeledAnnualNetM * ramps[t];
    const oneTimeM = t === 0 ? totalOneTimeCostM : 0;
    const recM = t === 0 ? 0 : annualRecurringCostM;
    const net = benefitM - oneTimeM - recM;
    cumulative += net;
    const pv = net / Math.pow(1 + discountRate, t);
    yearlyCashFlows.push({
      year: t,
      label: t === 0 ? 'Year 0 (Build)' : `Year ${t}`,
      benefitM,
      oneTimeCostM: oneTimeM,
      recurringCostM: recM,
      netCashFlowM: net,
      cumulativeCashFlowM: cumulative,
      presentValueM: pv,
    });
  }

  const npvM = yearlyCashFlows.reduce((s, y) => s + y.presentValueM, 0);
  const irrPct = solveIRR(yearlyCashFlows.map((y) => y.netCashFlowM)) * 100;

  // Finance-validated NPV using same cost & ramp structure
  const finNpvM =
    -totalOneTimeCostM +
    [1, 2, 3, 4, 5].reduce((s, t) => {
      const cf = financeValidatedAnnualNetM * ramps[t] - annualRecurringCostM;
      return s + cf / Math.pow(1 + discountRate, t);
    }, 0);

  // Payback month using monthly cash flows reconciled to annual ramp totals (60 months)
  let cumMonthly = -totalOneTimeCostM;
  let paybackMonth = 60;
  for (let m = 1; m <= 60; m++) {
    const yrIdx = Math.ceil(m / 12);
    const monthlyNet = (yearlyCashFlows[yrIdx]?.netCashFlowM ?? 0) / 12;
    cumMonthly += monthlyNet;
    if (cumMonthly >= 0) {
      paybackMonth = m;
      break;
    }
  }

  const totalBenefits5Yr = yearlyCashFlows.slice(1).reduce((s, y) => s + y.benefitM, 0);
  const totalCosts5Yr = totalOneTimeCostM + annualRecurringCostM * 5;
  const roiPct = ((totalBenefits5Yr - totalCosts5Yr) / totalCosts5Yr) * 100;

  // Today to Year-3 EBITDA bridge
  const baseEbitda = state.financials.ebitdaM;
  const byId = Object.fromEntries(dynamicShortlist.map((u) => [u.id, u.annualValueBaseM]));
  const smed = computeSMEDWorkedExample(state.assumptions, state.financials, state.l3ConstraintMode);
  const peakRevM = smed.peakValueDollars / 1e6;
  const otSaveM = smed.offPeakSavingsDollars / 1e6;
  const maintDowntimeM = Math.max(0, (byId['UC-MES'] ?? 0) + (byId['UC-PM'] ?? 0) - dc.overlapReductionM);
  const yieldM = byId['UC-FILL'] ?? 0;
  const utilM = byId['UC-CIP'] ?? 0;
  const y3Ebitda = baseEbitda + peakRevM + otSaveM + maintDowntimeM + yieldM + utilM - annualRecurringCostM;

  const ebitdaBridge = [
    { label: 'Baseline EBITDA', deltaM: baseEbitda, runningTotalM: baseEbitda, isBase: true },
    { label: 'Peak L3 Margin', deltaM: peakRevM, runningTotalM: baseEbitda + peakRevM },
    { label: 'Overtime Savings', deltaM: otSaveM, runningTotalM: baseEbitda + peakRevM + otSaveM },
    { label: 'Downtime & Maint.', deltaM: maintDowntimeM, runningTotalM: baseEbitda + peakRevM + otSaveM + maintDowntimeM },
    { label: 'Giveaway Reduction', deltaM: yieldM, runningTotalM: baseEbitda + peakRevM + otSaveM + maintDowntimeM + yieldM },
    { label: 'CIP Utilities', deltaM: utilM, runningTotalM: baseEbitda + peakRevM + otSaveM + maintDowntimeM + yieldM + utilM },
    { label: 'Recurring OpEx', deltaM: -annualRecurringCostM, runningTotalM: y3Ebitda },
    { label: 'Year-3 EBITDA', deltaM: y3Ebitda, runningTotalM: y3Ebitda, isEnd: true },
  ];

  return {
    modeledAnnualGrossM,
    modeledAnnualNetM,
    financeValidatedAnnualNetM,
    totalOneTimeCostM,
    annualRecurringCostM,
    yearlyCashFlows,
    npvM,
    financeValidatedNpvM: finNpvM,
    irrPct,
    paybackMonth,
    roiPct,
    ebitdaBridge,
    npvDerivation: {
      title: '5-Year Net Present Value (NPV)',
      valueFormatted: `$${npvM.toFixed(2)}M`,
      formula: 'NPV = −C₀ + Σ (t=1..5) [ (Annual Benefit × Rampₜ − Recurring Cost) / (1 + WACC)ᵗ ]',
      inputs: [
        { label: 'One-Time Investment (C₀)', value: `$${totalOneTimeCostM.toFixed(2)}M`, source: 'A-015', assumptionId: 'A-015' },
        { label: 'Net De-Duplicated Annual Benefit', value: `$${modeledAnnualNetM.toFixed(2)}M / yr`, source: 'Shortlist Model' },
        { label: 'Annual Recurring Cost', value: `$${annualRecurringCostM.toFixed(2)}M / yr`, source: 'A-016', assumptionId: 'A-016' },
        { label: 'Ramp Profile (Y1 / Y2 / Y3+)', value: `${(rampY1 * 100).toFixed(0)}% / ${(rampY2 * 100).toFixed(0)}% / 100%`, source: 'A-017, A-018', assumptionId: 'A-017' },
        { label: 'Discount Rate (WACC)', value: `${(discountRate * 100).toFixed(1)}%`, source: 'A-014', assumptionId: 'A-014' },
      ],
    },
    paybackDerivation: {
      title: 'Payback Period',
      valueFormatted: `Month ${paybackMonth}`,
      formula: 'First month t where Cumulative Net Cash Flow >= $0',
      inputs: [
        { label: 'Initial Outflow (Year 0)', value: `−$${totalOneTimeCostM.toFixed(2)}M`, source: 'A-015', assumptionId: 'A-015' },
        { label: 'Year 1 Net Cash Flow', value: `$${yearlyCashFlows[1].netCashFlowM.toFixed(2)}M`, source: '25% ramp less recurring' },
        { label: 'Year 2 Net Cash Flow', value: `$${yearlyCashFlows[2].netCashFlowM.toFixed(2)}M`, source: '75% ramp less recurring' },
      ],
    },
    roiDerivation: {
      title: '5-Year Program ROI',
      valueFormatted: `${roiPct.toFixed(0)}%`,
      formula: 'ROI = (5-Yr Total Benefits − 5-Yr Total Costs) ÷ 5-Yr Total Costs',
      inputs: [
        { label: '5-Year Total Gross Benefits (ramped)', value: `$${totalBenefits5Yr.toFixed(2)}M`, source: 'Sum of Years 1–5 benefits' },
        { label: '5-Year Total Costs (CapEx + 5 × OpEx)', value: `$${totalCosts5Yr.toFixed(2)}M`, source: 'A-015, A-016' },
      ],
    },
  };
}

function evaluateWithPatchedAssumption(state: AppState, assumptionId: string, newValue: number): number {
  const patchedAssumptions = state.assumptions.map((a) =>
    a.id === assumptionId ? { ...a, value: newValue } : a
  );
  const patchedState: AppState = { ...state, assumptions: patchedAssumptions };
  return computeBusinessCase(patchedState).npvM;
}

export function computeTornado(state: AppState): TornadoBar[] {
  const baseNpv = computeBusinessCase(state).npvM;
  const candidateIds = ['A-004', 'A-003', 'A-002', 'A-015', 'A-010', 'A-011', 'A-007', 'A-018', 'A-016', 'A-014'];
  const bars: TornadoBar[] = [];

  candidateIds.forEach((id) => {
    const a = state.assumptions.find((x) => x.id === id);
    if (!a) return;
    const npvLow = evaluateWithPatchedAssumption(state, id, a.low);
    const npvHigh = evaluateWithPatchedAssumption(state, id, a.high);
    const spread = Math.abs(npvHigh - npvLow);
    bars.push({
      assumptionId: a.id,
      label: `${a.id}: ${a.description}`,
      unit: a.unit,
      baseValue: a.value,
      lowValue: a.low,
      highValue: a.high,
      npvAtLowM: npvLow,
      npvAtBaseM: baseNpv,
      npvAtHighM: npvHigh,
      spreadM: spread,
    });
  });

  return bars.sort((a, b) => b.spreadM - a.spreadM).slice(0, 8);
}

function sampleTriangular(rng: () => number, low: number, mode: number, high: number): number {
  if (high <= low) return mode;
  const u = rng();
  const fc = (mode - low) / (high - low);
  if (u < fc) {
    return low + Math.sqrt(u * (high - low) * (mode - low));
  }
  return high - Math.sqrt((1 - u) * (high - low) * (high - mode));
}

export function runMonteCarlo(state: AppState, runs = 5000, seed = 20261210): MonteCarloResult {
  const rng = createRng(seed);
  const keyIds = ['A-002', 'A-003', 'A-004', 'A-005', 'A-007', 'A-010', 'A-011', 'A-013', 'A-015', 'A-016', 'A-017', 'A-018'];
  const mapAssump = new Map(state.assumptions.map((a) => [a.id, a]));
  const npvs: number[] = new Array(runs);

  // Fast inline evaluation matching computeBusinessCase
  const cfgL3 = LINE_BASELINE_CONFIG.L3;
  const goodPerMin = cfgL3.ratedSpeed * cfgL3.performance * cfgL3.quality;
  const wacc = getAssumptionVal(state.assumptions, 'A-014', false) / 100;
  const baseMin = getAssumptionVal(state.assumptions, 'A-001', false);
  const otRate = getAssumptionVal(state.assumptions, 'A-006', false);
  const overlapKeep = state.doubleCountingEnabled ? state.doubleCountingOverlapShare : 1.0;

  const draw = (id: string) => {
    const a = mapAssump.get(id);
    if (!a) return 0;
    return sampleTriangular(rng, a.low, a.value, a.high);
  };

  for (let i = 0; i < runs; i++) {
    const targetMin = draw('A-002');
    const margin = draw('A-003');
    const unmet = draw('A-004');
    const otPct = draw('A-005') / 100;
    const mesVal = draw('A-007') / 1e6;
    const pmVal = draw('A-010') / 1e6;
    const fillVal = draw('A-011') / 1e6;
    const cipVal = draw('A-013') / 1e6;
    const c0 = draw('A-015') / 1e6;
    const rec = draw('A-016') / 1e6;
    const r1 = draw('A-017') / 100;
    const r2 = draw('A-018') / 100;

    // SMED value under active constraint mode
    const savedMin = Math.max(0, cfgL3.changeoversPerDay * (baseMin - targetMin));
    const extraCasesDay = savedMin * goodPerMin;
    const peakDollars =
      state.l3ConstraintMode === 'capacity'
        ? Math.min(extraCasesDay * cfgL3.peakDays, unmet) * margin
        : 0;
    const demandDays = state.l3ConstraintMode === 'capacity' ? cfgL3.offPeakDays : cfgL3.operatingDaysPerYear;
    const offPeakDollars = (savedMin / 60) * cfgL3.crewSize * otRate * demandDays * otPct;
    const smedM = (peakDollars + offPeakDollars) / 1e6;

    // Double counting on MES & PM
    const maxL1 = Math.max(mesVal, pmVal);
    const minL1 = Math.min(mesVal, pmVal);
    const l1Net = state.doubleCountingEnabled ? maxL1 + minL1 * overlapKeep : mesVal + pmVal;

    const annualNet = smedM + l1Net + fillVal + cipVal;
    const ramps = [r1, r2, 1, 1, 1];
    let npv = -c0;
    for (let t = 1; t <= 5; t++) {
      npv += (annualNet * ramps[t - 1] - rec) / Math.pow(1 + wacc, t);
    }
    npvs[i] = npv;
  }

  npvs.sort((a, b) => a - b);
  const p10M = npvs[Math.floor(runs * 0.1)];
  const p50M = npvs[Math.floor(runs * 0.5)];
  const p90M = npvs[Math.floor(runs * 0.9)];
  const meanM = npvs.reduce((s, v) => s + v, 0) / runs;
  const probBelowZeroPct = (npvs.filter((v) => v < 0).length / runs) * 100;

  // Build 18 histogram bins
  const minVal = Math.floor(npvs[0] * 2) / 2;
  const maxVal = Math.ceil(npvs[runs - 1] * 2) / 2;
  const binCount = 16;
  const width = Math.max(0.2, (maxVal - minVal) / binCount);
  const histogramBins = Array.from({ length: binCount }, (_, idx) => {
    const bMin = minVal + idx * width;
    const bMax = bMin + width;
    const count = npvs.filter((v) => (idx === binCount - 1 ? v >= bMin && v <= bMax : v >= bMin && v < bMax)).length;
    return {
      binLabel: `$${bMin.toFixed(1)}M`,
      minM: bMin,
      maxM: bMax,
      count,
    };
  });

  return {
    runs,
    seed,
    p10M,
    p50M,
    p90M,
    meanM,
    probBelowZeroPct,
    histogramBins,
    derivation: {
      title: 'Monte Carlo NPV Risk Simulation',
      valueFormatted: `P50 $${p50M.toFixed(2)}M (P10 $${p10M.toFixed(2)}M – P90 $${p90M.toFixed(2)}M)`,
      formula: '5,000 independent trials drawing triangular(low, mode, high) across 12 uncertain assumptions',
      inputs: [
        { label: 'Fixed Random Seed', value: String(seed), source: 'Reproducible PRNG (Mulberry32)' },
        { label: 'Uncertain Assumptions Sampled', value: `${keyIds.length} parameters`, source: 'Assumption Register Low/Base/High bounds' },
        { label: 'Probability NPV < $0', value: `${probBelowZeroPct.toFixed(1)}%`, source: 'Share of negative-NPV trials' },
      ],
    },
  };
}

export function computeReadiness(questions: ReadinessQuestion[]): ReadinessSummary {
  const dimNames = Array.from(new Set(questions.map((q) => q.dimension)));
  const dimensions = dimNames.map((dim) => {
    const items = questions.filter((q) => q.dimension === dim);
    const current = items.reduce((s, q) => s + q.score, 0) / items.length;
    const requiredPredMaint = items.reduce((s, q) => s + q.requiredForPredictiveMaint, 0) / items.length;
    const requiredMesWave1 = items.reduce((s, q) => s + q.requiredForMesWave1, 0) / items.length;
    return {
      dimension: dim,
      group: items[0].group,
      current,
      requiredPredMaint,
      requiredMesWave1,
      gapPredMaint: Number((current - requiredPredMaint).toFixed(2)),
    };
  });

  const avgGroup = (g: 'People' | 'Technology' | 'Business Value') => {
    const dims = dimensions.filter((d) => d.group === g);
    return dims.reduce((s, d) => s + d.current, 0) / Math.max(1, dims.length);
  };

  const peopleScore = avgGroup('People');
  const technologyScore = avgGroup('Technology');
  const businessValueScore = avgGroup('Business Value');
  const overallScore = peopleScore * 0.5 + technologyScore * 0.3 + businessValueScore * 0.2;

  return {
    overallScore,
    peopleScore,
    technologyScore,
    businessValueScore,
    dimensions,
    derivation: {
      title: 'Organizational Readiness Score (50 / 30 / 20)',
      valueFormatted: `${overallScore.toFixed(2)} / 5.00`,
      formula: 'Readiness = 0.50 × People + 0.30 × Technology + 0.20 × Business Value',
      inputs: [
        { label: 'People (50% weight · 9 questions)', value: `${peopleScore.toFixed(2)} / 5.0`, source: 'Sponsorship, Change Capacity, Frontline Skills' },
        { label: 'Technology (30% weight · 6 questions)', value: `${technologyScore.toFixed(2)} / 5.0`, source: 'Data/OT Maturity, IT/OT Collaboration' },
        { label: 'Business Value (20% weight · 3 questions)', value: `${businessValueScore.toFixed(2)} / 5.0`, source: 'Value Clarity & Finance Alignment' },
      ],
    },
  };
}

export function avgFeasibilityScore(idea: OpportunityIdea): number {
  const f = idea.feasibility;
  return (f.functionalRequirements + f.otNetwork + f.automationLayer + f.riskAndSafety + f.dataReadiness) / 5;
}

export function computeFunnel(ideas: OpportunityIdea[], threshold: number, shortlistCount: number): FunnelCounts {
  const totalIdeas = ideas.length;
  const inScope = ideas.filter((i) => i.inScope);
  const feasible = inScope.filter((i) => avgFeasibilityScore(i) >= threshold);
  return {
    totalIdeas,
    inScopeIdeas: inScope.length,
    feasibleIdeas: feasible.length,
    parkedIdeas: inScope.length - feasible.length,
    shortlistedCount: shortlistCount,
  };
}

export function computePrioritizationScore(
  uc: ShortlistUseCase,
  weights: PrioritizationWeights,
  feasibilityAvg: number
): { valueScore: number; easeScore: number; compositeScore: number } {
  const totalW = Math.max(1, weights.financialValue + weights.feasibility + weights.timeToValue + weights.capitalEfficiency);
  // Value normalized 0..10 (SMED ~$1.27M -> ~9.2; Enabler $0 direct -> gets credit for unlocked value in matrix or plotted at base)
  const valueNorm = Math.min(10, (uc.annualValueBaseM / 1.35) * 9.2);
  const feasNorm = (feasibilityAvg / 5) * 10;
  const ttvNorm = Math.max(1, 11 - uc.timeToFirstValueMonths * 0.85);
  const capEffNorm = Math.min(10, Math.max(1, (uc.annualValueBaseM * 1000) / Math.max(100, uc.oneTimeCostK) * 1.4));

  const easeScore =
    (feasNorm * weights.feasibility + ttvNorm * weights.timeToValue + capEffNorm * weights.capitalEfficiency) /
    Math.max(1, weights.feasibility + weights.timeToValue + weights.capitalEfficiency);

  const compositeScore =
    (valueNorm * weights.financialValue +
      feasNorm * weights.feasibility +
      ttvNorm * weights.timeToValue +
      capEffNorm * weights.capitalEfficiency) /
    totalW;

  return {
    valueScore: Number(valueNorm.toFixed(2)),
    easeScore: Number(easeScore.toFixed(2)),
    compositeScore: Number(compositeScore.toFixed(2)),
  };
}

export function computeBannerMetrics(state: AppState): BannerMetrics {
  const inScope = state.ideas.filter((i) => i.inScope);
  const feasible = inScope.filter((i) => avgFeasibilityScore(i) >= state.feasibilityThreshold);

  const mid = (i: OpportunityIdea) => (i.roughLowM + i.roughHighM) / 2;
  const valueIdentifiedM = inScope.reduce((s, i) => s + mid(i), 0);
  const feasibleValueM = feasible.reduce((s, i) => s + mid(i), 0);

  const bc = computeBusinessCase(state);
  const financeValidatedValueM = bc.financeValidatedAnnualNetM;

  // Value realized to date (9 months YTD post-go-live from seeded series, or capped honestly against validated scope)
  const realization = getSeededRealizationSeries();
  const ytdMonths = realization.filter((p) => p.month <= 9);
  const valueRealizedToDateM = ytdMonths.reduce((s, p) => s + p.actualK, 0) / 1000;

  return {
    valueIdentifiedM,
    feasibleValueM,
    financeValidatedValueM,
    valueRealizedToDateM,
    totalModeledAnnualM: bc.modeledAnnualNetM,
    derivations: {
      identified: {
        title: 'Value Identified (All In-Scope Ideas)',
        valueFormatted: `$${valueIdentifiedM.toFixed(1)}M / yr`,
        formula: 'Sum of rough midpoint value across unique in-scope portfolio ideas',
        inputs: [
          { label: 'Total Brainstormed Ideas', value: `${state.ideas.length} ideas`, source: 'Screen 1 Portfolio' },
          { label: 'After Duplicate & Scope Screen', value: `${inScope.length} unique ideas`, source: 'Engagement Charter scope filter' },
        ],
      },
      feasible: {
        title: 'Feasible Value (Passed Engineering Screen)',
        valueFormatted: `$${feasibleValueM.toFixed(1)}M / yr`,
        formula: `Sum of midpoint value for ideas scoring >= ${state.feasibilityThreshold.toFixed(1)} / 5.0 average feasibility`,
        inputs: [
          { label: 'Feasible Ideas Surviving Screen 2', value: `${feasible.length} of ${inScope.length} ideas`, source: '5-Dimension Engineering Screen' },
          { label: 'Parked Behind Assessment Gaps', value: `${inScope.length - feasible.length} ideas`, source: 'Flagged for Flexware Assessments' },
        ],
      },
      validated: {
        title: 'Finance-Validated Annual Value',
        valueFormatted: `$${financeValidatedValueM.toFixed(2)}M / yr`,
        formula: 'De-duplicated shortlist value using Finance-confirmed & Controller-challenged assumptions',
        inputs: [
          { label: 'Total Modeled Shortlist (Net)', value: `$${bc.modeledAnnualNetM.toFixed(2)}M / yr`, source: 'Screen 2 Business Case' },
          { label: 'Finance-Validated Only', value: `$${financeValidatedValueM.toFixed(2)}M / yr`, source: 'Controller Validation Register' },
        ],
        note: 'Excludes unvalidated "Proposed" assumptions and applies Controller counter-values on challenged lines.',
      },
      realized: {
        title: 'Value Realized to Date (Months 1–9 YTD)',
        valueFormatted: `$${valueRealizedToDateM.toFixed(2)}M`,
        formula: 'Sum of measured & finance-confirmed monthly cash benefits through Month 9 post-go-live',
        inputs: [
          { label: 'L3 SMED Realized (YTD)', value: `$${(ytdMonths.filter((p) => p.useCaseId === 'UC-SMED').reduce((s, p) => s + p.actualK, 0) / 1000).toFixed(2)}M`, source: 'MES Changeover Logs' },
          { label: 'MES + Fill-Weight + PM + CIP (YTD)', value: `$${(ytdMonths.filter((p) => p.useCaseId !== 'UC-SMED').reduce((s, p) => s + p.actualK, 0) / 1000).toFixed(2)}M`, source: 'Screen 6 Post-Go-Live Telemetry' },
        ],
      },
    },
  };
}

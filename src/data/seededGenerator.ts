import {
  AppState,
  AssumptionItem,
  ChangeoverRecord,
  DemandWeekly,
  DowntimeEvent,
  FeasibilityScores,
  HierarchyNode,
  OpportunityCategory,
  OpportunityIdea,
  PlantFinancials,
  ProductionRun,
  QualitySample,
  RealizationMonthPoint,
  ShortlistUseCase,
  UtilityDaily,
} from '../types/lever';

// Deterministic Mulberry32 PRNG for reproducible synthetic MES & Monte Carlo data
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PLANT_HIERARCHY: HierarchyNode[] = [
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Brewhouse and Blending', line: 'Batch Tank Farm', workUnit: 'Mash & Kettle Vessels' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Brewhouse and Blending', line: 'Batch Tank Farm', workUnit: 'Bright & Blend Tanks' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Packaging', line: 'L1 Cans', workUnit: 'L1 Depalletizer' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Packaging', line: 'L1 Cans', workUnit: 'L1 Can Filler' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Packaging', line: 'L1 Cans', workUnit: 'L1 Can Seamer' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Packaging', line: 'L1 Cans', workUnit: 'L1 Tunnel Pasteurizer' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Packaging', line: 'L1 Cans', workUnit: 'L1 Case Packer' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Packaging', line: 'L2 Bottles', workUnit: 'L2 Bottle Rinser & Filler' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Packaging', line: 'L2 Bottles', workUnit: 'L2 Crowner / Capper' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Packaging', line: 'L2 Bottles', workUnit: 'L2 Rotary Labeler' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Packaging', line: 'L2 Bottles', workUnit: 'L2 Case Packer' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Packaging', line: 'L3 Variety Pack', workUnit: 'L3 Bulk Depalletizer' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Packaging', line: 'L3 Variety Pack', workUnit: 'L3 Lane Divider & Cartoner' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Packaging', line: 'L3 Variety Pack', workUnit: 'L3 Case Packer & Palletizer' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Utilities', line: 'Central Plant Utilities', workUnit: 'Ammonia Refrigeration Skid' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Utilities', line: 'Central Plant Utilities', workUnit: 'CIP Skid 1 & 2' },
  { enterprise: 'Cascade Ridge Beverage Co.', site: 'Cascade Ridge Plant', area: 'Utilities', line: 'Central Plant Utilities', workUnit: 'Compressed Air Plant' },
];

export const LINE_BASELINE_CONFIG = {
  L1: {
    name: 'L1 Cans',
    ratedSpeed: 25, // cases/min
    availability: 0.78,
    performance: 0.85,
    quality: 0.935,
    oee: 0.62,
    plannedMinPerDay: 960,
    operatingDaysPerYear: 260,
    crewSize: 6,
    mainLoss: 'Seamer jams and unplanned filler stops',
    constraintAllYear: 'demand' as const,
  },
  L2: {
    name: 'L2 Bottles',
    ratedSpeed: 12.5,
    availability: 0.74,
    performance: 0.83,
    quality: 0.944,
    oee: 0.58,
    plannedMinPerDay: 960,
    operatingDaysPerYear: 260,
    crewSize: 7,
    mainLoss: 'Labeler micro-stops and glass breakage',
    constraintAllYear: 'demand' as const,
  },
  L3: {
    name: 'L3 Variety Pack',
    ratedSpeed: 20,
    availability: 0.61,
    performance: 0.86,
    quality: 0.934,
    oee: 0.49,
    plannedMinPerDay: 960,
    operatingDaysPerYear: 281, // 21 wks * 6 days (126) + 31 wks * 5 days (155)
    peakDays: 126,
    offPeakDays: 155,
    crewSize: 8,
    changeoversPerDay: 4,
    baselineChangeoverMin: 75,
    mainLoss: 'Four changeovers a day averaging 75 minutes',
    constraintPeak: 'capacity' as const,
  },
};

export interface SeededTelemetry {
  productionRuns: ProductionRun[];
  downtimeEvents: DowntimeEvent[];
  changeovers: ChangeoverRecord[];
  qualitySamples: QualitySample[];
  utilitiesDaily: UtilityDaily[];
  demandWeekly: DemandWeekly[];
  sparklines13Wk: Record<'L1' | 'L2' | 'L3', { oee: number[]; avail: number[]; perf: number[]; qual: number[]; changeoverMin: number[]; scrapPct: number[]; mtbfHrs: number[]; mttrMin: number[] }>;
}

let cachedTelemetry: SeededTelemetry | null = null;

export function getSeededTelemetry(): SeededTelemetry {
  if (cachedTelemetry) return cachedTelemetry;
  const rng = createRng(20261210);

  const productionRuns: ProductionRun[] = [];
  const downtimeEvents: DowntimeEvent[] = [];
  const changeovers: ChangeoverRecord[] = [];
  const qualitySamples: QualitySample[] = [];
  const utilitiesDaily: UtilityDaily[] = [];
  const demandWeekly: DemandWeekly[] = [];

  const skus: Record<'L1' | 'L2' | 'L3', { sku: string; family: string }[]> = {
    L1: [
      { sku: 'CR-IPA-12C', family: '12oz Can Core' },
      { sku: 'CR-PILS-12C', family: '12oz Can Core' },
      { sku: 'CR-SELTZ-12C', family: '12oz Slim Can' },
    ],
    L2: [
      { sku: 'CR-AMBER-12B', family: '12oz Glass 6pk' },
      { sku: 'CR-LAGER-12B', family: '12oz Glass 12pk' },
    ],
    L3: [
      { sku: 'CR-VAR-SUMMER-12', family: 'Summer Variety 12pk' },
      { sku: 'CR-VAR-CITRUS-12', family: 'Citrus Variety 12pk' },
      { sku: 'CR-VAR-CRAFT-24', family: 'Club Variety 24pk' },
      { sku: 'CR-VAR-SELTZ-12', family: 'Seltzer Variety 12pk' },
    ],
  };

  const operatorNotes: Record<'L1' | 'L2' | 'L3', { workUnit: string; reason: string; cat: DowntimeEvent['category']; notes: string[] }[]> = {
    L1: [
      {
        workUnit: 'L1 Can Seamer',
        reason: 'Seamer head jam',
        cat: 'unplanned',
        notes: [
          'seamer jam station 3, cleared, ran slow 10 min after',
          'lid feed miss at chuck 4, cleared bent end and restarted',
          'seamer turret torque trip after high-speed ramp',
        ],
      },
      {
        workUnit: 'L1 Can Filler',
        reason: 'Filler valve fault / CIP hold',
        cat: 'unplanned',
        notes: [
          'low bowl pressure alarm on valve 18, reset seal',
          'high foam sensor stop during warm bright tank transfer',
        ],
      },
      {
        workUnit: 'L1 Case Packer',
        reason: 'Carton erector misfeed',
        cat: 'minor_stop',
        notes: [
          'glue nozzle stringing on 12pk tray flap, wiped head',
          'case magazine jam on corrugated bundle swap',
        ],
      },
      {
        workUnit: 'L1 Can Filler',
        reason: 'Brand flavor changeover',
        cat: 'changeover',
        notes: ['flushed manifold and swapped can ends for seltzer run'],
      },
    ],
    L2: [
      {
        workUnit: 'L2 Rotary Labeler',
        reason: 'Labeler micro-stop',
        cat: 'minor_stop',
        notes: [
          'neck label web tear at splice roller, re-threaded in 4 min',
          'wet bottle slip causing skewed back label, wiped sensor',
          'magazine vacuum cup wear causing double feed',
        ],
      },
      {
        workUnit: 'L2 Bottle Rinser & Filler',
        reason: 'Glass breakage & washdown',
        cat: 'unplanned',
        notes: [
          'broken 12oz amber bottle at starwheel infeed, full washdown',
          'burst bottle at crowner turret, inspected adjacent pockets',
        ],
      },
      {
        workUnit: 'L2 Crowner / Capper',
        reason: 'Crown chute jam',
        cat: 'unplanned',
        notes: ['bent crown wedged in chute rail, cleared and verified crimp'],
      },
    ],
    L3: [
      {
        workUnit: 'L3 Lane Divider & Cartoner',
        reason: 'SKU family changeover',
        cat: 'changeover',
        notes: [
          'waited 18 min for pallet staging before starting rail adjust',
          'manual guide-rail wrench adjustment across 4 lanes + glue pot heat',
          'searched for 24pk carton insert plates on far rack',
        ],
      },
      {
        workUnit: 'L3 Bulk Depalletizer',
        reason: 'Layer pad slip / pick miss',
        cat: 'minor_stop',
        notes: ['vacuum head dropped corner row of cans on layer 4'],
      },
      {
        workUnit: 'L3 Case Packer & Palletizer',
        reason: 'Case barcode verify fail',
        cat: 'unplanned',
        notes: ['wrong club case label loaded at printer, re-imaged 14 cases'],
      },
    ],
  };

  // Generate 12 baseline months + 12 post_golive months
  (['baseline', 'post_golive'] as const).forEach((period) => {
    (['L1', 'L2', 'L3'] as const).forEach((lineId) => {
      const cfg = LINE_BASELINE_CONFIG[lineId];
      for (let month = 1; month <= 12; month++) {
        // Post-golive improvements calibrated to Section 13 story
        const postFactorAvail =
          period === 'post_golive'
            ? lineId === 'L3'
              ? 1.15 // SMED beats target
              : lineId === 'L1'
              ? month <= 4
                ? 1.01
                : 1.06 // PredMaint slow ramp months 1-4 due to alert trust, then improves
              : 1.02
            : 1.0;

        const avail = Math.min(0.92, cfg.availability * postFactorAvail);
        const perf = cfg.performance * (period === 'post_golive' && lineId === 'L1' ? 1.01 : 1.0);
        const qual =
          period === 'post_golive' && lineId === 'L1'
            ? Math.min(0.97, cfg.quality + 0.015) // Fill-weight control lands on plan
            : cfg.quality;

        const daysInMonth = lineId === 'L3' ? 23 : 22;
        const plannedMin = daysInMonth * cfg.plannedMinPerDay;
        const runMin = Math.round(plannedMin * avail);
        const totalUnits = Math.round(runMin * cfg.ratedSpeed * perf);
        const goodQty = Math.round(totalUnits * qual);
        const rejectQty = totalUnits - goodQty;

        const skuChoice = skus[lineId][(month + (lineId === 'L3' ? 1 : 0)) % skus[lineId].length];
        productionRuns.push({
          runId: `${period === 'baseline' ? 'BL' : 'PG'}-${lineId}-M${String(month).padStart(2, '0')}`,
          line: lineId,
          period,
          monthIndex: month,
          sku: skuChoice.sku,
          skuFamily: skuChoice.family,
          startTime: `${period === 'baseline' ? '2025' : '2026'}-${String(month).padStart(2, '0')}-01T06:00:00Z`,
          endTime: `${period === 'baseline' ? '2025' : '2026'}-${String(month).padStart(2, '0')}-28T22:00:00Z`,
          plannedMin,
          runMin,
          plannedQty: Math.round(plannedMin * cfg.ratedSpeed),
          goodQty,
          rejectQty,
          ratedSpeed: cfg.ratedSpeed,
        });

        // Generate representative downtime events for Pareto & Operator Note Search
        const totalStopMin = plannedMin - runMin;
        const templates = operatorNotes[lineId];
        const shares =
          lineId === 'L1'
            ? [0.46, 0.28, 0.16, 0.10]
            : lineId === 'L2'
            ? [0.44, 0.36, 0.20]
            : [0.72, 0.16, 0.12];

        templates.forEach((tpl, idx) => {
          const share = shares[idx] ?? 0.15;
          const dur = Math.round(totalStopMin * share * (0.95 + rng() * 0.1));
          const note = tpl.notes[Math.floor(rng() * tpl.notes.length)];
          downtimeEvents.push({
            eventId: `DT-${period}-${lineId}-M${month}-${idx + 1}`,
            line: lineId,
            period,
            monthIndex: month,
            shift: (month + idx) % 2 === 0 ? 'Shift 1' : 'Shift 2',
            workUnit: tpl.workUnit,
            startTime: `${period === 'baseline' ? '2025' : '2026'}-${String(month).padStart(2, '0')}-12T08:15:00Z`,
            durationMin: dur,
            category: tpl.cat,
            reasonCode: tpl.reason,
            operatorNote: note,
          });
        });

        // L3 Changeover records (internal vs external split)
        if (lineId === 'L3') {
          const switches = [
            ['Summer Variety 12pk', 'Citrus Variety 12pk'],
            ['Citrus Variety 12pk', 'Club Variety 24pk'],
            ['Club Variety 24pk', 'Seltzer Variety 12pk'],
            ['Seltzer Variety 12pk', 'Summer Variety 12pk'],
          ];
          switches.forEach(([fromFam, toFam], sIdx) => {
            const baseDur = period === 'baseline' ? 75 : month <= 2 ? 48 : 37; // beats 40m target!
            const dur = Math.round(baseDur + (rng() - 0.5) * 6);
            const external = period === 'baseline' ? Math.round(dur * 0.36) : Math.round(dur * 0.12);
            const internal = dur - external;
            changeovers.push({
              id: `CO-${period}-L3-M${month}-${sIdx + 1}`,
              line: 'L3',
              period,
              monthIndex: month,
              fromFamily: fromFam,
              toFamily: toFam,
              durationMin: dur,
              internalMin: internal,
              externalMin: external,
            });
          });
        }

        // Quality sample (L1 overfill giveaway: target 355mL, baseline avg ~362mL = +1.9% overfill)
        const targetMl = lineId === 'L2' ? 355 : 355;
        const avgOverfill =
          lineId === 'L1'
            ? period === 'baseline'
              ? 6.8
              : 1.9
            : 2.1;
        qualitySamples.push({
          id: `QS-${period}-${lineId}-M${month}`,
          line: lineId,
          period,
          monthIndex: month,
          fillVolumeMl: Number((targetMl + avgOverfill + (rng() - 0.5) * 1.2).toFixed(1)),
          targetVolumeMl: targetMl,
          seamPass: rng() > 0.015,
        });
      }
    });

    // Utilities daily summary aggregated by month
    for (let month = 1; month <= 12; month++) {
      const cipFactor = period === 'post_golive' ? 0.91 : 1.0; // CIP slightly underdelivers vs 15% target
      utilitiesDaily.push({
        area: 'Brewhouse and Blending',
        date: `${period === 'baseline' ? '2025' : '2026'}-${String(month).padStart(2, '0')}-15`,
        monthIndex: month,
        period,
        kwh: Math.round(14500 * cipFactor),
        therms: Math.round(1850 * cipFactor),
        waterGal: Math.round(84000 * cipFactor),
        cipCycles: 6,
        chemicalCost: Math.round(1450 * cipFactor),
      });
    }
  });

  // 52 weeks of demand for L3 Variety Pack: Peak = weeks 18..38 (21 weeks * 6 days = 126 days)
  // Peak orders = 1,400,000 cases (~66,667/wk), Unmet = ~126,000 cases (9% = 6,000/wk)
  for (let wk = 1; wk <= 52; wk++) {
    const isPeak = wk >= 18 && wk <= 38;
    const ordered = isPeak ? 66667 : 38500;
    const capacity = isPeak ? 60667 : 54000;
    const shipped = Math.min(ordered, capacity);
    demandWeekly.push({
      skuFamily: 'Variety Pack All SKUs',
      line: 'L3',
      week: wk,
      isPeakSeason: isPeak,
      orderedCases: ordered,
      shippedCases: shipped,
      unmetCases: Math.max(0, ordered - shipped),
    });
  }

  // 13-week trend sparklines per line (deterministic smooth realistic jitter around baseline)
  const makeSeries = (base: number, amp: number) =>
    Array.from({ length: 13 }, (_, i) => Number((base + Math.sin(i * 0.7) * amp + (rng() - 0.5) * amp * 0.5).toFixed(1)));

  const sparklines13Wk = {
    L1: {
      oee: makeSeries(62.0, 1.8),
      avail: makeSeries(78.0, 2.1),
      perf: makeSeries(85.0, 1.2),
      qual: makeSeries(93.5, 0.7),
      changeoverMin: makeSeries(42, 6),
      scrapPct: makeSeries(3.1, 0.3),
      mtbfHrs: makeSeries(4.8, 0.5),
      mttrMin: makeSeries(24, 3),
    },
    L2: {
      oee: makeSeries(58.0, 2.0),
      avail: makeSeries(74.0, 2.4),
      perf: makeSeries(83.0, 1.5),
      qual: makeSeries(94.4, 0.6),
      changeoverMin: makeSeries(58, 8),
      scrapPct: makeSeries(2.6, 0.3),
      mtbfHrs: makeSeries(3.6, 0.4),
      mttrMin: makeSeries(19, 2.5),
    },
    L3: {
      oee: makeSeries(49.0, 2.2),
      avail: makeSeries(61.0, 2.5),
      perf: makeSeries(86.0, 1.1),
      qual: makeSeries(93.4, 0.5),
      changeoverMin: makeSeries(300, 18),
      scrapPct: makeSeries(2.4, 0.2),
      mtbfHrs: makeSeries(6.2, 0.6),
      mttrMin: makeSeries(21, 3),
    },
  };

  cachedTelemetry = {
    productionRuns,
    downtimeEvents,
    changeovers,
    qualitySamples,
    utilitiesDaily,
    demandWeekly,
    sparklines13Wk,
  };
  return cachedTelemetry;
}

export const INITIAL_FINANCIALS: PlantFinancials = {
  netRevenueM: 180,
  materialsM: 78,
  conversionTotalM: 38,
  conversionLaborM: 19,
  conversionMaintenanceM: 7,
  conversionUtilitiesM: 6,
  conversionDepreciationM: 5,
  conversionOtherM: 1,
  freightOtherCogsM: 10,
  grossMarginM: 54,
  sgaM: 31,
  operatingProfitM: 23,
  ebitdaM: 28,
  casesSoldM: 8.2,
  avgPricePerCase: 22,
  contributionMarginPerCase: 9,
  operatorWagePerHr: 32,
  overtimeRatePerHr: 48,
  discountRateWacc: 0.1,
  scrapGiveawayPctOfMaterials: 0.028,
};

function makeScores(f: number, o: number, a: number, r: number, d: number): FeasibilityScores {
  return { functionalRequirements: f, otNetwork: o, automationLayer: a, riskAndSafety: r, dataReadiness: d };
}

function buildSeeded52Ideas(): OpportunityIdea[] {
  // 52 ideas across 8 categories:
  // 21 marked inScope: false (duplicates or out of scope -> leaves 31)
  // 22 marked inScope: true with avg feasibility < 2.5 (parked -> leaves 9 feasible)
  // 9 feasible (6 shortlisted for Wave 1/Wave 2, 3 feasible Wave 3 candidates)
  const list: OpportunityIdea[] = [
    // === 6 SHORTLISTED FEASIBLE IDEAS (including Enabler) ===
    {
      id: 'OPP-01',
      name: 'SMED program and digital changeover checklists on L3',
      category: 'Changeover',
      lineScope: 'L3 Variety Pack',
      valueLever: 'Peak volume + off-peak overtime',
      leverFamily: 'Volume',
      hypothesis: 'Externalizing pre-staging and guiding rail setups cuts L3 changeovers from 75 to 40 min, recovering peak unmet cases and off-peak overtime.',
      roughLowM: 0.85,
      roughHighM: 1.45,
      inScope: true,
      feasibility: makeScores(5, 4, 4, 5, 4), // avg 4.4
      shortlistedId: 'UC-SMED',
    },
    {
      id: 'OPP-02',
      name: 'Automated downtime capture and OEE (SparkMES on Ignition)',
      category: 'Downtime and reliability',
      lineScope: 'L1, L2, L3',
      valueLever: 'Maintenance & overtime cost; enabler',
      leverFamily: 'Downtime',
      hypothesis: 'Replacing paper downtime sheets with Ignition MES auto-triggers eliminates hidden micro-stops and speeds root-cause elimination across packaging.',
      roughLowM: 0.30,
      roughHighM: 0.55,
      inScope: true,
      feasibility: makeScores(4, 3, 4, 5, 3), // avg 3.8
      shortlistedId: 'UC-MES',
      isEnabler: true,
      unlocksUseCaseIds: ['UC-PM', 'UC-FILL'],
    },
    {
      id: 'OPP-03',
      name: 'Predictive maintenance on L1 seamer and filler',
      category: 'Downtime and reliability',
      lineScope: 'L1 Cans',
      valueLever: 'Unplanned downtime & emergency repair cost',
      leverFamily: 'Downtime',
      hypothesis: 'IIoT vibration and motor-current monitoring on L1 seamer chucks detects bearing wear 24+ hours ahead, cutting unplanned downtime by 30%.',
      roughLowM: 0.32,
      roughHighM: 0.58,
      inScope: true,
      feasibility: makeScores(4, 3, 3, 4, 3), // avg 3.4
      shortlistedId: 'UC-PM',
    },
    {
      id: 'OPP-04',
      name: 'Closed-loop fill-weight control on L1',
      category: 'Material yield',
      lineScope: 'L1 Cans',
      valueLever: 'Can overfill giveaway reduction',
      leverFamily: 'Yield',
      hypothesis: 'Linking inline checkweigher feedback to L1 filler valve trim reduces average can overfill by 65%, saving ~$450K in liquid and extract spend.',
      roughLowM: 0.30,
      roughHighM: 0.60,
      inScope: true,
      feasibility: makeScores(4, 4, 3, 4, 3), // avg 3.6
      shortlistedId: 'UC-FILL',
    },
    {
      id: 'OPP-05',
      name: 'CIP cycle optimization (conductivity & flow)',
      category: 'Energy and utilities',
      lineScope: 'Brewhouse & Blending',
      valueLever: 'Water, caustic/acid chemicals, thermal energy',
      leverFamily: 'Utilities',
      hypothesis: 'End-point conductivity and return-temp triggering trims CIP rinse/wash cycle times by 15%, reducing chemical, water, and gas spend.',
      roughLowM: 0.12,
      roughHighM: 0.25,
      inScope: true,
      feasibility: makeScores(4, 3, 4, 3, 3), // avg 3.4
      shortlistedId: 'UC-CIP',
    },
    {
      id: 'OPP-06',
      name: 'Historian and contextualized data layer (Ignition + UNS)',
      category: 'Data foundation and AI',
      lineScope: 'Plant-wide',
      valueLever: 'Platform enabler (unlocks MES, PM, Fill, CIP)',
      leverFamily: 'Enabler',
      hypothesis: 'Establishing a time-series historian and ISA-95 Unified Namespace gives all downstream analytics clean, order-contextualized PLC tags.',
      roughLowM: 0.0,
      roughHighM: 0.0,
      inScope: true,
      feasibility: makeScores(5, 3, 4, 5, 4), // avg 4.2
      shortlistedId: 'UC-HIST',
      isEnabler: true,
      unlocksUseCaseIds: ['UC-MES', 'UC-PM', 'UC-FILL', 'UC-CIP'],
    },

    // === 3 ADDITIONAL FEASIBLE IDEAS (Total Feasible = 9) ===
    {
      id: 'OPP-07',
      name: 'L3 product-sequence optimization for variety packs',
      category: 'Changeover',
      lineScope: 'L3 Variety Pack',
      valueLever: 'Fewer daily changeovers',
      leverFamily: 'Volume',
      hypothesis: 'Clustering compatible carton footprints in the weekly schedule eliminates 0.5 changeovers per day on L3.',
      roughLowM: 0.15,
      roughHighM: 0.28,
      inScope: true,
      feasibility: makeScores(4, 4, 4, 5, 3), // avg 4.0
    },
    {
      id: 'OPP-08',
      name: 'Digital operator rounds and centerlining on tablets',
      category: 'Workforce',
      lineScope: 'L1, L2, L3',
      valueLever: 'Micro-stop reduction & shift consistency',
      leverFamily: 'Workforce',
      hypothesis: 'Standardized startup centerline checks on Ignition Perspective tablets cut L2 labeler drift micro-stops by 15%.',
      roughLowM: 0.14,
      roughHighM: 0.24,
      inScope: true,
      feasibility: makeScores(4, 3, 4, 5, 3), // avg 3.8
    },
    {
      id: 'OPP-09',
      name: 'Refrigeration and compressed-air leak telemetry',
      category: 'Energy and utilities',
      lineScope: 'Utilities',
      valueLever: 'Base-load electrical kWh reduction',
      leverFamily: 'Utilities',
      hypothesis: 'Sub-metering compressor header pressure and evaporator superheat identifies off-shift air leaks and staging inefficiencies.',
      roughLowM: 0.09,
      roughHighM: 0.18,
      inScope: true,
      feasibility: makeScores(3, 3, 3, 4, 3), // avg 3.2
    },

    // === 22 IN-SCOPE BUT PARKED IDEAS (Feasibility < 2.5; 31 - 9 = 22) ===
    {
      id: 'OPP-10',
      name: 'Automated optical seam inspection on L1 high-speed seamer',
      category: 'Quality',
      lineScope: 'L1 Cans',
      valueLever: 'Scrap & hold reduction',
      leverFamily: 'Yield',
      hypothesis: 'High-frame-rate cameras inspect double-seam curl geometry on 100% of cans without destructive teardown.',
      roughLowM: 0.18,
      roughHighM: 0.34,
      inScope: true,
      feasibility: makeScores(2, 2, 2, 3, 2), // avg 2.2
      blockingGap: 'Lacks edge compute & segmented OT VLAN for camera bandwidth',
      unlockingAssessment: 'OT Network',
    },
    {
      id: 'OPP-11',
      name: 'AI-assisted root-cause search over operator downtime notes',
      category: 'Data foundation and AI',
      lineScope: 'Plant-wide',
      valueLever: 'Faster MTTR & repeat fault elimination',
      leverFamily: 'Downtime',
      hypothesis: 'Semantic search over MES downtime comments surfaces recurring fixes across shifts in seconds.',
      roughLowM: 0.10,
      roughHighM: 0.22,
      inScope: true,
      feasibility: makeScores(3, 2, 3, 3, 1), // avg 2.4
      blockingGap: 'Paper downtime logs lack digital text & order context; needs MES/Historian first',
      unlockingAssessment: 'Industrial Data Management',
    },
    {
      id: 'OPP-12',
      name: 'Closed-loop brewhouse extract yield optimization',
      category: 'Material yield',
      lineScope: 'Brewhouse and Blending',
      valueLever: 'Raw ingredient yield',
      leverFamily: 'Yield',
      hypothesis: 'Real-time inline density and flow balance adjusts lauter sparge to capture 0.8% more extract.',
      roughLowM: 0.25,
      roughHighM: 0.45,
      inScope: true,
      feasibility: makeScores(2, 2, 2, 3, 2), // avg 2.2
      blockingGap: 'Legacy brewhouse PLC5 controllers lack OPC-UA tags',
      unlockingAssessment: 'Automation Layer',
    },
    {
      id: 'OPP-13',
      name: 'ERP-to-MES bidirectional order & inventory integration',
      category: 'Planning and scheduling',
      lineScope: 'Plant-wide',
      valueLever: 'Schedule adherence & WIP accuracy',
      leverFamily: 'Workforce',
      hypothesis: 'Automated ISA-95 B2MML order sync eliminates manual spreadsheet reconciliation between ERP and lines.',
      roughLowM: 0.16,
      roughHighM: 0.28,
      inScope: true,
      feasibility: makeScores(2, 2, 3, 3, 2), // avg 2.4
      blockingGap: 'ERP upgrade scheduled Months 4–9; interface specs undefined',
      unlockingAssessment: 'Functional Requirements and Specification',
    },
    {
      id: 'OPP-14',
      name: 'AI-generated shift handover summaries',
      category: 'Data foundation and AI',
      lineScope: 'Packaging',
      valueLever: 'Supervisor admin time & shift continuity',
      leverFamily: 'Workforce',
      hypothesis: 'Auto-summarizing shift OEE, top 3 stops, and open holds cuts handover prep by 30 minutes per shift.',
      roughLowM: 0.06,
      roughHighM: 0.12,
      inScope: true,
      feasibility: makeScores(3, 2, 3, 3, 1), // avg 2.4
      blockingGap: 'Requires live SparkMES & Historian event stream first',
      unlockingAssessment: 'Industrial Data Management',
    },
    {
      id: 'OPP-15',
      name: 'Predictive maintenance on L2 rotary labeler',
      category: 'Downtime and reliability',
      lineScope: 'L2 Bottles',
      valueLever: 'Labeler micro-stops & spares',
      leverFamily: 'Downtime',
      hypothesis: 'Servo current profiling detects glue-roller bearing drag before label web tears occur.',
      roughLowM: 0.15,
      roughHighM: 0.28,
      inScope: true,
      feasibility: makeScores(2, 2, 2, 3, 2), // avg 2.2
      blockingGap: 'OEM labeler servo drives are black-box without exposed fault registers',
      unlockingAssessment: 'Automation Layer',
    },
    {
      id: 'OPP-16',
      name: 'Statistical Process Control (SPC) on blending carbonation & Brix',
      category: 'Quality',
      lineScope: 'Brewhouse and Blending',
      valueLever: 'Out-of-spec batch rework avoided',
      leverFamily: 'Yield',
      hypothesis: 'Real-time Shewhart control charts alert operators before Brix or CO2 drifts out of tolerance.',
      roughLowM: 0.14,
      roughHighM: 0.26,
      inScope: true,
      feasibility: makeScores(3, 2, 2, 2, 2), // avg 2.2
      blockingGap: 'Requires food-safety validation & inline sensor calibration baseline',
      unlockingAssessment: 'Risk and Safety',
    },
    {
      id: 'OPP-17',
      name: 'Finite-capacity scheduling across all 3 packaging lines',
      category: 'Planning and scheduling',
      lineScope: 'L1, L2, L3',
      valueLever: 'Overtime & stockout reduction',
      leverFamily: 'Volume',
      hypothesis: 'Constraint-based finite scheduling aligns bright-tank availability with L3 peak demand windows.',
      roughLowM: 0.20,
      roughHighM: 0.38,
      inScope: true,
      feasibility: makeScores(2, 3, 2, 3, 2), // avg 2.4
      blockingGap: 'Standardized routing times & real changeovers not yet captured in MES',
      unlockingAssessment: 'Functional Requirements and Specification',
    },
    {
      id: 'OPP-18',
      name: 'Autonomous mobile robots (AMRs) for L3 case staging',
      category: 'Workforce',
      lineScope: 'L3 Variety Pack',
      valueLever: 'Forklift labor & staging delays',
      leverFamily: 'Workforce',
      hypothesis: 'AMRs deliver pre-staged mixed pallets to L3 bulk depalletizer on demand.',
      roughLowM: 0.18,
      roughHighM: 0.35,
      inScope: true,
      feasibility: makeScores(2, 2, 2, 2, 2), // avg 2.0
      blockingGap: 'High floor-traffic safety interlocks & Wi-Fi dead zones in warehouse',
      unlockingAssessment: 'Risk and Safety',
    },
    {
      id: 'OPP-19',
      name: 'Automated quality hold and release workflow',
      category: 'Quality',
      lineScope: 'Plant-wide',
      valueLever: 'Quarantine inventory & write-offs',
      leverFamily: 'Yield',
      hypothesis: 'Linking palletizer barcode scans to MES holds blocks accidental shipment of suspect lots.',
      roughLowM: 0.11,
      roughHighM: 0.20,
      inScope: true,
      feasibility: makeScores(2, 2, 3, 2, 2), // avg 2.2
      blockingGap: 'Quality SOP sign-off & lot-genealogy requirements not specified',
      unlockingAssessment: 'Functional Requirements and Specification',
    },
    {
      id: 'OPP-20',
      name: 'L2 glass breakage vision detection at starwheel',
      category: 'Quality',
      lineScope: 'L2 Bottles',
      valueLever: 'Unplanned washdown stops',
      leverFamily: 'Downtime',
      hypothesis: 'Thermal/vision detection stops filler within 2 rotations of a cracked bottle, cutting washdown cleanup.',
      roughLowM: 0.12,
      roughHighM: 0.24,
      inScope: true,
      feasibility: makeScores(2, 2, 2, 3, 2), // avg 2.2
      blockingGap: 'Requires high-speed PLC safety stop interlock and washdown enclosures',
      unlockingAssessment: 'Automation Layer',
    },
    {
      id: 'OPP-21',
      name: 'Automated spare-parts reorder from PLC runtime hours',
      category: 'Downtime and reliability',
      lineScope: 'Plant-wide',
      valueLever: 'Maintenance stockouts & expedite fees',
      leverFamily: 'Downtime',
      hypothesis: 'Triggering CMMS PM work orders from actual machine runtime counters avoids premature or late part swaps.',
      roughLowM: 0.08,
      roughHighM: 0.15,
      inScope: true,
      feasibility: makeScores(2, 3, 2, 3, 2), // avg 2.4
      blockingGap: 'Needs historian runtime counters and CMMS API integration spec',
      unlockingAssessment: 'Industrial Data Management',
    },
    {
      id: 'OPP-22',
      name: 'Dynamic pasteurizer PU control for L1 cans',
      category: 'Energy and utilities',
      lineScope: 'L1 Cans',
      valueLever: 'Steam & cooling water reduction',
      leverFamily: 'Utilities',
      hypothesis: 'Modulating zone spray temperatures dynamically during line slowdowns prevents over-pasteurization.',
      roughLowM: 0.09,
      roughHighM: 0.17,
      inScope: true,
      feasibility: makeScores(2, 2, 2, 2, 2), // avg 2.0
      blockingGap: 'Thermal kill-step changes require strict food-safety validation',
      unlockingAssessment: 'Risk and Safety',
    },
    {
      id: 'OPP-23',
      name: 'Digital work instructions with AR headset guidance',
      category: 'Workforce',
      lineScope: 'Maintenance',
      valueLever: 'MTTR reduction on complex repairs',
      leverFamily: 'Workforce',
      hypothesis: 'Hands-free step-by-step repair overlays guide junior techs through seamer rebuilds.',
      roughLowM: 0.07,
      roughHighM: 0.14,
      inScope: true,
      feasibility: makeScores(2, 1, 2, 3, 2), // avg 2.0
      blockingGap: 'Plant floor lacks segmented enterprise Wi-Fi 6 coverage & OT security policy',
      unlockingAssessment: 'OT Network',
    },
    {
      id: 'OPP-24',
      name: 'Automated palletizer pattern switching via ERP SKU feed',
      category: 'Changeover',
      lineScope: 'L1, L2, L3',
      valueLever: 'End-of-line changeover speed',
      leverFamily: 'Volume',
      hypothesis: 'Auto-loading palletizer recipe from active MES order eliminates manual pendant selection errors.',
      roughLowM: 0.08,
      roughHighM: 0.15,
      inScope: true,
      feasibility: makeScores(3, 2, 2, 3, 2), // avg 2.4
      blockingGap: '12-year-old SCADA on L1/L2 cannot push recipe writes to palletizer PLCs',
      unlockingAssessment: 'Automation Layer',
    },
    {
      id: 'OPP-25',
      name: 'Waste-water BOD/TSS real-time surcharge optimizer',
      category: 'Energy and utilities',
      lineScope: 'Utilities',
      valueLever: 'Municipal effluent surcharges',
      leverFamily: 'Utilities',
      hypothesis: 'Inline turbidity sensors divert high-strength yeast dumps to equalization before sewer discharge.',
      roughLowM: 0.09,
      roughHighM: 0.16,
      inScope: true,
      feasibility: makeScores(2, 2, 2, 3, 2), // avg 2.2
      blockingGap: 'Utilities PLC network is air-gapped on proprietary serial bus',
      unlockingAssessment: 'OT Network',
    },
    {
      id: 'OPP-26',
      name: 'AI demand sensing for summer variety-pack mix',
      category: 'Planning and scheduling',
      lineScope: 'L3 Variety Pack',
      valueLever: 'Peak stockout & obsolescence reduction',
      leverFamily: 'Volume',
      hypothesis: 'Combining distributor POS and weather forecasts improves weekly L3 SKU mix accuracy by 12%.',
      roughLowM: 0.14,
      roughHighM: 0.25,
      inScope: true,
      feasibility: makeScores(2, 3, 3, 3, 1), // avg 2.4
      blockingGap: 'Distributor depletion data sits in uncleaned monthly spreadsheets',
      unlockingAssessment: 'Industrial Data Management',
    },
    {
      id: 'OPP-27',
      name: 'Automated tank-level & bright-beer scheduling link',
      category: 'Planning and scheduling',
      lineScope: 'Brewhouse & Packaging',
      valueLever: 'Filler starving wait time',
      leverFamily: 'Downtime',
      hypothesis: 'Integrating bright-tank radar levels into packaging schedule prevents filler wait-on-liquid stops.',
      roughLowM: 0.11,
      roughHighM: 0.20,
      inScope: true,
      feasibility: makeScores(3, 2, 2, 3, 2), // avg 2.4
      blockingGap: 'Brewhouse SCADA isolated from Packaging SCADA; no shared UNS',
      unlockingAssessment: 'OT Network',
    },
    {
      id: 'OPP-28',
      name: 'Automated label & allergen barcode verification',
      category: 'Quality',
      lineScope: 'L2, L3',
      valueLever: 'Recall risk & rework avoidance',
      leverFamily: 'Yield',
      hypothesis: 'Fixed scanners verify UPC and date-code legibility against active MES work order at line speed.',
      roughLowM: 0.10,
      roughHighM: 0.19,
      inScope: true,
      feasibility: makeScores(3, 2, 2, 2, 2), // avg 2.2
      blockingGap: 'Requires validated reject-pusher timing and fail-safe audit log',
      unlockingAssessment: 'Risk and Safety',
    },
    {
      id: 'OPP-29',
      name: 'Condition monitoring on ammonia refrigeration compressors',
      category: 'Downtime and reliability',
      lineScope: 'Utilities',
      valueLever: 'Catastrophic failure & spoilage prevention',
      leverFamily: 'Downtime',
      hypothesis: 'Oil-temp and vibration trending on screw compressors prevents unplanned cooling loss in peak summer.',
      roughLowM: 0.12,
      roughHighM: 0.22,
      inScope: true,
      feasibility: makeScores(2, 2, 2, 2, 2), // avg 2.0
      blockingGap: 'Ammonia safety interlocks governed by PSM; requires hazard assessment',
      unlockingAssessment: 'Risk and Safety',
    },
    {
      id: 'OPP-30',
      name: 'Automated can-end & carton replenishment Kanban',
      category: 'Material yield',
      lineScope: 'L1, L3',
      valueLever: 'Material wait stops & staging labor',
      leverFamily: 'Workforce',
      hypothesis: 'Counter-triggered warehouse callouts stage packaging materials 20 minutes before pallet depletion.',
      roughLowM: 0.08,
      roughHighM: 0.14,
      inScope: true,
      feasibility: makeScores(3, 2, 2, 3, 2), // avg 2.4
      blockingGap: 'Needs functional spec bridging MES counters to warehouse WMS',
      unlockingAssessment: 'Functional Requirements and Specification',
    },
    {
      id: 'OPP-31',
      name: 'SparkSCADA HMI modernization on legacy L1/L2 panels',
      category: 'Workforce',
      lineScope: 'L1, L2',
      valueLever: 'Alarm response speed & operator ergonomics',
      leverFamily: 'Downtime',
      hypothesis: 'Replacing 12-year-old proprietary HMI screens with High-Performance SparkSCADA cuts alarm diagnostic time.',
      roughLowM: 0.11,
      roughHighM: 0.21,
      inScope: true,
      feasibility: makeScores(3, 2, 2, 3, 2), // avg 2.4
      blockingGap: 'Legacy DH+ / older Ethernet bridges require Automation Layer audit',
      unlockingAssessment: 'Automation Layer',
    },

    // === 21 DUPLICATE OR OUT-OF-SCOPE IDEAS (52 -> 31 filter) ===
    ...[
      ['OPP-32', 'Manual Excel OEE dashboard macro upgrade', 'Data foundation and AI', 'Superseded by SparkMES automated capture (OPP-02)'],
      ['OPP-33', 'L1 seamer acoustic microphone prototype', 'Downtime and reliability', 'Duplicate of L1 seamer predictive maintenance (OPP-03)'],
      ['OPP-34', 'Corporate ERP financials consolidation', 'Planning and scheduling', 'Out of plant scope (handled by HQ ERP team)'],
      ['OPP-35', 'Outbound refrigerated trucking route optimizer', 'Planning and scheduling', 'Out of scope (distribution logistics excluded in charter)'],
      ['OPP-36', 'Retail shelf-price elasticity AI model', 'Data foundation and AI', 'Out of scope (commercial marketing/pricing)'],
      ['OPP-37', 'L3 seasonal temp agency onboarding portal', 'Workforce', 'Out of scope (HR corporate system)'],
      ['OPP-38', 'Paper changeover binder redesign', 'Changeover', 'Superseded by digital SMED checklists (OPP-01)'],
      ['OPP-39', 'Can supplier aluminum coil thickness audit', 'Material yield', 'Out of scope (upstream supplier quality)'],
      ['OPP-40', 'Solar rooftop microgrid feasibility', 'Energy and utilities', 'Out of scope (corporate capital facilities)'],
      ['OPP-41', 'Warehouse WMS replacement', 'Planning and scheduling', 'Out of scope (warehouse systems excluded in Stage 1)'],
      ['OPP-42', 'Hand-held barcode scanner upgrade for shipping dock', 'Workforce', 'Out of scope (finished goods dock excluded)'],
      ['OPP-43', 'L1 filler manual checkweigher sampling increase', 'Material yield', 'Duplicate of closed-loop fill-weight control (OPP-04)'],
      ['OPP-44', 'Weekly maintenance PDF report automation', 'Downtime and reliability', 'Superseded by SparkMES live OEE & historian (OPP-02/06)'],
      ['OPP-45', 'Taproom POS inventory integration', 'Planning and scheduling', 'Out of scope (retail hospitality)'],
      ['OPP-46', 'Brewhouse grain-silo radar upgrade', 'Material yield', 'Duplicate of brewhouse yield initiative (OPP-12)'],
      ['OPP-47', 'L2 bottle neck-label adhesive vendor trial', 'Quality', 'Operational sourcing trial, non-digital'],
      ['OPP-48', 'Forklift telematics fleet tracking', 'Workforce', 'Out of scope (warehouse mobile assets)'],
      ['OPP-49', 'CIP chemical supplier titration kit swap', 'Energy and utilities', 'Superseded by automated CIP conductivity optimization (OPP-05)'],
      ['OPP-50', 'Custom Python script for monthly downtime Pareto', 'Data foundation and AI', 'Duplicate of SparkMES automated Pareto (OPP-02)'],
      ['OPP-51', 'L3 cardboard baler automation', 'Energy and utilities', 'Out of scope (waste handling)'],
      ['OPP-52', 'Automated social media brand sentiment tracker', 'Data foundation and AI', 'Out of scope (marketing)'],
    ].map(([id, name, cat, reason]) => ({
      id,
      name,
      category: cat as OpportunityCategory,
      lineScope: 'Various',
      valueLever: 'Excluded / Duplicate',
      leverFamily: 'Workforce' as const,
      hypothesis: `Evaluated during intake workshop; excluded prior to feasibility scoring (${reason}).`,
      roughLowM: 0.05,
      roughHighM: 0.12,
      inScope: false,
      exclusionReason: reason,
      feasibility: makeScores(3, 3, 3, 3, 3),
    })),
  ];

  return list;
}

export const INITIAL_SHORTLIST: ShortlistUseCase[] = [
  {
    id: 'UC-SMED',
    name: 'SMED program and digital changeover checklists on L3',
    line: 'L3',
    mainLever: 'Peak volume, off-peak overtime',
    leverFamily: 'Volume & Overtime',
    annualValueBaseM: 1.27288, // exact: $1,134,000 peak + $138,880 off-peak
    oneTimeCostK: 180,
    recurringCostK: 25,
    timeToFirstValueMonths: 3,
    easeScore: 4.5,
    isEnabler: false,
    dependencies: [],
    rampY1: 0.25,
    rampY2: 0.75,
    rampY3Plus: 1.0,
    wave: 'Wave 1',
    startMonth: 2,
    durationMonths: 4,
    assumptionIds: ['A-001', 'A-002', 'A-003', 'A-004', 'A-005', 'A-006'],
    hypothesisTemplate: {
      action: 'deploy SMED external staging and digital changeover checklists on L3 Variety Pack',
      metric: 'average L3 changeover duration',
      baseline: '75 minutes (4×/day)',
      target: '40 minutes (4×/day)',
      mechanism: 'recovering 140 min/day for 126,000 unmet peak-season cases and off-peak overtime savings',
      validatedBy: 'Sarah Jenkins (Plant Manager) & Marcus Vance (Controller)',
    },
  },
  {
    id: 'UC-MES',
    name: 'Automated downtime capture and OEE (SparkMES on Ignition)',
    line: 'Plant-wide',
    mainLever: 'Maintenance and overtime cost; enabler',
    leverFamily: 'Reliability & Downtime',
    annualValueBaseM: 0.40,
    oneTimeCostK: 350,
    recurringCostK: 65,
    timeToFirstValueMonths: 5,
    easeScore: 3.9,
    isEnabler: true,
    dependencies: ['UC-HIST'],
    doubleCountGroup: 'L1_DOWNTIME',
    rampY1: 0.25,
    rampY2: 0.75,
    rampY3Plus: 1.0,
    wave: 'Wave 1',
    startMonth: 2,
    durationMonths: 5,
    assumptionIds: ['A-007', 'A-008'],
    hypothesisTemplate: {
      action: 'deploy SparkMES automated OEE and reason-code capture across L1–L3',
      metric: 'packaging conversion overtime and reactive maintenance hours',
      baseline: 'manual weekly paper logs with 22% uncategorized stops',
      target: 'real-time reason capture (<10 min) cutting unplanned stops by 8%',
      mechanism: 'eliminating hidden micro-stops and accelerating daily tier-meeting root-cause fixes',
      validatedBy: 'David Kowalski (Maintenance Mgr)',
    },
  },
  {
    id: 'UC-PM',
    name: 'Predictive maintenance on L1 seamer and filler',
    line: 'L1',
    mainLever: 'Unplanned downtime',
    leverFamily: 'Reliability & Downtime',
    annualValueBaseM: 0.45,
    oneTimeCostK: 250,
    recurringCostK: 55,
    timeToFirstValueMonths: 9,
    easeScore: 3.0,
    isEnabler: false,
    dependencies: ['UC-HIST', 'UC-MES'],
    doubleCountGroup: 'L1_DOWNTIME',
    rampY1: 0.25,
    rampY2: 0.75,
    rampY3Plus: 1.0,
    wave: 'Wave 2',
    startMonth: 7,
    durationMonths: 4,
    assumptionIds: ['A-009', 'A-010'],
    hypothesisTemplate: {
      action: 'install IIoT vibration/current telemetry on L1 seamer and filler drives',
      metric: 'L1 unplanned seamer/filler downtime and emergency spares',
      baseline: '4.8 hr MTBF with $1.45M/yr reactive maintenance on L1',
      target: '30% reduction in L1 unplanned breakdowns via 24-hr early warnings',
      mechanism: 'converting breakdown repairs into scheduled PM swaps during planned maintenance windows',
      validatedBy: 'David Kowalski (Maintenance Mgr)',
    },
  },
  {
    id: 'UC-FILL',
    name: 'Fill-weight control on L1',
    line: 'L1',
    mainLever: 'Giveaway reduction',
    leverFamily: 'Yield & Giveaway',
    annualValueBaseM: 0.45,
    oneTimeCostK: 200,
    recurringCostK: 30,
    timeToFirstValueMonths: 5,
    easeScore: 3.7,
    isEnabler: false,
    dependencies: ['UC-HIST'],
    rampY1: 0.25,
    rampY2: 0.75,
    rampY3Plus: 1.0,
    wave: 'Wave 1',
    startMonth: 3,
    durationMonths: 3,
    assumptionIds: ['A-011', 'A-012'],
    hypothesisTemplate: {
      action: 'close the loop between inline checkweighers and L1 filler valve trim',
      metric: 'average L1 can overfill giveaway',
      baseline: '+6.8 mL mean overfill (2.8% material loss plant-wide)',
      target: '+1.9 mL mean overfill (within legal underfill sigma)',
      mechanism: 'cutting wasted liquid and extract across 4.1M annual L1 cases',
      validatedBy: 'Elena Rostova (Quality Assurance Lead)',
    },
  },
  {
    id: 'UC-CIP',
    name: 'CIP cycle optimization',
    line: 'Plant-wide',
    mainLever: 'Water, chemicals, energy',
    leverFamily: 'Utilities',
    annualValueBaseM: 0.18,
    oneTimeCostK: 120,
    recurringCostK: 15,
    timeToFirstValueMonths: 10,
    easeScore: 3.4,
    isEnabler: false,
    dependencies: ['UC-HIST'],
    rampY1: 0.25,
    rampY2: 0.75,
    rampY3Plus: 1.0,
    wave: 'Wave 2',
    startMonth: 8,
    durationMonths: 3,
    assumptionIds: ['A-013', 'A-014'],
    hypothesisTemplate: {
      action: 'automate CIP phase transitions using return-line conductivity and temperature endpoints',
      metric: 'CIP caustic/water/thermal cost per cycle',
      baseline: 'time-based 95-minute cycles across 6 daily washes',
      target: '15% reduction in water, chemical, and gas consumption',
      mechanism: 'stopping over-rinsing once conductivity confirms clean return',
      validatedBy: 'Tom Alvarez (Utilities & Facilities Lead)',
    },
  },
  {
    id: 'UC-HIST',
    name: 'Historian and contextualized data layer (Ignition + UNS)',
    line: 'Plant-wide',
    mainLever: 'Enabler (unlocks MES, PM, Fill, CIP)',
    leverFamily: 'Data Foundation',
    annualValueBaseM: 0.0,
    oneTimeCostK: 400,
    recurringCostK: 60,
    timeToFirstValueMonths: 3,
    easeScore: 4.1,
    isEnabler: true,
    dependencies: [],
    rampY1: 0.25,
    rampY2: 0.75,
    rampY3Plus: 1.0,
    wave: 'Wave 1',
    startMonth: 1,
    durationMonths: 3,
    assumptionIds: ['A-015', 'A-016'],
    hypothesisTemplate: {
      action: 'deploy an Ignition Historian and ISA-95 Unified Namespace across all packaging and utility PLCs',
      metric: 'contextualized tag coverage and deployment speed for downstream use cases',
      baseline: '0% historian coverage; isolated 12-year-old L1/L2 SCADA',
      target: '100% of core line tags contextualized by order and SKU',
      mechanism: 'unlocking $1.48M/yr in downstream MES, Predictive Maintenance, Fill-Weight, and CIP value',
      validatedBy: 'Priya Nair (IT Director) & Carlos Mendez (OT/Controls Lead)',
    },
  },
];

export const INITIAL_ASSUMPTIONS: AssumptionItem[] = [
  {
    id: 'A-001',
    category: 'L3 SMED',
    description: 'L3 baseline changeover duration (4 switches/day)',
    value: 75,
    unit: 'min/switch',
    low: 70,
    high: 82,
    source: 'MES data',
    owner: 'Sarah Jenkins',
    status: 'Validated by Finance',
  },
  {
    id: 'A-002',
    category: 'L3 SMED',
    description: 'L3 target changeover duration post-SMED',
    value: 40,
    unit: 'min/switch',
    low: 35,
    high: 50,
    source: 'Industry benchmark',
    owner: 'Sarah Jenkins',
    status: 'Validated by Finance',
  },
  {
    id: 'A-003',
    category: 'L3 SMED',
    description: 'Contribution margin per incremental L3 case sold',
    value: 9,
    unit: '$/case',
    low: 7.5,
    high: 10.5,
    source: 'Client interview',
    owner: 'Marcus Vance',
    status: 'Validated by Finance',
  },
  {
    id: 'A-004',
    category: 'L3 SMED',
    description: 'Peak-season unmet L3 demand ceiling (May–Sep)',
    value: 126000,
    unit: 'cases/yr',
    low: 75000,
    high: 145000,
    source: 'Client interview',
    owner: 'Marcus Vance',
    status: 'Challenged',
    challengeValue: 90000,
    challengeComment: 'Sales says 90,000 cases is defensible after accounting for distributor safety stock.',
  },
  {
    id: 'A-005',
    category: 'L3 SMED',
    description: 'Share of off-peak freed overtime hours actually avoidable',
    value: 100,
    unit: '%',
    low: 35,
    high: 100,
    source: 'Consultant estimate',
    owner: 'Marcus Vance',
    status: 'Challenged',
    challengeValue: 50,
    challengeComment: 'Union shift minimums mean only 50% of off-peak overtime minutes convert to payroll savings.',
  },
  {
    id: 'A-006',
    category: 'L3 SMED',
    description: 'L3 crew size & loaded overtime hourly rate',
    value: 48,
    unit: '$/hr (8 crew)',
    low: 44,
    high: 52,
    source: 'Client interview',
    owner: 'Marcus Vance',
    status: 'Validated by Finance',
  },
  {
    id: 'A-007',
    category: 'MES & OEE',
    description: 'SparkMES annual avoided overtime & maintenance labor',
    value: 400000,
    unit: '$/yr',
    low: 260000,
    high: 520000,
    source: 'Industry benchmark',
    owner: 'David Kowalski',
    status: 'Validated by Finance',
  },
  {
    id: 'A-008',
    category: 'MES & OEE',
    description: 'Double-counting overlap discount with L1 Predictive Maint.',
    value: 50,
    unit: '%',
    low: 25,
    high: 75,
    source: 'Consultant estimate',
    owner: 'Marcus Vance',
    status: 'Validated by Finance',
  },
  {
    id: 'A-009',
    category: 'L1 Predictive Maint.',
    description: 'L1 seamer & filler unplanned downtime reduction',
    value: 30,
    unit: '%',
    low: 15,
    high: 40,
    source: 'Industry benchmark',
    owner: 'David Kowalski',
    status: 'Proposed',
  },
  {
    id: 'A-010',
    category: 'L1 Predictive Maint.',
    description: 'L1 predictive maintenance annual gross value at 30% cut',
    value: 450000,
    unit: '$/yr',
    low: 225000,
    high: 600000,
    source: 'Consultant estimate',
    owner: 'David Kowalski',
    status: 'Proposed',
  },
  {
    id: 'A-011',
    category: 'L1 Fill-Weight',
    description: 'L1 overfill giveaway annual reduction',
    value: 450000,
    unit: '$/yr',
    low: 310000,
    high: 560000,
    source: 'MES data',
    owner: 'Elena Rostova',
    status: 'Validated by Finance',
  },
  {
    id: 'A-012',
    category: 'L1 Fill-Weight',
    description: 'Target L1 mean overfill reduction (6.8 mL → 1.9 mL)',
    value: 65,
    unit: '%',
    low: 45,
    high: 80,
    source: 'MES data',
    owner: 'Elena Rostova',
    status: 'Validated by Finance',
  },
  {
    id: 'A-013',
    category: 'CIP Optimization',
    description: 'CIP cycle chemical, water, and thermal savings',
    value: 180000,
    unit: '$/yr',
    low: 110000,
    high: 240000,
    source: 'Industry benchmark',
    owner: 'Tom Alvarez',
    status: 'Proposed',
  },
  {
    id: 'A-014',
    category: 'Finance & Timing',
    description: 'Corporate discount rate (WACC)',
    value: 10,
    unit: '%',
    low: 8,
    high: 12,
    source: 'Client interview',
    owner: 'Marcus Vance',
    status: 'Validated by Finance',
  },
  {
    id: 'A-015',
    category: 'Finance & Timing',
    description: 'Program total one-time CapEx & implementation services',
    value: 1500000,
    unit: '$',
    low: 1350000,
    high: 1850000,
    source: 'Consultant estimate',
    owner: 'Marcus Vance',
    status: 'Validated by Finance',
  },
  {
    id: 'A-016',
    category: 'Finance & Timing',
    description: 'Annual recurring software, cloud, & managed services',
    value: 250000,
    unit: '$/yr',
    low: 210000,
    high: 310000,
    source: 'Consultant estimate',
    owner: 'Priya Nair',
    status: 'Validated by Finance',
  },
  {
    id: 'A-017',
    category: 'Finance & Timing',
    description: 'Year 1 benefit realization ramp factor',
    value: 25,
    unit: '%',
    low: 15,
    high: 35,
    source: 'Consultant estimate',
    owner: 'Marcus Vance',
    status: 'Validated by Finance',
  },
  {
    id: 'A-018',
    category: 'Finance & Timing',
    description: 'Year 2 benefit realization ramp factor',
    value: 75,
    unit: '%',
    low: 55,
    high: 90,
    source: 'Consultant estimate',
    owner: 'Marcus Vance',
    status: 'Validated by Finance',
  },
];

export function getSeededRealizationSeries(): RealizationMonthPoint[] {
  const rng = createRng(998877);
  const points: RealizationMonthPoint[] = [];
  const monthLabels = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12'];

  // Monthly committed vs actual stories from Section 13:
  // SMED: beats target ($1.27M/yr -> ~$106K/mo steady; actual ~114K/mo)
  // MES: on plan ($400K/yr -> ~$33K/mo)
  // Fill-Weight: lands on plan ($450K/yr -> ~$37.5K/mo)
  // Predictive Maint: ramps slowly months 1-6 (alert trust 55% adoption), catches up M7-12 (-$90K behind plan overall)
  // CIP: slightly underdelivers ($180K/yr -> $15K/mo vs $12.5K/mo actual)
  const useCases = [
    {
      id: 'UC-SMED',
      annualCommitted: 1272.88,
      kpiName: 'L3 Changeover Time',
      kpiBaseline: 75,
      kpiTarget: 40,
      kpiUnit: 'min',
    },
    {
      id: 'UC-MES',
      annualCommitted: 400,
      kpiName: 'L1–L3 Reason Capture',
      kpiBaseline: 28,
      kpiTarget: 90,
      kpiUnit: '%',
    },
    {
      id: 'UC-PM',
      annualCommitted: 450,
      kpiName: 'L1 Unplanned Downtime',
      kpiBaseline: 64,
      kpiTarget: 45,
      kpiUnit: 'hrs/mo',
    },
    {
      id: 'UC-FILL',
      annualCommitted: 450,
      kpiName: 'L1 Mean Overfill',
      kpiBaseline: 6.8,
      kpiTarget: 1.9,
      kpiUnit: 'mL',
    },
    {
      id: 'UC-CIP',
      annualCommitted: 180,
      kpiName: 'CIP Cycle Duration',
      kpiBaseline: 95,
      kpiTarget: 80,
      kpiUnit: 'min',
    },
  ];

  useCases.forEach((uc) => {
    for (let m = 1; m <= 12; m++) {
      // Smooth ramp across the 12 post-go-live months
      const ramp = Math.min(1, 0.35 + (m - 1) * 0.08);
      const committedK = Number(((uc.annualCommitted / 12) * ramp).toFixed(1));
      let actualK = committedK;
      let kpiActual = uc.kpiTarget;
      let adoptionPct = 92;
      let confidence: RealizationMonthPoint['confidence'] = 'Measured from data';

      if (uc.id === 'UC-SMED') {
        actualK = Number((committedK * (1.06 + (rng() - 0.5) * 0.04)).toFixed(1));
        kpiActual = Number((m <= 2 ? 46 : 37 + (rng() - 0.5) * 2).toFixed(1));
        adoptionPct = m <= 2 ? 89 : 96;
        confidence = 'Finance-confirmed';
      } else if (uc.id === 'UC-MES') {
        actualK = Number((committedK * (0.98 + (rng() - 0.5) * 0.05)).toFixed(1));
        kpiActual = Math.round(m <= 3 ? 78 + m * 3 : 91 + (rng() - 0.5) * 2);
        adoptionPct = kpiActual;
        confidence = 'Measured from data';
      } else if (uc.id === 'UC-PM') {
        // Behind plan by ~$90K total across first 12 months due to early alert trust (55% ack)
        const lagFactor = m <= 3 ? 0.32 : m <= 6 ? 0.58 : m <= 9 ? 0.85 : 0.96;
        actualK = Number((committedK * lagFactor).toFixed(1));
        kpiActual = Number((m <= 3 ? 61 : m <= 6 ? 55 : m <= 9 ? 49 : 46).toFixed(1));
        adoptionPct = m <= 3 ? 55 : m <= 6 ? 68 : m <= 9 ? 82 : 88;
        confidence = m <= 6 ? 'Estimated' : 'Measured from data';
      } else if (uc.id === 'UC-FILL') {
        actualK = Number((committedK * (1.0 + (rng() - 0.5) * 0.03)).toFixed(1));
        kpiActual = Number((2.0 + (rng() - 0.5) * 0.2).toFixed(1));
        adoptionPct = 94;
        confidence = 'Finance-confirmed';
      } else if (uc.id === 'UC-CIP') {
        actualK = Number((committedK * 0.84).toFixed(1));
        kpiActual = Number((84 + (rng() - 0.5) * 2).toFixed(1));
        adoptionPct = 81;
        confidence = 'Measured from data';
      }

      points.push({
        month: m,
        label: monthLabels[m - 1],
        useCaseId: uc.id,
        committedK,
        actualK,
        kpiName: uc.kpiName,
        kpiBaseline: uc.kpiBaseline,
        kpiTarget: uc.kpiTarget,
        kpiActual,
        kpiUnit: uc.kpiUnit,
        adoptionPct,
        confidence,
      });
    }
  });

  return points;
}

export function createInitialAppState(): AppState {
  return {
    setup: {
      clientName: 'Cascade Ridge Beverage Co.',
      plantName: 'Cascade Ridge Plant (Single-Site Scope)',
      engagementType: 'Value and Business Case Assessment',
      linesInScope: ['L1', 'L2', 'L3'],
      functionsInScope: ['Operations', 'Finance', 'Engineering', 'IT', 'OT/Automation', 'Quality'],
      functionsOutOfScope: ['Outbound logistics & fleet', 'Retail taproom POS', 'Corporate HQ finance ERP'],
      timelineWeeks: 8,
      successCriteria: [
        'Steering committee approves a funded Wave 1 business case by Week 8 with Finance sign-off.',
        'Every shortlisted use case passes IT/OT deployment readiness screening prior to pilot launch.',
        'At least 75% of projected Wave 1 value is validated against MES baseline and demand constraints.',
      ],
    },
    stakeholders: [
      {
        id: 'STK-01',
        name: 'Sarah Jenkins',
        title: 'Plant Manager',
        fn: 'Operations',
        decisionRole: 'Decides',
        stance: 'Champion',
        influence: 9.2,
        support: 9.0,
        caresAbout: 'Solving summer variety-pack stockouts on L3 without adding night shifts.',
        smeHoursPerWeek: 4,
      },
      {
        id: 'STK-02',
        name: 'Marcus Vance',
        title: 'Plant Controller',
        fn: 'Finance',
        decisionRole: 'Decides',
        stance: 'Skeptical',
        influence: 9.0,
        support: 3.1,
        caresAbout: 'Preventing phantom "saved-minute" ROI claims when lines lack customer demand.',
        smeHoursPerWeek: 3,
      },
      {
        id: 'STK-03',
        name: 'Priya Nair',
        title: 'Director of Enterprise IT',
        fn: 'IT',
        decisionRole: 'Decides',
        stance: 'Skeptical',
        influence: 8.3,
        support: 3.8,
        caresAbout: 'Zero unsegmented OT traffic on corporate LAN and strict change-control governance.',
        smeHoursPerWeek: 3,
      },
      {
        id: 'STK-04',
        name: 'David Kowalski',
        title: 'Maintenance & Reliability Manager',
        fn: 'Engineering',
        decisionRole: 'Influences',
        stance: 'Neutral',
        influence: 7.4,
        support: 5.5,
        caresAbout: 'Cutting 2 a.m. seamer callouts without burying technicians in false-positive alerts.',
        smeHoursPerWeek: 2,
      },
      {
        id: 'STK-05',
        name: 'Carlos Mendez',
        title: 'Senior Controls & OT Lead',
        fn: 'OT/Automation',
        decisionRole: 'Influences',
        stance: 'Supportive',
        influence: 7.6,
        support: 7.8,
        caresAbout: 'Replacing fragile 12-year-old SCADA links with standardized Ignition templates.',
        smeHoursPerWeek: 6,
      },
      {
        id: 'STK-06',
        name: 'Elena Rostova',
        title: 'Quality Assurance Manager',
        fn: 'Quality',
        decisionRole: 'Influences',
        stance: 'Supportive',
        influence: 6.8,
        support: 7.4,
        caresAbout: 'Stopping can overfill giveaway while keeping zero underfill regulatory risk.',
        smeHoursPerWeek: 2,
      },
      {
        id: 'STK-07',
        name: 'Robert Chen',
        title: 'VP of Supply Chain (Sponsor)',
        fn: 'Operations',
        decisionRole: 'Decides',
        stance: 'Champion',
        influence: 9.6,
        support: 8.4,
        caresAbout: 'Repeatable Wave 1 proof at Cascade Ridge before scaling to Plant 2.',
        smeHoursPerWeek: 1,
      },
      {
        id: 'STK-08',
        name: 'Hannah Brooks',
        title: 'Packaging Shift Lead (Day)',
        fn: 'Operations',
        decisionRole: 'Influences',
        stance: 'Supportive',
        influence: 4.5,
        support: 8.1,
        caresAbout: 'Retiring paper downtime clipboards and speeding up L3 changeover prep.',
        smeHoursPerWeek: 3,
      },
      {
        id: 'STK-09',
        name: 'Tom Alvarez',
        title: 'Utilities & EHS Supervisor',
        fn: 'Safety',
        decisionRole: 'Informed',
        stance: 'Neutral',
        influence: 4.8,
        support: 5.8,
        caresAbout: 'Ensuring CIP and ammonia systems keep full safety interlock isolation.',
        smeHoursPerWeek: 1,
      },
      {
        id: 'STK-10',
        name: 'Greg Holloway',
        title: 'Continuous Improvement Specialist',
        fn: 'Engineering',
        decisionRole: 'Influences',
        stance: 'Supportive',
        influence: 5.6,
        support: 8.6,
        caresAbout: 'Having real-time changeover and Pareto data to anchor weekly SMED kaizens.',
        smeHoursPerWeek: 5,
      },
    ],
    financials: INITIAL_FINANCIALS,
    l3ConstraintMode: 'capacity',
    doubleCountingEnabled: true,
    doubleCountingOverlapShare: 0.5,
    feasibilityThreshold: 2.5,
    weights: {
      financialValue: 40,
      feasibility: 25,
      timeToValue: 20,
      capitalEfficiency: 15,
    },
    financeMode: false,
    ideas: buildSeeded52Ideas(),
    shortlist: INITIAL_SHORTLIST,
    assumptions: INITIAL_ASSUMPTIONS,
    pilot: {
      id: 'PILOT-01',
      useCaseId: 'UC-PM',
      title: 'Predictive Maintenance Pilot — L1 Can Seamer & Filler',
      lineMachine: 'L1 Cans · L1 Can Seamer (Station 3 & Main Drive)',
      durationWeeks: 8,
      valueHypothesis:
        'If we monitor L1 seamer chuck vibration and motor current continuously, unplanned seamer/filler breakdowns drop by 30% ($450K/yr gross; A-009/A-010) by catching bearing wear 24+ hours before failure.',
      clientTeam: ['David Kowalski (Reliability Sponsor)', 'Carlos Mendez (OT Lead)', '2 Senior Maintenance Techs'],
      flexwareTeam: ['Senior Smart Mfg Advisor', 'Industrial Data Engineer', 'Automation/Controls Engineer'],
      endUsers: 'L1 Packaging Operators & Day/Night Maintenance Technicians (all shifts)',
      productionRelevance: {
        liveDataNotHistorical: true,
        normalShiftsAndOperators: true,
        realProductMix: true,
        realisticMachineToScreenPath: true,
      },
      successCriteria: [
        {
          id: 'SC-01',
          metric: 'Early failure lead time & detection rate',
          targetThreshold: 'Detects >= 3 of 4 seamer bearing/jam precursors >= 24 hrs ahead',
          linkedAssumptionId: 'A-009',
          actualResult: 'Pending Week 8',
          passed: null,
        },
        {
          id: 'SC-02',
          metric: 'False alarm rate per week',
          targetThreshold: '<= 2 false alarms per week across normal shifts',
          linkedAssumptionId: 'A-010',
          actualResult: 'Pending Week 8',
          passed: null,
        },
        {
          id: 'SC-03',
          metric: 'Technician alert acknowledgement SLA',
          targetThreshold: '>= 85% of alerts acknowledged within 1 shift',
          linkedAssumptionId: 'A-009',
          actualResult: 'Pending Week 8',
          passed: null,
        },
      ],
      checklist: [
        {
          id: 'CHK-01',
          category: 'Automation',
          requirement: 'Controllers and tags mapped: L1 Seamer PLC speed, state, torque, and order ID at 1 Hz',
          owner: 'Carlos Mendez (Client OT)',
          status: 'Complete',
          dueDate: 'Week 2',
          notes: 'ControlLogix L73 tag map verified.',
        },
        {
          id: 'CHK-02',
          category: 'Edge Hardware',
          requirement: 'Gateways and edge devices identified (tri-axial accelerometers + IO-Link edge gateway)',
          owner: 'Flexware Controls',
          status: 'Complete',
          dueDate: 'Week 2',
          notes: '4 sensors mounted on seamer turret & filler drive.',
        },
        {
          id: 'CHK-03',
          category: 'Data Pipeline',
          requirement: 'Data path drawn from sensor to Ignition UNS + Historian with order/SKU context',
          owner: 'Flexware Data Eng',
          status: 'In progress',
          dueDate: 'Week 3',
          notes: 'MQTT Sparkplug B topic namespace drafted.',
        },
        {
          id: 'CHK-04',
          category: 'OT Network',
          requirement: 'OT network segmentation, DMZ firewall rules, and bandwidth reviewed with IT',
          owner: 'Priya Nair (Client IT)',
          status: 'In progress',
          dueDate: 'Week 3',
          notes: 'Port 1883/8883 outbound-only DMZ rule pending IT CAB review.',
        },
        {
          id: 'CHK-05',
          category: 'Compute Topology',
          requirement: 'Compute placement decided: feature extraction at edge, anomaly model on plant VM',
          owner: 'Flexware Architecture',
          status: 'Complete',
          dueDate: 'Week 2',
          notes: 'FFT runs on edge gateway; thresholds in plant Ignition server.',
        },
        {
          id: 'CHK-06',
          category: 'Governance',
          requirement: 'Production change-control process agreed jointly by IT and OT',
          owner: 'Priya Nair & Carlos Mendez',
          status: 'Not started',
          dueDate: 'Week 4',
          notes: 'Scheduled for Thursday IT/OT alignment session.',
        },
        {
          id: 'CHK-07',
          category: 'Security',
          requirement: 'Cybersecurity vulnerability & read-only PLC access review complete',
          owner: 'Priya Nair (Client IT)',
          status: 'In progress',
          dueDate: 'Week 4',
          notes: 'Confirmed zero PLC write capability from analytics tier.',
        },
        {
          id: 'CHK-08',
          category: 'Compliance',
          requirement: 'Food-safety & GxP/validation boundary check (washdown IP69K & non-product-contact)',
          owner: 'Elena Rostova (QA)',
          status: 'Complete',
          dueDate: 'Week 2',
          notes: 'All sensors external to product zone; no HACCP impact.',
        },
        {
          id: 'CHK-09',
          category: 'Support',
          requirement: 'Post-pilot 2 a.m. support model & escalation tree signed off',
          owner: 'David Kowalski',
          status: 'Not started',
          dueDate: 'Week 6',
          notes: 'Drafting Shift 2/3 CMMS alert routing.',
        },
      ],
      gateDecision: 'Pending',
      gateNotes: '',
      measuredDowntimeReductionPct: 30,
    },
    readinessQuestions: [
      {
        id: 'RD-01',
        group: 'People',
        weightGroupPct: 50,
        dimension: 'Leadership sponsorship',
        question: 'Has a named executive committed budget and protected SME hours for Wave 1?',
        score: 4,
        requiredForPredictiveMaint: 4,
        requiredForMesWave1: 4,
      },
      {
        id: 'RD-02',
        group: 'People',
        weightGroupPct: 50,
        dimension: 'Leadership sponsorship',
        question: 'Do Plant Manager, Controller, and IT Director agree on program priorities?',
        score: 3,
        requiredForPredictiveMaint: 4,
        requiredForMesWave1: 4,
      },
      {
        id: 'RD-03',
        group: 'People',
        weightGroupPct: 50,
        dimension: 'Leadership sponsorship',
        question: 'Are visible Steering Committee decision gates scheduled every quarter?',
        score: 4,
        requiredForPredictiveMaint: 3,
        requiredForMesWave1: 3,
      },
      {
        id: 'RD-04',
        group: 'People',
        weightGroupPct: 50,
        dimension: 'Change capacity',
        question: 'Are key plant SMEs free from competing peak-project overload?',
        score: 2,
        requiredForPredictiveMaint: 3,
        requiredForMesWave1: 3,
      },
      {
        id: 'RD-05',
        group: 'People',
        weightGroupPct: 50,
        dimension: 'Change capacity',
        question: 'Has shift leadership carved out weekly time for training and standard-work updates?',
        score: 3,
        requiredForPredictiveMaint: 3,
        requiredForMesWave1: 3,
      },
      {
        id: 'RD-06',
        group: 'People',
        weightGroupPct: 50,
        dimension: 'Change capacity',
        question: 'Is a continuous improvement lead dedicated to sustaining gains post-go-live?',
        score: 4,
        requiredForPredictiveMaint: 3,
        requiredForMesWave1: 3,
      },
      {
        id: 'RD-07',
        group: 'People',
        weightGroupPct: 50,
        dimension: 'Frontline engagement & skills',
        question: 'Do operators already use digital HMI/tablet workflows comfortably on the line?',
        score: 2,
        requiredForPredictiveMaint: 3,
        requiredForMesWave1: 3,
      },
      {
        id: 'RD-08',
        group: 'People',
        weightGroupPct: 50,
        dimension: 'Frontline engagement & skills',
        question: 'Do maintenance planners and technicians trust automated alerts over gut feel?',
        score: 2,
        requiredForPredictiveMaint: 4,
        requiredForMesWave1: 2,
      },
      {
        id: 'RD-09',
        group: 'People',
        weightGroupPct: 50,
        dimension: 'Frontline engagement & skills',
        question: 'Are respected line leads nominated as peer champions on both shifts?',
        score: 3,
        requiredForPredictiveMaint: 3,
        requiredForMesWave1: 3,
      },
      {
        id: 'RD-10',
        group: 'Technology',
        weightGroupPct: 30,
        dimension: 'Data & OT maturity',
        question: 'Is machine downtime and output captured automatically rather than on paper?',
        score: 1,
        requiredForPredictiveMaint: 4,
        requiredForMesWave1: 2,
      },
      {
        id: 'RD-11',
        group: 'Technology',
        weightGroupPct: 30,
        dimension: 'Data & OT maturity',
        question: 'Are PLCs networked on modern Ethernet with accessible, documented tags?',
        score: 3,
        requiredForPredictiveMaint: 4,
        requiredForMesWave1: 3,
      },
      {
        id: 'RD-12',
        group: 'Technology',
        weightGroupPct: 30,
        dimension: 'Data & OT maturity',
        question: 'Does a time-series historian store contextualized line and order telemetry?',
        score: 1,
        requiredForPredictiveMaint: 4,
        requiredForMesWave1: 2,
      },
      {
        id: 'RD-13',
        group: 'Technology',
        weightGroupPct: 30,
        dimension: 'IT & OT collaboration',
        question: 'Do IT and Plant Engineering share an agreed OT segmentation and firewall policy?',
        score: 2,
        requiredForPredictiveMaint: 4,
        requiredForMesWave1: 3,
      },
      {
        id: 'RD-14',
        group: 'Technology',
        weightGroupPct: 30,
        dimension: 'IT & OT collaboration',
        question: 'Is there a joint IT/OT change-control workflow for production software updates?',
        score: 2,
        requiredForPredictiveMaint: 4,
        requiredForMesWave1: 3,
      },
      {
        id: 'RD-15',
        group: 'Technology',
        weightGroupPct: 30,
        dimension: 'IT & OT collaboration',
        question: 'Are backup, patching, and 24/7 support boundaries clearly assigned?',
        score: 3,
        requiredForPredictiveMaint: 3,
        requiredForMesWave1: 3,
      },
      {
        id: 'RD-16',
        group: 'Business Value',
        weightGroupPct: 20,
        dimension: 'Value clarity & finance alignment',
        question: 'Has Finance co-signed the capacity-vs-demand valuation rule and baseline P&L?',
        score: 4,
        requiredForPredictiveMaint: 4,
        requiredForMesWave1: 4,
      },
      {
        id: 'RD-17',
        group: 'Business Value',
        weightGroupPct: 20,
        dimension: 'Value clarity & finance alignment',
        question: 'Is every initiative linked to an explicit assumption ID and P&L owner?',
        score: 4,
        requiredForPredictiveMaint: 4,
        requiredForMesWave1: 4,
      },
      {
        id: 'RD-18',
        group: 'Business Value',
        weightGroupPct: 20,
        dimension: 'Value clarity & finance alignment',
        question: 'Are post-go-live KPI and adoption audits scheduled monthly for 12 months?',
        score: 3,
        requiredForPredictiveMaint: 3,
        requiredForMesWave1: 3,
      },
    ],
    saturationInitiatives: [
      {
        id: 'SAT-01',
        name: 'Corporate ERP Upgrade Rollout',
        startMonth: 4,
        endMonth: 9,
        impactedFunctions: ['Finance', 'IT', 'Planning'],
        intensity: 'High',
      },
      {
        id: 'SAT-02',
        name: 'L4 Secondary Packaging Line Install',
        startMonth: 10,
        endMonth: 12,
        impactedFunctions: ['Engineering', 'OT/Automation', 'Operations'],
        intensity: 'High',
      },
    ],
    decisionGates: [
      {
        id: 'GATE-1',
        month: 3,
        name: 'Gate 1: Data Foundation & L3 SMED Launch',
        criteria: 'Historian UNS live on L1–L3; IT/OT firewall policy signed; SMED SOPs active on both shifts.',
        owner: 'Sarah Jenkins & Priya Nair',
      },
      {
        id: 'GATE-2',
        month: 6,
        name: 'Gate 2: Wave 1 Value & L1 Pilot Approval',
        criteria: 'Wave 1 L3 OEE gain >= 4 pts sustained 8 weeks (Finance verified); L1 Seamer pilot passes >= 3/4 detections.',
        owner: 'Marcus Vance & Robert Chen',
      },
      {
        id: 'GATE-3',
        month: 9,
        name: 'Gate 3: Wave 2 Production Cutover',
        criteria: 'L1 Predictive Maint & CIP optimization live with >= 85% adoption; ERP upgrade stabilization cleared.',
        owner: 'David Kowalski & Carlos Mendez',
      },
      {
        id: 'GATE-4',
        month: 12,
        name: 'Gate 4: Multi-Site Scale Authorization',
        criteria: 'Annualized realized value >= 80% of Finance-validated Wave 1/2 business case; Plant 2 SOW approved.',
        owner: 'Robert Chen (VP Supply Chain)',
      },
    ],
    deploymentTeams: [
      { useCaseId: 'UC-HIST', useCaseName: 'Historian & UNS Layer', otNetworking: 'Shared', automationControls: 'Flexware', scada: 'Flexware', mes: 'Flexware', dataEngineering: 'Flexware', industrialAi: 'N/A' },
      { useCaseId: 'UC-SMED', useCaseName: 'L3 SMED & Digital Checklists', otNetworking: 'Client', automationControls: 'Client', scada: 'Flexware', mes: 'Flexware', dataEngineering: 'Client', industrialAi: 'N/A' },
      { useCaseId: 'UC-MES', useCaseName: 'SparkMES OEE & Downtime', otNetworking: 'Shared', automationControls: 'Shared', scada: 'Flexware', mes: 'Flexware', dataEngineering: 'Flexware', industrialAi: 'N/A' },
      { useCaseId: 'UC-FILL', useCaseName: 'L1 Fill-Weight Control', otNetworking: 'Client', automationControls: 'Flexware', scada: 'Flexware', mes: 'Shared', dataEngineering: 'Flexware', industrialAi: 'N/A' },
      { useCaseId: 'UC-PM', useCaseName: 'L1 Predictive Maintenance', otNetworking: 'Shared', automationControls: 'Flexware', scada: 'Shared', mes: 'Shared', dataEngineering: 'Flexware', industrialAi: 'Flexware' },
      { useCaseId: 'UC-CIP', useCaseName: 'CIP Cycle Optimization', otNetworking: 'Client', automationControls: 'Flexware', scada: 'Flexware', mes: 'Client', dataEngineering: 'Shared', industrialAi: 'N/A' },
    ],
    trainingCells: [
      // Roles: Line Operators, Shift Leads, Maintenance Techs, Planners, Quality Techs, Plant Leadership
      { role: 'Line Operators', useCaseId: 'UC-SMED', level: 'Hands-on', format: 'On the line', hours: 4, targetDate: 'Month 2' },
      { role: 'Line Operators', useCaseId: 'UC-MES', level: 'Hands-on', format: 'On the line', hours: 3, targetDate: 'Month 4' },
      { role: 'Line Operators', useCaseId: 'UC-FILL', level: 'Hands-on', format: 'On the line', hours: 2, targetDate: 'Month 4' },
      { role: 'Line Operators', useCaseId: 'UC-PM', level: 'Awareness', format: 'Video', hours: 0.5, targetDate: 'Month 8' },
      { role: 'Line Operators', useCaseId: 'UC-CIP', level: 'Hands-on', format: 'On the line', hours: 2, targetDate: 'Month 9' },
      { role: 'Line Operators', useCaseId: 'UC-HIST', level: 'None', format: '—', hours: 0, targetDate: '—' },

      { role: 'Shift Leads', useCaseId: 'UC-SMED', level: 'Power User', format: 'Classroom', hours: 6, targetDate: 'Month 2' },
      { role: 'Shift Leads', useCaseId: 'UC-MES', level: 'Power User', format: 'Classroom', hours: 6, targetDate: 'Month 4' },
      { role: 'Shift Leads', useCaseId: 'UC-FILL', level: 'Awareness', format: 'Video', hours: 1, targetDate: 'Month 4' },
      { role: 'Shift Leads', useCaseId: 'UC-PM', level: 'Awareness', format: 'Classroom', hours: 2, targetDate: 'Month 8' },
      { role: 'Shift Leads', useCaseId: 'UC-CIP', level: 'Awareness', format: 'Video', hours: 1, targetDate: 'Month 9' },
      { role: 'Shift Leads', useCaseId: 'UC-HIST', level: 'Awareness', format: 'Video', hours: 1, targetDate: 'Month 2' },

      { role: 'Maintenance Techs', useCaseId: 'UC-SMED', level: 'Hands-on', format: 'On the line', hours: 3, targetDate: 'Month 2' },
      { role: 'Maintenance Techs', useCaseId: 'UC-MES', level: 'Hands-on', format: 'Classroom', hours: 3, targetDate: 'Month 4' },
      { role: 'Maintenance Techs', useCaseId: 'UC-FILL', level: 'Hands-on', format: 'On the line', hours: 3, targetDate: 'Month 4' },
      { role: 'Maintenance Techs', useCaseId: 'UC-PM', level: 'Power User', format: 'Classroom', hours: 8, targetDate: 'Month 7' },
      { role: 'Maintenance Techs', useCaseId: 'UC-CIP', level: 'Hands-on', format: 'On the line', hours: 4, targetDate: 'Month 9' },
      { role: 'Maintenance Techs', useCaseId: 'UC-HIST', level: 'Power User', format: 'Classroom', hours: 4, targetDate: 'Month 2' },

      { role: 'Planners', useCaseId: 'UC-SMED', level: 'Hands-on', format: 'Classroom', hours: 2, targetDate: 'Month 2' },
      { role: 'Planners', useCaseId: 'UC-MES', level: 'Power User', format: 'Classroom', hours: 4, targetDate: 'Month 4' },
      { role: 'Planners', useCaseId: 'UC-FILL', level: 'None', format: '—', hours: 0, targetDate: '—' },
      { role: 'Planners', useCaseId: 'UC-PM', level: 'Hands-on', format: 'Classroom', hours: 4, targetDate: 'Month 8' },
      { role: 'Planners', useCaseId: 'UC-CIP', level: 'None', format: '—', hours: 0, targetDate: '—' },
      { role: 'Planners', useCaseId: 'UC-HIST', level: 'Awareness', format: 'Video', hours: 1, targetDate: 'Month 2' },

      { role: 'Quality Techs', useCaseId: 'UC-SMED', level: 'Awareness', format: 'Video', hours: 1, targetDate: 'Month 2' },
      { role: 'Quality Techs', useCaseId: 'UC-MES', level: 'Hands-on', format: 'Classroom', hours: 2, targetDate: 'Month 4' },
      { role: 'Quality Techs', useCaseId: 'UC-FILL', level: 'Power User', format: 'Classroom', hours: 5, targetDate: 'Month 4' },
      { role: 'Quality Techs', useCaseId: 'UC-PM', level: 'None', format: '—', hours: 0, targetDate: '—' },
      { role: 'Quality Techs', useCaseId: 'UC-CIP', level: 'Power User', format: 'Classroom', hours: 4, targetDate: 'Month 9' },
      { role: 'Quality Techs', useCaseId: 'UC-HIST', level: 'Awareness', format: 'Video', hours: 1, targetDate: 'Month 2' },

      { role: 'Plant Leadership', useCaseId: 'UC-SMED', level: 'Awareness', format: 'Classroom', hours: 1, targetDate: 'Month 2' },
      { role: 'Plant Leadership', useCaseId: 'UC-MES', level: 'Power User', format: 'Classroom', hours: 2, targetDate: 'Month 4' },
      { role: 'Plant Leadership', useCaseId: 'UC-FILL', level: 'Awareness', format: 'Video', hours: 0.5, targetDate: 'Month 4' },
      { role: 'Plant Leadership', useCaseId: 'UC-PM', level: 'Awareness', format: 'Classroom', hours: 1, targetDate: 'Month 8' },
      { role: 'Plant Leadership', useCaseId: 'UC-CIP', level: 'Awareness', format: 'Video', hours: 0.5, targetDate: 'Month 9' },
      { role: 'Plant Leadership', useCaseId: 'UC-HIST', level: 'Awareness', format: 'Classroom', hours: 1, targetDate: 'Month 2' },
    ],
    adoptionTargets: [
      { id: 'ADP-01', useCaseId: 'UC-MES', metricName: 'Downtime events with reason code entered within 10 minutes', targetPct: 90, actualEarlyPct: 78, actualCurrentPct: 91 },
      { id: 'ADP-02', useCaseId: 'UC-SMED', metricName: 'L3 changeovers executed using digital SMED checklist', targetPct: 95, actualEarlyPct: 89, actualCurrentPct: 96 },
      { id: 'ADP-03', useCaseId: 'UC-PM', metricName: 'Predictive maintenance alerts acknowledged within 1 shift', targetPct: 85, actualEarlyPct: 55, actualCurrentPct: 88 },
      { id: 'ADP-04', useCaseId: 'UC-FILL', metricName: 'Automated checkweigher trim loops active in production', targetPct: 92, actualEarlyPct: 91, actualCurrentPct: 94 },
      { id: 'ADP-05', useCaseId: 'UC-CIP', metricName: 'CIP washes completed in auto-endpoint mode without manual override', targetPct: 88, actualEarlyPct: 76, actualCurrentPct: 81 },
    ],
    varianceLog: [
      {
        id: 'VAR-01',
        useCaseId: 'UC-PM',
        useCaseName: 'Predictive maintenance on L1 seamer and filler',
        varianceK: -90,
        cause: 'Alert trust deficit: maintenance technicians dismissed early bearing alerts during Months 1–4 (55% acknowledgement vs. 85% target).',
        correctiveAction: 'Instituted weekly 20-minute alert calibration review with Maintenance Lead; trained two senior mechanics as Power Users.',
        owner: 'David Kowalski',
        dueDate: 'Post-Go-Live M6',
        status: 'Resolved',
      },
      {
        id: 'VAR-02',
        useCaseId: 'UC-CIP',
        useCaseName: 'CIP cycle optimization',
        varianceK: -22,
        cause: 'Conductivity probe fouling on dark-stout tanks triggered 19% manual time-mode overrides.',
        correctiveAction: 'Adjusted pre-rinse pulse duration and added probe fouling diagnostic flag in SparkSCADA.',
        owner: 'Tom Alvarez',
        dueDate: 'Post-Go-Live M10',
        status: 'In progress',
      },
      {
        id: 'VAR-03',
        useCaseId: 'UC-SMED',
        useCaseName: 'SMED program and digital changeover checklists on L3',
        varianceK: 76,
        cause: 'Quick-release toolless starwheel guides beat the 40-minute target (averaging 37 min), freeing extra peak cases.',
        correctiveAction: 'Documented new 37-minute standard work into Plant 2 SparkMES replication template.',
        owner: 'Sarah Jenkins',
        dueDate: 'Post-Go-Live M5',
        status: 'Resolved',
      },
    ],
    managedServicesMonthlyK: 9.5,
    screenStatuses: {
      'screen-0': 'Validated',
      'screen-1': 'Validated',
      'screen-2': 'In progress',
      'screen-3': 'In progress',
      'screen-4': 'In progress',
      'screen-5': 'Not started',
      'screen-6': 'In progress',
    },
    aiEnabled: true,
    narrativeDrafts: {},
  };
}

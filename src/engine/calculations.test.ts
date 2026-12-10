import assert from 'node:assert/strict';
import { createInitialAppState, getSeededTelemetry } from '../data/seededGenerator';
import {
  computeBannerMetrics,
  computeBusinessCase,
  computeDoubleCounting,
  computeFunnel,
  computeLineOEE,
  computeReadiness,
  computeSMEDWorkedExample,
  runMonteCarlo,
} from './calculations';

function runTests() {
  const state = createInitialAppState();
  const telemetry = getSeededTelemetry();

  // 1. Calibration check: L1 ~62%, L2 ~58%, L3 ~49%
  const l1 = computeLineOEE('L1');
  const l2 = computeLineOEE('L2');
  const l3 = computeLineOEE('L3');
  assert.ok(Math.abs(l1.oee - 0.62) < 0.015, `L1 OEE expected ~0.62, got ${l1.oee}`);
  assert.ok(Math.abs(l2.oee - 0.58) < 0.015, `L2 OEE expected ~0.58, got ${l2.oee}`);
  assert.ok(Math.abs(l3.oee - 0.49) < 0.015, `L3 OEE expected ~0.49, got ${l3.oee}`);
  assert.ok(telemetry.downtimeEvents.length > 50);

  // 2. Section 5 worked example: $1.27M defensible vs ~$5.7M naive, and $0.88M Finance-validated
  const smedCap = computeSMEDWorkedExample(state.assumptions, state.financials, 'capacity');
  assert.equal(smedCap.timeSavedMinPerDay, 140);
  assert.ok(Math.abs(smedCap.defensibleAnnualDollars - 1272880) < 500, `Expected ~$1.27M, got ${smedCap.defensibleAnnualDollars}`);
  assert.ok(Math.abs(smedCap.naiveAnnualDollars - 5687900) < 10000, `Expected ~$5.7M naive, got ${smedCap.naiveAnnualDollars}`);
  assert.ok(Math.abs(smedCap.financeValidatedDollars - 879440) < 500, `Expected ~$0.88M finance validated, got ${smedCap.financeValidatedDollars}`);

  // Switching L3 to demand-constrained must lower defensible value dramatically
  const smedDem = computeSMEDWorkedExample(state.assumptions, state.financials, 'demand');
  assert.ok(smedDem.defensibleAnnualDollars < 300000, `Expected <$0.30M in demand mode, got ${smedDem.defensibleAnnualDollars}`);

  // 3. Funnel check: 52 -> 31 -> 9 feasible
  const funnel = computeFunnel(state.ideas, state.feasibilityThreshold, state.shortlist.length);
  assert.equal(funnel.totalIdeas, 52);
  assert.equal(funnel.inScopeIdeas, 31);
  assert.equal(funnel.feasibleIdeas, 9);

  // 4. Double-counting reduction check
  const dc = computeDoubleCounting(state.shortlist, true, 0.5);
  assert.equal(dc.flaggedPairs.length, 1);
  assert.ok(Math.abs(dc.overlapReductionM - 0.20) < 0.01, `Expected $0.20M reduction, got ${dc.overlapReductionM}`);

  // 5. Business case NPV, IRR, Payback
  const bc = computeBusinessCase(state);
  assert.ok(bc.npvM > 4.5 && bc.npvM < 6.2, `Expected NPV around $5.0-5.6M, got ${bc.npvM}`);
  assert.ok(bc.irrPct > 60 && bc.irrPct < 140, `Expected strong IRR, got ${bc.irrPct}`);
  assert.ok(bc.paybackMonth >= 15 && bc.paybackMonth <= 24, `Expected payback ~month 19, got ${bc.paybackMonth}`);

  // 6. Monte Carlo reproducibility with fixed seed
  const mc1 = runMonteCarlo(state, 5000, 20261210);
  const mc2 = runMonteCarlo(state, 5000, 20261210);
  assert.equal(mc1.p10M, mc2.p10M);
  assert.equal(mc1.p50M, mc2.p50M);
  assert.equal(mc1.p90M, mc2.p90M);
  assert.ok(mc1.p10M < mc1.p50M && mc1.p50M < mc1.p90M);

  // 7. Readiness 50/30/20 weighting
  const rd = computeReadiness(state.readinessQuestions);
  const expectedOverall = rd.peopleScore * 0.5 + rd.technologyScore * 0.3 + rd.businessValueScore * 0.2;
  assert.ok(Math.abs(rd.overallScore - expectedOverall) < 1e-6);

  // 8. Honest shrinkage across Banner numbers
  const banner = computeBannerMetrics(state);
  assert.ok(banner.valueIdentifiedM > banner.feasibleValueM);
  assert.ok(banner.feasibleValueM > banner.financeValidatedValueM);
  assert.ok(banner.financeValidatedValueM > banner.valueRealizedToDateM);

  console.log('All Lever calculation engine tests passed:', {
    l1OEE: (l1.oee * 100).toFixed(1) + '%',
    l2OEE: (l2.oee * 100).toFixed(1) + '%',
    l3OEE: (l3.oee * 100).toFixed(1) + '%',
    smedDefensibleM: (smedCap.defensibleAnnualDollars / 1e6).toFixed(2),
    smedNaiveM: (smedCap.naiveAnnualDollars / 1e6).toFixed(2),
    smedFinanceM: (smedCap.financeValidatedDollars / 1e6).toFixed(2),
    npvM: bc.npvM.toFixed(2),
    paybackMonth: bc.paybackMonth,
    mcP50M: mc1.p50M.toFixed(2),
    banner: {
      identified: banner.valueIdentifiedM.toFixed(2),
      feasible: banner.feasibleValueM.toFixed(2),
      validated: banner.financeValidatedValueM.toFixed(2),
      realized: banner.valueRealizedToDateM.toFixed(2),
    },
  });
}

runTests();

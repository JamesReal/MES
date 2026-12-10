import React, { useMemo, useState } from 'react';
import type * as echarts from 'echarts';
import { ReactFlow, Background, Controls, Node, Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { AlertCircle, CheckCircle2, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import { useLever } from '../../context/LeverContext';
import {
  avgFeasibilityScore,
  computeDoubleCounting,
  computeFunnel,
  computePrioritizationScore,
  computeSMEDWorkedExample,
  computeTornado,
  getDynamicShortlist,
  runMonteCarlo,
} from '../../engine/calculations';
import { exportSheetToExcel } from '../../utils/exporters';
import { AboutScreenPanel } from '../shared/AboutScreenPanel';
import { DerivationTrigger } from '../shared/DerivationDrawer';
import { EChartBox } from '../shared/EChartBox';
import { GlossaryTip } from '../shared/GlossaryTip';
import { NarrativeAssistantBox } from '../shared/NarrativeAssistantBox';

type TabKey = 'feasibility' | 'valuetree' | 'prioritization' | 'businesscase' | 'finance';

export const Screen2BusinessCase: React.FC = () => {
  const {
    state,
    businessCase,
    screen2Tab: activeTab,
    setScreen2Tab: setActiveTab,
    setL3ConstraintMode,
    setFinanceMode,
    setDoubleCounting,
    setWeights,
    setFeasibilityThreshold,
    updateIdea,
    updateAssumption,
  } = useLever();

  const [selectedLeafId, setSelectedLeafId] = useState<string>('leaf-peak');
  const [challengingId, setChallengingId] = useState<string | null>(null);
  const [challengeDraftVal, setChallengeDraftVal] = useState<string>('');
  const [challengeDraftNote, setChallengeDraftNote] = useState<string>('');

  const smed = useMemo(
    () => computeSMEDWorkedExample(state.assumptions, state.financials, state.l3ConstraintMode),
    [state.assumptions, state.financials, state.l3ConstraintMode]
  );

  const shortlist = useMemo(() => getDynamicShortlist(state), [state]);
  const dc = useMemo(
    () => computeDoubleCounting(shortlist, state.doubleCountingEnabled, state.doubleCountingOverlapShare),
    [shortlist, state.doubleCountingEnabled, state.doubleCountingOverlapShare]
  );
  const funnel = useMemo(
    () => computeFunnel(state.ideas, state.feasibilityThreshold, shortlist.length),
    [state.ideas, state.feasibilityThreshold, shortlist.length]
  );
  const tornado = useMemo(() => computeTornado(state), [state]);
  const mc = useMemo(() => runMonteCarlo(state, 5000, 20261210), [state]);

  const inScopeIdeas = useMemo(() => state.ideas.filter((i) => i.inScope), [state.ideas]);

  // 2x2 Prioritization Matrix ECharts
  const matrixData = useMemo(() => {
    const feasibleInScope = inScopeIdeas.filter(
      (i) => avgFeasibilityScore(i) >= state.feasibilityThreshold
    );
    return shortlist.map((uc) => {
      const idea = feasibleInScope.find((i) => i.shortlistedId === uc.id);
      const feasAvg = idea ? avgFeasibilityScore(idea) : 3.6;
      const scored = computePrioritizationScore(uc, state.weights, feasAvg);

      // Robustness check across 3 distinct weighting presets
      const presets = [
        { financialValue: 60, feasibility: 15, timeToValue: 15, capitalEfficiency: 10 },
        { financialValue: 25, feasibility: 45, timeToValue: 20, capitalEfficiency: 10 },
        { financialValue: 25, feasibility: 20, timeToValue: 40, capitalEfficiency: 15 },
      ];
      const staysTop5 = presets.every((p) => {
        const ranked = [...shortlist]
          .map((item) => ({
            id: item.id,
            score: computePrioritizationScore(item, p, feasAvg).compositeScore,
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 5)
          .map((x) => x.id);
        return ranked.includes(uc.id);
      });

      return { uc, feasAvg, ...scored, staysTop5 };
    });
  }, [shortlist, inScopeIdeas, state.feasibilityThreshold, state.weights]);

  const matrixOption: echarts.EChartsOption = useMemo(() => {
    const colorMap: Record<string, string> = {
      'Volume & Overtime': '#15803D',
      'Reliability & Downtime': '#0F2744',
      'Yield & Giveaway': '#224B7D',
      Utilities: '#475569',
      'Data Foundation': '#B45309',
    };
    return {
      grid: { left: 55, right: 35, top: 38, bottom: 48 },
      tooltip: {
        trigger: 'item',
        formatter: (params: unknown) => {
          const d = (params as { data: { name: string; valM: number; costK: number; ease: number; robust: boolean } }).data;
          return `<div style="font-size:12px;"><strong>${d.name}</strong><br/>Annual Value: $${d.valM.toFixed(2)}M<br/>One-Time Cost: $${d.costK}K<br/>Ease Score: ${d.ease.toFixed(1)}/10${d.robust ? '<br/><b>Robust Top-5</b>' : ''}</div>`;
        },
      },
      xAxis: {
        name: 'Ease of Implementation (Feasibility + Speed + CapEx Efficiency)',
        nameLocation: 'middle',
        nameGap: 30,
        min: 2,
        max: 10,
        splitLine: { lineStyle: { color: '#F1F5F9' } },
      },
      yAxis: {
        name: 'Annual Value Score',
        min: 0,
        max: 10,
        splitLine: { lineStyle: { color: '#F1F5F9' } },
      },
      series: [
        {
          type: 'scatter',
          data: matrixData.map((m) => ({
            value: [m.easeScore, m.valueScore],
            name: m.uc.name,
            valM: m.uc.annualValueBaseM,
            costK: m.uc.oneTimeCostK,
            ease: m.easeScore,
            robust: m.staysTop5,
            symbolSize: Math.max(18, Math.min(54, m.uc.annualValueBaseM * 36 + 18)),
            itemStyle: { color: colorMap[m.uc.leverFamily] ?? '#0F2744', opacity: 0.88 },
          })),
          label: {
            show: true,
            position: 'top',
            fontSize: 10,
            color: '#1E293B',
            formatter: (p: unknown) => {
              const d = (p as { data: { name: string } }).data;
              return d.name.split(' ').slice(0, 3).join(' ');
            },
          },
          markLine: {
            silent: true,
            symbol: 'none',
            lineStyle: { type: 'dashed', color: '#CBD5E1' },
            data: [{ xAxis: 6 }, { yAxis: 5 }],
          },
          markArea: {
            silent: true,
            itemStyle: { color: 'transparent' },
            label: { color: '#94A3B8', fontSize: 10.5, fontWeight: 600 },
            data: [
              [{ name: 'STRATEGIC BETS', coord: [2.2, 9.6] }, { coord: [5.8, 5.4] }],
              [{ name: 'QUICK WINS', coord: [6.2, 9.6] }, { coord: [9.8, 5.4] }],
              [{ name: 'DEPRIORITIZE', coord: [2.2, 4.6] }, { coord: [5.8, 0.5] }],
              [{ name: 'FILL-INS', coord: [6.2, 4.6] }, { coord: [9.8, 0.5] }],
            ],
          },
        },
      ],
    };
  }, [matrixData]);

  // React Flow Value Tree
  const valueTreeNodes: Node[] = useMemo(() => {
    const activeBorder = (id: string) =>
      selectedLeafId === id ? '2px solid #15803D' : '1px solid #CBD5E1';
    const activeBg = (id: string) => (selectedLeafId === id ? '#F0FDF4' : '#FFFFFF');

    return [
      {
        id: 'ebitda',
        position: { x: 20, y: 150 },
        data: { label: `EBITDA\n$${state.financials.ebitdaM}M baseline` },
        style: { width: 155, fontSize: 12, fontWeight: 700, border: '1.5px solid #0F2744', background: '#0F2744', color: '#FFF', borderRadius: 8, padding: 10 },
      },
      {
        id: 'rev',
        position: { x: 230, y: 40 },
        data: { label: 'Revenue ($180M)\nPeak L3 Capacity & Stockouts' },
        style: { width: 195, fontSize: 11, border: '1px solid #CBD5E1', background: '#F8FAFC', borderRadius: 8, padding: 8 },
      },
      {
        id: 'mat',
        position: { x: 230, y: 150 },
        data: { label: 'Materials ($78M)\nScrap & Overfill Giveaway' },
        style: { width: 195, fontSize: 11, border: '1px solid #CBD5E1', background: '#F8FAFC', borderRadius: 8, padding: 8 },
      },
      {
        id: 'conv',
        position: { x: 230, y: 260 },
        data: { label: 'Conversion ($38M)\nLabor/OT, Maint. & Utilities' },
        style: { width: 195, fontSize: 11, border: '1px solid #CBD5E1', background: '#F8FAFC', borderRadius: 8, padding: 8 },
      },
      {
        id: 'leaf-peak',
        position: { x: 485, y: 20 },
        data: { label: `Peak L3 Volume & Stockouts\n$${(smed.peakValueDollars / 1e6).toFixed(2)}M/yr · UC-SMED` },
        style: { width: 225, fontSize: 11, border: activeBorder('leaf-peak'), background: activeBg('leaf-peak'), borderRadius: 8, padding: 8, cursor: 'pointer' },
      },
      {
        id: 'leaf-giveaway',
        position: { x: 485, y: 110 },
        data: { label: 'Can Overfill Giveaway\n$0.45M/yr · UC-FILL' },
        style: { width: 225, fontSize: 11, border: activeBorder('leaf-giveaway'), background: activeBg('leaf-giveaway'), borderRadius: 8, padding: 8, cursor: 'pointer' },
      },
      {
        id: 'leaf-downtime',
        position: { x: 485, y: 200 },
        data: { label: `Unplanned Downtime & OT\n$${((smed.offPeakSavingsDollars / 1e6) + 0.65).toFixed(2)}M/yr · SMED/MES/PM` },
        style: { width: 225, fontSize: 11, border: activeBorder('leaf-downtime'), background: activeBg('leaf-downtime'), borderRadius: 8, padding: 8, cursor: 'pointer' },
      },
      {
        id: 'leaf-cip',
        position: { x: 485, y: 290 },
        data: { label: 'Utilities & CIP Energy/Water\n$0.18M/yr · UC-CIP' },
        style: { width: 225, fontSize: 11, border: activeBorder('leaf-cip'), background: activeBg('leaf-cip'), borderRadius: 8, padding: 8, cursor: 'pointer' },
      },
      {
        id: 'leaf-capex',
        position: { x: 485, y: 375 },
        data: { label: 'Side Branch: CapEx Avoided\nDefers $1.8M L3 duplicate line' },
        style: { width: 225, fontSize: 11, border: activeBorder('leaf-capex'), background: activeBg('leaf-capex'), borderRadius: 8, padding: 8, cursor: 'pointer' },
      },
    ];
  }, [state.financials.ebitdaM, smed.peakValueDollars, smed.offPeakSavingsDollars, selectedLeafId]);

  const valueTreeEdges: Edge[] = [
    { id: 'vt1', source: 'ebitda', target: 'rev' },
    { id: 'vt2', source: 'ebitda', target: 'mat' },
    { id: 'vt3', source: 'ebitda', target: 'conv' },
    { id: 'vt4', source: 'rev', target: 'leaf-peak' },
    { id: 'vt5', source: 'mat', target: 'leaf-giveaway' },
    { id: 'vt6', source: 'conv', target: 'leaf-downtime' },
    { id: 'vt7', source: 'conv', target: 'leaf-cip' },
    { id: 'vt8', source: 'ebitda', target: 'leaf-capex', style: { strokeDasharray: '4 4' } },
  ];

  // React Flow Enabler Dependency Graph
  const depNodes: Node[] = useMemo(() => {
    const unlockedByHist = shortlist
      .filter((u) => u.dependencies.includes('UC-HIST'))
      .reduce((s, u) => s + u.annualValueBaseM, 0);

    return [
      {
        id: 'UC-HIST',
        position: { x: 20, y: 120 },
        data: {
          label: `ENABLER: Historian & UNS Layer\n$0 Direct · Unlocks $${unlockedByHist.toFixed(2)}M/yr · $400K CapEx`,
        },
        style: { width: 245, fontSize: 11, fontWeight: 600, border: '2px solid #B45309', background: '#FFFBEB', borderRadius: 8, padding: 10 },
      },
      {
        id: 'UC-MES',
        position: { x: 320, y: 20 },
        data: { label: `SparkMES OEE & Downtime\n$${(shortlist.find((u) => u.id === 'UC-MES')?.annualValueBaseM ?? 0).toFixed(2)}M/yr · Also Enabler` },
        style: { width: 215, fontSize: 11, border: '1px solid #0F2744', background: '#FFFFFF', borderRadius: 8, padding: 8 },
      },
      {
        id: 'UC-FILL',
        position: { x: 320, y: 120 },
        data: { label: `L1 Fill-Weight Control\n$${(shortlist.find((u) => u.id === 'UC-FILL')?.annualValueBaseM ?? 0).toFixed(2)}M/yr` },
        style: { width: 215, fontSize: 11, border: '1px solid #15803D', background: '#F0FDF4', borderRadius: 8, padding: 8 },
      },
      {
        id: 'UC-CIP',
        position: { x: 320, y: 210 },
        data: { label: `CIP Cycle Optimization\n$${(shortlist.find((u) => u.id === 'UC-CIP')?.annualValueBaseM ?? 0).toFixed(2)}M/yr` },
        style: { width: 215, fontSize: 11, border: '1px solid #CBD5E1', background: '#FFFFFF', borderRadius: 8, padding: 8 },
      },
      {
        id: 'UC-PM',
        position: { x: 590, y: 20 },
        data: { label: `L1 Predictive Maintenance\n$${(shortlist.find((u) => u.id === 'UC-PM')?.annualValueBaseM ?? 0).toFixed(2)}M/yr` },
        style: { width: 210, fontSize: 11, border: '1px solid #0F2744', background: '#FFFFFF', borderRadius: 8, padding: 8 },
      },
    ];
  }, [shortlist]);

  const depEdges: Edge[] = [
    { id: 'd1', source: 'UC-HIST', target: 'UC-MES', animated: true },
    { id: 'd2', source: 'UC-HIST', target: 'UC-FILL', animated: true },
    { id: 'd3', source: 'UC-HIST', target: 'UC-CIP', animated: true },
    { id: 'd4', source: 'UC-HIST', target: 'UC-PM' },
    { id: 'd5', source: 'UC-MES', target: 'UC-PM', animated: true },
  ];

  // Business Case Charts
  const cashCurveOption: echarts.EChartsOption = useMemo(() => ({
    grid: { left: 55, right: 20, top: 28, bottom: 32 },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: businessCase.yearlyCashFlows.map((y) => y.label) },
    yAxis: { type: 'value', name: '$ Millions', splitLine: { lineStyle: { color: '#F1F5F9' } } },
    series: [
      {
        name: 'Annual Net Cash Flow',
        type: 'bar',
        data: businessCase.yearlyCashFlows.map((y) => Number(y.netCashFlowM.toFixed(2))),
        itemStyle: {
          color: (p: unknown) => ((p as { value: number }).value >= 0 ? '#15803D' : '#DC2626'),
        },
      },
      {
        name: 'Cumulative Cash Flow',
        type: 'line',
        data: businessCase.yearlyCashFlows.map((y) => Number(y.cumulativeCashFlowM.toFixed(2))),
        lineStyle: { width: 2.5, color: '#0F2744' },
        itemStyle: { color: '#0F2744' },
        markLine: { silent: true, symbol: 'none', lineStyle: { color: '#64748B', type: 'dashed' }, data: [{ yAxis: 0 }] },
      },
    ],
  }), [businessCase.yearlyCashFlows]);

  const ebitdaBridgeOption: echarts.EChartsOption = useMemo(() => {
    const steps = businessCase.ebitdaBridge;
    const assist: number[] = [];
    const pos: (number | '-')[] = [];
    const neg: (number | '-')[] = [];

    steps.forEach((s, idx) => {
      if (idx === 0 || s.isEnd) {
        assist.push(0);
        pos.push(Number(s.runningTotalM.toFixed(2)));
        neg.push('-');
      } else if (s.deltaM >= 0) {
        assist.push(Number((s.runningTotalM - s.deltaM).toFixed(2)));
        pos.push(Number(s.deltaM.toFixed(2)));
        neg.push('-');
      } else {
        assist.push(Number(s.runningTotalM.toFixed(2)));
        pos.push('-');
        neg.push(Number(Math.abs(s.deltaM).toFixed(2)));
      }
    });

    return {
      grid: { left: 50, right: 20, top: 28, bottom: 52 },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: steps.map((s) => s.label), axisLabel: { interval: 0, rotate: 16, fontSize: 10 } },
      yAxis: { type: 'value', min: 20, name: 'EBITDA ($M)', splitLine: { lineStyle: { color: '#F1F5F9' } } },
      series: [
        { type: 'bar', stack: 'b', itemStyle: { color: 'transparent' }, data: assist },
        {
          name: 'Gain / Level',
          type: 'bar',
          stack: 'b',
          data: pos,
          itemStyle: { color: (p: unknown) => ((p as { dataIndex: number }).dataIndex === 0 || (p as { dataIndex: number }).dataIndex === steps.length - 1 ? '#0F2744' : '#15803D') },
          label: { show: true, position: 'top', fontSize: 10 },
        },
        { name: 'OpEx Drag', type: 'bar', stack: 'b', data: neg, itemStyle: { color: '#DC2626' } },
      ],
    };
  }, [businessCase.ebitdaBridge]);

  const tornadoOption: echarts.EChartsOption = useMemo(() => {
    const reversed = [...tornado].reverse();
    const base = reversed[0]?.npvAtBaseM ?? businessCase.npvM;
    return {
      grid: { left: 195, right: 35, top: 28, bottom: 32 },
      tooltip: {
        trigger: 'axis',
        formatter: (params: unknown) => {
          const arr = params as Array<{ name: string; value: number; seriesName: string }>;
          const row = reversed.find((r) => r.label.startsWith(arr[0]?.name.split(':')[0] ?? ''));
          if (!row) return '';
          return `<div style="font-size:12px;"><strong>${row.label}</strong><br/>Low (${row.lowValue}): NPV $${row.npvAtLowM.toFixed(2)}M<br/>Base (${row.baseValue}): NPV $${row.npvAtBaseM.toFixed(2)}M<br/>High (${row.highValue}): NPV $${row.npvAtHighM.toFixed(2)}M</div>`;
        },
      },
      xAxis: { type: 'value', name: 'NPV Delta vs Base ($M)', splitLine: { lineStyle: { color: '#F1F5F9' } } },
      yAxis: {
        type: 'category',
        data: reversed.map((r) => `${r.assumptionId}: ${r.label.slice(r.assumptionId.length + 2, r.assumptionId.length + 28)}`),
        axisLabel: { fontSize: 10 },
      },
      series: [
        {
          name: 'Downside',
          type: 'bar',
          stack: 't',
          data: reversed.map((r) => Number((Math.min(r.npvAtLowM, r.npvAtHighM) - base).toFixed(2))),
          itemStyle: { color: '#DC2626' },
        },
        {
          name: 'Upside',
          type: 'bar',
          stack: 't',
          data: reversed.map((r) => Number((Math.max(r.npvAtLowM, r.npvAtHighM) - base).toFixed(2))),
          itemStyle: { color: '#15803D' },
        },
      ],
    };
  }, [tornado, businessCase.npvM]);

  const mcOption: echarts.EChartsOption = useMemo(() => ({
    grid: { left: 50, right: 20, top: 28, bottom: 36 },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: mc.histogramBins.map((b) => b.binLabel), axisLabel: { fontSize: 9.5 } },
    yAxis: { type: 'value', name: 'Trials (of 5,000)', splitLine: { lineStyle: { color: '#F1F5F9' } } },
    series: [
      {
        name: 'Simulated NPV',
        type: 'bar',
        data: mc.histogramBins.map((b) => ({
          value: b.count,
          itemStyle: { color: b.maxM < 0 ? '#DC2626' : b.minM >= mc.p50M ? '#15803D' : '#0F2744' },
        })),
      },
    ],
  }), [mc]);

  const exportAssumptionsExcel = () => {
    exportSheetToExcel('Cascade_Ridge_Assumption_Register_and_Model.xlsx', [
      {
        name: 'Assumption Register',
        rows: state.assumptions.map((a) => ({
          ID: a.id,
          Category: a.category,
          Description: a.description,
          Modeled_Value: a.value,
          Unit: a.unit,
          Low_Bound: a.low,
          High_Bound: a.high,
          Source: a.source,
          Owner: a.owner,
          Finance_Status: a.status,
          Controller_Counter_Value: a.challengeValue ?? '',
          Controller_Comment: a.challengeComment ?? '',
        })),
      },
      {
        name: '5-Yr Cash Flow',
        rows: businessCase.yearlyCashFlows.map((y) => ({
          Period: y.label,
          Benefit_M: Number(y.benefitM.toFixed(3)),
          OneTime_Cost_M: Number(y.oneTimeCostM.toFixed(3)),
          Recurring_Cost_M: Number(y.recurringCostM.toFixed(3)),
          Net_Cash_Flow_M: Number(y.netCashFlowM.toFixed(3)),
          Cumulative_M: Number(y.cumulativeCashFlowM.toFixed(3)),
          Present_Value_M: Number(y.presentValueM.toFixed(3)),
        })),
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Screen 2 · Flexware Playbook Step 2: Feasibility, Value Tree & Business Case
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
            Screen {funnel.totalIdeas} ideas to {funnel.feasibleIdeas} feasible use cases, enforce demand realism, and validate NPV with Finance
          </h1>
        </div>
        <button
          type="button"
          onClick={exportAssumptionsExcel}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-navy-900 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-value-700" />
          Export Register & DCF (.xlsx)
        </button>
      </div>

      <AboutScreenPanel
        playbookStep="Step 2: Assess Technical & Operational Feasibility → Business Case"
        flexwareService="Engineering Assessments (Functional Spec, OT Network, Automation, Risk/Safety)"
        whatFor="Eliminates unbuildable ideas first, links survivors to Cascade Ridge’s P&L via a traceable value tree, and lets Finance challenge assumptions live."
        whatToDo="Toggle L3 between Capacity- and Demand-constrained to test the $1.27M vs. $5.7M valuation rule, adjust prioritization weights, and switch on Finance Mode."
        decisionSupported="Funded Wave 1 shortlist ($1.13M CapEx), follow-on Engineering Assessments for parked ideas, and Finance sign-off."
      />

      {/* Persistent Key Controls Strip: L3 Constraint Mode & Finance Mode */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 border border-slate-200 rounded-lg bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-navy-900">
              L3 Variety Pack Constraint Rule (Section 5 Key Moment)
            </div>
            <div className="text-[11px] text-slate-500">
              Defensible: <span className="font-data font-semibold text-value-700">${(smed.defensibleAnnualDollars / 1e6).toFixed(2)}M</span> vs. Naive: <span className="font-data font-semibold text-risk-600">${(smed.naiveAnnualDollars / 1e6).toFixed(2)}M</span>
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-md bg-white border border-slate-200 p-1">
            <button
              type="button"
              onClick={() => setL3ConstraintMode('capacity')}
              className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap ${
                state.l3ConstraintMode === 'capacity'
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              Peak Capacity-Constrained
            </button>
            <button
              type="button"
              onClick={() => setL3ConstraintMode('demand')}
              className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap ${
                state.l3ConstraintMode === 'demand'
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              Demand-Constrained All Year
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 lg:border-l lg:border-slate-200 lg:pl-4">
          <div>
            <div className="text-xs font-semibold text-navy-900">
              Finance Validation Mode (Plant Controller: Marcus Vance)
            </div>
            <div className="text-[11px] text-slate-500">
              Total Modeled: <span className="font-data font-semibold">${businessCase.modeledAnnualNetM.toFixed(2)}M/yr</span> · Finance-Validated: <span className="font-data font-semibold text-value-700">${businessCase.financeValidatedAnnualNetM.toFixed(2)}M/yr</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFinanceMode(!state.financeMode)}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              state.financeMode
                ? 'border-value-700 bg-value-700 text-white'
                : 'border-slate-300 bg-white text-navy-900 hover:bg-slate-50'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {state.financeMode ? 'Finance Mode: Active' : 'Switch to Finance Mode'}
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200">
        {(
          [
            ['feasibility', `A. Feasibility Funnel (${funnel.totalIdeas} → ${funnel.inScopeIdeas} → ${funnel.feasibleIdeas})`],
            ['valuetree', 'B. Value Tree & SMED Rule'],
            ['prioritization', 'C. Matrix, Enablers & Double-Counting'],
            ['businesscase', 'D. 5-Yr DCF, Tornado & Monte Carlo'],
            ['finance', `E. Assumption Register (${state.assumptions.filter((a) => a.status === 'Challenged').length} Challenged)`],
          ] as [TabKey, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`px-4 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === key
                ? 'border-navy-900 text-navy-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-navy-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* PART A: FEASIBILITY SCREEN */}
      {activeTab === 'feasibility' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500">Stage 1 · Portfolio</div>
              <div className="mt-1 font-data text-2xl font-bold text-slate-700">{funnel.totalIdeas} ideas</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500">Stage 2 · Unique In-Scope</div>
              <div className="mt-1 font-data text-2xl font-bold text-navy-900">{funnel.inScopeIdeas} ideas</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500">Stage 3 · Feasible (≥{state.feasibilityThreshold.toFixed(1)})</div>
              <div className="mt-1 font-data text-2xl font-bold text-value-700">{funnel.feasibleIdeas} ideas</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500">Threshold Control</div>
              <input
                type="range"
                min={1.8}
                max={4.0}
                step={0.1}
                value={state.feasibilityThreshold}
                onChange={(e) => setFeasibilityThreshold(Number(e.target.value))}
                className="mt-2 w-full accent-navy-900"
              />
              <div className="text-[11px] text-slate-500">Min avg score: {state.feasibilityThreshold.toFixed(1)} / 5.0</div>
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 flex flex-wrap justify-between gap-2">
              <div className="text-xs font-semibold text-navy-900">
                Engineering Feasibility Screen ({funnel.feasibleIdeas} Feasible · {funnel.parkedIdeas} Parked with Flexware Assessment Path)
              </div>
              <div className="text-xs text-slate-500">1 = Major Barrier · 5 = Ready Today · Click scores to override</div>
            </div>
            <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-white border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Idea</th>
                    <th className="px-2 py-2.5 font-semibold text-center">Func Spec</th>
                    <th className="px-2 py-2.5 font-semibold text-center">OT Net</th>
                    <th className="px-2 py-2.5 font-semibold text-center">Auto Layer</th>
                    <th className="px-2 py-2.5 font-semibold text-center">Risk/Safe</th>
                    <th className="px-2 py-2.5 font-semibold text-center">Data</th>
                    <th className="px-3 py-2.5 font-semibold text-right">Avg</th>
                    <th className="px-4 py-2.5 font-semibold">Status & Unlocking Flexware Assessment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {inScopeIdeas.map((idea) => {
                    const avg = avgFeasibilityScore(idea);
                    const passes = avg >= state.feasibilityThreshold;
                    const scoreDims: Array<[keyof typeof idea.feasibility, number]> = [
                      ['functionalRequirements', idea.feasibility.functionalRequirements],
                      ['otNetwork', idea.feasibility.otNetwork],
                      ['automationLayer', idea.feasibility.automationLayer],
                      ['riskAndSafety', idea.feasibility.riskAndSafety],
                      ['dataReadiness', idea.feasibility.dataReadiness],
                    ];
                    return (
                      <tr key={idea.id} className={!passes ? 'bg-risk-50/30' : 'hover:bg-slate-50/70'}>
                        <td className="px-4 py-2.5 max-w-xs">
                          <div className="font-medium text-slate-900">{idea.name}</div>
                          <div className="text-[11px] text-slate-500">{idea.category} · {idea.lineScope}</div>
                        </td>
                        {scoreDims.map(([field, val]) => (
                          <td key={field} className="px-2 py-2.5 text-center">
                            <select
                              value={val}
                              onChange={(e) =>
                                updateIdea(idea.id, {
                                  feasibility: {
                                    ...idea.feasibility,
                                    [field]: Number(e.target.value),
                                  },
                                })
                              }
                              className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-data text-xs"
                            >
                              {[1, 2, 3, 4, 5].map((n) => (
                                <option key={n} value={n}>{n}</option>
                              ))}
                            </select>
                          </td>
                        ))}
                        <td className={`px-3 py-2.5 text-right font-data font-semibold ${passes ? 'text-value-700' : 'text-risk-600'}`}>
                          {avg.toFixed(1)}
                        </td>
                        <td className="px-4 py-2.5">
                          {passes ? (
                            <span className="text-value-700 font-medium">
                              Feasible {idea.shortlistedId ? `· Shortlisted (${idea.shortlistedId})` : '· Wave 3 Candidate'}
                            </span>
                          ) : (
                            <div>
                              <div className="text-risk-600 font-medium">
                                Parked · Assessment: {idea.unlockingAssessment ?? 'OT Network'}
                              </div>
                              <div className="text-[11px] text-slate-500">{idea.blockingGap}</div>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PART B: VALUE TREE & CAPACITY VS DEMAND */}
      {activeTab === 'valuetree' && (
        <div className="space-y-6">
          {/* Capacity vs Demand Worked Example Comparison */}
          <div className="border border-slate-200 rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-navy-900">
                  Freed minutes are only worth revenue when customer demand exists: ${(smed.defensibleAnnualDollars / 1e6).toFixed(2)}M defensible vs. ${(smed.naiveAnnualDollars / 1e6).toFixed(2)}M naive
                </h2>
                <p className="text-xs text-slate-500">{smed.explanationSentence}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border border-slate-200 rounded-lg p-4 bg-white">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Naive Claim (All 281 Days @ $9)</span>
                  <DerivationTrigger derivation={smed.naiveDerivation} />
                </div>
                <div className="mt-1 font-data text-2xl font-bold text-risk-600">
                  ${(smed.naiveAnnualDollars / 1e6).toFixed(2)}M / yr
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Assumes all 2,250 extra cases/day sell year-round — rejected by Finance.
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg p-4 bg-white">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Defensible Modeled ({state.l3ConstraintMode === 'capacity' ? 'Peak + OT' : 'OT Only'})</span>
                  <DerivationTrigger derivation={smed.defensibleDerivation} />
                </div>
                <div className="mt-1 font-data text-2xl font-bold text-navy-900">
                  ${(smed.defensibleAnnualDollars / 1e6).toFixed(2)}M / yr
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Peak: ${(smed.peakValueDollars / 1e6).toFixed(2)}M ({Math.round(smed.peakRecognizedCases).toLocaleString()} cases) + Off-Peak OT: ${(smed.offPeakSavingsDollars / 1e6).toFixed(2)}M.
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg p-4 bg-value-50/40">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Finance-Validated SMED Value</span>
                  <DerivationTrigger derivation={smed.financeDerivation} />
                </div>
                <div className="mt-1 font-data text-2xl font-bold text-value-700">
                  ${(smed.financeValidatedDollars / 1e6).toFixed(2)}M / yr
                </div>
                <div className="mt-1 text-[11px] text-slate-600">
                  Reflects Controller challenges on A-004 (unmet demand) and A-005 (50% avoidable OT).
                </div>
              </div>
            </div>

            <NarrativeAssistantBox
              payload={{
                sectionKey: 'value-hypothesis-smed',
                sectionTitle: 'L3 SMED Value Hypothesis',
                facts: [
                  { label: 'Defensible SMED Value', value: `$${(smed.defensibleAnnualDollars / 1e6).toFixed(2)}M`, numericValues: [Number((smed.defensibleAnnualDollars / 1e6).toFixed(2))], assumptionId: 'A-004' },
                  { label: 'Naive Valuation Comparison', value: `$${(smed.naiveAnnualDollars / 1e6).toFixed(2)}M`, numericValues: [Number((smed.naiveAnnualDollars / 1e6).toFixed(2))] },
                  { label: 'Finance-Validated SMED Value', value: `$${(smed.financeValidatedDollars / 1e6).toFixed(2)}M`, numericValues: [Number((smed.financeValidatedDollars / 1e6).toFixed(2))], assumptionId: 'A-005' },
                  { label: 'Changeover Reduction', value: '75 to 40 minutes', numericValues: [75, 40], assumptionId: 'A-001' },
                  { label: 'Contribution Margin', value: '$9/case', numericValues: [9], assumptionId: 'A-003' },
                ],
              }}
            />
          </div>

          {/* Interactive Value Tree */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 border border-slate-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-navy-900 mb-1">
                Interactive <GlossaryTip term="Value tree">Value Tree</GlossaryTip>: $28M EBITDA broken into operational levers
              </h3>
              <p className="text-xs text-slate-500 mb-3">Click any right-hand leaf node to inspect its formal value hypothesis</p>
              <div className="h-[440px] rounded border border-slate-200 bg-slate-50/30">
                <ReactFlow
                  nodes={valueTreeNodes}
                  edges={valueTreeEdges}
                  fitView
                  onNodeClick={(_e, node) => {
                    if (node.id.startsWith('leaf-')) setSelectedLeafId(node.id);
                  }}
                >
                  <Background color="#E2E8F0" gap={20} />
                  <Controls showInteractive={false} />
                </ReactFlow>
              </div>
            </div>

            <div className="lg:col-span-4 border border-slate-200 rounded-lg p-5 space-y-4">
              <div className="text-xs font-semibold text-navy-900">Structured Value Hypotheses</div>
              <div className="space-y-3">
                {shortlist
                  .filter((u) => !u.isEnabler)
                  .map((uc) => (
                    <div key={uc.id} className="border border-slate-200 rounded-md p-3 text-xs space-y-1">
                      <div className="flex justify-between font-semibold text-navy-900">
                        <span>{uc.name}</span>
                        <span className="font-data text-value-700">${uc.annualValueBaseM.toFixed(2)}M</span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">
                        If we <span className="font-medium text-slate-800">{uc.hypothesisTemplate.action}</span>, then{' '}
                        {uc.hypothesisTemplate.metric} moves from {uc.hypothesisTemplate.baseline} to{' '}
                        {uc.hypothesisTemplate.target}, worth <span className="font-data font-medium">${uc.annualValueBaseM.toFixed(2)}M/yr</span>, because{' '}
                        {uc.hypothesisTemplate.mechanism}.{' '}
                        <span className="text-slate-400">Validated by {uc.hypothesisTemplate.validatedBy}.</span>
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PART C: PRIORITIZATION, ENABLERS & DOUBLE-COUNTING */}
      {activeTab === 'prioritization' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 border border-slate-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-navy-900">
                L3 SMED and Fill-Weight Control anchor the Quick Wins quadrant across every weighting
              </h3>
              <p className="text-xs text-slate-500 mb-2">Bubble area = annual value · Move weight sliders to test ranking stability</p>
              <EChartBox option={matrixOption} height={350} />
            </div>

            <div className="lg:col-span-4 border border-slate-200 rounded-lg p-5 space-y-4">
              <div className="text-xs font-semibold text-navy-900">Prioritization Weight Sliders</div>
              {(
                [
                  ['financialValue', 'Financial Value'],
                  ['feasibility', 'Technical Feasibility'],
                  ['timeToValue', 'Time to First Value'],
                  ['capitalEfficiency', 'Capital Efficiency'],
                ] as [keyof typeof state.weights, string][]
              ).map(([k, lbl]) => (
                <div key={k}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-700">{lbl}</span>
                    <span className="font-data font-semibold">{state.weights[k]}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={70}
                    value={state.weights[k]}
                    onChange={(e) => setWeights({ ...state.weights, [k]: Number(e.target.value) })}
                    className="w-full accent-navy-900"
                  />
                </div>
              ))}

              <div className="border-t border-slate-200 pt-3 space-y-1.5">
                <div className="text-xs font-semibold text-navy-900">Shortlist Rank & Robustness</div>
                {[...matrixData]
                  .sort((a, b) => b.compositeScore - a.compositeScore)
                  .map((m, idx) => (
                    <div key={m.uc.id} className="flex items-center justify-between text-xs">
                      <span className="truncate text-slate-700">
                        {idx + 1}. {m.uc.name}
                      </span>
                      <span className="font-data text-slate-900 shrink-0 ml-2">
                        {m.compositeScore.toFixed(1)} {m.staysTop5 ? '· Robust' : ''}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Enabler Dependency Graph & Double Counting */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 border border-slate-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-navy-900 mb-1">
                Enabler Dependency Graph: Historian & UNS ($0 direct) unlocks $1.48M/yr in downstream projects
              </h3>
              <div className="h-[300px] rounded border border-slate-200 bg-slate-50/40">
                <ReactFlow nodes={depNodes} edges={depEdges} fitView>
                  <Background color="#E2E8F0" gap={20} />
                  <Controls showInteractive={false} />
                </ReactFlow>
              </div>
            </div>

            <div className="lg:col-span-5 border border-slate-200 rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-navy-900">Double-Counting Guardrail</h3>
                <DerivationTrigger derivation={dc.derivation} />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span>Apply overlap discount on shared levers</span>
                <button
                  type="button"
                  onClick={() => setDoubleCounting(!state.doubleCountingEnabled)}
                  className={`px-2.5 py-1 rounded font-medium border ${
                    state.doubleCountingEnabled
                      ? 'bg-navy-900 text-white border-navy-900'
                      : 'bg-white text-slate-600 border-slate-300'
                  }`}
                >
                  {state.doubleCountingEnabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600">Share of secondary overlapping claim retained</span>
                  <span className="font-data font-semibold">{(state.doubleCountingOverlapShare * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={10}
                  value={state.doubleCountingOverlapShare * 100}
                  onChange={(e) => setDoubleCounting(state.doubleCountingEnabled, Number(e.target.value) / 100)}
                  className="w-full accent-navy-900"
                />
              </div>

              {dc.flaggedPairs.map((fp, i) => (
                <div key={i} className="rounded border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 leading-relaxed">
                  <div className="font-semibold text-navy-900 mb-1">
                    Overlap Detected ({fp.group}) · Adjustment: −${fp.reductionM.toFixed(2)}M/yr
                  </div>
                  <p>{fp.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PART D: BUSINESS CASE & RISK */}
      {activeTab === 'businesscase' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="flex justify-between text-xs text-slate-500">
                <span><GlossaryTip term="NPV">5-Year NPV</GlossaryTip></span>
                <DerivationTrigger derivation={businessCase.npvDerivation} />
              </div>
              <div className="mt-1 font-data text-2xl font-bold text-value-700">${businessCase.npvM.toFixed(2)}M</div>
              <div className="text-[11px] text-slate-500">Finance-Validated NPV: ${businessCase.financeValidatedNpvM.toFixed(2)}M</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="text-xs text-slate-500"><GlossaryTip term="IRR">Internal Rate of Return</GlossaryTip></div>
              <div className="mt-1 font-data text-2xl font-bold text-navy-900">{businessCase.irrPct.toFixed(1)}%</div>
              <div className="text-[11px] text-slate-500">Exceeds {(state.financials.discountRateWacc * 100).toFixed(0)}% WACC hurdle</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="flex justify-between text-xs text-slate-500">
                <span><GlossaryTip term="Payback period">Payback Month</GlossaryTip></span>
                <DerivationTrigger derivation={businessCase.paybackDerivation} />
              </div>
              <div className="mt-1 font-data text-2xl font-bold text-navy-900">Month {businessCase.paybackMonth}</div>
              <div className="text-[11px] text-slate-500">Cumulative cash crosses $0</div>
            </div>
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="flex justify-between text-xs text-slate-500">
                <span><GlossaryTip term="ROI">5-Year ROI</GlossaryTip></span>
                <DerivationTrigger derivation={businessCase.roiDerivation} />
              </div>
              <div className="mt-1 font-data text-2xl font-bold text-value-700">{businessCase.roiPct.toFixed(0)}%</div>
              <div className="text-[11px] text-slate-500">Net benefit over 5-yr CapEx + OpEx</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="border border-slate-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-navy-900 mb-1">
                Cumulative cash turns positive in Month {businessCase.paybackMonth} after $1.50M Year-0 CapEx
              </h3>
              <EChartBox option={cashCurveOption} height={270} />
            </div>
            <div className="border border-slate-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-navy-900 mb-1">
                Program lifts annual EBITDA from $28.0M to ${businessCase.ebitdaBridge[businessCase.ebitdaBridge.length - 1].runningTotalM.toFixed(1)}M by Year 3
              </h3>
              <EChartBox option={ebitdaBridgeOption} height={270} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="border border-slate-200 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-navy-900 mb-1">
                <GlossaryTip term="Tornado chart">Tornado Sensitivity</GlossaryTip>: L3 Unmet Demand (A-004) and L1 PM Value move NPV most
              </h3>
              <EChartBox option={tornadoOption} height={280} />
            </div>
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="flex items-start justify-between gap-2 mb-1">
                <div>
                  <h3 className="text-sm font-semibold text-navy-900">
                    <GlossaryTip term="Monte Carlo simulation">Monte Carlo</GlossaryTip> (5,000 runs): P50 NPV ${mc.p50M.toFixed(2)}M · {mc.probBelowZeroPct.toFixed(1)}% chance below zero
                  </h3>
                  <p className="text-xs text-slate-500">
                    <GlossaryTip term="P10 / P50 / P90">P10 ${mc.p10M.toFixed(2)}M · P50 ${mc.p50M.toFixed(2)}M · P90 ${mc.p90M.toFixed(2)}M</GlossaryTip> · Seed {mc.seed}
                  </p>
                </div>
                <DerivationTrigger derivation={mc.derivation} />
              </div>
              <EChartBox option={mcOption} height={255} />
            </div>
          </div>
        </div>
      )}

      {/* PART E: FINANCE VALIDATION & ASSUMPTION REGISTER */}
      {activeTab === 'finance' && (
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-navy-900">
                Assumption Register & Finance Validation Partner Mode
              </h2>
              <p className="text-xs text-slate-500">
                Challenging an assumption in Finance mode lowers Finance-Validated (${businessCase.financeValidatedAnnualNetM.toFixed(2)}M/yr) without altering Total Modeled (${businessCase.modeledAnnualNetM.toFixed(2)}M/yr).
              </p>
            </div>
            {!state.financeMode && (
              <button
                type="button"
                onClick={() => setFinanceMode(true)}
                className="rounded-md bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
              >
                Enable Controller Actions
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-white text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">ID & Assumption</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Modeled</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Range (Low–High)</th>
                  <th className="px-3 py-2.5 font-semibold">Source · Owner</th>
                  <th className="px-3 py-2.5 font-semibold">Finance Status & Counter-Value</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.assumptions.map((a) => (
                  <tr key={a.id} className={a.status === 'Challenged' ? 'bg-caution-50/50' : 'hover:bg-slate-50/70'}>
                    <td className="px-4 py-2.5 max-w-xs">
                      <div className="font-medium text-slate-900">
                        <span className="font-data text-navy-700 mr-1.5">{a.id}</span>
                        {a.description}
                      </div>
                      <div className="text-[11px] text-slate-400">{a.category}</div>
                    </td>
                    <td className="px-3 py-2.5 text-right font-data font-semibold text-slate-900 whitespace-nowrap">
                      {a.value.toLocaleString()} {a.unit}
                    </td>
                    <td className="px-3 py-2.5 text-right font-data text-slate-500 whitespace-nowrap">
                      {a.low.toLocaleString()} – {a.high.toLocaleString()}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 whitespace-nowrap">
                      <div>{a.source}</div>
                      <div className="text-[11px] text-slate-400">{a.owner}</div>
                    </td>
                    <td className="px-3 py-2.5 max-w-xs">
                      <div className="flex items-center gap-1.5 font-medium">
                        {a.status === 'Validated by Finance' && (
                          <span className="inline-flex items-center gap-1 text-value-700">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Validated by Finance
                          </span>
                        )}
                        {a.status === 'Challenged' && (
                          <span className="inline-flex items-center gap-1 text-caution-700">
                            <AlertCircle className="h-3.5 w-3.5" /> Challenged → {a.challengeValue?.toLocaleString()} {a.unit}
                          </span>
                        )}
                        {a.status === 'Proposed' && (
                          <span className="text-slate-500">Proposed (awaiting Finance review)</span>
                        )}
                      </div>
                      {a.challengeComment && (
                        <div className="mt-0.5 text-[11px] text-slate-600">{a.challengeComment}</div>
                      )}
                      {challengingId === a.id && (
                        <div className="mt-2 flex flex-col gap-1.5 rounded border border-slate-300 bg-white p-2">
                          <input
                            type="number"
                            value={challengeDraftVal}
                            onChange={(e) => setChallengeDraftVal(e.target.value)}
                            placeholder="Controller counter-value"
                            className="rounded border border-slate-300 px-2 py-1 font-data text-xs"
                          />
                          <input
                            type="text"
                            value={challengeDraftNote}
                            onChange={(e) => setChallengeDraftNote(e.target.value)}
                            placeholder="Controller rationale"
                            className="rounded border border-slate-300 px-2 py-1 text-xs"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                updateAssumption(a.id, {
                                  status: 'Challenged',
                                  challengeValue: Number(challengeDraftVal) || a.value,
                                  challengeComment: challengeDraftNote || 'Challenged by Plant Controller',
                                });
                                setChallengingId(null);
                              }}
                              className="rounded bg-caution-700 px-2.5 py-1 text-[11px] font-medium text-white"
                            >
                              Save Challenge
                            </button>
                            <button
                              type="button"
                              onClick={() => setChallengingId(null)}
                              className="text-[11px] text-slate-500"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap space-x-2">
                      {state.financeMode ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              updateAssumption(a.id, {
                                status: 'Validated by Finance',
                                challengeValue: undefined,
                                challengeComment: undefined,
                              })
                            }
                            className="text-xs font-medium text-value-700 hover:underline"
                          >
                            Validate
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setChallengingId(a.id);
                              setChallengeDraftVal(String(a.challengeValue ?? Math.round(a.value * 0.75)));
                              setChallengeDraftNote(a.challengeComment ?? '');
                            }}
                            className="text-xs font-medium text-caution-700 hover:underline"
                          >
                            Challenge
                          </button>
                        </>
                      ) : (
                        <span className="text-[11px] text-slate-400">Read-only</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

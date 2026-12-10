import React, { useMemo, useState } from 'react';
import type * as echarts from 'echarts';
import { ReactFlow, Background, Controls, Node, Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Plus, Search } from 'lucide-react';
import { useLever } from '../../context/LeverContext';
import { getSeededTelemetry, LINE_BASELINE_CONFIG } from '../../data/seededGenerator';
import { computeLineOEE, computeOEEWaterfall } from '../../engine/calculations';
import { LineId, OpportunityCategory, WaterfallUnit } from '../../types/lever';
import { AboutScreenPanel } from '../shared/AboutScreenPanel';
import { DerivationTrigger } from '../shared/DerivationDrawer';
import { EChartBox } from '../shared/EChartBox';
import { GlossaryTip } from '../shared/GlossaryTip';

const CATEGORIES: OpportunityCategory[] = [
  'Downtime and reliability',
  'Changeover',
  'Quality',
  'Material yield',
  'Energy and utilities',
  'Planning and scheduling',
  'Workforce',
  'Data foundation and AI',
];

const Sparkline: React.FC<{ data: number[]; color?: string }> = ({ data, color = '#0F2744' }) => {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = Math.max(0.1, max - min);
  const pts = data
    .map((v, i) => {
      const x = (i / Math.max(1, data.length - 1)) * 76;
      const y = 20 - ((v - min) / span) * 16;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg width="76" height="22" className="overflow-visible shrink-0" aria-hidden="true">
      <polyline fill="none" stroke={color} strokeWidth="1.6" points={pts} />
    </svg>
  );
};

export const Screen1Portfolio: React.FC = () => {
  const { state, addIdea, updateIdea, banner } = useLever();
  const [selectedLine, setSelectedLine] = useState<LineId>('L3');
  const [waterfallUnit, setWaterfallUnit] = useState<WaterfallUnit>('dollars');
  const [paretoShift, setParetoShift] = useState<'All' | 'Shift 1' | 'Shift 2'>('All');
  const [noteQuery, setNoteQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | OpportunityCategory>('All');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'inScope' | 'excluded'>('all');
  const [ideaSearch, setIdeaSearch] = useState('');
  const [archMode, setArchMode] = useState<'asis' | 'target'>('asis');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newIdea, setNewIdea] = useState({
    name: '',
    category: 'Downtime and reliability' as OpportunityCategory,
    lineScope: 'L1 Cans',
    valueLever: 'Unplanned downtime',
    hypothesis: '',
    roughLowM: 0.12,
    roughHighM: 0.25,
  });

  const telemetry = useMemo(() => getSeededTelemetry(), []);
  const lineOee = useMemo(() => computeLineOEE(selectedLine), [selectedLine]);
  const spark = telemetry.sparklines13Wk[selectedLine];

  const waterfallSteps = useMemo(
    () => computeOEEWaterfall(selectedLine, state.l3ConstraintMode, state.financials),
    [selectedLine, state.l3ConstraintMode, state.financials]
  );

  // Waterfall ECharts option
  const waterfallOption: echarts.EChartsOption = useMemo(() => {
    const getVal = (s: (typeof waterfallSteps)[0]) => {
      if (waterfallUnit === 'hours') return s.hours;
      if (waterfallUnit === 'cases') return Math.round(s.cases / 1000); // K cases
      return Number((s.dollars / 1e6).toFixed(2)); // $M
    };

    const labels = waterfallSteps.map((s) => s.label);
    const startVal = getVal(waterfallSteps[0]);
    let running = startVal;
    const assist: number[] = [];
    const positives: (number | '-')[] = [];
    const negatives: (number | '-')[] = [];

    waterfallSteps.forEach((step, idx) => {
      const v = getVal(step);
      if (idx === 0) {
        assist.push(0);
        positives.push(v);
        negatives.push('-');
      } else if (step.isFinal) {
        assist.push(0);
        positives.push(waterfallUnit === 'dollars' ? 0 : Math.max(0, v));
        negatives.push('-');
      } else {
        const absLoss = Math.abs(v);
        running = Math.max(0, running - absLoss);
        assist.push(Number(running.toFixed(2)));
        positives.push('-');
        negatives.push(Number(absLoss.toFixed(2)));
      }
    });

    const unitLabel =
      waterfallUnit === 'hours' ? 'Hours / yr' : waterfallUnit === 'cases' ? 'Cases (000s)' : 'Loss Value ($M / yr)';

    return {
      grid: { left: 60, right: 24, top: 28, bottom: 52 },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: unknown) => {
          const arr = params as Array<{ name: string; seriesName: string; value: number | string }>;
          const item = arr.find((a) => a.seriesName !== 'Assist' && a.value !== '-');
          if (!item) return '';
          const step = waterfallSteps.find((w) => w.label === item.name);
          if (!step) return item.name;
          return `<div style="font-size:12px;">
            <strong>${step.label}</strong><br/>
            Hours: ${Math.abs(step.hours).toLocaleString()} hrs<br/>
            Cases: ${Math.abs(step.cases).toLocaleString()} cases<br/>
            Dollar Impact: $${(Math.abs(step.dollars) / 1e6).toFixed(2)}M/yr
          </div>`;
        },
      },
      xAxis: {
        type: 'category',
        data: labels,
        axisLabel: { interval: 0, rotate: 18, fontSize: 10, color: '#475569' },
      },
      yAxis: {
        type: 'value',
        name: unitLabel,
        nameTextStyle: { fontSize: 10, color: '#64748B' },
        splitLine: { lineStyle: { color: '#F1F5F9' } },
      },
      series: [
        {
          name: 'Assist',
          type: 'bar',
          stack: 'total',
          itemStyle: { borderColor: 'transparent', color: 'transparent' },
          emphasis: { itemStyle: { borderColor: 'transparent', color: 'transparent' } },
          data: assist,
        },
        {
          name: 'Capacity / Output',
          type: 'bar',
          stack: 'total',
          itemStyle: { color: '#0F2744', borderRadius: [3, 3, 0, 0] },
          data: positives,
          label: { show: true, position: 'top', fontSize: 10, color: '#0F2744' },
        },
        {
          name: 'OEE Loss',
          type: 'bar',
          stack: 'total',
          itemStyle: { color: '#DC2626', borderRadius: [3, 3, 0, 0] },
          data: negatives,
          label: {
            show: true,
            position: 'top',
            fontSize: 10,
            color: '#DC2626',
            formatter: (p: unknown) => {
              const v = (p as { value: number }).value;
              return waterfallUnit === 'dollars' ? `-$${Number(v).toFixed(2)}M` : `-${v}`;
            },
          },
        },
      ],
    };
  }, [waterfallSteps, waterfallUnit]);

  // Downtime Pareto
  const filteredDowntime = useMemo(() => {
    return telemetry.downtimeEvents.filter((d) => {
      if (d.period !== 'baseline' || d.line !== selectedLine) return false;
      if (paretoShift !== 'All' && d.shift !== paretoShift) return false;
      if (
        noteQuery.trim() &&
        !`${d.reasonCode} ${d.operatorNote} ${d.workUnit}`
          .toLowerCase()
          .includes(noteQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [telemetry.downtimeEvents, selectedLine, paretoShift, noteQuery]);

  const paretoOption: echarts.EChartsOption = useMemo(() => {
    const byReason = new Map<string, number>();
    filteredDowntime.forEach((d) => {
      byReason.set(d.reasonCode, (byReason.get(d.reasonCode) ?? 0) + d.durationMin / 60);
    });
    const sorted = Array.from(byReason.entries()).sort((a, b) => b[1] - a[1]);
    const totalHrs = Math.max(1, sorted.reduce((s, [, h]) => s + h, 0));
    let cum = 0;
    const cumPcts = sorted.map(([, h]) => {
      cum += h;
      return Number(((cum / totalHrs) * 100).toFixed(1));
    });

    return {
      grid: { left: 52, right: 50, top: 28, bottom: 45 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: sorted.map(([r]) => r),
        axisLabel: { fontSize: 10, color: '#475569', interval: 0, rotate: 12 },
      },
      yAxis: [
        { type: 'value', name: 'Stop Hrs', splitLine: { lineStyle: { color: '#F1F5F9' } } },
        { type: 'value', name: 'Cum %', min: 0, max: 100, splitLine: { show: false } },
      ],
      series: [
        {
          name: 'Stop Hours',
          type: 'bar',
          data: sorted.map(([, h]) => Math.round(h)),
          itemStyle: { color: '#0F2744', borderRadius: [3, 3, 0, 0] },
        },
        {
          name: 'Cumulative %',
          type: 'line',
          yAxisIndex: 1,
          data: cumPcts,
          itemStyle: { color: '#15803D' },
          lineStyle: { width: 2, color: '#15803D' },
        },
      ],
    };
  }, [filteredDowntime]);

  // L3 Changeover Internal vs External Breakdown
  const l3ChangeoverOption: echarts.EChartsOption = useMemo(() => {
    const baseCo = telemetry.changeovers.filter((c) => c.period === 'baseline' && c.line === 'L3');
    const byPair = new Map<string, { int: number; ext: number; count: number }>();
    baseCo.forEach((c) => {
      const key = `${c.fromFamily.replace(' Variety', '')} → ${c.toFamily.replace(' Variety', '')}`;
      const cur = byPair.get(key) ?? { int: 0, ext: 0, count: 0 };
      cur.int += c.internalMin;
      cur.ext += c.externalMin;
      cur.count += 1;
      byPair.set(key, cur);
    });
    const rows = Array.from(byPair.entries()).map(([pair, v]) => ({
      pair,
      internal: Math.round(v.int / v.count),
      external: Math.round(v.ext / v.count),
    }));

    return {
      grid: { left: 50, right: 20, top: 32, bottom: 52 },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { top: 0, textStyle: { fontSize: 11 } },
      xAxis: {
        type: 'category',
        data: rows.map((r) => r.pair),
        axisLabel: { fontSize: 9.5, interval: 0, rotate: 12 },
      },
      yAxis: { type: 'value', name: 'Min / Switch', splitLine: { lineStyle: { color: '#F1F5F9' } } },
      series: [
        {
          name: 'Internal (Line Stopped)',
          type: 'bar',
          stack: 'co',
          data: rows.map((r) => r.internal),
          itemStyle: { color: '#0F2744' },
        },
        {
          name: 'Externalizable (Staging/Tools)',
          type: 'bar',
          stack: 'co',
          data: rows.map((r) => r.external),
          itemStyle: { color: '#15803D' },
        },
      ],
    };
  }, [telemetry.changeovers]);

  // Filtered 52 Ideas
  const filteredIdeas = useMemo(() => {
    return state.ideas.filter((i) => {
      if (catFilter !== 'All' && i.category !== catFilter) return false;
      if (scopeFilter === 'inScope' && !i.inScope) return false;
      if (scopeFilter === 'excluded' && i.inScope) return false;
      if (
        ideaSearch.trim() &&
        !`${i.id} ${i.name} ${i.hypothesis} ${i.valueLever}`
          .toLowerCase()
          .includes(ideaSearch.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [state.ideas, catFilter, scopeFilter, ideaSearch]);

  // React Flow ISA-95 As-Is vs Target Architecture
  const archNodes: Node[] = useMemo(() => {
    const isTarget = archMode === 'target';
    const boxStyle = (status: 'ok' | 'gap' | 'new') => ({
      width: 240,
      padding: '10px 12px',
      borderRadius: '8px',
      fontSize: '12px',
      border:
        status === 'gap'
          ? '1.5px solid #DC2626'
          : status === 'new'
          ? '1.5px solid #15803D'
          : '1px solid #CBD5E1',
      background:
        status === 'gap' ? '#FEF2F2' : status === 'new' ? '#F0FDF4' : '#FFFFFF',
      color: '#0F172A',
    });

    return [
      {
        id: 'l4',
        position: { x: 220, y: 10 },
        data: {
          label: isTarget
            ? 'Level 4 · ERP & BI Dashboards (Synced ISA-95 B2MML)'
            : 'Level 4 · Business ERP (Disconnected from Floor)',
        },
        style: boxStyle(isTarget ? 'new' : 'ok'),
      },
      {
        id: 'uns',
        position: { x: 220, y: 105 },
        data: {
          label: isTarget
            ? 'Data Layer · Unified Namespace & Contextualized Historian (Ignition)'
            : 'Data Layer · MISSING (No Historian, No Contextualized Tags)',
        },
        style: boxStyle(isTarget ? 'new' : 'gap'),
      },
      {
        id: 'l3',
        position: { x: 60, y: 205 },
        data: {
          label: isTarget
            ? 'Level 3 · SparkMES (OEE, Downtime, Quality, Traceability)'
            : 'Level 3 · MISSING (Paper Sheets Typed Weekly to Excel)',
        },
        style: boxStyle(isTarget ? 'new' : 'gap'),
      },
      {
        id: 'otsec',
        position: { x: 380, y: 205 },
        data: {
          label: isTarget
            ? 'Cross-Cutting · Segmented OT VLAN, DMZ & Change Control'
            : 'Cross-Cutting · RISK (Flat Shared IT/OT Network)',
        },
        style: boxStyle(isTarget ? 'new' : 'gap'),
      },
      {
        id: 'l2',
        position: { x: 220, y: 305 },
        data: {
          label: isTarget
            ? 'Level 0–2 · Sensors, PLCs & SparkSCADA on L1, L2, L3'
            : 'Level 0–2 · PLCs All Lines · 12-Yr SCADA on L1/L2 Only (No L3)',
        },
        style: boxStyle(isTarget ? 'ok' : 'gap'),
      },
    ];
  }, [archMode]);

  const archEdges: Edge[] = [
    { id: 'e1', source: 'l4', target: 'uns', animated: archMode === 'target' },
    { id: 'e2', source: 'uns', target: 'l3', animated: archMode === 'target' },
    { id: 'e3', source: 'uns', target: 'otsec', animated: archMode === 'target' },
    { id: 'e4', source: 'l3', target: 'l2', animated: archMode === 'target' },
    { id: 'e5', source: 'otsec', target: 'l2' },
  ];

  const handleAddIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIdea.name.trim()) return;
    addIdea({
      name: newIdea.name.trim(),
      category: newIdea.category,
      lineScope: newIdea.lineScope,
      valueLever: newIdea.valueLever,
      leverFamily: 'Downtime',
      hypothesis: newIdea.hypothesis || 'Custom opportunity added during plant discovery.',
      roughLowM: Number(newIdea.roughLowM) || 0.1,
      roughHighM: Number(newIdea.roughHighM) || 0.25,
      inScope: true,
      feasibility: {
        functionalRequirements: 3,
        otNetwork: 3,
        automationLayer: 3,
        riskAndSafety: 4,
        dataReadiness: 3,
      },
    });
    setNewIdea({
      name: '',
      category: 'Downtime and reliability',
      lineScope: 'L1 Cans',
      valueLever: 'Unplanned downtime',
      hypothesis: '',
      roughLowM: 0.12,
      roughHighM: 0.25,
    });
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Screen 1 · Flexware Playbook Step 1: Identify & Prioritize Opportunities
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
            Quantify plant losses in dollars, assemble {state.ideas.length} ideas, and benchmark the ISA-95 architecture
          </h1>
        </div>
        <div className="text-right text-xs text-slate-500 max-w-sm">
          Industry context (Flexware 2026 Whitepaper): 95% of manufacturers plan AI investments, yet only 20% scale (Rockwell 2025); transformations capture just 31% of expected revenue & 25% of cost gains (McKinsey).
        </div>
      </div>

      <AboutScreenPanel
        playbookStep="Step 1: Identify & Prioritize Opportunities"
        flexwareService="Industrial Data Management · SparkMES · SparkSCADA"
        whatFor="Translates raw MES telemetry into hours, cases, and capacity-constrained dollars, generates a broad 52-idea portfolio, and defines the ISA-95 target architecture."
        whatToDo="Switch between L1, L2, and L3, toggle the OEE loss waterfall from Hours to Dollars, inspect operator downtime notes, and review or add ideas before Screen 2 screening."
        decisionSupported="Which plant losses merit engineering attention and what target Ignition/UNS architecture is required to capture them."
      />

      {/* Part A: Line Selector + 8 KPI Tiles */}
      <div className="border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-navy-900">
              Part A · Baseline Operating Losses (12 Months Synthetic Ignition MES Export)
            </h2>
            <p className="text-xs text-slate-500">
              {LINE_BASELINE_CONFIG[selectedLine].mainLoss} ·{' '}
              {selectedLine === 'L3'
                ? 'Peak season (126 days) capacity-constrained; off-peak (155 days) demand-constrained'
                : 'Demand-constrained all year (freed time valued at avoided overtime/cost)'}
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(['L1', 'L2', 'L3'] as LineId[]).map((line) => (
              <button
                key={line}
                type="button"
                onClick={() => setSelectedLine(line)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  selectedLine === line
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {LINE_BASELINE_CONFIG[line].name}
              </button>
            ))}
          </div>
        </div>

        {/* 8 KPI Tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            {
              label: <GlossaryTip term="OEE">OEE</GlossaryTip>,
              val: `${(lineOee.oee * 100).toFixed(1)}%`,
              series: spark.oee,
              derivation: lineOee.derivation,
            },
            {
              label: <GlossaryTip term="Availability">Availability</GlossaryTip>,
              val: `${(lineOee.availability * 100).toFixed(1)}%`,
              series: spark.avail,
            },
            {
              label: <GlossaryTip term="Performance">Performance</GlossaryTip>,
              val: `${(lineOee.performance * 100).toFixed(1)}%`,
              series: spark.perf,
            },
            {
              label: <GlossaryTip term="Quality">Quality</GlossaryTip>,
              val: `${(lineOee.quality * 100).toFixed(1)}%`,
              series: spark.qual,
            },
            {
              label: <GlossaryTip term="Changeover">Changeover / Day</GlossaryTip>,
              val: `${lineOee.changeoverMinPerDay.toFixed(0)} min`,
              series: spark.changeoverMin,
            },
            {
              label: <GlossaryTip term="Scrap and giveaway">Scrap & Giveaway</GlossaryTip>,
              val: `${lineOee.scrapRatePct.toFixed(1)}%`,
              series: spark.scrapPct,
            },
            {
              label: <GlossaryTip term="MTBF">MTBF</GlossaryTip>,
              val: `${lineOee.mtbfHrs.toFixed(1)} hrs`,
              series: spark.mtbfHrs,
            },
            {
              label: <GlossaryTip term="MTTR">MTTR</GlossaryTip>,
              val: `${lineOee.mttrMin.toFixed(0)} min`,
              series: spark.mttrMin,
            },
          ].map((tile, i) => (
            <div key={i} className="border border-slate-200 rounded-md px-3.5 py-2.5 bg-white">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{tile.label}</span>
                {tile.derivation && <DerivationTrigger derivation={tile.derivation} label="Calc" />}
              </div>
              <div className="mt-1.5 flex items-end justify-between gap-2">
                <span className="font-data text-lg font-semibold text-navy-900">{tile.val}</span>
                <Sparkline data={tile.series} />
              </div>
            </div>
          ))}
        </div>

        {/* Waterfall & Pareto */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 border border-slate-200 rounded-lg p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
              <div>
                <h3 className="text-sm font-semibold text-navy-900">
                  {selectedLine === 'L3'
                    ? 'L3 changeovers drive 72% of availability loss and cap peak summer shipments'
                    : selectedLine === 'L1'
                    ? 'L1 seamer jams and filler stops erode 22% of planned operating hours'
                    : 'L2 labeler micro-stops and glass breakage absorb 26% of planned capacity'}
                </h3>
                <p className="text-xs text-slate-500">
                  OEE Loss Waterfall · Dollars priced using the{' '}
                  <GlossaryTip term="Bottleneck">Capacity vs. Demand rule</GlossaryTip>
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
                {(['hours', 'cases', 'dollars'] as WaterfallUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setWaterfallUnit(u)}
                    className={`px-2.5 py-1 rounded text-xs font-medium capitalize ${
                      waterfallUnit === u
                        ? 'bg-white text-navy-900 shadow-xs'
                        : 'text-slate-600 hover:text-navy-900'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <EChartBox option={waterfallOption} height={290} />
            <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-500">
              {waterfallSteps
                .filter((s) => !s.isTotal && !s.isFinal)
                .map((s) => (
                  <DerivationTrigger key={s.label} derivation={s.derivation} label={s.label} />
                ))}
            </div>
          </div>

          <div className="lg:col-span-5 border border-slate-200 rounded-lg p-4 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 className="text-sm font-semibold text-navy-900">
                Top 2 downtime reasons explain over 70% of lost hours on {selectedLine}
              </h3>
              <div className="flex items-center gap-2">
                <select
                  value={paretoShift}
                  onChange={(e) => setParetoShift(e.target.value as typeof paretoShift)}
                  className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-700"
                >
                  <option value="All">All Shifts</option>
                  <option value="Shift 1">Shift 1</option>
                  <option value="Shift 2">Shift 2</option>
                </select>
              </div>
            </div>
            <EChartBox option={paretoOption} height={210} />
            {/* Operator note search (supports AI root-cause search story) */}
            <div className="mt-3 border-t border-slate-200 pt-2.5">
              <div className="flex items-center gap-2 mb-2">
                <div className="relative flex-1">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2" />
                  <input
                    type="text"
                    value={noteQuery}
                    onChange={(e) => setNoteQuery(e.target.value)}
                    placeholder="Search operator downtime notes (e.g., 'seamer jam', 'label')..."
                    className="w-full rounded border border-slate-200 pl-8 pr-2.5 py-1 text-xs text-slate-700"
                  />
                </div>
              </div>
              <div className="max-h-24 overflow-y-auto space-y-1 text-[11px] text-slate-600">
                {filteredDowntime.slice(0, 5).map((d) => (
                  <div key={d.eventId} className="flex justify-between gap-2 border-b border-slate-100 pb-1">
                    <span className="truncate">
                      <span className="font-medium text-navy-900">{d.workUnit}</span> · "{d.operatorNote}"
                    </span>
                    <span className="font-data text-slate-500 shrink-0">{d.durationMin}m</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* L3 Changeover Breakdown */}
        <div className="border border-slate-200 rounded-lg p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <div>
              <h3 className="text-sm font-semibold text-navy-900">
                36% of L3 changeover duration is externalizable pre-staging work, validating SMED
              </h3>
              <p className="text-xs text-slate-500">
                Average minutes per product-family switch split into internal (<GlossaryTip term="SMED">SMED</GlossaryTip> line stopped) vs. external steps
              </p>
            </div>
          </div>
          <EChartBox option={l3ChangeoverOption} height={220} />
        </div>
      </div>

      {/* Part B: 52-Idea Opportunity Portfolio */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-navy-900">
              Part B · Opportunity Portfolio ({state.ideas.length} Ideas · ${banner.valueIdentifiedM.toFixed(1)}M/yr Identified In-Scope)
            </h2>
            <p className="text-xs text-slate-500">
              Order-of-magnitude value hypotheses prior to engineering feasibility screening
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={ideaSearch}
              onChange={(e) => setIdeaSearch(e.target.value)}
              placeholder="Search ideas..."
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 w-44"
            />
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as typeof catFilter)}
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
            >
              <option value="All">All 8 Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={scopeFilter}
              onChange={(e) => setScopeFilter(e.target.value as typeof scopeFilter)}
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
            >
              <option value="all">All ({state.ideas.length})</option>
              <option value="inScope">In-Scope Unique ({state.ideas.filter((i) => i.inScope).length})</option>
              <option value="excluded">Duplicates / Out-of-Scope ({state.ideas.filter((i) => !i.inScope).length})</option>
            </select>
            <button
              type="button"
              onClick={() => setShowAddForm((s) => !s)}
              className="inline-flex items-center gap-1 rounded-md bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Idea
            </button>
          </div>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddIdea} className="border-b border-slate-200 bg-slate-50/40 p-4 grid grid-cols-1 md:grid-cols-6 gap-3 text-xs">
            <input
              required
              placeholder="Opportunity name"
              value={newIdea.name}
              onChange={(e) => setNewIdea({ ...newIdea, name: e.target.value })}
              className="md:col-span-2 rounded border border-slate-300 bg-white px-2.5 py-1.5"
            />
            <select
              value={newIdea.category}
              onChange={(e) => setNewIdea({ ...newIdea, category: e.target.value as OpportunityCategory })}
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              placeholder="Value hypothesis"
              value={newIdea.hypothesis}
              onChange={(e) => setNewIdea({ ...newIdea, hypothesis: e.target.value })}
              className="md:col-span-2 rounded border border-slate-300 bg-white px-2.5 py-1.5"
            />
            <button type="submit" className="rounded bg-value-700 text-white font-medium px-3 py-1.5">
              Save Idea
            </button>
          </form>
        )}

        <div className="max-h-96 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-white border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">ID & Opportunity</th>
                <th className="px-4 py-2.5 font-semibold">Category · Line</th>
                <th className="px-4 py-2.5 font-semibold">Value Hypothesis</th>
                <th className="px-4 py-2.5 font-semibold text-right">Rough Range ($M/yr)</th>
                <th className="px-4 py-2.5 font-semibold text-right">Scope Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredIdeas.map((idea) => (
                <tr key={idea.id} className={!idea.inScope ? 'bg-slate-50/60 text-slate-400' : 'hover:bg-slate-50/70'}>
                  <td className="px-4 py-2.5">
                    <div className="font-medium text-slate-900">
                      <span className="font-data text-[11px] text-slate-500 mr-1.5">{idea.id}</span>
                      {idea.name}
                    </div>
                    <div className="text-[11px] text-slate-500">Lever: {idea.valueLever}</div>
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <div className="text-slate-700">{idea.category}</div>
                    <div className="text-[11px] text-slate-400">{idea.lineScope}</div>
                  </td>
                  <td className="px-4 py-2.5 max-w-md text-slate-600">
                    {idea.hypothesis}
                    {!idea.inScope && idea.exclusionReason && (
                      <div className="text-[11px] text-risk-600 mt-0.5">Excluded: {idea.exclusionReason}</div>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right font-data whitespace-nowrap">
                    ${idea.roughLowM.toFixed(2)}–${idea.roughHighM.toFixed(2)}M
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => updateIdea(idea.id, { inScope: !idea.inScope })}
                      className="text-xs font-medium text-navy-700 hover:underline"
                    >
                      {idea.inScope ? 'Exclude' : 'Restore'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Part C: Reference Architecture (ISA-95 As-Is vs Target) */}
      <div className="border border-slate-200 rounded-lg p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-navy-900">
              Part C · <GlossaryTip term="ISA-95">ISA-95</GlossaryTip> Reference Architecture Yardstick (As-Is Gaps vs. Target Ignition Stack)
            </h2>
            <p className="text-xs text-slate-500">
              Toggle between today’s fragmented floor systems and the target <GlossaryTip term="Unified Namespace">Unified Namespace</GlossaryTip> used to score feasibility on Screen 2
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setArchMode('asis')}
              className={`px-3 py-1 rounded text-xs font-medium ${
                archMode === 'asis' ? 'bg-white text-risk-600 shadow-xs' : 'text-slate-600'
              }`}
            >
              As-Is Plant State (Gaps Highlighted)
            </button>
            <button
              type="button"
              onClick={() => setArchMode('target')}
              className={`px-3 py-1 rounded text-xs font-medium ${
                archMode === 'target' ? 'bg-white text-value-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Target Reference Architecture (Ignition)
            </button>
          </div>
        </div>
        <div className="h-[390px] w-full rounded-lg border border-slate-200 bg-slate-50/40">
          <ReactFlow nodes={archNodes} edges={archEdges} fitView nodesDraggable={false} elementsSelectable={false}>
            <Background color="#E2E8F0" gap={20} />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
};

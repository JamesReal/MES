import React, { useMemo } from 'react';
import type * as echarts from 'echarts';
import { useLever } from '../../context/LeverContext';
import { computeReadiness, getDynamicShortlist } from '../../engine/calculations';
import { AboutScreenPanel } from '../shared/AboutScreenPanel';
import { DerivationTrigger } from '../shared/DerivationDrawer';
import { EChartBox } from '../shared/EChartBox';

export const Screen4Roadmap: React.FC = () => {
  const { state, updateReadinessScore } = useLever();
  const readiness = useMemo(() => computeReadiness(state.readinessQuestions), [state.readinessQuestions]);
  const shortlist = useMemo(() => getDynamicShortlist(state), [state]);

  const radarOption: echarts.EChartsOption = useMemo(() => ({
    tooltip: {},
    legend: { bottom: 0, textStyle: { fontSize: 11 } },
    radar: {
      indicator: readiness.dimensions.map((d) => ({ name: d.dimension, max: 5 })),
      radius: '62%',
      axisName: { color: '#334155', fontSize: 10.5 },
    },
    series: [
      {
        type: 'radar',
        data: [
          {
            value: readiness.dimensions.map((d) => Number(d.current.toFixed(1))),
            name: 'Cascade Ridge Current',
            lineStyle: { color: '#0F2744', width: 2 },
            areaStyle: { color: 'rgba(15, 39, 68, 0.14)' },
            itemStyle: { color: '#0F2744' },
          },
          {
            value: readiness.dimensions.map((d) => Number(d.requiredPredMaint.toFixed(1))),
            name: 'Required for L1 Predictive Maint.',
            lineStyle: { color: '#DC2626', type: 'dashed', width: 2 },
            itemStyle: { color: '#DC2626' },
          },
          {
            value: readiness.dimensions.map((d) => Number(d.requiredMesWave1.toFixed(1))),
            name: 'Required for Wave 1 MES & SMED',
            lineStyle: { color: '#15803D', width: 1.5 },
            itemStyle: { color: '#15803D' },
          },
        ],
      },
    ],
  }), [readiness.dimensions]);

  // Staffing Hours Monthly Chart (Months 1-12)
  const staffingOption: echarts.EChartsOption = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => `M${i + 1}`);
    const advisor = [110, 90, 80, 60, 50, 70, 60, 50, 50, 40, 40, 60];
    const mesDev = [40, 120, 160, 160, 120, 80, 60, 60, 40, 30, 20, 20];
    const controls = [60, 80, 100, 90, 60, 40, 80, 90, 70, 40, 20, 20];
    const dataEng = [100, 140, 120, 80, 60, 60, 100, 110, 80, 50, 40, 30];
    const clientSme = [95, 110, 115, 90, 80, 85, 90, 95, 80, 65, 60, 70];

    return {
      grid: { left: 48, right: 20, top: 32, bottom: 28 },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { top: 0, textStyle: { fontSize: 10.5 } },
      xAxis: { type: 'category', data: months },
      yAxis: { type: 'value', name: 'Hours / Mo', splitLine: { lineStyle: { color: '#F1F5F9' } } },
      series: [
        { name: 'Advisor', type: 'bar', stack: 'fw', data: advisor, itemStyle: { color: '#0F2744' } },
        { name: 'MES Dev', type: 'bar', stack: 'fw', data: mesDev, itemStyle: { color: '#224B7D' } },
        { name: 'Controls Eng', type: 'bar', stack: 'fw', data: controls, itemStyle: { color: '#64748B' } },
        { name: 'Data Eng', type: 'bar', stack: 'fw', data: dataEng, itemStyle: { color: '#15803D' } },
        { name: 'Client SMEs', type: 'line', data: clientSme, itemStyle: { color: '#B45309' }, lineStyle: { width: 2.5, color: '#B45309' } },
      ],
    };
  }, []);

  const championRows = [
    {
      useCase: 'SMED & Digital Checklists (L3)',
      champion: 'Sarah Jenkins (Plant Mgr) & Hannah Brooks (Shift Lead)',
      risk: 'Night-shift compliance drift during summer surge',
      mitigation: 'Weekly 15-min gemba walk on L3 + peer champion recognition on both shifts.',
    },
    {
      useCase: 'SparkMES & Historian Foundation',
      champion: 'Carlos Mendez (OT Lead) & Greg Holloway (CI)',
      risk: 'IT Director (Priya Nair) blocks firewall/DMZ changes',
      mitigation: 'Joint IT/OT Month-1 architecture sign-off before tag ingestion begins.',
    },
    {
      useCase: 'Business Case & Value Sign-Off',
      champion: 'Robert Chen (VP Sponsor)',
      risk: 'Plant Controller (Marcus Vance) is skeptical and owns sign-off',
      mitigation: 'Schedule 1-on-1 Controller pre-read 2 weeks before every Steering Committee gate.',
    },
    {
      useCase: 'L1 Predictive Maintenance',
      champion: 'David Kowalski (Maintenance Mgr)',
      risk: 'Technicians lack spare hours & distrust black-box alerts (Frontline 2.3/5)',
      mitigation: 'Nominate 2 senior mechanics as pilot Power Users; gate Wave 2 until pilot passes.',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs font-medium text-slate-500">
          Screen 4 · Flexware Playbook Step 4: Organizational Readiness & Implementation Roadmap
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
          Score readiness at {readiness.overallScore.toFixed(2)}/5.0 (50% People, 30% Tech, 20% Value) and sequence a gated 12-month plan
        </h1>
      </div>

      <AboutScreenPanel
        playbookStep="Step 4: Build the Implementation Roadmap"
        flexwareService="Smart Manufacturing Strategy & Organizational Change Management"
        whatFor="Measures whether Cascade Ridge’s people, OT infrastructure, and finance alignment can absorb each wave, and sequences projects around competing plant initiatives."
        whatToDo="Adjust any of the 18 diagnostic scores to see live gap alerts, check the ERP upgrade change-saturation window, and inspect the 4 decision gates."
        decisionSupported="Sequencing Wave 1 (Historian + quick wins) vs. Wave 2 (Predictive Maintenance & CIP) with realistic staffing and Steering Committee gates."
      />

      {/* Part A: Readiness Radar & 18 Questions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 border border-slate-200 rounded-lg p-5 flex flex-col">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <h2 className="text-sm font-semibold text-navy-900">
                Technology ({readiness.technologyScore.toFixed(1)}) and Frontline readiness lag L1 Predictive Maintenance needs
              </h2>
              <p className="text-xs text-slate-500">
                Weighted 50% People · 30% Technology · 20% Business Value
              </p>
            </div>
            <DerivationTrigger derivation={readiness.derivation} />
          </div>

          <div className="grid grid-cols-3 gap-2 my-2 text-center">
            <div className="rounded border border-slate-200 p-2">
              <div className="text-[11px] text-slate-500">People (50%)</div>
              <div className="font-data text-sm font-bold text-navy-900">{readiness.peopleScore.toFixed(2)}</div>
            </div>
            <div className="rounded border border-slate-200 p-2">
              <div className="text-[11px] text-slate-500">Tech (30%)</div>
              <div className="font-data text-sm font-bold text-risk-600">{readiness.technologyScore.toFixed(2)}</div>
            </div>
            <div className="rounded border border-slate-200 p-2">
              <div className="text-[11px] text-slate-500">Value (20%)</div>
              <div className="font-data text-sm font-bold text-value-700">{readiness.businessValueScore.toFixed(2)}</div>
            </div>
          </div>

          <EChartBox option={radarOption} height={310} />

          <div className="mt-2 space-y-1.5 text-xs">
            {readiness.dimensions
              .filter((d) => d.gapPredMaint < -0.5)
              .map((d) => (
                <div key={d.dimension} className="rounded border border-risk-600/20 bg-risk-50/40 px-3 py-1.5 text-slate-700">
                  <span className="font-semibold text-risk-600">Gap ({d.dimension}): </span>
                  Current {d.current.toFixed(1)}/5 vs. {d.requiredPredMaint.toFixed(1)}/5 needed for Wave 2 Predictive Maint.
                </div>
              ))}
          </div>
        </div>

        <div className="lg:col-span-7 border border-slate-200 rounded-lg overflow-hidden">
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 flex justify-between items-center">
            <h2 className="text-sm font-semibold text-navy-900">18-Question Readiness Assessment</h2>
            <span className="text-xs text-slate-500">Score 1 (Not Ready) → 5 (Fully Ready)</span>
          </div>
          <div className="max-h-[470px] overflow-y-auto divide-y divide-slate-100">
            {state.readinessQuestions.map((q) => (
              <div key={q.id} className="px-4 py-2.5 flex items-center justify-between gap-4 text-xs hover:bg-slate-50/70">
                <div>
                  <div className="text-[11px] text-slate-400">
                    {q.group} ({q.weightGroupPct}%) · {q.dimension}
                  </div>
                  <div className="text-slate-800 font-medium">{q.question}</div>
                </div>
                <select
                  value={q.score}
                  onChange={(e) => updateReadinessScore(q.id, Number(e.target.value))}
                  className="rounded border border-slate-300 bg-white px-2 py-1 font-data text-xs shrink-0"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n} / 5</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Part B: Champion & Leadership Risk Plan */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
          <h2 className="text-sm font-semibold text-navy-900">
            Champion & Leadership-Risk Mitigation Plan (Linked to Screen 0 Stakeholder Map)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-white text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Workstream</th>
                <th className="px-4 py-2.5 font-semibold">Named Internal Champion</th>
                <th className="px-4 py-2.5 font-semibold">Leadership / Adoption Risk</th>
                <th className="px-4 py-2.5 font-semibold">Coaching & Mitigation Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {championRows.map((row, idx) => (
                <tr key={idx}>
                  <td className="px-4 py-2.5 font-medium text-navy-900">{row.useCase}</td>
                  <td className="px-4 py-2.5 text-slate-700">{row.champion}</td>
                  <td className="px-4 py-2.5 text-risk-600">{row.risk}</td>
                  <td className="px-4 py-2.5 text-slate-600">{row.mitigation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Part C: 12-Month Sequencing + Change Saturation + Decision Gates */}
      <div className="border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-navy-900">
              12-Month Gated Execution Roadmap & Change-Saturation Overlay
            </h2>
            <p className="text-xs text-slate-500">
              Sequencing Rules: (1) Historian/UNS foundation first · (2) Achievable early wins in Wave 1 · (3) No cutover colliding with ERP peak (M4–M9) or L4 install (M10–M12)
            </p>
          </div>
        </div>

        {/* Gantt Grid */}
        <div className="overflow-x-auto">
          <div className="min-w-[780px] space-y-2 text-xs">
            <div className="grid grid-cols-16 gap-1 border-b border-slate-200 pb-2 text-[11px] font-semibold text-slate-500">
              <div className="col-span-4">Workstream / Competing Plant Project</div>
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="text-center font-data">M{i + 1}</div>
              ))}
            </div>

            {shortlist.map((uc) => {
              const blockedStop = uc.id === 'UC-PM' && state.pilot.gateDecision === 'Stop';
              return (
                <div key={uc.id} className="grid grid-cols-16 gap-1 items-center py-1">
                  <div className="col-span-4 pr-2 truncate">
                    <span className="font-medium text-slate-900">{uc.name}</span>
                    <span className="block text-[10px] text-slate-400">
                      {uc.wave} · {blockedStop ? 'Halted at Pilot Gate' : `$${uc.annualValueBaseM.toFixed(2)}M/yr`}
                    </span>
                  </div>
                  {Array.from({ length: 12 }, (_, mIdx) => {
                    const m = mIdx + 1;
                    const active = !blockedStop && m >= uc.startMonth && m < uc.startMonth + uc.durationMonths;
                    return (
                      <div
                        key={m}
                        className={`h-6 rounded-xs ${
                          active
                            ? uc.wave === 'Wave 1'
                              ? 'bg-navy-900'
                              : 'bg-value-700'
                            : 'bg-slate-100'
                        }`}
                      />
                    );
                  })}
                </div>
              );
            })}

            <div className="pt-2 border-t border-slate-200 text-[11px] font-semibold text-caution-700">
              Competing Plant Initiatives (Change Saturation Guardrail)
            </div>
            {state.saturationInitiatives.map((sat) => (
              <div key={sat.id} className="grid grid-cols-16 gap-1 items-center py-1">
                <div className="col-span-4 pr-2 truncate">
                  <span className="font-medium text-caution-700">{sat.name}</span>
                  <span className="block text-[10px] text-slate-400">{sat.impactedFunctions.join(', ')}</span>
                </div>
                {Array.from({ length: 12 }, (_, mIdx) => {
                  const m = mIdx + 1;
                  const active = m >= sat.startMonth && m <= sat.endMonth;
                  return (
                    <div
                      key={m}
                      className={`h-5 rounded-xs ${active ? 'bg-caution-700/80' : 'bg-slate-50'}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Decision Gates & Staffing + Multi-Year Scale */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          <div className="lg:col-span-6 space-y-2.5">
            <h3 className="text-xs font-semibold text-navy-900">Steering Committee Decision Gates</h3>
            {state.decisionGates.map((g) => (
              <div key={g.id} className="border border-slate-200 rounded-md p-3 text-xs">
                <div className="flex justify-between font-semibold text-navy-900">
                  <span>{g.name}</span>
                  <span className="font-data text-value-700">Month {g.month}</span>
                </div>
                <p className="mt-1 text-slate-600">{g.criteria}</p>
                <div className="mt-1 text-[11px] text-slate-400">Owner: {g.owner}</div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="border border-slate-200 rounded-md p-4">
              <h3 className="text-xs font-semibold text-navy-900 mb-1">
                Monthly Staffing Plan (Flexware Specialists vs. Client SMEs)
              </h3>
              <EChartBox option={staffingOption} height={225} />
            </div>

            <div className="border border-slate-200 rounded-md p-4 bg-slate-50/50 text-xs space-y-1.5">
              <div className="font-semibold text-navy-900">Multi-Year Scale Plan (Years 2–3)</div>
              <p className="text-slate-600">
                <span className="font-semibold text-slate-800">Year 2:</span> Replicate SparkMES OEE, Fill-Weight Control, and L1-proven Predictive Maintenance across L2 Bottles (+$0.65M/yr est.).
              </p>
              <p className="text-slate-600">
                <span className="font-semibold text-slate-800">Year 3:</span> Roll packaged Ignition/SparkMES templates to Cascade Ridge Plant 2 using reusable framework deployment (~40% faster build, +$2.1M/yr est.).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

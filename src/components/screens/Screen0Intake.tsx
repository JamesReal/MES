import React, { useMemo } from 'react';
import type * as echarts from 'echarts';
import { useLever } from '../../context/LeverContext';
import { AboutScreenPanel } from '../shared/AboutScreenPanel';
import { EChartBox } from '../shared/EChartBox';
import { GlossaryTip } from '../shared/GlossaryTip';
import { DecisionRole, LineId, StakeholderFunction, StakeholderStance } from '../../types/lever';
import { exportSummaryToPdf } from '../../utils/exporters';

const ALL_FUNCTIONS: StakeholderFunction[] = [
  'Operations',
  'Finance',
  'Engineering',
  'IT',
  'OT/Automation',
  'Quality',
  'Safety',
];

export const Screen0Intake: React.FC = () => {
  const { state, updateSetup, updateStakeholder } = useLever();
  const totalSmeHours = state.stakeholders.reduce((s, x) => s + x.smeHoursPerWeek, 0);

  const toggleLine = (line: LineId) => {
    const exists = state.setup.linesInScope.includes(line);
    const next = exists
      ? state.setup.linesInScope.filter((l) => l !== line)
      : [...state.setup.linesInScope, line];
    if (next.length > 0) updateSetup({ linesInScope: next });
  };

  const toggleFunction = (fn: StakeholderFunction) => {
    const exists = state.setup.functionsInScope.includes(fn);
    const next = exists
      ? state.setup.functionsInScope.filter((f) => f !== fn)
      : [...state.setup.functionsInScope, fn];
    if (next.length > 0) updateSetup({ functionsInScope: next });
  };

  const scatterOption: echarts.EChartsOption = useMemo(() => {
    const colorForStance = (stance: StakeholderStance) =>
      stance === 'Champion'
        ? '#15803D'
        : stance === 'Supportive'
        ? '#0F2744'
        : stance === 'Neutral'
        ? '#64748B'
        : '#DC2626';

    return {
      grid: { left: 55, right: 35, top: 38, bottom: 48 },
      tooltip: {
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { data: { name: string; title: string; stance: string; role: string; cares: string } };
          const d = p.data;
          return `<div style="max-width:240px;white-space:normal;font-size:12px;">
            <strong>${d.name}</strong> · ${d.title}<br/>
            <span style="color:#475569">${d.role} · ${d.stance}</span><br/>
            <span style="color:#0F2744">${d.cares}</span>
          </div>`;
        },
      },
      xAxis: {
        name: 'Support Score (1 = Skeptical → 10 = Champion)',
        nameLocation: 'middle',
        nameGap: 30,
        min: 1,
        max: 10,
        splitLine: { lineStyle: { color: '#F1F5F9' } },
      },
      yAxis: {
        name: 'Decision Influence',
        min: 1,
        max: 10,
        splitLine: { lineStyle: { color: '#F1F5F9' } },
      },
      series: [
        {
          type: 'scatter',
          symbolSize: 15,
          data: state.stakeholders.map((s) => ({
            value: [s.support, s.influence],
            name: s.name,
            title: s.title,
            stance: s.stance,
            role: s.decisionRole,
            cares: s.caresAbout,
            itemStyle: { color: colorForStance(s.stance) },
          })),
          label: {
            show: true,
            position: 'top',
            formatter: '{b}',
            fontSize: 10,
            color: '#334155',
          },
          markLine: {
            silent: true,
            symbol: 'none',
            lineStyle: { type: 'dashed', color: '#CBD5E1' },
            data: [{ xAxis: 5.5 }, { yAxis: 5.5 }],
          },
          markArea: {
            silent: true,
            itemStyle: { color: 'transparent' },
            label: { color: '#64748B', fontSize: 11, fontWeight: 600 },
            data: [
              [{ name: 'CONVERT (High Influence, Skeptical)', coord: [1.3, 9.6] }, { coord: [5.2, 6.0] }],
              [{ name: 'KEEP CLOSE (High Influence, Supportive)', coord: [5.8, 9.6] }, { coord: [9.8, 6.0] }],
              [{ name: 'MONITOR', coord: [1.3, 5.1] }, { coord: [5.2, 1.4] }],
              [{ name: 'COACH & ENLIST', coord: [5.8, 5.1] }, { coord: [9.8, 1.4] }],
            ],
          },
        },
      ],
    };
  }, [state.stakeholders]);

  const exportCharterPdf = () => {
    exportSummaryToPdf(
      'Cascade_Ridge_Engagement_Charter.pdf',
      'Engagement Charter — Cascade Ridge Beverage Co.',
      `${state.setup.engagementType}  ·  ${state.setup.timelineWeeks}-Week Discovery & Business Case`,
      [
        {
          heading: 'Scope & Measurable Success Criteria',
          body: `Site: ${state.setup.plantName}. Lines in Scope: ${state.setup.linesInScope.join(', ')}. Functions in Scope: ${state.setup.functionsInScope.join(', ')}. Out of Scope: ${state.setup.functionsOutOfScope.join(', ')}. Success Criteria: ${state.setup.successCriteria.join(' | ')}`,
        },
        {
          heading: `Decision Makers & Client SME Plan (${totalSmeHours} hrs/week total)`,
          tableHead: ['Name', 'Title', 'Function', 'Role', 'Stance', 'SME Hrs/Wk'],
          tableBody: state.stakeholders.map((s) => [
            s.name,
            s.title,
            s.fn,
            s.decisionRole,
            s.stance,
            String(s.smeHoursPerWeek),
          ]),
        },
      ]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Screen 0 · Engagement Setup & Governance
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
            Align decision makers, scope boundaries, and client SME capacity before analyzing data
          </h1>
        </div>
        <button
          type="button"
          onClick={exportCharterPdf}
          className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-navy-900 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          Export 1-Page Charter PDF
        </button>
      </div>

      <AboutScreenPanel
        playbookStep="Pre-Step: Engagement Intake & Alignment"
        flexwareService="Smart Manufacturing Advisory Kickoff"
        whatFor="Defines engagement scope, measurable success criteria, decision authority, and the weekly time asked of client subject-matter experts."
        whatToDo="Confirm lines and functions in scope, review each stakeholder’s stance in the register, and inspect who falls in the Convert quadrant."
        decisionSupported="Go-ahead on the 8-week Engagement Charter and protected client SME calendar commitments prior to plant discovery."
      />

      {/* Setup Form & Stakeholder Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 border border-slate-200 rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold text-navy-900">Engagement Scope & Charter</h2>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Engagement Type
            </label>
            <select
              value={state.setup.engagementType}
              onChange={(e) =>
                updateSetup({
                  engagementType: e.target.value as typeof state.setup.engagementType,
                })
              }
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
            >
              <option value="Value and Business Case Assessment">Value and Business Case Assessment</option>
              <option value="Organizational Readiness Assessment">Organizational Readiness Assessment</option>
              <option value="Executive Alignment">Executive Alignment</option>
              <option value="Implementation Roadmap">Implementation Roadmap</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Packaging Lines in Scope
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(['L1', 'L2', 'L3'] as LineId[]).map((line) => {
                  const active = state.setup.linesInScope.includes(line);
                  return (
                    <button
                      key={line}
                      type="button"
                      onClick={() => toggleLine(line)}
                      className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
                        active
                          ? 'border-navy-900 bg-navy-900 text-white'
                          : 'border-slate-300 bg-white text-slate-600'
                      }`}
                    >
                      {line}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Timeline (Weeks)
              </label>
              <input
                type="number"
                min={4}
                max={24}
                value={state.setup.timelineWeeks}
                onChange={(e) =>
                  updateSetup({ timelineWeeks: Math.max(4, Number(e.target.value) || 8) })
                }
                className="w-full rounded-md border border-slate-300 px-3 py-1.5 font-data text-xs text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Functions in Scope (Out of Scope: {state.setup.functionsOutOfScope.join(', ')})
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_FUNCTIONS.map((fn) => {
                const active = state.setup.functionsInScope.includes(fn);
                return (
                  <button
                    key={fn}
                    type="button"
                    onClick={() => toggleFunction(fn)}
                    className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
                      active
                        ? 'border-navy-900 bg-slate-100 text-navy-900'
                        : 'border-slate-200 bg-white text-slate-400'
                    }`}
                  >
                    {fn}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-600 mb-1.5">
              Three Measurable Engagement Outcomes
            </div>
            <div className="space-y-2">
              {state.setup.successCriteria.map((sc, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={sc}
                  onChange={(e) => {
                    const next = [...state.setup.successCriteria];
                    next[idx] = e.target.value;
                    updateSetup({ successCriteria: next });
                  }}
                  className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 focus:border-navy-900 focus:outline-none"
                />
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 border border-slate-200 rounded-lg p-5 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-2">
            <div>
              <h2 className="text-sm font-semibold text-navy-900">
                Plant Controller Marcus Vance and IT Director Priya Nair sit in the Convert quadrant
              </h2>
              <p className="text-xs text-slate-500">
                Stakeholder Influence vs. Support · Hover points to inspect priorities
              </p>
            </div>
            <div className="text-xs text-slate-500 whitespace-nowrap shrink-0">
              <GlossaryTip term="Steering committee">Steering committee</GlossaryTip> · <GlossaryTip term="Champion">Champions</GlossaryTip>
            </div>
          </div>
          <div className="flex-1 min-h-[290px]">
            <EChartBox option={scatterOption} height={310} />
          </div>
        </div>
      </div>

      {/* Stakeholder & SME Time Register */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-navy-900">
              Stakeholder Register & Subject-Matter Expert (SME) Time Plan
            </h2>
            <p className="text-xs text-slate-500">
              Adjust stakeholder stance or weekly client commitment to reflect discovery interviews
            </p>
          </div>
          <div className="font-data text-xs font-semibold text-navy-900">
            Total Client SME Commitment: {totalSmeHours} hrs/wk
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-white text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Stakeholder</th>
                <th className="px-4 py-2.5 font-semibold">Function</th>
                <th className="px-4 py-2.5 font-semibold">Decision Role</th>
                <th className="px-4 py-2.5 font-semibold">Stance</th>
                <th className="px-4 py-2.5 font-semibold">Primary Concern (In Their Words)</th>
                <th className="px-4 py-2.5 font-semibold text-right">SME Hrs/Wk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.stakeholders.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5">
                    <div className="font-medium text-slate-900">{s.name}</div>
                    <div className="text-[11px] text-slate-500">{s.title}</div>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{s.fn}</td>
                  <td className="px-4 py-2.5">
                    <select
                      value={s.decisionRole}
                      onChange={(e) =>
                        updateStakeholder(s.id, { decisionRole: e.target.value as DecisionRole })
                      }
                      className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
                    >
                      <option value="Decides">Decides</option>
                      <option value="Influences">Influences</option>
                      <option value="Informed">Informed</option>
                    </select>
                  </td>
                  <td className="px-4 py-2.5">
                    <select
                      value={s.stance}
                      onChange={(e) => {
                        const nextStance = e.target.value as StakeholderStance;
                        const nextSupport =
                          nextStance === 'Champion'
                            ? 8.8
                            : nextStance === 'Supportive'
                            ? 7.5
                            : nextStance === 'Neutral'
                            ? 5.5
                            : 3.2;
                        updateStakeholder(s.id, { stance: nextStance, support: nextSupport });
                      }}
                      className={`rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium ${
                        s.stance === 'Champion'
                          ? 'text-value-700'
                          : s.stance === 'Skeptical'
                          ? 'text-risk-600'
                          : 'text-slate-700'
                      }`}
                    >
                      <option value="Champion">Champion</option>
                      <option value="Supportive">Supportive</option>
                      <option value="Neutral">Neutral</option>
                      <option value="Skeptical">Skeptical</option>
                    </select>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 max-w-md">{s.caresAbout}</td>
                  <td className="px-4 py-2.5 text-right">
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={s.smeHoursPerWeek}
                      onChange={(e) =>
                        updateStakeholder(s.id, {
                          smeHoursPerWeek: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-16 rounded border border-slate-200 px-2 py-1 text-right font-data text-xs text-slate-900"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* One-Page Engagement Charter Preview */}
      <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/40">
        <div className="flex items-center justify-between gap-4 mb-3">
          <h2 className="text-sm font-semibold text-navy-900">
            Generated One-Page Engagement Charter Preview
          </h2>
          <span className="text-xs text-slate-500">
            {state.setup.timelineWeeks}-week schedule · {state.setup.linesInScope.join(' · ')}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-slate-700 leading-relaxed">
          <div>
            <div className="font-semibold text-navy-900 mb-1">Objective & Scope</div>
            <p>
              Execute a {state.setup.timelineWeeks}-week {state.setup.engagementType} for{' '}
              {state.setup.clientName} covering {state.setup.linesInScope.join(', ')} across{' '}
              {state.setup.functionsInScope.join(', ')}. Explicitly excluded:{' '}
              {state.setup.functionsOutOfScope.join(', ')}.
            </p>
          </div>
          <div>
            <div className="font-semibold text-navy-900 mb-1">Decision Authority & Interview Cadence</div>
            <p>
              Final sign-off rests with{' '}
              {state.stakeholders
                .filter((s) => s.decisionRole === 'Decides')
                .map((s) => `${s.name} (${s.title})`)
                .join(', ')}
              . Weeks 1–2 discovery interviews lock baseline MES/P&L figures before Week 4 feasibility gate.
            </p>
          </div>
          <div>
            <div className="font-semibold text-navy-900 mb-1">Client Resource Ask</div>
            <p>
              Protected commitment of <span className="font-data font-semibold">{totalSmeHours} hours/week</span> across 10 plant stakeholders, led by OT/Controls ({state.stakeholders.find((s) => s.id === 'STK-05')?.smeHoursPerWeek} hrs/wk) and CI ({state.stakeholders.find((s) => s.id === 'STK-10')?.smeHoursPerWeek} hrs/wk).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

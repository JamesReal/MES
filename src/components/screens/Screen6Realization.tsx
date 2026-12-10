import React, { useMemo, useState } from 'react';
import type * as echarts from 'echarts';
import { useLever } from '../../context/LeverContext';
import { getSeededRealizationSeries } from '../../data/seededGenerator';
import { AboutScreenPanel } from '../shared/AboutScreenPanel';
import { EChartBox } from '../shared/EChartBox';
import { NarrativeAssistantBox } from '../shared/NarrativeAssistantBox';

export const Screen6Realization: React.FC = () => {
  const { state, updateVarianceStatus, setManagedServicesMonthlyK } = useLever();
  const [selectedUseCase, setSelectedUseCase] = useState<string>('ALL');

  const seriesData = useMemo(() => getSeededRealizationSeries(), []);
  const filteredSeries = useMemo(
    () =>
      selectedUseCase === 'ALL'
        ? seriesData
        : seriesData.filter((p) => p.useCaseId === selectedUseCase),
    [seriesData, selectedUseCase]
  );

  const monthlyAgg = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    return months.map((m) => {
      const pts = filteredSeries.filter((p) => p.month === m);
      return {
        label: `M${m}`,
        committedK: Number(pts.reduce((s, p) => s + p.committedK, 0).toFixed(1)),
        actualK: Number(pts.reduce((s, p) => s + p.actualK, 0).toFixed(1)),
      };
    });
  }, [filteredSeries]);

  const totalCommitted12M = monthlyAgg.reduce((s, m) => s + m.committedK, 0) / 1000;
  const totalActual12M = monthlyAgg.reduce((s, m) => s + m.actualK, 0) / 1000;
  const variance12M = totalActual12M - totalCommitted12M;

  const realizationOption: echarts.EChartsOption = useMemo(() => ({
    grid: { left: 55, right: 20, top: 34, bottom: 32 },
    tooltip: { trigger: 'axis' },
    legend: { top: 0, textStyle: { fontSize: 11 } },
    xAxis: { type: 'category', data: monthlyAgg.map((m) => m.label) },
    yAxis: { type: 'value', name: '$K / Month', splitLine: { lineStyle: { color: '#F1F5F9' } } },
    series: [
      {
        name: 'Committed Business Case',
        type: 'line',
        data: monthlyAgg.map((m) => m.committedK),
        lineStyle: { color: '#64748B', type: 'dashed', width: 2 },
        itemStyle: { color: '#64748B' },
      },
      {
        name: 'Actual Realized Value',
        type: 'bar',
        data: monthlyAgg.map((m) => ({
          value: m.actualK,
          itemStyle: { color: m.actualK >= m.committedK ? '#15803D' : '#0F2744' },
        })),
      },
    ],
  }), [monthlyAgg]);

  // Per use-case summary for KPI + Adoption + Confidence table
  const useCaseSummaries = useMemo(() => {
    const ids = ['UC-SMED', 'UC-MES', 'UC-PM', 'UC-FILL', 'UC-CIP'];
    return ids.map((id) => {
      const pts = seriesData.filter((p) => p.useCaseId === id);
      const last = pts[pts.length - 1];
      const m3 = pts[2];
      const committed = pts.reduce((s, p) => s + p.committedK, 0);
      const actual = pts.reduce((s, p) => s + p.actualK, 0);
      const name = state.shortlist.find((u) => u.id === id)?.name ?? id;
      return {
        id,
        name,
        committedK: Math.round(committed),
        actualK: Math.round(actual),
        deltaK: Math.round(actual - committed),
        kpiName: last?.kpiName ?? '',
        kpiBaseline: last?.kpiBaseline ?? 0,
        kpiTarget: last?.kpiTarget ?? 0,
        kpiActual: last?.kpiActual ?? 0,
        kpiUnit: last?.kpiUnit ?? '',
        earlyAdoptionPct: m3?.adoptionPct ?? 0,
        currentAdoptionPct: last?.adoptionPct ?? 0,
        confidence: last?.confidence ?? 'Measured from data',
      };
    });
  }, [seriesData, state.shortlist]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Screen 6 · Flexware Playbook Step 6: Measure Impact, Optimize & Scale
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
            Track committed vs. realized cash post-go-live and prove scale economics from actuals
          </h1>
        </div>
        <select
          value={selectedUseCase}
          onChange={(e) => setSelectedUseCase(e.target.value)}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-navy-900"
        >
          <option value="ALL">All Deployed Use Cases (12-Mo Post-Go-Live)</option>
          <option value="UC-SMED">L3 SMED & Digital Checklists (Beats Plan)</option>
          <option value="UC-PM">L1 Predictive Maintenance (Alert Trust Lag)</option>
          <option value="UC-FILL">L1 Fill-Weight Control (On Plan)</option>
          <option value="UC-MES">SparkMES OEE Capture (On Plan)</option>
          <option value="UC-CIP">CIP Cycle Optimization (Slightly Under)</option>
        </select>
      </div>

      <AboutScreenPanel
        playbookStep="Step 6: Measure Impact, Optimize & Scale"
        flexwareService="Value Realization Governance · Managed Services Retainer"
        whatFor="Holds the engagement accountable after go-live by comparing monthly realized cash against business-case commitments and connecting dollar shortfalls to adoption metrics."
        whatToDo="Filter by Predictive Maintenance to inspect how 55% early alert trust caused the -$90K lag, review corrective actions in the Variance Log, and size Managed Services sustainment."
        decisionSupported="Corrective coaching actions, Plant 2 multi-site rollout authorization, and ongoing Managed Services retainer."
      />

      {/* Top Realization Summary & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-3">
          <div className="border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-slate-500">12-Month Committed Value (Ramped)</div>
            <div className="mt-1 font-data text-2xl font-bold text-slate-700">
              ${totalCommitted12M.toFixed(2)}M
            </div>
          </div>
          <div className="border border-slate-200 rounded-lg p-4">
            <div className="text-xs text-slate-500">12-Month Actual Realized Value</div>
            <div className="mt-1 font-data text-2xl font-bold text-value-700">
              ${totalActual12M.toFixed(2)}M
            </div>
            <div className={`mt-1 font-data text-xs font-medium ${variance12M >= 0 ? 'text-value-700' : 'text-caution-700'}`}>
              Net Variance: {variance12M >= 0 ? '+' : '-'}${Math.abs(variance12M * 1000).toFixed(0)}K ({((totalActual12M / Math.max(0.01, totalCommitted12M)) * 100).toFixed(1)}% attainment)
            </div>
          </div>
          <div className="border border-slate-200 rounded-lg p-4 text-xs text-slate-600 leading-relaxed">
            <span className="font-semibold text-navy-900">Post-Go-Live Story: </span>
            L3 SMED beat its 40-minute target (averaging 37 min). Predictive Maintenance lagged Months 1–5 while technician alert acknowledgement sat at 55%, then recovered once weekly power-user huddles lifted adoption to 88%.
          </div>
        </div>

        <div className="lg:col-span-8 border border-slate-200 rounded-lg p-5">
          <h2 className="text-sm font-semibold text-navy-900 mb-1">
            {selectedUseCase === 'UC-PM'
              ? 'L1 Predictive Maintenance trailed plan in Months 1–5 until technician adoption crossed 80%'
              : 'Monthly committed vs. actual value tracking across 12 post-go-live months'}
          </h2>
          <EChartBox option={realizationOption} height={295} />
        </div>
      </div>

      {/* KPI + Adoption + Confidence Scorecard */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
          <h2 className="text-sm font-semibold text-navy-900">
            Operational KPI, Adoption & Value Confidence Register (Months 1–12)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-white text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Use Case</th>
                <th className="px-3 py-2.5 font-semibold text-right">Committed</th>
                <th className="px-3 py-2.5 font-semibold text-right">Actual</th>
                <th className="px-3 py-2.5 font-semibold text-right">Variance</th>
                <th className="px-4 py-2.5 font-semibold">Plant-Floor KPI (Base → Target → Actual)</th>
                <th className="px-3 py-2.5 font-semibold text-right">Adoption (M3 → M12)</th>
                <th className="px-4 py-2.5 font-semibold">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {useCaseSummaries.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-medium text-navy-900">{row.name}</td>
                  <td className="px-3 py-2.5 text-right font-data">${row.committedK}K</td>
                  <td className="px-3 py-2.5 text-right font-data font-semibold text-slate-900">${row.actualK}K</td>
                  <td className={`px-3 py-2.5 text-right font-data font-semibold ${row.deltaK >= 0 ? 'text-value-700' : 'text-risk-600'}`}>
                    {row.deltaK >= 0 ? `+$${row.deltaK}K` : `-$${Math.abs(row.deltaK)}K`}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">
                    <span className="font-medium text-slate-800">{row.kpiName}:</span>{' '}
                    <span className="font-data">
                      {row.kpiBaseline} → {row.kpiTarget} → <strong className="text-navy-900">{row.kpiActual} {row.kpiUnit}</strong>
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-data">
                    <span className={row.earlyAdoptionPct < 70 ? 'text-risk-600' : 'text-slate-600'}>
                      {row.earlyAdoptionPct}%
                    </span>{' '}
                    → <strong className="text-value-700">{row.currentAdoptionPct}%</strong>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 whitespace-nowrap">{row.confidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Variance Log + AI Assistant */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
          <h2 className="text-sm font-semibold text-navy-900">Variance Log & Corrective Actions</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {state.varianceLog.map((v) => (
            <div key={v.id} className="px-5 py-3.5 grid grid-cols-1 md:grid-cols-12 gap-4 items-start text-xs">
              <div className="md:col-span-3">
                <div className="font-semibold text-navy-900">{v.useCaseName}</div>
                <div className={`font-data font-semibold mt-0.5 ${v.varianceK >= 0 ? 'text-value-700' : 'text-risk-600'}`}>
                  {v.varianceK >= 0 ? `+$${v.varianceK}K Ahead` : `-$${Math.abs(v.varianceK)}K Behind Plan`}
                </div>
              </div>
              <div className="md:col-span-4 text-slate-600">
                <span className="font-semibold text-slate-800">Cause: </span>{v.cause}
              </div>
              <div className="md:col-span-3 text-slate-600">
                <span className="font-semibold text-slate-800">Action: </span>{v.correctiveAction}
                <div className="text-[11px] text-slate-400 mt-0.5">{v.owner} · {v.dueDate}</div>
              </div>
              <div className="md:col-span-2 text-right">
                <select
                  value={v.status}
                  onChange={(e) => updateVarianceStatus(v.id, e.target.value as typeof v.status)}
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium"
                >
                  <option value="Open">Open</option>
                  <option value="In progress">In progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            </div>
          ))}
        </div>
        <div className="p-4 border-t border-slate-200">
          <NarrativeAssistantBox
            payload={{
              sectionKey: 'variance-explanation',
              sectionTitle: 'Quarterly Value Realization Summary',
              facts: [
                { label: '12-Month Realized Value', value: `$${totalActual12M.toFixed(2)}M`, numericValues: [Number(totalActual12M.toFixed(2))] },
                { label: '12-Month Committed Value', value: `$${totalCommitted12M.toFixed(2)}M`, numericValues: [Number(totalCommitted12M.toFixed(2))] },
                { label: 'PM Variance', value: '-$90K', numericValues: [90] },
                { label: 'Early Alert Adoption', value: '55%', numericValues: [55] },
              ],
            }}
          />
        </div>
      </div>

      {/* Multi-Site Scale Case & Managed Services */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 border border-slate-200 rounded-lg p-5 space-y-3">
          <h2 className="text-sm font-semibold text-navy-900">
            Multi-Site Scale Case (Evidence-Based Expansion Using Reusable SparkMES Templates)
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Applying Cascade Ridge’s measured realization rate ({((totalActual12M / Math.max(0.01, totalCommitted12M)) * 100).toFixed(1)}% attainment) and deploying configurable SparkMES OEE & Historian packages cuts multi-site rollout engineering hours by ~40% per follow-on plant (mirroring Flexware’s multi-site Ignition deployments).
          </p>
          <div className="grid grid-cols-3 gap-3 text-xs pt-1">
            <div className="border border-slate-200 rounded p-3">
              <div className="text-slate-500">Cascade Ridge L2 Scale</div>
              <div className="font-data text-lg font-bold text-navy-900 mt-0.5">$0.65M/yr</div>
              <div className="text-[11px] text-slate-500">4-month deployment</div>
            </div>
            <div className="border border-slate-200 rounded p-3">
              <div className="text-slate-500">Plant 2 Full Replication</div>
              <div className="font-data text-lg font-bold text-value-700 mt-0.5">$2.10M/yr</div>
              <div className="text-[11px] text-slate-500">40% faster build vs. Site 1</div>
            </div>
            <div className="border border-slate-200 rounded p-3">
              <div className="text-slate-500">Plant 3 Replication</div>
              <div className="font-data text-lg font-bold text-value-700 mt-0.5">$1.85M/yr</div>
              <div className="text-[11px] text-slate-500">50% faster build vs. Site 1</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 border border-slate-200 rounded-lg p-5 space-y-3 bg-slate-50/40">
          <h2 className="text-sm font-semibold text-navy-900">
            Flexware Managed Services Sustainment Option
          </h2>
          <p className="text-xs text-slate-600">
            Protects realized gains from fading after hypercare: 24/7 Ignition/SparkMES support, monthly KPI drift audits, and quarterly value reviews.
          </p>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Monthly Managed Services Retainer</span>
              <span className="font-data font-bold text-navy-900">${state.managedServicesMonthlyK.toFixed(1)}K / mo</span>
            </div>
            <input
              type="range"
              min={5}
              max={18}
              step={0.5}
              value={state.managedServicesMonthlyK}
              onChange={(e) => setManagedServicesMonthlyK(Number(e.target.value))}
              className="w-full accent-navy-900"
            />
          </div>
          <div className="text-xs text-slate-600">
            Annualized sustainment cost: <span className="font-data font-semibold">${(state.managedServicesMonthlyK * 12).toFixed(0)}K/yr</span> — preserves <span className="font-data font-semibold text-value-700">${totalActual12M.toFixed(2)}M/yr</span> in realized operating gains ({((totalActual12M * 1000) / (state.managedServicesMonthlyK * 12)).toFixed(1)}× value-to-retainer coverage).
          </div>
        </div>
      </div>
    </div>
  );
};

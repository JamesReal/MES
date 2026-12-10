import React, { useState } from 'react';
import { useLever } from '../../context/LeverContext';
import { AboutScreenPanel } from '../shared/AboutScreenPanel';

export const Screen5Enablement: React.FC = () => {
  const { state } = useLever();
  const [goLiveChecks, setGoLiveChecks] = useState<Record<string, boolean>>({
    'UC-SMED-sop': true,
    'UC-SMED-screens': true,
    'UC-SMED-support': true,
    'UC-SMED-rollback': true,
    'UC-MES-sop': true,
    'UC-MES-screens': true,
    'UC-MES-support': false,
    'UC-MES-rollback': true,
    'UC-PM-sop': false,
    'UC-PM-screens': false,
    'UC-PM-support': false,
    'UC-PM-rollback': true,
  });

  const roles = ['Line Operators', 'Shift Leads', 'Maintenance Techs', 'Planners', 'Quality Techs', 'Plant Leadership'];
  const useCases = state.shortlist;

  const roleTotalHours = (role: string) =>
    state.trainingCells
      .filter((c) => c.role === role)
      .reduce((s, c) => s + c.hours, 0);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs font-medium text-slate-500">
          Screen 5 · Flexware Playbook Step 5: Deploy & Enable the Workforce
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
          Coordinate multidisciplinary Flexware/Client teams, role-based training, and line-side adoption targets
        </h1>
      </div>

      <AboutScreenPanel
        playbookStep="Step 5: Deploy & Enable the Workforce"
        flexwareService="Multidisciplinary Delivery (OT, Controls, SCADA, MES, Data Eng, Industrial AI)"
        whatFor="Ensures technology doesn’t sit unused after cutover by assigning clear Flexware-vs-Client engineering roles, training hours per operator role, and measurable adoption targets."
        whatToDo="Review discipline ownership across use cases, inspect role training hours feeding Screen 4 capacity, and verify pre-go-live operational checklists."
        decisionSupported="Go-live operational readiness sign-off for each Wave 1 and Wave 2 release."
      />

      {/* Multidisciplinary Deployment Team Map */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
          <h2 className="text-sm font-semibold text-navy-900">
            Multidisciplinary Deployment Team Map (Flexware Practice Integration)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-white text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Use Case</th>
                <th className="px-3 py-2.5 font-semibold">OT & Networking</th>
                <th className="px-3 py-2.5 font-semibold">Automation & Controls</th>
                <th className="px-3 py-2.5 font-semibold">SCADA / HMI</th>
                <th className="px-3 py-2.5 font-semibold">MES (SparkMES)</th>
                <th className="px-3 py-2.5 font-semibold">Data Eng / UNS</th>
                <th className="px-3 py-2.5 font-semibold">Industrial AI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.deploymentTeams.map((row) => (
                <tr key={row.useCaseId} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-medium text-navy-900">{row.useCaseName}</td>
                  {[row.otNetworking, row.automationControls, row.scada, row.mes, row.dataEngineering, row.industrialAi].map(
                    (owner, idx) => (
                      <td
                        key={idx}
                        className={`px-3 py-2.5 font-medium ${
                          owner === 'Flexware'
                            ? 'text-navy-900'
                            : owner === 'Shared'
                            ? 'text-value-700'
                            : owner === 'Client'
                            ? 'text-slate-600'
                            : 'text-slate-300'
                        }`}
                      >
                        {owner}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Training Matrix */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 flex flex-wrap justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-navy-900">Role-Based Workforce Training Matrix</h2>
            <p className="text-xs text-slate-500">Total hours per role feed directly into Screen 4 shift change-capacity planning</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-white text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Plant Role</th>
                {useCases.map((u) => (
                  <th key={u.id} className="px-3 py-2.5 font-semibold">
                    {u.name.split(' ').slice(0, 3).join(' ')}
                  </th>
                ))}
                <th className="px-4 py-2.5 font-semibold text-right">Total Hrs / Person</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roles.map((role) => (
                <tr key={role} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-semibold text-navy-900 whitespace-nowrap">{role}</td>
                  {useCases.map((u) => {
                    const cell = state.trainingCells.find((c) => c.role === role && c.useCaseId === u.id);
                    return (
                      <td key={u.id} className="px-3 py-2.5">
                        {cell && cell.level !== 'None' ? (
                          <div>
                            <div className="font-medium text-slate-800">{cell.level}</div>
                            <div className="text-[11px] text-slate-500">
                              {cell.format} · {cell.hours}h · {cell.targetDate}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="px-4 py-2.5 text-right font-data font-bold text-navy-900">
                    {roleTotalHours(role)} hrs
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Go-Live Checklists & Pre-Defined Adoption Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 border border-slate-200 rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold text-navy-900">Pre-Go-Live Readiness Checklists</h2>
          {[
            { id: 'UC-SMED', title: 'L3 SMED & Digital Checklists' },
            { id: 'UC-MES', title: 'SparkMES OEE & Downtime' },
            { id: 'UC-PM', title: 'L1 Predictive Maintenance' },
          ].map((grp) => (
            <div key={grp.id} className="border border-slate-200 rounded-md p-3 space-y-1.5 text-xs">
              <div className="font-semibold text-navy-900">{grp.title}</div>
              {[
                ['sop', 'Standard work & job aids updated at line'],
                ['screens', 'HMI/tablet screens tested on both shifts'],
                ['support', '24/7 support escalation posted on panel'],
                ['rollback', 'Manual fallback / rollback procedure agreed'],
              ].map(([k, lbl]) => {
                const key = `${grp.id}-${k}`;
                return (
                  <label key={key} className="flex items-center gap-2 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(goLiveChecks[key])}
                      onChange={(e) => setGoLiveChecks((prev) => ({ ...prev, [key]: e.target.checked }))}
                      className="rounded border-slate-300 accent-navy-900"
                    />
                    <span>{lbl}</span>
                  </label>
                );
              })}
            </div>
          ))}
        </div>

        <div className="lg:col-span-7 border border-slate-200 rounded-lg overflow-hidden">
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
            <h2 className="text-sm font-semibold text-navy-900">
              Pre-Defined Adoption Metrics (Tracked Post-Go-Live on Screen 6)
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {state.adoptionTargets.map((t) => (
              <div key={t.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-xs">
                <div>
                  <div className="font-medium text-slate-900">{t.metricName}</div>
                  <div className="text-[11px] text-slate-400">Linked to {t.useCaseId}</div>
                </div>
                <div className="text-right font-data shrink-0">
                  <div className="font-semibold text-value-700">Target ≥ {t.targetPct}%</div>
                  <div className="text-[11px] text-slate-500">Early M1–3: {t.actualEarlyPct}% → Current: {t.actualCurrentPct}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

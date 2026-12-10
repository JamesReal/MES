import React, { useState } from 'react';
import { CheckCircle2, FileSpreadsheet, ShieldAlert } from 'lucide-react';
import { useLever } from '../../context/LeverContext';
import { DeploymentChecklistItem, PilotCharter } from '../../types/lever';
import { exportSheetToExcel } from '../../utils/exporters';
import { AboutScreenPanel } from '../shared/AboutScreenPanel';
import { GlossaryTip } from '../shared/GlossaryTip';

export const Screen3Pilot: React.FC = () => {
  const { state, businessCase, updatePilot, applyPilotGateToModel, setActiveScreen } = useLever();
  const pilot = state.pilot;
  const [measuredPct, setMeasuredPct] = useState<number>(pilot.measuredDowntimeReductionPct);
  const [gateChoice, setGateChoice] = useState<PilotCharter['gateDecision']>(
    pilot.gateDecision === 'Pending' ? 'Scale' : pilot.gateDecision
  );
  const [gateNotes, setGateNotes] = useState<string>(
    pilot.gateNotes ||
      'Detected 4 of 4 bearing/chuck degradation precursors >= 28 hrs ahead with 1.4 false alarms/wk. Approved for Wave 2 scale.'
  );
  const [appliedFlash, setAppliedFlash] = useState(false);

  const completedChecks = pilot.checklist.filter((c) => c.status === 'Complete').length;
  const prodChecksPassed = Object.values(pilot.productionRelevance).filter(Boolean).length;

  const updateCheckStatus = (id: string, status: DeploymentChecklistItem['status']) => {
    updatePilot({
      checklist: pilot.checklist.map((c) => (c.id === id ? { ...c, status } : c)),
    });
  };

  const handleApplyGate = () => {
    applyPilotGateToModel(gateChoice, measuredPct, gateNotes);
    setAppliedFlash(true);
    setTimeout(() => setAppliedFlash(false), 3000);
  };

  const exportPilotExcel = () => {
    exportSheetToExcel('Cascade_Ridge_L1_Seamer_Pilot_Readiness.xlsx', [
      {
        name: 'Deployment Readiness',
        rows: pilot.checklist.map((c) => ({
          ID: c.id,
          Category: c.category,
          Requirement: c.requirement,
          Owner: c.owner,
          Status: c.status,
          Due_Date: c.dueDate,
          Notes: c.notes,
        })),
      },
      {
        name: 'Success Criteria',
        rows: pilot.successCriteria.map((sc) => ({
          ID: sc.id,
          Metric: sc.metric,
          Threshold: sc.targetThreshold,
          Linked_Assumption: sc.linkedAssumptionId,
          Actual_Result: sc.actualResult,
        })),
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Screen 3 · Flexware Playbook Step 3: Prove Solutions in Production-Relevant Conditions
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
            Harden the {pilot.durationWeeks}-week L1 Seamer pilot against IT/OT production rules before Day 1
          </h1>
        </div>
        <button
          type="button"
          onClick={exportPilotExcel}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-navy-900 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-value-700" />
          Export Pilot Checklist (.xlsx)
        </button>
      </div>

      <AboutScreenPanel
        playbookStep="Step 3: Prove Solutions in Production-Relevant Conditions"
        flexwareService="OT Network & Automation Engineering · Industrial Data Management"
        whatFor="Prevents the classic 'lab pilot fails in production' trap by aligning IT firewall rules, PLC tag maps, edge compute, and 24/7 support before testing."
        whatToDo="Verify the 4 production-relevance checks, update the 9-item deployment readiness checklist, and record Week-8 pilot results in the Go/No-Go gate."
        decisionSupported="Whether the L1 Seamer Predictive Maintenance pilot passes production rules and advances into Wave 2 scale."
      />

      {/* Charter & Production Relevance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 border border-slate-200 rounded-lg p-5 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-navy-900">{pilot.title}</h2>
              <div className="text-xs text-slate-500">
                <GlossaryTip term="Proof of concept">Proof of Concept</GlossaryTip> · {pilot.lineMachine} · {pilot.durationWeeks} Weeks
              </div>
            </div>
            <span className="font-data text-xs font-semibold text-navy-900">
              Gate: {pilot.gateDecision}
            </span>
          </div>

          <div className="rounded border border-slate-200 bg-slate-50/70 p-3.5 text-xs text-slate-700 leading-relaxed">
            <span className="font-semibold text-navy-900">Value Hypothesis Tested: </span>
            {pilot.valueHypothesis}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <div className="font-semibold text-slate-700 mb-1">Client Pilot Team</div>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                {pilot.clientTeam.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-semibold text-slate-700 mb-1">Flexware Delivery Team</div>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                {pilot.flexwareTeam.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="text-xs text-slate-600">
            <span className="font-semibold text-slate-700">Active End Users During Pilot: </span>
            {pilot.endUsers}
          </div>
        </div>

        <div className="lg:col-span-5 border border-slate-200 rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-navy-900">Production-Relevance Verification</h2>
            <span className="font-data text-xs font-semibold text-value-700">{prodChecksPassed} / 4 confirmed</span>
          </div>
          <p className="text-xs text-slate-500">
            Confirms the pilot runs under real plant constraints rather than curated historical CSV extracts.
          </p>
          <div className="space-y-2.5 pt-1">
            {(
              [
                ['liveDataNotHistorical', 'Streams live 1 Hz PLC & vibration tags (not historical extracts)'],
                ['normalShiftsAndOperators', 'Operated by normal Shift 1 & Shift 2 technicians (not engineers only)'],
                ['realProductMix', 'Runs across full can SKU & high-speed changeover mix'],
                ['realisticMachineToScreenPath', 'Uses production Sparkplug B → DMZ → Ignition UNS data path'],
              ] as [keyof typeof pilot.productionRelevance, string][]
            ).map(([key, label]) => (
              <label key={key} className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pilot.productionRelevance[key]}
                  onChange={(e) =>
                    updatePilot({
                      productionRelevance: {
                        ...pilot.productionRelevance,
                        [key]: e.target.checked,
                      },
                    })
                  }
                  className="mt-0.5 rounded border-slate-300 accent-navy-900"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* 9-Item IT/OT Deployment-Readiness Checklist */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-navy-900">
              IT/OT Deployment-Readiness Checklist (Solves the Whitepaper’s "IT Brought In Too Late" Failure)
            </h2>
            <p className="text-xs text-slate-500">
              Covers <GlossaryTip term="PLC">PLC</GlossaryTip> tag mapping, firewall rules, compute placement, change control, and 2 a.m. support
            </p>
          </div>
          <span className="font-data text-xs font-semibold text-navy-900">
            {completedChecks} / {pilot.checklist.length} Complete
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-white text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Category · Requirement</th>
                <th className="px-4 py-2.5 font-semibold">Owner</th>
                <th className="px-3 py-2.5 font-semibold">Due</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold">Engineering Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pilot.checklist.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-2.5 max-w-md">
                    <div className="font-medium text-slate-900">{item.requirement}</div>
                    <div className="text-[11px] text-slate-400">{item.id} · {item.category}</div>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 whitespace-nowrap">{item.owner}</td>
                  <td className="px-3 py-2.5 font-data text-slate-600 whitespace-nowrap">{item.dueDate}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <select
                      value={item.status}
                      onChange={(e) =>
                        updateCheckStatus(item.id, e.target.value as DeploymentChecklistItem['status'])
                      }
                      className={`rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium ${
                        item.status === 'Complete'
                          ? 'text-value-700'
                          : item.status === 'Blocked'
                          ? 'text-risk-600'
                          : 'text-slate-700'
                      }`}
                    >
                      <option value="Not started">Not started</option>
                      <option value="In progress">In progress</option>
                      <option value="Complete">Complete</option>
                      <option value="Blocked">Blocked</option>
                    </select>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{item.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quantified Success Criteria & Live Go / No-Go Gate */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 border border-slate-200 rounded-lg p-5 space-y-3">
          <h2 className="text-sm font-semibold text-navy-900">
            Quantified Pilot Success Criteria (Linked to Business Case)
          </h2>
          <div className="divide-y divide-slate-100">
            {pilot.successCriteria.map((sc) => (
              <div key={sc.id} className="py-2.5 text-xs space-y-1">
                <div className="flex justify-between font-semibold text-slate-800">
                  <span>{sc.metric}</span>
                  <span className="font-data text-navy-700">Linked: {sc.linkedAssumptionId}</span>
                </div>
                <div className="text-slate-600">Threshold: {sc.targetThreshold}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 border border-slate-200 rounded-lg p-5 space-y-4 bg-slate-50/40">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-navy-900">
              Week-8 Go / No-Go Gate (Updates Screen 2 Business Case Live)
            </h2>
            <span className="font-data text-xs text-slate-600">Program NPV: ${businessCase.npvM.toFixed(2)}M</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Measured L1 Downtime Reduction (%)
              </label>
              <input
                type="number"
                min={0}
                max={60}
                value={measuredPct}
                onChange={(e) => setMeasuredPct(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 font-data text-xs"
              />
              <div className="mt-1 text-[11px] text-slate-500">
                Baseline assumption A-009 is 30% ($450K/yr). Changing this rescales A-010 automatically.
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Gate Recommendation
              </label>
              <select
                value={gateChoice}
                onChange={(e) => setGateChoice(e.target.value as PilotCharter['gateDecision'])}
                className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium"
              >
                <option value="Scale">Scale to Wave 2 Production</option>
                <option value="Extend">Extend Pilot 4 Weeks</option>
                <option value="Stop">Stop — Do Not Scale ($0 Wave 2)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Gate Evidence & Steering Note
            </label>
            <textarea
              rows={2}
              value={gateNotes}
              onChange={(e) => setGateNotes(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleApplyGate}
              className="rounded-md bg-navy-900 px-4 py-2 text-xs font-medium text-white hover:bg-navy-800 whitespace-nowrap shrink-0"
            >
              Record Gate Result & Update Business Case
            </button>
            {appliedFlash && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-value-700">
                <CheckCircle2 className="h-4 w-4" /> Updated A-009/A-010 & Screen 2 NPV!
              </span>
            )}
            {pilot.gateDecision === 'Stop' && (
              <button
                type="button"
                onClick={() => setActiveScreen('screen-2')}
                className="inline-flex items-center gap-1 text-xs font-medium text-risk-600 underline"
              >
                <ShieldAlert className="h-3.5 w-3.5" /> Inspect $0 PM Impact on Screen 2
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

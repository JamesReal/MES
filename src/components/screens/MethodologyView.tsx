import React from 'react';

export const MethodologyView: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="text-xs font-medium text-slate-500">Advisory Methodology & Flexware Playbook Alignment</div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
          How Lever turns plant-floor telemetry and P&L economics into finance-backed execution
        </h1>
      </div>

      <div className="border border-slate-200 rounded-lg p-5 space-y-3 text-xs leading-relaxed text-slate-700">
        <h2 className="text-sm font-semibold text-navy-900">1. Flexware Innovation’s Six-Step Strategy-to-Execution Playbook</h2>
        <p>
          Built around Flexware Innovation’s 2026 whitepaper <em>Closing the Gap Between Strategy and Execution</em>, Lever organizes an entire advisory engagement into six disciplined stages: (1) broad opportunity identification against a target ISA-95 reference architecture, (2) feasibility screening before deep financial modeling, (3) production-hardened pilots built to survive IT/OT governance, (4) a 12-month gated roadmap weighted 50% People / 30% Technology / 20% Value, (5) multidisciplinary workforce enablement, and (6) post-go-live KPI and value realization tracking.
        </p>
        <p className="text-slate-500">
          Reference Flexware capabilities embedded in the workflow: <strong>SparkMES</strong> (Ignition-based OEE, downtime, traceability), <strong>SparkSCADA</strong>, <strong>LIFT</strong> intralogistics orchestration, <strong>Acumence</strong>, four structured <strong>Engineering Assessments</strong> (Functional Spec, OT Network, Automation Layer, Risk & Safety), and ongoing <strong>Managed Services</strong>.
        </p>
      </div>

      <div className="border border-slate-200 rounded-lg p-5 space-y-3 text-xs leading-relaxed text-slate-700">
        <h2 className="text-sm font-semibold text-navy-900">2. The Capacity-vs-Demand Dollarization Rule</h2>
        <p>
          The most common reason plant controllers reject Smart Manufacturing business cases is pricing every saved minute at unit contribution margin. Lever enforces two separate formulas:
        </p>
        <div className="rounded bg-slate-50 border border-slate-200 p-3 font-data text-[11px] text-slate-800 space-y-1">
          <div>Capacity-Constrained Line: Value = min(Freed Minutes × Good Units/Min, Unmet Demand) × Contribution Margin</div>
          <div>Demand-Constrained Line:   Value = (Freed Minutes / 60) × Crew Size × Overtime Rate + Avoided Energy/Maint.</div>
        </div>
        <p>
          For Cascade Ridge Beverage Co., L3 Variety Pack is capacity-constrained only during the 126-day summer peak (126,000 unmet cases), yielding $1.27M/yr defensible value for SMED instead of the $5.69M naive claim.
        </p>
      </div>

      <div className="border border-slate-200 rounded-lg p-5 space-y-3 text-xs leading-relaxed text-slate-700">
        <h2 className="text-sm font-semibold text-navy-900">3. Risk Discipline: Double-Counting, Sensitivity & Monte Carlo</h2>
        <p>
          When multiple initiatives pull the same operational lever (such as SparkMES and L1 Predictive Maintenance both claiming L1 unplanned downtime savings), Lever flags the pair and applies an explicit overlap discount. Five-year NPV, IRR, and Payback Month are stress-tested across 8 tornado parameters and 5,000 fixed-seed triangular Monte Carlo trials to expose P10/P50/P90 confidence bands.
        </p>
      </div>
    </div>
  );
};

import React, { useMemo } from 'react';
import { ArrowRight, Play, RotateCcw } from 'lucide-react';
import { useLever } from '../../context/LeverContext';
import { buildWalkthroughSteps } from '../../data/walkthroughSteps';
import { computeSMEDWorkedExample } from '../../engine/calculations';

export const DemoGuideView: React.FC = () => {
  const { state, banner, businessCase, openWalkthrough, resetToBaseline } = useLever();

  const smed = useMemo(
    () => computeSMEDWorkedExample(state.assumptions, state.financials, state.l3ConstraintMode),
    [state.assumptions, state.financials, state.l3ConstraintMode]
  );

  const steps = useMemo(
    () => buildWalkthroughSteps(banner, businessCase, smed),
    [banner, businessCase, smed]
  );

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Presenter Script · 3-Minute Hiring Team & Executive Walkthrough
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
            Eight guided beats connecting Cascade Ridge’s plant floor to Finance-validated ROI
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={resetToBaseline}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Baseline First
          </button>
          <button
            type="button"
            onClick={() => openWalkthrough(0)}
            className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-4 py-2 text-xs font-medium text-white hover:bg-navy-800 whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            Launch Presenter Dock (Beat 1)
          </button>
        </div>
      </div>

      {/* Live Key Numbers Prep Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border border-slate-200 rounded-lg bg-slate-50/70 p-4 text-xs">
        <div>
          <div className="font-semibold text-navy-900">Value Funnel Story</div>
          <p className="mt-1 text-slate-600 font-data">
            ${banner.valueIdentifiedM.toFixed(1)}M → ${banner.feasibleValueM.toFixed(1)}M → ${banner.financeValidatedValueM.toFixed(2)}M → ${banner.valueRealizedToDateM.toFixed(2)}M
          </p>
        </div>
        <div>
          <div className="font-semibold text-navy-900">The Controller Moment (Screen 2)</div>
          <p className="mt-1 text-slate-600 font-data">
            Naive ${(smed.naiveAnnualDollars / 1e6).toFixed(2)}M vs. Defensible ${(smed.defensibleAnnualDollars / 1e6).toFixed(2)}M (Fin: ${(smed.financeValidatedDollars / 1e6).toFixed(2)}M)
          </p>
        </div>
        <div>
          <div className="font-semibold text-navy-900">How Presenter Dock Works</div>
          <p className="mt-1 text-slate-600">
            Clicking any beat below jumps straight to that screen and tab while keeping a compact cue card pinned bottom-right.
          </p>
        </div>
      </div>

      {/* 8 Walkthrough Beats */}
      <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
        {steps.map((s, idx) => (
          <div key={s.stepNumber} className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-data font-semibold text-navy-900">
                  {String(s.stepNumber).padStart(2, '0')}
                </span>
                <span>·</span>
                <span className="font-data">{s.timing}</span>
              </div>
              <h2 className="text-sm font-semibold text-navy-900">{s.title}</h2>
              <div className="text-[11px] text-slate-500">{s.screenLabel}</div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => openWalkthrough(idx)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-navy-900 hover:bg-slate-50 whitespace-nowrap"
                >
                  Jump to Beat {s.stepNumber}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 text-xs space-y-1.5">
              <div className="font-semibold text-slate-700">What to Click / Show</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-600 leading-relaxed">
                {s.whatToClick.map((c, cIdx) => (
                  <li key={cIdx}>{c}</li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 text-xs space-y-2">
              <div className="font-semibold text-slate-700">Presenter Cue</div>
              <p className="text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded p-3">
                {s.talkingPoint}
              </p>
              <div className="text-[11px] text-slate-500">
                Demonstrates: {s.postingSignal}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

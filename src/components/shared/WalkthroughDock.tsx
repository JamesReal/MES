import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, List, Minimize2, Maximize2, X } from 'lucide-react';
import { useLever } from '../../context/LeverContext';
import { buildWalkthroughSteps } from '../../data/walkthroughSteps';
import { computeSMEDWorkedExample } from '../../engine/calculations';

export const WalkthroughDock: React.FC = () => {
  const {
    state,
    banner,
    businessCase,
    walkthroughOpen,
    walkthroughStep,
    closeWalkthrough,
    goToWalkthroughStep,
    setActiveScreen,
  } = useLever();
  const [minimized, setMinimized] = useState(false);

  const smed = useMemo(
    () => computeSMEDWorkedExample(state.assumptions, state.financials, state.l3ConstraintMode),
    [state.assumptions, state.financials, state.l3ConstraintMode]
  );

  const steps = useMemo(
    () => buildWalkthroughSteps(banner, businessCase, smed),
    [banner, businessCase, smed]
  );

  if (!walkthroughOpen) return null;

  const current = steps[walkthroughStep] ?? steps[0];

  if (minimized) {
    return (
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 shadow-lg no-print">
        <span className="font-data text-xs font-semibold text-navy-900">
          Demo Beat {current.stepNumber}/8
        </span>
        <span className="text-xs text-slate-600 truncate max-w-[180px]">{current.title}</span>
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="p-1 text-slate-500 hover:text-navy-900"
          aria-label="Expand walkthrough dock"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={closeWalkthrough}
          className="p-1 text-slate-400 hover:text-slate-700"
          aria-label="Close walkthrough dock"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Interactive Walkthrough Presenter Dock"
      className="fixed bottom-4 right-4 z-40 w-[390px] max-w-[calc(100vw-2rem)] rounded-lg border border-slate-300 bg-white shadow-xl no-print"
    >
      <div className="flex items-center justify-between border-b border-slate-200 bg-navy-900 px-4 py-2.5 text-white rounded-t-lg">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-data font-semibold">Beat {current.stepNumber} of {steps.length}</span>
          <span className="text-slate-300">·</span>
          <span className="font-data text-slate-200">{current.timing}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveScreen('demo-guide')}
            className="p-1 text-slate-200 hover:text-white"
            title="Open full 8-beat guide"
            aria-label="Open full demo guide"
          >
            <List className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setMinimized(true)}
            className="p-1 text-slate-200 hover:text-white"
            title="Minimize"
            aria-label="Minimize walkthrough dock"
          >
            <Minimize2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={closeWalkthrough}
            className="p-1 text-slate-200 hover:text-white"
            title="Close"
            aria-label="Close walkthrough dock"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-3 text-xs">
        <div>
          <div className="text-[11px] text-slate-500">{current.screenLabel}</div>
          <h3 className="mt-0.5 text-sm font-semibold text-navy-900">{current.title}</h3>
        </div>

        <div className="space-y-1">
          <div className="font-semibold text-slate-700">Click / Demonstrate:</div>
          <ul className="list-disc pl-4 space-y-0.5 text-slate-600 leading-relaxed">
            {current.whatToClick.map((c, idx) => (
              <li key={idx}>{c}</li>
            ))}
          </ul>
        </div>

        <div className="rounded border border-slate-200 bg-slate-50 p-2.5 text-slate-700 leading-relaxed">
          {current.talkingPoint}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={walkthroughStep === 0}
            onClick={() => goToWalkthroughStep(walkthroughStep - 1)}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </button>

          <div className="flex items-center gap-1">
            {steps.map((st, idx) => (
              <button
                key={st.stepNumber}
                type="button"
                onClick={() => goToWalkthroughStep(idx)}
                className={`h-5 w-5 rounded font-data text-[10px] font-medium ${
                  idx === walkthroughStep
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st.stepNumber}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={walkthroughStep === steps.length - 1}
            onClick={() => goToWalkthroughStep(walkthroughStep + 1)}
            className="inline-flex items-center gap-1 rounded bg-navy-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

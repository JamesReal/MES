import React from 'react';
import { Calculator, X } from 'lucide-react';
import { useLever } from '../../context/LeverContext';
import { DerivationInfo } from '../../types/lever';

export const DerivationTrigger: React.FC<{
  derivation: DerivationInfo;
  label?: string;
  className?: string;
}> = ({ derivation, label = 'Show derivation', className = '' }) => {
  const { openDerivation } = useLever();
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        openDerivation(derivation);
      }}
      className={`inline-flex items-center gap-1 text-[11px] font-medium text-navy-700 hover:text-navy-950 underline decoration-dotted underline-offset-2 whitespace-nowrap shrink-0 ${className}`}
      title="Inspect formula, inputs, and assumption IDs"
    >
      <Calculator className="h-3 w-3 shrink-0" />
      <span>{label}</span>
    </button>
  );
};

export const DerivationDrawer: React.FC = () => {
  const { activeDerivation, closeDerivation } = useLever();
  if (!activeDerivation) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/25 backdrop-blur-[1px]">
      <div
        className="relative flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl"
        role="dialog"
        aria-label="Calculation derivation"
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <div className="text-xs font-medium text-slate-500">Audit Trail & Formula Derivation</div>
            <h3 className="mt-0.5 text-base font-semibold text-navy-900">{activeDerivation.title}</h3>
          </div>
          <button
            type="button"
            onClick={closeDerivation}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close derivation panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="border border-slate-200 bg-slate-50 rounded-lg p-4">
            <div className="text-xs text-slate-500">Computed Result</div>
            <div className="mt-1 font-data text-2xl font-semibold text-navy-900">
              {activeDerivation.valueFormatted}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-700 mb-1.5">Formula</div>
            <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 font-data text-xs text-slate-800 leading-relaxed">
              {activeDerivation.formula}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-700 mb-2">Traceable Inputs</div>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
              {activeDerivation.inputs.map((inp, idx) => (
                <div key={idx} className="px-3.5 py-2.5 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-medium text-slate-800">{inp.label}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      Source: {inp.source}
                      {inp.assumptionId ? ` · ID: ${inp.assumptionId}` : ''}
                    </div>
                  </div>
                  <div className="font-data text-xs font-semibold text-navy-900 text-right shrink-0">
                    {inp.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {activeDerivation.note && (
            <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-600">
              <span className="font-semibold text-navy-900">Advisory note: </span>
              {activeDerivation.note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

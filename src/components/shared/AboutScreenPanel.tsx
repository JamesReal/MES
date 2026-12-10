import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Info } from 'lucide-react';

interface AboutScreenPanelProps {
  playbookStep: string;
  flexwareService: string;
  whatFor: string;
  whatToDo: string;
  decisionSupported: string;
}

export const AboutScreenPanel: React.FC<AboutScreenPanelProps> = ({
  playbookStep,
  flexwareService,
  whatFor,
  whatToDo,
  decisionSupported,
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mb-6 border border-slate-200 bg-slate-50/70 rounded-lg">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-medium text-slate-700 hover:text-navy-900 transition-colors"
      >
        <span className="flex items-center gap-2">
          <Info className="h-3.5 w-3.5 text-navy-900 shrink-0" />
          <span className="font-semibold text-navy-900">About this screen</span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-600">{playbookStep}</span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-500">Flexware service: {flexwareService}</span>
        </span>
        <span className="flex items-center gap-1 text-slate-500 whitespace-nowrap shrink-0">
          {expanded ? 'Hide brief' : 'Read brief'}
          {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </span>
      </button>
      {expanded && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-200 bg-white px-4 py-3.5 text-xs leading-relaxed text-slate-600 rounded-b-lg">
          <div>
            <div className="font-semibold text-navy-900 mb-1">What this screen is for</div>
            <p>{whatFor}</p>
          </div>
          <div>
            <div className="font-semibold text-navy-900 mb-1">What to do here</div>
            <p>{whatToDo}</p>
          </div>
          <div>
            <div className="font-semibold text-navy-900 mb-1">Decision it supports</div>
            <p>{decisionSupported}</p>
          </div>
        </div>
      )}
    </div>
  );
};

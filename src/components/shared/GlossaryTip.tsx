import React, { useState } from 'react';
import { findGlossaryTerm } from '../../data/glossary';

interface GlossaryTipProps {
  term: string;
  children?: React.ReactNode;
}

export const GlossaryTip: React.FC<GlossaryTipProps> = ({ term, children }) => {
  const [open, setOpen] = useState(false);
  const entry = findGlossaryTerm(term);

  if (!entry) {
    return <span>{children ?? term}</span>;
  }

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline border-b border-dotted border-slate-400 text-inherit hover:border-navy-900 hover:text-navy-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-900/40"
        aria-label={`Glossary definition for ${entry.term}`}
      >
        {children ?? term}
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-50 mb-2 w-72 -translate-x-1/2 rounded-md border border-slate-200 bg-white p-3 text-left text-xs leading-relaxed text-slate-700 shadow-lg"
        >
          <span className="block font-semibold text-navy-900">
            {entry.term}
            <span className="ml-1.5 font-normal text-slate-400">· {entry.category}</span>
          </span>
          <span className="mt-1 block text-slate-600">{entry.definition}</span>
        </span>
      )}
    </span>
  );
};

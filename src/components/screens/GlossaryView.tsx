import React, { useMemo, useState } from 'react';
import { GLOSSARY_TERMS } from '../../data/glossary';
import { GlossaryTerm } from '../../types/lever';

export const GlossaryView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<'All' | GlossaryTerm['category']>('All');

  const filtered = useMemo(() => {
    return GLOSSARY_TERMS.filter((g) => {
      if (cat !== 'All' && g.category !== cat) return false;
      if (
        query.trim() &&
        !`${g.term} ${g.aliases?.join(' ') ?? ''} ${g.definition}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [query, cat]);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">Reference Glossary ({GLOSSARY_TERMS.length} Terms)</div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
            Plain-language definitions across plant operations, OT/MES systems, and corporate finance
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search glossary..."
            className="rounded border border-slate-300 px-3 py-1.5 text-xs w-48"
          />
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value as typeof cat)}
            className="rounded border border-slate-300 px-3 py-1.5 text-xs bg-white"
          >
            <option value="All">All Categories</option>
            <option value="Plant & Operations">Plant & Operations</option>
            <option value="Systems & Technology">Systems & Technology</option>
            <option value="Financial & Consulting">Financial & Consulting</option>
          </select>
        </div>
      </div>

      <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
        {filtered.map((item) => (
          <div key={item.term} className="px-5 py-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
            <div className="md:col-span-4">
              <div className="font-semibold text-navy-900">{item.term}</div>
              <div className="text-[11px] text-slate-400">
                {item.category}
                {item.aliases?.length ? ` · ${item.aliases.join(', ')}` : ''}
              </div>
            </div>
            <div className="md:col-span-8 text-slate-700 leading-relaxed">{item.definition}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

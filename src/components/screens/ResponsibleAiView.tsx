import React, { useEffect, useState } from 'react';
import { useLever } from '../../context/LeverContext';

export const ResponsibleAiView: React.FC = () => {
  const { state, toggleAiEnabled } = useLever();
  const [health, setHealth] = useState<{ geminiConfigured?: boolean; model?: string } | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setHealth(d))
      .catch(() => setHealth({ geminiConfigured: false }));
  }, []);

  const guardrails = [
    {
      title: '1. The AI never creates or changes a number',
      desc: 'All OEE, NPV, IRR, Monte Carlo, and realization math lives strictly in the deterministic calculation engine. The assistant only receives computed figures and their assumption IDs.',
    },
    {
      title: '2. Automatic post-generation number check',
      desc: 'Every generated paragraph is parsed by deterministic code comparing every currency, percentage, and integer token against the allowed model outputs. Any unmatched figure highlights and blocks approval.',
    },
    {
      title: '3. Mandatory human approval before client export',
      desc: 'No AI draft enters an executive readout or SOW without explicit human approval logged with reviewer name and timestamp.',
    },
    {
      title: '4. Data minimization',
      desc: 'Only scoped summary metrics for the active paragraph are sent to the server endpoint—never raw MES production tables or client stakeholder directories.',
    },
    {
      title: '5. Enterprise client data handling',
      desc: 'All Cascade Ridge data in this studio is synthetic. In live client engagements, advisory teams run under zero-data-retention enterprise agreements with explicit client sign-off and a single-click AI off-switch.',
    },
    {
      title: '6. Full deterministic fallback',
      desc: 'Turning off the AI assistant—or running in an offline environment without an API key—switches every "Draft" action seamlessly to verified deterministic templates.',
    },
  ];

  const drafts = Object.values(state.narrativeDrafts);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">Responsible AI Governance & Guardrails</div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
            Generative AI drafts client prose; deterministic math owns every number
          </h1>
        </div>
        <button
          type="button"
          onClick={() => toggleAiEnabled(!state.aiEnabled)}
          className={`rounded-md px-4 py-2 text-xs font-medium border transition-colors ${
            state.aiEnabled
              ? 'border-navy-900 bg-navy-900 text-white'
              : 'border-slate-300 bg-white text-slate-700'
          }`}
        >
          {state.aiEnabled ? 'AI Assistant: Enabled (with Fallback)' : 'AI Assistant: Disabled (Templates Only)'}
        </button>
      </div>

      <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 text-xs text-slate-700 flex flex-wrap justify-between gap-2">
        <span>
          Server Proxy Status:{' '}
          <strong className={health?.geminiConfigured ? 'text-value-700' : 'text-caution-700'}>
            {health?.geminiConfigured ? 'Gemini Connected (gemini-4-hydrogen)' : 'Template Fallback Ready (No Key Configured)'}
          </strong>
        </span>
        <span className="text-slate-500">Zero client-side API keys · Strict numeric verification gate</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {guardrails.map((g) => (
          <div key={g.title} className="border border-slate-200 rounded-lg p-4 space-y-1.5 text-xs">
            <div className="font-semibold text-navy-900">{g.title}</div>
            <p className="text-slate-600 leading-relaxed">{g.desc}</p>
          </div>
        ))}
      </div>

      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold text-navy-900">
          Human Approval Audit Log ({drafts.length} drafted sections)
        </div>
        {drafts.length === 0 ? (
          <div className="p-5 text-xs text-slate-500">
            No sections approved yet in this session. Use "Draft with AI" or "Use Verified Template" on Screen 2, Screen 6, or Deliverables to test the numeric verification gate.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {drafts.map((d) => (
              <div key={d.sectionKey} className="px-5 py-3 text-xs space-y-1">
                <div className="flex justify-between font-semibold text-navy-900">
                  <span>{d.sectionKey} · {d.mode === 'gemini' ? 'Gemini AI' : 'Deterministic Template'}</span>
                  <span className={d.verifiedNumbers ? 'text-value-700' : 'text-risk-600'}>
                    {d.verifiedNumbers ? 'Numbers Verified' : `Blocked (${d.unmatchedNumbers.join(', ')})`}
                  </span>
                </div>
                <p className="text-slate-600">{d.text}</p>
                {d.approvedBy && (
                  <div className="text-[11px] text-slate-400">
                    Approved by {d.approvedBy} at {d.approvedAt}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

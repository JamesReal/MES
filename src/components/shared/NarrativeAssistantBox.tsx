import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, FileText, Sparkles } from 'lucide-react';
import { useLever } from '../../context/LeverContext';
import { NarrativePayload, verifyNarrativeNumbers } from '../../engine/narrativeGuardrails';

interface NarrativeAssistantBoxProps {
  payload: NarrativePayload;
  defaultText?: string;
  onApprovedText?: (text: string) => void;
}

export const NarrativeAssistantBox: React.FC<NarrativeAssistantBoxProps> = ({
  payload,
  defaultText = '',
  onApprovedText,
}) => {
  const { state, saveNarrativeDraft } = useLever();
  const saved = state.narrativeDrafts[payload.sectionKey];
  const [text, setText] = useState<string>(saved?.text ?? defaultText);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modeUsed, setModeUsed] = useState<'gemini' | 'template'>(saved?.mode ?? 'template');
  const [approverName, setApproverName] = useState('James Real');

  const allowedNumbers = payload.facts.flatMap((f) => f.numericValues);
  const audit = text.trim() ? verifyNarrativeNumbers(text, allowedNumbers) : { valid: true, unmatchedNumbers: [], checkedTokens: [] };

  const requestDraft = async (requestedMode: 'gemini' | 'template') => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/narrative/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload, mode: requestedMode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Narrative service unavailable.');
        return;
      }
      setText(data.text);
      setModeUsed(data.mode);
      saveNarrativeDraft({
        sectionKey: payload.sectionKey,
        text: data.text,
        mode: data.mode,
        verifiedNumbers: data.verifiedNumbers,
        unmatchedNumbers: data.unmatchedNumbers,
      });
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Network error calling narrative service.');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = () => {
    if (!audit.valid || !text.trim()) return;
    saveNarrativeDraft({
      sectionKey: payload.sectionKey,
      text,
      mode: modeUsed,
      verifiedNumbers: true,
      unmatchedNumbers: [],
      approvedBy: approverName.trim() || 'Advisor',
      approvedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    onApprovedText?.(text);
  };

  return (
    <div className="border border-slate-200 rounded-lg bg-slate-50/50 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-navy-900">
            Narrative Assistant · {payload.sectionTitle}
          </div>
          <div className="text-[11px] text-slate-500">
            Receives only computed section metrics & assumption IDs · Numeric guardrail active
          </div>
        </div>
        <div className="flex items-center gap-2">
          {state.aiEnabled && (
            <button
              type="button"
              disabled={loading}
              onClick={() => requestDraft('gemini')}
              className="inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {loading ? 'Drafting...' : 'Draft with AI'}
            </button>
          )}
          <button
            type="button"
            disabled={loading}
            onClick={() => requestDraft('template')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <FileText className="h-3.5 w-3.5" />
            Use Verified Template
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center justify-between gap-3 rounded-md border border-risk-600/30 bg-risk-50 px-3 py-2 text-xs text-risk-600">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => requestDraft('template')}
            className="font-semibold underline whitespace-nowrap shrink-0"
          >
            Fill Template Instead
          </button>
        </div>
      )}

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder="Click 'Draft with AI' or 'Use Verified Template' to compose grounded prose..."
        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-800 focus:border-navy-900 focus:outline-none"
      />

      {text.trim() && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          {audit.valid ? (
            <span className="inline-flex items-center gap-1.5 text-value-700 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              Number Check Passed ({audit.checkedTokens.length} figure{audit.checkedTokens.length === 1 ? '' : 's'} verified against model)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-risk-600 font-medium">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              Approval blocked — unmatched figures detected: {audit.unmatchedNumbers.join(', ')}
            </span>
          )}

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={approverName}
              onChange={(e) => setApproverName(e.target.value)}
              aria-label="Approver name"
              className="w-28 rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700"
            />
            <button
              type="button"
              disabled={!audit.valid}
              onClick={handleApprove}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-navy-900 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            >
              Approve for Deliverables
            </button>
          </div>
        </div>
      )}

      {saved?.approvedBy && (
        <div className="text-[11px] text-slate-500">
          Approved by <span className="font-medium text-slate-700">{saved.approvedBy}</span> at {saved.approvedAt} · Source: {saved.mode === 'gemini' ? 'Gemini AI (Verified)' : 'Deterministic Template'}
        </div>
      )}
    </div>
  );
};

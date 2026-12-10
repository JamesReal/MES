import React, { useMemo, useState } from 'react';
import { Download, FileText, Presentation } from 'lucide-react';
import { useLever } from '../../context/LeverContext';
import {
  computeFunnel,
  computeReadiness,
  computeSMEDWorkedExample,
  getDynamicShortlist,
  runMonteCarlo,
} from '../../engine/calculations';
import {
  exportExecutivePowerPoint,
  exportSowDocx,
  exportSteeringPreReadPdf,
} from '../../utils/exporters';
import { NarrativeAssistantBox } from '../shared/NarrativeAssistantBox';

export const DeliverablesView: React.FC = () => {
  const { state, banner, businessCase } = useLever();
  const [selectedSlide, setSelectedSlide] = useState(0);
  const [downloading, setDownloading] = useState<string | null>(null);

  const smed = useMemo(
    () => computeSMEDWorkedExample(state.assumptions, state.financials, state.l3ConstraintMode),
    [state.assumptions, state.financials, state.l3ConstraintMode]
  );
  const funnel = useMemo(
    () => computeFunnel(state.ideas, state.feasibilityThreshold, state.shortlist.length),
    [state.ideas, state.feasibilityThreshold, state.shortlist.length]
  );
  const mc = useMemo(() => runMonteCarlo(state, 5000, 20261210), [state]);
  const readiness = useMemo(() => computeReadiness(state.readinessQuestions), [state.readinessQuestions]);
  const shortlist = useMemo(() => getDynamicShortlist(state), [state]);

  const slides = [
    {
      num: 1,
      title: `Cascade Ridge can unlock $${businessCase.modeledAnnualNetM.toFixed(2)}M/yr ($${businessCase.npvM.toFixed(2)}M NPV) with $${businessCase.financeValidatedAnnualNetM.toFixed(2)}M/yr already Finance-validated`,
      body: `Out of $${banner.valueIdentifiedM.toFixed(1)}M/yr identified, $${banner.feasibleValueM.toFixed(1)}M/yr passed engineering feasibility, and $${businessCase.financeValidatedAnnualNetM.toFixed(2)}M/yr is already signed off or adjusted by Marcus Vance. Decision requested: approve Wave 1 ($1.13M CapEx) through Gate 2.`,
      notes: 'Open on the shrinking 4-number funnel. Emphasize discipline over hype.',
    },
    {
      num: 2,
      title: `Packaging OEE averages 56% across L1–L3, with L3 changeovers alone costing $${(smed.defensibleAnnualDollars / 1e6).toFixed(2)}M/yr`,
      body: 'L1 Cans = 62.0% OEE (seamer jams), L2 Bottles = 58.0% OEE (labeler micro-stops), L3 Variety Pack = 49.0% OEE (4× 75-min changeovers/day).',
      notes: 'Tie plant-floor loss hours directly to peak-summer unmet demand.',
    },
    {
      num: 3,
      title: `Every dollar links to Cascade Ridge's $28M EBITDA P&L via the Capacity-vs-Demand rule`,
      body: smed.explanationSentence,
      notes: 'Walk through $5.69M naive vs. $1.27M defensible vs. $0.88M Finance-validated.',
    },
    {
      num: 4,
      title: `Feasibility screening narrowed ${funnel.totalIdeas} ideas to ${funnel.feasibleIdeas} deployable use cases before financial modeling`,
      body: `${funnel.totalIdeas} brainstormed → ${funnel.inScopeIdeas} in-scope → ${funnel.feasibleIdeas} feasible (${funnel.parkedIdeas} parked behind OT Network, Automation, and Data gaps mapped to Flexware Engineering Assessments).`,
      notes: 'Point out parked ideas create structured follow-on engineering assessment scope.',
    },
    {
      num: 5,
      title: `5-Year NPV ranges from $${mc.p10M.toFixed(2)}M (P10) to $${mc.p90M.toFixed(2)}M (P90) with Payback in Month ${businessCase.paybackMonth}`,
      body: `Modeled NPV $${businessCase.npvM.toFixed(2)}M · Finance-Validated NPV $${businessCase.financeValidatedNpvM.toFixed(2)}M · IRR ${businessCase.irrPct.toFixed(1)}% · P(NPV < 0) = ${mc.probBelowZeroPct.toFixed(1)}%.`,
      notes: 'Confirm the business case clears the 10% WACC hurdle even under Controller counter-values.',
    },
    {
      num: 6,
      title: `Readiness scores ${readiness.overallScore.toFixed(2)}/5.0 (50% People, 30% Tech, 20% Value) with targeted IT & frontline mitigations`,
      body: 'Key gaps: Historian/UNS (0 today) and Maintenance alert trust (2/5). Mitigated via Month-1 Historian rollout, Controller pre-reads, and pilot Power Users.',
      notes: 'Reference Flexware whitepaper 50/30/20 rule.',
    },
    {
      num: 7,
      title: '12-month gated roadmap sequences Historian & quick wins before Wave 2 AI and avoids ERP peak months',
      body: 'Wave 1 (M1–M6): Historian/UNS, L3 SMED, SparkMES, L1 Fill-Weight. Wave 2 (M7–M12): L1 Predictive Maint & CIP after pilot and ERP gates.',
      notes: 'Review Gates 1–4 and SME capacity.',
    },
    {
      num: 8,
      title: 'Decision Requested: Authorize Wave 1 CapEx ($1.13M) and Flexware Execution SOW through Gate 2',
      body: 'Approve Wave 1 funding, sign off on L1 Seamer pilot IT/OT firewall rules, and confirm Controller & Plant Manager as Gate 2 value co-owners.',
      notes: 'Close with Monday kickoff date.',
    },
  ];

  const runExport = async (kind: 'pptx' | 'pdf' | 'docx') => {
    setDownloading(kind);
    try {
      if (kind === 'pptx') await exportExecutivePowerPoint(state, banner, businessCase);
      if (kind === 'pdf') await exportSteeringPreReadPdf(state, banner, businessCase);
      if (kind === 'docx') await exportSowDocx(state, businessCase);
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs font-medium text-slate-500">
          Deliverable Studio · Single-Source-of-Truth Document Generators
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
          Generate Executive Readout (.pptx), Steering Pre-Read (.pdf), and Execution SOW (.docx) from one live model
        </h1>
      </div>

      {/* Three Deliverable Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border border-slate-200 rounded-lg p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <Presentation className="h-4 w-4 text-navy-900" />
              1. Executive Readout (8 Slides)
            </div>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              Situation–Complication–Resolution PowerPoint deck with full-sentence takeaway titles and speaker notes.
            </p>
          </div>
          <button
            type="button"
            disabled={downloading === 'pptx'}
            onClick={() => runExport('pptx')}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-navy-900 px-4 py-2 text-xs font-medium text-white hover:bg-navy-800 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {downloading === 'pptx' ? 'Generating .pptx...' : 'Download PowerPoint (.pptx)'}
          </button>
        </div>

        <div className="border border-slate-200 rounded-lg p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <FileText className="h-4 w-4 text-navy-900" />
              2. Steering Pre-Read (2 Pages)
            </div>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              Dense executive memo circulated 7 days ahead of Steering Committee so skepticism surfaces early.
            </p>
          </div>
          <button
            type="button"
            disabled={downloading === 'pdf'}
            onClick={() => runExport('pdf')}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-navy-900 bg-white px-4 py-2 text-xs font-medium text-navy-900 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {downloading === 'pdf' ? 'Generating .pdf...' : 'Download Pre-Read (.pdf)'}
          </button>
        </div>

        <div className="border border-slate-200 rounded-lg p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
              <FileText className="h-4 w-4 text-value-700" />
              3. Statement of Work (Word)
            </div>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              Illustrative execution contract linking Wave 1, follow-on Flexware Assessments, KPIs, gates, and 3 commercial fee structures.
            </p>
          </div>
          <button
            type="button"
            disabled={downloading === 'docx'}
            onClick={() => runExport('docx')}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-value-700 bg-value-700 px-4 py-2 text-xs font-medium text-white hover:bg-value-600 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {downloading === 'docx' ? 'Generating .docx...' : 'Download SOW (.docx)'}
          </button>
        </div>
      </div>

      {/* Interactive 8-Slide Preview */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-semibold text-navy-900">Live Executive Readout Preview (All Figures Live-Bound)</div>
          <div className="flex flex-wrap gap-1">
            {slides.map((s, idx) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setSelectedSlide(idx)}
                className={`px-2.5 py-1 rounded text-xs font-data font-medium ${
                  selectedSlide === idx ? 'bg-navy-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                Slide {s.num}
              </button>
            ))}
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="border border-slate-200 rounded-lg p-6 bg-white space-y-3">
            <div className="text-[11px] font-semibold text-slate-400">
              SLIDE {slides[selectedSlide].num} OF 8 · CASCADE RIDGE BEVERAGE CO.
            </div>
            <h2 className="text-lg font-bold text-navy-900">{slides[selectedSlide].title}</h2>
            <p className="text-sm text-slate-700 leading-relaxed">{slides[selectedSlide].body}</p>
            <div className="border-t border-slate-100 pt-3 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Speaker Notes: </span>
              {slides[selectedSlide].notes}
            </div>
          </div>

          <NarrativeAssistantBox
            payload={{
              sectionKey: 'exec-speaker-notes',
              sectionTitle: 'Executive Readout Speaker Notes (Slide 1)',
              facts: [
                { label: 'Value Identified', value: `$${banner.valueIdentifiedM.toFixed(1)}M/yr`, numericValues: [Number(banner.valueIdentifiedM.toFixed(1))] },
                { label: 'Feasible Value', value: `$${banner.feasibleValueM.toFixed(1)}M/yr`, numericValues: [Number(banner.feasibleValueM.toFixed(1))] },
                { label: 'Modeled Net Value', value: `$${businessCase.modeledAnnualNetM.toFixed(2)}M/yr`, numericValues: [Number(businessCase.modeledAnnualNetM.toFixed(2))] },
                { label: 'Finance-Validated Value', value: `$${businessCase.financeValidatedAnnualNetM.toFixed(2)}M/yr`, numericValues: [Number(businessCase.financeValidatedAnnualNetM.toFixed(2))] },
                { label: '5-Yr NPV', value: `$${businessCase.npvM.toFixed(2)}M`, numericValues: [Number(businessCase.npvM.toFixed(2))] },
              ],
            }}
          />
        </div>
      </div>

      {/* SOW Commercial Options & Live Table Preview */}
      <div className="border border-slate-200 rounded-lg p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-navy-900">
            Statement of Work Preview (Illustrative Template Demonstration)
          </h2>
          <p className="text-xs text-slate-500">
            Fictional fees tied directly to {shortlist.length} shortlisted use cases and Screen 2 engineering assessment gaps
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="border border-slate-200 rounded p-3.5">
            <div className="font-semibold text-navy-900">Option A · Fixed Fee by Phase</div>
            <p className="mt-1 text-slate-600">
              $1.13M Wave 1 / $370K Wave 2 illustrative fixed milestones, giving Finance strict CapEx predictability.
            </p>
          </div>
          <div className="border border-value-700/40 bg-value-50/40 rounded p-3.5">
            <div className="font-semibold text-value-700">Option B · Fixed Base + Value Bonus (Recommended)</div>
            <p className="mt-1 text-slate-700">
              85% base fee plus 15% performance bonus paid only when Finance verifies Gate 2/4 OEE & savings KPIs. Fits Cascade Ridge’s cautious Controller posture.
            </p>
          </div>
          <div className="border border-slate-200 rounded p-3.5">
            <div className="font-semibold text-navy-900">Option C · Time & Materials with Cap</div>
            <p className="mt-1 text-slate-600">
              Best reserved for exploratory OT Network & legacy PLC5 Automation Assessments where scope is still emerging.
            </p>
          </div>
        </div>

        <NarrativeAssistantBox
          payload={{
            sectionKey: 'sow-executive-summary',
            sectionTitle: 'SOW Executive Framing Paragraph',
            facts: [
              { label: '5-Year NPV', value: `$${businessCase.npvM.toFixed(2)}M`, numericValues: [Number(businessCase.npvM.toFixed(2))], assumptionId: 'A-014' },
              { label: 'Payback Timing', value: `Month ${businessCase.paybackMonth}`, numericValues: [businessCase.paybackMonth], assumptionId: 'A-015' },
              { label: 'Wave 1 CapEx', value: '$1.13M', numericValues: [1.13] },
            ],
          }}
        />
      </div>
    </div>
  );
};

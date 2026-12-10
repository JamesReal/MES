import React from 'react';
import { Download, FileSpreadsheet, Play, RotateCcw } from 'lucide-react';
import { useLever } from '../../context/LeverContext';
import { ScreenId, ScreenStatus } from '../../types/lever';
import { DerivationDrawer, DerivationTrigger } from '../shared/DerivationDrawer';
import { GlossaryTip } from '../shared/GlossaryTip';
import { WalkthroughDock } from '../shared/WalkthroughDock';

interface AppShellProps {
  onExportScreenPdf: () => void;
  onExportScreenExcel?: () => void;
  children: React.ReactNode;
}

const PLAYBOOK_NAV: Array<{ id: ScreenId; step: string; label: string }> = [
  { id: 'screen-0', step: 'Screen 0', label: 'Engagement Intake' },
  { id: 'screen-1', step: 'Step 1', label: 'Opportunity Portfolio' },
  { id: 'screen-2', step: 'Step 2', label: 'Feasibility & Business Case' },
  { id: 'screen-3', step: 'Step 3', label: 'Proof-of-Concept Planner' },
  { id: 'screen-4', step: 'Step 4', label: 'Readiness & Roadmap' },
  { id: 'screen-5', step: 'Step 5', label: 'Deployment & Enablement' },
  { id: 'screen-6', step: 'Step 6', label: 'Value Realization & Scale' },
];

const REFERENCE_NAV: Array<{ id: ScreenId; label: string }> = [
  { id: 'deliverables', label: 'Deliverables' },
  { id: 'methodology', label: 'Methodology' },
  { id: 'glossary', label: 'Glossary' },
  { id: 'responsible-ai', label: 'Responsible AI' },
];

const SIDEBAR_EXTRA_NAV: Array<{ id: ScreenId; label: string }> = [
  ...REFERENCE_NAV,
  { id: 'demo-guide', label: '3-Min Demo Guide' },
];

export const AppShell: React.FC<AppShellProps> = ({
  onExportScreenPdf,
  onExportScreenExcel,
  children,
}) => {
  const {
    state,
    activeScreen,
    setActiveScreen,
    banner,
    setScreenStatus,
    openWalkthrough,
    resetToBaseline,
  } = useLever();

  const isPlaybookScreen = activeScreen.startsWith('screen-');
  const currentStatus: ScreenStatus = state.screenStatuses[activeScreen] ?? 'In progress';

  const statusColor = (s: ScreenStatus) =>
    s === 'Validated'
      ? 'text-value-700'
      : s === 'In progress'
      ? 'text-navy-700'
      : 'text-slate-400';

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-8 border-b border-slate-200 bg-white px-6 py-3.5 no-print">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => setActiveScreen('screen-0')}
          className="font-display text-lg font-bold tracking-tight text-navy-900 whitespace-nowrap shrink-0"
        >
          Lever
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => setActiveScreen('screen-0')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-navy-900 ${
              isPlaybookScreen ? 'text-navy-900 underline underline-offset-4' : ''
            }`}
          >
            Playbook
          </button>
          {REFERENCE_NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveScreen(item.id)}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-navy-900 ${
                activeScreen === item.id ? 'text-navy-900 underline underline-offset-4' : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportScreenPdf}
            className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-xs font-medium text-white hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Export Screen PDF
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Left Sidebar (260px) */}
        <aside className="hidden lg:flex w-[260px] shrink-0 flex-col justify-between border-r border-slate-200 bg-slate-50/70 px-4 py-5 no-print">
          <div className="space-y-6">
            <div>
              <div className="px-2 text-xs font-semibold text-slate-500 mb-2">
                {state.setup.clientName}
              </div>
              <div className="px-2 text-[11px] text-slate-400 mb-3">
                Flexware 6-Step Advisory Playbook
              </div>
              <nav className="space-y-1">
                {PLAYBOOK_NAV.map((item) => {
                  const status = state.screenStatuses[item.id] ?? 'Not started';
                  const active = activeScreen === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveScreen(item.id)}
                      className={`w-full rounded-md px-2.5 py-2 text-left transition-colors ${
                        active
                          ? 'bg-white text-navy-900 shadow-xs border border-slate-200'
                          : 'text-slate-700 hover:bg-slate-100/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-slate-500 font-medium">{item.step}</span>
                        <span className={`font-medium ${statusColor(status)}`}>{status}</span>
                      </div>
                      <div className="mt-0.5 text-xs font-semibold truncate">{item.label}</div>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <div className="px-2 text-[11px] font-semibold text-slate-500 mb-2">
                Deliverables & Reference
              </div>
              <div className="space-y-1">
                {SIDEBAR_EXTRA_NAV.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveScreen(item.id)}
                    className={`w-full rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                      activeScreen === item.id
                        ? 'bg-white text-navy-900 border border-slate-200'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-2">
            <button
              type="button"
              onClick={resetToBaseline}
              className="flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Cascade Ridge Baseline
            </button>
          </div>
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 bg-white">
          {/* Mobile Screen Switcher */}
          <div className="flex lg:hidden items-center gap-2 overflow-x-auto border-b border-slate-200 px-4 py-2 no-print">
            {PLAYBOOK_NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveScreen(item.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
                  activeScreen === item.id ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {item.step}: {item.label}
              </button>
            ))}
          </div>

          {/* 4-Number Honest Value Funnel Headline Banner */}
          <section className="border-b border-slate-200 bg-slate-50/60 px-6 py-4">
            <div className="max-w-[1280px] mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                <div className="text-xs text-slate-500">
                  Cascade Ridge Beverage Co. · Value Funnel Discipline (Identified → Feasible → Validated → Realized)
                </div>
                <div className="flex items-center gap-3 no-print">
                  <button
                    type="button"
                    onClick={() => openWalkthrough(0)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-navy-200 bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-900 hover:bg-navy-100 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Play className="h-3.5 w-3.5 text-navy-700" />
                    3-Min Walkthrough
                  </button>
                  {onExportScreenExcel && (
                    <button
                      type="button"
                      onClick={onExportScreenExcel}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5 text-value-700" />
                      Export Excel
                    </button>
                  )}
                  {isPlaybookScreen && (
                    <label className="flex items-center gap-1.5 text-xs text-slate-600">
                      <span>Status:</span>
                      <select
                        value={currentStatus}
                        onChange={(e) =>
                          setScreenStatus(activeScreen, e.target.value as ScreenStatus)
                        }
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-navy-900"
                      >
                        <option value="Not started">Not started</option>
                        <option value="In progress">In progress</option>
                        <option value="Validated">Validated</option>
                      </select>
                    </label>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>1. Value Identified</span>
                    <DerivationTrigger derivation={banner.derivations.identified} label="Formula" />
                  </div>
                  <div className="mt-1 font-data text-2xl font-semibold text-slate-700">
                    ${banner.valueIdentifiedM.toFixed(1)}M
                    <span className="text-xs font-normal text-slate-400"> / yr</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    {state.ideas.filter((i) => i.inScope).length} unique ideas from {state.ideas.length} brainstormed
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>2. Feasible Value</span>
                    <DerivationTrigger derivation={banner.derivations.feasible} label="Formula" />
                  </div>
                  <div className="mt-1 font-data text-2xl font-semibold text-navy-900">
                    ${banner.feasibleValueM.toFixed(1)}M
                    <span className="text-xs font-normal text-slate-400"> / yr</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Survived <GlossaryTip term="Reference architecture">architecture screen</GlossaryTip> (≥{state.feasibilityThreshold.toFixed(1)}/5)
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>3. Finance-Validated</span>
                    <DerivationTrigger derivation={banner.derivations.validated} label="Formula" />
                  </div>
                  <div className="mt-1 font-data text-2xl font-semibold text-value-700">
                    ${banner.financeValidatedValueM.toFixed(2)}M
                    <span className="text-xs font-normal text-slate-400"> / yr</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Controller-confirmed of ${banner.totalModeledAnnualM.toFixed(2)}M modeled
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>4. Realized to Date (YTD)</span>
                    <DerivationTrigger derivation={banner.derivations.realized} label="Formula" />
                  </div>
                  <div className="mt-1 font-data text-2xl font-semibold text-value-700">
                    ${banner.valueRealizedToDateM.toFixed(2)}M
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Post-go-live verified cash through M9
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="max-w-[1280px] mx-auto px-6 py-6">{children}</div>
        </main>
      </div>

      <DerivationDrawer />
      <WalkthroughDock />
    </div>
  );
};

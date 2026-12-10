import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialAppState } from '../data/seededGenerator';
import { buildWalkthroughSteps } from '../data/walkthroughSteps';
import {
  BannerMetrics,
  BusinessCaseMetrics,
  computeBannerMetrics,
  computeBusinessCase,
  computeSMEDWorkedExample,
} from '../engine/calculations';
import {
  AppState,
  AssumptionItem,
  ConstraintMode,
  DerivationInfo,
  NarrativeDraftRecord,
  OpportunityIdea,
  PilotCharter,
  PrioritizationWeights,
  Screen2TabKey,
  ScreenId,
  ScreenStatus,
  Stakeholder,
} from '../types/lever';

const STORAGE_KEY = 'lever_cascade_ridge_state_v1';

interface LeverContextValue {
  state: AppState;
  activeScreen: ScreenId;
  setActiveScreen: (screen: ScreenId) => void;
  screen2Tab: Screen2TabKey;
  setScreen2Tab: (tab: Screen2TabKey) => void;
  walkthroughOpen: boolean;
  walkthroughStep: number;
  openWalkthrough: (stepIndex?: number) => void;
  closeWalkthrough: () => void;
  goToWalkthroughStep: (stepIndex: number) => void;
  banner: BannerMetrics;
  businessCase: BusinessCaseMetrics;
  activeDerivation: DerivationInfo | null;
  openDerivation: (d: DerivationInfo) => void;
  closeDerivation: () => void;
  setScreenStatus: (screen: ScreenId, status: ScreenStatus) => void;
  setL3ConstraintMode: (mode: ConstraintMode) => void;
  setFinanceMode: (enabled: boolean) => void;
  setDoubleCounting: (enabled: boolean, overlapShare?: number) => void;
  setWeights: (weights: PrioritizationWeights) => void;
  setFeasibilityThreshold: (threshold: number) => void;
  updateSetup: (patch: Partial<AppState['setup']>) => void;
  updateFinancials: (patch: Partial<AppState['financials']>) => void;
  updateStakeholder: (id: string, patch: Partial<Stakeholder>) => void;
  addIdea: (idea: Omit<OpportunityIdea, 'id'>) => void;
  updateIdea: (id: string, patch: Partial<OpportunityIdea>) => void;
  updateAssumption: (id: string, patch: Partial<AssumptionItem>) => void;
  updatePilot: (patch: Partial<PilotCharter>) => void;
  applyPilotGateToModel: (decision: PilotCharter['gateDecision'], measuredReductionPct: number, notes: string) => void;
  updateReadinessScore: (questionId: string, score: number) => void;
  toggleAiEnabled: (enabled: boolean) => void;
  saveNarrativeDraft: (record: NarrativeDraftRecord) => void;
  updateVarianceStatus: (id: string, status: 'Open' | 'In progress' | 'Resolved') => void;
  setManagedServicesMonthlyK: (k: number) => void;
  resetToBaseline: () => void;
}

const LeverContext = createContext<LeverContextValue | null>(null);

export const LeverProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AppState;
        if (parsed && parsed.ideas && parsed.assumptions && parsed.stakeholders) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return createInitialAppState();
  });

  const [activeScreen, setActiveScreen] = useState<ScreenId>('screen-0');
  const [screen2Tab, setScreen2Tab] = useState<Screen2TabKey>('valuetree');
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);
  const [walkthroughStep, setWalkthroughStep] = useState(0);
  const [activeDerivation, setActiveDerivation] = useState<DerivationInfo | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const banner = useMemo(() => computeBannerMetrics(state), [state]);
  const businessCase = useMemo(() => computeBusinessCase(state), [state]);

  const goToWalkthroughStep = (stepIndex: number) => {
    const smed = computeSMEDWorkedExample(state.assumptions, state.financials, state.l3ConstraintMode);
    const steps = buildWalkthroughSteps(banner, businessCase, smed);
    const clamped = Math.max(0, Math.min(steps.length - 1, stepIndex));
    const target = steps[clamped];
    setWalkthroughStep(clamped);
    setActiveScreen(target.screenId);
    if (target.screen2Tab) {
      setScreen2Tab(target.screen2Tab);
    }
  };

  const openWalkthrough = (stepIndex = 0) => {
    setWalkthroughOpen(true);
    goToWalkthroughStep(stepIndex);
  };

  const value: LeverContextValue = {
    state,
    activeScreen,
    setActiveScreen,
    screen2Tab,
    setScreen2Tab,
    walkthroughOpen,
    walkthroughStep,
    openWalkthrough,
    closeWalkthrough: () => setWalkthroughOpen(false),
    goToWalkthroughStep,
    banner,
    businessCase,
    activeDerivation,
    openDerivation: (d) => setActiveDerivation(d),
    closeDerivation: () => setActiveDerivation(null),
    setScreenStatus: (screen, status) =>
      setState((prev) => ({
        ...prev,
        screenStatuses: { ...prev.screenStatuses, [screen]: status },
      })),
    setL3ConstraintMode: (mode) =>
      setState((prev) => ({ ...prev, l3ConstraintMode: mode })),
    setFinanceMode: (enabled) =>
      setState((prev) => ({ ...prev, financeMode: enabled })),
    setDoubleCounting: (enabled, overlapShare) =>
      setState((prev) => ({
        ...prev,
        doubleCountingEnabled: enabled,
        doubleCountingOverlapShare: overlapShare ?? prev.doubleCountingOverlapShare,
      })),
    setWeights: (weights) => setState((prev) => ({ ...prev, weights })),
    setFeasibilityThreshold: (feasibilityThreshold) =>
      setState((prev) => ({ ...prev, feasibilityThreshold })),
    updateSetup: (patch) =>
      setState((prev) => ({ ...prev, setup: { ...prev.setup, ...patch } })),
    updateFinancials: (patch) =>
      setState((prev) => ({ ...prev, financials: { ...prev.financials, ...patch } })),
    updateStakeholder: (id, patch) =>
      setState((prev) => ({
        ...prev,
        stakeholders: prev.stakeholders.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      })),
    addIdea: (idea) =>
      setState((prev) => ({
        ...prev,
        ideas: [
          { ...idea, id: `OPP-${String(prev.ideas.length + 1).padStart(2, '0')}` },
          ...prev.ideas,
        ],
      })),
    updateIdea: (id, patch) =>
      setState((prev) => ({
        ...prev,
        ideas: prev.ideas.map((i) => (i.id === id ? { ...i, ...patch } : i)),
      })),
    updateAssumption: (id, patch) =>
      setState((prev) => ({
        ...prev,
        assumptions: prev.assumptions.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      })),
    updatePilot: (patch) =>
      setState((prev) => ({ ...prev, pilot: { ...prev.pilot, ...patch } })),
    applyPilotGateToModel: (decision, measuredReductionPct, notes) =>
      setState((prev) => {
        const updatedAssumptions = prev.assumptions.map((a) => {
          if (a.id === 'A-009') {
            return { ...a, value: measuredReductionPct };
          }
          if (a.id === 'A-010') {
            const scaledGross = Math.round(450000 * (measuredReductionPct / 30));
            return { ...a, value: scaledGross };
          }
          return a;
        });
        return {
          ...prev,
          assumptions: updatedAssumptions,
          pilot: {
            ...prev.pilot,
            gateDecision: decision,
            measuredDowntimeReductionPct: measuredReductionPct,
            gateNotes: notes,
          },
          screenStatuses: {
            ...prev.screenStatuses,
            'screen-3': decision === 'Pending' ? 'In progress' : 'Validated',
          },
        };
      }),
    updateReadinessScore: (questionId, score) =>
      setState((prev) => ({
        ...prev,
        readinessQuestions: prev.readinessQuestions.map((q) =>
          q.id === questionId ? { ...q, score } : q
        ),
      })),
    toggleAiEnabled: (aiEnabled) => setState((prev) => ({ ...prev, aiEnabled })),
    saveNarrativeDraft: (record) =>
      setState((prev) => ({
        ...prev,
        narrativeDrafts: { ...prev.narrativeDrafts, [record.sectionKey]: record },
      })),
    updateVarianceStatus: (id, status) =>
      setState((prev) => ({
        ...prev,
        varianceLog: prev.varianceLog.map((v) => (v.id === id ? { ...v, status } : v)),
      })),
    setManagedServicesMonthlyK: (managedServicesMonthlyK) =>
      setState((prev) => ({ ...prev, managedServicesMonthlyK })),
    resetToBaseline: () => {
      const fresh = createInitialAppState();
      setState(fresh);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      } catch {
        // ignore
      }
    },
  };

  return <LeverContext.Provider value={value}>{children}</LeverContext.Provider>;
};

export function useLever(): LeverContextValue {
  const ctx = useContext(LeverContext);
  if (!ctx) throw new Error('useLever must be used inside LeverProvider');
  return ctx;
}

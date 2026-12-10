import React from 'react';
import { LeverProvider, useLever } from './context/LeverContext';
import { AppShell } from './components/layout/AppShell';
import { Screen0Intake } from './components/screens/Screen0Intake';
import { Screen1Portfolio } from './components/screens/Screen1Portfolio';
import { Screen2BusinessCase } from './components/screens/Screen2BusinessCase';
import { Screen3Pilot } from './components/screens/Screen3Pilot';
import { Screen4Roadmap } from './components/screens/Screen4Roadmap';
import { Screen5Enablement } from './components/screens/Screen5Enablement';
import { Screen6Realization } from './components/screens/Screen6Realization';
import { DeliverablesView } from './components/screens/DeliverablesView';
import { MethodologyView } from './components/screens/MethodologyView';
import { GlossaryView } from './components/screens/GlossaryView';
import { ResponsibleAiView } from './components/screens/ResponsibleAiView';
import { DemoGuideView } from './components/screens/DemoGuideView';
import { exportSheetToExcel, exportSummaryToPdf } from './utils/exporters';
import { computeReadiness, getDynamicShortlist } from './engine/calculations';
import { getSeededRealizationSeries } from './data/seededGenerator';

const LeverWorkspace: React.FC = () => {
  const { activeScreen, state, banner, businessCase } = useLever();

  const handleExportScreenPdf = () => {
    exportSummaryToPdf(
      `Lever_${activeScreen}.pdf`,
      `Lever Advisory Report — ${activeScreen.toUpperCase()}`,
      `${state.setup.clientName}  ·  Identified $${banner.valueIdentifiedM.toFixed(1)}M  ·  Feasible $${banner.feasibleValueM.toFixed(1)}M  ·  Validated $${banner.financeValidatedValueM.toFixed(2)}M  ·  Realized $${banner.valueRealizedToDateM.toFixed(2)}M`,
      [
        {
          heading: 'Program Financial Summary',
          body: `5-Year Modeled NPV: $${businessCase.npvM.toFixed(2)}M · Finance-Validated NPV: $${businessCase.financeValidatedNpvM.toFixed(2)}M · IRR: ${businessCase.irrPct.toFixed(1)}% · Payback: Month ${businessCase.paybackMonth} · L3 Mode: ${state.l3ConstraintMode}`,
        },
        {
          heading: 'Shortlisted Initiatives',
          tableHead: ['Use Case', 'Wave', 'Modeled ($M/yr)', 'One-Time ($K)', 'Lever'],
          tableBody: getDynamicShortlist(state).map((u) => [
            u.name,
            u.wave,
            `$${u.annualValueBaseM.toFixed(2)}M`,
            `$${u.oneTimeCostK}K`,
            u.mainLever,
          ]),
        },
      ]
    );
  };

  const handleExportScreenExcel = () => {
    if (activeScreen === 'screen-0') {
      exportSheetToExcel('Cascade_Ridge_Stakeholders.xlsx', [
        {
          name: 'Stakeholders',
          rows: state.stakeholders.map((s) => ({
            Name: s.name,
            Title: s.title,
            Function: s.fn,
            Role: s.decisionRole,
            Stance: s.stance,
            Influence: s.influence,
            Support: s.support,
            SME_Hrs_Wk: s.smeHoursPerWeek,
          })),
        },
      ]);
      return;
    }
    if (activeScreen === 'screen-1') {
      exportSheetToExcel('Cascade_Ridge_52_Opportunities.xlsx', [
        {
          name: 'Opportunity Portfolio',
          rows: state.ideas.map((i) => ({
            ID: i.id,
            Name: i.name,
            Category: i.category,
            Line: i.lineScope,
            In_Scope: i.inScope,
            Rough_Low_M: i.roughLowM,
            Rough_High_M: i.roughHighM,
            Hypothesis: i.hypothesis,
          })),
        },
      ]);
      return;
    }
    if (activeScreen === 'screen-4') {
      const rd = computeReadiness(state.readinessQuestions);
      exportSheetToExcel('Cascade_Ridge_Readiness_Roadmap.xlsx', [
        {
          name: 'Readiness Dimensions',
          rows: rd.dimensions.map((d) => ({
            Dimension: d.dimension,
            Pillar: d.group,
            Current_Score: Number(d.current.toFixed(2)),
            Required_PM: Number(d.requiredPredMaint.toFixed(2)),
            Gap: d.gapPredMaint,
          })),
        },
      ]);
      return;
    }
    if (activeScreen === 'screen-6') {
      const pts = getSeededRealizationSeries();
      exportSheetToExcel('Cascade_Ridge_Value_Realization.xlsx', [
        {
          name: 'Monthly Realization',
          rows: pts.map((p) => ({
            Month: p.label,
            Use_Case: p.useCaseId,
            Committed_K: p.committedK,
            Actual_K: p.actualK,
            KPI: p.kpiName,
            KPI_Actual: p.kpiActual,
            Adoption_Pct: p.adoptionPct,
            Confidence: p.confidence,
          })),
        },
      ]);
      return;
    }
    exportSheetToExcel('Cascade_Ridge_Assumption_Register.xlsx', [
      {
        name: 'Assumptions',
        rows: state.assumptions.map((a) => ({
          ID: a.id,
          Description: a.description,
          Modeled: a.value,
          Unit: a.unit,
          Status: a.status,
          Counter_Value: a.challengeValue ?? '',
        })),
      },
    ]);
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case 'screen-0':
        return <Screen0Intake />;
      case 'screen-1':
        return <Screen1Portfolio />;
      case 'screen-2':
        return <Screen2BusinessCase />;
      case 'screen-3':
        return <Screen3Pilot />;
      case 'screen-4':
        return <Screen4Roadmap />;
      case 'screen-5':
        return <Screen5Enablement />;
      case 'screen-6':
        return <Screen6Realization />;
      case 'deliverables':
        return <DeliverablesView />;
      case 'methodology':
        return <MethodologyView />;
      case 'glossary':
        return <GlossaryView />;
      case 'responsible-ai':
        return <ResponsibleAiView />;
      case 'demo-guide':
        return <DemoGuideView />;
      default:
        return <Screen0Intake />;
    }
  };

  return (
    <AppShell
      onExportScreenPdf={handleExportScreenPdf}
      onExportScreenExcel={handleExportScreenExcel}
    >
      {renderScreen()}
    </AppShell>
  );
};

export default function App() {
  return (
    <LeverProvider>
      <LeverWorkspace />
    </LeverProvider>
  );
}

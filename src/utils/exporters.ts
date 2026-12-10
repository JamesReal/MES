import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import PptxGenJS from 'pptxgenjs';
import { Document, Packer, Paragraph, HeadingLevel, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle } from 'docx';
import { AppState } from '../types/lever';
import {
  BannerMetrics,
  BusinessCaseMetrics,
  computeDoubleCounting,
  computeFunnel,
  computeLineOEE,
  computeReadiness,
  computeSMEDWorkedExample,
  getDynamicShortlist,
  runMonteCarlo,
} from '../engine/calculations';
import { getSeededRealizationSeries } from '../data/seededGenerator';

export function exportSheetToExcel(
  filename: string,
  sheets: Array<{ name: string; rows: Array<Record<string, string | number | boolean>> }>
) {
  const wb = XLSX.utils.book_new();
  sheets.forEach((s) => {
    const ws = XLSX.utils.json_to_sheet(s.rows);
    XLSX.utils.book_append_sheet(wb, ws, s.name.slice(0, 31));
  });
  XLSX.writeFile(wb, filename);
}

export function exportSummaryToPdf(
  filename: string,
  title: string,
  subtitle: string,
  sections: Array<{ heading: string; body?: string; tableHead?: string[]; tableBody?: string[][] }>
) {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  doc.setFillColor(15, 39, 68);
  doc.rect(0, 0, 612, 68, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text(title, 40, 32);
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(subtitle, 40, 50);

  let y = 92;
  sections.forEach((sec) => {
    if (y > 680) {
      doc.addPage();
      y = 48;
    }
    doc.setTextColor(15, 39, 68);
    doc.setFontSize(12);
    doc.text(sec.heading, 40, y);
    y += 16;

    if (sec.body) {
      doc.setTextColor(51, 65, 85);
      doc.setFontSize(9.5);
      const lines = doc.splitTextToSize(sec.body, 532);
      doc.text(lines, 40, y);
      y += lines.length * 13 + 10;
    }

    if (sec.tableHead && sec.tableBody) {
      autoTable(doc, {
        startY: y,
        head: [sec.tableHead],
        body: sec.tableBody,
        theme: 'grid',
        headStyles: { fillColor: [15, 39, 68], textColor: 255, fontSize: 8.5 },
        styles: { fontSize: 8, cellPadding: 4, textColor: [30, 41, 59] },
        margin: { left: 40, right: 40 },
      });
      const lastTable = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable;
      y = (lastTable?.finalY ?? y) + 20;
    }
  });

  doc.save(filename);
}

export async function exportExecutivePowerPoint(
  state: AppState,
  banner: BannerMetrics,
  bc: BusinessCaseMetrics
) {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'Lever — Smart Manufacturing Value Case Studio';
  pptx.title = `${state.setup.clientName} Smart Manufacturing Value Case`;

  const smed = computeSMEDWorkedExample(state.assumptions, state.financials, state.l3ConstraintMode);
  const funnel = computeFunnel(state.ideas, state.feasibilityThreshold, state.shortlist.length);
  const mc = runMonteCarlo(state, 5000, 20261210);
  const readiness = computeReadiness(state.readinessQuestions);
  const shortlist = getDynamicShortlist(state);
  const dc = computeDoubleCounting(shortlist, state.doubleCountingEnabled, state.doubleCountingOverlapShare);
  const l1 = computeLineOEE('L1');
  const l2 = computeLineOEE('L2');
  const l3 = computeLineOEE('L3');

  const NAVY = '0F2744';
  const GREEN = '15803D';
  const SLATE = '475569';
  const LIGHT = 'F8FAFC';

  const addSlideChrome = (slide: PptxGenJS.Slide, titleText: string, slideNum: number, notes: string) => {
    slide.background = { color: 'FFFFFF' };
    slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.12, fill: { color: NAVY } });
    slide.addText(titleText, {
      x: 0.6,
      y: 0.35,
      w: 12.1,
      h: 0.75,
      fontSize: 22,
      bold: true,
      color: NAVY,
      fontFace: 'Arial',
    });
    slide.addText(
      `Cascade Ridge Beverage Co.  ·  Smart Manufacturing Value Case  ·  Slide ${slideNum} of 8`,
      { x: 0.6, y: 7.05, w: 12.1, h: 0.3, fontSize: 9, color: SLATE }
    );
    slide.addNotes(notes);
  };

  // Slide 1: Answer Up Front
  {
    const s = pptx.addSlide();
    addSlideChrome(
      s,
      `Cascade Ridge can unlock $${bc.modeledAnnualNetM.toFixed(2)}M/yr ($${bc.npvM.toFixed(2)}M NPV) with $${bc.financeValidatedAnnualNetM.toFixed(2)}M/yr already Finance-validated`,
      1,
      `Speaker Notes: Open with the disciplined value funnel. Out of $${banner.valueIdentifiedM.toFixed(1)}M brainstormed, $${banner.feasibleValueM.toFixed(1)}M passed technical feasibility, $${bc.modeledAnnualNetM.toFixed(2)}M/yr is modeled in the shortlist, and $${bc.financeValidatedAnnualNetM.toFixed(2)}M/yr is already signed off or adjusted by Marcus Vance (Plant Controller). Decision requested: fund Wave 1 ($${(0.18 + 0.35 + 0.2 + 0.4).toFixed(2)}M CapEx) through Gate 2.`
    );
    const kpis = [
      ['Value Identified (52 Ideas)', `$${banner.valueIdentifiedM.toFixed(1)}M/yr`, SLATE],
      ['Feasible Shortlist (9 Ideas)', `$${banner.feasibleValueM.toFixed(1)}M/yr`, NAVY],
      ['Finance-Validated Annual', `$${bc.financeValidatedAnnualNetM.toFixed(2)}M/yr`, GREEN],
      ['5-Yr Net Present Value', `$${bc.npvM.toFixed(2)}M`, GREEN],
    ];
    kpis.forEach(([lbl, val, col], idx) => {
      const x = 0.6 + idx * 3.1;
      s.addShape(pptx.ShapeType.rect, { x, y: 1.45, w: 2.85, h: 1.45, fill: { color: LIGHT }, line: { color: 'CBD5E1', pt: 1 } });
      s.addText(lbl, { x: x + 0.15, y: 1.6, w: 2.55, h: 0.4, fontSize: 10, color: SLATE });
      s.addText(val, { x: x + 0.15, y: 2.1, w: 2.55, h: 0.6, fontSize: 22, bold: true, color: col });
    });
    s.addText(
      `Recommendation: Approve Wave 1 execution (Months 1–6) covering the Ignition Historian/UNS foundation, L3 SMED changeover program ($${(smed.defensibleAnnualDollars / 1e6).toFixed(2)}M modeled; $${(smed.financeValidatedDollars / 1e6).toFixed(2)}M Finance-validated), SparkMES OEE, and L1 Fill-Weight control. Payback lands in Month ${bc.paybackMonth} with ${bc.irrPct.toFixed(0)}% IRR.`,
      { x: 0.6, y: 3.35, w: 12.1, h: 1.6, fontSize: 14, color: '1E293B' }
    );
  }

  // Slide 2: Where value is lost
  {
    const s = pptx.addSlide();
    addSlideChrome(
      s,
      `Packaging OEE averages 56% across L1–L3, with L3 changeovers alone costing $${(smed.defensibleAnnualDollars / 1e6).toFixed(2)}M/yr in peak margin & overtime`,
      2,
      'Speaker Notes: Walk through baseline OEE by line from 12 months of MES-equivalent data. L1 Cans = 62.0% (seamer jams), L2 Bottles = 58.0% (labeler micro-stops), L3 Variety Pack = 49.0% (4 changeovers/day averaging 75 min). Crucially, only L3 in peak summer is capacity-constrained (126,000 unmet cases).'
    );
    const rows = [
      [{ text: 'Line' }, { text: 'Rated Speed' }, { text: 'Availability' }, { text: 'Performance' }, { text: 'Quality' }, { text: 'OEE' }, { text: 'Primary Loss Driver' }],
      [l1.lineName, '25.0 cs/m', `${(l1.availability * 100).toFixed(1)}%`, `${(l1.performance * 100).toFixed(1)}%`, `${(l1.quality * 100).toFixed(1)}%`, `${(l1.oee * 100).toFixed(1)}%`, 'Seamer jams & filler stops'].map((t) => ({ text: t })),
      [l2.lineName, '12.5 cs/m', `${(l2.availability * 100).toFixed(1)}%`, `${(l2.performance * 100).toFixed(1)}%`, `${(l2.quality * 100).toFixed(1)}%`, `${(l2.oee * 100).toFixed(1)}%`, 'Labeler micro-stops & glass'].map((t) => ({ text: t })),
      [l3.lineName, '20.0 cs/m', `${(l3.availability * 100).toFixed(1)}%`, `${(l3.performance * 100).toFixed(1)}%`, `${(l3.quality * 100).toFixed(1)}%`, `${(l3.oee * 100).toFixed(1)}%`, '4× 75-min changeovers/day'].map((t) => ({ text: t })),
    ];
    s.addTable(rows as PptxGenJS.TableRow[], { x: 0.6, y: 1.4, w: 12.1, colW: [1.8, 1.3, 1.3, 1.3, 1.2, 1.1, 4.1], border: { pt: 1, color: 'CBD5E1' }, fontSize: 11 });
    s.addText(smed.explanationSentence, { x: 0.6, y: 4.1, w: 12.1, h: 1.4, fontSize: 13, color: NAVY, fill: { color: LIGHT } });
  }

  // Slide 3: Value Tree & Levers
  {
    const s = pptx.addSlide();
    addSlideChrome(
      s,
      `Every dollar links directly to Cascade Ridge's $28M EBITDA P&L via four operational levers`,
      3,
      `Speaker Notes: Explain the Capacity vs. Demand valuation discipline. Naive valuation of L3 SMED claims $${(smed.naiveAnnualDollars / 1e6).toFixed(2)}M/yr; our defensible rule caps peak sales at unmet demand ($${(smed.peakValueDollars / 1e6).toFixed(2)}M) plus off-peak overtime ($${(smed.offPeakSavingsDollars / 1e6).toFixed(2)}M) = $${(smed.defensibleAnnualDollars / 1e6).toFixed(2)}M/yr. Double-counting between MES and L1 Predictive Maintenance removes $${dc.overlapReductionM.toFixed(2)}M/yr.`
    );
    const leverRows = [
      [{ text: 'Use Case' }, { text: 'P&L Lever' }, { text: 'Modeled ($M/yr)' }, { text: 'One-Time ($K)' }, { text: 'Wave' }],
      ...shortlist.map((u) => [
        { text: u.name },
        { text: u.mainLever },
        { text: `$${u.annualValueBaseM.toFixed(2)}M` },
        { text: `$${u.oneTimeCostK}K` },
        { text: u.wave },
      ]),
    ];
    s.addTable(leverRows as PptxGenJS.TableRow[], { x: 0.6, y: 1.35, w: 12.1, colW: [4.2, 3.3, 1.6, 1.6, 1.4], border: { pt: 1, color: 'CBD5E1' }, fontSize: 10.5 });
  }

  // Slide 4: Funnel 52 -> 31 -> 9
  {
    const s = pptx.addSlide();
    addSlideChrome(
      s,
      `Engineering feasibility screening narrowed ${funnel.totalIdeas} ideas to ${funnel.feasibleIdeas} deployable candidates before financial modeling`,
      4,
      'Speaker Notes: Following Flexware’s playbook, we screened against the ISA-95 reference architecture across Functional Requirements, OT Network, Automation Layer, Risk/Safety, and Data Readiness before building detailed business cases. Parked ideas retain clear blocking gaps mapped to Flexware Engineering Assessments.'
    );
    const stages = [
      [`1. Portfolio Generated`, `${funnel.totalIdeas} Ideas`, `$${banner.valueIdentifiedM.toFixed(1)}M+ rough scope`],
      [`2. Scope & Deduplication`, `${funnel.inScopeIdeas} Ideas`, `21 duplicates / out-of-scope removed`],
      [`3. Feasibility >= ${state.feasibilityThreshold.toFixed(1)}`, `${funnel.feasibleIdeas} Feasible`, `${funnel.parkedIdeas} parked behind OT/Automation/Data gaps`],
      [`4. Funded Shortlist`, `${shortlist.length} Use Cases`, `$${bc.modeledAnnualNetM.toFixed(2)}M/yr de-duplicated net`],
    ];
    stages.forEach(([t, c, d], idx) => {
      const y = 1.45 + idx * 1.25;
      s.addShape(pptx.ShapeType.rect, { x: 0.8 + idx * 0.4, y, w: 11.7 - idx * 0.8, h: 0.95, fill: { color: idx === 3 ? NAVY : LIGHT }, line: { color: 'CBD5E1', pt: 1 } });
      s.addText(`${t}  —  ${c}`, { x: 1.0 + idx * 0.4, y: y + 0.12, w: 8, h: 0.35, fontSize: 14, bold: true, color: idx === 3 ? 'FFFFFF' : NAVY });
      s.addText(d, { x: 1.0 + idx * 0.4, y: y + 0.48, w: 9, h: 0.32, fontSize: 11, color: idx === 3 ? 'CBD5E1' : SLATE });
    });
  }

  // Slide 5: Business Case & Risk
  {
    const s = pptx.addSlide();
    addSlideChrome(
      s,
      `5-Year NPV ranges from $${mc.p10M.toFixed(2)}M (P10) to $${mc.p90M.toFixed(2)}M (P90) with ${mc.probBelowZeroPct.toFixed(1)}% probability of negative return`,
      5,
      `Speaker Notes: Even under Marcus Vance's conservative Finance-Validated assumptions ($${bc.financeValidatedAnnualNetM.toFixed(2)}M/yr), the program yields $${bc.financeValidatedNpvM.toFixed(2)}M NPV at ${(state.financials.discountRateWacc * 100).toFixed(0)}% WACC. 5,000-run seeded Monte Carlo shows P50 NPV of $${mc.p50M.toFixed(2)}M.`
    );
    const cfRows = [
      [{ text: 'Period' }, { text: 'Benefit ($M)' }, { text: 'One-Time ($M)' }, { text: 'Recurring ($M)' }, { text: 'Net Cash Flow' }, { text: 'Cumulative' }],
      ...bc.yearlyCashFlows.map((y) => [
        { text: y.label },
        { text: `$${y.benefitM.toFixed(2)}M` },
        { text: y.oneTimeCostM > 0 ? `-$${y.oneTimeCostM.toFixed(2)}M` : '$0.00M' },
        { text: y.recurringCostM > 0 ? `-$${y.recurringCostM.toFixed(2)}M` : '$0.00M' },
        { text: `${y.netCashFlowM >= 0 ? '' : '-'}$${Math.abs(y.netCashFlowM).toFixed(2)}M` },
        { text: `${y.cumulativeCashFlowM >= 0 ? '' : '-'}$${Math.abs(y.cumulativeCashFlowM).toFixed(2)}M` },
      ]),
    ];
    s.addTable(cfRows as PptxGenJS.TableRow[], { x: 0.6, y: 1.4, w: 12.1, border: { pt: 1, color: 'CBD5E1' }, fontSize: 11 });
    s.addText(
      `Summary Metrics:  Modeled NPV $${bc.npvM.toFixed(2)}M  ·  Finance-Validated NPV $${bc.financeValidatedNpvM.toFixed(2)}M  ·  IRR ${bc.irrPct.toFixed(1)}%  ·  Payback Month ${bc.paybackMonth}  ·  5-Yr ROI ${bc.roiPct.toFixed(0)}%`,
      { x: 0.6, y: 5.5, w: 12.1, h: 0.6, fontSize: 13, bold: true, color: GREEN }
    );
  }

  // Slide 6: Readiness & Risks
  {
    const s = pptx.addSlide();
    addSlideChrome(
      s,
      `Overall readiness is ${readiness.overallScore.toFixed(2)}/5.0 (50% People, 30% Tech, 20% Value) with targeted IT & frontline mitigations`,
      6,
      'Speaker Notes: Per Flexware’s whitepaper, People account for 50% of transformation success. Key gaps: OT/Data maturity (Historian = 0 today) and Maintenance alert trust (2/5). Mitigated by Historian in Month 1, Controller pre-reads before Steering Committee, and technician power-user coaching.'
    );
    const dimRows = [
      [{ text: 'Dimension' }, { text: 'Pillar (Weight)' }, { text: 'Current' }, { text: 'Pred. Maint. Req.' }, { text: 'Gap' }],
      ...readiness.dimensions.map((d) => [
        { text: d.dimension },
        { text: d.group },
        { text: d.current.toFixed(1) },
        { text: d.requiredPredMaint.toFixed(1) },
        { text: `${d.gapPredMaint >= 0 ? '+' : ''}${d.gapPredMaint.toFixed(1)}` },
      ]),
    ];
    s.addTable(dimRows as PptxGenJS.TableRow[], { x: 0.6, y: 1.4, w: 12.1, border: { pt: 1, color: 'CBD5E1' }, fontSize: 11 });
  }

  // Slide 7: Roadmap & Decision Gates
  {
    const s = pptx.addSlide();
    addSlideChrome(
      s,
      `12-month gated roadmap sequences Historian & quick wins before Wave 2 AI and avoids ERP peak months`,
      7,
      'Speaker Notes: Wave 1 (Months 1–6) deploys Historian/UNS, L3 SMED, SparkMES OEE, and Fill-Weight control. L1 Seamer Predictive Maintenance runs an 8-week production-relevant pilot with full IT firewall sign-off before Wave 2 cutover.'
    );
    const gateRows = [
      [{ text: 'Gate' }, { text: 'Timing' }, { text: 'Success & Release Criteria' }, { text: 'Owner' }],
      ...state.decisionGates.map((g) => [
        { text: g.name },
        { text: `Month ${g.month}` },
        { text: g.criteria },
        { text: g.owner },
      ]),
    ];
    s.addTable(gateRows as PptxGenJS.TableRow[], { x: 0.6, y: 1.4, w: 12.1, colW: [3.1, 1.3, 5.4, 2.3], border: { pt: 1, color: 'CBD5E1' }, fontSize: 11 });
  }

  // Slide 8: Decision Requested
  {
    const s = pptx.addSlide();
    addSlideChrome(
      s,
      `Decision Requested: Authorize Wave 1 CapEx ($1.13M) and Flexware Execution SOW through Gate 2`,
      8,
      'Speaker Notes: Request Steering Committee approval for Wave 1 funding, IT/OT firewall approval for the L1 Seamer pilot, and monthly KPI tracking led by Operations and Finance.'
    );
    const actions = [
      '1. Approve Wave 1 funding ($1.13M CapEx across Historian/UNS, L3 SMED, SparkMES, and L1 Fill-Weight).',
      '2. Sign off on L1 Seamer Predictive Maintenance 8-week pilot and IT/OT DMZ firewall change request.',
      '3. Confirm Marcus Vance (Controller) and Sarah Jenkins (Plant Manager) as Gate 2 value co-owners.',
      '4. Kick off Month 1 Historian & UNS installation next Monday with protected SME weekly hours.',
    ];
    actions.forEach((a, i) => {
      s.addText(a, { x: 0.7, y: 1.6 + i * 0.95, w: 11.8, h: 0.65, fontSize: 15, color: NAVY });
    });
  }

  await pptx.writeFile({ fileName: 'Cascade_Ridge_Executive_Readout.pptx' });
}

export async function exportSteeringPreReadPdf(
  state: AppState,
  banner: BannerMetrics,
  bc: BusinessCaseMetrics
) {
  const smed = computeSMEDWorkedExample(state.assumptions, state.financials, state.l3ConstraintMode);
  const mc = runMonteCarlo(state, 5000, 20261210);
  const readiness = computeReadiness(state.readinessQuestions);
  const shortlist = getDynamicShortlist(state);

  exportSummaryToPdf(
    'Cascade_Ridge_Steering_PreRead.pdf',
    'Steering Committee Pre-Read — Cascade Ridge Beverage Co.',
    `Distributed 7 days prior to Gate Review  ·  Modeled NPV: $${bc.npvM.toFixed(2)}M  ·  Finance-Validated: $${bc.financeValidatedAnnualNetM.toFixed(2)}M/yr`,
    [
      {
        heading: '1. Executive Situation & Honest Value Funnel',
        body: `Cascade Ridge Beverage Co. ($180M revenue, $28M EBITDA) identified $${banner.valueIdentifiedM.toFixed(1)}M/yr across 52 brainstormed ideas. Screening against our ISA-95 reference architecture narrowed the field to 9 feasible use cases ($${banner.feasibleValueM.toFixed(1)}M/yr). Applying the Capacity-vs-Demand rule and removing double-counting yields $${bc.modeledAnnualNetM.toFixed(2)}M/yr net modeled value (5-yr NPV $${bc.npvM.toFixed(2)}M, Payback Month ${bc.paybackMonth}, P50 NPV $${mc.p50M.toFixed(2)}M). Under Plant Controller challenges (A-004 at 90k cases; A-005 at 50% avoidable OT), $${bc.financeValidatedAnnualNetM.toFixed(2)}M/yr is already Finance-validated.`,
      },
      {
        heading: '2. Shortlist Economics & Capacity-vs-Demand Discipline',
        body: smed.explanationSentence,
        tableHead: ['Use Case', 'Wave', 'Modeled ($M/yr)', 'One-Time ($K)', 'Primary Lever'],
        tableBody: shortlist.map((u) => [
          u.name,
          u.wave,
          `$${u.annualValueBaseM.toFixed(2)}M`,
          `$${u.oneTimeCostK}K`,
          u.mainLever,
        ]),
      },
      {
        heading: '3. Readiness, Pilot Governance & Requested Decision',
        body: `Organizational readiness scores ${readiness.overallScore.toFixed(2)}/5.0 (50% People, 30% Technology, 20% Business Value). Wave 1 prioritizes Historian/UNS, L3 SMED, SparkMES, and L1 Fill-Weight while running an IT-hardened 8-week pilot on the L1 Seamer before Wave 2 cutover. Action requested: approve Wave 1 SOW ($1.13M CapEx) and Gate 2 KPI sign-off criteria.`,
      },
    ]
  );
}

export async function exportSowDocx(
  state: AppState,
  bc: BusinessCaseMetrics
) {
  const shortlist = getDynamicShortlist(state);
  const realization = getSeededRealizationSeries();
  const ytdActualM = realization.filter((p) => p.month <= 9).reduce((s, p) => s + p.actualK, 0) / 1000;

  const makeTable = (headers: string[], rows: string[][]) =>
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: headers.map(
            (h) =>
              new TableCell({
                shading: { fill: '0F2744' },
                children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, color: 'FFFFFF', size: 18 })] })],
              })
          ),
        }),
        ...rows.map(
          (r) =>
            new TableRow({
              children: r.map(
                (cell) =>
                  new TableCell({
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                      bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                      left: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                      right: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                    },
                    children: [new Paragraph({ children: [new TextRun({ text: cell, size: 18 })] })],
                  })
              ),
            })
        ),
      ],
    });

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            heading: HeadingLevel.TITLE,
            children: [new TextRun({ text: 'Statement of Work — Cascade Ridge Smart Manufacturing Program', bold: true, color: '0F2744' })],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'ILLUSTRATIVE TEMPLATE DEMONSTRATION — Fictional fees and timelines linked live to the Lever Business Case Model.',
                italics: true,
                color: '64748B',
              }),
            ],
          }),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: '1. Background & Objectives' }),
          new Paragraph(
            `Engagement Type: ${state.setup.engagementType}. Client: ${state.setup.clientName} (${state.setup.plantName}). Target Value: $${bc.modeledAnnualNetM.toFixed(2)}M/yr net modeled ($${bc.financeValidatedAnnualNetM.toFixed(2)}M/yr Finance-validated), 5-Year NPV $${bc.npvM.toFixed(2)}M, Payback Month ${bc.paybackMonth}. (Simulated YTD Realized Reference: $${ytdActualM.toFixed(2)}M.)`
          ),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: '2. Scope by Phase & Follow-On Engineering Assessments' }),
          new Paragraph(
            'Wave 1 (Months 1–6): Deploy Ignition Historian & ISA-95 Unified Namespace, SparkMES OEE & Automated Downtime Capture across L1–L3, L3 SMED Digital Checklists, and L1 Closed-Loop Fill-Weight Control. Execute 8-week L1 Seamer Predictive Maintenance Pilot.'
          ),
          new Paragraph(
            'Follow-On Flexware Engineering Assessments (resolving Screen 2 parked ideas): OT Network Segmentation & DMZ Assessment ($35K illustrative) to unlock camera/IIoT bandwidth; Automation Layer PLC5/SCADA Audit ($40K illustrative) for Brewhouse & Labeler tags; Risk & Safety Validation Review ($25K illustrative).'
          ),
          new Paragraph(
            'Wave 2 (Months 7–12): Scale L1 Predictive Maintenance and CIP Cycle Optimization following Gate 2 sign-off.'
          ),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: '3. Value KPIs Linked to Assumption Register' }),
          makeTable(
            ['Use Case', 'Wave', 'Modeled Value', 'One-Time Est.', 'Assumption IDs'],
            shortlist.map((u) => [
              u.name,
              u.wave,
              `$${u.annualValueBaseM.toFixed(2)}M/yr`,
              `$${u.oneTimeCostK}K`,
              u.assumptionIds.join(', '),
            ])
          ),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: '4. Timeline & Decision Gates' }),
          makeTable(
            ['Gate', 'Month', 'Release Criteria', 'Owner'],
            state.decisionGates.map((g) => [g.name, `Month ${g.month}`, g.criteria, g.owner])
          ),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: '5. Client Responsibilities & Exclusions' }),
          new Paragraph(
            `Client provides named SMEs (${state.stakeholders.reduce((s, x) => s + x.smeHoursPerWeek, 0)} hrs/wk committed across Operations, Finance, IT, OT, Quality), OT firewall window approvals, and L3 changeover staging access. Out of scope: ${state.setup.functionsOutOfScope.join('; ')}.`
          ),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: '6. Illustrative Commercial Options' }),
          new Paragraph(
            'Option A — Fixed Fee by Phase ($1.13M Wave 1 / $370K Wave 2 illustrative): Predictable CapEx certainty aligned with Finance budgeting.'
          ),
          new Paragraph(
            'Option B — Fixed Fee Base + Value-Linked Success Bonus (85% base fee + 15% bonus paid only upon Finance-verified Gate 2/4 KPI realization): Recommended for Cascade Ridge to align Flexware incentives directly with Controller-verified outcomes.'
          ),
          new Paragraph(
            'Option C — Time & Materials with Not-to-Exceed Cap: Suits exploratory OT/Automation assessments where legacy PLC scope is still being discovered.'
          ),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Cascade_Ridge_Statement_of_Work.docx';
  a.click();
  URL.revokeObjectURL(url);
}

import { BannerMetrics, BusinessCaseMetrics, SmedComparisonResult } from '../engine/calculations';
import { Screen2TabKey, ScreenId } from '../types/lever';

export interface WalkthroughStepDef {
  stepNumber: number;
  timing: string;
  title: string;
  screenId: ScreenId;
  screen2Tab?: Screen2TabKey;
  screenLabel: string;
  whatToClick: string[];
  talkingPoint: string;
  postingSignal: string;
}

export function buildWalkthroughSteps(
  banner: BannerMetrics,
  bc: BusinessCaseMetrics,
  smed: SmedComparisonResult
): WalkthroughStepDef[] {
  return [
    {
      stepNumber: 1,
      timing: '0:00 – 0:20',
      title: 'Open on the Shrinking 4-Number Value Banner',
      screenId: 'screen-0',
      screenLabel: 'Banner & Screen 0 · Engagement Intake',
      whatToClick: [
        'Point across the 4 headline cards from left to right.',
        'Click "Formula" on Finance-Validated to open the Show Derivation drawer, then close it.',
      ],
      talkingPoint: `"We identified $${banner.valueIdentifiedM.toFixed(1)}M across 52 ideas, $${banner.feasibleValueM.toFixed(1)}M survived technical feasibility, Finance has validated $${banner.financeValidatedValueM.toFixed(2)}M of the $${bc.modeledAnnualNetM.toFixed(2)}M shortlist, and $${banner.valueRealizedToDateM.toFixed(2)}M is realized to date. The numbers shrink from left to right on purpose—that discipline is how you keep Finance in the room."`,
      postingSignal: 'Stakeholder intake, governance alignment, and honest executive framing.',
    },
    {
      stepNumber: 2,
      timing: '0:20 – 0:45',
      title: 'Translate OEE Losses into Dollars on L3',
      screenId: 'screen-1',
      screenLabel: 'Screen 1 · Opportunity Portfolio (Step 1)',
      whatToClick: [
        'Ensure "L3 Variety Pack" is selected in the line switcher.',
        'Toggle the OEE Loss Waterfall from "Hours" to "Dollars" and inspect the L3 changeover breakdown.',
        'Optional: type "seamer jam" in the operator downtime notes search box.',
      ],
      talkingPoint: `"Here is 12 months of Ignition-shaped MES telemetry. L3 Variety Pack runs at 49% OEE because of four 75-minute changeovers a day. Switching the waterfall from hours to dollars translates lost availability straight into P&L impact—while our 52-idea portfolio and ISA-95 target architecture set the yardstick before deep modeling."`,
      postingSignal: 'OEE, changeover, scrap, downtime analysis and ISA-95 / Ignition MES fluency.',
    },
    {
      stepNumber: 3,
      timing: '0:45 – 1:15',
      title: 'The Key Moment: Capacity vs. Demand Rule',
      screenId: 'screen-2',
      screen2Tab: 'valuetree',
      screenLabel: 'Screen 2 · Tab B: Value Tree & SMED Rule',
      whatToClick: [
        'Compare the red Naive ($5.69M) card vs. the Defensible ($' + (smed.defensibleAnnualDollars / 1e6).toFixed(2) + 'M) card.',
        'Flip the "L3 Variety Pack Constraint Rule" toggle between Peak Capacity-Constrained and Demand-Constrained All Year.',
        'Click a leaf in the EBITDA Value Tree to show the structured value hypothesis.',
      ],
      talkingPoint: `"Naive business cases multiply every freed minute by contribution margin—claiming $${(smed.naiveAnnualDollars / 1e6).toFixed(2)}M. Because L3 is only sold out during the 126-day summer peak (126k unmet cases), off-peak days only save crew overtime. Defensible value is $${(smed.defensibleAnnualDollars / 1e6).toFixed(2)}M. This is the conversation I have with your clients’ controllers before they have it with me."`,
      postingSignal: 'P&L rigor, value trees, and preventing phantom ROI rejections by Finance.',
    },
    {
      stepNumber: 4,
      timing: '1:15 – 1:40',
      title: 'Screen 52 → 9 Feasible, Then Prioritize',
      screenId: 'screen-2',
      screen2Tab: 'feasibility',
      screenLabel: 'Screen 2 · Tabs A & C: Funnel, Matrix & Enablers',
      whatToClick: [
        'Point to the 52 → 31 → 9 funnel and scroll to a red Parked row (e.g. OPP-10) showing its blocking gap and unlocking Flexware Engineering Assessment.',
        'Switch to Tab C ("Matrix, Enablers & Double-Counting"), move a weight slider to show Robust top-5 stability, and point out the -$0.20M double-counting check.',
      ],
      talkingPoint: `"Following Flexware’s playbook, we screen feasibility before building financial models. Twenty-two ideas park behind OT Network, Automation, or Data gaps—turning into clear follow-on Flexware Engineering Assessments. On the matrix, Quick Wins stay robust across weights, and the Historian enabler gets honest credit for unlocking $1.48M/yr."`,
      postingSignal: 'Feasibility before deep modeling, Flexware assessment pull-through, and double-counting discipline.',
    },
    {
      stepNumber: 5,
      timing: '1:40 – 2:05',
      title: 'Partner with Finance & Trace NPV',
      screenId: 'screen-2',
      screen2Tab: 'finance',
      screenLabel: 'Screen 2 · Tabs D & E: DCF, Monte Carlo & Finance Mode',
      whatToClick: [
        'Turn on "Switch to Finance Mode", challenge an assumption (e.g., A-010 or A-004), and watch "3. Finance-Validated" drop in the top banner while "Total Modeled" stays intact.',
        'Click Tab D ("5-Yr DCF, Tornado & Monte Carlo") and click "Show derivation" on 5-Year NPV ($' + bc.npvM.toFixed(2) + 'M).',
      ],
      talkingPoint: `"Instead of defending a static spreadsheet, we put the Plant Controller inside the Assumption Register. When Marcus Vance challenges unmet peak demand from 126k to 90k cases, Finance-Validated value updates transparently without erasing the consultant’s modeled case—and every NPV, Tornado bar, and 5,000-run Monte Carlo percentile stays auditable."`,
      postingSignal: 'Engaging Finance early as partners and validating every derivation.',
    },
    {
      stepNumber: 6,
      timing: '2:05 – 2:25',
      title: 'De-Risk the Pilot Before Day 1',
      screenId: 'screen-3',
      screenLabel: 'Screen 3 · Proof-of-Concept Planner (Step 3)',
      whatToClick: [
        'Scroll the 9-item IT/OT Deployment-Readiness Checklist (PLC tags, DMZ firewall rules, compute topology, 2 a.m. support).',
        'Optionally change the Week-8 Measured Downtime Reduction % and click "Record Gate Result" to show live Screen 2 coupling.',
      ],
      talkingPoint: `"Flexware’s whitepaper warns that pilots built on historical extracts fail in production when IT discovers firewall and change-control rules late. This checklist puts IT, OT, and 2 a.m. support owners on record before the 8-week L1 Seamer pilot starts—and feeds pilot results straight back into the NPV model."`,
      postingSignal: 'Production-relevant POCs, IT/OT governance, and closing the execution gap.',
    },
    {
      stepNumber: 7,
      timing: '2:25 – 2:40',
      title: 'Export Single-Source Executive Deliverables',
      screenId: 'deliverables',
      screenLabel: 'Deliverables Studio · PPTX, Pre-Read PDF & Word SOW',
      whatToClick: [
        'Flip through the 8-slide Executive Readout preview (full-sentence takeaway titles).',
        'Point to the SOW commercial options (Fixed + Value-Linked Success Bonus) and click "Download PowerPoint (.pptx)" or show the export buttons.',
      ],
      talkingPoint: `"The 8-slide Executive Readout, 2-page Steering Pre-Read, and illustrative Execution SOW pull every number from the exact same live calculation engine—so the deck, the memo, and the contract can never disagree."`,
      postingSignal: 'Owning deliverables end-to-end and converting assessments into commercial SOWs.',
    },
    {
      stepNumber: 8,
      timing: '2:40 – 3:00',
      title: 'Close on Accountability & Value Realization',
      screenId: 'screen-6',
      screenLabel: 'Screen 6 · Value Realization & Scale (Step 6)',
      whatToClick: [
        'Select "L1 Predictive Maintenance" in the filter dropdown to isolate the Months 1–5 lag.',
        'Point to the 55% early alert adoption rate in the scorecard and the -$90K Variance Log entry, then highlight the Multi-Site Scale Case and Managed Services retainer.',
      ],
      talkingPoint: `"I don’t stop at the recommendation. Twelve months post-go-live, SMED beat plan, while Predictive Maintenance lagged by $90K early on—not because the sensors failed, but because technician alert adoption was 55%. Pairing KPI tracking with adoption fixes that gap and proves the case for scaling SparkMES to Plant 2."`,
      postingSignal: 'Staying engaged through execution as the value and outcome owner.',
    },
  ];
}

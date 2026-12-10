import { GlossaryTerm } from '../types/lever';

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  // Plant and operations
  {
    term: 'OEE',
    aliases: ['Overall Equipment Effectiveness'],
    category: 'Plant & Operations',
    definition:
      'The share of a machine’s theoretical maximum output that actually became good product. OEE = Availability × Performance × Quality. 100% means running all planned time, at full speed, with no defects.',
  },
  {
    term: 'Availability',
    category: 'Plant & Operations',
    definition:
      'Share of planned production time the line was actually running. Lost to breakdowns, changeovers, and waiting on material.',
  },
  {
    term: 'Performance',
    category: 'Plant & Operations',
    definition:
      'When running, how fast versus its rated speed. Lost to slow running and short "micro-stops" under a few minutes.',
  },
  {
    term: 'Quality',
    category: 'Plant & Operations',
    definition: 'Share of units produced that were good. Lost to scrap and rework.',
  },
  {
    term: 'Downtime',
    aliases: ['Unplanned downtime', 'Planned downtime'],
    category: 'Plant & Operations',
    definition:
      'Time a line is planned to run but is stopped. Unplanned downtime is breakdowns; planned downtime is scheduled maintenance and breaks.',
  },
  {
    term: 'Changeover',
    aliases: ['Changeovers'],
    category: 'Plant & Operations',
    definition:
      'Switching a line from one product to another (new labels, packaging, settings, cleaning). The line makes nothing during it.',
  },
  {
    term: 'SMED',
    aliases: ['Single-Minute Exchange of Die'],
    category: 'Plant & Operations',
    definition:
      'A Lean method for shortening changeovers: move as many steps as possible to before or after the stop ("external" work) and streamline what must happen during it ("internal" work).',
  },
  {
    term: 'Scrap and giveaway',
    aliases: ['Giveaway', 'Scrap'],
    category: 'Plant & Operations',
    definition:
      'Scrap is product thrown away. Giveaway is product given free by overfilling containers above the labeled amount.',
  },
  {
    term: 'MTBF',
    aliases: ['MTTR', 'MTBF and MTTR'],
    category: 'Plant & Operations',
    definition:
      'Mean Time Between Failures (how long equipment runs between breakdowns) and Mean Time To Repair (how long a fix takes).',
  },
  {
    term: 'CIP',
    aliases: ['Clean-In-Place'],
    category: 'Plant & Operations',
    definition:
      'Automated cleaning of tanks and pipes without taking them apart. Uses water, chemicals, heat, and time.',
  },
  {
    term: 'Bottleneck',
    aliases: ['Constraint', 'Capacity-constrained', 'Demand-constrained'],
    category: 'Plant & Operations',
    definition:
      'The slowest step that limits a whole line or plant. Gains elsewhere do not raise total output.',
  },

  // Systems and technology
  {
    term: 'MES',
    aliases: ['SparkMES', 'Manufacturing Execution System'],
    category: 'Systems & Technology',
    definition:
      'Software that tracks what happens on the plant floor in real time: production orders, output, downtime, quality, and traceability.',
  },
  {
    term: 'SCADA',
    aliases: ['HMI', 'SparkSCADA', 'SCADA / HMI'],
    category: 'Systems & Technology',
    definition:
      'SCADA is supervisory software that monitors and controls equipment; the HMI is the operator’s screen for it.',
  },
  {
    term: 'PLC',
    aliases: ['PLCs'],
    category: 'Systems & Technology',
    definition: 'Programmable Logic Controller, the industrial computer that runs a machine.',
  },
  {
    term: 'OT',
    aliases: ['Operational Technology'],
    category: 'Systems & Technology',
    definition:
      'The hardware and software that run physical equipment, as opposed to IT, which runs business systems.',
  },
  {
    term: 'IIoT',
    aliases: ['Industrial Internet of Things'],
    category: 'Systems & Technology',
    definition:
      'Sensors and connected devices that send machine data (vibration, temperature, power) to software.',
  },
  {
    term: 'Ignition',
    category: 'Systems & Technology',
    definition:
      'An industrial software platform by Inductive Automation used to build SCADA, MES, and data applications. Flexware is a Gold-Certified, Premier Ignition integrator.',
  },
  {
    term: 'Historian',
    category: 'Systems & Technology',
    definition: 'A database built to store time-stamped machine data (tags) for years.',
  },
  {
    term: 'Tag',
    aliases: ['Tags'],
    category: 'Systems & Technology',
    definition: 'One named data point from a machine, such as Filler1.Speed.',
  },
  {
    term: 'Contextualized data',
    category: 'Systems & Technology',
    definition:
      'Machine data labeled with business meaning: which order, product, line, and shift it belongs to. Raw tags without context cannot drive most analytics.',
  },
  {
    term: 'Unified Namespace',
    aliases: ['UNS'],
    category: 'Systems & Technology',
    definition:
      'A single, organized structure where every system publishes and finds plant data, instead of point-to-point connections.',
  },
  {
    term: 'ISA-95',
    category: 'Systems & Technology',
    definition:
      'An industry standard that defines plant levels (enterprise, site, area, line, work cell) and how business and plant systems exchange data.',
  },
  {
    term: 'Reference architecture',
    category: 'Systems & Technology',
    definition:
      'The target design for how plant systems should be layered and connected. Used as the yardstick for feasibility.',
  },
  {
    term: 'Proof of concept',
    aliases: ['POC'],
    category: 'Systems & Technology',
    definition: 'A small, time-boxed test of a solution to prove it works before full investment.',
  },

  // Financial and consulting
  {
    term: 'P&L',
    aliases: ['Profit and loss statement'],
    category: 'Financial & Consulting',
    definition: 'A company’s revenue, costs, and profit for a period.',
  },
  {
    term: 'COGS',
    aliases: ['Cost of goods sold'],
    category: 'Financial & Consulting',
    definition: 'Direct cost to make the product: materials, labor, and plant overhead.',
  },
  {
    term: 'Conversion cost',
    category: 'Financial & Consulting',
    definition:
      'The part of COGS spent turning materials into product: labor, maintenance, utilities, depreciation.',
  },
  {
    term: 'Contribution margin',
    category: 'Financial & Consulting',
    definition: 'Price minus variable cost per unit. The profit each extra unit sold adds.',
  },
  {
    term: 'EBITDA',
    category: 'Financial & Consulting',
    definition:
      'Earnings before interest, taxes, depreciation, and amortization. A common measure of operating profit.',
  },
  {
    term: 'Value lever',
    category: 'Financial & Consulting',
    definition:
      'A specific operational change that moves a financial line, such as "cut changeover time" moving "conversion labor cost."',
  },
  {
    term: 'Value tree',
    category: 'Financial & Consulting',
    definition:
      'A diagram that breaks a financial result (like EBITDA) into its drivers, then those drivers into operational levers.',
  },
  {
    term: 'Value hypothesis',
    category: 'Financial & Consulting',
    definition:
      'A testable claim: if we do X, metric Y moves from A to B, worth $Z, because of mechanism M.',
  },
  {
    term: 'Use case',
    category: 'Financial & Consulting',
    definition:
      'One specific technology application, such as "predictive maintenance on the can seamer."',
  },
  {
    term: 'Business case',
    category: 'Financial & Consulting',
    definition: 'The financial argument for an investment: costs, benefits, timing, and risk.',
  },
  {
    term: 'NPV',
    aliases: ['Net present value'],
    category: 'Financial & Consulting',
    definition:
      'All future cash flows of a project, converted to today’s dollars using a discount rate, minus the investment. Positive means it beats the required return.',
  },
  {
    term: 'WACC',
    aliases: ['Discount rate'],
    category: 'Financial & Consulting',
    definition:
      'The minimum annual return the company requires. WACC (weighted average cost of capital) is the usual choice.',
  },
  {
    term: 'IRR',
    aliases: ['Internal rate of return'],
    category: 'Financial & Consulting',
    definition: 'The discount rate at which NPV equals zero. Higher is better.',
  },
  {
    term: 'Payback period',
    aliases: ['Payback month'],
    category: 'Financial & Consulting',
    definition: 'Months until cumulative benefits repay the investment.',
  },
  {
    term: 'ROI',
    category: 'Financial & Consulting',
    definition: 'Total benefit minus total cost, divided by total cost.',
  },
  {
    term: 'Tornado chart',
    aliases: ['Sensitivity'],
    category: 'Financial & Consulting',
    definition:
      'Shows how much the result moves when each assumption moves. The widest bar is the assumption that matters most.',
  },
  {
    term: 'Monte Carlo simulation',
    category: 'Financial & Consulting',
    definition:
      'Runs the model thousands of times with assumptions randomly varied within realistic ranges, giving a range of outcomes and their likelihood.',
  },
  {
    term: 'P10 / P50 / P90',
    aliases: ['P10', 'P50', 'P90'],
    category: 'Financial & Consulting',
    definition:
      'Outcomes at the 10th, 50th, and 90th percentile of the simulation: a pessimistic, typical, and optimistic case.',
  },
  {
    term: 'Steering committee',
    category: 'Financial & Consulting',
    definition: 'The group of client leaders that approves direction and funding.',
  },
  {
    term: 'Champion',
    category: 'Financial & Consulting',
    definition: 'A respected client insider who promotes the program.',
  },
  {
    term: 'SOW',
    aliases: ['Statement of work'],
    category: 'Financial & Consulting',
    definition:
      'The contract document that defines scope, deliverables, timeline, and fees for the next phase.',
  },
];

export function findGlossaryTerm(query: string): GlossaryTerm | undefined {
  const q = query.trim().toLowerCase();
  return GLOSSARY_TERMS.find(
    (g) =>
      g.term.toLowerCase() === q ||
      g.aliases?.some((a) => a.toLowerCase() === q)
  );
}

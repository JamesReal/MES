# Lever — Smart Manufacturing Value Case Studio

Demo project spec for James G. Real · Target role: Senior Consultant, Smart Manufacturing, Flexware Innovation · December 2026

## 1. Pitch

Lever is a web app that runs one complete Smart Manufacturing advisory engagement for a fictional food and beverage plant, following the six-step playbook Flexware publishes, from the first stakeholder interview to proof that the promised savings showed up.

**What it does, in one paragraph.** The user starts with a plant's production data (downtime, output, scrap) and its profit and loss statement. Lever turns lost production time into dollars, generates a long list of improvement ideas, screens them for technical feasibility against a reference architecture, builds a business case for the survivors that the client's finance team can check line by line, plans a proof of concept that is designed to survive production IT rules, sequences a roadmap, and produces the executive presentation and statement of work. After go-live, it tracks whether each project delivered what it promised.

**Why this fits the job.** The Flexware posting describes a Senior Consultant who owns the value case and the executive narrative and then stays on through execution as the value owner. Flexware's own whitepaper argues that manufacturers do not have a vision problem, they have an execution problem, and lays out a six-step playbook to close that gap. Lever is that playbook built as working software. It also answers a specific line in the posting: build reusable methods, templates, and tooling that make each engagement faster than the last.

**What the hiring team should conclude.** This candidate already thinks the way Flexware's advisors think: value first, feasibility before deep analysis, finance as a partner, plant-floor reality over slideware, and accountability for outcomes. And he can build the tools himself.

**Instruction to the building AI.** Build this as a polished, self-contained web application with a seeded synthetic dataset. Every number on screen must be traceable to its inputs through a visible derivation. Every screen must explain itself: a short plain-language note at the top of each screen says what the screen is for, what the user should do on it, and what decision it supports. Credibility and rigor come before flash, but the visuals must look like a top consulting firm's work.

## 2. Flexware context and how Lever uses it

Flexware Innovation is a manufacturing systems integrator and engineering firm founded in 1996, headquartered in Fishers, Indiana, and now part of the Hitachi Group. Its homepage lists about 205 full-time employees, 6,392 projects implemented, and 515 clients served. The demo should speak Flexware's language, reference its real service lines, and position the Smart Manufacturing practice as the front door that leads clients into Flexware's engineering work.

**What Flexware sells (from its site), and the hook for each in Lever:**

| Flexware offering | What it is | How Lever references it |
| --- | --- | --- |
| Smart Manufacturing (consulting) | The advisory practice this role sits in: strategy, value cases, roadmaps | The whole app is this practice's engagement workflow |
| Engineering Assessments | Four assessment types: Functional Requirements and Specification, OT Network, Automation Layer, Risk and Safety | Screen 2's feasibility check scores each use case on these four dimensions, and the SOW offers them as follow-on work |
| MES Integration and SparkMES | SparkMES is Flexware's own modular Manufacturing Execution System, built on Inductive Automation's Ignition platform, covering OEE, traceability, and inventory | The synthetic data is shaped like an Ignition-based OEE and downtime module export, and the roadmap names an MES and OEE foundation as the Wave 1 enabler |
| HMI / SCADA and SparkSCADA | Operator screens and supervisory control; SparkSCADA is Flexware's Ignition framework for standardizing SCADA | Feasibility scoring checks whether the line has a modern SCADA layer that can supply the needed tags |
| Ignition (Gold-Certified, Premier Integrator) | Flexware is a top-tier Ignition partner and runs Ignition training | Reference architecture uses Ignition as the plant data hub |
| Industrial Data Management, Business Intelligence | Historians, data pipelines, dashboards | Reference architecture includes a historian and a contextualized data layer |
| Automation and Controls | PLCs, control panels, legacy automation upgrades (Rockwell, Ignition, OSIsoft named on its site) | Feasibility flags use cases that need controls work first |
| ERP Integration | Connecting plant systems to business systems | Value tree pulls financials that would normally come from ERP |
| Managed Services | Ongoing support after go-live | Screen 6 sizes a managed-services tail to sustain value |
| LIFT, Acumence | LIFT is Flexware's intralogistics orchestration software, deployed at Hitachi Rail's Hagerstown, Maryland plant; Acumence is listed among its products | Mentioned only as examples of Flexware-built platforms in the methodology page |

**Industries Flexware lists:** automotive and transportation, chemicals, consumer packaged goods, food and beverage, life sciences, municipal water and wastewater, steel and metal, and utilities. Lever's client is a food and beverage plant, which is on that list and matches James's brewery operations background.

**Flexware's 6-step playbook (the spine of Lever).** Flexware's 2026 whitepaper *Closing the Gap Between Strategy and Execution* lays out six steps. Lever has one screen per step:

1. **Identify and prioritize opportunities.** Build an opportunity portfolio, often 50 or more ideas, each with a simple value hypothesis, and define a reference architecture to judge them against. The goal is to narrow the field, not to build the full business case yet.
2. **Assess technical and operational feasibility.** Compare the plant's current architecture to the reference architecture, check data readiness and infrastructure fit, and narrow to the top 5 to 10. Only then do rigorous value analysis.
3. **Prove solutions in production-relevant conditions.** Test in controlled but realistic settings so the proof of concept reflects real production, and give end users early exposure.
4. **Build the implementation roadmap.** A 12-month execution plan, then a multi-year sequence for scaling across lines and sites, with dependencies, decision gates, and owners.
5. **Deploy and enable the workforce.** Multidisciplinary deployment across OT, automation, SCADA, MES, and industrial AI, plus structured training and support.
6. **Measure impact, optimize, and scale.** Track KPIs over time, confirm value is being realized, and build the evidence to scale to more sites.

**Three ideas from the whitepaper that Lever must make visible:**

- **People first.** The whitepaper says successful transformation is driven 50% by people, 30% by technology, and 20% by business value. Lever's readiness screen weights its scoring the same way.
- **Feasible wins before the biggest prize.** It warns against starting with the highest-value use case if it cannot be executed quickly, and recommends several achievable early wins. Lever's prioritization adds a "time to first value" factor and a Wave 1 rule that favors quick, feasible projects.
- **Proofs of concept fail when IT is brought in late.** Pilots built on historical data succeed in the lab, then fail in production because of firewalls, bandwidth limits, change control, and missing contextualized data pipelines. Lever's proof-of-concept planner has a deployment-readiness checklist covering exactly these items.

The whitepaper also cites two industry statistics Lever's opening screen can quote: a 2025 Rockwell Automation survey found 95% of manufacturers have invested or plan to invest in AI, but only 20% use smart manufacturing at scale; and McKinsey found the average digital transformation realizes only 31% of the expected revenue increase and 25% of the expected cost reduction.

## 3. Glossary

Every term below appears in the app or this spec. The app shows the same definitions as hover tooltips wherever the term appears on screen, and on a Glossary page.

**Plant and operations terms**

| Term | Plain-language definition |
| --- | --- |
| OEE (Overall Equipment Effectiveness) | The share of a machine's theoretical maximum output that actually became good product. OEE = Availability × Performance × Quality. 100% means running all planned time, at full speed, with no defects. |
| Availability | Share of planned production time the line was actually running. Lost to breakdowns, changeovers, and waiting on material. |
| Performance | When running, how fast versus its rated speed. Lost to slow running and short "micro-stops" under a few minutes. |
| Quality | Share of units produced that were good. Lost to scrap and rework. |
| Downtime | Time a line is planned to run but is stopped. Unplanned downtime is breakdowns; planned downtime is scheduled maintenance and breaks. |
| Changeover | Switching a line from one product to another (new labels, packaging, settings, cleaning). The line makes nothing during it. |
| SMED (Single-Minute Exchange of Die) | A Lean method for shortening changeovers: move as many steps as possible to before or after the stop ("external" work) and streamline what must happen during it ("internal" work). |
| Scrap and giveaway | Scrap is product thrown away. Giveaway is product given free by overfilling containers above the labeled amount. |
| MTBF and MTTR | Mean Time Between Failures (how long equipment runs between breakdowns) and Mean Time To Repair (how long a fix takes). |
| CIP (Clean-In-Place) | Automated cleaning of tanks and pipes without taking them apart. Uses water, chemicals, heat, and time. |
| Bottleneck / constraint | The slowest step that limits a whole line or plant. Gains elsewhere do not raise total output. |

**Systems and technology terms**

| Term | Plain-language definition |
| --- | --- |
| MES (Manufacturing Execution System) | Software that tracks what happens on the plant floor in real time: production orders, output, downtime, quality, and traceability. |
| SCADA / HMI | SCADA is supervisory software that monitors and controls equipment; the HMI is the operator's screen for it. |
| PLC | Programmable Logic Controller, the industrial computer that runs a machine. |
| OT (Operational Technology) | The hardware and software that run physical equipment, as opposed to IT, which runs business systems. |
| IIoT (Industrial Internet of Things) | Sensors and connected devices that send machine data (vibration, temperature, power) to software. |
| Ignition | An industrial software platform by Inductive Automation used to build SCADA, MES, and data applications. Flexware is a Gold-Certified, Premier Ignition integrator. |
| Historian | A database built to store time-stamped machine data (tags) for years. |
| Tag | One named data point from a machine, such as Filler1.Speed. |
| Contextualized data | Machine data labeled with business meaning: which order, product, line, and shift it belongs to. Raw tags without context cannot drive most analytics. |
| Unified Namespace (UNS) | A single, organized structure where every system publishes and finds plant data, instead of point-to-point connections. |
| ISA-95 | An industry standard that defines plant levels (enterprise, site, area, line, work cell) and how business and plant systems exchange data. |
| Reference architecture | The target design for how plant systems should be layered and connected. Used as the yardstick for feasibility. |
| Proof of concept (POC) | A small, time-boxed test of a solution to prove it works before full investment. |

**Financial and consulting terms**

| Term | Plain-language definition |
| --- | --- |
| P&L (profit and loss statement) | A company's revenue, costs, and profit for a period. |
| COGS (cost of goods sold) | Direct cost to make the product: materials, labor, and plant overhead. |
| Conversion cost | The part of COGS spent turning materials into product: labor, maintenance, utilities, depreciation. |
| Contribution margin | Price minus variable cost per unit. The profit each extra unit sold adds. |
| EBITDA | Earnings before interest, taxes, depreciation, and amortization. A common measure of operating profit. |
| Value lever | A specific operational change that moves a financial line, such as "cut changeover time" moving "conversion labor cost." |
| Value tree | A diagram that breaks a financial result (like EBITDA) into its drivers, then those drivers into operational levers. |
| Value hypothesis | A testable claim: if we do X, metric Y moves from A to B, worth $Z, because of mechanism M. |
| Use case | One specific technology application, such as "predictive maintenance on the can seamer." |
| Business case | The financial argument for an investment: costs, benefits, timing, and risk. |
| NPV (net present value) | All future cash flows of a project, converted to today's dollars using a discount rate, minus the investment. Positive means it beats the required return. |
| Discount rate / WACC | The minimum annual return the company requires. WACC (weighted average cost of capital) is the usual choice. |
| IRR (internal rate of return) | The discount rate at which NPV equals zero. Higher is better. |
| Payback period | Months until cumulative benefits repay the investment. |
| ROI | Total benefit minus total cost, divided by total cost. |
| Sensitivity / tornado chart | Shows how much the result moves when each assumption moves. The widest bar is the assumption that matters most. |
| Monte Carlo simulation | Runs the model thousands of times with assumptions randomly varied within realistic ranges, giving a range of outcomes and their likelihood. |
| P10 / P50 / P90 | Outcomes at the 10th, 50th, and 90th percentile of the simulation: a pessimistic, typical, and optimistic case. |
| Steering committee | The group of client leaders that approves direction and funding. |
| Champion | A respected client insider who promotes the program. |
| SOW (statement of work) | The contract document that defines scope, deliverables, timeline, and fees for the next phase. |

## 4. Job requirement to feature map

Each line of the posting is demonstrated by a specific screen.

| Posting requirement | Where Lever demonstrates it |
| --- | --- |
| Stakeholder intake, decision-maker identification, scope definition, alignment of client experts | Screen 0: Engagement Intake |
| Engage finance and operations early as partners in validating the value case | Screen 2: Finance Validation mode and assumption register |
| Coach internal champions; socialize with steering committees ahead of readouts | Screen 4: champion plan; deliverables: steering-committee pre-read |
| Review P&L and operating KPIs, build value trees, develop value hypotheses | Screen 1 opportunity portfolio; Screen 2 value tree |
| Prioritize on value and ease, link each use case to a lever, narrow to a defensible shortlist | Screens 1 and 2: from 50+ ideas to a feasible top 5 to 10, then a funded shortlist |
| Validate business cases with finance; assess readiness, change capacity, champions, leadership risk | Screen 2 business case; Screen 4 readiness |
| Own deliverables end to end; one coherent narrative across workstreams | Deliverable generators pull every number from one model |
| Convert assessments into execution SOWs; commercial framing and proposal narrative | SOW generator, with Flexware engineering assessments as follow-on scope |
| Reusable methods, templates, tooling; thought leadership on value realization and applied AI ROI | The app itself; methodology page; Screen 6 realization data |
| Remain engaged through implementation as value and outcome owner | Screens 5 and 6 |
| OEE, yield, scrap, changeover, downtime and their financial effect | Section 5 scenario; Screen 2 loss-to-dollars bridge |
| Familiarity with MES, OT, IIoT, data platforms to assess feasibility | Screen 2 feasibility versus a reference architecture; Screen 3 deployment checklist |
| Validate how figures are derived | "Show derivation" panel on every number |
| Generative AI proficiency and responsible AI practices | Narrative assistant with stated guardrails |
| 30 to 40% client travel; plant floor to executive credibility | Demo script shows the same numbers at plant-floor and boardroom level |

## 5. The fictional client

The client is Cascade Ridge Beverage Co., a mid-market food and beverage manufacturer with one plant in scope, three packaging lines, and a variety-pack line that sells out every summer. Every number below is fictional but internally consistent, so the math on every screen reconciles.

**Why this client.** Food and beverage is one of Flexware's listed industries, packaging lines produce exactly the OEE, changeover, scrap, and downtime problems the posting names, and James can speak to them from years of brewery operations.

**Plant structure (ISA-95 levels).** Enterprise: Cascade Ridge Beverage Co. → Site: Cascade Ridge Plant → Areas: Brewhouse and Blending, Packaging, Utilities → Lines: L1 Cans, L2 Bottles, L3 Variety Pack → Work units on each line: filler, seamer or capper, pasteurizer, labeler, case packer, palletizer.

**Current systems (the "as-is" architecture, used on Screen 2).** PLCs on every machine; a 12-year-old SCADA system on L1 and L2 only; no MES, so downtime is written on paper sheets and typed into a spreadsheet weekly; no historian; ERP on the business side with no automatic link to the plant floor; one shared IT/OT network with no separation. These gaps are deliberate: they make feasibility scoring meaningful and make an MES and data foundation a natural first step.

**Annual financials**

| Line item | Amount | Note |
| --- | --- | --- |
| Net revenue | $180M | About 8.2M cases at an average $22 per case |
| Materials | $78M | Cans, bottles, liquid ingredients, packaging |
| Conversion cost | $38M | Labor $19M, maintenance $7M, utilities $6M, depreciation $5M, other $1M |
| Freight-in and other COGS | $10M |  |
| Gross margin | $54M | 30% of revenue |
| SG&A | $31M | Sales, general, and administrative |
| Operating profit | $23M |  |
| EBITDA | $28M | Operating profit plus the $5M depreciation |

Other finance inputs: contribution margin $9 per case; hourly operator wage $32, overtime rate $48; discount rate (WACC) 10%. All are editable in the app.

**Operating baseline.** Lines are planned to run 16 hours a day (960 minutes).

| Line | Rated speed | Availability | Performance | Quality | OEE | Main loss |
| --- | --- | --- | --- | --- | --- | --- |
| L1 Cans | 25 cases/min | 78% | 85% | 93.5% | 62% | Seamer jams, unplanned filler stops |
| L2 Bottles | 12.5 cases/min | 74% | 83% | 94.4% | 58% | Labeler micro-stops, glass breakage |
| L3 Variety Pack | 20 cases/min | 61% | 86% | 93.4% | 49% | Four changeovers a day averaging 75 minutes |

Check: OEE is the three percentages multiplied, for example L3 = 0.61 × 0.86 × 0.934 = 0.49.

Other baseline facts: scrap and giveaway cost about 2.8% of material spend ($2.2M), with can overfill a known giveaway issue; CIP and refrigeration are the largest utility loads.

**Demand situation, which decides what an improvement is worth.** L1 and L2 are demand-constrained all year: they can already make more than customers buy. L3 is capacity-constrained in peak season (May through September, 21 weeks at 6 days a week, 126 days) and loses about 9% of its 1.4M peak-season case orders, roughly 126,000 cases. The rest of the year (31 weeks at 5 days, 155 days) L3 is demand-constrained too.

**The rule Lever is built around: freed-up time is only worth revenue if someone will buy the extra product.**

- On a capacity-constrained line, extra output is sold, so each extra case is worth its contribution margin, up to the amount of unmet demand.
- On a demand-constrained line, nobody will buy extra output, so the freed time is worth only the cost it saves: overtime, shifts, energy, or maintenance.

**Worked example: SMED on L3 cuts changeovers from 75 to 40 minutes.**

1. Time saved: 4 changeovers × 35 minutes = 140 minutes a day.
2. Good cases per running minute on L3: 20 × 0.86 × 0.934 = 16.1.
3. Extra capacity per day: 140 × 16.1 = about 2,250 cases.
4. Peak season: 2,250 × 126 days = 283,500 cases of new capacity, but only 126,000 cases of unmet demand exist. Value = 126,000 × $9 = $1.13M.
5. Off-peak: no extra sales, so the 140 minutes shortens the run. Saving = 2.33 hours × 8 operators × $48 overtime rate × 155 days = $0.14M.
6. Defensible annual value: about $1.27M.
7. Naive value (every freed minute sold at margin, all 281 days): 2,250 × 281 × $9 = about $5.7M.

The gap between $5.7M and $1.27M is the most common way smart manufacturing business cases get inflated and later rejected by finance. Lever shows both numbers side by side on Screen 2 with a per-line toggle, and explains the difference in a sentence.

## 6. App structure

Lever has seven screens, one for engagement setup plus one for each step of Flexware's playbook, and three document generators. The left sidebar lists the screens in order with a status for each: Not started, In progress, or Validated.

1. **Screen 0, Engagement Intake.** Who the client is, what is in scope, who decides.
2. **Screen 1, Opportunity Portfolio** (playbook step 1). From the plant data, generate 50+ ideas, each with a one-line value hypothesis, and define the reference architecture.
3. **Screen 2, Feasibility, Value and Business Case** (playbook step 2). Screen ideas for feasibility, narrow to the top 5 to 10, then build the value tree and a finance-validated business case.
4. **Screen 3, Proof-of-Concept Planner** (playbook step 3). Design a pilot that will survive production conditions and IT rules.
5. **Screen 4, Readiness and Roadmap** (playbook step 4). Score organizational readiness, plan champions, and sequence a 12-month plan plus a multi-year scale plan with decision gates.
6. **Screen 5, Deployment and Workforce Enablement** (playbook step 5). Who is trained on what, when, and how adoption is measured.
7. **Screen 6, Value Realization and Scale** (playbook step 6). Promised versus actual value after go-live, and the case for rolling out to more sites.

**Elements on every screen:**

- **Headline banner** across the top with four numbers that shrink from left to right: value identified (all ideas), feasible value (survived Screen 2's feasibility screen), finance-validated value, and value realized to date. The honest shrinkage is the app's signature: it signals discipline, not hype.
- **"About this screen" panel**, collapsed by default, with three sentences: what this screen is for, what to do here, and which decision it supports. It also names the playbook step and the Flexware service it connects to.
- **Glossary tooltips** on every term from Section 3.
- **"Show derivation"** on every number: the formula, the inputs and where each came from, and the assumption IDs, so a controller could reproduce it in a spreadsheet.
- **Export** button: the current screen to PDF, and data tables to Excel.

## 7. Screen 0: Engagement Intake

This screen sets up the engagement: what kind of work it is, what is in and out of scope, who the decision makers are, and where each stakeholder stands.

**Why it matters.** The posting opens with stakeholder intake, decision-maker identification, scope definition, and aligning client experts. Engagements that skip this step deliver a good analysis to the wrong people.

**What the user sees and does:**

- **Engagement setup form.** Engagement type (choose one: Value and Business Case Assessment, Organizational Readiness Assessment, Executive Alignment, Implementation Roadmap); scope (plant, lines, functions in and out of scope, each as a checklist); timeline in weeks; and three success criteria written as measurable outcomes, for example "steering committee approves a funded Wave 1 by week 8."
- **Stakeholder register.** A table with name (fictional), title, function (Operations, Finance, Engineering, IT, OT/Automation, Quality, Safety), decision role (Decides, Influences, Informed), current stance (Champion, Supportive, Neutral, Skeptical), and what they care about most, in their own words. Pre-loaded with ten people, including a plant manager who is a champion, a plant controller who is skeptical and owns finance sign-off, an IT director worried about network security, and a maintenance manager with no spare time.
- **Stakeholder map.** A scatter plot: influence on the vertical axis, support on the horizontal. Four labeled quadrants tell the consultant what to do with each person: Keep close (high influence, supportive), Convert (high influence, skeptical), Coach and enlist (lower influence, supportive), Monitor (lower influence, skeptical).
- **Subject-matter expert plan.** For each function, who the client expert is and how many hours of their time the engagement needs per week. This makes the ask on the client visible up front.

**Output.** A one-page engagement charter generated from the form: objective, scope, success criteria, decision makers, the client time required, and the interview schedule. Exportable to PDF.

## 8. Screen 1: Opportunity Portfolio (playbook step 1)

This screen finds where value is lost in the plant and turns it into a broad list of improvement ideas, each with a quick value estimate, and defines the reference architecture the ideas will be judged against. It deliberately does not build detailed business cases yet; Flexware's playbook says to narrow the field first.

**Part A: Where the plant loses value.**

- **KPI tiles per line:** OEE, availability, performance, quality, changeover minutes per day, scrap rate, MTBF, MTTR. Each tile shows the value, a 13-week trend sparkline, and a tooltip definition.
- **OEE loss waterfall per line.** A bar that starts at theoretical capacity (rated speed × all planned time) and steps down through each loss: unplanned downtime, changeovers, minor stops, slow running, and quality loss, ending at good output. A toggle switches the units between hours, cases, and dollars. In dollars, each loss is priced with the capacity-versus-demand rule from Section 5.
- **Downtime Pareto chart.** Downtime reasons ranked from largest to smallest, with a cumulative line, filterable by line, shift, and machine. It shows that a few causes drive most of the loss.
- **Changeover breakdown for L3.** Each changeover split into internal steps (line must be stopped) and external steps (could be done while running), by product-family switch. This sets up the SMED idea.

**Part B: The opportunity portfolio.** Pre-load 52 ideas across eight categories so the screen shows a realistic brainstorm. Examples per category:

- **Downtime and reliability:** automated downtime capture through an MES; predictive maintenance on the L1 seamer using vibration sensors; maintenance planning and spare-parts optimization.
- **Changeover:** SMED program for L3; digital changeover checklists; product-sequence optimization to cut the number of changeovers.
- **Quality:** inline vision inspection of fill level and seams; statistical process control on blending; automated quality hold and release.
- **Material yield:** fill-weight control to cut giveaway; brewhouse and blending yield analytics.
- **Energy and utilities:** CIP cycle optimization; refrigeration and compressed-air monitoring.
- **Planning and scheduling:** finite-capacity scheduling of the packaging lines; ERP-to-MES order integration.
- **Workforce:** digital work instructions; operator rounds on tablets.
- **Data foundation and AI:** historian and contextualized data layer on Ignition; AI-assisted root-cause search over downtime notes; AI-generated shift handover summaries.

Each idea is one row with: name, category, the value lever it pulls, a one-sentence value hypothesis, and a rough value range (low and high, order of magnitude only). The user can add, edit, merge, or reject ideas.

**Part C: Reference architecture.** A layered diagram, following ISA-95, of where Cascade Ridge should end up:

- Level 0 to 2: sensors, PLCs, and SCADA on every line
- Level 3: MES (OEE, downtime, quality, traceability) and a historian, on Ignition
- Data layer: a Unified Namespace and contextualized data store
- Level 4: ERP and business intelligence
- Cross-cutting: OT network segmentation and cybersecurity

The same diagram is drawn for the plant's current state, with missing or outdated layers shaded red. Screen 2 compares each idea's needs against both.

**Output.** A portfolio table of 52 ideas, the current-versus-target architecture diagram, and a headline "value identified" total, which feeds the first number in the banner.

## 9. Screen 2: Feasibility, Value Tree and Business Case (playbook step 2)

This screen narrows 52 ideas to the 5 to 10 that are technically feasible and worth doing, and only then builds a detailed, finance-checked business case for them. That order, feasibility before deep value analysis, comes directly from Flexware's playbook and saves weeks of modeling ideas that cannot be built.

**Part A: Feasibility screen.** Each idea is scored 1 (major barrier) to 5 (ready now) on five factors. Four mirror Flexware's Engineering Assessment types, so every low score points to a specific Flexware service that would fix it.

| Factor | Question it answers | Matching Flexware service |
| --- | --- | --- |
| Functional requirements clarity | Do we know exactly what the solution must do? | Functional Requirements and Specification assessment |
| OT network readiness | Can the needed data move safely from machines to software? | OT Network assessment |
| Automation layer readiness | Do the PLCs and SCADA expose the needed signals? | Automation Layer assessment |
| Risk and safety | Does it touch safety systems or regulated processes? | Risk and Safety assessment |
| Data readiness | Does the needed data exist, at the right frequency, with context? | Industrial Data Management |

The app compares each idea's requirements with the current and target architecture from Screen 1 and suggests scores, which the user can override with a written reason. Ideas below a feasibility threshold (default: average 2.5) are parked, not deleted, with the blocking gap named, such as "needs historian first." A funnel graphic shows 52 ideas → 31 after removing duplicates and out-of-scope items → 9 feasible.

**Part B: Value tree.** An interactive tree that breaks EBITDA into its drivers down to operational levers:

- EBITDA → Revenue → Volume on capacity-constrained lines (L3 in peak season)
- EBITDA → Revenue → Fewer stockouts of variety packs
- EBITDA → Materials cost → Scrap, giveaway, yield
- EBITDA → Conversion cost → Labor and overtime, maintenance, utilities
- Side branch: capital spending avoided, working capital

Each end point (leaf) shows its baseline dollars, the portion that technology can realistically address, and a low, base, and high improvement estimate. Each carries a written value hypothesis in a fixed format: "If we \[do this\], then \[metric\] moves from \[baseline\] to \[target\], worth \[range\] a year, because \[mechanism\]. Validated by \[person\]." Clicking a leaf highlights the use cases that pull it.

**Part C: Prioritization.** The nine feasible use cases are placed on a two-by-two matrix: value on the vertical axis, ease of implementation (from the feasibility scores plus cost and time to first value) on the horizontal. Bubble size shows value; color shows lever family. Quadrants: Quick wins (high value, easy), Strategic bets (high value, hard), Fill-ins (low value, easy), Deprioritize (low value, hard).

- **Weight sliders** let the user change how much each factor counts; the chart moves live. A "robust" badge marks use cases that stay in the top five across every reasonable weighting, which shows the shortlist does not depend on one set of opinions.
- **Enablers.** A historian and contextualized data layer has little value alone, but other use cases cannot work without it. The app draws a dependency graph and shows each enabler's "value unlocked": the total value of use cases that depend on it. This makes the case for foundation work honestly, instead of hiding it inside other projects.
- **Double-counting check.** If two use cases claim the same lever (for example, both predictive maintenance and automated downtime capture claim reduced L1 downtime), the app flags it and applies an overlap reduction, with the reason written out.

Default shortlist (Wave 1 candidates), with fictional base-case values:

| Use case | Main lever | Annual value | One-time cost |
| --- | --- | --- | --- |
| SMED program and digital changeover checklists on L3 | Peak volume, overtime | $1.27M | $180K |
| Automated downtime capture and OEE (MES on Ignition) | Maintenance and overtime cost; enabler | $0.40M | $350K |
| Predictive maintenance on L1 seamer and filler | Unplanned downtime | $0.45M | $250K |
| Fill-weight control on L1 | Giveaway | $0.45M | $200K |
| CIP cycle optimization | Water, chemicals, energy | $0.18M | $120K |
| Historian and contextualized data layer | Enabler (unlocks the above) | $0 direct | $400K |

**Part D: Business case.**

- **Five-year cash flow** for each use case and in total: one-time costs (hardware, software, Flexware implementation services, client staff time), recurring costs (software subscriptions, support, a managed-services tail), and benefits that ramp up (default 25% of full value in year 1, 75% in year 2, 100% after; editable).
- **Results:** NPV, IRR, payback month, and ROI, each with a one-line explanation of what it means. With the defaults above and $250K a year of recurring cost, NPV at a 10% discount rate is about $5.5M and payback lands in month 19 or so; the app computes these exactly.
- **Charts:** stacked bars of annual benefit by lever; a cumulative cash curve that crosses zero at the payback month; a bridge (waterfall) from today's EBITDA to year-3 EBITDA, with each step labeled by P&L line.
- **Risk view:** a tornado chart over the eight assumptions that move NPV most, and a Monte Carlo simulation (5,000 runs, each assumption drawn from a low, most-likely, high range) showing P10, P50, P90 NPV and the probability NPV is below zero.

**Part E: Finance Validation mode.** This is how the consultant engages the client's finance team as a partner, as the posting asks.

- Every input is a row in an **assumption register**: ID (for example A-014), description, value, unit, source (MES data, client interview, industry benchmark, consultant estimate), owner, and status (Proposed, Challenged, Validated by Finance).
- Switching to Finance mode lets a user act as the plant controller: mark assumptions Validated, or Challenge them with a comment and a counter-value.
- The banner then shows two totals: "total modeled" and "finance-validated only," so everyone can see how much of the case finance has signed off.
- Pre-loaded scenario: the controller challenges the 126,000-case unmet-demand figure ("sales says 90,000 is defensible") and the off-peak overtime saving. The validated SMED value drops from $1.27M to about $0.88M (90,000 cases × $9 = $0.81M, plus half of the $0.14M overtime saving, because the controller accepts only half of off-peak overtime as avoidable), and the app shows exactly why.
- **Export the register to Excel** so finance can rebuild any number themselves.

## 10. Screen 3: Proof-of-Concept Planner (playbook step 3)

This screen designs a pilot that proves a use case under real production conditions and is built from day one to move into production, avoiding the failure Flexware's whitepaper describes: a pilot that works in the lab on historical data, then stalls when IT discovers firewall, bandwidth, and change-control requirements nobody planned for.

**What the user sees and does:**

- **Pilot charter** for one shortlisted use case. Pre-loaded example: predictive maintenance on the L1 seamer, 8 weeks. Fields: the value hypothesis being tested (linked from Screen 2), the line and machine, duration, the client and Flexware team, and the end users who will use it during the pilot.
- **Success criteria** written as numbers with thresholds, each linked to an assumption ID in the business case. Example: "Detects at least 3 of 4 seamer failures at least 24 hours ahead, with no more than 2 false alarms a week." If the pilot result differs from the assumption, the business case updates automatically.
- **Production-relevance check.** Questions that confirm the pilot reflects real conditions: live data rather than historical extracts; normal shifts and operators rather than engineers only; the real product mix; and a realistic data path from machine to screen.
- **Deployment-readiness checklist**, the heart of this screen. Each item gets an owner, a status, and a due date:
  - Controllers and tags mapped: which PLC signals are needed, at what frequency
  - Gateways and edge devices identified
  - Data path drawn from sensor to application, with the data structure defined
  - OT network: segmentation, firewall rules, bandwidth checked with IT
  - Where computing runs: at the edge, on a plant server, or in the cloud
  - Change-control process for the production environment agreed with IT and OT
  - Cybersecurity review complete
  - Validation requirements identified (critical in Flexware's regulated industries such as life sciences)
  - Support model after the pilot: who answers the phone at 2 a.m.
- **Go / no-go gate.** At the end of the pilot, the user records results against the success criteria. The app recommends scale, extend, or stop, and updates the roadmap and business case.

**Output.** A two-page pilot plan and a readiness checklist exportable to Excel, written so that a Flexware engineering team could pick it up and start work.

## 11. Screen 4: Readiness and Roadmap (playbook step 4)

This screen tests whether the organization can absorb the change, plans who will champion it, and sequences the work into a 12-month execution plan and a multi-year scale plan with decision gates.

**Part A: Organizational readiness.** A questionnaire of 18 questions (three per dimension), each scored 1 to 5. The dimensions are grouped and weighted 50% people, 30% technology, 20% business value, the split Flexware's whitepaper gives for what drives transformation success.

| Group (weight) | Dimension | Example question |
| --- | --- | --- |
| People (50%) | Leadership sponsorship | Has a named executive committed budget and time? |
| People (50%) | Change capacity | How many other major initiatives is the plant running now? |
| People (50%) | Frontline engagement and skills | Do operators already use digital tools on the line? |
| Technology (30%) | Data and OT maturity | Is machine data captured automatically today? |
| Technology (30%) | IT and OT collaboration | Do IT and plant engineering share a change process? |
| Business value (20%) | Value clarity and finance alignment | Has finance agreed how savings will be measured? |

- A radar chart compares the plant's current scores with the level each shortlisted use case needs. Gaps are flagged in plain words, such as "Predictive maintenance needs maintenance planners who trust alerts; frontline readiness is 2 of 5."
- **Change saturation timeline:** other initiatives the plant is already running (pre-loaded: an ERP upgrade in months 4 to 9 and a new line install in month 10), so the roadmap avoids overloading the same people.

**Part B: Champion and leadership-risk plan.** Built from the Screen 0 stakeholder map. For each use case, the app suggests a champion and lists coaching actions. It flags leadership risks with a mitigation, for example: "The plant controller is skeptical and owns finance sign-off. Schedule a one-on-one pre-read of the business case two weeks before the steering committee."

**Part C: Roadmap.**

- **12-month execution plan**, drawn as a timeline with a lane per workstream: Wave 1 (months 1 to 6) delivers the data foundation, automated downtime capture, and the quick wins (SMED, fill-weight control); Wave 2 (months 7 to 12) delivers predictive maintenance and CIP optimization after their pilots pass.
- The sequence follows three rules, each stated on screen: dependencies first (the data layer before anything that needs it), achievable early wins before the hardest high-value bets (Flexware's playbook advice), and no wave overlapping the plant's busiest change period.
- **Multi-year scale plan:** years 2 and 3 extend proven use cases to the other lines, then to a second plant, with the value of each expansion estimated from Screen 6 actuals.
- **Decision gates** marked on the timeline, each with criteria. Example: "Gate 2, month 6: Wave 1 OEE gain on L3 of at least 4 points, sustained for 8 weeks, verified by finance."
- Resource view: Flexware and client hours per month by role (advisor, MES developer, controls engineer, data engineer), so the plan is staffable.

## 12. Screen 5: Deployment and Workforce Enablement (playbook step 5)

This screen plans how each use case goes live and how the people who must use it are trained and supported, because a system operators do not use delivers no value.

**What the user sees and does:**

- **Deployment team map.** For each use case, which disciplines are needed (OT and networking, automation and controls, SCADA, MES, data engineering, industrial AI) and whether each comes from Flexware or the client. This mirrors the multidisciplinary implementation team Flexware's playbook calls for and shows the advisor working alongside Flexware's architecture, controls, MES, and software teams.
- **Training matrix.** Rows are roles (line operators, shift leads, maintenance technicians, planners, quality techs, plant leadership); columns are use cases. Each cell says what training is needed (none, awareness, hands-on, power user), the format (classroom, on the line, video), hours, and the date. Totals show training hours per role, which feeds the change-capacity check on Screen 4.
- **Go-live checklist** per use case: standard work updated, operator screens tested on every shift, support contacts posted at the line, rollback plan agreed.
- **Adoption metrics**, defined before go-live so they can be tracked on Screen 6. Examples: share of downtime events with a reason code entered within 10 minutes (target 90%); share of changeovers run with the digital checklist (target 95%); predictive maintenance alerts acknowledged within one shift (target 85%).

**Output.** A deployment and enablement plan by use case, and the adoption targets that Screen 6 tracks.

## 13. Screen 6: Value Realization and Scale (playbook step 6)

This screen proves, after go-live, whether each use case delivered the value it promised, explains any gap, and builds the evidence to scale to more lines and plants. It is how the consultant acts as the value and outcome owner the posting describes, accountable for outcomes and not just recommendations.

**How the data is produced.** The synthetic data generator continues the plant's history for 12 months after a simulated go-live date. It builds in a realistic story: SMED beats its target; predictive maintenance ramps more slowly than planned because technicians did not trust the first alerts; fill-weight control lands on plan; CIP optimization slightly underdelivers.

**What the user sees:**

- **Committed versus actual value** per use case, month by month, with the business case curve and the actual curve on the same chart.
- **The KPI behind each value.** For SMED, L3 changeover minutes per day; for predictive maintenance, L1 unplanned downtime hours. This connects dollars back to plant-floor facts.
- **Adoption metrics** from Screen 5, shown beside value, so the user can see that low adoption explains low value (predictive maintenance alerts acknowledged only 55% of the time in the first three months).
- **Variance log.** For each gap: the cause, the corrective action, the owner, and the date. Pre-loaded example: "Predictive maintenance behind plan by $90K. Cause: alert trust. Action: weekly alert review with maintenance lead; two technicians trained as power users."
- **Value confidence.** Each realized number is labeled as measured from data, estimated, or finance-confirmed.
- **Scale case.** Using actual results instead of estimates, the app projects the value of rolling each use case to the other lines and to a second plant, and shows how much faster later rollouts would go using reusable frameworks (for example, a configurable MES and OEE package deployed site by site, as Flexware did when a client rolled SparkMES from one site to three more).
- **Sustainment option.** Sizes an ongoing Flexware managed-services and value-review retainer to keep the gains from fading.

**Output.** A quarterly value report for the steering committee, and an updated banner number for value realized.

## 14. Deliverable generators

Three documents are generated from the same model, so the numbers in the presentation, the pre-read, and the statement of work can never disagree.

**1. Executive readout (PowerPoint, 8 slides).** One storyline built as situation, complication, resolution. Each slide title is a full-sentence takeaway, such as "L3 changeovers cost $1.3M a year in lost peak sales and overtime," not a label like "Changeover analysis."

1. The answer up front: the value at stake, the recommendation, and the decision requested today
2. Where value is lost: OEE losses in dollars, by line
3. The value tree and the levers that matter
4. From 52 ideas to a shortlist, and why the others were parked
5. The business case: NPV range, payback, and how much finance has validated
6. Readiness, risks, and how they are handled
7. The roadmap, pilots, and decision gates
8. The decision requested and next steps

Speaker notes are written for each slide.

**2. Steering-committee pre-read (PDF, 2 pages).** The same story in denser prose, sent a week before the readout so members can raise objections privately. This supports the posting's ask to socialize recommendations ahead of executive readouts.

**3. Statement of work (Word).** Turns the assessment into funded execution work. Sections:

- Background and objectives (from the engagement charter)
- Scope by phase: Wave 1 pilots and deployment, follow-on Flexware Engineering Assessments where Screen 2 found gaps (for example, an OT Network assessment before predictive maintenance), and Wave 2
- Deliverables and acceptance criteria per phase
- Client responsibilities, such as named subject-matter experts and network access
- Assumptions and exclusions
- Value KPIs with baselines and targets, linked to the assumption register
- Timeline and decision gates (from Screen 4)
- Commercial options, each explained in a sentence: fixed fee per phase; or fixed fee plus a bonus paid only if a named KPI target is verified; or time and materials with a cap. A short note says which option fits the client's risk appetite and why.

The SOW is a template demonstration: it uses fictional fees and is marked as illustrative.

## 15. Narrative assistant and responsible-AI guardrails

An optional AI assistant drafts the words (value hypotheses, slide speaker notes, SOW paragraphs, variance explanations) while the calculation engine alone produces every number. This demonstrates the posting's preferred qualification: using generative AI for productivity while setting responsible-use practices for professional services.

**What it does:** a "Draft with AI" button beside each text field. The assistant receives only the computed figures and their assumption IDs for that section, plus a short style guide (plain language, one idea per sentence, no unsupported claims).

**Guardrails, stated on a Responsible AI page inside the app:**

1. **The AI never creates or changes a number.** It may only cite figures it was given, each tagged with an assumption ID.
2. **Automatic number check.** After each draft, code compares every number in the text with the model's outputs. Any number that does not match is highlighted and the draft is blocked until it is fixed or regenerated.
3. **A human approves every draft** before it goes into a client document; the approver's name and time are logged.
4. **Data minimization.** Only the figures needed for that paragraph are sent, never raw plant data or stakeholder names.
5. **Client data handling.** All demo data is synthetic. The page explains how a real engagement would be configured: a provider contract that does not use client data for training, the client's approval before any of its data is sent to an AI service, and an option to turn the assistant off entirely.
6. **Works without AI.** If no AI service is configured, each button fills a deterministic text template instead, so the app always works.

## 16. Data model and synthetic data generator

A data generator with a fixed random seed produces 12 months of baseline plant data plus 12 months after a simulated go-live, so the demo tells the same story every time it runs. Table and column names follow ISA-95 levels and resemble a typical Ignition-based OEE and downtime module export, so the data looks like what a Flexware client's MES would actually produce.

| Table | What one row represents | Key columns |
| --- | --- | --- |
| hierarchy | One plant asset | enterprise, site, area, line, work\_unit |
| production\_runs | One production order on a line | run\_id, line, sku, sku\_family, start\_time, end\_time, planned\_qty, good\_qty, reject\_qty, rated\_speed |
| downtime\_events | One stop | event\_id, line, work\_unit, start\_time, duration\_min, category (planned, unplanned, changeover, minor stop), reason\_code, operator\_note |
| changeovers | One product switch | line, from\_family, to\_family, duration\_min, internal\_min, external\_min |
| quality\_samples | One quality check | line, sample\_time, fill\_volume\_ml, target\_volume\_ml, seam\_pass |
| utilities\_daily | One area on one day | area, date, kwh, therms, water\_gal, cip\_cycles, chemical\_cost |
| financials | One P&L line or unit-economics value | item, value, unit, period |
| demand\_weekly | One product family in one week | sku\_family, week, ordered\_cases, shipped\_cases |
| assumptions | One business-case input | id, description, value, unit, low, high, source, owner, status, comments |
| stakeholders | One client person (fictional) | name, title, function, decision\_role, stance, influence, support |

**Calibration rules the generator must meet:**

- Baseline OEE, availability, performance, and quality match Section 5 within one percentage point.
- Each line has a clear top-three downtime pattern: L1 seamer jams, L2 labeler micro-stops, L3 changeovers.
- L3 peak-season orders exceed capacity by about 9%; all other line-weeks have spare capacity.
- Operator notes are short, varied, realistic text (for example, "seamer jam station 3, cleared, ran slow 10 min after") so the AI root-cause idea has something to search.
- After go-live, each use case follows the story in Section 13.

## 17. Calculation engine

All math lives in one calculation module, separate from the user interface, and every result is returned with its formula and inputs so the "Show derivation" panel can display them. The formulas are listed here so the building AI implements them exactly.

**OEE and its parts**

```latex
\text{Availability} = \frac{\text{run time}}{\text{planned production time}}
```

```latex
\text{Performance} = \frac{\text{total units} / \text{run time}}{\text{rated speed}}
```

```latex
\text{Quality} = \frac{\text{good units}}{\text{total units}}, \qquad \text{OEE} = \text{Availability} \times \text{Performance} \times \text{Quality}
```

**Pricing lost or freed time (the capacity-versus-demand rule).** For a capacity-constrained line, minutes are converted to good units, capped at unmet demand, and priced at contribution margin:

```latex
\text{Value}_{\text{capacity}} = \min(\text{minutes} \times \text{good units per minute},\ \text{unmet demand}) \times \text{contribution margin}
```

For a demand-constrained line, minutes are priced at the cost they avoid:

```latex
\text{Value}_{\text{demand}} = \frac{\text{minutes}}{60} \times \text{crew size} \times \text{overtime rate} + \text{avoided energy and maintenance cost}
```

**Double-counting reduction.** When two use cases claim the same lever, the combined value is the larger claim plus a share of the smaller one, with the share (default 50%) editable and explained on screen.

**Business case.** Cash flow in year t is benefit (full value × ramp factor) minus recurring cost; the one-time cost falls in year 0.

```latex
\text{NPV} = -C_0 + \sum_{t=1}^{5} \frac{CF_t}{(1 + r)^t}
```

IRR is the r that makes NPV zero. Payback month is the first month in which cumulative cash flow turns positive, using monthly ramp interpolation. ROI = (total benefits − total costs) ÷ total costs over five years.

**Monte Carlo.** For each of 5,000 runs, draw every uncertain assumption from a triangular distribution with its low, most-likely, and high values, recompute NPV, then report the 10th, 50th, and 90th percentiles and the share of runs with NPV below zero. Use the fixed seed so results repeat.

**Tornado.** For each of the top eight assumptions, set it to its low value and then its high value with everything else at base, and record the NPV at each; sort by the width of the range.

**Readiness score.** Average the three questions in each dimension, then combine: people dimensions 50%, technology 30%, business value 20%, giving a score from 1 to 5.

**Tests.** Automated tests check each formula against hand-calculated examples, including the Section 5 worked example ($1.27M defensible versus $5.7M naive), NPV and IRR against a standard financial library, the double-counting reduction, and that the Monte Carlo results repeat with the seed.

## 18. Technology stack and visual design

Lever is a two-part web application: a browser front end for everything the user sees, and a Python service that does all calculations and document generation.

| Part | Technology | What it does and why |
| --- | --- | --- |
| Front end | React with TypeScript, built with Vite | The screens, forms, and interactions. TypeScript catches data-shape errors early. |
| Styling | Tailwind CSS | Consistent spacing, type, and color across every screen. |
| Charts | Apache ECharts | Waterfalls, Pareto charts, tornado charts, radar charts, timelines, and the two-by-two matrix, with hover tooltips and image export. |
| Diagrams | React Flow | The value tree, the dependency graph of enablers, and the reference architecture layers. |
| Calculation service | Python with FastAPI | Runs the calculation engine and returns each result with its formula and inputs. |
| Math libraries | pandas, NumPy, numpy-financial, SciPy | Data handling, NPV and IRR, triangular distributions for Monte Carlo. |
| Document generation | python-pptx, python-docx, openpyxl, a PDF library | The PowerPoint readout, the Word SOW, Excel exports, and PDF pre-reads. |
| AI (optional) | Anthropic API | The narrative assistant, behind the guardrails in Section 15. |
| Hosting | Front end on Cloudflare Pages; calculation service on a small container host such as Render or Fly.io | Free or low-cost hosting with a public link to put on a resume. |

**Rules for the building AI:**

- Keep the calculation engine as a standalone Python package with its own tests; the API only calls it.
- Load the seeded synthetic dataset at startup and cache it so every screen opens in under two seconds.
- Keep all editable assumptions in one configuration file that the app can edit and export.
- Include a README with a 60-second overview, screenshots, how to run locally, and a methodology summary.

**Visual design.** The look should read as a top-tier consulting deliverable, not a developer dashboard.

- White background, one deep navy primary color, one green for value, gray for baselines, and red only for risks and shortfalls.
- One clean sans-serif typeface, generous white space, numbers right-aligned with consistent units ($M to one decimal place).
- Every chart title is a full-sentence finding, for example "L3 changeovers cost $1.3M a year in lost peak sales and overtime," not "Changeover minutes by line."
- The four-number banner (identified, feasible, finance-validated, realized) is the visual signature.
- A Methodology page explains, in plain language, the playbook steps, the capacity-versus-demand rule, the scoring model, and the AI guardrails.

## 19. Build phases and acceptance criteria

Build in five phases; each ends with a working, deployed app.

1. **Foundation.** Data generator with calibration checks, the OEE and dollarization parts of the calculation engine, Screen 0, and Screen 1 Part A (losses).
2. **Opportunities and feasibility.** Screen 1 Parts B and C (portfolio, reference architecture) and Screen 2 Parts A to C (feasibility, value tree, prioritization with double-counting).
3. **Business case.** Screen 2 Parts D and E: NPV, Monte Carlo, tornado, assumption register, Finance Validation mode, and "Show derivation" everywhere.
4. **Execution planning.** Screens 3, 4, and 5, then the three deliverable generators.
5. **Outcomes and polish.** Screen 6, the banner, Glossary and Methodology pages, the optional AI assistant, README, and deployment.

**Acceptance criteria:**

- [ ] Switching L3 between capacity-constrained and demand-constrained changes its value correctly, and the change flows through every later screen and document.
- [ ] The Section 5 worked example reproduces exactly: $1.27M defensible versus about $5.7M naive.
- [ ] Every dollar figure on every screen opens a working derivation panel.
- [ ] The funnel shows 52 → 31 → 9 ideas, and every parked idea names its blocking gap and the Flexware assessment that would resolve it.
- [ ] Challenging an assumption in Finance mode lowers "finance-validated" without changing "total modeled."
- [ ] The PowerPoint, pre-read, SOW, and screens show identical numbers.
- [ ] The double-counting check fires when two use cases claim the same lever, and the reduction is explained.
- [ ] Pilot results entered on Screen 3 update the business case and the roadmap.
- [ ] Monte Carlo results repeat exactly with the fixed seed.
- [ ] The app works fully with the AI assistant turned off, and the number check blocks any AI draft containing an unmatched figure.
- [ ] Every screen has its "About this screen" panel, and every term in Section 3 has a tooltip.
- [ ] All calculation tests pass.

## 20. Demo script, resume line, and outreach

**Three-minute walkthrough for the hiring team:**

1. **Open on the banner.** "We identified $X million, $Y is feasible, finance has validated $Z, and here is what was realized." Point out that the numbers shrink on purpose.
2. **Screen 1.** Show the L3 loss waterfall in hours, then switch to dollars.
3. **Screen 2, the key moment.** Flip L3 between demand-constrained and capacity-constrained and show $5.7M naive versus $1.27M defensible. "This is the conversation I want to have with your clients' controllers before they have it with me."
4. **Screen 2, funnel and matrix.** 52 ideas to 9 feasible; point to a parked idea and the Flexware assessment that would unlock it. Move a weight slider; the robust use cases stay put.
5. **Screen 2, Finance mode.** Challenge the unmet-demand assumption as the controller and watch validated value drop. Click "Show derivation" on NPV.
6. **Screen 3.** Show the deployment-readiness checklist: "This is the IT conversation your whitepaper says most pilots skip."
7. **Export the readout** and open slide one.
8. **Close on Screen 6:** predictive maintenance is behind plan, the variance log explains why, and adoption is the fix. "I don't stop at the recommendation."

**Resume and portfolio line:**

**Lever, Smart Manufacturing Value Case Studio:** Built a web app that runs a full Smart Manufacturing advisory engagement on a six-step value playbook: turns MES data and a plant P&L into a feasibility-screened, finance-validated business case (traceable NPV, Monte Carlo risk), a production-ready pilot plan, a gated roadmap, an executive readout and SOW, and post-go-live value tracking. \[link\]

**Using it in outreach.** The posting names Lindsay Imhoff as the contact. A short note can lead with the demo: one sentence on the role, one sentence on what Lever does and that it is built around the six-step playbook in Flexware's own whitepaper, the link, and one line on why James fits (plant operations, an engineering degree, and enterprise client-facing experience). Mentioning the playbook shows the research; the demo shows the capability.

## 21. Sources

Researched December 10, 2026. Flexware facts and figures in this spec come from these pages.

- [Flexware Innovation homepage](https://www.flexwareinnovation.com/): service lines, Engineering Assessments, products and frameworks (LIFT, SparkMES, SparkSCADA, Acumence), industries, company counts
- [Closing the Gap Between Strategy and Execution: A 6-Step Playbook for REAL Digital Transformation](https://www.flexwareinnovation.com/wp-content/uploads/2026/04/Your-Guide-to-Closing-the-Ambition-vs.-Execution-Gap.pdf) (Flexware whitepaper): the six steps, the 50/30/20 people-technology-value split, the pilot and IT-alignment pitfalls, and the Rockwell and McKinsey statistics it cites
- [Hitachi press release on LIFT at Hitachi Rail](https://www.hitachi.com/New/cnews/month/2025/09/250910c.pdf): LIFT intralogistics deployment in Hagerstown, Maryland
- [Inductive Automation Discover Gallery: Flexware Innovation (2024)](https://icc.inductiveautomation.com/discover-gallery-detail/2024/flexware-innovation): Belden's use of the SparkMES OEE package and its expansion to more sites
- [Inductive Automation: Veoneer case study](https://inductiveautomation.com/resources/casestudy/veoneer): Flexware's Ignition-based MES framework
- [Flexware Innovation on Built In](https://builtin.com/company/flexware-innovation): headquarters in Fishers, Indiana
- Flexware Senior Consultant, Smart Manufacturing job posting (provided by James)

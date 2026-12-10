# Lever — Smart Manufacturing Value Case Studio

Lever is a self-contained Smart Manufacturing advisory workbench that executes Flexware Innovation’s six-step strategy-to-execution playbook for a fictional food and beverage manufacturer (**Cascade Ridge Beverage Co.**), from initial stakeholder intake and MES telemetry dollarization through finance-validated business cases, IT-hardened pilot planning, gated roadmaps, and post-go-live value realization.

## 60-Second Overview

- **Honest Value Funnel**: The persistent 4-number banner visibly shrinks from left to right (`$7.1M/yr Identified → $3.2M/yr Feasible → $1.73M/yr Finance-Validated → $1.32M Realized YTD`).
- **Capacity-vs-Demand Discipline**: Toggling L3 Variety Pack between peak capacity-constrained and year-round demand-constrained demonstrates why SMED changeover recovery is worth **$1.27M/yr defensible** ($0.88M under Plant Controller challenges) rather than the **$5.69M/yr naive** claim.
- **Playbook Spine (Screens 0–6)**:
  - **Screen 0 — Engagement Intake**: Scope charter, 10-person stakeholder register, Influence vs. Support map, SME time plan.
  - **Screen 1 — Opportunity Portfolio**: Line KPI sparklines, OEE Loss Waterfall (Hours / Cases / Dollars), Downtime Pareto + operator note search, L3 internal/external changeover split, 52-idea portfolio, and ISA-95 As-Is vs. Target Ignition architecture.
  - **Screen 2 — Feasibility, Value Tree & Business Case**: 5-dimension engineering screen (`52 → 31 → 9`), EBITDA value tree, live 2×2 prioritization matrix, Historian enabler dependency graph, double-counting guardrail, 5-year DCF (`NPV`, `IRR`, `Payback`, `ROI`), Tornado sensitivity, 5,000-run seeded Monte Carlo, and Finance Validation Mode.
  - **Screen 3 — Proof-of-Concept Planner**: 8-week L1 Seamer Predictive Maintenance pilot with 9-item IT/OT deployment checklist and live Go/No-Go gate feeding Screen 2.
  - **Screen 4 — Readiness & Roadmap**: 18-question diagnostic weighted **50% People / 30% Technology / 20% Business Value**, ERP change-saturation overlay, and 12-month gated Wave 1/Wave 2 timeline.
  - **Screen 5 — Deployment & Enablement**: Multidisciplinary team map, role-based training hours, and adoption targets.
  - **Screen 6 — Value Realization & Scale**: 12-month post-go-live committed vs. actual cash tracking, KPI/adoption correlation, variance log, multi-site scale projection, and Managed Services retainer sizer.
- **Single-Source Deliverables**: Real `.pptx` (8-slide Executive Readout), `.pdf` (Steering Pre-Read), `.docx` (Statement of Work), and `.xlsx` (Assumption Register & Financial Model) generated directly from the live model.
- **Responsible AI Assistant**: Optional server-side Gemini narrative drafting (`gemini-4-hydrogen`) protected by strict numeric audit guardrails and offline deterministic templates.

## Running Locally

```bash
npm install
npm run dev
```

Run calculation engine verification tests:

```bash
npx tsx src/engine/calculations.test.ts
```

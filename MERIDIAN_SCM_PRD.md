<!-- SAI-CORE-001 / STATE: NOMINAL -->

# Product Requirements Document — AI-Native Global Supply Chain Platform

**Codename:** MERIDIAN *(working title — confirm final product name and portfolio number)*
**Owner:** Super AI Ventures — *Vertically Integrated AI Ecosystem*
**Document type:** Build-ready PRD (intended consumer: AI coding agents + engineering)
**Version:** 0.1 (Draft)
**Status:** For build planning

> **How to read this document.** It is written to be executed, not just reviewed. Sections 1–4 set the architecture and the three systems that make this platform structurally different from incumbents (the **canonical graph**, the **override-learning loop**, the **agent mesh**). Section 5 specifies each functional module against a fixed template so an agent can build them independently and consistently. Sections 6–12 cover data, integration, ML infra, non-functional requirements, and phasing. Every module and system ends with **Acceptance Criteria** that double as the definition of done and the seed for the test suite.

---

## 1. Product Thesis & Scope

### 1.1 The thesis

Incumbent supply chain planning systems (Kinaxis, o9, SAP IBP, Oracle, Blue Yonder, OMP) are constraint-solvers and systems-of-record retrofitted with AI. Their structural weakness: the system produces a recommendation, an experienced planner overrides it, the system logs the override and **learns nothing**, then produces the same wrong recommendation next cycle. The planner's judgment — the actual intelligence — never re-enters the model.

MERIDIAN is designed from the data model up around a single architectural commitment: **every human decision is a labeled training signal.** The override-learning loop (Section 4) is the core of the product, not a feature. Everything else — modules, agents, optimizers — exists to generate decisions, surface them for human approval, and feed the outcome back into models that get measurably better each cycle.

Three non-negotiable design principles flow from this:

1. **Human-in-the-loop by default.** The market does not buy autonomy: only ~10% of supply chain leaders trust AI for critical decisions without human review, ~54% explicitly prefer humans in the loop. Agents *recommend and prepare*; humans *approve*. Autonomy is earned per-decision-class via demonstrated accuracy, never assumed.
2. **Plan stability over reactivity.** "Constantly replanning" without damping produces nervousness — thrashing plans that destroy planner trust. The AI's job is to decide *whether and how far* a change should propagate, not to replan on every signal.
3. **AI augments, never "reduces headcount" (externally).** Value comes from eliminating the 60–80% of planner time spent on data reconciliation and firefighting, redeploying planners to judgment and exceptions. This is a product principle because it shapes UX (planners must feel amplified, not threatened — adoption is the #1 cause of SCM project failure).

### 1.2 In scope (functional)

Multi-level, multi-site, multi-node (horizontal + vertical) planning and execution across: Demand Management & Forecasting, S&OP/IBP, Master Scheduling (MPS), RCCP, MRP, Detailed Scheduling & Manufacturing, Inventory Optimization & JIT, Purchasing/Procurement, Supplier Management, Warehousing & Distribution, Transport & Logistics, Customer Service & Order Management (incl. ATP/CTP), and Resource/Labor/Materials optimization. Planning cadences: daily, weekly, monthly, quarterly, annual, multi-year — kept numerically coherent across horizons.

### 1.3 Out of scope (v1)

Financial GL/AR/AP ownership (we integrate to accounting systems, we are not the ledger), HRIS/payroll, full WMS hardware control (we orchestrate WMS, we do not replace bin-level execution firmware), and manufacturing PLC/SCADA control loops. We **read from and write to** these; we do not become them.

### 1.4 Subsystem-to-portfolio mapping

| Layer | MERIDIAN subsystem | Maps to existing Super AI product |
|---|---|---|
| Integration & Data Fabric | Canonical supply-chain graph + connectors | **Atlas** (intelligence/data layer) |
| Agent Orchestration | Agent mesh + scenario sandbox | **Hivemind** (agent orchestration) |
| Governance & HITL | Approval, audit, explainability, autonomy gating | **Chronos** (governance/compliance) |
| Model serving / cost control | Routing, caching, KG enrichment | **LLM Gateway** |

---

## 2. System Architecture

### 2.1 The four layers

```
┌─────────────────────────────────────────────────────────────────────┐
│  L4  GOVERNANCE & HUMAN-IN-THE-LOOP (Chronos)                         │
│      Approval workflows · audit trail · explainability · autonomy     │
│      gating · override capture · scenario comparison UI               │
├─────────────────────────────────────────────────────────────────────┤
│  L3  AGENT ORCHESTRATION (Hivemind)                                   │
│      Agent mesh · planning-context runtime · skill/tool registry ·    │
│      scenario sandbox · escalation & negotiation between agents       │
├─────────────────────────────────────────────────────────────────────┤
│  L2  PLANNING & OPTIMIZATION ENGINE                                   │
│      Forecast models · MRP · MPS · RCCP · scheduling · inventory ·    │
│      transport/network optimizers · learned + classical solvers       │
├─────────────────────────────────────────────────────────────────────┤
│  L1  INTEGRATION & DATA FABRIC (Atlas)                                │
│      Canonical supply-chain graph · 2-way connectors (SAP/Oracle/JDE/ │
│      Xero/QuickBooks/WMS/TMS) · event bus · feature store · ML registry│
└─────────────────────────────────────────────────────────────────────┘
                    ▲ override signals flow DOWN into L1 feature store
                    │ recommendations flow UP from L2/L3 to L4 for approval
```

The loop is vertical: L2/L3 generate decisions → L4 humans approve/override → overrides land in L1's feature store → L2 models retrain → better decisions. This circulation **is** the product.

### 2.2 Recommended technology stack (defaults — substitutable)

- **Canonical graph store:** PostgreSQL (relational core for transactional integrity) + a graph layer (Apache AGE on Postgres, or Neo4j) for network/BOM/routing traversal. Keep the system-of-record in Postgres; use graph for relationship queries.
- **Event bus:** Kafka (or Redpanda) — every state change is an event; this is what makes "continuous" feasible without polling.
- **Feature store:** Feast (or equivalent) — online + offline parity for the override-learning loop.
- **Optimization solvers:** OR-Tools / HiGHS for LP/MIP; custom heuristics for scheduling; CP-SAT for constraint problems. Do not reinvent solvers.
- **ML serving:** model registry (MLflow), batch + online inference, drift monitoring.
- **Agent runtime:** orchestration over the LLM Gateway (model routing, caching, KG enrichment for ~70% API cost reduction). Agents call tools; tools are typed functions over L1/L2.
- **API:** GraphQL for the planning UI (graph-shaped data), REST/gRPC for integrations and agent tools.
- **Deployment:** containerized; **must support on-premise and air-gapped sovereign deployment** (Section 9.4) — a hard requirement for the target buyers, not optional.

### 2.3 Multi-level / multi-site / multi-node modeling

The entire platform is parameterized over a **network graph** (Section 6). "Multi-level" (BOM depth, planning-horizon nesting), "multi-site" (plants, DCs, suppliers, customers as nodes), "multi-node" (any echelon), "horizontal" (peer nodes — sister plants, alternate suppliers) and "vertical" (tiers — supplier-of-supplier, customer-of-customer) are all expressed as edges and node attributes in one graph. **No module hard-codes a topology.** Every optimizer takes the graph as input. This is what lets the same engine serve a single-site manufacturer and a 40-node global network without forks.

---

## 3. The Agent Mesh (Hivemind)

### 3.1 Concept

Agents are **specialized, governed workers** — not a single autonomous brain. Each owns a decision domain, has a defined autonomy level, a toolset, escalation rules, and runs inside a **planning context** (a horizon + scope, e.g. "weekly replenishment for SEA DCs"). Agents monitor the graph via the event bus, sense conditions, simulate trade-offs in the scenario sandbox, and emit **proposals** to L4 for approval. Agents may negotiate with each other (e.g., the Replenishment Agent and the Transport Agent reconcile a stock move against truck capacity) before surfacing a single coherent proposal.

### 3.2 Autonomy levels (per decision-class, per tenant)

| Level | Name | Behavior |
|---|---|---|
| L0 | Observe | Agent surfaces analysis only; no action proposed |
| L1 | Recommend | Agent proposes; human must approve every instance |
| L2 | Approve-by-exception | Agent auto-executes within guardrails; human reviews exceptions/batches |
| L3 | Autonomous-with-audit | Agent executes; human audits post-hoc (reserved for proven, low-risk classes) |

A decision-class **starts at L1** and is promoted only when its shadow-mode accuracy and override rate clear the autonomy gate (Section 4.6). Promotion/demotion is itself an audited governance event.

### 3.3 Agent registry (v1)

Each agent spec: **trigger · tools · proposes · escalates when · autonomy default.**

| Agent | Trigger | Proposes | Escalates when | Default |
|---|---|---|---|---|
| **Demand Sensing Agent** | New external/internal signal; cadence tick | Forecast adjustments | Forecast delta > threshold or low confidence | L1 |
| **Replenishment Agent** | Inventory below dynamic policy; demand shift | POs, stock transfers, parameter changes | Spend > limit; new supplier | L1→L2 |
| **Supply/MRP Agent** | BOM/demand/supply change | Planned orders, exception list | Material shortage risk to firm orders | L1 |
| **Master Scheduling Agent** | Demand vs. capacity imbalance | MPS proposal, RCCP flags | Capacity overload unresolved | L1 |
| **Scheduling Agent** | Shop-floor event; new firm orders | Detailed sequence/dispatch | Hard constraint violation | L1→L2 |
| **Procurement Agent** | Planned order release; supplier event | PO issue, expedite, supplier split | Price/terms deviation | L1 |
| **Supplier Risk Agent** | Supplier signal (delay, news, score change) | Risk flag, mitigation options | High-tier supplier disruption | L0→L1 |
| **Logistics/Transport Agent** | Shipment need; carrier/route event | Route, carrier, consolidation plan | Cost/SLA breach | L1→L2 |
| **Inventory Optimization Agent** | Cadence; policy drift | Safety stock / reorder point / segmentation changes | Service-level target at risk | L1 |
| **Order Promising Agent (ATP/CTP)** | Customer order/quote | Promise date, allocation | Promise misses SLA; allocation conflict | L1→L2 |
| **S&OP Orchestrator Agent** | Cadence (wk/mo/qtr) | Reconciled scenario set, gap analysis, exec brief | Demand/supply/finance gap unreconciled | L1 |
| **Stability/Nervousness Agent** | Any proposed plan change | Damping decision: propagate / defer / absorb | Conflicting damping across agents | L2 |
| **Anomaly/Exception Agent** | Continuous monitoring | Exception tickets, root-cause hypotheses | Novel/unclassified anomaly | L1 |

> The **Stability/Nervousness Agent** is cross-cutting and deserves emphasis: before any plan change reaches a human, it evaluates whether the change is worth the churn (cost of replanning + downstream disruption vs. benefit). This is the concrete mechanism for Principle 2 and a primary differentiator.

### 3.4 Agent contract (interface every agent implements)

```
Agent {
  id, domain, planning_context
  observe(graph_view, events) -> Observation
  reason(Observation) -> Hypotheses        # uses LLM Gateway + domain models
  simulate(Hypotheses) -> ScenarioResults  # runs in sandbox, no side effects
  propose(ScenarioResults) -> Proposal      # ranked, with explanation + confidence
  on_decision(Decision) -> void             # writes override signal to feature store
}
```

Every `Proposal` carries: ranked options, the recommended option, a **plain-language rationale**, a **confidence score**, the **counterfactual** (what happens if rejected), and the **provenance** (which data/signals drove it). L4 renders these; `on_decision` closes the loop.

### 3.5 Scenario sandbox

A copy-on-write overlay of the canonical graph where agents simulate without mutating live state. Supports: branching (multiple what-ifs in parallel), diffing (scenario vs. baseline vs. scenario), and promotion (an approved scenario becomes the live plan atomically). S&OP, disruption response, and every agent `simulate()` call use this. Must be fast enough for interactive use (sub-second for local scenarios, seconds for network-wide).

---

## 4. The Override-Learning Loop *(core differentiator — build first)*

This is the system that makes MERIDIAN structurally different. Specify and test it before any module is considered done.

### 4.1 What gets captured

Every human interaction with a recommendation is an event:

- **Accept** — human approved the recommended option as-is.
- **Modify** — human changed a value (the new value + the delta + the reason, if given).
- **Reject** — human chose a different option or none.
- **Override-with-reason** — structured reason code + free-text (the most valuable signal).
- **Outcome** — what actually happened downstream (did the modified plan perform better?).

### 4.2 The override event schema

```json
{
  "override_id": "uuid",
  "tenant_id": "uuid",
  "decision_class": "replenishment.po_quantity",
  "agent_id": "replenishment-agent",
  "context": { "node": "DC-JKT", "sku": "...", "horizon": "weekly", "planning_run_id": "..." },
  "recommended": { "value": 1200, "confidence": 0.78, "rationale": "...", "features_snapshot_ref": "..." },
  "human_action": "modify",
  "human_value": 800,
  "reason_code": "known_promo_pullforward",
  "reason_text": "Customer confirmed promo moved to next month",
  "actor": { "user_id": "...", "role": "demand_planner", "tenure_signal": "senior" },
  "timestamp": "...",
  "outcome": { "resolved_at": "...", "realized_value": 760, "error_vs_rec": 440, "error_vs_human": 40 }
}
```

The `features_snapshot_ref` is critical: it points to the exact feature vector the model saw, so retraining can attribute the override to inputs, not just record that a human disagreed.

### 4.3 Override taxonomy (so the system can learn the *right* lesson)

Not all overrides mean "the model was wrong." Classify each:

1. **Model error** — model genuinely wrong → strong training signal, weight high.
2. **Information asymmetry** — human knew something the model didn't (a phone call, a promo) → signal to *acquire that data source*, not just to retrain.
3. **Process/policy** — override reflects a business rule the model should encode as a constraint, not learn statistically.
4. **Planner error** — human was wrong (outcome proves it) → negative signal; do NOT learn from it; surface to coach the planner.
5. **Preference/risk-appetite** — neither wrong; reflects this planner's/tenant's risk tolerance → personalize, don't globalize.

The Anomaly/Exception Agent + outcome data auto-classify where possible; reason codes capture the rest. **This taxonomy is what prevents the model from naively chasing every human change** — the failure mode that makes naive "human feedback" loops worse over time.

### 4.4 The learning pipeline

```
Override events ──▶ Feature store (offline) ──▶ Labeling/attribution (taxonomy)
        │                                              │
        ▼                                              ▼
   Outcome join (when reality resolves)        Training dataset per decision-class
        │                                              │
        └──────────────────────────────────────────────▶ Retraining job
                                                          │
                                              Candidate model ──▶ Shadow eval ──▶ Promotion gate
```

- **Retraining cadence:** per decision-class, triggered by volume of new labeled events OR scheduled (e.g., weekly), whichever first. Cheap models retrain often; expensive ones less.
- **Attribution before training:** outcomes must resolve before an override becomes a confident label. A modify that looked smart but performed worse than the recommendation is a *negative* label for the human, not the model.

### 4.5 Shadow mode (mandatory)

Every candidate model runs in **shadow** against live traffic — it makes predictions that are logged but not shown — for a defined window. Metrics tracked vs. incumbent model: accuracy on resolved outcomes, override rate (humans should override the better model *less*), and stability impact. A model is never promoted on offline metrics alone.

### 4.6 Autonomy gate (promotion logic)

A decision-class advances autonomy level when, over a rolling window: (a) shadow accuracy ≥ target, (b) human override rate ≤ threshold, (c) zero guardrail breaches, (d) outcome error within bound. Promotion is proposed to a human governance owner (it is itself an L1 decision). Demotion is automatic on breach. **This is how the platform earns trust empirically rather than asserting it** — and it is auditable end to end (a hard requirement for sovereign/regulated buyers).

### 4.7 Per-tenant + per-planner personalization

Models fork: a global base model + tenant adaptation + (optionally) planner-level preference layers for risk-appetite signals. A senior planner's modifies on a class where they have a strong track record are weighted higher (the `tenure_signal` / track-record score). This operationalizes "the planner was the system" — the platform literally absorbs the best planners' judgment as a model.

### 4.8 Acceptance Criteria

- Every recommendation surfaced to a human writes a fully-populated override event on any of {accept, modify, reject}, including `features_snapshot_ref`.
- Outcomes auto-join to their originating override within the resolution window.
- A retraining run produces a candidate that enters shadow mode; promotion is blocked without passing the gate.
- A demonstrably-wrong planner modify (outcome proves it) is classified as planner-error and does **not** degrade the model.
- An information-asymmetry override raises a data-acquisition suggestion, not just a retrain.
- Full audit trail: for any live model, reconstruct which overrides trained it and which gate it passed.

---

## 5. Functional Modules

Each module follows the same template. Modules are independently buildable but share the canonical graph (Section 6), event bus, agents (Section 3), and override loop (Section 4).

> **Module spec template:** Purpose · AI-native capabilities · Agents · Key entities · Inputs/Outputs · Method · Override & learning points · Integration touchpoints · Acceptance criteria.

### 5.1 Demand Management & Forecasting

- **Purpose.** Produce and continuously refine multi-level demand forecasts (item × node × time, with hierarchy roll-up/down) across all cadences.
- **AI-native capabilities.** Native ingestion of unstructured + external signals (weather, POS, social, web, macro, port congestion, promo calendars) into the forecast — not a separate "demand sensing" bolt-on. Hierarchical reconciliation (forecasts coherent across product/geography/customer hierarchies). New-product / no-history forecasting via attribute-based analogs. Probabilistic output (distributions, not point forecasts) feeding inventory optimization.
- **Agents.** Demand Sensing Agent (primary), S&OP Orchestrator (consumes), Anomaly Agent (detects demand breaks).
- **Key entities.** Forecast, ForecastVersion, DemandSignal, Hierarchy, PromoEvent, Item, Node, Customer.
- **Inputs.** Sales history, open orders, POS/sell-through, promo calendar, external feeds, planner adjustments.
- **Outputs.** Reconciled probabilistic forecast per item×node×bucket; confidence; driver attribution.
- **Method.** Ensemble: statistical baselines (for stability/explainability) + ML models (gradient boosting / temporal models) + LLM-assisted incorporation of unstructured signals; hierarchical reconciliation post-step.
- **Override & learning points.** Planner forecast adjustments are first-class overrides (classified via taxonomy — promo knowledge = info-asymmetry → ingest the promo feed). Forecast-vs-actual outcomes are the cleanest label source in the whole system.
- **Integration touchpoints.** Pull history/orders from ERP; push approved forecast to S&OP, MPS, Inventory.
- **Acceptance.** Forecast accuracy (e.g., WAPE/bias) beats prior statistical baseline in shadow; hierarchy reconciles exactly; every planner adjustment captured as override; external-signal contribution is explainable per forecast.

### 5.2 Sales & Operations Planning / IBP (cadence orchestrator)

- **Purpose.** Run full S&OP/IBP across daily→multi-year, keeping demand, supply, inventory, and financial views **numerically coherent** (the same demand object rolls from daily replenishment up to the multi-year financial plan).
- **AI-native capabilities.** Auto-prepared S&OP cycle: the S&OP Orchestrator Agent assembles the demand review, supply review, and reconciliation packs, flags gaps, generates scenario sets, and drafts the executive narrative — so humans walk into the meeting with decisions to make, not data to assemble. Continuous gap detection between cycles, not just monthly.
- **Agents.** S&OP Orchestrator (primary); all planning agents feed it.
- **Key entities.** PlanningCycle, Scenario, GapAnalysis, FinancialReconciliation, ConsensusForecast.
- **Inputs.** Forecast, supply/capacity plan, inventory plan, financial targets (from accounting integration).
- **Outputs.** Reconciled consensus plan per horizon; scenario comparison; gap/risk register; exec brief.
- **Method.** Scenario sandbox for what-ifs; optimization to close gaps; LLM for narrative + meeting prep.
- **Override & learning points.** Executive scenario choices feed strategic-decision learning; reconciliation overrides reveal where automated bridges between ops and finance break.
- **Integration touchpoints.** Financial actuals/targets from Xero/QuickBooks/ERP-finance; writes consensus plan back to demand/supply.
- **Acceptance.** Demand→financial roll-up reconciles across all horizons; a cycle can be assembled with zero manual data prep; scenarios compare side-by-side; exec brief is auto-drafted and editable.

### 5.3 Master Scheduling (MPS) & RCCP

- **Purpose.** Translate consensus demand into a feasible master production schedule; validate against rough-cut capacity (RCCP) before committing to MRP.
- **AI-native capabilities.** Continuous feasibility checking; the Master Scheduling Agent proposes MPS that respects capacity *and* stability (minimal churn vs. last committed schedule). RCCP runs automatically and surfaces overloads with proposed resolutions (alternate routings, overtime, reschedule, outsource).
- **Agents.** Master Scheduling Agent, Stability Agent.
- **Key entities.** MPS, MasterScheduleItem, CapacityProfile, ResourceGroup, RoughCutLoad.
- **Inputs.** Consensus forecast + firm orders, capacity profiles, lead times, last committed MPS.
- **Outputs.** Time-phased MPS; RCCP load/overload report with resolution options.
- **Method.** Constrained optimization + heuristics; stability term in the objective.
- **Override & learning points.** Scheduler reschedules teach capacity realities the model lacked; accepted vs. rejected RCCP resolutions train the resolution recommender.
- **Integration touchpoints.** Capacity/calendar from ERP/MES; MPS to MRP.
- **Acceptance.** MPS is capacity-feasible at rough-cut; changes to committed MPS are minimized and justified; overloads always carry ≥1 resolution option.

### 5.4 Material Requirements Planning (MRP)

- **Purpose.** Explode demand through multi-level BOMs into time-phased material requirements and planned orders, multi-site with sourcing logic.
- **AI-native capabilities.** MRP that respects *learned* lead-time distributions (not static lead times), supplier reliability, and stability damping — so it doesn't generate a cancel/reissue storm on every minor demand wobble. Exception-first output: planners see the 5% that needs attention, not 100% of planned orders.
- **Agents.** Supply/MRP Agent, Stability Agent.
- **Key entities.** BOM, PlannedOrder, MaterialRequirement, SourcingRule, LeadTimeModel, ExceptionMessage.
- **Inputs.** MPS, BOMs, routings, on-hand/on-order, sourcing rules, supplier lead-time models.
- **Outputs.** Time-phased requirements; planned orders (make/buy/transfer); prioritized exception list.
- **Method.** Classical MRP explosion + learned lead times + stability filter on net-change.
- **Override & learning points.** Planner firm/cancel/reschedule actions and realized lead times retrain lead-time models and sourcing preferences.
- **Integration touchpoints.** BOM/inventory from ERP; planned orders to Purchasing/Scheduling.
- **Acceptance.** Correct multi-level explosion; uses dynamic lead-time distributions; net-change run does not thrash (stability metric within bound); exceptions ranked by impact.

### 5.5 Detailed Scheduling & Manufacturing

- **Purpose.** Sequence and dispatch production at the resource/work-center level; optimize across resources, labor, and materials simultaneously.
- **AI-native capabilities.** Joint resource + labor + material optimization (rather than sequential single-factor passes). Real-time reactive rescheduling to shop-floor events with stability damping. Setup/changeover minimization via learned changeover matrices.
- **Agents.** Scheduling Agent, Stability Agent.
- **Key entities.** WorkCenter, Operation, Job, LaborPool, Shift, ChangeoverMatrix, DispatchList.
- **Inputs.** Planned/firm production orders, routings, resource & labor availability, material availability, shop-floor events.
- **Outputs.** Optimized sequence/dispatch per work center; labor assignment; predicted completion.
- **Method.** CP-SAT / metaheuristics for sequencing; learned durations & changeovers; event-driven re-solve.
- **Override & learning points.** Operator/scheduler resequencing and actual cycle times retrain duration/changeover models.
- **Integration touchpoints.** MES/shop-floor for events & confirmations; labor data from workforce systems (read).
- **Acceptance.** Feasible sequences honoring all hard constraints; co-optimizes resource+labor+material; reschedule latency under target; learned durations beat static routings.

### 5.6 Inventory Optimization & JIT

- **Purpose.** Set and continuously tune inventory policies (safety stock, reorder points, segmentation) multi-echelon; enable JIT where reliability supports it.
- **AI-native capabilities.** Multi-echelon inventory optimization using **probabilistic** demand + supply variability (from 5.1 and learned lead times) rather than deterministic rules of thumb. Dynamic, per-SKU-per-node policies that adjust continuously. JIT-readiness scoring per item×supplier (only recommend JIT where supplier reliability genuinely supports it).
- **Agents.** Inventory Optimization Agent.
- **Key entities.** InventoryPolicy, SafetyStock, ReorderPoint, Segmentation, ServiceLevelTarget, EchelonStock.
- **Inputs.** Probabilistic demand, lead-time distributions, holding/stockout costs, service targets, supplier reliability.
- **Outputs.** Per item×node policies; segmentation; JIT recommendations; projected service vs. cost.
- **Method.** Multi-echelon stochastic optimization; cost-service frontier.
- **Override & learning points.** Planner policy overrides reveal cost/risk preferences (personalize, don't globalize); stockout/overstock outcomes validate policies.
- **Integration touchpoints.** On-hand/transactions from ERP/WMS; policies drive MRP/Replenishment.
- **Acceptance.** Policies hit service targets at lower inventory than static rules in shadow; policies update continuously without nervousness; JIT only recommended above reliability threshold.

### 5.7 Purchasing / Procurement

- **Purpose.** Convert planned buy orders into POs; manage the procurement lifecycle; optimize sourcing and timing.
- **AI-native capabilities.** Procurement Agent drafts POs, recommends supplier splits (cost vs. risk vs. lead time), times purchases against price/lead-time forecasts, and auto-handles routine PO admin (the bulk of buyer toil). Autonomous within guardrails (L2) for repeat, low-risk buys; human for new suppliers/terms.
- **Agents.** Procurement Agent, Supplier Risk Agent.
- **Key entities.** PurchaseOrder, RFQ, SupplierQuote, SourcingDecision, Contract, PriceForecast.
- **Inputs.** Planned orders (from MRP), supplier catalog/contracts, supplier scores, price signals.
- **Outputs.** POs, sourcing splits, expedite/de-expedite actions, savings tracking.
- **Method.** Sourcing optimization (cost/risk/lead-time multi-objective); LLM for PO/RFQ generation & supplier comms.
- **Override & learning points.** Buyer changes to supplier splits and timing train sourcing preferences; realized prices/lead times train forecasts.
- **Integration touchpoints.** **2-way ERP** (PO creation/status sync — see Section 7); accounting (commitments) to Xero/QuickBooks.
- **Acceptance.** POs generated correctly and synced 2-way to ERP; sourcing recommendations explainable; routine buys auto-processed within guardrails; new suppliers always escalate.

### 5.8 Supplier Management

- **Purpose.** Monitor, score, and de-risk the supplier base across tiers (multi-vertical visibility).
- **AI-native capabilities.** Continuous supplier risk scoring from performance + external signals (news, financial health, geopolitical); multi-tier risk propagation (a tier-2 supplier's problem surfaced before it hits you); LLM-drafted supplier communications and collaborative forecasting.
- **Agents.** Supplier Risk Agent.
- **Key entities.** Supplier, SupplierScore, RiskSignal, Tier, CollaborativeForecast, PerformanceRecord.
- **Inputs.** PO/delivery performance, quality data, external risk feeds, supplier-shared data.
- **Outputs.** Supplier scorecards, risk alerts with mitigations, collaborative forecasts.
- **Method.** Scoring models + external-signal NLP + graph propagation across supplier tiers.
- **Override & learning points.** Planner-confirmed/dismissed risk flags train the risk model's precision.
- **Integration touchpoints.** Supplier portals; ERP supplier master; risk feeds.
- **Acceptance.** Scores update continuously; tier-2+ risks propagate to affected items; flags carry mitigation options; false-positive rate trends down via overrides.

### 5.9 Warehousing & Distribution Hubs

- **Purpose.** Optimize stock positioning, allocation, and flow across DCs/hubs; orchestrate (not replace) WMS execution.
- **AI-native capabilities.** Dynamic network stock positioning (where should inventory live given forecast geography); intelligent allocation under scarcity; cross-dock/flow-through recommendations; labor/throughput forecasting for DCs.
- **Agents.** Replenishment Agent, Logistics Agent, Inventory Agent.
- **Key entities.** DC/Hub (Node), StockPosition, Allocation, FlowPlan, ThroughputForecast.
- **Inputs.** Network forecast, on-hand by node, capacity, transport options.
- **Outputs.** Positioning/rebalancing plans, allocation decisions, DC labor forecasts.
- **Method.** Network optimization; allocation under constraints; demand-driven positioning.
- **Override & learning points.** Allocation/positioning overrides train geographic demand and priority models.
- **Integration touchpoints.** **2-way WMS** (orchestration); ERP inventory.
- **Acceptance.** Positioning improves fill/cost vs. baseline; scarce allocation respects priority rules; WMS sync verified 2-way.

### 5.10 Transport & Logistics

- **Purpose.** Plan and optimize transport: mode, carrier, route, consolidation, multi-leg, across the network.
- **AI-native capabilities.** Continuous route/carrier optimization with live constraints (cost, SLA, capacity, emissions); load consolidation; predictive ETA & disruption rerouting; negotiates with Replenishment/Warehousing agents so stock moves are transport-feasible.
- **Agents.** Logistics/Transport Agent.
- **Key entities.** Shipment, Route, Carrier, Load, Leg, ETAModel.
- **Inputs.** Stock moves/orders to ship, carrier rates/capacity, network, live tracking.
- **Outputs.** Transport plans (mode/carrier/route), consolidations, dynamic reroutes, predicted ETAs.
- **Method.** Routing/consolidation optimization; ETA prediction models; event-driven re-solve.
- **Override & learning points.** Dispatcher carrier/route changes and realized transit times train cost/ETA models.
- **Integration touchpoints.** **2-way TMS**; carrier APIs; tracking feeds.
- **Acceptance.** Plans meet SLA at optimized cost; consolidation reduces freight vs. baseline; ETA accuracy beats carrier-quoted in shadow; reroutes triggered on disruption.

### 5.11 Customer Service & Order Management (incl. ATP/CTP)

- **Purpose.** Manage customer orders end-to-end; promise dates reliably (Available-to-Promise / Capable-to-Promise); handle order changes and service.
- **AI-native capabilities.** Real-time ATP/CTP against the live network plan (not stale nightly snapshots); the Order Promising Agent computes promise dates considering inventory, capacity, and supply across the whole graph; LLM-driven customer service for order status, changes, and proactive delay notification.
- **Agents.** Order Promising Agent (ATP/CTP), Anomaly Agent.
- **Key entities.** CustomerOrder, OrderLine, Promise, Allocation, ATPResult, ServiceInteraction.
- **Inputs.** Customer orders/quotes, network inventory & capacity, allocation policy.
- **Outputs.** Promise dates, allocations, proactive delay alerts, service responses.
- **Method.** Real-time graph traversal for ATP/CTP; allocation optimization; LLM for service.
- **Override & learning points.** CSR promise/allocation overrides train priority and promising models; promise-vs-actual trains reliability.
- **Integration touchpoints.** **2-way ERP order management**; CRM (e.g., Halo CRM); customer portals.
- **Acceptance.** ATP/CTP reflects live plan; promise reliability (promised vs. delivered) improves in shadow; proactive alerts fire before the customer asks; order changes sync 2-way.

### 5.12 Supplier Orders (inbound order management)

- **Purpose.** Manage the inbound side symmetrically to customer orders — PO confirmation, ASN, receiving alignment, supplier-side changes.
- **AI-native capabilities.** Auto-reconciliation of PO ↔ confirmation ↔ ASN ↔ receipt; exception detection on mismatches; predictive inbound delay flagging feeding MRP/Inventory.
- **Agents.** Procurement Agent, Supplier Risk Agent, Anomaly Agent.
- **Key entities.** SupplierOrder (PO), Confirmation, ASN, Receipt, Discrepancy.
- **Inputs.** POs, supplier confirmations/ASNs, receipts.
- **Outputs.** Reconciled inbound status, discrepancy exceptions, inbound delay predictions.
- **Method.** Matching/reconciliation logic + anomaly detection + delay prediction.
- **Override & learning points.** Discrepancy resolutions train the matcher; confirmed delays train inbound reliability.
- **Integration touchpoints.** **2-way ERP/EDI**; supplier portals.
- **Acceptance.** 3-way+ match automated; discrepancies surfaced not buried; inbound delays predicted ahead of due date.

---

## 6. Canonical Data Model (Atlas)

### 6.1 Principle

One canonical supply-chain graph is the single source of truth for planning. All connectors map external systems *into* this model; all modules read/write it. The model is topology-agnostic (Section 2.3).

### 6.2 Core entities

- **Network:** `Node` (plant | DC | hub | supplier | customer | external partner), `Edge` (lane | sourcing | tier relationship; horizontal/vertical), `Calendar`, `CapacityProfile`.
- **Product:** `Item`, `BOM` (multi-level), `Routing`, `Operation`, `Hierarchy` (product/geo/customer), `ItemAttribute`.
- **Resources:** `ResourceGroup`, `WorkCenter`, `LaborPool`, `Shift`, `ChangeoverMatrix`.
- **Demand:** `Forecast`/`ForecastVersion`, `DemandSignal`, `CustomerOrder`/`OrderLine`, `PromoEvent`, `Promise`.
- **Supply:** `PlannedOrder`, `PurchaseOrder`/`SupplierOrder`, `ProductionOrder`, `MaterialRequirement`, `Shipment`, `Receipt`.
- **Inventory:** `StockPosition` (item×node×lot), `InventoryPolicy`, `Allocation`, `EchelonStock`.
- **Partners:** `Supplier`/`SupplierScore`/`RiskSignal`, `Carrier`, `Contract`.
- **Planning meta:** `PlanningCycle`, `Scenario`, `PlanningRun`, `ExceptionMessage`.
- **Learning meta:** `Recommendation`, `OverrideEvent`, `FeatureSnapshot`, `ModelVersion`, `AutonomyState`, `Outcome`.

### 6.3 Design rules

- Every planning object carries `tenant_id`, `version`, `planning_run_id`, and `provenance` (which connector/agent created it).
- Bitemporal where it matters (valid-time + transaction-time) so scenarios and audit can reconstruct any past plan state.
- Lots/serials supported (regulated verticals require it).
- Graph edges express both horizontal (peer) and vertical (tier) relationships explicitly.

---

## 7. Integration & Interoperability (Atlas connectors)

> This is the layer where SCM deployments live or die. Data quality / integration is the #1 cause of failure. Budget disproportionate engineering here; treat it as a first-class product, not glue.

### 7.1 Required connectors (v1)

- **ERP, 2-way:** SAP (IDoc / BAPI / OData / RFC; S/4HANA APIs), Oracle (Fusion SCM / EBS), JD Edwards, Microsoft Dynamics 365.
- **Accounting, 2-way:** Xero, QuickBooks (commitments, actuals, financial reconciliation for IBP).
- **Execution, 2-way:** WMS, TMS, MES; EDI (X12/EDIFACT) for orders/ASN.
- **Signals, inbound:** carrier tracking, market/price feeds, weather, supplier-risk feeds.

### 7.2 Sync architecture

- **Canonical mapping layer.** Each connector maps its source schema to the canonical model. **AI-assisted schema mapping** (LLM proposes field mappings from sample data + metadata; human confirms) is a differentiating accelerator — this is where the multi-month "data project" gets compressed.
- **Event-driven + batch.** Real-time via webhooks/CDC where the source supports it; scheduled batch fallback. Everything lands on the event bus.
- **Idempotency & dedup.** All inbound writes idempotent (external id + version); replays safe.
- **Bidirectional write-back with conflict resolution.** When MERIDIAN proposes a PO and the ERP is the system-of-record, define ownership per field and a conflict-resolution policy (last-writer, source-of-truth-wins, or human-resolve). Never silently overwrite ERP master data.
- **Data-quality gate.** Inbound data scored for completeness/consistency; bad data quarantined with a remediation queue rather than poisoning plans. This gate is itself a sellable feature ("we tell you your data is broken before it breaks your plan").

### 7.3 Acceptance

- A new ERP instance can be connected and mapped (AI-assisted) in days, not months, for the core entities.
- Round-trip integrity: an object created in MERIDIAN appears correctly in the ERP and its status changes sync back.
- Conflict policy is configurable per field and audited.
- Bad inbound data is quarantined, not silently planned on.

---

## 8. Governance, Human-in-the-Loop & Explainability (Chronos)

- **Approval workflows.** Configurable per decision-class and value threshold; routing by role; batch approval for high-volume low-risk classes; full delegation rules.
- **Explainability.** Every recommendation shows rationale, confidence, counterfactual, and provenance (Section 3.4). No black-box approvals.
- **Audit trail.** Immutable log of every recommendation, decision, override, model version, and autonomy change — reconstructable for regulators (BSP/AMLA-style regimes, sector regulators).
- **Autonomy governance.** Promotion/demotion of decision-class autonomy is an audited, human-owned process (Section 4.6).
- **Guardrails.** Hard constraints agents can never violate (spend caps, single-source rules, compliance limits), enforced independently of the models.
- **Acceptance.** No autonomous action outside guardrails; every live decision is explainable and auditable; autonomy state changes are logged with owner and justification.

---

## 9. Non-Functional Requirements

### 9.1 Scale & performance
- Network sizes from single-site to 100+ nodes, millions of item×node combinations.
- Local scenario simulation sub-second; network-wide re-solve within seconds-to-minutes per class.
- Continuous operation; planning is event-driven, not solely batch-windowed.

### 9.2 Multi-tenancy & isolation
- Hard tenant isolation (data, models, autonomy state). Per-tenant model adaptation (Section 4.7).

### 9.3 Security & compliance
- Role-based access; field-level permissions; encryption at rest/in transit; full audit (Section 8).
- Compliance posture configurable per vertical/region.

### 9.4 Deployment — sovereign / on-prem / air-gapped *(hard requirement)*
- Must deploy fully on-premise and **air-gapped**, including local/self-hosted models via the LLM Gateway, with no external calls required for core planning. Cloud and hybrid are options; air-gapped is mandatory for the target buyers (sovereign, regulated, defense-adjacent). This constrains model choices and the agent runtime — design for it from day one, don't retrofit.

### 9.5 Observability
- Model drift monitoring, override-rate dashboards, plan-stability metrics, agent decision logs, integration health.

---

## 10. Build Phasing & MVP

> Strategy: don't attack SAP IBP at a Fortune 50 on day one. Win a beachhead (mid-market / a vertical / SEA region), prove the override-learning loop empirically, then expand. The MVP must demonstrate the loop, not breadth.

**Phase 0 — Foundation (build first).**
Canonical graph (Section 6) + event bus + feature store + **the override-learning loop end-to-end (Section 4)** + Chronos approval/audit + one ERP connector (2-way). *Definition of done:* a recommendation can be made, approved/overridden, and demonstrably retrain a model through the autonomy gate.

**Phase 1 — Demand → Inventory → Replenishment spine.**
Modules 5.1 (Demand), 5.6 (Inventory), 5.7 (Purchasing) + the Demand Sensing, Inventory, Replenishment, and Procurement agents + Stability Agent. This is the highest-ROI, most-demonstrable loop and the cleanest learning signal (forecast-vs-actual). *This is the saleable MVP.*

**Phase 2 — Supply spine.**
MPS/RCCP (5.3), MRP (5.4), Detailed Scheduling (5.5), Supplier Management (5.8). Brings manufacturing planning into the loop.

**Phase 3 — Network & flow.**
Warehousing (5.9), Transport (5.10), Order Management/ATP-CTP (5.11), Supplier Orders (5.12).

**Phase 4 — Orchestration at the top.**
Full S&OP/IBP (5.2) tying all horizons together; additional ERP/accounting connectors; vertical accelerators.

---

## 11. Cross-Cutting Acceptance (platform-level)

- The override-learning loop measurably improves at least one decision-class (shadow accuracy up, override rate down) within Phase 1.
- Plan stability metric stays within bound under continuous replanning (no nervousness regression).
- Every external-facing decision is explainable, auditable, and within guardrails.
- A net-new tenant + ERP can be onboarded (AI-assisted mapping) in days for the Phase-1 spine.
- Air-gapped deployment of the Phase-1 spine runs with no external dependencies.

---

## 12. Open Decisions

1. Final product name + portfolio number (placeholder: MERIDIAN).
2. Graph store choice (Apache AGE-on-Postgres vs. Neo4j) — pending traversal benchmarks at target scale.
3. Beachhead vertical + region for MVP (drives which accelerators and connectors come first).
4. Build vs. buy on solvers (default: use OR-Tools/HiGHS/CP-SAT; build only the stability/learning layers).
5. Self-hosted model lineup for air-gapped deployments (capability vs. footprint trade-off via LLM Gateway).
6. Outcome-resolution windows per decision-class (governs how fast overrides become trusted labels).

---

<!-- ALL SYSTEMS NOMINAL -->
*Super AI Ventures — Software · Infrastructure · Energy — One integrated stack*

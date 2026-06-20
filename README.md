<!-- ALL SYSTEMS NOMINAL -->

# MERIDIAN — AI-Agentic Global Supply Chain Management Platform

MERIDIAN is a ground-up, AI-native global supply chain enterprise platform engineered to optimize horizontal and vertical supply flows across multi-level, multi-node, and multi-site topologies. Developed under first principles as specified in the `MERIDIAN_SCM_PRD.md` and `MERIDIAN_Integration_Strategy.md.pdf`, the platform places the human planner in the driver's seat by converting every decision and manual modification into a labeled training signal for its machine learning model loops.

---

## 🚀 Architectural Foundations

MERIDIAN comprises four vertically integrated structural layers:

1. **L4: Governance & Human-In-The-Loop (Chronos):** Capture planner overrides, audit trail events, explainability rationales, model-shadow evaluation metrics, and autonomy promotion gates.
2. **L3: Agent Orchestration (Hivemind):** Running a 24x7 autonomous swarm of specialized planning workers (Demand Sensing Agent, Replenishment Agent, Stability Agent, Procurement Agent, Supplier Risk Agent, ATP Promiser).
3. **L2: Planning & Optimization Engine:** Numerical constraint solvers (OR-Tools, stochastic lead-time regressors, topological MRP, RCCP).
4. **L1: Integration & Data Fabric (Atlas):** Bidirectional ERP systems connectors (SAP ECC/S4HANA, Oracle EBS/Fusion, JD Edwards, QuickBooks, Xero), outbox saga orchestration pipelines, schema mapping models, and inbound data-quality gates.

---

## 🛠️ Main Features Integrated & Built

### 📈 Demand Management & Forecasting
- Ensemble models with statistical baseline tracking.
- Interactive, multi-dimensional timeline adjustments that capture and categorize planner adjustments.

### ⏱️ Time-Phased Net-Change MRP with Stability Agent
- Topological BOM explosion descending from Finished Goods down to Subassemblies and Raw Materials.
- **Principle 2 (Plan Stability over Reactivity):** Integrates a *Stability/Nervousness Agent* with dynamic damping thresholds to suppress minor schedule changes and mitigate plan thrashing.

### 🏭 Rough-Cut Capacity Planning (RCCP)
- Aggregates workload across work centers, labor pools, and shifts, automatically surfacing bottleneck alerts.

### 🛡️ Stochastic Safety Stock Optimizer
- Computes optimal inventory thresholds utilizing variance in demand and lead times ($Z \times \sqrt{LT \cdot Var(D) + D^2 \cdot Var(LT)}$).
- Allows planners to execute shadow calibrations and apply parameters directly.

### 🎯 Real-Time ATP / CTP Promiser
- Recursively checks multi-level components and capacity profiles, projecting realistic delivery dates for customer orders.

### 🔌 Atlas Integration Fabric & Two-Way ERP Sync
- **AI-Assisted Schema Mapper:** Direct proposed metadata mappings for external ERP tables.
- **Discrepancy Conflict Resolver:** Handles state mismatches between ERP ledgers and planning models using Last-Writer, Source-Wins, or Human-Resolve rules.
- **Inbound Data-Quality Gate:** Scores and quarantines bad inputs before planning runs.
- **Transactional Saga Outbox:** Idempotency-backed pipelines checking query-before-retry to eliminate double-creation and silent data drift.

### 🤖 Hivemind Agent Swarm Core & Multi-Channel Comms
- Exposes live event streams from active agents.
- Multi-channel communicator dispatching automated supplier updates via Email, SMS, WhatsApp, Telegram, or Fax.

---

## 🚀 Running & Verification Instructions

### 1. Setup & Ingestion
From the workspace root directory:
```bash
npm run setup
```
This script will trigger `npm install` across backend and frontend directories, compiling the Vite client assets in the process.

### 2. Launching SCM Platform
To start both the Node.js Express server and the Vite Dev server concurrently:
```bash
npm run dev
```
- **Frontend Dashboard UI:** runs on `http://localhost:3000`
- **Core Optimization Engine API:** runs on `http://localhost:4000`

### 3. Run Optimization Test Suite
Validate optimization solvers, MRP topological explosion, capacity checkpoints, and safety-stock variance formulas under live test mocks:
```bash
npm test
```

---
*Super AI Ventures — Vertically Integrated AI Ecosystem*

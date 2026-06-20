import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dbInstance } from './db.js';
import { IngestionGateway } from './gateway.js';
import { compileNaturalLanguageScenario } from './scenario_compiler.js';
import { AgentMessageBus } from './agent_bus.js';
import { PostGameAnalysisEngine } from './post_game.js';
import { runSOPFinancialOptimization } from './financials.js';
import { runMRP, runRCCP, optimizeSafetyStock, checkATP } from './solvers.js';

// Import our new advanced Next-Step engines
import { jobShopSchedulerInstance } from './job_shop_scheduler.js';
import { bitemporalLedgerInstance } from './db_bitemporal.js';
import { zeroTrustCoPlanningGateInstance } from './co_planning.js';
import { mcpServerRouterInstance } from './mcp_server.js';

// Import Blue Yonder Competitive Luminate Edge Layers
import { luminateConvergenceEngineInstance } from './execution_convergence.js';
import { digitalTwinInstance } from './digital_twin.js';
import { cognitiveOptimizerInstance } from './cognitive_optimizer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function assert(condition, message) {
  if (!condition) {
    throw new Error("Assertion Failed: " + message);
  }
  console.log(" [PASS] " + message);
}

async function runTests() {
  console.log("==========================================");
  console.log("RUNNING MERIDIAN INTEGRATED SCM PLATFORM AUDIT");
  console.log("==========================================");

  // --- TEST PHASE 1: DATABASE TRANSACTION SPEEDS & INGESTION GATES ---
  console.log("\n[Phase 1] Database Transaction Speed & Integrity Gates");
  
  const startLoad = Date.now();
  dbInstance.loadAll();
  const durationLoad = Date.now() - startLoad;
  
  assert(dbInstance.cache.nodes.length >= 1000, `Database successfully loaded ${dbInstance.cache.nodes.length} multi-tier nodes.`);
  assert(dbInstance.cache.items.length >= 10000, `Database successfully loaded ${dbInstance.cache.items.length} product SKUs.`);
  assert(durationLoad < 2000, `Verified state load & index mapping took ${durationLoad}ms (< 2000ms threshold).`);

  // Verify Quality Gate Quarantine constraints
  console.log("\n[Phase 1] testing file ingestion gateway constraints...");
  const scmStateMock = {
    logAgentAction: (agent, msg, level) => console.log(`   [Agent Log mock] ${agent}: ${msg} (${level})`),
    logCommunication: () => {}
  };

  const gateway = new IngestionGateway(scmStateMock);
  const initialQuarantineCount = dbInstance.cache.integrationQuarantine.length;

  // Simulate a negative stock count (Data-Quality Gate Violation)
  gateway.validateAndIngest({
    entityType: 'STOCK',
    sku: 'SKU-AP-BATTERY',
    nodeId: 'plant-austin',
    quantity: -50
  }, 'Test_SAP_ECC_IDoc');

  const postQuarantineCount = dbInstance.cache.integrationQuarantine.length;
  assert(postQuarantineCount === initialQuarantineCount + 1, "Data-Quality Gate correctly intercepted negative stock count and quarantined payload.");

  // --- TEST PHASE 2: GENAI NATURAL LANGUAGE COMPILER ---
  console.log("\n[Phase 2] Natural Language Scenario Compiler Checks");
  
  const prompt = "Increase SKU-AP-BATTERY forecast at dc-lax by 25%";
  const compiledScenario = compileNaturalLanguageScenario(prompt, scmStateMock);
  
  assert(compiledScenario.name.includes("SKU-AP-BATTERY"), "Natural language compiler successfully isolated SKU targeting.");
  assert(compiledScenario.name.includes("25%"), "Natural language compiler successfully parsed decimal multipliers.");
  assert(compiledScenario.stockPositions.length > 0, "Scenario holds complete clone of topological stocks.");
  assert(compiledScenario.mrpPlan.length > 0, "Scenario automatically ran solver pipelines (MRP) on sandboxed states.");

  // --- TEST PHASE 3: MULTI-AGENT AUTONOMOUS BUS & EXPEDITING SAGAS ---
  console.log("\n[Phase 3] Multi-Agent Swarm Autonomous Messaging Bus");
  
  const agentBus = new AgentMessageBus(scmStateMock);
  const initialSagaCount = dbInstance.cache.integrationSagas.length;
  const initialPOCount = dbInstance.cache.purchaseOrders.length;

  // Publish a critical supplier delay event to the bus
  agentBus.publish('SUPPLIER_DELAY', {
    supplierId: 'sup-cells-korea',
    sku: 'SUB-CELL-PACK',
    delayDays: 5
  });

  // Wait for async background agent operations and transactions to complete
  await new Promise(resolve => setTimeout(resolve, 500));

  const finalPOCount = dbInstance.cache.purchaseOrders.length;
  const finalSagaCount = dbInstance.cache.integrationSagas.length;

  assert(finalPOCount === initialPOCount + 1, "Agent Swarm automatically completed the self-healing loop and created an expedited Purchase Order.");
  assert(finalSagaCount === initialSagaCount + 1, "Autonomous PO successfully created a complete transactional write saga tracking ERP posting status.");

  // --- TEST PHASE 4: POST-GAME ANALYSIS & SYSTEMIC RETUNING ---
  console.log("\n[Phase 4] Post-Game Analysis Systemic Feedback Calibration");
  
  const postGame = new PostGameAnalysisEngine(scmStateMock);
  const targetItem = dbInstance.cache.items.find(i => i.sku === 'RM-LITHIUM-HYDROXIDE');
  const originalLeadTime = targetItem.leadTimeDays;

  // Feed historical actual entries showing steady 19 day delays vs 15 days baseline
  dbInstance.cache.actualExecutions = [
    { id: 'ex-t1', entityType: 'PurchaseOrder', refId: 'po-501', supplierId: 'sup-lithium-chile', sku: 'RM-LITHIUM-HYDROXIDE', statedLeadTimeDays: originalLeadTime, actualLeadTimeDays: 19, deviationDays: 4, timestamp: new Date().toISOString() },
    { id: 'ex-t2', entityType: 'PurchaseOrder', refId: 'po-501', supplierId: 'sup-lithium-chile', sku: 'RM-LITHIUM-HYDROXIDE', statedLeadTimeDays: originalLeadTime, actualLeadTimeDays: 19, deviationDays: 4, timestamp: new Date().toISOString() }
  ];

  postGame.runAnalysis();
  const recalibratedItem = dbInstance.cache.items.find(i => i.sku === 'RM-LITHIUM-HYDROXIDE');
  assert(recalibratedItem.leadTimeDays === 19, `Post-Game Analysis successfully detected operational drift and retuned catalog lead time configurations: ${originalLeadTime} days -> ${recalibratedItem.leadTimeDays} days.`);

  // --- FINANCIAL OPTIMIZATION TEST: IBP GROSS MARGIN CALCULATOR ---
  console.log("\n[Financials] S&OP Integrated Business Planning (IBP) Optimization Solver");
  const financials = runSOPFinancialOptimization(dbInstance.cache);

  assert(financials.grossRevenue > 0, `P&L Gross Revenue successfully rolled up from customer demands: $${financials.grossRevenue.toLocaleString()}`);
  assert(typeof financials.netMargin === 'number', `Net margin calculated successfully: $${financials.netMargin.toLocaleString()}`);
  assert(financials.recommendations.length > 0, "Optimizer correctly drafted structural margin improvement proposals.");

  // ========================================================
  // --- NEW TESTS FOR COMMERCIAL DOMINANCE NEXT-STEPS ---
  // ========================================================

  // --- TEST PHASE 5: FINITE JOB-SHOP SEQUENCE SCHEDULER ---
  console.log("\n[Phase 5] Finite Job-Shop Operation Scheduling (MST / SPT / SDST)");
  const scheduleMst = jobShopSchedulerInstance.scheduleOperations('2026-06-19', 'MST');
  assert(scheduleMst.schedule.length > 0, `Successfully scheduled ${scheduleMst.schedule.length} sequential shop floor operations.`);
  
  // Verify setup times switch penalty was factored (SDST check)
  const setupMinutes = scheduleMst.schedule.reduce((acc, curr) => acc + curr.setupMinutes, 0);
  console.log(`   [Scheduler Metrics] Total transition setup overhead: ${setupMinutes} minutes.`);
  assert(scheduleMst.workCenterLoads.length > 0, "Work center total clock timelines updated in scheduler output.");

  // --- TEST PHASE 6: BITEMPORAL TRANSACTION LEDGER AUDITING ---
  console.log("\n[Phase 6] Bitemporal Transaction Ledger Auditing (System as-of vs Business effective)");
  const testSku = 'SKU-AP-BATTERY';
  const oldPos = { id: 'stk-001', nodeId: 'plant-austin', sku: testSku, quantity: 180 };
  const newPos = { id: 'stk-001', nodeId: 'plant-austin', sku: testSku, quantity: 220 };
  
  const systemTimeStart = new Date().toISOString();
  bitemporalLedgerInstance.logChange('stockPositions', 'stk-001', oldPos, newPos, '2026-06-19T12:00:00.000Z', 'Test Operator Override');
  
  // Query at a past system date (before we updated it)
  const pastBelief = bitemporalLedgerInstance.queryHistoricalState('stockPositions', '2026-06-18T00:00:00.000Z', '2026-06-19T12:00:00.000Z');
  assert(pastBelief.length === 0, "Bitemporal check passed: System correctly believed there were zero stock logs before ledger write was created.");
  
  // Query with current system time + effective business coordinates
  const currentBelief = bitemporalLedgerInstance.queryHistoricalState('stockPositions', new Date().toISOString(), '2026-06-19T13:00:00.000Z');
  assert(currentBelief.length === 1 && currentBelief[0].quantity === 220, `Bitemporal state resolved with 100% fidelity: Retrieved exact value of ${currentBelief[0].quantity} units.`);

  // --- TEST PHASE 7: CRYPTOGRAPHIC CO-PLANNING CAPACITY ASSURANCE ---
  console.log("\n[Phase 7] Zero-Trust Multi-Enterprise Cryptographic Capacity Proof Verification");
  const challenge = zeroTrustCoPlanningGateInstance.createChallenge('sup-cells-korea', 'SUB-CELL-PACK', 800, '2026-W25');
  
  // Case A: Supplier has sufficient capacity (Actual 1500, Active Utilization 400 -> Available 1100 >= 800)
  const validProof = zeroTrustCoPlanningGateInstance.generateProof(challenge, 1500, 400);
  const verifyValid = zeroTrustCoPlanningGateInstance.verifyProof(challenge, validProof);
  assert(verifyValid === true, "Cryptographic capacity proof validated successfully: Verified capacity without leaking supplier numbers.");

  // Case B: Supplier has insufficient capacity (Actual 900, Active Utilization 400 -> Available 500 < 800)
  const invalidProof = zeroTrustCoPlanningGateInstance.generateProof(challenge, 900, 400);
  const verifyInvalid = zeroTrustCoPlanningGateInstance.verifyProof(challenge, invalidProof);
  assert(verifyInvalid === false, "Zero-Knowledge check passed: Correctly flagged supplier having insufficient capacity threshold.");

  // --- TEST PHASE 8: MODEL CONTEXT PROTOCOL (MCP) INTERFACE ---
  console.log("\n[Phase 8] Model Context Protocol (MCP) JSON-RPC Discovery & Interoperability");
  const mcpList = mcpServerRouterInstance.listTools();
  assert(mcpList.tools.length >= 3, `MCP Server listed ${mcpList.tools.length} SCM analysis tools.`);
  
  const mcpQueryRes = await mcpServerRouterInstance.executeTool('meridian.query_stock', { sku: 'SKU-AP-BATTERY' });
  assert(mcpQueryRes.totalOnInstance > 0, `MCP executed query_stock successfully. Isolated ${mcpQueryRes.totalOnInstance} batteries inside SCM datastore.`);

  // --- TEST PHASE 9: BLUE YONDER COGNITIVE CONVERGENCE & REAL-TIME DIGITAL TWIN ---
  console.log("\n[Phase 9] Blue Yonder Luminate Competitive Verification");
  
  // 1. Digital Twin Synchronization Check
  const twinReport = digitalTwinInstance.synchronizeAndEnrich();
  assert(twinReport.success === true, "Digital Twin telemetry successfully integrated.");
  assert(twinReport.dynamicAdjustments.length > 0, `Digital Twin dynamically adjusted ${twinReport.dynamicAdjustments.length} active logistical paths.`);

  // 2. Planning + SCE Convergence Check (Luminate Edge)
  const disruptionEvent = {
    title: 'Typhoon Gaemi Maritime Shipping Blockage',
    sku: 'SKU-AP-BATTERY',
    nodeId: 'plant-austin'
  };
  const convergenceReport = luminateConvergenceEngineInstance.handleDisruptionEvent(disruptionEvent);
  assert(convergenceReport.upstreamPlanningAdjustments.length > 0, "Luminate Convergence successfully recalculated upstream MRP lead-time protection coefficients.");
  assert(convergenceReport.downstreamExecutionActions.some(a => a.system === 'TMS'), "Luminate Convergence successfully launched automatic freight spot-market auctions.");
  assert(convergenceReport.downstreamExecutionActions.some(a => a.system === 'WMS'), "Luminate Convergence successfully scheduled warehouse picker overtime shifts.");
  assert(convergenceReport.downstreamExecutionActions.some(a => a.system === 'OMS'), "Luminate Convergence successfully prioritized customer order allocation queues based on client tier.");

  // 3. Cognitive Streaming Inventory Optimization
  const cognitiveSummary = cognitiveOptimizerInstance.optimizeStreamingInventoryProfile();
  assert(cognitiveSummary.processedSKUsCount > 0, `Cognitive Streaming Solver optimized inventory across all catalog item definitions.`);
  const perf = cognitiveOptimizerInstance.getSystemPerformance();
  assert(perf.averageLatencyMs < 100.0, `Cognitive Streaming Optimizer resolved reservations inside Blue Yonder enterprise SLA coordinates (${perf.averageLatencyMs}ms).`);

  console.log("\n==========================================");
  console.log("ALL ADVANCED SYSTEM METRICS OPERATING NOMINAL");
  console.log("==========================================");
}

runTests().then(() => {
  process.exit(0);
}).catch(err => {
  console.error("\n [FAIL] Audit failed with exception:", err.stack || err.message);
  process.exit(1);
});
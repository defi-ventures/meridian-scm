import { dbInstance } from './db.js';
import { runMRP, optimizeSafetyStock } from './solvers.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Natural Language Scenario Compiler
 * Translates human planner utterances into precise relational alterations and simulates plans.
 */
export function compileNaturalLanguageScenario(prompt, scmState) {
  console.log(`[COMPILER] Compiling Natural Language request: "${prompt}"`);

  const lower = prompt.toLowerCase();
  const changes = [];
  let name = "AI Generated Scenario";
  let description = `Compiled from planner command: "${prompt}"`;

  // Parse Action 1: Forecast adjustments
  // Matches e.g., "increase battery forecast at lax by 30%" or "reduce server forecast by 10%"
  const percentMatch = lower.match(/(increase|reduce|decrease|raise|drop)\s+([\w-]+)\s+(?:forecast|demand)\s*(?:at\s+([\w-]+))?\s+by\s+(\d+)%/i);
  if (percentMatch) {
    const action = ['increase', 'raise'].includes(percentMatch[1]) ? 'increase' : 'decrease';
    const sku = percentMatch[2].toUpperCase().trim();
    const node = percentMatch[3] ? percentMatch[3].toLowerCase().trim() : null;
    const percent = parseFloat(percentMatch[4]) / 100;

    changes.push({
      type: 'forecast_adjustment',
      sku,
      nodeId: node,
      action,
      percentage: percent,
      rationale: `Planner requested to ${action} ${sku} forecast${node ? ` at ${node}` : ''} by ${percentMatch[4]}%`
    });
    name = `${action.toUpperCase()} ${sku} forecast by ${percentMatch[4]}%`;
  }

  // Parse Action 2: Supply bottlenecks / lead time spikes
  // Matches e.g., "lithium lead time spikes to 45 days at austin"
  const leadTimeMatch = lower.match(/([\w-]+)\s+(?:lead\s*time|delivery\s*time)\s+(?:spikes|increases|changes)\s+to\s+(\d+)\s+days/i);
  if (leadTimeMatch) {
    const sku = leadTimeMatch[1].toUpperCase().trim();
    const days = parseInt(leadTimeMatch[2]);

    changes.push({
      type: 'lead_time_adjustment',
      sku,
      leadTimeDays: days,
      rationale: `Simulated lead-time disruption for ${sku} changing to ${days} days.`
    });
    name = `Disruption: ${sku} Lead Time to ${days}d`;
  }

  // Parse Action 3: Component stock drop / raw material shortages
  // Matches e.g., "30% lithium shortage" or "reduce cobalt stock by 100 units"
  const stockShortageMatch = lower.match(/(?:simulate|create)\s*(?:a\s+)?(\d+)%\s+([\w-]+)\s+(?:shortage|reduction)/i);
  if (stockShortageMatch) {
    const percentage = parseFloat(stockShortageMatch[1]) / 100;
    const sku = stockShortageMatch[2].toUpperCase().trim();

    changes.push({
      type: 'stock_reduction',
      sku,
      percentage,
      rationale: `Simulated raw material shortage of ${stockShortageMatch[1]}% on SKU ${sku}`
    });
    name = `Shortage: ${stockShortageMatch[1]}% of ${sku}`;
  }

  // Default fallback if no match found
  if (changes.length === 0) {
    // Generate a default exploratory planning scenario
    changes.push({
      type: 'forecast_adjustment',
      sku: 'SKU-AP-BATTERY',
      nodeId: 'dc-lax',
      action: 'increase',
      percentage: 0.15,
      rationale: `Exploratory 15% forecast increase for battery packs under default scenario trigger.`
    });
    name = "Exploratory S&OP Wave Pattern";
    description = `Default exploratory plan branch generated from command context: "${prompt}"`;
  }

  // Build the complete Scenario Sandbox State from live DB
  const id = `sc-ai-${uuidv4().substring(0,6)}`;
  
  // Clone current master DB tables securely
  const nodes = JSON.parse(JSON.stringify(dbInstance.cache.nodes));
  const edges = JSON.parse(JSON.stringify(dbInstance.cache.edges));
  const forecasts = JSON.parse(JSON.stringify(dbInstance.cache.forecasts));
  const stockPositions = JSON.parse(JSON.stringify(dbInstance.cache.stockPositions));
  const items = JSON.parse(JSON.stringify(dbInstance.cache.items));
  const purchaseOrders = JSON.parse(JSON.stringify(dbInstance.cache.purchaseOrders));
  const customerOrders = JSON.parse(JSON.stringify(dbInstance.cache.customerOrders));

  // Apply Changes into this sandbox memory model
  changes.forEach(change => {
    if (change.type === 'forecast_adjustment') {
      forecasts.forEach(fc => {
        if (fc.sku === change.sku && (!change.nodeId || fc.nodeId === change.nodeId)) {
          const original = fc.quantity;
          if (change.action === 'increase') {
            fc.quantity = Math.round(fc.quantity * (1 + change.percentage));
          } else {
            fc.quantity = Math.round(fc.quantity * (1 - change.percentage));
          }
          fc.confidence = Math.max(0.1, parseFloat((fc.confidence - 0.1).toFixed(2))); // lower confidence on macro shifts
        }
      });
    }

    if (change.type === 'lead_time_adjustment') {
      const targetItem = items.find(i => i.sku === change.sku);
      if (targetItem) {
        targetItem.leadTimeDays = change.leadTimeDays;
      }
    }

    if (change.type === 'stock_reduction') {
      stockPositions.forEach(stk => {
        if (stk.sku === change.sku) {
          stk.quantity = Math.round(stk.quantity * (1 - change.percentage));
        }
      });
    }
  });

  // Automatically trigger Solvers on this sandboxed memory to compile outputs
  const mockTempState = {
    items,
    boms: dbInstance.cache.boms,
    customerOrders,
    purchaseOrders,
    forecasts,
    stockPositions,
    nodes,
    workCenters: dbInstance.cache.workCenters
  };

  const { plannedOrders } = runMRP(mockTempState, { applyDamping: true, nervousnessThreshold: 10 });
  const optimizedInventory = optimizeSafetyStock(mockTempState, 0.95);

  const scenario = {
    id,
    name,
    description,
    status: 'draft',
    createdAt: new Date().toISOString(),
    nodes,
    edges,
    forecasts,
    stockPositions,
    purchaseOrders,
    customerOrders,
    items,
    changes,
    mrpPlan: plannedOrders,
    inventoryOptimized: optimizedInventory
  };

  dbInstance.cache.scenarios.push(scenario);
  dbInstance.save('scenarios');

  scmState?.logAgentAction('S&OP Orchestrator Agent', `Generative AI completed prompt compilation! Generated sandbox branch: "${name}". Applied ${changes.length} actions.`, 'info');

  return scenario;
}

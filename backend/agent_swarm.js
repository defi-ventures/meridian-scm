import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { dbInstance } from './db.js';
import { runMRP, optimizeSafetyStock, runRCCP } from './solvers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const AGENTS_STORE_PATH = path.join(__dirname, 'db_store', 'agents.json');
const POLICIES_STORE_PATH = path.join(__dirname, 'db_store', 'policies.json');

// Ensure directories and seed files exist
if (!fs.existsSync(path.dirname(AGENTS_STORE_PATH))) {
  fs.mkdirSync(path.dirname(AGENTS_STORE_PATH), { recursive: true });
}

// -------------------------------------------------------------
// 1. INSTITUTIONAL POLICY RAG ENGINE (FR-1.3)
// -------------------------------------------------------------
export class PolicyRAGEngine {
  constructor() {
    this.policies = [];
    this.loadPolicies();
  }

  loadPolicies() {
    if (fs.existsSync(POLICIES_STORE_PATH)) {
      try {
        this.policies = JSON.parse(fs.readFileSync(POLICIES_STORE_PATH, 'utf8'));
      } catch (err) {
        console.error('[RAG] Failed to parse policies, using default seed:', err);
        this.seedDefaultPolicies();
      }
    } else {
      this.seedDefaultPolicies();
    }
  }

  seedDefaultPolicies() {
    this.policies = [
      {
        id: 'policy-sop-101',
        title: 'SOP-101: Expedited Air Freight Governance',
        content: 'Air freight requests must only be made for raw material supply deficits affecting active customer orders. Maximum single-shipment autonomous cost limit is $15,000. Shipments exceeding $15,000 must be sent for Level 2 Human Approval.',
        category: 'logistics',
        tags: ['air-freight', 'expediting', 'logistics']
      },
      {
        id: 'policy-sla-202',
        title: 'SLA-202: North American Customer Service Commitments',
        content: 'North American premium customer orders (e.g., cust-us-west, cust-us-east) require an On-Time In-Full (OTIF) service level of 98%. Delivery delays greater than 3 days represent contract breaches triggering penalty clauses of $10,000 per day.',
        category: 'customer-service',
        tags: ['SLA', 'OTIF', 'penalties']
      },
      {
        id: 'policy-msa-505',
        title: 'MSA-505: Andean Lithium Contractual Lead Times',
        content: 'Andean Lithium Corp is contractually required to ship within a 14-day lead time window. Delays due to local strikes or weather anomalies trigger a 5% unit price reduction for delayed quantities. Alternate sourcing from local US steel or European distributors is authorized if lead times drift beyond 25 days.',
        category: 'sourcing',
        tags: ['lithium', 'contracts', 'lead-times']
      },
      {
        id: 'policy-cap-303',
        title: 'SOP-303: Factory Work Center Bounds',
        content: 'Austin Gigafactory cannot exceed 140 hours per week of aggregate work-center workload to prevent machine failure and extreme labor overtime costs. Any proposed scheduled schedule exceeding 140 hours is structurally barred.',
        category: 'production',
        tags: ['capacity', 'overtime', 'bounds']
      }
    ];
    this.savePolicies();
  }

  savePolicies() {
    fs.writeFileSync(POLICIES_STORE_PATH, JSON.stringify(this.policies, null, 2), 'utf8');
  }

  addPolicy(title, content, category, tags = []) {
    const id = `policy-${uuidv4().substring(0, 8)}`;
    const newPolicy = { id, title, content, category, tags };
    this.policies.push(newPolicy);
    this.savePolicies();
    return newPolicy;
  }

  // Simple token-based Jaccard similarity search mimicking semantic retrieval
  search(query, limit = 2) {
    if (!query) return [];
    const queryTokens = query.toLowerCase().split(/\W+/).filter(Boolean);
    
    const results = this.policies.map(p => {
      const pText = `${p.title} ${p.content} ${p.category} ${p.tags.join(' ')}`.toLowerCase();
      const pTokens = pText.split(/\W+/).filter(Boolean);
      const intersection = queryTokens.filter(t => pTokens.includes(t));
      const union = [...new Set([...queryTokens, ...pTokens])];
      const score = intersection.length / (union.length || 1);
      return { policy: p, score };
    });

    return results
      .filter(r => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(r => r.policy);
  }
}

export const policyRagInstance = new PolicyRAGEngine();


// -------------------------------------------------------------
// 2. SEMANTIC AGENT INSTANTIATION STUDIO (FR-2.1)
// -------------------------------------------------------------
export class AgentRegistry {
  constructor() {
    this.agents = [];
    this.loadAgents();
  }

  loadAgents() {
    if (fs.existsSync(AGENTS_STORE_PATH)) {
      try {
        this.agents = JSON.parse(fs.readFileSync(AGENTS_STORE_PATH, 'utf8'));
      } catch (err) {
        console.error('[AGENTS] Failed to parse agents, seeding default swarm:', err);
        this.seedDefaultSwarm();
      }
    } else {
      this.seedDefaultSwarm();
    }
  }

  seedDefaultSwarm() {
    this.agents = [
      {
        id: 'agent-sourcing',
        name: 'Sourcing Agent',
        domain: 'sourcing',
        kpiTarget: 'Minimizing Procurement Cost',
        tools: ['Supplier BOM Sourcing', 'Lead-time Drift Audit', 'Alternative Sourcing Evaluator'],
        autonomousLimit: 12000, // Autonomous financial action limit ($)
        status: 'active',
        lastActive: new Date().toISOString()
      },
      {
        id: 'agent-inventory',
        name: 'Inventory Agent',
        domain: 'inventory',
        kpiTarget: 'Maximizing OTIF / SKU Margin Elasticity',
        tools: ['Safety Stock Recalculator', 'SKU Margin Analysis', 'Buffer Stock Assuror'],
        autonomousLimit: 5000,
        status: 'active',
        lastActive: new Date().toISOString()
      },
      {
        id: 'agent-logistics',
        name: 'Logistics Agent',
        domain: 'logistics',
        kpiTarget: 'Minimizing Transit Lead Time & Landed Cost',
        tools: ['Ocean/Air Lane Dynamic Carrier Routing', 'Transit Time Predictor', 'Express Carrier Tendering'],
        autonomousLimit: 8000,
        status: 'active',
        lastActive: new Date().toISOString()
      }
    ];
    this.saveAgents();
  }

  saveAgents() {
    fs.writeFileSync(AGENTS_STORE_PATH, JSON.stringify(this.agents, null, 2), 'utf8');
  }

  getAgents() {
    return this.agents;
  }

  registerAgent(name, domain, kpiTarget, tools, autonomousLimit) {
    const id = `agent-dyn-${uuidv4().substring(0, 6)}`;
    const newAgent = {
      id,
      name,
      domain,
      kpiTarget,
      tools,
      autonomousLimit: parseFloat(autonomousLimit) || 0,
      status: 'active',
      lastActive: new Date().toISOString()
    };
    this.agents.push(newAgent);
    this.saveAgents();
    return newAgent;
  }

  updateAgent(id, updates) {
    const idx = this.agents.findIndex(a => a.id === id);
    if (idx !== -1) {
      this.agents[idx] = { ...this.agents[idx], ...updates, lastActive: new Date().toISOString() };
      this.saveAgents();
      return this.agents[idx];
    }
    return null;
  }

  deleteAgent(id) {
    this.agents = this.agents.filter(a => a.id !== id);
    this.saveAgents();
  }
}

export const agentRegistryInstance = new AgentRegistry();


// -------------------------------------------------------------
// 3. DETERMINISTIC SYMBOLIC GUARDRAILS (FR-4.1)
// -------------------------------------------------------------
export class DeterministicSymbolicGuardrails {
  /**
   * Validates actions compiled or proposed by the agent swarm prior to execution.
   * Throws an error or returns validation failure status if rules are breached.
   */
  static validateAction(actionType, payload, dbCache = dbInstance.cache) {
    console.log(`[SYMBOLIC-GUARDRAIL] Validating action: ${actionType}`);

    switch (actionType) {
      case 'ADJUST_SAFETY_STOCK': {
        const { sku, quantity } = payload;
        const item = dbCache.items.find(i => i.sku === sku);
        if (!item) {
          return { valid: false, reason: `Trade compliance/catalog check failed: SKU ${sku} does not exist.` };
        }
        if (quantity < 0 || quantity > 5000) {
          return { valid: false, reason: `Safety stock modification bound breached: Proposed ${quantity} units is outside limits (0 - 5,000 units).` };
        }
        break;
      }

      case 'CREATE_PURCHASE_ORDER': {
        const { sku, supplierId, quantity, unitPrice } = payload;
        
        // 1. Referential integrity
        const item = dbCache.items.find(i => i.sku === sku);
        const supplier = dbCache.nodes.find(n => n.id === supplierId && n.type === 'supplier');
        if (!item || !supplier) {
          return { valid: false, reason: `Invalid master records: SKU [${sku}] or Supplier [${supplierId}] does not exist.` };
        }

        // 2. Sourcing capacity restrictions
        if (quantity > 1000) {
          return { valid: false, reason: `Supplier single-order limit breached: Supplier ${supplierId} can receive max 1,000 units of ${sku} per transaction.` };
        }

        // 3. Maximum price capping
        if (unitPrice > item.baseCost * 2.5) {
          return { valid: false, reason: `Landed cost margin protection violated: Proposed unit price $${unitPrice} exceeds 250% base cost of $${item.baseCost}.` };
        }
        break;
      }

      case 'REALLOCATE_CAPACITY': {
        const { workCenterId, extraHours } = payload;
        const wc = dbCache.workCenters.find(w => w.id === workCenterId);
        if (!wc) {
          return { valid: false, reason: `Work center ${workCenterId} not found.` };
        }
        const totalHrs = wc.capacityHrsPerWeek + (extraHours || 0);
        if (totalHrs > 140) {
          return { valid: false, reason: `SOP-303 breach: Total hours (${totalHrs}) on ${workCenterId} exceeds the machine fatigue fatigue threshold of 140 hours.` };
        }
        break;
      }

      default:
        // Pass Unknown
        break;
    }

    return { valid: true };
  }
}


// -------------------------------------------------------------
// 4. EXPLAINABLE AI CHAIN-OF-THOUGHT AUDITOR (FR-4.2)
// -------------------------------------------------------------
export class ExplainableAiAuditor {
  static createAuditLog(trigger, reasoningSteps, rejectedAlternatives, financialImpact) {
    const logId = `xai-${uuidv4().substring(0, 8)}`;
    const timestamp = new Date().toISOString();

    const markdown = `
### 🧠 Explainable AI (XAI) Reasoning Audit [${logId}]
**Timestamp:** ${timestamp}
**Triggering Event:** ${trigger}

#### 🎯 Chain-of-Thought
${reasoningSteps.map((step, idx) => `${idx + 1}. **${step.agent}:** ${step.message}`).join('\n')}

#### ⚖️ Simulated & Rejected Alternatives
${rejectedAlternatives.map((alt, idx) => `* **Alternative ${idx + 1} (${alt.name}):** ${alt.description}
  - *Structural Landed Cost:* $${alt.cost}
  - *Reason for Rejection:* ${alt.rejectionReason}`).join('\n')}

#### 💵 Financial Impact Delta
* **Landed Cost Delta:** ${financialImpact.landedCostDelta >= 0 ? '+' : ''}$${financialImpact.landedCostDelta}
* **SLA Breach Penalty Mitigated:** $${financialImpact.slaMitigated}
* **Net Margin Impact:** ${financialImpact.netMarginDelta >= 0 ? '+' : ''}$${financialImpact.netMarginDelta}
* **Final Customer OTIF Target:** ${financialImpact.finalOtif}%
`;

    return {
      id: logId,
      timestamp,
      trigger,
      markdown,
      financialImpact
    };
  }
}


// -------------------------------------------------------------
// 5. CROSS-AGENT AUTONOMOUS NEGOTIATION ENGINE (FR-2.2)
// -------------------------------------------------------------
export class AgentNegotiationEngine {
  constructor() {
    this.rag = policyRagInstance;
  }

  negotiateResolution(anomaly, dbCache = dbInstance.cache) {
    const reasoningSteps = [];
    const rejectedAlternatives = [];
    const proposedActions = [];

    console.log(`[NEGOTIATION] Starting negotiation for exception: ${anomaly.title || anomaly.message}`);

    // Retrieve SOPs & contract policies relevant to this anomaly
    const matchingPolicies = this.rag.search(anomaly.sku || anomaly.message || '');
    const policyRefs = matchingPolicies.map(p => p.title).join(', ');
    
    // 1. Logistics Agent spots delay and checks freight alternatives
    reasoningSteps.push({
      agent: 'Logistics Agent',
      message: `Identified delay signal on ${anomaly.sku || 'BOM pathway'}. Searched policy base. Referencing ${policyRefs || 'standard SCM SLA guides'}. Ocean routes are blocked; considering premium Air Freight.`
    });

    // 2. Inventory Agent analyzes current safety stocks and margin impact
    const item = dbCache.items.find(i => i.sku === anomaly.sku);
    const safetyStock = item ? item.safetyStock : 200;
    const isBufferSufficient = safetyStock > 300; // Mock evaluation of safety stock coverage

    if (isBufferSufficient) {
      reasoningSteps.push({
        agent: 'Inventory Agent',
        message: `Safety stock buffers are adequate (${safetyStock} units available). Recommending buffer absorption. No premium air charges needed.`
      });
      proposedActions.push({
        type: 'ADJUST_SAFETY_STOCK',
        payload: { sku: anomaly.sku, quantity: safetyStock - 50 }
      });
      rejectedAlternatives.push({
        name: 'Expedited Priority Air Sourcing',
        description: 'Immediately order raw materials from secondary vendor and fly them.',
        cost: 18000,
        rejectionReason: 'Buffer stock already covers the lead-time gap; spending air-freight premium violates SOP-101.'
      });
    } else {
      reasoningSteps.push({
        agent: 'Inventory Agent',
        message: `Safety stock buffers are inadequate (${safetyStock} units). Margin risk calculation shows a potential contract SLA breach of $30,000 for client fulfillment. Logistics Agent requested to tender Air Freight options.`
      });

      // 3. Sourcing Agent evaluates secondary suppliers & costs
      const alternateSupplierId = 'sup-cells-korea';
      const alternatePrice = 4800; // premium
      
      reasoningSteps.push({
        agent: 'Sourcing Agent',
        message: `Contacted secondary supplier ${alternateSupplierId}. Confirmed capacity for 150 units at premium price $${alternatePrice}/unit (Base $4500). Running Symbolic Guardrail check.`
      });

      // Proposed action
      const newPo = {
        sku: anomaly.sku || 'SUB-CELL-PACK',
        supplierId: alternateSupplierId,
        quantity: 150,
        unitPrice: alternatePrice
      };

      // Run symbolic guardrail validator
      const guardrailResult = DeterministicSymbolicGuardrails.validateAction('CREATE_PURCHASE_ORDER', newPo, dbCache);
      
      if (guardrailResult.valid) {
        reasoningSteps.push({
          agent: 'Orchestrator Agent',
          message: `Symblic Guardrail verification PASSED. Initiating parallel simulation sandbox for Air Freight Sourcing.`
        });
        proposedActions.push({
          type: 'CREATE_PURCHASE_ORDER',
          payload: newPo
        });
      } else {
        reasoningSteps.push({
          agent: 'Sourcing Agent',
          message: `Alternative proposal from ${alternateSupplierId} FAILED symbolic guardrail validation. Reason: ${guardrailResult.reason}`
        });
      }

      rejectedAlternatives.push({
        name: 'Do-Nothing Baseline',
        description: 'Let the delay cascade down the multi-level BOM. Wait for ocean freight to arrive.',
        cost: 45000,
        rejectionReason: 'Leads to 4-day plant shutdown and customer delivery SLA penalties of $40,000.'
      });
    }

    // 4. Summarize final impact
    const landedCostDelta = proposedActions.some(a => a.type === 'CREATE_PURCHASE_ORDER') ? 12000 : 0;
    const slaMitigated = 30000;
    const netMarginDelta = slaMitigated - landedCostDelta;

    const auditTrail = ExplainableAiAuditor.createAuditLog(
      anomaly.title || anomaly.message,
      reasoningSteps,
      rejectedAlternatives,
      {
        landedCostDelta,
        slaMitigated,
        netMarginDelta,
        finalOtif: 98
      }
    );

    return {
      success: true,
      reasoningSteps,
      auditTrail,
      proposedActions
    };
  }
}

export const agentNegotiationEngineInstance = new AgentNegotiationEngine();


// -------------------------------------------------------------
// 6. SELF-HEALING FRAMEWORK & AUTOMATED SANDBOX MANAGER (EPIC 3)
// -------------------------------------------------------------
export class BackgroundMicroSandboxManager {
  constructor() {
    this.negotiationEngine = agentNegotiationEngineInstance;
  }

  /**
   * Instantly branches a zero-copy sandbox in response to an anomaly trigger,
   * runs the simulation, analyzes governance tiers, and applies changes.
   */
  async processAnomaly(anomalyEvent) {
    console.log(`[MICRO-SANDBOX] Triggered background simulation sandbox for anomaly ID: ${anomalyEvent.id}`);

    // Create a temporary sandboxed snapshot of the database cache (Zero-Copy)
    const sandboxCache = JSON.parse(JSON.stringify(dbInstance.cache));

    // Execute multi-agent negotiation in this sandboxed environment
    const negotiationResult = this.negotiationEngine.negotiateResolution(anomalyEvent, sandboxCache);
    
    // Evaluate tiered governance risk profile (FR-3.2)
    const costImpact = negotiationResult.auditTrail.financialImpact.landedCostDelta;
    const hasSlaDegradation = negotiationResult.auditTrail.financialImpact.finalOtif < 94.0;
    
    let governanceLevel = 2; // Default to Prescriptive (Human Approval)
    let executionStatus = 'pending_approval';

    // Rule: Level 1 (Autonomous Self-Healing) if cost < $5,000 AND no OTIF degradation
    if (costImpact < 5000 && !hasSlaDegradation) {
      governanceLevel = 1;
      executionStatus = 'self_healed';

      // Execute proposed operations inside active database transaction (Self-Healing)
      dbInstance.runTransaction(`Self-Healing Autonomous Action for ${anomalyEvent.id}`, () => {
        negotiationResult.proposedActions.forEach(action => {
          if (action.type === 'CREATE_PURCHASE_ORDER') {
            const { sku, supplierId, quantity, unitPrice } = action.payload;
            dbInstance.cache.purchaseOrders.push({
              id: `po-auto-${uuidv4().substring(0, 6)}`,
              supplierId,
              sku,
              quantity,
              unitPrice,
              orderDate: new Date().toISOString().split('T')[0],
              expectedDeliveryDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              status: 'confirmed',
              trackingInfo: 'Auto-Tendered Priority Carrier Route'
            });
          } else if (action.type === 'ADJUST_SAFETY_STOCK') {
            const { sku, quantity } = action.payload;
            const item = dbInstance.cache.items.find(i => i.sku === sku);
            if (item) item.safetyStock = quantity;
          }
        });

        // Log agent actions & bitemporal transaction trails
        dbInstance.cache.agentLogs.push({
          id: uuidv4(),
          timestamp: new Date().toISOString(),
          agent: 'S&OP Orchestrator Agent',
          message: `Autonomous resolution committed. System self-healed anomaly. Action cost $${costImpact}. Reasoning trail compiled.`,
          level: 'success'
        });
      });
    }

    // Save exception details with XAI auditing markdown logs
    const savedException = {
      id: anomalyEvent.id || `exc-${uuidv4().substring(0, 6)}`,
      title: anomalyEvent.title || 'Inbound Lane Delay Anomaly',
      sku: anomalyEvent.sku || 'SUB-CELL-PACK',
      nodeId: anomalyEvent.nodeId || 'plant-austin',
      severity: costImpact > 10000 ? 'critical' : 'warning',
      costImpact,
      status: executionStatus,
      governanceLevel,
      auditTrailMarkdown: negotiationResult.auditTrail.markdown,
      proposedActions: negotiationResult.proposedActions,
      resolvedAt: governanceLevel === 1 ? new Date().toISOString() : null,
      timestamp: new Date().toISOString()
    };

    dbInstance.runTransaction('Commit Exception Mitigation Details', () => {
      // Clean previous matching exception if any, or push
      dbInstance.cache.exceptions = dbInstance.cache.exceptions.filter(e => e.id !== savedException.id);
      dbInstance.cache.exceptions.push(savedException);
    });

    return savedException;
  }
}

export const backgroundSandboxManagerInstance = new BackgroundMicroSandboxManager();

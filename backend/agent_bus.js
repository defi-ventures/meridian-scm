import { v4 as uuidv4 } from 'uuid';
import { dbInstance } from './db.js';
import { runMRP, optimizeSafetyStock } from './solvers.js';
import { backgroundSandboxManagerInstance } from './agent_swarm.js';

export class AgentMessageBus {
  constructor(scmState) {
    this.scmState = scmState;
    this.subscribers = {};
    this.initializeRegistry();
  }

  subscribe(eventType, callback) {
    if (!this.subscribers[eventType]) {
      this.subscribers[eventType] = [];
    }
    this.subscribers[eventType].push(callback);
  }

  publish(eventType, payload) {
    console.log(`[AGENT-BUS] Event published: ${eventType}`);
    if (this.subscribers[eventType]) {
      this.subscribers[eventType].forEach(callback => {
        try {
          callback(payload);
        } catch (err) {
          console.error(`[AGENT-BUS] Error in subscriber for ${eventType}:`, err);
        }
      });
    }
  }

  initializeRegistry() {
    // 1. Supplier Risk Agent Alerts
    this.subscribe('SUPPLIER_DELAY', async (data) => {
      this.scmState?.logAgentAction('Supplier Risk Agent', `CRITICAL DISRUPTION: Supplier ${data.supplierId} reports shipment delay of ${data.delayDays} days for ${data.sku}.`, 'warning');
      
      // Proactively spin up a background shadow simulation sandbox for automated mitigation
      try {
        const anomalyEvent = {
          id: `exc-auto-${uuidv4().substring(0, 6)}`,
          title: `Supplier ${data.supplierId} Delay Alert`,
          sku: data.sku,
          nodeId: data.supplierId,
          message: `Supplier ${data.supplierId} reports shipment delay of ${data.delayDays} days for ${data.sku}.`
        };
        
        const exceptionResult = await backgroundSandboxManagerInstance.processAnomaly(anomalyEvent);
        
        this.scmState?.logAgentAction(
          'Orchestrator Agent',
          `Shadow simulation compiled. Governance Level: ${exceptionResult.governanceLevel} (${exceptionResult.status.toUpperCase()}). Cost: $${exceptionResult.costImpact}.`,
          exceptionResult.governanceLevel === 1 ? 'success' : 'warning'
        );
      } catch (err) {
        console.error('[AGENT-BUS] Shadow simulation error:', err);
      }

      // Also publish downstream recalculation for secondary subscribers
      this.publish('RECALCULATE_SAFETY_STOCK', {
        sku: data.sku,
        originReason: 'Supplier delay risk premium adjustment'
      });
    });

    // 2. Replenishment Agent: Stochastic Recalculation
    this.subscribe('RECALCULATE_SAFETY_STOCK', (data) => {
      this.scmState?.logAgentAction('Replenishment Agent', `Triggered automatic safety-stock review for ${data.sku} due to: ${data.originReason}`, 'info');

      // Execute optimizer
      const results = optimizeSafetyStock(dbInstance.cache, 0.98); // Force premium high service level (98%)
      const match = results.find(r => r.sku === data.sku);

      if (match) {
        dbInstance.runTransaction('Agent Autonomy Safety Stock Upgrade', () => {
          const item = dbInstance.cache.items.find(i => i.sku === data.sku);
          if (item) {
            const oldSS = item.safetyStock;
            item.safetyStock = Math.round(match.optimizedSafetyStock * 1.3); // Add a 30% resiliency buffer
            item.reorderPoint = Math.round(match.optimizedReorderPoint * 1.2);
            
            dbInstance.save('items');
            
            this.scmState?.logAgentAction('Replenishment Agent', `Automatically upgraded safety stock for ${data.sku}: ${oldSS} -> ${item.safetyStock} units. Policy committed.`, 'info');
            
            // Dispatch communication to procurement agent to issue an expedited PO
            this.publish('ISSUE_EXPEDITED_PO', {
              sku: data.sku,
              quantity: Math.round(item.safetyStock * 0.8),
              supplierId: 'sup-cells-korea',
              nodeId: 'plant-austin'
            });
          }
        });
      }
    });

    // 3. Procurement Agent: Automated Write Saga Creation (Zero-Human-Needed Action)
    this.subscribe('ISSUE_EXPEDITED_PO', (data) => {
      const poId = `po-auto-${uuidv4().substring(0,6)}`;
      const trackingNum = `EXP-${uuidv4().substring(0,8).toUpperCase()}`;

      dbInstance.runTransaction('Agent Autonomy Issue Expedited PO', () => {
        // Create transactional PO
        dbInstance.cache.purchaseOrders.push({
          id: poId,
          supplierId: data.supplierId,
          sku: data.sku,
          quantity: data.quantity,
          unitPrice: 4800, // Expedited premium price
          orderDate: new Date().toISOString().split('T')[0],
          expectedDeliveryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days delivery
          status: 'confirmed',
          trackingInfo: `Carrier: FedEx Priority Air - Tracking: ${trackingNum}`
        });
        dbInstance.save('purchaseOrders');

        // Create transaction Saga
        dbInstance.cache.integrationSagas.push({
          id: `sg-${uuidv4().substring(0,6)}`,
          meridianPoId: poId,
          idempotencyKey: `idemp-${poId}`,
          externalPoNum: `ERP-${Math.floor(100000 + Math.random() * 900000)}`,
          status: 'completed',
          steps: [
            { stepName: 'PROPOSED', status: 'completed', timestamp: new Date().toISOString(), payload: 'Sourced by Autonomous Replenishment Agent' },
            { stepName: 'APPROVED', status: 'completed', timestamp: new Date().toISOString(), payload: 'Auto-approved by Stability Damping Agent' },
            { stepName: 'POSTED_TO_ERP', status: 'completed', timestamp: new Date().toISOString(), payload: 'BAPI_PO_CREATE1 acknowledged' }
          ]
        });
        dbInstance.save('integrationSagas');
      });

      this.scmState?.logAgentAction('Procurement Agent', `Auto-issued expedited Purchase Order [${poId}] to ${data.supplierId} for ${data.quantity} units of ${data.sku}.`, 'info');
      
      // Auto-dispatch supplier communication
      const commsMsg = `System Notice: Expedited purchase order ${poId} generated for SKU ${data.sku}. Please confirm priority line slot.`;
      this.scmState?.logCommunication('email', 'supplier-seoul@battery.kr', commsMsg, 'outbound', 'delivered');
    });
  }
}

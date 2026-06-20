import { runMRP, runRCCP, optimizeSafetyStock } from './solvers.js';
import { runSOPFinancialOptimization } from './financials.js';
import { dbInstance } from './db.js';
import { v4 as uuidv4 } from 'uuid';

export class ConcurrentPlanningEngine {
  constructor() {
    this.isSolving = false;
  }

  /**
   * Instantly propagates updates across MRP, RCCP, Safety Stock, Financials, and Constraint Exceptions.
   * Completely eliminates overnight sequential batches in favor of real-time concurrency.
   */
  recalculateAll(state = dbInstance.cache) {
    if (this.isSolving) return; // Prevent infinite re-entry loop during active transactions
    this.isSolving = true;

    try {
      console.log('[CONCURRENT-PLANNING] Initiating instant multi-echelon propagation loop...');
      const start = Date.now();

      // 1. Run time-phased MRP Solver
      const mrpResult = runMRP(state, { applyDamping: true, nervousnessThreshold: 10 });
      state.mrpPlan = mrpResult;

      // 2. Run Rough Cut Capacity Planning (RCCP)
      const rccpResult = runRCCP(state, mrpResult.plannedOrders);
      state.rccpPlan = rccpResult;

      // 3. Optimize safety stock safety boundaries
      const safetyStockResult = optimizeSafetyStock(state, 0.95);
      state.inventoryOptimized = safetyStockResult;

      // 4. Update Financial consensus models (True IBP Rollup)
      const financialsResult = runSOPFinancialOptimization(state);
      state.financialsSummary = financialsResult;

      // 5. Always-On Exception Monitoring
      const exceptions = this.validateConstraints(state, rccpResult.alerts);
      state.exceptions = exceptions;

      console.log(`[CONCURRENT-PLANNING] Multi-echelon propagation complete inside ${Date.now() - start}ms.`);
    } catch (err) {
      console.error('[CONCURRENT-PLANNING] Concurrency error:', err);
    } finally {
      this.isSolving = false;
    }
  }

  /**
   * Continuously scans SCM states and active loads for bottlenecks and exceptions,
   * drafting direct prescriptive mitigation options.
   */
  validateConstraints(state, rccpAlerts = []) {
    const exceptions = [];

    // 1. Check Capacity Violations from RCCP
    rccpAlerts.forEach(alert => {
      exceptions.push({
        id: `exc-cap-${uuidv4().substring(0,6)}`,
        type: 'capacity_violation',
        severity: alert.severity || 'warning',
        nodeId: alert.workCenterId,
        nodeName: alert.workCenterName,
        title: 'Line Capacity Bottleneck',
        message: alert.message,
        details: `Required hours: ${alert.requiredHrs} vs Available hours: ${alert.availableHrs}.`,
        prescriptiveSolutions: [
          {
            id: 'sol-cap-1',
            label: 'Option A: Route assembly overflow to Berlin Gigafactory',
            impactCode: 'route_split',
            costImpact: 12000,
            leadTimeDeltaDays: 4,
            message: 'Shifts battery orders to Europe. Adds $12,000 ocean freight but completely relieves Austin Line.'
          },
          {
            id: 'sol-cap-2',
            label: 'Option B: Authorize Mechanical Labor Overtime Shifts',
            impactCode: 'labor_overtime',
            costImpact: 4500,
            leadTimeDeltaDays: 0,
            message: 'Utilizes idle headcount inside labor pool. Premium cost of $4,500 with 0 days delay.'
          }
        ],
        timestamp: new Date().toISOString()
      });
    });

    // 2. Check Stock Depletions (Below Safety Stock levels)
    state.stockPositions.forEach(stk => {
      const item = state.items.find(i => i.sku === stk.sku);
      if (item) {
        const threshold = item.safetyStock || 50;
        if (stk.quantity < threshold) {
          const shortagePercent = Math.round(((threshold - stk.quantity) / threshold) * 100);
          exceptions.push({
            id: `exc-stock-${uuidv4().substring(0,6)}`,
            type: 'stockout_risk',
            severity: stk.quantity < (threshold * 0.4) ? 'critical' : 'warning',
            nodeId: stk.nodeId,
            sku: stk.sku,
            title: `Safety Stock Depletion: ${stk.sku}`,
            message: `Safety stock for ${stk.sku} at ${stk.nodeId} is depleted by ${shortagePercent}% (Current: ${stk.quantity} vs Policy: ${threshold}).`,
            details: `Triggers higher potential delivery delays for downstream customer orders.`,
            prescriptiveSolutions: [
              {
                id: 'sol-stock-1',
                label: 'Option A: Trigger Zero-Trust Co-Planning with Supplier to accelerate PO',
                impactCode: 'zk_expedite',
                costImpact: 1500,
                leadTimeDeltaDays: -4,
                message: 'Verifies supplier capacity signature via co-planning gate and expedites PO delivery.'
              },
              {
                id: 'sol-stock-2',
                label: 'Option B: Source replacement components on local spot market',
                impactCode: 'spot_buy',
                costImpact: 18000,
                leadTimeDeltaDays: -7,
                message: 'Instant local purchase avoids production line stoppages. Surcharge of +$18,000 applied.'
              }
            ],
            timestamp: new Date().toISOString()
          });
        }
      }
    });

    // 3. Late Order Delivery / Inbound Lead Time Deviations
    state.customerOrders.forEach(co => {
      if (co.status !== 'shipped' && co.status !== 'cancelled') {
        const item = state.items.find(i => i.sku === co.sku);
        if (item) {
          const leadTime = item.leadTimeDays || 7;
          const promiseDate = new Date(co.promiseDate);
          const earliestDate = new Date();
          earliestDate.setDate(earliestDate.getDate() + leadTime);

          if (promiseDate < earliestDate) {
            exceptions.push({
              id: `exc-order-${uuidv4().substring(0,6)}`,
              type: 'delivery_delay_risk',
              severity: 'critical',
              nodeId: co.customerId,
              sku: co.sku,
              title: `Late Customer Order Commitment Risk`,
              message: `Order ${co.id} for ${co.sku} promise date (${co.promiseDate}) is inside typical manufacturing lead time of ${leadTime} days.`,
              details: `Earliest feasible production completion date is ${earliestDate.toISOString().split('T')[0]}.`,
              prescriptiveSolutions: [
                {
                  id: 'sol-order-1',
                  label: 'Option A: Expedite inbound component components via Air Freight',
                  impactCode: 'air_expedite',
                  costImpact: 4500,
                  leadTimeDeltaDays: -3,
                  message: 'Cuts component delivery cycle, shifting completion date forward to meet original promise.'
                },
                {
                  id: 'sol-order-2',
                  label: 'Option B: Proactively reschedule order delivery with customer',
                  impactCode: 'reschedule',
                  costImpact: 0,
                  leadTimeDeltaDays: 5,
                  message: 'Updates promise date with 0 additional cost but results in slight service level penalty.'
                }
              ],
              timestamp: new Date().toISOString()
            });
          }
        }
      }
    });

    return exceptions;
  }
}

export const concurrentPlanningEngineInstance = new ConcurrentPlanningEngine();

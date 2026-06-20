import { dbInstance } from './db.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Meridian Execution Convergence Module (Planning + Execution SCE Integration)
 * Competes directly with Blue Yonder Luminate Edge.
 * 
 * Natively bridges SCM planning (MRP/SOP) with real-time Execution Systems:
 * - Warehouse Management System (WMS): Pick lines, slotting locations, labor shifts, slot capacity.
 * - Transportation Management System (TMS): Carrier tenders, spot-market shipping rates, vehicle status.
 * - Order Management System (OMS): Customer order allocation queues, line status, order prioritizations.
 * 
 * When a disruption occurs, the convergence engine acts as an instant cross-system bridge:
 * Recalibrates upstream replenishment plans + adjusts warehouse picking shifts + secures carrier spot bids.
 */
export class WMS_System {
  constructor() {
    this.laborShifts = [
      { id: 'shift-1', name: 'Morning Pick Team', nodeId: 'plant-austin', headcount: 25, status: 'scheduled', hoursPlanned: 8, costPerHr: 35 },
      { id: 'shift-2', name: 'Emergency Inbound Overtime', nodeId: 'plant-austin', headcount: 0, status: 'unassigned', hoursPlanned: 0, costPerHr: 52 }
    ];
    this.slots = [
      { id: 'slot-a1', nodeId: 'plant-austin', zone: 'Bulk Cold', sku: 'RM-LITHIUM-HYDROXIDE', maxCapacity: 500, currentQty: 180 },
      { id: 'slot-b3', nodeId: 'plant-austin', zone: 'Fast Pick', sku: 'SKU-AP-BATTERY', maxCapacity: 1000, currentQty: 450 }
    ];
  }

  getWarehouseCapacity(nodeId) {
    const nodeSlots = this.slots.filter(s => s.nodeId === nodeId);
    const totalCapacity = nodeSlots.reduce((acc, curr) => acc + curr.maxCapacity, 0);
    const totalQty = nodeSlots.reduce((acc, curr) => acc + curr.currentQty, 0);
    return { totalCapacity, totalQty, utilizationPct: totalCapacity > 0 ? (totalQty / totalCapacity) * 100 : 0 };
  }

  scheduleOvertime(nodeId, headcount, hours) {
    let emergencyShift = this.laborShifts.find(s => s.nodeId === nodeId && s.name.includes('Emergency'));
    if (emergencyShift) {
      emergencyShift.headcount = headcount;
      emergencyShift.hoursPlanned = hours;
      emergencyShift.status = 'active';
      return emergencyShift;
    }
    const newShift = {
      id: `shift-auto-${uuidv4().substring(0,6)}`,
      name: 'Emergency Inbound Overtime',
      nodeId,
      headcount,
      status: 'active',
      hoursPlanned: hours,
      costPerHr: 52
    };
    this.laborShifts.push(newShift);
    return newShift;
  }
}

export class TMS_System {
  constructor() {
    this.activeShipments = [
      { id: 'ship-austin-lax', carrier: 'FedEx Freight', route: 'Austin -> LAX', status: 'transit', eta: '2026-06-23', actualCost: 3500 },
      { id: 'ship-chile-austin', carrier: 'Oceanic Lines', route: 'Antofagasta -> Austin Port', status: 'delayed_port', eta: '2026-06-29', actualCost: 12500 }
    ];
    this.spotBids = [];
  }

  getShipments() {
    return this.activeShipments;
  }

  /**
   * Automatically launches a freight auction to alternative carriers
   * if a transport disruption occurs.
   */
  launchSpotBidding(route, targetSLA) {
    const spotBids = [
      { id: 'bid-1', carrier: 'Swift Expedited', rate: 18000, transitTimeDays: 4, score: 98, mode: 'air_freight' },
      { id: 'bid-2', carrier: 'Aero Cargo Solutions', rate: 21500, transitTimeDays: 3, score: 95, mode: 'charter_air' },
      { id: 'bid-3', carrier: 'Interstate Truck Load', rate: 9500, transitTimeDays: 7, score: 90, mode: 'express_road' }
    ];
    
    // Choose the best matching route bid under criteria
    const approvedBid = spotBids.find(b => b.transitTimeDays <= targetSLA) || spotBids[0];
    const auctionRecord = {
      id: `auc-${uuidv4().substring(0,6)}`,
      route,
      status: 'resolved',
      winningBid: approvedBid,
      bidsReceived: spotBids,
      timestamp: new Date().toISOString()
    };
    this.spotBids.push(auctionRecord);
    return auctionRecord;
  }
}

export class OMS_System {
  constructor() {
    this.orders = [
      { id: 'so-101', customerId: 'cust-us-west', sku: 'SKU-AP-BATTERY', quantity: 150, priority: 'premium', status: 'unallocated' },
      { id: 'so-102', customerId: 'cust-us-east', sku: 'SKU-AP-BATTERY', quantity: 200, priority: 'standard', status: 'unallocated' }
    ];
  }

  getOrders() {
    return this.orders;
  }

  /**
   * Real-time Order Allocation Engine.
   * Allocates physical stock based on order priorities during constraint shortages.
   */
  allocateInventory(sku, availableQty) {
    // Sort premium first
    const prioritySort = [...this.orders].sort((a, b) => {
      const rank = { premium: 3, standard: 2, economic: 1 };
      return rank[b.priority] - rank[a.priority];
    });

    let remainingStock = availableQty;
    const allocationActions = [];

    prioritySort.forEach(order => {
      if (order.sku === sku && order.status === 'unallocated') {
        if (remainingStock >= order.quantity) {
          order.status = 'allocated';
          remainingStock -= order.quantity;
          allocationActions.push({ orderId: order.id, allocatedQty: order.quantity, status: 'fully_allocated' });
        } else if (remainingStock > 0) {
          order.status = 'partially_allocated';
          allocationActions.push({ orderId: order.id, allocatedQty: remainingStock, status: 'partially_allocated' });
          remainingStock = 0;
        } else {
          order.status = 'backordered';
          allocationActions.push({ orderId: order.id, allocatedQty: 0, status: 'backordered' });
        }
      }
    });

    return allocationActions;
  }
}

export class LuminateConvergenceEngine {
  constructor(scmState) {
    this.scmState = scmState;
    this.wms = new WMS_System();
    this.tms = new TMS_System();
    this.oms = new OMS_System();
  }

  /**
   * Orchestrates instant, multi-system planning and execution convergence.
   * Bridges MRP, WMS, TMS, and OMS systems seamlessly.
   */
  handleDisruptionEvent(disruption) {
    console.log(`[CONVERGENCE-SCE] Incoming Disruption Event: ${disruption.title}`);
    
    const logs = [];
    const executionActions = [];

    // Step 1: Upstream Planning adjustment (Replenishment policy adjustments)
    logs.push(`Planning: MRP flagged critical risk for SKU "${disruption.sku}". Advancing lead time buffer by 5 days.`);
    dbInstance.runTransaction('Upstream Planning Lead-Time Protection', () => {
      const item = dbInstance.cache.items.find(i => i.sku === disruption.sku);
      if (item) {
        item.leadTimeDays = (item.leadTimeDays || 14) + 5;
      }
    });

    // Step 2: TMS spot market bidding trigger
    const transitTargetDays = 4;
    logs.push(`TMS: Transit lane blocked. Triggering spot cargo bidding on lane "${disruption.nodeId} -> Austin".`);
    const tmsResult = this.tms.launchSpotBidding(`${disruption.nodeId} -> Austin`, transitTargetDays);
    const winningCarrier = tmsResult.winningBid;
    executionActions.push({
      system: 'TMS',
      message: `Tendered contract to carrier "${winningCarrier.carrier}" via mode "${winningCarrier.mode}". Winning Rate: $${winningCarrier.rate}. ETA reduced to ${winningCarrier.transitTimeDays} days.`
    });

    // Step 3: WMS Labor and slots rescheduling
    logs.push(`WMS: Emergency container delivery expected. Activating emergency slotting and scheduling premium pick labor overtime.`);
    const shiftResult = this.wms.scheduleOvertime(disruption.nodeId, 8, 4);
    executionActions.push({
      system: 'WMS',
      message: `Scheduled Emergency Inbound Overtime Shift with ${shiftResult.headcount} pickers for ${shiftResult.hoursPlanned} hours.`
    });

    // Step 4: OMS Order Prioritization Allocation
    logs.push(`OMS: Recalculating stock availability for active customer orders. Shifting finished good allocations to premium client nodes.`);
    const activeStock = dbInstance.cache.stockPositions
      .filter(s => s.sku === disruption.sku)
      .reduce((acc, curr) => acc + curr.quantity, 0);

    const allocations = this.oms.allocateInventory(disruption.sku, activeStock);
    allocations.forEach(alloc => {
      executionActions.push({
        system: 'OMS',
        message: `Order "${alloc.orderId}" status updated to "${alloc.status}" (Allocated: ${alloc.allocatedQty} units).`
      });
    });

    // Build unified post-game convergence report
    const unifiedSummary = {
      id: `conv-${uuidv4().substring(0,6)}`,
      triggerEvent: disruption.title,
      timestamp: new Date().toISOString(),
      upstreamPlanningAdjustments: logs,
      downstreamExecutionActions: executionActions,
      spotBiddingRate: winningCarrier.rate,
      mitigationCost: winningCarrier.rate + (shiftResult.headcount * shiftResult.hoursPlanned * shiftResult.costPerHr)
    };

    if (this.scmState) {
      this.scmState.logAgentAction(
        'Luminate Convergence Engine',
        `E2E Planning + SCE Convergence complete. Solved route block via spot bidding ($${winningCarrier.rate}) and rescheduled Austin WMS warehouse shifts.`,
        'success'
      );
    }

    return unifiedSummary;
  }
}

export const luminateConvergenceEngineInstance = new LuminateConvergenceEngine();

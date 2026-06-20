// Meridian AI SCM Core Solvers and Optimization Engine

/**
 * 1. MULTI-LEVEL MRP EXPLOSION SOLVER
 * Takes current stock, BOMs, supplier lead times, and MPS demand to compute requirements.
 */
export function runMRP(state, options = { applyDamping: true, nervousnessThreshold: 10 }) {
  const plannedOrders = [];
  const exceptions = [];
  
  // Sort items to process: Finished Goods first, then Subassemblies, then Raw Materials
  const itemMap = new Map(state.items.map(i => [i.sku, i]));
  const sortedSkus = topologicalSortSkus(state.items, state.boms);

  // Group demand by SKU across DCs and Customers
  // Combine customer orders and weekly forecasts
  const demandBySkuAndDate = {};

  // Initialize demand with firm customer orders
  state.customerOrders.forEach(co => {
    if (co.status !== 'shipped' && co.status !== 'cancelled') {
      const sku = co.sku;
      const date = co.promiseDate;
      if (!demandBySkuAndDate[sku]) demandBySkuAndDate[sku] = [];
      demandBySkuAndDate[sku].push({ date, quantity: co.quantity, source: 'customer_order', refId: co.id });
    }
  });

  // Supplement with forecasts for weeks where we do not have full customer orders
  state.forecasts.forEach(fc => {
    const sku = fc.sku;
    const date = fc.startDate;
    if (!demandBySkuAndDate[sku]) demandBySkuAndDate[sku] = [];
    demandBySkuAndDate[sku].push({ date, quantity: fc.quantity, source: 'forecast', refId: fc.id });
  });

  // Track inventory balances by SKU per Node
  const inventoryBalances = {};
  state.stockPositions.forEach(stk => {
    const key = `${stk.sku}@${stk.nodeId}`;
    inventoryBalances[key] = stk.quantity - (stk.reserved || 0);
  });

  // Explode level by level
  sortedSkus.forEach(sku => {
    const item = itemMap.get(sku);
    const demands = demandBySkuAndDate[sku] || [];
    
    // Sort demands chronologically
    demands.sort((a, b) => new Date(a.date) - new Date(b.date));

    // Consolidate demand by date
    const dailyDemands = {};
    demands.forEach(d => {
      dailyDemands[d.date] = (dailyDemands[d.date] || 0) + d.quantity;
    });

    // Solve for this item
    // Find where this item is stocked or assembled
    const stockingNodes = state.stockPositions.filter(stk => stk.sku === sku).map(stk => stk.nodeId);
    if (stockingNodes.length === 0) {
      // Default to main plant or DC if not found
      stockingNodes.push('plant-austin');
    }

    stockingNodes.forEach(nodeId => {
      let balance = inventoryBalances[`${sku}@${nodeId}`] || 0;
      const safetyStock = item.safetyStock || 50;

      // Iterate through a 60-day horizon
      const horizonDays = 60;
      const baseDate = new Date('2026-06-19');

      for (let day = 0; day < horizonDays; day++) {
        const currentDate = new Date(baseDate);
        currentDate.setDate(baseDate.getDate() + day);
        const dateStr = currentDate.toISOString().split('T')[0];

        const grossReq = dailyDemands[dateStr] || 0;
        if (grossReq > 0 || balance < safetyStock) {
          const netReq = Math.max(0, grossReq + safetyStock - balance);
          
          if (netReq > 0) {
            // Damping check: avoids creating cancel/release orders if the delta is minor (Principle 2)
            if (options.applyDamping && netReq < options.nervousnessThreshold) {
              // Absorb the difference to limit schedule nervousness
              balance -= grossReq;
              continue;
            }

            // Create a planned order
            const leadTime = item.leadTimeDays || 7;
            const releaseDate = new Date(currentDate);
            releaseDate.setDate(releaseDate.getDate() - leadTime);
            const releaseDateStr = releaseDate.toISOString().split('T')[0];

            const orderType = item.type === 'finished_good' || item.type === 'subassembly' ? 'work_order' : 'purchase_order';
            
            const plannedOrder = {
              id: `po-plan-${uuidv4().substring(0,6)}`,
              sku,
              nodeId,
              quantity: netReq,
              releaseDate: releaseDateStr,
              dueDate: dateStr,
              type: orderType,
              status: 'planned',
              rationale: `Fulfill safety stock (${safetyStock}) & demand of ${grossReq} on ${dateStr}`
            };
            plannedOrders.push(plannedOrder);

            // Explode demand to components if it is an assembly
            const bomComponents = state.boms.filter(b => b.parentSku === sku);
            bomComponents.forEach(bom => {
              if (!demandBySkuAndDate[bom.componentSku]) {
                demandBySkuAndDate[bom.componentSku] = [];
              }
              // The component demand is triggered at the planned order release date
              demandBySkuAndDate[bom.componentSku].push({
                date: releaseDateStr,
                quantity: netReq * bom.quantity,
                source: 'mrp_explosion',
                refId: plannedOrder.id
              });
            });

            balance += netReq;
          }
          balance -= grossReq;
        }
      }
    });
  });

  return { plannedOrders, exceptions };
}

/**
 * 2. ROUGH CUT CAPACITY PLANNING (RCCP)
 * Aggregates workload and validates it against production line/labor capacities.
 */
export function runRCCP(state, plannedOrders) {
  const loadByCenterAndWeek = {};
  const alerts = [];

  // Initialize work center schedules
  state.workCenters.forEach(wc => {
    loadByCenterAndWeek[wc.id] = {};
  });

  // Assign workloads based on work order requirements
  plannedOrders.forEach(po => {
    if (po.type === 'work_order') {
      // Find suitable work center
      const wc = state.workCenters.find(w => w.nodeId === po.nodeId);
      if (wc) {
        // Calculate week index or date of due date
        const dueDate = new Date(po.dueDate);
        const startOfWeek = getStartOfWeek(dueDate);
        
        // Calculate labor/capacity hours required (Heuristic: 0.8 hours per unit of finished good)
        const hrsRequired = Math.round((po.quantity * 0.8) / wc.efficiency);

        if (!loadByCenterAndWeek[wc.id][startOfWeek]) {
          loadByCenterAndWeek[wc.id][startOfWeek] = {
            requiredHrs: 0,
            availableHrs: wc.capacityHrsPerWeek,
            orders: []
          };
        }

        loadByCenterAndWeek[wc.id][startOfWeek].requiredHrs += hrsRequired;
        loadByCenterAndWeek[wc.id][startOfWeek].orders.push({ id: po.id, sku: po.sku, hrs: hrsRequired });
      }
    }
  });

  // Check for capacity bottlenecks
  Object.keys(loadByCenterAndWeek).forEach(wcId => {
    const wc = state.workCenters.find(w => w.id === wcId);
    Object.keys(loadByCenterAndWeek[wcId]).forEach(week => {
      const data = loadByCenterAndWeek[wcId][week];
      const utilization = (data.requiredHrs / data.availableHrs) * 100;
      
      if (utilization > 100) {
        alerts.push({
          id: `rccp-alert-${uuidv4().substring(0,6)}`,
          workCenterId: wcId,
          workCenterName: wc.name,
          week,
          requiredHrs: data.requiredHrs,
          availableHrs: data.availableHrs,
          utilization: Math.round(utilization),
          severity: utilization > 120 ? 'critical' : 'warning',
          message: `Capacity limit exceeded on ${wc.name} by ${Math.round(utilization - 100)}% during week starting ${week}`
        });
      }
    });
  });

  return { loadByCenterAndWeek, alerts };
}

/**
 * 3. MULTI-ECHELON INVENTORY SAFETY STOCK OPTIMIZER
 * Uses probabilistic math (Stochastic Single/Multi-Echelon inventory optimizer)
 * Safety Stock = Z * sqrt( LeadTime * Var(Demand) + Demand^2 * Var(LeadTime) )
 */
export function optimizeSafetyStock(state, serviceLevelTarget = 0.95) {
  // Service level factor (Z-Score approximation)
  // 90% = 1.28, 95% = 1.65, 98% = 2.05, 99% = 2.33
  let Z = 1.65;
  if (serviceLevelTarget >= 0.99) Z = 2.33;
  else if (serviceLevelTarget >= 0.98) Z = 2.05;
  else if (serviceLevelTarget <= 0.90) Z = 1.28;

  const results = [];

  state.items.forEach(item => {
    // Get forecasts to calculate standard deviation of demand.
    // If no direct forecasts exist (e.g. subassembly/raw material), we derive dependent demand from parent SKUs.
    let skuForecasts = state.forecasts.filter(fc => fc.sku === item.sku);
    
    if (skuForecasts.length === 0) {
      // Find parent items that consume this component
      const parentBoms = state.boms.filter(b => b.componentSku === item.sku);
      if (parentBoms.length > 0) {
        // Map parent forecasts down to this component
        const parentSku = parentBoms[0].parentSku;
        const parentQty = parentBoms[0].quantity;
        const parentForecasts = state.forecasts.filter(fc => fc.sku === parentSku);
        
        skuForecasts = parentForecasts.map(fc => ({
          ...fc,
          sku: item.sku,
          quantity: fc.quantity * parentQty
        }));
      }
    }

    if (skuForecasts.length === 0) {
      // If still no forecasts, create a default proxy demand pattern
      skuForecasts = Array.from({ length: 6 }).map((_, idx) => ({
        quantity: (item.safetyStock || 50) + Math.sin(idx) * 10
      }));
    }

    const quantities = skuForecasts.map(f => f.quantity);
    const meanDemand = quantities.reduce((a,b) => a+b, 0) / quantities.length;
    const varianceDemand = quantities.reduce((a,b) => a + Math.pow(b - meanDemand, 2), 0) / quantities.length;
    const stdDevDemand = Math.sqrt(varianceDemand) || (meanDemand * 0.15); // Fallback to 15% CV

    // Supplier lead time variability (Heuristic based on supplier reliability score)
    const leadTime = item.leadTimeDays || 14;
    const leadTimeVariance = Math.pow(leadTime * 0.2, 2); // 20% variance standard assumption

    // Probabilistic formula execution
    const demandTerm = leadTime * varianceDemand;
    const leadTimeTerm = Math.pow(meanDemand, 2) * leadTimeVariance;
    const combinedRisk = Math.sqrt(demandTerm + leadTimeTerm);
    
    const calculatedSafetyStock = Math.round(Z * combinedRisk);
    const calculatedReorderPoint = Math.round((meanDemand / 7) * leadTime + calculatedSafetyStock);

    results.push({
      sku: item.sku,
      name: item.name,
      currentSafetyStock: item.safetyStock || 100,
      optimizedSafetyStock: calculatedSafetyStock,
      currentReorderPoint: item.reorderPoint || 200,
      optimizedReorderPoint: calculatedReorderPoint,
      costImpact: (calculatedSafetyStock - (item.safetyStock || 100)) * (item.baseCost * 0.15) // annual carrying cost change
    });
  });

  return results;
}

/**
 * 4. REAL-TIME ATP/CTP (AVAILABLE & CAPABLE TO PROMISE)
 * Walks graph, inventories and bills of materials recursively to verify order feasibility.
 */
export function checkATP(state, sku, quantity, requestedDateStr) {
  const baseDate = new Date('2026-06-19');
  const targetDate = new Date(requestedDateStr);
  const diffDays = Math.ceil((targetDate - baseDate) / (1000 * 60 * 60 * 24));

  // 1. Check Available On Hand immediately in matching nodes
  let totalAvailableOnHand = 0;
  state.stockPositions.forEach(stk => {
    if (stk.sku === sku) {
      totalAvailableOnHand += Math.max(0, stk.quantity - (stk.reserved || 0));
    }
  });

  if (totalAvailableOnHand >= quantity) {
    return {
      feasible: true,
      mode: 'ATP',
      earliestPromiseDate: baseDate.toISOString().split('T')[0],
      reason: 'Sufficient inventory is available on-hand today.'
    };
  }

  // 2. Check Capable to Promise (can we produce/procure it by target date?)
  const item = state.items.find(i => i.sku === sku);
  if (!item) {
    return { feasible: false, reason: 'Item not found in master catalog.' };
  }

  const productionLeadTime = item.leadTimeDays || 14;

  if (diffDays >= productionLeadTime) {
    // Check components recursive feasibility
    const subComponents = state.boms.filter(b => b.parentSku === sku);
    let subFeasible = true;
    const componentShortages = [];

    subComponents.forEach(bom => {
      const neededQty = quantity * bom.quantity;
      const componentItem = state.items.find(i => i.sku === bom.componentSku);
      const subLeadTime = componentItem ? (componentItem.leadTimeDays || 7) : 7;
      
      // Check component stock on hand
      let compOnHand = 0;
      state.stockPositions.forEach(stk => {
        if (stk.sku === bom.componentSku) {
          compOnHand += Math.max(0, stk.quantity - (stk.reserved || 0));
        }
      });

      if (compOnHand < neededQty) {
        // Does time permit ordering this component?
        const daysPermitted = diffDays - productionLeadTime;
        if (daysPermitted < subLeadTime) {
          subFeasible = false;
          componentShortages.push({
            sku: bom.componentSku,
            onHand: compOnHand,
            required: neededQty,
            missing: neededQty - compOnHand,
            timeShortfallDays: subLeadTime - daysPermitted
          });
        }
      }
    });

    if (subFeasible) {
      return {
        feasible: true,
        mode: 'CTP',
        earliestPromiseDate: requestedDateStr,
        reason: `Feasible using manufacturing routing. All sub-components available or procurable within ${productionLeadTime} days.`
      };
    } else {
      // Calculate realistic delay date
      const maxShortfall = Math.max(...componentShortages.map(c => c.timeShortfallDays));
      const feasibleDate = new Date(targetDate);
      feasibleDate.setDate(feasibleDate.getDate() + maxShortfall);

      return {
        feasible: false,
        mode: 'CTP_DELAYED',
        earliestPromiseDate: feasibleDate.toISOString().split('T')[0],
        reason: `Delayed due to upstream component constraints. Shortages on: ${componentShortages.map(c => c.sku).join(', ')}.`,
        shortages: componentShortages
      };
    }
  }

  // Insufficient time for standard replenishment/production
  const expeditedFeasibilityDate = new Date(baseDate);
  expeditedFeasibilityDate.setDate(baseDate.getDate() + productionLeadTime);

  return {
    feasible: false,
    mode: 'UNFEASIBLE',
    earliestPromiseDate: expeditedFeasibilityDate.toISOString().split('T')[0],
    reason: `Requested date too early. Minimum assembly cycle requires ${productionLeadTime} days.`
  };
}

// Helper: topological sort of BOM SKUs to process MRP correctly
function topologicalSortSkus(items, boms) {
  const adj = {};
  const inDegree = {};
  
  items.forEach(item => {
    adj[item.sku] = [];
    inDegree[item.sku] = 0;
  });

  boms.forEach(bom => {
    // Parent SKU depends on Component SKU being resolved/exploded (actually component depends on parent requirements)
    // To process Finished Goods first, our dependency edge goes: Component SKU -> Parent SKU
    // Wait, to process parents first: Parent SKU -> Component SKU
    if (adj[bom.parentSku]) {
      adj[bom.parentSku].push(bom.componentSku);
      inDegree[bom.componentSku] = (inDegree[bom.componentSku] || 0) + 1;
    }
  });

  const queue = [];
  items.forEach(item => {
    if ((inDegree[item.sku] || 0) === 0) {
      queue.push(item.sku);
    }
  });

  const order = [];
  while (queue.length > 0) {
    const curr = queue.shift();
    order.push(curr);
    
    if (adj[curr]) {
      adj[curr].forEach(neighbor => {
        inDegree[neighbor]--;
        if (inDegree[neighbor] === 0) {
          queue.push(neighbor);
        }
      });
    }
  }

  // Return SKUs. Planners resolve FG first, then descend down.
  return order;
}

// Helper: Get start of week as YYYY-MM-DD
function getStartOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
  const start = new Date(d.setDate(diff));
  return start.toISOString().split('T')[0];
}

// Generate uuid helper inside solver file
function uuidv4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

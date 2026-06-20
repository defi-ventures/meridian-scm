import { v4 as uuidv4 } from 'uuid';

// Seed data and state manager for MERIDIAN AI-Native SCM
export class SCMState {
  constructor() {
    this.nodes = [];
    this.edges = [];
    this.items = [];
    this.boms = [];
    this.stockPositions = [];
    this.customerOrders = [];
    this.purchaseOrders = [];
    this.productionOrders = [];
    this.forecasts = [];
    this.capacityProfiles = [];
    this.workCenters = [];
    this.laborPools = [];
    this.changeoverMatrices = {};
    this.scenarios = [];
    this.overrideEvents = [];
    this.modelStates = {};
    this.agentLogs = [];
    this.commsLogs = [];
    this.exceptions = [];
    this.planningCycles = [];
    this.integrationMappings = [];
    this.integrationConflicts = [];
    this.integrationQuarantine = [];
    this.integrationSagas = [];
    this.mcpConnections = [];
    this.zapierWebhooks = [];
    this.operationalMetrics = {
      serviceLevel: 94.2,
      inventoryCost: 1250000,
      freightCost: 320000,
      leadTimeAccuracy: 88.5,
      mrpNervousness: 12.4,
      forecastAccuracy: 78.2
    };

    this.initializeSeedData();
  }

  initializeSeedData() {
    // 1. Nodes (Sites/Echelons)
    this.nodes = [
      // Plants (Manufacturing)
      { id: 'plant-austin', name: 'Austin Gigafactory', type: 'plant', location: 'Austin, TX, USA', lat: 30.2672, lng: -97.7431 },
      { id: 'plant-berlin', name: 'Berlin Gigafactory', type: 'plant', location: 'Berlin, Germany', lat: 52.5200, lng: 13.4050 },
      
      // Distribution Centers (DCs)
      { id: 'dc-shanghai', name: 'Shanghai Hub', type: 'dc', location: 'Shanghai, China', lat: 31.2304, lng: 121.4737 },
      { id: 'dc-rotterdam', name: 'Rotterdam Logistics DC', type: 'dc', location: 'Rotterdam, Netherlands', lat: 51.9244, lng: 4.4777 },
      { id: 'dc-lax', name: 'LAX Port DC', type: 'dc', location: 'Los Angeles, CA, USA', lat: 34.0522, lng: -118.2437 },

      // Tier 1 Suppliers
      { id: 'sup-lithium-chile', name: 'Andean Lithium Corp', type: 'supplier', tier: 1, location: 'Antofagasta, Chile', lat: -23.6500, lng: -70.4000, reliability: 0.95 },
      { id: 'sup-chips-taiwan', name: 'TSMC Microelectronics', type: 'supplier', tier: 1, location: 'Hsinchu, Taiwan', lat: 24.7813, lng: 120.9840, reliability: 0.98 },
      { id: 'sup-cells-korea', name: 'Seoul Battery Energy', type: 'supplier', tier: 1, location: 'Seoul, South Korea', lat: 37.5665, lng: 126.9780, reliability: 0.92 },
      { id: 'sup-steel-ohio', name: 'Midwest Steel Casting', type: 'supplier', tier: 1, location: 'Cleveland, OH, USA', lat: 41.4993, lng: -81.6944, reliability: 0.88 },

      // Tier 2 Suppliers (Sourcing to Tier 1)
      { id: 'sup-cobalt-congo', name: 'Katanga Cobalt Mines', type: 'supplier', tier: 2, location: 'Katanga, DRC', lat: -10.6500, lng: 26.2500, reliability: 0.74 },
      { id: 'sup-silicon-vietnam', name: 'Hanoi Poly-Silicon', type: 'supplier', tier: 2, location: 'Hanoi, Vietnam', lat: 21.0285, lng: 105.8542, reliability: 0.85 },

      // Customers (Regional Demands)
      { id: 'cust-us-west', name: 'North America West Demand Node', type: 'customer', location: 'San Francisco, CA, USA', lat: 37.7749, lng: -122.4194 },
      { id: 'cust-us-east', name: 'North America East Demand Node', type: 'customer', location: 'New York, NY, USA', lat: 40.7128, lng: -74.0060 },
      { id: 'cust-eu-central', name: 'Europe Central Demand Node', type: 'customer', location: 'Frankfurt, Germany', lat: 50.1109, lng: 8.6821 },
      { id: 'cust-asia-east', name: 'Asia East Demand Node', type: 'customer', location: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503 }
    ];

    // 2. Edges (Lanes, BOM Flows, Multi-Tier Sourcing)
    this.edges = [
      // Sourcing Tier 2 to Tier 1
      { id: 'lane-cobalt-to-cells', source: 'sup-cobalt-congo', target: 'sup-cells-korea', type: 'sourcing', costPerUnit: 15, transitTimeDays: 28, mode: 'ocean' },
      { id: 'lane-silicon-to-chips', source: 'sup-silicon-vietnam', target: 'sup-chips-taiwan', type: 'sourcing', costPerUnit: 8, transitTimeDays: 5, mode: 'feed' },

      // Sourcing Tier 1 to Plants
      { id: 'lane-lithium-to-austin', source: 'sup-lithium-chile', target: 'plant-austin', type: 'sourcing', costPerUnit: 45, transitTimeDays: 14, mode: 'ocean' },
      { id: 'lane-lithium-to-berlin', source: 'sup-lithium-chile', target: 'plant-berlin', type: 'sourcing', costPerUnit: 50, transitTimeDays: 18, mode: 'ocean' },
      { id: 'lane-cells-to-austin', source: 'sup-cells-korea', target: 'plant-austin', type: 'sourcing', costPerUnit: 120, transitTimeDays: 12, mode: 'ocean' },
      { id: 'lane-cells-to-berlin', source: 'sup-cells-korea', target: 'plant-berlin', type: 'sourcing', costPerUnit: 110, transitTimeDays: 16, mode: 'ocean' },
      { id: 'lane-chips-to-austin', source: 'sup-chips-taiwan', target: 'plant-austin', type: 'sourcing', costPerUnit: 35, transitTimeDays: 3, mode: 'air' },
      { id: 'lane-chips-to-berlin', source: 'sup-chips-taiwan', target: 'plant-berlin', type: 'sourcing', costPerUnit: 38, transitTimeDays: 4, mode: 'air' },
      { id: 'lane-steel-to-austin', source: 'sup-steel-ohio', target: 'plant-austin', type: 'sourcing', costPerUnit: 22, transitTimeDays: 4, mode: 'rail' },
      { id: 'lane-steel-to-berlin', source: 'sup-steel-ohio', target: 'plant-berlin', type: 'sourcing', costPerUnit: 85, transitTimeDays: 15, mode: 'ocean' },

      // Logistics Plant to DCs
      { id: 'lane-austin-to-lax', source: 'plant-austin', target: 'dc-lax', type: 'distribution', costPerUnit: 12, transitTimeDays: 2, mode: 'road' },
      { id: 'lane-berlin-to-rotterdam', source: 'plant-berlin', target: 'dc-rotterdam', type: 'distribution', costPerUnit: 8, transitTimeDays: 1, mode: 'road' },
      { id: 'lane-austin-to-shanghai', source: 'plant-austin', target: 'dc-shanghai', type: 'distribution', costPerUnit: 95, transitTimeDays: 14, mode: 'ocean' },

      // DCs to Customers (Last Mile)
      { id: 'lane-lax-to-us-west', source: 'dc-lax', target: 'cust-us-west', type: 'last_mile', costPerUnit: 5, transitTimeDays: 1, mode: 'road' },
      { id: 'lane-lax-to-us-east', source: 'dc-lax', target: 'cust-us-east', type: 'last_mile', costPerUnit: 15, transitTimeDays: 4, mode: 'rail' },
      { id: 'lane-rotterdam-to-eu-central', source: 'dc-rotterdam', target: 'cust-eu-central', type: 'last_mile', costPerUnit: 6, transitTimeDays: 2, mode: 'road' },
      { id: 'lane-shanghai-to-asia-east', source: 'dc-shanghai', target: 'cust-asia-east', type: 'last_mile', costPerUnit: 25, transitTimeDays: 3, mode: 'feed' }
    ];

    // 3. Items (SKUs)
    this.items = [
      // End Products
      { sku: 'SKU-AP-BATTERY', name: 'Apex-V Lithium Pack 100kWh', type: 'finished_good', baseCost: 12000, salePrice: 18500, leadTimeDays: 14, safetyStock: 250, reorderPoint: 400 },
      { sku: 'SKU-AP-SERVER', name: 'Apex-X Enterprise AI Rack', type: 'finished_good', baseCost: 45000, salePrice: 75000, leadTimeDays: 21, safetyStock: 80, reorderPoint: 120 },
      
      // Subassemblies & Raw Materials
      { sku: 'SUB-CELL-PACK', name: 'High-Density Cells Subassembly', type: 'subassembly', baseCost: 4500, leadTimeDays: 8 },
      { sku: 'SUB-CHIP-CONTROLLER', name: 'AI Server Controller Module', type: 'subassembly', baseCost: 12000, leadTimeDays: 10 },
      { sku: 'RM-LITHIUM-HYDROXIDE', name: 'Lithium Hydroxide (Grade A, Tons)', type: 'raw_material', baseCost: 22000, leadTimeDays: 15 },
      { sku: 'RM-COBALT-SULFATE', name: 'Refined Cobalt Sulfate (Tons)', type: 'raw_material', baseCost: 35000, leadTimeDays: 25 },
      { sku: 'RM-SILICON-WAFER', name: '8-inch Doped Silicon Wafers (Box)', type: 'raw_material', baseCost: 1500, leadTimeDays: 12 },
      { sku: 'RM-STEEL-FRAME', name: 'Industrial Alloy Chassis Case', type: 'raw_material', baseCost: 850, leadTimeDays: 5 }
    ];

    // 4. Bills of Materials (BOM) - Multi-level
    this.boms = [
      // SKU-AP-BATTERY uses 1 SUB-CELL-PACK, 1 RM-STEEL-FRAME
      { id: 'bom-001', parentSku: 'SKU-AP-BATTERY', componentSku: 'SUB-CELL-PACK', quantity: 1, unit: 'pcs' },
      { id: 'bom-002', parentSku: 'SKU-AP-BATTERY', componentSku: 'RM-STEEL-FRAME', quantity: 1, unit: 'pcs' },

      // SUB-CELL-PACK uses 2.5 Tons of RM-LITHIUM-HYDROXIDE and 0.5 Tons of RM-COBALT-SULFATE
      { id: 'bom-003', parentSku: 'SUB-CELL-PACK', componentSku: 'RM-LITHIUM-HYDROXIDE', quantity: 2.5, unit: 'tons' },
      { id: 'bom-004', parentSku: 'SUB-CELL-PACK', componentSku: 'RM-COBALT-SULFATE', quantity: 0.5, unit: 'tons' },

      // SKU-AP-SERVER uses 2 SUB-CHIP-CONTROLLER, 1 RM-STEEL-FRAME
      { id: 'bom-005', parentSku: 'SKU-AP-SERVER', componentSku: 'SUB-CHIP-CONTROLLER', quantity: 2, unit: 'pcs' },
      { id: 'bom-006', parentSku: 'SKU-AP-SERVER', componentSku: 'RM-STEEL-FRAME', quantity: 1, unit: 'pcs' },

      // SUB-CHIP-CONTROLLER uses 10 RM-SILICON-WAFER
      { id: 'bom-007', parentSku: 'SUB-CHIP-CONTROLLER', componentSku: 'RM-SILICON-WAFER', quantity: 10, unit: 'boxes' }
    ];

    // 5. Stock Positions (Initial Inventory)
    this.stockPositions = [
      // Plants
      { id: 'stk-001', nodeId: 'plant-austin', sku: 'SKU-AP-BATTERY', quantity: 180, reserved: 30 },
      { id: 'stk-002', nodeId: 'plant-austin', sku: 'SUB-CELL-PACK', quantity: 450, reserved: 100 },
      { id: 'stk-003', nodeId: 'plant-austin', sku: 'RM-STEEL-FRAME', quantity: 800, reserved: 150 },
      { id: 'stk-004', nodeId: 'plant-austin', sku: 'RM-LITHIUM-HYDROXIDE', quantity: 42.0, reserved: 12.0 },
      
      { id: 'stk-005', nodeId: 'plant-berlin', sku: 'SKU-AP-BATTERY', quantity: 95, reserved: 15 },
      { id: 'stk-006', nodeId: 'plant-berlin', sku: 'SUB-CELL-PACK', quantity: 120, reserved: 20 },
      { id: 'stk-007', nodeId: 'plant-berlin', sku: 'RM-STEEL-FRAME', quantity: 300, reserved: 50 },

      // DCs
      { id: 'stk-008', nodeId: 'dc-lax', sku: 'SKU-AP-BATTERY', quantity: 310, reserved: 120 },
      { id: 'stk-009', nodeId: 'dc-lax', sku: 'SKU-AP-SERVER', quantity: 45, reserved: 10 },
      { id: 'stk-010', nodeId: 'dc-rotterdam', sku: 'SKU-AP-BATTERY', quantity: 140, reserved: 40 },
      { id: 'stk-011', nodeId: 'dc-rotterdam', sku: 'SKU-AP-SERVER', quantity: 28, reserved: 12 },
      { id: 'stk-012', nodeId: 'dc-shanghai', sku: 'SKU-AP-BATTERY', quantity: 80, reserved: 20 }
    ];

    // 6. Work Centers & Labor
    this.workCenters = [
      { id: 'wc-battery-assy-austin', nodeId: 'plant-austin', name: 'Battery Assembly Line Alpha', capacityHrsPerWeek: 120, efficiency: 0.95 },
      { id: 'wc-server-mount-austin', nodeId: 'plant-austin', name: 'Server Integration Bay A', capacityHrsPerWeek: 168, efficiency: 0.98 },
      { id: 'wc-battery-assy-berlin', nodeId: 'plant-berlin', name: 'Battery Assembly Line Beta', capacityHrsPerWeek: 80, efficiency: 0.90 }
    ];

    this.laborPools = [
      { id: 'lab-austin-mech', nodeId: 'plant-austin', skill: 'Mechanical Technicians', headcount: 45, averageHourlyCost: 35 },
      { id: 'lab-austin-elec', nodeId: 'plant-austin', skill: 'Electrical Integration Engineers', headcount: 25, averageHourlyCost: 55 },
      { id: 'lab-berlin-all', nodeId: 'plant-berlin', skill: 'General Mechatronics Workers', headcount: 30, averageHourlyCost: 42 }
    ];

    // Setup changeover cost/time matrices (key is sku1->sku2)
    this.changeoverMatrices = {
      'plant-austin': {
        'SKU-AP-BATTERY->SKU-AP-SERVER': { hrs: 6, cost: 2500 },
        'SKU-AP-SERVER->SKU-AP-BATTERY': { hrs: 4, cost: 1500 }
      }
    };

    // 7. Initial Customer Orders (Firm demand)
    const baseDate = new Date('2026-06-19');
    this.customerOrders = [
      { id: 'co-101', customerId: 'cust-us-west', sku: 'SKU-AP-BATTERY', quantity: 120, unitPrice: 18500, orderDate: '2026-06-18', promiseDate: '2026-06-25', status: 'confirmed' },
      { id: 'co-102', customerId: 'cust-us-east', sku: 'SKU-AP-BATTERY', quantity: 150, unitPrice: 18500, orderDate: '2026-06-19', promiseDate: '2026-06-28', status: 'confirmed' },
      { id: 'co-103', customerId: 'cust-eu-central', sku: 'SKU-AP-BATTERY', quantity: 80, unitPrice: 19000, orderDate: '2026-06-17', promiseDate: '2026-06-26', status: 'confirmed' },
      { id: 'co-104', customerId: 'cust-us-west', sku: 'SKU-AP-SERVER', quantity: 15, unitPrice: 75000, orderDate: '2026-06-19', promiseDate: '2026-07-02', status: 'confirmed' },
      { id: 'co-105', customerId: 'cust-asia-east', sku: 'SKU-AP-SERVER', quantity: 22, unitPrice: 78000, orderDate: '2026-06-15', promiseDate: '2026-06-24', status: 'pending_allocation' }
    ];

    // 8. Initial Purchase Orders (Inbound inventory)
    this.purchaseOrders = [
      { id: 'po-501', supplierId: 'sup-lithium-chile', sku: 'RM-LITHIUM-HYDROXIDE', quantity: 25, unitPrice: 22000, orderDate: '2026-06-10', expectedDeliveryDate: '2026-06-25', status: 'shipped', trackingInfo: 'Vessel Maersk Santiago - Mid Pacific' },
      { id: 'po-502', supplierId: 'sup-cells-korea', sku: 'SUB-CELL-PACK', quantity: 300, unitPrice: 4500, orderDate: '2026-06-12', expectedDeliveryDate: '2026-06-24', status: 'shipped', trackingInfo: 'Asiana Flight OZ-232 - In Transit' },
      { id: 'po-503', supplierId: 'sup-chips-taiwan', sku: 'RM-SILICON-WAFER', quantity: 50, unitPrice: 1500, orderDate: '2026-06-18', expectedDeliveryDate: '2026-06-21', status: 'confirmed', trackingInfo: 'Pending carrier pick-up' }
    ];

    // 9. Initial Production Orders (Shop Floor)
    this.productionOrders = [
      { id: 'wo-301', plantId: 'plant-austin', sku: 'SKU-AP-BATTERY', quantity: 100, workCenterId: 'wc-battery-assy-austin', startDate: '2026-06-18', endDate: '2026-06-22', status: 'running' },
      { id: 'wo-302', plantId: 'plant-austin', sku: 'SKU-AP-SERVER', quantity: 25, workCenterId: 'wc-server-mount-austin', startDate: '2026-06-19', endDate: '2026-06-26', status: 'scheduled' }
    ];

    // 10. Forecasts (Daily, Weekly, Monthly rollups)
    for (let i = 0; i < 12; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + (i * 7));
      const dateStr = d.toISOString().split('T')[0];
      
      this.forecasts.push({
        id: `fc-b-${i}`,
        sku: 'SKU-AP-BATTERY',
        nodeId: 'dc-lax',
        bucket: 'weekly',
        startDate: dateStr,
        quantity: Math.round(250 + Math.random() * 80 + Math.sin(i / 2) * 50),
        confidence: 0.85 - (i * 0.02),
        baseline: Math.round(240 + Math.sin(i / 2) * 40)
      });

      this.forecasts.push({
        id: `fc-s-${i}`,
        sku: 'SKU-AP-SERVER',
        nodeId: 'dc-rotterdam',
        bucket: 'weekly',
        startDate: dateStr,
        quantity: Math.round(30 + Math.random() * 15),
        confidence: 0.79 - (i * 0.025),
        baseline: 30
      });
    }

    // 11. Initial Model states (For the Override-Learning loop)
    this.modelStates = {
      'demand.forecasting': { id: 'm-demand-v4.2', name: 'Temporal WaveNet Ensemble', type: 'ML', accuracy: 0.782, overrideRate: 0.18, status: 'live', lastRetrained: '2026-06-10' },
      'replenishment.policy': { id: 'm-replenish-v2.1', name: 'Multi-Echelon Stochastic Optimizer', type: 'Heuristic', accuracy: 0.942, overrideRate: 0.12, status: 'live', lastRetrained: '2026-06-12' },
      'mrp.lead_times': { id: 'm-leadtimes-v1.8', name: 'Bayesian Lead Time Regressor', type: 'ML-Bayesian', accuracy: 0.885, overrideRate: 0.08, status: 'live', lastRetrained: '2026-06-15' },
      'scheduling.optimizer': { id: 'm-sched-v3.0', name: 'CP-SAT Changeover Minimizer', type: 'OR-Solver', accuracy: 0.910, overrideRate: 0.05, status: 'live', lastRetrained: '2026-06-18' }
    };

    // 12. Planning cycle details
    this.planningCycles = [
      { id: 'cycle-2026-06', name: 'June 2026 S&OP Cycle', status: 'reconciliation_phase', deadline: '2026-06-25' }
    ];

    // --- SEED MCP & ZAPIER INTEGRATION DATA ---
    this.mcpConnections = [
      { id: 'mcp-001', name: 'SAP IDoc MCP Server', url: 'http://localhost:8081/mcp', status: 'connected', tools: ['sap.read_materials', 'sap.create_purchase_order', 'sap.verify_inventory'], pingMs: 12 },
      { id: 'mcp-002', name: 'Halo CRM MCP Gateway', url: 'https://mcp.halo.com/v1', status: 'connected', tools: ['halo.get_customer_tickets', 'halo.update_order_status'], pingMs: 45 },
      { id: 'mcp-003', name: 'Andean Lithium Collaborative Portal', url: 'https://mcp.andeanlithium.cl', status: 'disconnected', tools: ['andean.get_shipping_vessels', 'andean.post_joint_forecast'], pingMs: null }
    ];

    this.zapierWebhooks = [
      { id: 'zap-001', triggerEvent: 'purchase_order.approved', zapierUrl: 'https://hooks.zapier.com/hooks/catch/198273/b742x/', status: 'active', executionsCount: 24, lastTriggered: new Date().toISOString() },
      { id: 'zap-002', triggerEvent: 'anomaly.critical_alert', zapierUrl: 'https://hooks.zapier.com/hooks/catch/198273/c819y/', status: 'active', executionsCount: 3, lastTriggered: new Date().toISOString() },
      { id: 'zap-003', triggerEvent: 'demand.forecast_mismatch', zapierUrl: 'https://hooks.zapier.com/hooks/catch/198273/d901z/', status: 'paused', executionsCount: 0, lastTriggered: null }
    ];

    // --- SEED ERP INTEGRATION DATA ---
    // AI-Assisted Mapping Proposals
    this.integrationMappings = [
      { id: 'map-001', systemType: 'SAP', sourceTable: 'MATMAS05 (Material Master)', sourceField: 'MATNR', canonicalField: 'sku', confidence: 0.98, rationale: 'Standard SAP naming standard for Material Number matched SKU.', status: 'approved', sampleValue: 'SKU-AP-BATTERY' },
      { id: 'map-002', systemType: 'SAP', sourceTable: 'MATMAS05 (Material Master)', sourceField: 'MAKTX', canonicalField: 'name', confidence: 0.94, rationale: 'Material description description matched Name.', status: 'approved', sampleValue: 'Apex-V Lithium Pack 100kWh' },
      { id: 'map-003', systemType: 'SAP', sourceTable: 'EINA (Info Record)', sourceField: 'APLFZ', canonicalField: 'leadTimeDays', confidence: 0.88, rationale: 'Planned delivery time in days maps directly to Lead Time Days.', status: 'proposed', sampleValue: '14' },
      { id: 'map-004', systemType: 'Oracle', sourceTable: 'PO_HEADERS_ALL', sourceField: 'SEGMENT1', canonicalField: 'po_number', confidence: 0.92, rationale: 'Oracle SEGMENT1 represents the visible PO Number.', status: 'proposed', sampleValue: '4500010852' },
      { id: 'map-005', systemType: 'Xero', sourceTable: 'Invoices', sourceField: 'LineItems.UnitAmount', canonicalField: 'unit_price', confidence: 0.96, rationale: 'Invoice line item price maps to Unit Price.', status: 'approved', sampleValue: '18500' }
    ];

    // Bidirectional Field conflicts (ERP vs Meridian)
    this.integrationConflicts = [
      { id: 'cf-001', entityType: 'PurchaseOrder', entityId: 'po-501', field: 'quantity', meridianValue: 25, externalValue: 20, systemType: 'SAP ECC', status: 'pending', resolutionPolicy: 'human_resolve', resolvedValue: null, timestamp: new Date().toISOString() },
      { id: 'cf-002', entityType: 'InventoryPolicy', entityId: 'SKU-AP-BATTERY', field: 'safetyStock', meridianValue: 250, externalValue: 100, systemType: 'Oracle Fusion SCM', status: 'resolved', resolutionPolicy: 'source_wins', resolvedValue: 250, timestamp: new Date().toISOString(), resolvedBy: 'AI Optimizer (Policy Owned by Meridian)' },
      { id: 'cf-003', entityType: 'Forecast', entityId: 'fc-b-0', field: 'quantity', meridianValue: 280, externalValue: 300, systemType: 'SAP S/4HANA', status: 'pending', resolutionPolicy: 'human_resolve', resolvedValue: null, timestamp: new Date().toISOString() }
    ];

    // Data-Quality Gate Quarantine (Data-Health Gate)
    this.integrationQuarantine = [
      { id: 'qr-001', sourceSystem: 'SAP ECC', entityType: 'BOM', rawPayload: '{"parent": "SKU-AP-BATTERY", "component": "SUB-CHIP-NONEXISTENT", "qty": 1}', failureReason: 'Referential integrity check failed: component SKU "SUB-CHIP-NONEXISTENT" does not exist in master catalog.', qualityScore: 45, timestamp: new Date().toISOString(), remediationOptions: ['Create virtual stub item "SUB-CHIP-NONEXISTENT" in Catalog', 'Ignore record and skip import', 'Re-map to component "SUB-CHIP-CONTROLLER" (92% match)'], status: 'quarantined' },
      { id: 'qr-002', sourceSystem: 'QuickBooks Online', entityType: 'PurchaseOrder', rawPayload: '{"vendor": " Seoul Battery", "item": "SUB-CELL-PACK", "qty": -50}', failureReason: 'Constraint check failed: PO quantity cannot be negative.', qualityScore: 68, timestamp: new Date().toISOString(), remediationOptions: ['Correct quantity sign to positive (+50)', 'Ignore record'], status: 'quarantined' }
    ];

    // Multi-step Write Sagas / Outbox PO Lifecycle Trace Logs
    this.integrationSagas = [
      {
        id: 'sg-001',
        meridianPoId: 'po-plan-982',
        idempotencyKey: 'idemp-po-plan-982',
        externalPoNum: '4500010901',
        status: 'completed',
        steps: [
          { stepName: 'PROPOSED', status: 'completed', timestamp: '2026-06-19T01:00:00.000Z', payload: 'Procurement agent issued PO recommendations' },
          { stepName: 'APPROVED', status: 'completed', timestamp: '2026-06-19T01:05:00.000Z', payload: 'Approved by human reviewer: nick@superai.com' },
          { stepName: 'SENT_TO_OUTBOX', status: 'completed', timestamp: '2026-06-19T01:05:02.000Z', payload: 'Queued to SAP Outbox buffer' },
          { stepName: 'POSTED_TO_ERP', status: 'completed', timestamp: '2026-06-19T01:05:05.000Z', payload: 'BAPI_PO_CREATE1 response: Success. Assigned SAP number 4500010901' },
          { stepName: 'VERIFIED_BY_IDEMPOTENCY', status: 'completed', timestamp: '2026-06-19T01:05:10.000Z', payload: 'Bitemporal state reconciled with zero-drift. Sage closed.' }
        ]
      },
      {
        id: 'sg-002',
        meridianPoId: 'po-plan-124',
        idempotencyKey: 'idemp-po-plan-124',
        externalPoNum: null,
        status: 'running',
        steps: [
          { stepName: 'PROPOSED', status: 'completed', timestamp: '2026-06-19T04:40:00.000Z', payload: 'Procurement agent issued PO recommendations' },
          { stepName: 'APPROVED', status: 'completed', timestamp: '2026-06-19T04:45:00.000Z', payload: 'Approved by human reviewer: nick@superai.com' },
          { stepName: 'SENT_TO_OUTBOX', status: 'completed', timestamp: '2026-06-19T04:45:01.000Z', payload: 'Queued to Oracle Outbox buffer' },
          { stepName: 'POSTED_TO_ERP', status: 'running', timestamp: '2026-06-19T04:45:02.000Z', payload: 'Posting transactional REST payload to Oracle Fusion REST gateway. Waiting for acknowledgement...' }
        ]
      }
    ];

    // Seed agent logs
    this.logAgentAction('S&OP Orchestrator Agent', 'Initialized June 2026 S&OP Cycle reconciliation pipeline', 'info');
    this.logAgentAction('Demand Sensing Agent', 'Ingested weather signals (high wind risks at Valparaiso port, Chile). Checking potential Lithium shipping delays.', 'warning');
    this.logAgentAction('Replenishment Agent', 'Generated replenishment recommendations for SKU-AP-BATTERY at DC-Rotterdam. Action proposed: 150 units.', 'info');
  }

  logAgentAction(agent, message, level = 'info') {
    this.agentLogs.push({
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      agent,
      message,
      level
    });
    if (this.agentLogs.length > 300) this.agentLogs.shift();
  }

  logCommunication(channel, recipient, message, direction = 'outbound', status = 'delivered') {
    const log = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      channel, // email | sms | whatsapp | voice | telegram | fax
      recipient,
      message,
      direction,
      status
    };
    this.commsLogs.push(log);
    if (this.commsLogs.length > 150) this.commsLogs.shift();
    return log;
  }

  createScenario(name, description, changes = {}) {
    const id = `scenario-${uuidv4().substring(0,8)}`;
    const scenario = {
      id,
      name,
      description,
      status: 'draft',
      createdAt: new Date().toISOString(),
      nodes: JSON.parse(JSON.stringify(this.nodes)),
      edges: JSON.parse(JSON.stringify(this.edges)),
      forecasts: JSON.parse(JSON.stringify(this.forecasts)),
      stockPositions: JSON.parse(JSON.stringify(this.stockPositions)),
      purchaseOrders: JSON.parse(JSON.stringify(this.purchaseOrders)),
      customerOrders: JSON.parse(JSON.stringify(this.customerOrders)),
      changes
    };
    this.scenarios.push(scenario);
    return scenario;
  }
}

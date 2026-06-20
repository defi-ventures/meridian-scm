import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_DIR = path.join(__dirname, 'db_store');

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

export class TransactionalDatabase {
  constructor() {
    this.tables = [
      'nodes', 'edges', 'items', 'boms', 'stockPositions', 
      'customerOrders', 'purchaseOrders', 'productionOrders', 
      'forecasts', 'capacityProfiles', 'workCenters', 'laborPools', 
      'scenarios', 'overrideEvents', 'agentLogs', 'commsLogs',
      'integrationMappings', 'integrationConflicts', 'integrationQuarantine', 
      'integrationSagas', 'mcpConnections', 'zapierWebhooks', 'actualExecutions',
      'exceptions'
    ];
    this.cache = {};
    this.postTransactionHooks = [];
    this.indexes = {
      nodesById: {},
      itemsBySku: {},
      stockBySkuNode: {},
      edgesBySource: {},
      bomsByParent: {}
    };
    this.loadAll();
    if (this.cache.nodes.length === 0) {
      this.seedEnterpriseData();
    } else {
      this.rebuildIndexes();
    }
  }

  getFilePath(table) {
    return path.join(DB_DIR, `${table}.json`);
  }

  loadAll() {
    this.tables.forEach(table => {
      const filePath = this.getFilePath(table);
      if (fs.existsSync(filePath)) {
        try {
          this.cache[table] = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        } catch (e) {
          console.error(`Failed to load table ${table}:`, e);
          this.cache[table] = [];
        }
      } else {
        this.cache[table] = [];
      }
    });
  }

  save(table) {
    const filePath = this.getFilePath(table);
    fs.writeFileSync(filePath, JSON.stringify(this.cache[table], null, 2), 'utf8');
  }

  saveAll() {
    this.tables.forEach(table => this.save(table));
  }

  rebuildIndexes() {
    console.log('[DB] Rebuilding in-memory search indexes...');
    const start = Date.now();
    
    this.indexes.nodesById = {};
    this.cache.nodes.forEach(n => { this.indexes.nodesById[n.id] = n; });

    this.indexes.itemsBySku = {};
    this.cache.items.forEach(i => { this.indexes.itemsBySku[i.sku] = i; });

    this.indexes.stockBySkuNode = {};
    this.cache.stockPositions.forEach(stk => {
      this.indexes.stockBySkuNode[`${stk.sku}@${stk.nodeId}`] = stk;
    });

    this.indexes.edgesBySource = {};
    this.cache.edges.forEach(edge => {
      if (!this.indexes.edgesBySource[edge.source]) {
        this.indexes.edgesBySource[edge.source] = [];
      }
      this.indexes.edgesBySource[edge.source].push(edge);
    });

    this.indexes.bomsByParent = {};
    this.cache.boms.forEach(bom => {
      if (!this.indexes.bomsByParent[bom.parentSku]) {
        this.indexes.bomsByParent[bom.parentSku] = [];
      }
      this.indexes.bomsByParent[bom.parentSku].push(bom);
    });

    console.log(`[DB] Rebuilt indexes in ${Date.now() - start}ms`);
  }

  seedEnterpriseData() {
    console.log('[DB] Seeding enterprise-grade datasets (1,000+ nodes, 10,000+ SKUs)...');
    const start = Date.now();

    // 1. Base Core Nodes (Seeded from original SCMState)
    const baseNodes = [
      { id: 'plant-austin', name: 'Austin Gigafactory', type: 'plant', location: 'Austin, TX, USA', lat: 30.2672, lng: -97.7431 },
      { id: 'plant-berlin', name: 'Berlin Gigafactory', type: 'plant', location: 'Berlin, Germany', lat: 52.5200, lng: 13.4050 },
      { id: 'dc-shanghai', name: 'Shanghai Hub', type: 'dc', location: 'Shanghai, China', lat: 31.2304, lng: 121.4737 },
      { id: 'dc-rotterdam', name: 'Rotterdam Logistics DC', type: 'dc', location: 'Rotterdam, Netherlands', lat: 51.9244, lng: 4.4777 },
      { id: 'dc-lax', name: 'LAX Port DC', type: 'dc', location: 'Los Angeles, CA, USA', lat: 34.0522, lng: -118.2437 },
      { id: 'sup-lithium-chile', name: 'Andean Lithium Corp', type: 'supplier', tier: 1, location: 'Antofagasta, Chile', lat: -23.6500, lng: -70.4000, reliability: 0.95 },
      { id: 'sup-chips-taiwan', name: 'TSMC Microelectronics', type: 'supplier', tier: 1, location: 'Hsinchu, Taiwan', lat: 24.7813, lng: 120.9840, reliability: 0.98 },
      { id: 'sup-cells-korea', name: 'Seoul Battery Energy', type: 'supplier', tier: 1, location: 'Seoul, South Korea', lat: 37.5665, lng: 126.9780, reliability: 0.92 },
      { id: 'sup-steel-ohio', name: 'Midwest Steel Casting', type: 'supplier', tier: 1, location: 'Cleveland, OH, USA', lat: 41.4993, lng: -81.6944, reliability: 0.88 },
      { id: 'sup-cobalt-congo', name: 'Katanga Cobalt Mines', type: 'supplier', tier: 2, location: 'Katanga, DRC', lat: -10.6500, lng: 26.2500, reliability: 0.74 },
      { id: 'sup-silicon-vietnam', name: 'Hanoi Poly-Silicon', type: 'supplier', tier: 2, location: 'Hanoi, Vietnam', lat: 21.0285, lng: 105.8542, reliability: 0.85 },
      { id: 'cust-us-west', name: 'North America West Demand Node', type: 'customer', location: 'San Francisco, CA, USA', lat: 37.7749, lng: -122.4194 },
      { id: 'cust-us-east', name: 'North America East Demand Node', type: 'customer', location: 'New York, NY, USA', lat: 40.7128, lng: -74.0060 },
      { id: 'cust-eu-central', name: 'Europe Central Demand Node', type: 'customer', location: 'Frankfurt, Germany', lat: 50.1109, lng: 8.6821 },
      { id: 'cust-asia-east', name: 'Asia East Demand Node', type: 'customer', location: 'Tokyo, Japan', lat: 35.6762, lng: 139.6503 }
    ];

    this.cache.nodes = [...baseNodes];

    // Generate 1,000 extra nodes dynamically to represent realistic multi-enterprise tiers
    const nodeTypes = ['plant', 'dc', 'supplier', 'customer'];
    const countries = [
      { name: 'USA', lat: 37.0902, lng: -95.7129 },
      { name: 'Germany', lat: 51.1657, lng: 10.4515 },
      { name: 'China', lat: 35.8617, lng: 104.1954 },
      { name: 'Chile', lat: -35.6751, lng: -71.5430 },
      { name: 'Japan', lat: 36.2048, lng: 138.2529 },
      { name: 'South Korea', lat: 35.9078, lng: 127.7669 },
      { name: 'DRC', lat: -4.0383, lng: 21.7587 },
      { name: 'Vietnam', lat: 14.0583, lng: 108.2772 }
    ];

    for (let i = 1; i <= 1000; i++) {
      const type = nodeTypes[i % nodeTypes.length];
      const country = countries[i % countries.length];
      const id = `node-dyn-${i}`;
      this.cache.nodes.push({
        id,
        name: `Enterprise ${type.toUpperCase()} Node ${i}`,
        type,
        location: `Region ${i}, ${country.name}`,
        lat: country.lat + (Math.random() - 0.5) * 5,
        lng: country.lng + (Math.random() - 0.5) * 5,
        tier: type === 'supplier' ? (i % 2 === 0 ? 1 : 2) : undefined,
        reliability: type === 'supplier' ? parseFloat((0.80 + Math.random() * 0.19).toFixed(2)) : undefined
      });
    }

    // 2. Generating 10,000+ Items (SKUs)
    const baseItems = [
      { sku: 'SKU-AP-BATTERY', name: 'Apex-V Lithium Pack 100kWh', type: 'finished_good', baseCost: 12000, salePrice: 18500, leadTimeDays: 14, safetyStock: 250, reorderPoint: 400 },
      { sku: 'SKU-AP-SERVER', name: 'Apex-X Enterprise AI Rack', type: 'finished_good', baseCost: 45000, salePrice: 75000, leadTimeDays: 21, safetyStock: 80, reorderPoint: 120 },
      { sku: 'SUB-CELL-PACK', name: 'High-Density Cells Subassembly', type: 'subassembly', baseCost: 4500, leadTimeDays: 8 },
      { sku: 'SUB-CHIP-CONTROLLER', name: 'AI Server Controller Module', type: 'subassembly', baseCost: 12000, leadTimeDays: 10 },
      { sku: 'RM-LITHIUM-HYDROXIDE', name: 'Lithium Hydroxide (Grade A, Tons)', type: 'raw_material', baseCost: 22000, leadTimeDays: 15 },
      { sku: 'RM-COBALT-SULFATE', name: 'Refined Cobalt Sulfate (Tons)', type: 'raw_material', baseCost: 35000, leadTimeDays: 25 },
      { sku: 'RM-SILICON-WAFER', name: '8-inch Doped Silicon Wafers (Box)', type: 'raw_material', baseCost: 1500, leadTimeDays: 12 },
      { sku: 'RM-STEEL-FRAME', name: 'Industrial Alloy Chassis Case', type: 'raw_material', baseCost: 850, leadTimeDays: 5 }
    ];

    this.cache.items = [...baseItems];

    for (let i = 1; i <= 10000; i++) {
      const type = i % 10 < 3 ? 'finished_good' : (i % 10 < 6 ? 'subassembly' : 'raw_material');
      const baseCost = type === 'finished_good' ? 5000 + (i % 20) * 1000 : (type === 'subassembly' ? 1000 + (i % 20) * 200 : 50 + (i % 20) * 10);
      const sku = `SKU-DYN-${i.toString().padStart(5, '0')}`;
      this.cache.items.push({
        sku,
        name: `Dynamic SKU Item ${i} (${type.replace('_', ' ')})`,
        type,
        baseCost,
        salePrice: type === 'finished_good' ? baseCost * 1.5 : undefined,
        leadTimeDays: 3 + (i % 25),
        safetyStock: 10 + (i % 150),
        reorderPoint: 20 + (i % 300)
      });
    }

    // 3. Edges (Transport Lanes)
    const baseEdges = [
      { id: 'lane-cobalt-to-cells', source: 'sup-cobalt-congo', target: 'sup-cells-korea', type: 'sourcing', costPerUnit: 15, transitTimeDays: 28, mode: 'ocean' },
      { id: 'lane-silicon-to-chips', source: 'sup-silicon-vietnam', target: 'sup-chips-taiwan', type: 'sourcing', costPerUnit: 8, transitTimeDays: 5, mode: 'feed' },
      { id: 'lane-lithium-to-austin', source: 'sup-lithium-chile', target: 'plant-austin', type: 'sourcing', costPerUnit: 45, transitTimeDays: 14, mode: 'ocean' },
      { id: 'lane-lithium-to-berlin', source: 'sup-lithium-chile', target: 'plant-berlin', type: 'sourcing', costPerUnit: 50, transitTimeDays: 18, mode: 'ocean' },
      { id: 'lane-cells-to-austin', source: 'sup-cells-korea', target: 'plant-austin', type: 'sourcing', costPerUnit: 120, transitTimeDays: 12, mode: 'ocean' },
      { id: 'lane-cells-to-berlin', source: 'sup-cells-korea', target: 'plant-berlin', type: 'sourcing', costPerUnit: 110, transitTimeDays: 16, mode: 'ocean' },
      { id: 'lane-chips-to-austin', source: 'sup-chips-taiwan', target: 'plant-austin', type: 'sourcing', costPerUnit: 35, transitTimeDays: 3, mode: 'air' },
      { id: 'lane-chips-to-berlin', source: 'sup-chips-taiwan', target: 'plant-berlin', type: 'sourcing', costPerUnit: 38, transitTimeDays: 4, mode: 'air' },
      { id: 'lane-steel-to-austin', source: 'sup-steel-ohio', target: 'plant-austin', type: 'sourcing', costPerUnit: 22, transitTimeDays: 4, mode: 'rail' },
      { id: 'lane-steel-to-berlin', source: 'sup-steel-ohio', target: 'plant-berlin', type: 'sourcing', costPerUnit: 85, transitTimeDays: 15, mode: 'ocean' },
      { id: 'lane-austin-to-lax', source: 'plant-austin', target: 'dc-lax', type: 'distribution', costPerUnit: 12, transitTimeDays: 2, mode: 'road' },
      { id: 'lane-berlin-to-rotterdam', source: 'plant-berlin', target: 'dc-rotterdam', type: 'distribution', costPerUnit: 8, transitTimeDays: 1, mode: 'road' },
      { id: 'lane-austin-to-shanghai', source: 'plant-austin', target: 'dc-shanghai', type: 'distribution', costPerUnit: 95, transitTimeDays: 14, mode: 'ocean' },
      { id: 'lane-lax-to-us-west', source: 'dc-lax', target: 'cust-us-west', type: 'last_mile', costPerUnit: 5, transitTimeDays: 1, mode: 'road' },
      { id: 'lane-lax-to-us-east', source: 'dc-lax', target: 'cust-us-east', type: 'last_mile', costPerUnit: 15, transitTimeDays: 4, mode: 'rail' },
      { id: 'lane-rotterdam-to-eu-central', source: 'dc-rotterdam', target: 'cust-eu-central', type: 'last_mile', costPerUnit: 6, transitTimeDays: 2, mode: 'road' },
      { id: 'lane-shanghai-to-asia-east', source: 'dc-shanghai', target: 'cust-asia-east', type: 'last_mile', costPerUnit: 25, transitTimeDays: 3, mode: 'feed' }
    ];

    this.cache.edges = [...baseEdges];

    // Connect 500 of the dynamic nodes with lanes
    const transportModes = ['ocean', 'air', 'road', 'rail', 'feed'];
    for (let i = 1; i <= 500; i++) {
      const source = this.cache.nodes[15 + (i % 400)].id;
      const target = this.cache.nodes[15 + ((i + 13) % 400)].id;
      if (source !== target) {
        this.cache.edges.push({
          id: `lane-dyn-${i}`,
          source,
          target,
          type: i % 2 === 0 ? 'sourcing' : 'distribution',
          costPerUnit: 5 + (i % 50),
          transitTimeDays: 1 + (i % 15),
          mode: transportModes[i % transportModes.length]
        });
      }
    }

    // 4. BOMs (Bill of Materials)
    this.cache.boms = [
      { id: 'bom-001', parentSku: 'SKU-AP-BATTERY', componentSku: 'SUB-CELL-PACK', quantity: 1, unit: 'pcs' },
      { id: 'bom-002', parentSku: 'SKU-AP-BATTERY', componentSku: 'RM-STEEL-FRAME', quantity: 1, unit: 'pcs' },
      { id: 'bom-003', parentSku: 'SUB-CELL-PACK', componentSku: 'RM-LITHIUM-HYDROXIDE', quantity: 2.5, unit: 'tons' },
      { id: 'bom-004', parentSku: 'SUB-CELL-PACK', componentSku: 'RM-COBALT-SULFATE', quantity: 0.5, unit: 'tons' },
      { id: 'bom-005', parentSku: 'SKU-AP-SERVER', componentSku: 'SUB-CHIP-CONTROLLER', quantity: 2, unit: 'pcs' },
      { id: 'bom-006', parentSku: 'SKU-AP-SERVER', componentSku: 'RM-STEEL-FRAME', quantity: 1, unit: 'pcs' },
      { id: 'bom-007', parentSku: 'SUB-CHIP-CONTROLLER', componentSku: 'RM-SILICON-WAFER', quantity: 10, unit: 'boxes' }
    ];

    // Wire up BOMs for first 2000 SKUs so we can run complete MRP explosion audits
    for (let i = 1; i <= 2000; i++) {
      const parentSku = `SKU-DYN-${i.toString().padStart(5, '0')}`;
      const child1 = `SKU-DYN-${(2001 + i).toString().padStart(5, '0')}`;
      const child2 = `SKU-DYN-${(4001 + i).toString().padStart(5, '0')}`;
      this.cache.boms.push({ id: `bom-dyn-a-${i}`, parentSku, componentSku: child1, quantity: 2, unit: 'pcs' });
      this.cache.boms.push({ id: `bom-dyn-b-${i}`, parentSku, componentSku: child2, quantity: 1, unit: 'pcs' });
    }

    // 5. Stock Positions
    this.cache.stockPositions = [
      { id: 'stk-001', nodeId: 'plant-austin', sku: 'SKU-AP-BATTERY', quantity: 180, reserved: 30 },
      { id: 'stk-002', nodeId: 'plant-austin', sku: 'SUB-CELL-PACK', quantity: 450, reserved: 100 },
      { id: 'stk-003', nodeId: 'plant-austin', sku: 'RM-STEEL-FRAME', quantity: 800, reserved: 150 },
      { id: 'stk-004', nodeId: 'plant-austin', sku: 'RM-LITHIUM-HYDROXIDE', quantity: 42.0, reserved: 12.0 },
      { id: 'stk-005', nodeId: 'plant-berlin', sku: 'SKU-AP-BATTERY', quantity: 95, reserved: 15 },
      { id: 'stk-006', nodeId: 'plant-berlin', sku: 'SUB-CELL-PACK', quantity: 120, reserved: 20 },
      { id: 'stk-007', nodeId: 'plant-berlin', sku: 'RM-STEEL-FRAME', quantity: 300, reserved: 50 },
      { id: 'stk-008', nodeId: 'dc-lax', sku: 'SKU-AP-BATTERY', quantity: 310, reserved: 120 },
      { id: 'stk-009', nodeId: 'dc-lax', sku: 'SKU-AP-SERVER', quantity: 45, reserved: 10 },
      { id: 'stk-010', nodeId: 'dc-rotterdam', sku: 'SKU-AP-BATTERY', quantity: 140, reserved: 40 },
      { id: 'stk-011', nodeId: 'dc-rotterdam', sku: 'SKU-AP-SERVER', quantity: 28, reserved: 12 },
      { id: 'stk-012', nodeId: 'dc-shanghai', sku: 'SKU-AP-BATTERY', quantity: 80, reserved: 20 }
    ];

    // Generate stock entries for dynamic items
    const mainNodes = ['plant-austin', 'plant-berlin', 'dc-lax', 'dc-rotterdam', 'dc-shanghai'];
    for (let i = 1; i <= 3000; i++) {
      const sku = `SKU-DYN-${i.toString().padStart(5, '0')}`;
      const node = mainNodes[i % mainNodes.length];
      this.cache.stockPositions.push({
        id: `stk-dyn-${i}`,
        nodeId: node,
        sku,
        quantity: Math.floor(100 + Math.random() * 500),
        reserved: Math.floor(Math.random() * 50)
      });
    }

    // 6. Sourcing & Demand (Forecasts, Orders)
    const baseDate = new Date('2026-06-19');
    this.cache.customerOrders = [
      { id: 'co-101', customerId: 'cust-us-west', sku: 'SKU-AP-BATTERY', quantity: 120, unitPrice: 18500, orderDate: '2026-06-18', promiseDate: '2026-06-25', status: 'confirmed' },
      { id: 'co-102', customerId: 'cust-us-east', sku: 'SKU-AP-BATTERY', quantity: 150, unitPrice: 18500, orderDate: '2026-06-19', promiseDate: '2026-06-28', status: 'confirmed' },
      { id: 'co-103', customerId: 'cust-eu-central', sku: 'SKU-AP-BATTERY', quantity: 80, unitPrice: 19000, orderDate: '2026-06-17', promiseDate: '2026-06-26', status: 'confirmed' },
      { id: 'co-104', customerId: 'cust-us-west', sku: 'SKU-AP-SERVER', quantity: 15, unitPrice: 75000, orderDate: '2026-06-19', promiseDate: '2026-07-02', status: 'confirmed' },
      { id: 'co-105', customerId: 'cust-asia-east', sku: 'SKU-AP-SERVER', quantity: 22, unitPrice: 78000, orderDate: '2026-06-15', promiseDate: '2026-06-24', status: 'pending_allocation' }
    ];

    this.cache.purchaseOrders = [
      { id: 'po-501', supplierId: 'sup-lithium-chile', sku: 'RM-LITHIUM-HYDROXIDE', quantity: 25, unitPrice: 22000, orderDate: '2026-06-10', expectedDeliveryDate: '2026-06-25', status: 'shipped', trackingInfo: 'Vessel Maersk Santiago - Mid Pacific' },
      { id: 'po-502', supplierId: 'sup-cells-korea', sku: 'SUB-CELL-PACK', quantity: 300, unitPrice: 4500, orderDate: '2026-06-12', expectedDeliveryDate: '2026-06-24', status: 'shipped', trackingInfo: 'Asiana Flight OZ-232 - In Transit' },
      { id: 'po-503', supplierId: 'sup-chips-taiwan', sku: 'RM-SILICON-WAFER', quantity: 50, unitPrice: 1500, orderDate: '2026-06-18', expectedDeliveryDate: '2026-06-21', status: 'confirmed', trackingInfo: 'Pending carrier pick-up' }
    ];

    this.cache.productionOrders = [
      { id: 'wo-301', plantId: 'plant-austin', sku: 'SKU-AP-BATTERY', quantity: 100, workCenterId: 'wc-battery-assy-austin', startDate: '2026-06-18', endDate: '2026-06-22', status: 'running' },
      { id: 'wo-302', plantId: 'plant-austin', sku: 'SKU-AP-SERVER', quantity: 25, workCenterId: 'wc-server-mount-austin', startDate: '2026-06-19', endDate: '2026-06-26', status: 'scheduled' }
    ];

    // Weekly Forecasts
    for (let i = 0; i < 12; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + (i * 7));
      const dateStr = d.toISOString().split('T')[0];
      
      this.cache.forecasts.push({
        id: `fc-b-${i}`,
        sku: 'SKU-AP-BATTERY',
        nodeId: 'dc-lax',
        bucket: 'weekly',
        startDate: dateStr,
        quantity: Math.round(250 + Math.sin(i / 2) * 50),
        confidence: 0.85 - (i * 0.02),
        baseline: Math.round(240 + Math.sin(i / 2) * 40)
      });
    }

    // Seed MCP, Webhooks, Integrations (same as state.js)
    this.cache.mcpConnections = [
      { id: 'mcp-001', name: 'SAP IDoc MCP Server', url: 'http://localhost:8081/mcp', status: 'connected', tools: ['sap.read_materials', 'sap.create_purchase_order', 'sap.verify_inventory'], pingMs: 12 },
      { id: 'mcp-002', name: 'Halo CRM MCP Gateway', url: 'https://mcp.halo.com/v1', status: 'connected', tools: ['halo.get_customer_tickets', 'halo.update_order_status'], pingMs: 45 },
      { id: 'mcp-003', name: 'Andean Lithium Collaborative Portal', url: 'https://mcp.andeanlithium.cl', status: 'disconnected', tools: ['andean.get_shipping_vessels', 'andean.post_joint_forecast'], pingMs: null }
    ];

    this.cache.zapierWebhooks = [
      { id: 'zap-001', triggerEvent: 'purchase_order.approved', zapierUrl: 'https://hooks.zapier.com/hooks/catch/198273/b742x/', status: 'active', executionsCount: 24, lastTriggered: new Date().toISOString() },
      { id: 'zap-002', triggerEvent: 'anomaly.critical_alert', zapierUrl: 'https://hooks.zapier.com/hooks/catch/198273/c819y/', status: 'active', executionsCount: 3, lastTriggered: new Date().toISOString() }
    ];

    this.cache.integrationMappings = [
      { id: 'map-001', systemType: 'SAP', sourceTable: 'MATMAS05 (Material Master)', sourceField: 'MATNR', canonicalField: 'sku', confidence: 0.98, rationale: 'Standard SAP naming standard for Material Number matched SKU.', status: 'approved', sampleValue: 'SKU-AP-BATTERY' },
      { id: 'map-002', systemType: 'SAP', sourceTable: 'MATMAS05 (Material Master)', sourceField: 'MAKTX', canonicalField: 'name', confidence: 0.94, rationale: 'Material description description matched Name.', status: 'approved', sampleValue: 'Apex-V Lithium Pack 100kWh' }
    ];

    this.cache.integrationConflicts = [
      { id: 'cf-001', entityType: 'PurchaseOrder', entityId: 'po-501', field: 'quantity', meridianValue: 25, externalValue: 20, systemType: 'SAP ECC', status: 'pending', resolutionPolicy: 'human_resolve', resolvedValue: null, timestamp: new Date().toISOString() }
    ];

    this.cache.integrationQuarantine = [
      { id: 'qr-001', sourceSystem: 'SAP ECC', entityType: 'BOM', rawPayload: '{"parent": "SKU-AP-BATTERY", "component": "SUB-CHIP-NONEXISTENT", "qty": 1}', failureReason: 'Referential integrity check failed: component SKU "SUB-CHIP-NONEXISTENT" does not exist in master catalog.', qualityScore: 45, timestamp: new Date().toISOString(), remediationOptions: ['Create virtual stub item "SUB-CHIP-NONEXISTENT" in Catalog', 'Ignore record and skip import'], status: 'quarantined' }
    ];

    this.cache.integrationSagas = [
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
          { stepName: 'POSTED_TO_ERP', status: 'completed', timestamp: '2026-06-19T01:05:05.000Z', payload: 'BAPI_PO_CREATE1 response: Success. Assigned SAP number 4500010901' }
        ]
      }
    ];

    this.cache.workCenters = [
      { id: 'wc-battery-assy-austin', nodeId: 'plant-austin', name: 'Battery Assembly Line Alpha', capacityHrsPerWeek: 120, efficiency: 0.95 },
      { id: 'wc-server-mount-austin', nodeId: 'plant-austin', name: 'Server Integration Bay A', capacityHrsPerWeek: 168, efficiency: 0.98 },
      { id: 'wc-battery-assy-berlin', nodeId: 'plant-berlin', name: 'Battery Assembly Line Beta', capacityHrsPerWeek: 80, efficiency: 0.90 }
    ];

    this.cache.laborPools = [
      { id: 'lab-austin-mech', nodeId: 'plant-austin', skill: 'Mechanical Technicians', headcount: 45, averageHourlyCost: 35 },
      { id: 'lab-austin-elec', nodeId: 'plant-austin', skill: 'Electrical Integration Engineers', headcount: 25, averageHourlyCost: 55 }
    ];

    // Seed actual historical execution logs for post-game loop
    this.cache.actualExecutions = [
      { id: 'ex-001', entityType: 'PurchaseOrder', refId: 'po-501', supplierId: 'sup-lithium-chile', sku: 'RM-LITHIUM-HYDROXIDE', statedLeadTimeDays: 15, actualLeadTimeDays: 19, deviationDays: 4, timestamp: new Date().toISOString() },
      { id: 'ex-002', entityType: 'PurchaseOrder', refId: 'po-502', supplierId: 'sup-cells-korea', sku: 'SUB-CELL-PACK', statedLeadTimeDays: 8, actualLeadTimeDays: 11, deviationDays: 3, timestamp: new Date().toISOString() }
    ];

    // Seed empty exceptions table for initial load
    this.cache.exceptions = [];

    this.saveAll();
    this.rebuildIndexes();

    console.log(`[DB] Completed seed and index builds in ${Date.now() - start}ms`);
  }

  // Transaction helper
  runTransaction(actionName, callback) {
    const start = Date.now();
    try {
      const res = callback();
      this.tables.forEach(table => this.save(table));
      console.log(`[TXN] Commit: '${actionName}' succeeded in ${Date.now() - start}ms`);
      
      // Execute post-transaction hooks for instant propagation (Kinaxis concurrent planning style)
      this.postTransactionHooks.forEach(hook => {
        try {
          hook(this.cache);
        } catch (hookErr) {
          console.error('[DB] Hook failure:', hookErr);
        }
      });
      
      return res;
    } catch (err) {
      console.error(`[TXN] Rollback: '${actionName}' failed!`, err);
      this.loadAll(); // Revert back cache
      throw err;
    }
  }
}

export const dbInstance = new TransactionalDatabase();

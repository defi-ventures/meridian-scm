import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dbInstance } from './db.js';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const INGEST_DIR = path.join(__dirname, 'ingestion_gate');

if (!fs.existsSync(INGEST_DIR)) {
  fs.mkdirSync(INGEST_DIR, { recursive: true });
}

export class IngestionGateway {
  constructor(scmState) {
    this.scmState = scmState;
    this.startPolling();
  }

  startPolling() {
    console.log(`[INGEST] Initializing dynamic file-polling watcher in: ${INGEST_DIR}`);
    
    // Check directory every 5 seconds for CSV / JSON drops
    setInterval(() => {
      this.pollDirectory();
    }, 5000);
  }

  pollDirectory() {
    try {
      const files = fs.readdirSync(INGEST_DIR);
      files.forEach(file => {
        if (file.endsWith('.json') || file.endsWith('.csv')) {
          const filePath = path.join(INGEST_DIR, file);
          console.log(`[INGEST] Sensed incoming file payload: ${file}`);
          this.processFile(filePath, file);
        }
      });
    } catch (e) {
      console.error('[INGEST] Polling error:', e);
    }
  }

  processFile(filePath, fileName) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      let data = [];

      if (fileName.endsWith('.json')) {
        data = JSON.parse(content);
      } else if (fileName.endsWith('.csv')) {
        data = this.parseCSV(content);
      }

      console.log(`[INGEST] Processing ${data.length} records from ${fileName}`);
      
      dbInstance.runTransaction(`Ingest File ${fileName}`, () => {
        data.forEach(record => {
          this.validateAndIngest(record, fileName);
        });
      });

      // Delete processed file
      fs.unlinkSync(filePath);
      console.log(`[INGEST] Successfully consumed and cleared ${fileName}`);
    } catch (err) {
      console.error(`[INGEST] Failed to process ${fileName}:`, err);
      // Move failed files to quarantine or rename
      const errPath = filePath + '.failed';
      if (fs.existsSync(filePath)) {
        fs.renameSync(filePath, errPath);
      }
    }
  }

  parseCSV(content) {
    const lines = content.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) return [];
    
    const headers = lines[0].split(',').map(h => h.trim());
    return lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim());
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = values[idx];
      });
      return obj;
    });
  }

  validateAndIngest(record, sourceFile) {
    // Determine the target entity class
    const entityType = record.entityType || record.type;
    
    if (!entityType) {
      this.quarantineRecord(record, sourceFile, 'Missing operational entityType or type field.');
      return;
    }

    // Direct Schema Mapping & Quality Gate check
    if (entityType.toUpperCase() === 'STOCK' || entityType.toUpperCase() === 'INVENTORY') {
      const sku = record.sku;
      const nodeId = record.nodeId || record.location;
      const quantity = parseFloat(record.quantity || record.qty);

      if (!sku || !nodeId || isNaN(quantity)) {
        this.quarantineRecord(record, sourceFile, 'Inventory payload must include valid sku, nodeId/location, and numerical quantity.');
        return;
      }

      if (quantity < 0) {
        this.quarantineRecord(record, sourceFile, 'Constraint violation: Inventory quantities cannot be negative.');
        return;
      }

      // Verify Referential Integrity
      const skuExists = dbInstance.cache.items.some(i => i.sku === sku);
      const nodeExists = dbInstance.cache.nodes.some(n => n.id === nodeId);

      if (!skuExists) {
        this.quarantineRecord(record, sourceFile, `Referential Integrity: Item SKU "${sku}" is missing in Master Catalog.`);
        return;
      }
      if (!nodeExists) {
        this.quarantineRecord(record, sourceFile, `Referential Integrity: Logistics Node ID "${nodeId}" is missing in Topology.`);
        return;
      }

      // Find or build Stock Position
      let existing = dbInstance.cache.stockPositions.find(stk => stk.sku === sku && stk.nodeId === nodeId);
      if (existing) {
        existing.quantity = quantity;
      } else {
        dbInstance.cache.stockPositions.push({
          id: `stk-ing-${uuidv4().substring(0,6)}`,
          nodeId,
          sku,
          quantity,
          reserved: 0
        });
      }

      this.scmState?.logAgentAction('Inventory Integration Gate', `Successfully synchronized stock for ${sku} at ${nodeId}: ${quantity} units.`, 'info');
    } else {
      // General fallbacks or generic entity creations
      this.scmState?.logAgentAction('Integration Gateway', `Ingested general record class: ${entityType}. Non-monitored constraint schema.`, 'info');
    }
  }

  quarantineRecord(payload, source, reason) {
    const record = {
      id: `qr-auto-${uuidv4().substring(0,6)}`,
      sourceSystem: source,
      entityType: payload.entityType || 'unknown',
      rawPayload: JSON.stringify(payload),
      failureReason: reason,
      qualityScore: Math.floor(30 + Math.random() * 40),
      timestamp: new Date().toISOString(),
      reremediationOptions: ['Override check and force ingest', 'Re-map source values to master entities', 'Discard payload'],
      status: 'quarantined'
    };

    dbInstance.cache.integrationQuarantine.push(record);
    dbInstance.save('integrationQuarantine');

    this.scmState?.logAgentAction('Data-Quality Gate', `CRITICAL: Payload failed validation rules. Quarantined [ID: ${record.id}]. Reason: ${reason}`, 'warning');
  }
}

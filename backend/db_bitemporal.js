import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dbInstance } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BITEMPORAL_LEDGER_PATH = path.join(__dirname, 'db_store', 'bitemporal_ledger.json');

export class BitemporalLedger {
  constructor() {
    this.ledger = [];
    this.loadLedger();
  }

  loadLedger() {
    if (fs.existsSync(BITEMPORAL_LEDGER_PATH)) {
      try {
        this.ledger = JSON.parse(fs.readFileSync(BITEMPORAL_LEDGER_PATH, 'utf8'));
      } catch (e) {
        console.error('[BITEMPORAL] Failed to load ledger:', e);
        this.ledger = [];
      }
    } else {
      this.ledger = [];
    }
  }

  saveLedger() {
    try {
      fs.writeFileSync(BITEMPORAL_LEDGER_PATH, JSON.stringify(this.ledger, null, 2), 'utf8');
    } catch (e) {
      console.error('[BITEMPORAL] Failed to save ledger:', e);
    }
  }

  /**
   * Logs a bitemporal transaction.
   * @param {string} entityType - e.g., 'stockPositions' or 'purchaseOrders'
   * @param {string} entityId - Primary identifier of the record
   * @param {Object} oldState - State before transaction
   * @param {Object} newState - State after transaction
   * @param {string} businessEffectiveTime - The date/time when this fact became true in the real world
   * @param {string} planner - Person or Agent initiating change
   */
  logChange(entityType, entityId, oldState, newState, businessEffectiveTime, planner = 'system-agent') {
    const record = {
      txnId: `txn-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      systemTime: new Date().toISOString(), // As-of time in database
      businessEffectiveTime: businessEffectiveTime || new Date().toISOString(), // Effective business time
      entityType,
      entityId,
      oldState: oldState ? JSON.parse(JSON.stringify(oldState)) : null,
      newState: newState ? JSON.parse(JSON.stringify(newState)) : null,
      planner
    };

    this.ledger.push(record);
    this.saveLedger();
    console.log(`[BITEMPORAL] Recorded ledger entry [TXN: ${record.txnId}] for ${entityType}/${entityId}. BusinessEffective: ${record.businessEffectiveTime}`);
  }

  /**
   * Reconstructs database state for a specific entity type at any arbitrary bitemporal coordinate:
   * 1. asOfSystemTime: What the database believed the state was at this moment.
   * 2. effectiveBusinessTime: What the physical state of the supply chain was at this target business moment.
   */
  queryHistoricalState(entityType, asOfSystemTime, effectiveBusinessTime) {
    const targetSystem = new Date(asOfSystemTime || Date.now());
    const targetBusiness = new Date(effectiveBusinessTime || Date.now());

    // Filter relevant transactions that happened before or equal to asOfSystemTime
    const relevantTxns = this.ledger.filter(tx => {
      if (tx.entityType !== entityType) return false;
      const txSystemTime = new Date(tx.systemTime);
      return txSystemTime <= targetSystem;
    });

    // Reconstruct state by applying the latest matching states up to that effective time
    const activeEntities = new Map();

    relevantTxns.forEach(tx => {
      const txBusinessTime = new Date(tx.businessEffectiveTime);
      if (txBusinessTime <= targetBusiness) {
        if (tx.newState === null) {
          // Entity was deleted
          activeEntities.delete(tx.entityId);
        } else {
          activeEntities.set(tx.entityId, tx.newState);
        }
      }
    });

    return Array.from(activeEntities.values());
  }
}

export const bitemporalLedgerInstance = new BitemporalLedger();

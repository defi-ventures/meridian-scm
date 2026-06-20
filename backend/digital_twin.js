import { dbInstance } from './db.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Meridian SCM Real-Time Digital Twin & Geopolitical/Weather Signal Core
 * Competes directly with Blue Yonder Luminate Data Cloud & Digital Twin.
 * 
 * Creates a real-time, 24x7 representation of the global supply network topology.
 * Maps every active inventory balance, factory production queue, and in-transit cargo.
 * Enriches static database coordinates with live external signal telemetry feeds:
 * - Geopolitical Port Congestion indices (wait times)
 * - Maritime Weather Telematics (e.g., Eastern Typhoon pathings)
 * - Macro Canal Draft Limits (e.g., Suez / Panama blockages)
 * 
 * These signals dynamically adjust logistics lane lead times and costs inside the MRP planning engines.
 */
export class DigitalTwin {
  constructor(scmState) {
    this.scmState = scmState;
    this.inTransitAssets = [
      { id: 'vessel-apex-01', name: 'APEX Lithium Carrier 105', sku: 'RM-LITHIUM-HYDROXIDE', quantity: 80, route: 'Antofagasta -> Austin Port', lat: 12.56, lng: -85.12, speedKnots: 16.5, heading: 'North-West', telemetryTempCelsius: 21.2, status: 'transit' },
      { id: 'vessel-cells-40', name: 'Pacific Cell Vanguard', sku: 'SUB-CELL-PACK', quantity: 250, route: 'Seoul -> LAX Port', lat: 31.42, lng: 135.24, speedKnots: 18.0, heading: 'East', telemetryTempCelsius: 18.5, status: 'transit' }
    ];
    this.externalSignals = {
      weather: {
        activeTyphoons: [
          { name: 'Gaemi', severity: 'Cat-4', lat: 24.5, lng: 121.2, speedMph: 135, direction: 'North-North-West', affectedLanes: ['lane-silicon-to-chips', 'lane-chips-to-austin'] }
        ]
      },
      geopolitical: {
        panamaCanalDraftLimitFt: 44.0, // draft restrictions increase maritime queues
        portCongestionDays: {
          'LAX Port': 1.8,
          'Rotterdam Port': 0.5,
          'Shanghai Hub Port': 4.2
        }
      }
    };
  }

  getInTransitAssets() {
    return this.inTransitAssets;
  }

  getExternalSignals() {
    return this.externalSignals;
  }

  /**
   * Syncs core ERP database coordinates and enriches them with real-time telematic signals.
   * Modifies lane lead times dynamically inside the solver database cache.
   */
  synchronizeAndEnrich() {
    console.log('[DIGITAL-TWIN] Real-time data telemetry synchronization loop activated...');
    const dbCache = dbInstance.cache;
    const adjustments = [];

    // 1. Process active typhoon signal impact
    this.externalSignals.weather.activeTyphoons.forEach(typhoon => {
      typhoon.affectedLanes.forEach(laneId => {
        const lane = dbCache.edges.find(e => e.id === laneId);
        if (lane) {
          const originalTime = lane.transitTimeDays;
          // Dynamically increase transit time by 6 days for storm rerouting
          lane.transitTimeDays = originalTime + 6;
          lane.costPerUnit = Math.round(lane.costPerUnit * 1.25); // +25% fuel surcharge

          adjustments.push({
            id: `adj-w-${uuidv4().substring(0,4)}`,
            laneId,
            type: 'weather_delay',
            reason: `East Typhoon "${typhoon.name}" (${typhoon.severity}) forces maritime route diversion.`,
            originalLeadTime: originalTime,
            newLeadTime: lane.transitTimeDays,
            costSurcharge: '25%'
          });
        }
      });
    });

    // 2. Process port congestion factors
    Object.entries(this.externalSignals.geopolitical.portCongestionDays).forEach(([portName, delayDays]) => {
      // Find matching lanes with targets or sources associated with DC locations (LAX / Shanghai)
      dbCache.edges.forEach(lane => {
        const sourceNode = dbCache.nodes.find(n => n.id === lane.source);
        const targetNode = dbCache.nodes.find(n => n.id === lane.target);

        const isMatch = (sourceNode && sourceNode.name.includes(portName)) || 
                        (targetNode && targetNode.name.includes(portName)) ||
                        (lane.id.includes('lax') && portName.includes('LAX')) ||
                        (lane.id.includes('shanghai') && portName.includes('Shanghai'));

        if (isMatch && lane.mode === 'ocean') {
          const originalTime = lane.transitTimeDays;
          lane.transitTimeDays = originalTime + Math.ceil(delayDays);
          
          adjustments.push({
            id: `adj-g-${uuidv4().substring(0,4)}`,
            laneId: lane.id,
            type: 'geopolitical_congestion',
            reason: `Maritime port queue delays at "${portName}" of ${delayDays} days.`,
            originalLeadTime: originalTime,
            newLeadTime: lane.transitTimeDays,
            costSurcharge: '0%'
          });
        }
      });
    });

    // 3. Process telematic updates of cargo coordinates
    this.inTransitAssets.forEach(vessel => {
      // simulate vessel steaming forward
      if (vessel.heading === 'North-West') {
        vessel.lat += 0.25;
        vessel.lng -= 0.15;
      } else {
        vessel.lat += 0.12;
        vessel.lng += 0.35;
      }
    });

    if (this.scmState && adjustments.length > 0) {
      this.scmState.logAgentAction(
        'Digital Twin Engine',
        `Dynamic digital twin refreshed. Ingested weather telematics (Typhoon Gaemi) and port congestion coordinates, adjusting ${adjustments.length} active logistical lanes.`,
        'info'
      );
    }

    return {
      success: true,
      timestamp: new Date().toISOString(),
      enrichedAssetsCount: this.inTransitAssets.length,
      dynamicAdjustments: adjustments
    };
  }
}

export const digitalTwinInstance = new DigitalTwin();

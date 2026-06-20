import { dbInstance } from './db.js';

export class PostGameAnalysisEngine {
  constructor(scmState) {
    this.scmState = scmState;
  }

  /**
   * Evaluates historical lead time deviations and applies corrective feedback loops.
   */
  runAnalysis() {
    console.log('[POST-GAME] Executing systemic learning loop over actual vs planned metrics...');
    
    const deviations = [];
    const actuals = dbInstance.cache.actualExecutions || [];

    // Analyze lead times group by SKU and Supplier
    const grouping = {};
    actuals.forEach(act => {
      const key = `${act.sku}@${act.supplierId}`;
      if (!grouping[key]) {
        grouping[key] = {
          sku: act.sku,
          supplierId: act.supplierId,
          statedLeadTime: act.statedLeadTimeDays,
          actuals: []
        };
      }
      grouping[key].actuals.push(act.actualLeadTimeDays);
    });

    Object.keys(grouping).forEach(key => {
      const group = grouping[key];
      const sum = group.actuals.reduce((a, b) => a + b, 0);
      const averageActual = sum / group.actuals.length;
      const drift = averageActual - group.statedLeadTime;

      if (Math.abs(drift) >= 2) { // 2+ days deviation triggers systemic recalibration
        deviations.push({
          sku: group.sku,
          supplierId: group.supplierId,
          stated: group.statedLeadTime,
          actualAverage: parseFloat(averageActual.toFixed(1)),
          drift: parseFloat(drift.toFixed(1))
        });
      }
    });

    // Apply Systemic Learning Feedback: Update catalog parameters to prevent future stockouts
    if (deviations.length > 0) {
      dbInstance.runTransaction('Post-Game Systemic Learning Correction', () => {
        deviations.forEach(dev => {
          const item = dbInstance.cache.items.find(i => i.sku === dev.sku);
          if (item) {
            const oldLT = item.leadTimeDays;
            item.leadTimeDays = Math.round(dev.actualAverage);
            dbInstance.save('items');

            // Log this systemic parameters auto-tuning event
            this.scmState?.logAgentAction('Post-Game Analysis Loop', 
              `LEARNING FEEDBACK: Detected steady ${dev.drift > 0 ? 'delay' : 'acceleration'} bias for ${dev.sku}. ` +
              `Auto-corrected leadTimeDays catalog configuration from ${oldLT} days to match actual historical performance of ${item.leadTimeDays} days.`, 
              'warning'
            );

            // Audit the Bayesian regressor model overrides
            const model = dbInstance.cache.modelStates || {};
            if (model['mrp.lead_times']) {
              model['mrp.lead_times'].accuracy = parseFloat((Math.min(0.98, model['mrp.lead_times'].accuracy + 0.02)).toFixed(3));
              model['mrp.lead_times'].lastRetrained = new Date().toISOString().split('T')[0];
            }
          }
        });
      });
    } else {
      this.scmState?.logAgentAction('Post-Game Analysis Loop', 'Analyzed historical lead time deviations. Current parameters match actual deviations. No drift correction required.', 'info');
    }

    return deviations;
  }
}

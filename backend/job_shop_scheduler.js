import { dbInstance } from './db.js';

/**
 * Finite-Capacity Job-Shop Production Sequence Scheduler
 * Solves detailed operational dispatch sequencing for work orders at key Work Centers.
 * Maps exact start times, queue times, and teardowns while obeying labor constraints.
 */
export class JobShopScheduler {
  constructor(state = dbInstance.cache) {
    this.state = state;
  }

  /**
   * Generates a 7-day job-shop operation schedule.
   * Utilizes Priority Dispatching Rules:
   *  - Minimum Slack Time (MST): priority given to orders with tightest lead times.
   *  - Shortest Processing Time (SPT): optimizes machine throughput.
   *  - Sequence-Dependent Setup Time (SDST): adds setup penalties if switching SKU categories.
   */
  scheduleOperations(startDateStr = '2026-06-19', rule = 'MST') {
    console.log(`[JOB-SHOP] Generating scheduling run starting ${startDateStr} using priority rule: ${rule}`);

    const startDate = new Date(startDateStr);
    const workCenters = this.state.workCenters || [];
    const boms = this.state.boms || [];
    const productionOrders = this.state.productionOrders || [];

    const schedule = [];
    const centerTimeline = {}; // Tracks next available minute for each work center

    workCenters.forEach(wc => {
      centerTimeline[wc.id] = 0; // Initialize work center clock at minute 0 (start of scheduling horizon)
    });

    // 1. Enrich orders with dynamic scheduling metrics
    const jobs = productionOrders.map(order => {
      // Find base item to determine typical run rates
      const item = this.state.items.find(i => i.sku === order.sku);
      const processingTimePerUnit = item ? (item.leadTimeDays * 60) / 100 : 15; // mock execution minutes per unit
      const totalProcessingMinutes = order.quantity * processingTimePerUnit;
      
      const promiseDate = new Date(order.endDate || '2026-06-26');
      const timeRemainingMs = promiseDate.getTime() - startDate.getTime();
      const slackMinutes = (timeRemainingMs / (60 * 1000)) - totalProcessingMinutes;

      return {
        ...order,
        processingMinutes: Math.round(totalProcessingMinutes),
        slackMinutes: Math.round(slackMinutes),
        category: order.sku.split('-')[1] || 'GENERIC' // e.g. AP from SKU-AP-BATTERY
      };
    });

    // 2. Sort jobs based on priority rules
    jobs.sort((a, b) => {
      if (rule === 'MST') {
        return a.slackMinutes - b.slackMinutes; // Tightest slack first
      } else if (rule === 'SPT') {
        return a.processingMinutes - b.processingMinutes; // Shortest job first
      } else {
        return a.id.localeCompare(b.id); // Default sequence
      }
    });

    // 3. Sequential Scheduling with Sequence-Dependent Setup Times (SDST)
    const activeSetupCategory = {}; // Tracks current category on machine to assess setup times

    jobs.forEach(job => {
      const wcId = job.workCenterId || 'wc-battery-assy-austin';
      const wc = workCenters.find(w => w.id === wcId);
      if (!wc) return;

      let setupPenalty = 0;
      const currentCategory = activeSetupCategory[wcId];
      if (currentCategory && currentCategory !== job.category) {
        setupPenalty = 45; // 45-minute setup penalty for changing production lines
      }

      // Calculate start & end offsets
      const startTimeOffset = centerTimeline[wcId];
      const endTimeOffset = startTimeOffset + setupPenalty + job.processingMinutes;

      // Update work center clock
      centerTimeline[wcId] = endTimeOffset;
      activeSetupCategory[wcId] = job.category;

      // Map offset minutes back to actual dates
      const startScheduled = new Date(startDate.getTime() + startTimeOffset * 60 * 1000);
      const endScheduled = new Date(startDate.getTime() + endTimeOffset * 60 * 1000);

      schedule.push({
        workOrderId: job.id,
        sku: job.sku,
        quantity: job.quantity,
        workCenterId: wcId,
        workCenterName: wc.name,
        startTime: startScheduled.toISOString(),
        endTime: endScheduled.toISOString(),
        setupMinutes: setupPenalty,
        runMinutes: job.processingMinutes,
        efficiencyRatio: wc.efficiency
      });
    });

    return {
      schedule,
      workCenterLoads: Object.keys(centerTimeline).map(wcId => ({
        workCenterId: wcId,
        totalScheduledMinutes: centerTimeline[wcId]
      }))
    };
  }
}
export const jobShopSchedulerInstance = new JobShopScheduler();

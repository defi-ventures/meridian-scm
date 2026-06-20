import { dbInstance } from './db.js';
import { runMRP, optimizeSafetyStock } from './solvers.js';

/**
 * Model Context Protocol (MCP) JSON-RPC Router for Meridian
 * 
 * Exposes Meridian's core solvers, inventory levels, and S&OP models as standardized MCP Tools
 * so that any MCP-compliant autonomous LLM agent can interrogate, analyze, and execute SCM strategies.
 */
export class McpServerRouter {
  constructor() {
    this.tools = [
      {
        name: 'meridian.list_nodes',
        description: 'Retrieves all network topology nodes (plants, DCs, suppliers, and customer nodes).',
        parameters: { type: 'object', properties: {} }
      },
      {
        name: 'meridian.query_stock',
        description: 'Queries live inventory quantities and reserved stock positions for a specific SKU.',
        parameters: {
          type: 'object',
          properties: {
            sku: { type: 'string', description: 'Canoncial SKU to query (e.g., SKU-AP-BATTERY).' }
          },
          required: ['sku']
        }
      },
      {
        name: 'meridian.run_mrp_solver',
        description: 'Runs the time-phased Net-Change MRP engine over current live states with optional stability damping.',
        parameters: {
          type: 'object',
          properties: {
            applyDamping: { type: 'boolean', description: 'Enable stability damping filtering.' },
            nervousnessThreshold: { type: 'number', description: 'The nervousness filtering threshold quantity.' }
          }
        }
      }
    ];
  }

  /**
   * Lists available SCM tools to external LLM clients.
   */
  listTools() {
    return { tools: this.tools };
  }

  /**
   * Routes and executes an MCP Tool Call.
   */
  async executeTool(toolName, args) {
    console.log(`[MCP-RPC] Executing tool call: ${toolName} with arguments:`, args);

    switch (toolName) {
      case 'meridian.list_nodes':
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(dbInstance.cache.nodes.slice(0, 10)) // return sliced sample to avoid payload overload
            }
          ],
          totalNodes: dbInstance.cache.nodes.length
        };

      case 'meridian.query_stock': {
        const sku = args.sku;
        const matches = dbInstance.cache.stockPositions.filter(stk => stk.sku === sku);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(matches)
            }
          ],
          sku,
          totalOnInstance: matches.reduce((acc, curr) => acc + curr.quantity, 0)
        };
      }

      case 'meridian.run_mrp_solver': {
        const damping = args.applyDamping !== false;
        const threshold = args.nervousnessThreshold || 10;
        const result = runMRP(dbInstance.cache, { applyDamping: damping, nervousnessThreshold: threshold });
        return {
          content: [
            {
              type: 'text',
              text: `MRP Solver finished. Generated ${result.plannedOrders.length} planned recommendations.`
            }
          ],
          ordersCount: result.plannedOrders.length
        };
      }

      default:
        throw new Error(`MCP Tool ${toolName} not found.`);
    }
  }
}

export const mcpServerRouterInstance = new McpServerRouter();

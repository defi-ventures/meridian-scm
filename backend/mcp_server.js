import { dbInstance } from './db.js';
import { runMRP, optimizeSafetyStock } from './solvers.js';
import { DeterministicSymbolicGuardrails, policyRagInstance, agentNegotiationEngineInstance } from './agent_swarm.js';

/**
 * Model Context Protocol (MCP) JSON-RPC Router for Meridian
 * 
 * Exposes Meridian's core solvers, inventory levels, policy engines, and exception logs
 * as standardized MCP Tools so that OpenClaw, Hermes, Paperclip, or any MCP-compliant
 * agentic orchestration platforms can seamlessly interoperate with our SCM engine.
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
            sku: { type: 'string', description: 'Canonical SKU to query (e.g., SKU-AP-BATTERY).' }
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
      },
      {
        name: 'meridian.get_exceptions',
        description: 'Retrieves all active supply chain exceptions, their cost impact, governance level, and XAI audit logs.',
        parameters: { type: 'object', properties: {} }
      },
      {
        name: 'meridian.search_policy_rag',
        description: 'Queries Meridian\'s RAG engine containing internal SOPs, contracts, and SLAs for compliance lookup.',
        parameters: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Keyword or question to query (e.g., "Air freight limit" or "Lithium contract").' }
          },
          required: ['query']
        }
      },
      {
        name: 'meridian.propose_mitigation',
        description: 'Enables external agents (OpenClaw, Hermes, Paperclip) to propose purchase orders or safety stock updates. Evaluates them against Symbolic Guardrails.',
        parameters: {
          type: 'object',
          properties: {
            actionType: { type: 'string', description: 'The action type: CREATE_PURCHASE_ORDER or ADJUST_SAFETY_STOCK or REALLOCATE_CAPACITY.' },
            payload: { type: 'object', description: 'The JSON payload containing details for the proposed action.' }
          },
          required: ['actionType', 'payload']
        }
      },
      {
        name: 'meridian.trigger_agent_negotiation',
        description: 'Triggers Meridian\'s autonomous multi-agent swarm negotiation flow for a specific SKU delay anomaly.',
        parameters: {
          type: 'object',
          properties: {
            sku: { type: 'string', description: 'SKU code.' },
            message: { type: 'string', description: 'Sourcing delay or disruption message details.' }
          },
          required: ['sku', 'message']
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
              text: JSON.stringify(dbInstance.cache.nodes.slice(0, 15)) // return sample to prevent token blowup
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

      case 'meridian.get_exceptions': {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(dbInstance.cache.exceptions)
            }
          ],
          count: dbInstance.cache.exceptions.length
        };
      }

      case 'meridian.search_policy_rag': {
        const policies = policyRagInstance.search(args.query, 3);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(policies)
            }
          ]
        };
      }

      case 'meridian.propose_mitigation': {
        const validation = DeterministicSymbolicGuardrails.validateAction(args.actionType, args.payload);
        if (!validation.valid) {
          return {
            content: [
              {
                type: 'text',
                text: `REJECTED: ${validation.reason}`
              }
            ],
            approved: false,
            reason: validation.reason
          };
        }
        return {
          content: [
            {
              type: 'text',
              text: `APPROVED: Symbolic guardrails validated proposal. Ready to be committed under Level 2 approval.`
            }
          ],
          approved: true
        };
      }

      case 'meridian.trigger_agent_negotiation': {
        const anomaly = { title: `External Agent Trigger: Sourcing delay on ${args.sku}`, sku: args.sku, message: args.message };
        const result = await agentNegotiationEngineInstance.negotiateResolution(anomaly);
        return {
          content: [
            {
              type: 'text',
              text: `Negotiation Completed. Created XAI markdown reasoning report. Audit ID: ${result.auditTrail.id}`
            }
          ],
          auditId: result.auditTrail.id,
          proposedActions: result.proposedActions,
          netMarginDelta: result.auditTrail.financialImpact.netMarginDelta,
          markdown: result.auditTrail.markdown
        };
      }

      default:
        throw new Error(`MCP Tool ${toolName} not found.`);
    }
  }
}

export const mcpServerRouterInstance = new McpServerRouter();

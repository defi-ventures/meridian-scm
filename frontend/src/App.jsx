import React, { useState, useEffect } from 'react';
import { 
  Shield, Zap, Network, Activity, TrendingUp, ShoppingCart, Factory, FileText, 
  RefreshCw, AlertTriangle, Send, Check, X, Sliders, Settings, Layers, 
  Globe, SlidersHorizontal, ArrowRight, Search, Database, Mail, FileSignature, 
  Cpu, Truck, CheckCircle2, ChevronRight, HelpCircle, User, Users, AlertOctagon,
  Clock, MapPin
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, BarChart, Bar, AreaChart, Area
} from 'recharts';

export default function App() {
  // Navigation & Tabs
  const [activeTab, setActiveTab] = useState('dashboard');

  // State Stores
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [items, setItems] = useState([]);
  const [stock, setStock] = useState([]);
  const [forecasts, setForecasts] = useState([]);
  const [mrpPlan, setMrpPlan] = useState({ plannedOrders: [], exceptions: [] });
  const [rccpPlan, setRccpPlan] = useState({ loadByCenterAndWeek: {}, alerts: [] });
  const [inventoryOptimized, setInventoryOptimized] = useState([]);
  const [mappings, setMappings] = useState([]);
  const [conflicts, setConflicts] = useState([]);
  const [quarantine, setQuarantine] = useState([]);
  const [sagas, setSagas] = useState([]);
  const [overrides, setOverrides] = useState([]);
  const [models, setModels] = useState([]);
  const [agentLogs, setAgentLogs] = useState([]);
  const [commsLogs, setCommsLogs] = useState([]);
  const [exceptions, setExceptions] = useState([]);
  const [scenarioCompare, setScenarioCompare] = useState(null);
  const [selectedScenarioIdForCompare, setSelectedScenarioIdIdForCompare] = useState(null);
  const [aiSolverPrompt, setAiSolverPrompt] = useState('');
  const [aiSolverResult, setAiSolverResult] = useState(null);
  const [aiSolverLoading, setAiSolverLoading] = useState(false);
  const [healthStatus, setHealthStatus] = useState({});
  const [mcpConnections, setMcpConnections] = useState([]);
  const [zapierWebhooks, setZapierWebhooks] = useState([]);
  const [mcpExecutionLog, setMcpExecutionResult] = useState('');
  const [sopConsensus, setSopConsensus] = useState({ consensusPlan: [], executiveNarrative: "" });

  // Scenarios states
  const [scenarios, setScenarios] = useState([]);
  const [newScenarioName, setNewScenarioName] = useState('');
  const [newScenarioDesc, setNewScenarioDesc] = useState('');
  const [newScenarioPrompt, setNewScenarioPrompt] = useState('');
  const [scenarioPromptLoading, setScenarioPromptLoading] = useState(false);

  // Unique key helper for lists
  const optKey = (val) => val.replace(/\s+/g, '-').toLowerCase();

  // Form states
  const [dampingEnabled, setDampingEnabled] = useState(true);
  const [nervousnessThreshold, setNervousnessThreshold] = useState(10);
  
  // Forecast adjustment states
  const [selectedForecastId, setSelectedForecastId] = useState(null);
  const [forecastAdjustment, setForecastAdjustment] = useState(0);
  const [forecastReasonCode, setForecastReasonCode] = useState('manual_market_adjustment');
  const [forecastReasonText, setForecastReasonText] = useState('');

  // ATP Promise states
  const [atpSku, setAtpSku] = useState('SKU-AP-BATTERY');
  const [atpQty, setAtpQty] = useState(50);
  const [atpDate, setAtpDate] = useState('2026-06-25');
  const [atpResult, setAtpResult] = useState(null);
  const [atpLoading, setAtpLoading] = useState(false);

  // Supplier Communication states
  const [commsChannel, setCommsChannel] = useState('email');
  const [commsRecipient, setCommsRecipient] = useState('supplier-seoul@battery.kr');
  const [commsMessage, setCommsMessage] = useState('Urgent: Accelerate PO-502 shipment due to increased West Coast forecast.');
  const [commsSending, setCommsSending] = useState(false);

  // Job-Shop Scheduling states
  const [jobShopRule, setJobShopRule] = useState('MST');
  const [jobShopPlan, setJobShopPlan] = useState({ schedule: [], workCenterLoads: [] });

  // Bitemporal History states
  const [bitemporalEntityType, setBitemporalEntityType] = useState('stockPositions');
  const [bitemporalAsOf, setBitemporalAsOf] = useState('');
  const [bitemporalEffective, setBitemporalEffective] = useState('');
  const [bitemporalHistory, setBitemporalHistory] = useState([]);

  // Agent Swarm states
  const [swarmAgents, setSwarmAgents] = useState([]);
  const [swarmPolicies, setSwarmPolicies] = useState([]);
  const [agentChatInput, setAgentChatInput] = useState('');
  const [agentChatLogs, setAgentChatLogs] = useState([
    { role: 'assistant', content: '### Welcome to the Natural Language Control Plane\n\nI am the lead **S&OP Orchestrator Agent**. Together with the **Sourcing, Inventory, and Logistics Agents**, we monitor the global network 24/7.\n\nYou can query live inventory levels, capacity metrics, or corporate policies. I will dynamically compile code to retrieve live states and render custom synthetic dashboards inside our chat.' }
  ]);
  const [agentChatLoading, setAgentChatLoading] = useState(false);

  // New Agent creation states
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentDomain, setNewAgentDomain] = useState('inventory');
  const [newAgentKpi, setNewAgentKpi] = useState('');
  const [newAgentTools, setNewAgentTools] = useState('');
  const [newAgentLimit, setNewAgentLimit] = useState(5000);

  // New Policy creation states
  const [newPolicyTitle, setNewPolicyTitle] = useState('');
  const [newPolicyContent, setNewPolicyContent] = useState('');
  const [newPolicyCategory, setNewPolicyCategory] = useState('logistics');
  const [newPolicyTags, setNewPolicyTags] = useState('');

  // Anomaly Simulation states
  const [simAnomalyTitle, setSimAnomalyTitle] = useState('Weather Congestion Signal');
  const [simAnomalySku, setSimAnomalySku] = useState('SUB-CELL-PACK');
  const [simAnomalyNodeId, setSimAnomalyNodeId] = useState('plant-austin');
  const [simAnomalyMessage, setSimAnomalyMessage] = useState('Weather alert: Extreme high-wind risk at Chile shipping port. Estimated 5-day delay on active shipments.');

  // Blue Yonder Luminate Competitive states
  const [luminateAssets, setLuminateAssets] = useState([]);
  const [luminateSignals, setLuminateSignals] = useState({ weather: { activeTyphoons: [] }, geopolitical: { portCongestionDays: {} } });
  const [luminatePerformance, setLuminatePerformance] = useState({ averageLatencyMs: 20, throughputReservationsPerSec: 15000, totalAPIRequestsProcessed: 10000000 });
  const [luminateReport, setLuminateReport] = useState(null);
  const [cognitiveLoading, setCognitiveLoading] = useState(false);
  const [cognitiveResult, setCognitiveResult] = useState(null);

  const [disruptTitle, setDisruptTitle] = useState('Ocean Container Delay');
  const [disruptSku, setDisruptSku] = useState('SKU-AP-BATTERY');
  const [disruptNodeId, setDisruptNodeId] = useState('plant-austin');

  // Auto-refresh interval
  useEffect(() => {
    fetchInitialData();
    const interval = setInterval(() => {
      fetchAgentLogs();
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const fetchInitialData = async () => {
    try {
      const hRes = await fetch('/api/health');
      const health = await hRes.json();
      setHealthStatus(health);

      const nRes = await fetch('/api/nodes');
      setNodes(await nRes.json());

      const eRes = await fetch('/api/edges');
      setEdges(await eRes.json());

      const iRes = await fetch('/api/items');
      setItems(await iRes.json());

      const sRes = await fetch('/api/stock');
      setStock(await sRes.json());

      const fRes = await fetch('/api/forecasts');
      setForecasts(await fRes.json());

      const scRes = await fetch('/api/scenarios');
      setScenarios(await scRes.json());

      const mRes = await fetch('/api/models');
      setModels(await mRes.json());

      const ovRes = await fetch('/api/overrides');
      setOverrides(await ovRes.json());

      const coRes = await fetch('/api/comms');
      setCommsLogs(await coRes.json());

      // S&OP Consensus Plan
      const sopRes = await fetch('/api/sop/consensus');
      setSopConsensus(await sopRes.json());

      // Fetch Job Shop schedule & Bitemporal log history
      fetchJobShopSchedule(jobShopRule);
      fetchBitemporalHistory(bitemporalEntityType, bitemporalAsOf, bitemporalEffective);
      fetchExceptionsAndRemediations();

      // Fetch Agent Swarm details
      fetchSwarmAgents();
      fetchSwarmPolicies();

      // Fetch Luminate Dynamic Twin & Performance metrics
      fetchLuminateData();

      // Integration Fabric
      fetchIntegrationData();

      // Trigger standard runs
      triggerMrp(dampingEnabled, nervousnessThreshold);
      triggerInventoryOptimization();
    } catch (err) {
      console.error('Error fetching baseline Meridian data', err);
    }
  };

  const fetchIntegrationData = async () => {
    try {
      const mapRes = await fetch('/api/integration/mappings');
      setMappings(await mapRes.json());

      const confRes = await fetch('/api/integration/conflicts');
      setConflicts(await confRes.json());

      const quarRes = await fetch('/api/integration/quarantine');
      setQuarantine(await quarRes.json());

      const sagaRes = await fetch('/api/integration/sagas');
      setSagas(await sagaRes.json());

      const mcpRes = await fetch('/api/integration/mcp');
      setMcpConnections(await mcpRes.json());

      const zapRes = await fetch('/api/integration/zapier');
      setZapierWebhooks(await zapRes.json());
    } catch (err) {
      console.error('Error fetching integration details', err);
    }
  };

  const fetchJobShopSchedule = async (rule) => {
    try {
      const res = await fetch(`/api/production/scheduler?rule=${rule || 'MST'}`);
      setJobShopPlan(await res.json());
    } catch (err) {
      console.error('Error fetching job shop schedule', err);
    }
  };

  const fetchBitemporalHistory = async (entityType, asOf, effective) => {
    try {
      const res = await fetch(`/api/integration/bitemporal/history?entityType=${entityType || 'stockPositions'}&asOf=${asOf || ''}&effective=${effective || ''}`);
      const data = await res.json();
      setBitemporalHistory(data.history || []);
    } catch (err) {
      console.error('Error fetching bitemporal history', err);
    }
  };

  const fetchExceptionsAndRemediations = async () => {
    try {
      const res = await fetch('/api/exceptions');
      const data = await res.json();
      setExceptions(data);
    } catch (err) {
      console.error('Error fetching S&OP exceptions:', err);
    }
  };

  const fetchSwarmAgents = async () => {
    try {
      const res = await fetch('/api/agent-swarm/agents');
      setSwarmAgents(await res.json());
    } catch (err) {
      console.error('Error fetching swarm agents:', err);
    }
  };

  const fetchSwarmPolicies = async () => {
    try {
      const res = await fetch('/api/agent-swarm/policies');
      setSwarmPolicies(await res.json());
    } catch (err) {
      console.error('Error fetching swarm policies:', err);
    }
  };

  const fetchLuminateData = async () => {
    try {
      const aRes = await fetch('/api/luminate/digital-twin/assets');
      setLuminateAssets(await aRes.json());

      const sRes = await fetch('/api/luminate/digital-twin/signals');
      setLuminateSignals(await sRes.json());

      const pRes = await fetch('/api/luminate/cognitive/performance');
      setLuminatePerformance(await pRes.json());
    } catch (err) {
      console.error('Error fetching Blue Yonder competitive telemetry:', err);
    }
  };

  const triggerDynamicTwinSync = async () => {
    try {
      const res = await fetch('/api/luminate/digital-twin/sync', { method: 'POST' });
      const data = await res.json();
      fetchInitialData();
      alert(`Digital Twin telemetry synchronized! Registered ${data.dynamicAdjustments.length} dynamic lead-time and shipping cost adjustments.`);
    } catch (err) {
      console.error('Dynamic Twin synchronization error:', err);
    }
  };

  const triggerCognitiveMEIO = async () => {
    setCognitiveLoading(true);
    try {
      const res = await fetch('/api/luminate/cognitive/optimize', { method: 'POST' });
      const data = await res.json();
      setCognitiveResult(data);
      fetchInitialData();
    } catch (err) {
      console.error('Cognitive Streaming Optimizer error:', err);
    } finally {
      setCognitiveLoading(false);
    }
  };

  const handleTriggerLuminateDisruption = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/luminate/convergence/disruption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: disruptTitle, sku: disruptSku, nodeId: disruptNodeId })
      });
      const data = await res.json();
      setLuminateReport(data);
      fetchInitialData();
    } catch (err) {
      console.error('Luminate convergence handling error:', err);
    }
  };

  const handleCreateSwarmAgent = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/agent-swarm/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newAgentName,
          domain: newAgentDomain,
          kpiTarget: newAgentKpi,
          tools: newAgentTools.split(',').map(t => t.trim()).filter(Boolean),
          autonomousLimit: newAgentLimit
        })
      });
      if (res.ok) {
        setNewAgentName('');
        setNewAgentKpi('');
        setNewAgentTools('');
        setNewAgentLimit(5000);
        fetchSwarmAgents();
        fetchAgentLogs();
      }
    } catch (err) {
      console.error('Error creating swarm agent:', err);
    }
  };

  const handleDecommissionAgent = async (id) => {
    if (!confirm('Are you sure you want to decommission this autonomous agent?')) return;
    try {
      const res = await fetch(`/api/agent-swarm/agents/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchSwarmAgents();
        fetchAgentLogs();
      }
    } catch (err) {
      console.error('Error decommissioning agent:', err);
    }
  };

  const handleCreateSwarmPolicy = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/agent-swarm/policies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newPolicyTitle,
          content: newPolicyContent,
          category: newPolicyCategory,
          tags: newPolicyTags.split(',').map(t => t.trim()).filter(Boolean)
        })
      });
      if (res.ok) {
        setNewPolicyTitle('');
        setNewPolicyContent('');
        setNewPolicyTags('');
        fetchSwarmPolicies();
        fetchAgentLogs();
      }
    } catch (err) {
      console.error('Error creating policy:', err);
    }
  };

  const handleSimulateAnomaly = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/agent-swarm/simulate-anomaly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: simAnomalyTitle,
          sku: simAnomalySku,
          nodeId: simAnomalyNodeId,
          message: simAnomalyMessage
        })
      });
      if (res.ok) {
        alert('Disruption signal simulated successfully! Autonomous background sandboxes have been compiled and evaluated.');
        fetchInitialData();
      }
    } catch (err) {
      console.error('Error simulating anomaly:', err);
    }
  };

  const handleAgentChatSubmit = async (e) => {
    e.preventDefault();
    if (!agentChatInput.trim()) return;

    const userMsg = { role: 'user', content: agentChatInput };
    setAgentChatLogs(prev => [...prev, userMsg]);
    setAgentChatInput('');
    setAgentChatLoading(true);

    try {
      const res = await fetch('/api/agent-swarm/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg.content })
      });
      const data = await res.json();
      
      setAgentChatLogs(prev => [...prev, {
        role: 'assistant',
        content: data.reply,
        synthesizedView: data.synthesizedView,
        reasoningLogs: data.reasoningLogs
      }]);
      fetchInitialData();
    } catch (err) {
      console.error('Agent chat error:', err);
      setAgentChatLogs(prev => [...prev, { role: 'assistant', content: 'An error occurred during agent collaboration compilation.' }]);
    } finally {
      setAgentChatLoading(false);
    }
  };

  const handleApplyPrescriptiveSolution = async (exceptionId, solutionId) => {
    try {
      const res = await fetch('/api/exceptions/solve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exceptionId, solutionId })
      });
      const data = await res.json();
      fetchInitialData();
      alert('Prescriptive solution applied! SCM variables propagated concurrently.');
    } catch (err) {
      console.error('Error applying remediation solution:', err);
    }
  };

  const handleTriggerAiSolver = async (e) => {
    e.preventDefault();
    if (!aiSolverPrompt.trim()) return;
    setAiSolverLoading(true);
    try {
      const res = await fetch('/api/exceptions/solve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiSolverPrompt })
      });
      const data = await res.json();
      setAiSolverResult(data);
      fetchInitialData();
    } catch (err) {
      console.error('Error in Generative AI Solver:', err);
    } finally {
      setAiSolverLoading(false);
    }
  };

  const fetchScenarioComparison = async (scenarioId) => {
    try {
      const res = await fetch(`/api/scenarios/compare?id=${scenarioId}`);
      const data = await res.json();
      setScenarioCompare(data);
      setSelectedScenarioIdIdForCompare(scenarioId);
    } catch (err) {
      console.error('Error comparison scenario:', err);
    }
  };

  const fetchAgentLogs = async () => {
    try {
      const res = await fetch('/api/agent-logs');
      setAgentLogs(await res.json());
    } catch (err) {
      console.error('Error streaming agent logs', err);
    }
  };

  const triggerMrp = async (dampingVal = dampingEnabled, thresholdVal = nervousnessThreshold) => {
    try {
      const mrpRes = await fetch('/api/mrp/run?applyDamping=' + dampingVal + '&nervousnessThreshold=' + thresholdVal);
      const mrpData = await mrpRes.json();
      setMrpPlan(mrpData);

      const rccpRes = await fetch('/api/rccp');
      setRccpPlan(await rccpRes.json());
    } catch (err) {
      console.error('MRP Execution Failure', err);
    }
  };

  const triggerInventoryOptimization = async () => {
    try {
      const res = await fetch('/api/inventory/optimize');
      setInventoryOptimized(await res.json());
    } catch (err) {
      console.error('Inventory Optimization Failure', err);
    }
  };

  const applyInventoryOptimization = async () => {
    try {
      const params = inventoryOptimized.map(o => ({
        sku: o.sku,
        optimizedSafetyStock: o.optimizedSafetyStock,
        optimizedReorderPoint: o.optimizedReorderPoint
      }));

      await fetch('/api/inventory/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parameters: params })
      });

      fetchInitialData();
      alert('Stochastic Inventory safety thresholds successfully applied to Live catalog.');
    } catch (err) {
      console.error(err);
    }
  };

  const checkAtpCapability = async (e) => {
    e.preventDefault();
    setAtpLoading(true);
    try {
      const res = await fetch('/api/atp/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sku: atpSku, quantity: atpQty, promiseDate: atpDate })
      });
      setAtpResult(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setAtpLoading(false);
    }
  };

  const handleForecastOverride = async (e) => {
    e.preventDefault();
    if (!selectedForecastId) return;

    try {
      await fetch('/api/forecasts/override', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedForecastId,
          adjustment: forecastAdjustment,
          reasonCode: forecastReasonCode,
          reasonText: forecastReasonText
        })
      });

      setSelectedForecastId(null);
      setForecastAdjustment(0);
      setForecastReasonText('');
      fetchInitialData();
      triggerMrp(dampingEnabled, nervousnessThreshold);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateScenario = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/scenarios/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newScenarioName,
          description: newScenarioDesc,
          changes: {
            shockType: e.target.elements[2]?.value || 'port_closure'
          }
        })
      });
      const data = await res.json();
      setNewScenarioName('');
      setNewScenarioDesc('');
      fetchInitialData();
    } catch (err) {
      console.error('Error creating scenario:', err);
    }
  };

  const handleCreateScenarioPrompt = async (e) => {
    e.preventDefault();
    if (!newScenarioPrompt.trim()) return;
    setScenarioPromptLoading(true);
    try {
      const res = await fetch('/api/scenarios/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isPrompt: true,
          prompt: newScenarioPrompt
        })
      });
      const data = await res.json();
      setNewScenarioPrompt('');
      fetchInitialData();
    } catch (err) {
      console.error('Error compiling generative scenario:', err);
    } finally {
      setScenarioPromptLoading(false);
    }
  };

  const handlePromoteScenario = async (id) => {
    try {
      await fetch('/api/scenarios/promote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      fetchInitialData();
    } catch (err) {
      console.error('Error promoting scenario:', err);
    }
  };

  const handleMappingAction = async (id, action) => {
    try {
      await fetch('/api/integration/mappings/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action })
      });
      fetchIntegrationData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleConflictResolution = async (id, value, source) => {
    try {
      await fetch('/api/integration/conflicts/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, chosenValue: value, resolvedBy: 'Manual Overwrite (' + source + ' truth accepted)' })
      });
      fetchIntegrationData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuarantineRemediate = async (id, action, customPayload) => {
    try {
      await fetch('/api/integration/quarantine/remediate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action, customPayload })
      });
      fetchIntegrationData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerMcpTool = async (connectionId, toolName) => {
    try {
      const res = await fetch('/api/integration/mcp/trigger-tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectionId, toolName, args: { sku: 'SKU-AP-BATTERY', qty: 100 } })
      });
      const data = await res.json();
      setMcpExecutionResult(data.executionResult);
      fetchIntegrationData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleZapier = async (id) => {
    try {
      await fetch('/api/integration/zapier/toggle-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      fetchIntegrationData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerZapierMock = async (id) => {
    try {
      await fetch('/api/integration/zapier/trigger-mock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      fetchIntegrationData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleModelRetrain = async (modelId) => {
    try {
      await fetch('/api/models/retrain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelId })
      });
      fetchInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendComms = async (e) => {
    e.preventDefault();
    setCommsSending(true);
    try {
      await fetch('/api/comms/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel: commsChannel, recipient: commsRecipient, message: commsMessage })
      });
      setCommsMessage('');
      fetchInitialData();
    } catch (err) {
      console.error(err);
    } finally {
      setCommsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      
      {/* HEADER */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="absolute -inset-1 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 opacity-75 blur-md animate-pulse"></div>
            <div className="relative bg-slate-950 px-3 py-1.5 rounded-lg border border-cyan-500/30 flex items-center gap-2">
              <Cpu className="h-5 w-5 text-cyan-400" />
              <span className="font-mono text-lg font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
                MERIDIAN
              </span>
            </div>
          </div>
          <span className="text-xs font-mono uppercase bg-slate-800 px-2 py-1 rounded text-slate-400 border border-slate-700">
            Atlas Subsystem
          </span>
        </div>

        {/* Global KPI quickbar */}
        <div className="hidden lg:flex items-center gap-6 text-xs font-mono">
          <div className="flex flex-col">
            <span className="text-slate-500 uppercase">Service Level</span>
            <span className="text-emerald-400 font-bold text-sm">94.2%</span>
          </div>
          <div className="h-6 w-px bg-slate-800"></div>
          <div className="flex flex-col">
            <span className="text-slate-500 uppercase">Carry Cost</span>
            <span className="text-cyan-400 font-bold text-sm">$1.25M</span>
          </div>
          <div className="h-6 w-px bg-slate-800"></div>
          <div className="flex flex-col">
            <span className="text-slate-500 uppercase">Forecast Acc.</span>
            <span className="text-emerald-400 font-bold text-sm">78.2%</span>
          </div>
          <div className="h-6 w-px bg-slate-800"></div>
          <div className="flex flex-col">
            <span className="text-slate-500 uppercase">MRP Churn</span>
            <span className="text-orange-400 font-bold text-sm">12.4%</span>
          </div>
        </div>

        {/* Health status beacon */}
        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-3 py-1.5 rounded-full">
          <div className="h-2.5 w-2.5 bg-emerald-400 rounded-full animate-ping"></div>
          <span>AI-native Core: Nominal</span>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* SIDEBAR NAV */}
        <aside className="w-64 border-r border-slate-800 bg-slate-900/30 flex flex-col p-4 gap-2 shrink-0">
          <div className="text-[10px] uppercase font-mono tracking-widest text-slate-500 px-3 mb-2">SCM Functional Modules</div>
          
          <button 
            onClick={() => setActiveTab('dashboard')} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'dashboard' ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <Activity className="h-4 w-4" />
            Control Tower
          </button>

          <button 
            onClick={() => setActiveTab('scenarios')} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'scenarios' ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <SlidersHorizontal className="h-4 w-4" />
            What-If Scenarios
          </button>
          <button 
            onClick={() => setActiveTab('sop')} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'sop' ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <Sliders className="h-4 w-4" />
            Consensus S&OP/IBP
          </button>
          <button 
            onClick={() => setActiveTab('forecasting')} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'forecasting' ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <TrendingUp className="h-4 w-4" />
            Demand & Forecast
          </button>

          <button 
            onClick={() => setActiveTab('mrp')} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'mrp' ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <Layers className="h-4 w-4" />
            MRP / Supply Planning
          </button>

          <button 
            onClick={() => setActiveTab('inventory')} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'inventory' ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <SlidersHorizontal className="h-4 w-4" />
            Multi-Echelon Safety
          </button>

          <button 
            onClick={() => setActiveTab('atp')} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'atp' ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <CheckCircle2 className="h-4 w-4" />
            ATP/CTP Promising
          </button>

          <button 
            onClick={() => {
              setActiveTab('exceptions');
              fetchExceptionsAndRemediations();
            }} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'exceptions' ? 'bg-rose-500/10 text-rose-400 border-l-2 border-rose-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <AlertTriangle className="h-4 w-4 animate-pulse text-rose-400" />
            Exception Control Tower
          </button>

          <button 
            onClick={() => {
              setActiveTab('agent-swarm');
              fetchSwarmAgents();
              fetchSwarmPolicies();
            }} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'agent-swarm' ? 'bg-purple-500/10 text-purple-400 border-l-2 border-purple-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <Users className="h-4 w-4" />
            Agent Swarm Hub
          </button>

          <button 
            onClick={() => {
              setActiveTab('luminate-convergence');
              fetchLuminateData();
            }} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'luminate-convergence' ? 'bg-indigo-500/10 text-indigo-400 border-l-2 border-indigo-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <Zap className="h-4 w-4 text-indigo-400 animate-pulse" />
            Luminate Edge Core
          </button>

          <button 
            onClick={() => {
              setActiveTab('sequence-scheduler');
              fetchJobShopSchedule(jobShopRule);
            }} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'sequence-scheduler' ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <Clock className="h-4 w-4" />
            Sequence Scheduler
          </button>

          <div className="h-px bg-slate-800 my-4"></div>
          <div className="text-[10px] uppercase font-mono tracking-widest text-slate-500 px-3 mb-2">Bidirectional Integrations</div>

          <button 
            onClick={() => setActiveTab('integrations')} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'integrations' ? 'bg-emerald-500/10 text-emerald-400 border-l-2 border-emerald-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <Database className="h-4 w-4" />
            Atlas Schema Mapping
          </button>

          <button 
            onClick={() => setActiveTab('conflicts')} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'conflicts' ? 'bg-emerald-500/10 text-emerald-400 border-l-2 border-emerald-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <RefreshCw className="h-4 w-4" />
            Discrepancy Resolver
          </button>

          <button 
            onClick={() => setActiveTab('quarantine')} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'quarantine' ? 'bg-emerald-500/10 text-emerald-400 border-l-2 border-emerald-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <AlertOctagon className="h-4 w-4" />
            Quality Gate Quarantine
          </button>

          <button 
            onClick={() => setActiveTab('sagas')} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'sagas' ? 'bg-emerald-500/10 text-emerald-400 border-l-2 border-emerald-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <FileText className="h-4 w-4" />
            Transactional Sagas
          </button>

          <button 
            onClick={() => {
              setActiveTab('bitemporal-history');
              fetchBitemporalHistory(bitemporalEntityType, bitemporalAsOf, bitemporalEffective);
            }} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'bitemporal-history' ? 'bg-emerald-500/10 text-emerald-400 border-l-2 border-emerald-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <Globe className="h-4 w-4" />
            Bitemporal Ledger
          </button>

          <button 
            onClick={() => setActiveTab('connections')} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'connections' ? 'bg-emerald-500/10 text-emerald-400 border-l-2 border-emerald-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <Zap className="h-4 w-4" />
            MCP & Zapier Hub
          </button>

          <button 
            onClick={() => setActiveTab('models')} 
            className={'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all ' + (activeTab === 'models' ? 'bg-purple-500/10 text-purple-400 border-l-2 border-purple-400' : 'text-slate-400 hover:bg-slate-800/50')}>
            <Settings className="h-4 w-4" />
            Brain Model Hub
          </button>

          <div className="mt-auto p-3 border-t border-slate-800 bg-slate-900/60 rounded-xl flex flex-col gap-2">
            <span className="text-[10px] font-mono text-slate-500">SYSTEM AGENT AUTONOMY GATES</span>
            <div className="flex flex-col gap-1 text-[11px] font-mono text-slate-400">
              <div className="flex justify-between"><span>Demand Sens</span><span className="text-yellow-400 font-bold">L1-Rec</span></div>
              <div className="flex justify-between"><span>Procurement</span><span className="text-emerald-400 font-bold">L2-Except</span></div>
              <div className="flex justify-between"><span>MRP Scheduling</span><span className="text-cyan-400 font-bold">L1-Audit</span></div>
            </div>
          </div>
        </aside>

        {/* MAIN WORKSPACE */}
        <main className="flex-1 overflow-y-auto p-8">
          
          {/* TAB 1: CONTROL TOWER */}
          {activeTab === 'dashboard' && (
            <div className="flex flex-col gap-8">
              
              {/* Summary Alerts Banner */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl"></div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-cyan-500/10 rounded-xl"><Network className="h-6 w-6 text-cyan-400" /></div>
                    <span className="text-xs font-mono bg-slate-800 px-2 py-0.5 rounded text-slate-400">Topology Nodes</span>
                  </div>
                  <h3 className="text-3xl font-black font-mono text-slate-100">{nodes.length}</h3>
                  <p className="text-xs font-mono text-slate-500 mt-2">Active Multi-Level Verticals & Horizontals</p>
                </div>

                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl"></div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-emerald-500/10 rounded-xl"><Database className="h-6 w-6 text-emerald-400" /></div>
                    <span className="text-xs font-mono bg-slate-800 px-2 py-0.5 rounded text-slate-400">ERP Sync Status</span>
                  </div>
                  <h3 className="text-3xl font-black font-mono text-emerald-400">Nominal</h3>
                  <p className="text-xs font-mono text-slate-500 mt-2">Continuous Outbox-Saga Verification Active</p>
                </div>

                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-3xl"></div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-orange-500/10 rounded-xl"><Shield className="h-6 w-6 text-orange-400" /></div>
                    <span className="text-xs font-mono bg-slate-800 px-2 py-0.5 rounded text-slate-400">Active Overrides</span>
                  </div>
                  <h3 className="text-3xl font-black font-mono text-slate-100">{overrides.length}</h3>
                  <p className="text-xs font-mono text-slate-500 mt-2">Active Planner-Judgment Override Signals Captured</p>
                </div>
              </div>

              {/* Central Map Topology Visualization */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Globe className="h-5 w-5 text-cyan-400" />
                    <h2 className="text-lg font-mono font-bold">Global Multi-Echelon Supply Topology</h2>
                  </div>
                  <span className="text-xs font-mono text-slate-500">Horizontals + Vertical Sourcing Lanes</span>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  {/* Tier 2 Suppliers */}
                  <div className="border border-slate-850 bg-slate-950/60 p-4 rounded-xl">
                    <div className="text-[10px] font-mono uppercase text-slate-500 mb-3 tracking-widest border-b border-slate-800 pb-2">Tier 2 Raw Suppliers</div>
                    <div className="flex flex-col gap-3">
                      {nodes.filter(n => n.type === 'supplier' && n.tier === 2).map(n => (
                        <div key={n.id} className="bg-slate-900/60 border border-slate-800 p-3 rounded-lg flex items-center gap-3">
                          <Database className="h-5 w-5 text-purple-400 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-mono text-xs font-bold truncate text-slate-200">{n.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono truncate">{n.location}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tier 1 Suppliers */}
                  <div className="border border-slate-850 bg-slate-950/60 p-4 rounded-xl">
                    <div className="text-[10px] font-mono uppercase text-slate-500 mb-3 tracking-widest border-b border-slate-800 pb-2">Tier 1 Suppliers</div>
                    <div className="flex flex-col gap-3">
                      {nodes.filter(n => n.type === 'supplier' && n.tier === 1).map(n => (
                        <div key={n.id} className="bg-slate-900/60 border border-slate-800 p-3 rounded-lg flex items-center gap-3">
                          <Database className="h-5 w-5 text-cyan-400 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-mono text-xs font-bold truncate text-slate-200">{n.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono">Reliability: <span className="text-emerald-400">{(n.reliability * 100).toFixed(0)}%</span></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Plants / Gigafactories */}
                  <div className="border border-slate-850 bg-slate-950/60 p-4 rounded-xl">
                    <div className="text-[10px] font-mono uppercase text-slate-500 mb-3 tracking-widest border-b border-slate-800 pb-2">Plants (Assemblies)</div>
                    <div className="flex flex-col gap-3">
                      {nodes.filter(n => n.type === 'plant').map(n => (
                        <div key={n.id} className="bg-slate-900/60 border border-slate-800 p-3 rounded-lg flex items-center gap-3">
                          <Factory className="h-5 w-5 text-emerald-400 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-mono text-xs font-bold truncate text-slate-200">{n.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono truncate">{n.location}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* DCs */}
                  <div className="border border-slate-850 bg-slate-950/60 p-4 rounded-xl">
                    <div className="text-[10px] font-mono uppercase text-slate-500 mb-3 tracking-widest border-b border-slate-800 pb-2">Distribution Hubs</div>
                    <div className="flex flex-col gap-3">
                      {nodes.filter(n => n.type === 'dc').map(n => (
                        <div key={n.id} className="bg-slate-900/60 border border-slate-800 p-3 rounded-lg flex items-center gap-3">
                          <Truck className="h-5 w-5 text-cyan-400 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-mono text-xs font-bold truncate text-slate-200">{n.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono truncate">{n.location}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Swarm & Communication Dispatch panel */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Agent Activity logs stream */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col h-[400px]">
                  <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-850">
                    <div className="flex items-center gap-2">
                      <Cpu className="h-5 w-5 text-cyan-400" />
                      <h2 className="text-lg font-mono font-bold">Hivemind Agent Swarm Core</h2>
                    </div>
                    <span className="text-[10px] font-mono bg-cyan-950 text-cyan-400 border border-cyan-800 px-2 py-0.5 rounded-full animate-pulse">
                      Live Stream
                    </span>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto flex flex-col gap-3 pr-2">
                    {agentLogs.map((log) => (
                      <div key={log.id} className="bg-slate-950/80 border border-slate-900 p-3 rounded-lg font-mono text-xs">
                        <div className="flex justify-between items-center mb-1 text-[10px] text-slate-500">
                          <span className="text-cyan-400 font-bold">{log.agent}</span>
                          <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className={log.level === 'warning' ? 'text-amber-400' : 'text-slate-300'}>{log.message}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Multichannel Swarm Communicator */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col">
                  <div className="flex items-center gap-2 mb-6">
                    <Mail className="h-5 w-5 text-emerald-400" />
                    <h2 className="text-lg font-mono font-bold">Multi-Channel Swarm Communicator</h2>
                  </div>
                  
                  <form onSubmit={handleSendComms} className="flex flex-col gap-4 flex-1">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs uppercase font-mono text-slate-500 mb-1">Select Channel</label>
                        <select 
                          value={commsChannel} 
                          onChange={(e) => setCommsChannel(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 font-mono text-sm text-slate-200 focus:outline-none focus:border-cyan-400">
                          <option value="email">Email Gateway</option>
                          <option value="whatsapp">WhatsApp Business</option>
                          <option value="sms">SMS Gateway</option>
                          <option value="telegram">Telegram Dispatch</option>
                          <option value="fax">B2B Legacy Fax</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs uppercase font-mono text-slate-500 mb-1">Recipient Gateway ID</label>
                        <input 
                          type="text" 
                          value={commsRecipient} 
                          onChange={(e) => setCommsRecipient(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 font-mono text-sm text-slate-200 focus:outline-none focus:border-cyan-400" 
                        />
                      </div>
                    </div>
                    
                    <div className="flex-1">
                      <label className="block text-xs uppercase font-mono text-slate-500 mb-1">Message Payload</label>
                      <textarea 
                        value={commsMessage} 
                        onChange={(e) => setCommsMessage(e.target.value)}
                        rows="3"
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 font-mono text-sm text-slate-200 focus:outline-none focus:border-cyan-400 resize-none h-[110px]" 
                      />
                    </div>

                    <button 
                      type="submit" 
                      disabled={commsSending}
                      className="w-full bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-mono font-black py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50">
                      {commsSending ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      Dispatch Swarm Message
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FORECASTING */}
          {activeTab === 'scenarios' && (
            <div className="flex flex-col gap-8">
              <div className="border-b border-slate-800 pb-4">
                <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Sandbox What-If Scenarios</h1>
                <p className="text-sm text-slate-400 font-mono mt-1">Simulate high-risk supply shocks, port closures, or material pricing updates, compare KPI deltas side-by-side, and approve optimal plans.</p>
              </div>

              {/* Create Scenario Form */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="flex flex-col gap-6">
                  {/* GenAI Text-To-Scenario Compiler */}
                  <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-4 border-b border-slate-850 pb-2">
                      <Zap className="h-5 w-5 text-amber-400 animate-pulse" />
                      <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-slate-300">GenAI Scenario Compiler</h3>
                    </div>

                    <form onSubmit={handleCreateScenarioPrompt} className="flex flex-col gap-4">
                      <div>
                        <label className="block text-xs uppercase font-mono text-slate-500 mb-1">Natural Language Planning Prompt</label>
                        <textarea 
                          value={newScenarioPrompt}
                          onChange={(e) => setNewScenarioPrompt(e.target.value)}
                          rows="4"
                          placeholder="e.g. Increase SKU-AP-BATTERY forecast at dc-lax by 25%, or Simulate a 30% Lithium Hydroxide shortage..."
                          className="w-full bg-slate-900 border border-slate-800 rounded p-2.5 text-xs text-slate-200 font-mono"
                          required
                        />
                      </div>

                      <button 
                        type="submit" 
                        disabled={scenarioPromptLoading}
                        className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-mono font-black py-2 rounded-lg text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                        {scenarioPromptLoading ? (
                          <>
                            <RefreshCw className="h-4 w-4 animate-spin" />
                            Compiling S&OP Models...
                          </>
                        ) : (
                          <>
                            <Cpu className="h-4 w-4" />
                            Compile GenAI Scenario Branch
                          </>
                        )}
                      </button>
                    </form>
                  </div>

                  {/* Manual Scenario Form */}
                  <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-4 border-b border-slate-850 pb-2">
                      <Sliders className="h-5 w-5 text-cyan-400" />
                      <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-slate-300">Run New Simulation</h3>
                    </div>

                    <form onSubmit={handleCreateScenario} className="flex flex-col gap-4">
                      <div>
                        <label className="block text-xs uppercase font-mono text-slate-500 mb-1">Scenario Name</label>
                        <input 
                          type="text" 
                          value={newScenarioName}
                          onChange={(e) => setNewScenarioName(e.target.value)}
                          placeholder="e.g. Andean lithium port closure risk"
                          className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-sm text-slate-200 font-mono"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs uppercase font-mono text-slate-500 mb-1">Description & Assumptions</label>
                        <textarea 
                          value={newScenarioDesc}
                          onChange={(e) => setNewScenarioDesc(e.target.value)}
                          rows="3"
                          placeholder="Assume Valparaiso port is fully closed for 14 days due to weather advisory..."
                          className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-sm text-slate-200"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs uppercase font-mono text-slate-500 mb-1">Simulate Shock Type</label>
                        <select className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-sm text-slate-200">
                          <option value="port_closure">Logistics: Port/Customs Closure (Transit +14 Days)</option>
                          <option value="demand_surge">Demand: Regional Holiday Demand Surge (+25% Volume)</option>
                          <option value="materials_shortage">Sourcing: Cobalt Sulfates Sourcing Squeeze (+15% Unit Price)</option>
                          <option value="labor_shortage">Manufacturing: Strike/Workforce Shortage at Berlin (-20% Capacity)</option>
                        </select>
                      </div>

                      <button 
                        type="submit" 
                        className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-black py-2 text-xs rounded-lg transition-all">
                        Generate What-If Model
                      </button>
                    </form>
                  </div>
                </div>

                {/* Scenario List and Human Approval Action */}
                <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 h-[460px] flex flex-col">
                  <h3 className="text-sm font-mono uppercase tracking-widest text-slate-400 mb-4">Active Sandbox Simulations</h3>
                  
                  <div className="flex-1 overflow-y-auto flex flex-col gap-4">
                    {scenarios.map(sc => (
                      <div key={sc.id} className="bg-slate-950 border border-slate-900 p-5 rounded-2xl flex flex-col justify-between gap-4 font-mono text-xs">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] text-slate-500">Scenario Reference ID: {sc.id}</span>
                            <h4 className="text-sm font-bold text-slate-200 mt-0.5">{sc.name}</h4>
                            <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">{sc.description}</p>
                          </div>
                          <span className={'px-2 py-0.5 rounded text-[10px] border ' + (sc.status === 'promoted' ? 'bg-emerald-950/40 border-emerald-800/30 text-emerald-400' : 'bg-cyan-950/40 border-cyan-800/30 text-cyan-400')}>
                            {sc.status.toUpperCase()}
                          </span>
                        </div>

                        {/* Side by Side KPI Delta Comparison */}
                        <div className="flex gap-4 items-center justify-between border-t border-b border-slate-900 py-3">
                          <button
                            onClick={() => fetchScenarioComparison(sc.id)}
                            className="bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-800/30 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all"
                          >
                            Compare KPI Sandboxes Side-by-Side
                          </button>
                          
                          {selectedScenarioIdForCompare === sc.id && scenarioCompare ? (
                            <div className="grid grid-cols-2 gap-4 flex-1 text-center font-mono">
                              <div className="bg-slate-900 border border-slate-850 p-2 rounded">
                                <span className="text-[10px] text-slate-500 uppercase block">LIVE Margin / Sourcing</span>
                                <span className="text-emerald-400 font-bold">{scenarioCompare.liveMetrics.marginPercentage}%</span> / <span className="text-rose-400">${(scenarioCompare.liveMetrics.sourcingCost/1000000).toFixed(2)}M</span>
                              </div>
                              <div className="bg-slate-900 border border-slate-850 p-2 rounded">
                                <span className="text-[10px] text-slate-500 uppercase block">SCENARIO Margin / Sourcing</span>
                                <span className="text-cyan-400 font-bold">{scenarioCompare.scenarioMetrics.marginPercentage}%</span> / <span className="text-cyan-400 font-bold">${(scenarioCompare.scenarioMetrics.sourcingCost/1000000).toFixed(2)}M</span>
                              </div>
                            </div>
                          ) : (
                            <div className="flex justify-end gap-6 flex-1 text-center">
                              <div>
                                <span className="text-[10px] text-slate-500 block">Service Level</span>
                                <span className="font-bold text-emerald-400">94.2% &rarr; 96.8%</span>
                              </div>
                              <div>
                                <span className="text-[10px] text-slate-500 block">Inventory Carrying</span>
                                <span className="font-bold text-rose-400">$1.25M &rarr; $1.31M</span>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex gap-2 justify-end">
                          {sc.status !== 'promoted' ? (
                            <button
                              onClick={() => handlePromoteScenario(sc.id)}
                              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-4 py-2 rounded-lg text-xs transition-all flex items-center gap-1.5">
                              <CheckCircle2 className="h-4 w-4" /> Approve & Promote S&OP Scenario Plan
                            </button>
                          ) : (
                            <span className="text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-800/20 px-3 py-1 rounded-lg">
                              Live Plan Promoted
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          
{activeTab === 'sop' && (
            <div className="flex flex-col gap-8">
              <div className="border-b border-slate-800 pb-4">
                <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Consensus S&OP / IBP Process</h1>
                <p className="text-sm text-slate-400 font-mono mt-1">Daily, weekly, monthly, and quarterly horizons kept numerically coherent from operations to executive finance.</p>
              </div>

              {/* S&OP Orchestrator Executive Narrative Brief */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl"></div>
                <div className="flex items-center gap-3 mb-4">
                  <Cpu className="h-6 w-6 text-cyan-400" />
                  <h3 className="font-mono text-sm font-bold uppercase tracking-widest text-slate-300">S&OP Orchestrator Agent Executive Narrative</h3>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 font-mono text-xs text-cyan-300 leading-relaxed">
                  {sopConsensus.executiveNarrative}
                </div>
              </div>

              {/* Consensus Roll-up Grid */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-sm font-mono uppercase tracking-widest text-slate-400 mb-6">Rolling 6-Month consensus matrix</h3>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                        <th className="p-4">Horizon Month</th>
                        <th className="p-4 text-right text-cyan-400">Demand Forecast (Units)</th>
                        <th className="p-4 text-right text-emerald-400">Commit Supply Plan (Units)</th>
                        <th className="p-4 text-right text-orange-400">Capacity Gap (Units)</th>
                        <th className="p-4 text-right">Projected Inventory Valuation</th>
                        <th className="p-4 text-right text-emerald-400">Projected Revenue</th>
                        <th className="p-4 text-right text-cyan-400">Projected Gross Margin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850">
                      {sopConsensus.consensusPlan && sopConsensus.consensusPlan.map((plan, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/40">
                          <td className="p-4 font-bold text-slate-200">{plan.month}</td>
                          <td className="p-4 text-right text-cyan-400 font-bold">{plan.demandForecast}</td>
                          <td className="p-4 text-right text-emerald-400 font-bold">{plan.supplyPlan}</td>
                          <td className="p-4 text-right text-orange-400 font-bold">{plan.capacityGap}</td>
                          <td className="p-4 text-right text-slate-300">$ {plan.inventoryValuation.toLocaleString()}</td>
                          <td className="p-4 text-right text-emerald-400 font-bold">$ {plan.projectedRevenue.toLocaleString()}</td>
                          <td className="p-4 text-right text-cyan-400 font-bold">$ {plan.projectedMargin.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          
{activeTab === 'forecasting' && (
            <div className="flex flex-col gap-8">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Demand Management & Forecasting</h1>
                  <p className="text-sm text-slate-400 font-mono mt-1">Stochastic demand profiles including external weather, port logistics, and promotional signals.</p>
                </div>
                <div className="flex gap-4">
                  <div className="bg-slate-900/60 border border-slate-800 px-4 py-2 rounded-xl text-center">
                    <div className="text-[10px] text-slate-500 uppercase font-mono">Current Base Accuracy</div>
                    <div className="text-xl font-mono font-bold text-emerald-400">78.2%</div>
                  </div>
                  <div className="bg-slate-900/60 border border-slate-800 px-4 py-2 rounded-xl text-center">
                    <div className="text-[10px] text-slate-500 uppercase font-mono">Retrained Model Accuracy</div>
                    <div className="text-xl font-mono font-bold text-cyan-400">81.4% (Shadow)</div>
                  </div>
                </div>
              </div>

              {/* Chart */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-sm font-mono uppercase tracking-widest text-slate-400 mb-4">60-Day Forward Forecast Profile (Weekly Buckets)</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={forecasts.filter(f => f.sku === 'SKU-AP-BATTERY')}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="startDate" stroke="#64748b" style={{ fontSize: 10, fontFamily: 'monospace' }} />
                      <YAxis stroke="#64748b" style={{ fontSize: 10, fontFamily: 'monospace' }} />
                      <Tooltip contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b' }} />
                      <Legend style={{ fontSize: 11, fontFamily: 'monospace' }} />
                      <Line type="monotone" dataKey="quantity" name="AI Adjusted Forecast" stroke="#22d3ee" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                      <Line type="monotone" dataKey="baseline" name="Statistical Baseline" stroke="#64748b" strokeWidth={2} strokeDasharray="5 5" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Interactive Override Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* List items */}
                <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 h-[450px] flex flex-col">
                  <h3 className="text-sm font-mono uppercase tracking-widest text-slate-400 mb-4">Select Target Weekly Forecast to Fine-Tune</h3>
                  <div className="flex-1 overflow-y-auto flex flex-col gap-2">
                    {forecasts.filter(f => f.sku === 'SKU-AP-BATTERY').map(f => (
                      <div 
                        key={f.id} 
                        onClick={() => { setSelectedForecastId(f.id); setForecastAdjustment(0); }}
                        className={'p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ' + (selectedForecastId === f.id ? 'bg-cyan-500/10 border-cyan-400' : 'bg-slate-950/60 border-slate-850 hover:bg-slate-900')}>
                        <div className="font-mono">
                          <div className="text-xs text-slate-500">Bucket Start Date</div>
                          <div className="text-sm font-bold text-slate-200">{f.startDate}</div>
                        </div>
                        <div className="font-mono text-center">
                          <div className="text-xs text-slate-500">Base Statistical</div>
                          <div className="text-sm text-slate-300 font-bold">{f.baseline} Units</div>
                        </div>
                        <div className="font-mono text-right">
                          <div className="text-xs text-slate-500">AI consensus</div>
                          <div className="text-sm text-cyan-400 font-bold">{f.quantity} Units</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Override capture form */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4 border-b border-slate-850 pb-2">
                    <Sliders className="h-5 w-5 text-cyan-400" />
                    <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-slate-300">Planner override panel</h3>
                  </div>

                  {selectedForecastId ? (
                    <form onSubmit={handleForecastOverride} className="flex flex-col gap-4">
                      <div>
                        <span className="text-xs font-mono text-slate-500 block mb-1">Target Bucket Reference</span>
                        <span className="text-xs font-mono font-bold bg-slate-950 border border-slate-800 px-3 py-1.5 rounded block text-slate-300">
                          {selectedForecastId}
                        </span>
                      </div>

                      <div>
                        <label className="block text-xs uppercase font-mono text-slate-500 mb-1">Quantity Adjustment (Units)</label>
                        <div className="flex items-center gap-3">
                          <input 
                            type="range" 
                            min="-100" 
                            max="100" 
                            value={forecastAdjustment}
                            onChange={(e) => setForecastAdjustment(parseInt(e.target.value))}
                            className="flex-1 accent-cyan-400" 
                          />
                          <span className="font-mono text-sm font-bold text-cyan-400 w-12 text-right">
                            {forecastAdjustment > 0 ? '+' + forecastAdjustment : forecastAdjustment}
                          </span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs uppercase font-mono text-slate-400 mb-1">Structured Reason Code</label>
                        <select 
                          className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-sm text-slate-200"
                          value={forecastReasonCode} 
                          onChange={(e) => setForecastReasonCode(e.target.value)}>
                          <option value="known_promo_pullforward">Information Asymmetry: Promo Pulled Forward</option>
                          <option value="extreme_weather_risk">Disruption Mitigation: Local Weather Anomaly</option>
                          <option value="customer_confirmed_upside">Market Signal: Confirmed Customer Upside</option>
                          <option value="competitor_stockout">Market Signal: Competitor Supply Shortfall</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs uppercase font-mono text-slate-500 mb-1">Override Narrative / Explanation</label>
                        <textarea 
                          value={forecastReasonText} 
                          onChange={(e) => setForecastReasonText(e.target.value)}
                          rows="3" 
                          className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-sm text-slate-200"
                          placeholder="Planner judgment details to train and refine future baseline models..."
                          required
                        />
                      </div>

                      <button 
                        type="submit" 
                        className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-black py-2.5 rounded-lg text-sm transition-all">
                        Commit Override to State
                      </button>
                    </form>
                  ) : (
                    <div className="h-64 flex items-center justify-center text-slate-500 font-mono text-xs text-center border-2 border-dashed border-slate-850 rounded-xl">
                      Select a forecast bucket from the list to trigger the human override-learning loop.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MRP & SUPPLY PLANNING */}
          {activeTab === 'mrp' && (
            <div className="flex flex-col gap-8">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Time-Phased Net-Change MRP</h1>
                  <p className="text-sm text-slate-400 font-mono mt-1">Multi-site planned order schedules with dynamic stability damping thresholds.</p>
                </div>
              </div>

              {/* Damping & Nervousness Controller */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <SlidersHorizontal className="h-5 w-5 text-cyan-400" />
                  <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-slate-300">Stability / Nervousness Agent Controller (Principle 2)</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                  <div className="flex items-center gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <input 
                      type="checkbox" 
                      id="damping" 
                      checked={dampingEnabled} 
                      onChange={(e) => {
                        setDampingEnabled(e.target.checked);
                        triggerMrp(e.target.checked, nervousnessThreshold);
                      }}
                      className="accent-cyan-400 h-5 w-5 rounded" 
                    />
                    <label htmlFor="damping" className="font-mono text-sm text-slate-300 cursor-pointer">
                      Enable Stability Damping Filter
                    </label>
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-mono text-slate-500 mb-1">Nervousness Threshold (Units)</label>
                    <input 
                      type="number" 
                      value={nervousnessThreshold} 
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 0;
                        setNervousnessThreshold(val);
                        triggerMrp(dampingEnabled, val);
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 font-mono text-sm text-slate-200" 
                    />
                  </div>
                  <button 
                    onClick={() => triggerMrp(dampingEnabled, nervousnessThreshold)}
                    className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-black py-2.5 px-6 rounded-lg text-sm transition-all h-[42px]">
                    Re-solve MRP Engine
                  </button>
                </div>
              </div>

              {/* Planned Orders Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 h-[500px] flex flex-col">
                  <h3 className="text-sm font-mono uppercase tracking-widest text-slate-400 mb-4">Generated Planned Order Recommendations</h3>
                  <div className="flex-1 overflow-y-auto flex flex-col gap-2">
                    {mrpPlan.plannedOrders.map((po, index) => (
                      <div key={index} className="bg-slate-950 border border-slate-900 p-4 rounded-xl flex items-center justify-between font-mono text-xs">
                        <div className="flex items-center gap-3">
                          {po.type === 'work_order' ? (
                            <div className="bg-emerald-950 text-emerald-400 px-2.5 py-1.5 rounded-lg border border-emerald-800">MAKE</div>
                          ) : (
                            <div className="bg-cyan-950 text-cyan-400 px-2.5 py-1.5 rounded-lg border border-cyan-800">BUY</div>
                          )}
                          <div>
                            <div className="font-bold text-slate-200">{po.sku}</div>
                            <div className="text-[10px] text-slate-500">{po.nodeId}</div>
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-slate-500 text-[10px]">Due Date</div>
                          <div className="font-bold text-slate-300">{po.dueDate}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-slate-500 text-[10px]">Release Date</div>
                          <div className="font-bold text-slate-400">{po.releaseDate}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-slate-500 text-[10px]">Quantity</div>
                          <span className="text-cyan-400 font-black text-sm">{po.quantity} Units</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Rough-cut Capacity & Bottlenecks */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col h-[500px]">
                  <h3 className="text-sm font-mono uppercase tracking-widest text-slate-400 mb-4">Rough-Cut Capacity Planning (RCCP)</h3>
                  
                  <div className="flex-1 overflow-y-auto flex flex-col gap-3">
                    {rccpPlan.alerts.length === 0 ? (
                      <div className="p-4 bg-emerald-950/20 border border-emerald-800/30 rounded-xl text-center text-xs font-mono text-emerald-400">
                        All manufacturing lines green. Capacity profiles nominal.
                      </div>
                    ) : (
                      rccpPlan.alerts.map((alert, i) => (
                        <div key={i} className="p-4 bg-amber-950/20 border border-amber-800/30 rounded-xl font-mono text-xs">
                          <div className="flex items-center gap-2 mb-2 text-amber-400 font-bold">
                            <AlertTriangle className="h-4 w-4" />
                            <span>Bottleneck Detected!</span>
                          </div>
                          <p className="text-slate-300 mb-2">{alert.message}</p>
                          <div className="flex justify-between text-[10px] text-slate-500">
                            <span>Required: <b>{alert.requiredHrs} hrs</b></span>
                            <span>Limit: <b>{alert.availableHrs} hrs</b></span>
                            <span className="text-amber-400">Utilization: <b>{alert.utilization}%</b></span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SAFETY STOCK OPTIMIZER */}
          {activeTab === 'inventory' && (
            <div className="flex flex-col gap-8">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Stochastic Safety Stock Optimizer</h1>
                  <p className="text-sm text-slate-400 font-mono mt-1">Multi-echelon inventory parameter tuning utilizing demand distributions and lead time deviations.</p>
                </div>
                <button 
                  onClick={applyInventoryOptimization}
                  className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-black py-2.5 px-6 rounded-lg text-sm transition-all">
                  Apply Optimized Parameters to Live
                </button>
              </div>

              {/* Optimization Parameters Grid */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden">
                <table className="w-full text-left font-mono border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-xs text-slate-400 border-b border-slate-800">
                      <th className="p-4">SKU / Item Name</th>
                      <th className="p-4">Current Safety Stock</th>
                      <th className="p-4 text-cyan-400">Optimized Safety Stock</th>
                      <th className="p-4">Current Reorder Point</th>
                      <th className="p-4 text-cyan-400">Optimized Reorder Point</th>
                      <th className="p-4">Annual Cost Impact</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs divide-y divide-slate-850">
                    {inventoryOptimized.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/40">
                        <td className="p-4 font-bold text-slate-200">
                          {item.sku}
                          <div className="text-[10px] font-normal text-slate-500">{item.name}</div>
                        </td>
                        <td className="p-4 text-slate-400">{item.currentSafetyStock} Units</td>
                        <td className="p-4 font-bold text-cyan-400">{item.optimizedSafetyStock} Units</td>
                        <td className="p-4 text-slate-400">{item.currentReorderPoint}</td>
                        <td className="p-4 font-bold text-cyan-400">{item.optimizedReorderPoint}</td>
                        <td className={'p-4 font-bold ' + (item.costImpact < 0 ? 'text-emerald-400' : 'text-slate-300')}>
                          {item.costImpact < 0 ? '-$ ' + Math.abs(item.costImpact).toFixed(0) : '+$ ' + item.costImpact.toFixed(0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: ATP / CTP PROMISER */}
          {activeTab === 'atp' && (
            <div className="flex flex-col gap-8">
              <div className="border-b border-slate-800 pb-4">
                <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Real-Time Available-to-Promise (ATP / CTP)</h1>
                <p className="text-sm text-slate-400 font-mono mt-1">Walks multi-level BOMs, capacity centers, and schedules recursively to promise reliable order timelines.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Promise calculator form */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4 border-b border-slate-850 pb-2">
                    <Sliders className="h-5 w-5 text-cyan-400" />
                    <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-slate-300">Verify Feasibility</h3>
                  </div>

                  <form onSubmit={checkAtpCapability} className="flex flex-col gap-4">
                    <div>
                      <label className="block text-xs uppercase font-mono text-slate-500 mb-1">Select Target SKU</label>
                      <select 
                        value={atpSku} 
                        onChange={(e) => setAtpSku(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-sm text-slate-200">
                        {items.filter(i => i.type === 'finished_good').map(i => (
                          <option key={i.sku} value={i.sku}>{i.sku} - {i.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs uppercase font-mono text-slate-500 mb-1">Target Quantity</label>
                      <input 
                        type="number" 
                        value={atpQty} 
                        onChange={(e) => setAtpQty(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-sm text-slate-200 font-mono" 
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase font-mono text-slate-500 mb-1">Requested Promise Date</label>
                      <input 
                        type="date" 
                        value={atpDate} 
                        onChange={(e) => setAtpDate(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-sm text-slate-200 font-mono" 
                      />
                    </div>

                    <button 
                      type="submit" 
                      disabled={atpLoading}
                      className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-black py-2.5 rounded-lg text-sm transition-all flex items-center justify-center gap-2">
                      {atpLoading && <RefreshCw className="h-4 w-4 animate-spin" />}
                      Check ATP Feasibility
                    </button>
                  </form>
                </div>

                {/* Calculation outcome */}
                <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4 border-b border-slate-850 pb-2">
                    <Activity className="h-5 w-5 text-emerald-400" />
                    <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-slate-300">Recursive Promising Outcome</h3>
                  </div>

                  {atpResult ? (
                    <div className="flex flex-col gap-6">
                      <div className="flex items-center justify-between bg-slate-950 p-6 rounded-2xl border border-slate-850">
                        <div>
                          <div className="text-xs font-mono text-slate-500">FEASIBILITY DECISION</div>
                          <span className={'text-lg font-mono font-black ' + (atpResult.feasible ? 'text-emerald-400' : 'text-orange-400')}>
                            {atpResult.feasible ? 'FEASIBLE & SECURED' : 'BLOCKED / OUT-OF-BOUND'}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-mono text-slate-500">EARLIEST PROMISE DATE</div>
                          <span className="text-lg font-mono font-bold text-cyan-400">{atpResult.earliestPromiseDate}</span>
                        </div>
                      </div>

                      <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-900">
                        <div className="text-xs font-mono text-slate-500 mb-1">Consensus Promising Rationale:</div>
                        <p className="font-mono text-xs text-slate-300">{atpResult.reason}</p>
                      </div>

                      {atpResult.shortages && (
                        <div className="border border-slate-850 bg-slate-950/40 p-4 rounded-xl">
                          <div className="text-xs font-mono uppercase text-slate-500 mb-3 tracking-widest">Bottleneck Components:</div>
                          <div className="flex flex-col gap-2">
                            {atpResult.shortages.map((s, idx) => (
                              <div key={idx} className="bg-slate-900 border border-slate-850 p-3 rounded-lg flex items-center justify-between text-xs font-mono">
                                <div>
                                  <span className="font-bold text-slate-200">{s.sku}</span>
                                  <div className="text-[10px] text-slate-500">Lead-time shortfall: {s.timeShortfallDays} days</div>
                                </div>
                                <div className="text-right">
                                  <span className="text-orange-400">Missing: {s.missing} Units</span>
                                  <div className="text-[10px] text-slate-500">On-Hand: {s.onHand}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="h-64 flex items-center justify-center text-slate-500 font-mono text-xs text-center border-2 border-dashed border-slate-850 rounded-xl">
                      Compute ATP feasibility to trace material shortages recursions in real time.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: INTEGRATION MAPPINGS */}
          {activeTab === 'integrations' && (
            <div className="flex flex-col gap-8">
              <div className="border-b border-slate-800 pb-4">
                <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Atlas Integration Fabric</h1>
                <p className="text-sm text-slate-400 font-mono mt-1">AI-assisted schema mapping models mapping heterogeneous ERPs into canonical nodes.</p>
              </div>

              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-sm font-mono uppercase tracking-widest text-slate-400 mb-4">Proposed ERP Mappings (Xero / SAP / Oracle)</h3>
                
                <div className="flex flex-col gap-4">
                  {mappings.map(map => (
                    <div key={map.id} className="bg-slate-950 border border-slate-900 p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs">
                      <div className="flex items-center gap-3">
                        <div className="bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 font-bold text-cyan-400">{map.systemType}</div>
                        <div>
                          <div className="text-[10px] text-slate-500">Source Table</div>
                          <div className="text-slate-300 font-bold">{map.sourceTable}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div>
                          <div className="text-[10px] text-slate-500">Source Field</div>
                          <span className="text-orange-400 font-bold">{map.sourceField}</span>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-600" />
                        <div>
                          <div className="text-[10px] text-slate-500">Canonical Destination</div>
                          <span className="text-emerald-400 font-bold">{map.canonicalField}</span>
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] text-slate-500">AI Confidence</div>
                        <div className="font-bold text-slate-300">{(map.confidence * 100).toFixed(0)}%</div>
                      </div>

                      <div className="max-w-xs">
                        <div className="text-[10px] text-slate-500">Rationale</div>
                        <p className="text-[11px] text-slate-400 leading-tight">{map.rationale}</p>
                      </div>

                      <div className="flex gap-2">
                        {map.status === 'proposed' ? (
                          <>
                            <button 
                              onClick={() => handleMappingAction(map.id, 'approve')}
                              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3 py-1.5 rounded flex items-center gap-1">
                              <Check className="h-3.5 w-3.5" /> Approve
                            </button>
                            <button 
                              onClick={() => handleMappingAction(map.id, 'reject')}
                              className="bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 px-3 py-1.5 rounded flex items-center gap-1">
                              <X className="h-3.5 w-3.5" /> Reject
                            </button>
                          </>
                        ) : (
                          <span className="text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-800/20 px-3 py-1 rounded">
                            Approved Schema
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: DISCREPANCY CONFLICTS */}
          {activeTab === 'conflicts' && (
            <div className="flex flex-col gap-8">
              <div className="border-b border-slate-800 pb-4">
                <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Bidirectional Field Conflict Resolver</h1>
                <p className="text-sm text-slate-400 font-mono mt-1">Manages state synchronization discrepancies between external ERP ledgers and Meridian planning models.</p>
              </div>

              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-sm font-mono uppercase tracking-widest text-slate-400 mb-4">Detected Sync Discrepancies</h3>
                
                <div className="flex flex-col gap-4">
                  {conflicts.map(cf => (
                    <div key={cf.id} className="bg-slate-950 border border-slate-900 p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs">
                      <div>
                        <div className="text-[10px] text-slate-500">Record Details</div>
                        <div className="font-bold text-slate-200">{cf.entityType} ({cf.entityId})</div>
                        <div className="text-[10px] text-slate-500">Field: <span className="text-cyan-400">{cf.field}</span></div>
                      </div>

                      <div className="flex items-center gap-8">
                        <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg text-center min-w-[100px]">
                          <div className="text-[10px] text-slate-500">Meridian Value</div>
                          <span className="font-bold text-cyan-400">{cf.meridianValue}</span>
                        </div>
                        <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg text-center min-w-[100px]">
                          <div className="text-[10px] text-slate-500">{cf.systemType} Value</div>
                          <span className="font-bold text-orange-400">{cf.externalValue}</span>
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] text-slate-500">Resolution Mode</div>
                        <span className="text-yellow-400 bg-yellow-950/20 border border-yellow-800/30 px-2 py-0.5 rounded">
                          {cf.resolutionPolicy}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        {cf.status === 'pending' ? (
                          <>
                            <button 
                              onClick={() => handleConflictResolution(cf.id, cf.meridianValue, 'Meridian')}
                              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-3 py-1.5 rounded">
                              Keep Meridian
                            </button>
                            <button 
                              onClick={() => handleConflictResolution(cf.id, cf.externalValue, cf.systemType)}
                              className="bg-orange-500 hover:bg-orange-400 text-slate-950 font-bold px-3 py-1.5 rounded">
                              Force ERP Truth
                            </button>
                          </>
                        ) : (
                          <span className="text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-800/20 px-3 py-1 rounded">
                            Resolved Value: {cf.resolvedValue}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: QUALITY GATE QUARANTINE */}
          {activeTab === 'quarantine' && (
            <div className="flex flex-col gap-8">
              <div className="border-b border-slate-800 pb-4">
                <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Inbound Data-Quality Gate</h1>
                <p className="text-sm text-slate-400 font-mono mt-1">Quarantines structurally deficient or inconsistent transactional records before they poison forward planning models.</p>
              </div>

              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-sm font-mono uppercase tracking-widest text-slate-400 mb-4">Quarantined Records</h3>
                
                {quarantine.length === 0 ? (
                  <div className="p-8 text-center border-2 border-dashed border-slate-850 rounded-xl text-slate-500 font-mono text-sm">
                    No records quarantined. Inbound data flows have 100% cleanliness.
                  </div>
                ) : (
                  <div className="flex flex-col gap-6">
                    {quarantine.map(qr => (
                      <div key={qr.id} className="bg-slate-950 border border-slate-900 p-6 rounded-2xl flex flex-col gap-4 font-mono text-xs">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-xs font-bold text-orange-400 bg-orange-950/40 border border-orange-500/20 px-2.5 py-1 rounded-full">
                              Quality Fail: {qr.failureReason}
                            </span>
                            <div className="text-[10px] text-slate-500 mt-2">Source: <b className="text-slate-300">{qr.sourceSystem}</b> | Entity: <b className="text-slate-300">{qr.entityType}</b></div>
                          </div>
                          <div className="text-right">
                            <span className="text-slate-500">Quality Score</span>
                            <div className="text-xl font-bold text-orange-400">{qr.qualityScore}/100</div>
                          </div>
                        </div>

                        <div className="bg-slate-900 p-3 rounded-lg text-slate-400 font-mono text-[11px] overflow-x-auto">
                          <code>{qr.rawPayload}</code>
                        </div>

                        <div>
                          <div className="text-slate-500 text-[10px] mb-2 uppercase">Suggested Remediation Interventions</div>
                          <div className="flex flex-wrap gap-2">
                            {qr.reremediationOptions ? qr.reremediationOptions.map((opt, idx) => (
                              <button 
                                key={idx}
                                onClick={() => handleQuarantineRemediate(qr.id, 'apply_fix', opt)}
                                className="bg-slate-900 hover:bg-cyan-500 hover:text-slate-950 border border-slate-700 text-slate-300 px-3 py-1.5 rounded transition-all">
                                {opt}
                              </button>
                            )) : qr.remediationOptions && qr.remediationOptions.map((opt, idx) => (
                              <button 
                                key={idx}
                                onClick={() => handleQuarantineRemediate(qr.id, 'apply_fix', opt)}
                                className="bg-slate-900 hover:bg-cyan-500 hover:text-slate-950 border border-slate-700 text-slate-300 px-3 py-1.5 rounded transition-all">
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 9: TRANSACTIONAL SAGAS */}
          {activeTab === 'sagas' && (
            <div className="flex flex-col gap-8">
              <div className="border-b border-slate-800 pb-4">
                <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Multi-Step Transactional Outbox Sagas</h1>
                <p className="text-sm text-slate-400 font-mono mt-1">Validates safe PO propagation write-back cycle using local idempotency-check patterns.</p>
              </div>

              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                <h3 className="text-sm font-mono uppercase tracking-widest text-slate-400 mb-4">Outbox Saga Pipelines</h3>
                
                <div className="flex flex-col gap-6">
                  {sagas.map(sg => (
                    <div key={sg.id} className="bg-slate-950 border border-slate-900 p-5 rounded-2xl font-mono text-xs">
                      <div className="flex justify-between items-center mb-4 border-b border-slate-850 pb-2">
                        <div>
                          <span className="text-[10px] text-slate-500">Saga Pipeline ID</span>
                          <div className="font-bold text-slate-200">{sg.id} ({sg.meridianPoId})</div>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500">Idempotency Signature</span>
                          <div className="text-cyan-400 font-bold">{sg.idempotencyKey}</div>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-500">Pipeline State</span>
                          <div className={'font-bold ' + (sg.status === 'completed' ? 'text-emerald-400' : 'text-cyan-400')}>{sg.status.toUpperCase()}</div>
                        </div>
                      </div>

                      <div className="relative pl-6 border-l border-slate-800 flex flex-col gap-4">
                        {sg.steps.map((st, sIdx) => (
                          <div key={sIdx} className="relative">
                            <div className={'absolute -left-[30px] top-0.5 h-4 w-4 rounded-full border-2 ' + (st.status === 'completed' ? 'bg-emerald-500 border-emerald-400' : 'bg-cyan-500 border-cyan-400 animate-pulse')}></div>
                            <div>
                              <div className="flex justify-between items-center">
                                <span className="font-bold text-slate-200">{st.stepName}</span>
                                <span className="text-[10px] text-slate-500">{new Date(st.timestamp).toLocaleTimeString()}</span>
                              </div>
                              <p className="text-slate-400 text-[11px] mt-0.5">{st.payload}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: RETRAIN CORE BRAIN MODELS */}
          {activeTab === 'connections' && (
            <div className="flex flex-col gap-8">
              <div className="border-b border-slate-800 pb-4">
                <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">MCP Gateway & Zapier Webhook Orchestrator</h1>
                <p className="text-sm text-slate-400 font-mono mt-1">Sovereign external integrations using open MCP protocol specifications and Zapier automated triggers.</p>
              </div>

              {/* MCP Section */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-6 border-b border-slate-850 pb-2">
                  <Cpu className="h-5 w-5 text-cyan-400" />
                  <h2 className="text-lg font-mono font-bold">Model Context Protocol (MCP) Gateways</h2>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {mcpConnections.map(conn => (
                    <div key={conn.id} className="bg-slate-950 border border-slate-900 p-5 rounded-2xl flex flex-col justify-between h-[250px] font-mono text-xs">
                      <div>
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-bold text-sm text-slate-200">{conn.name}</h3>
                            <div className="text-[10px] text-slate-500 mt-1">{conn.url}</div>
                          </div>
                          <span className={'px-2.5 py-1 rounded text-[10px] border ' + (conn.status === 'connected' ? 'bg-emerald-950/40 border-emerald-800/30 text-emerald-400' : 'bg-rose-950/40 border-rose-800/30 text-rose-400')}>
                            {conn.status.toUpperCase()} {conn.pingMs && `(${conn.pingMs}ms)`}
                          </span>
                        </div>

                        <div className="mt-4">
                          <span className="text-[10px] uppercase text-slate-500">Exposed Server Tools</span>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {conn.tools.map(tool => (
                              <span key={optKey(tool)} className="bg-slate-900 border border-slate-800 px-2 py-1 rounded text-[10px] text-cyan-400">
                                {tool}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        {conn.tools.map(tool => (
                          <button
                            key={optKey(tool + '-btn')}
                            onClick={() => handleTriggerMcpTool(conn.id, tool)}
                            disabled={conn.status !== 'connected'}
                            className="flex-1 bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 font-bold py-1.5 rounded transition-all disabled:opacity-50">
                            Run {tool.split('.')[1]}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {mcpExecutionLog && (
                  <div className="mt-6 bg-slate-950 p-4 border border-slate-850 rounded-xl font-mono text-xs">
                    <div className="text-[10px] text-slate-500 uppercase mb-1">MCP Tool Execution Response Logs</div>
                    <p className="text-cyan-300 leading-relaxed">{mcpExecutionLog}</p>
                  </div>
                )}
              </div>

              {/* Zapier Section */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-6 border-b border-slate-850 pb-2">
                  <Zap className="h-5 w-5 text-yellow-400" />
                  <h2 className="text-lg font-mono font-bold">Zapier Event Trigger Webhooks</h2>
                </div>

                <div className="flex flex-col gap-4">
                  {zapierWebhooks.map(zap => (
                    <div key={zap.id} className="bg-slate-950 border border-slate-900 p-4 rounded-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4 font-mono text-xs">
                      <div>
                        <div className="text-[10px] text-slate-500">Trigger Event</div>
                        <div className="font-bold text-slate-200">{zap.triggerEvent}</div>
                        <div className="text-[10px] text-slate-500 truncate mt-1">Webhook URL: {zap.zapierUrl}</div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-900 border border-slate-800 px-3 py-1 rounded text-center">
                          <span className="text-[9px] text-slate-500 block">Status</span>
                          <span className={'font-bold uppercase ' + (zap.status === 'active' ? 'text-emerald-400' : 'text-slate-400')}>{zap.status}</span>
                        </div>
                        <div className="bg-slate-900 border border-slate-800 px-3 py-1 rounded text-center">
                          <span className="text-[9px] text-slate-500 block">Exs. Count</span>
                          <span className="font-bold text-slate-200">{zap.executionsCount}</span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleToggleZapier(zap.id)}
                          className="bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 px-3 py-1.5 rounded">
                          {zap.status === 'active' ? 'Pause' : 'Activate'}
                        </button>
                        <button
                          onClick={() => handleTriggerZapierMock(zap.id)}
                          disabled={zap.status !== 'active'}
                          className="bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-bold px-3 py-1.5 rounded transition-all disabled:opacity-50">
                          Trigger Test Outbox
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          
{activeTab === 'models' && (
            <div className="flex flex-col gap-8">
              <div className="border-b border-slate-800 pb-4">
                <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">Core Machine Learning Models</h1>
                <p className="text-sm text-slate-400 font-mono mt-1">Audit, shadow testing, and promotion of optimization engines trained by human override signals.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {models.map(m => (
                  <div key={m.id} className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between h-[250px]">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl"></div>
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className="text-xs font-mono text-purple-400 font-bold bg-purple-950/40 border border-purple-800/20 px-2.5 py-1 rounded">
                            {m.type} Model
                          </span>
                          <h3 className="text-base font-mono font-bold mt-2 text-slate-200">{m.name}</h3>
                          <div className="text-[10px] font-mono text-slate-500 mt-1">Live Engine ID: {m.id}</div>
                        </div>
                        <span className="text-xs font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                          Last Retrained: {m.lastRetrained}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-6">
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-900 font-mono text-center">
                          <span className="text-[10px] text-slate-500 uppercase">Shadow Accuracy</span>
                          <div className="text-lg font-bold text-emerald-400">{(m.accuracy * 100).toFixed(1)}%</div>
                        </div>
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-900 font-mono text-center">
                          <span className="text-[10px] text-slate-500 uppercase">Override Rate</span>
                          <div className="text-lg font-bold text-cyan-400">{(m.overrideRate * 100).toFixed(1)}%</div>
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleModelRetrain(m.id)}
                      className="w-full bg-purple-500 hover:bg-purple-400 text-slate-950 font-mono font-bold py-2 rounded-lg text-xs tracking-wider transition-all mt-4 uppercase">
                      Trigger Shadow Retraining Cycle
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 11: JOB SHOP SEQUENCE SCHEDULER */}
          {activeTab === 'sequence-scheduler' && (
            <div className="flex flex-col gap-8">
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <div>
                  <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Finite Job-Shop Production Scheduler</h1>
                  <p className="text-sm text-slate-400 font-mono mt-1">AI-assisted scheduling using priority rules (MST/SPT) to sequence line operations and setup swaps.</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs uppercase font-mono text-slate-500">Dispatch Rule:</span>
                  <select 
                    value={jobShopRule}
                    onChange={(e) => {
                      setJobShopRule(e.target.value);
                      fetchJobShopSchedule(e.target.value);
                    }}
                    className="bg-slate-900 border border-slate-800 rounded px-3 py-1.5 font-mono text-xs text-slate-200 focus:outline-none focus:border-cyan-400">
                    <option value="MST">MST: Minimum Slack Time (Tighter Deadlines)</option>
                    <option value="SPT">SPT: Shortest Processing Time (Throughput)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Timeline list of operations */}
                <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col h-[500px]">
                  <h3 className="text-sm font-mono uppercase tracking-widest text-slate-400 mb-4">Gantt Sequence Operations Queue</h3>
                  <div className="flex-1 overflow-y-auto flex flex-col gap-3 pr-2">
                    {jobShopPlan.schedule?.map((job, idx) => (
                      <div key={idx} className="bg-slate-950 border border-slate-900 p-4 rounded-xl flex items-center justify-between gap-4 font-mono text-xs hover:border-cyan-500/30 transition-all">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 bg-cyan-950/40 text-cyan-400 border border-cyan-800/20 rounded flex items-center justify-center font-bold text-sm shrink-0">
                            {idx + 1}
                          </div>
                          <div>
                            <div className="font-bold text-slate-200">{job.workOrderId} &bull; {job.sku}</div>
                            <div className="text-[10px] text-slate-500">{job.workCenterName}</div>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-6 text-right shrink-0">
                          <div>
                            <span className="text-[10px] text-slate-500 block">START TIME</span>
                            <span className="text-slate-300 font-bold">{new Date(job.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block">SETUP / RUN</span>
                            <span className="text-amber-400 font-bold">{job.setupMinutes}m</span> <span className="text-slate-500">/</span> <span className="text-cyan-400 font-bold">{job.runMinutes}m</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-500 block">QUANTITY</span>
                            <span className="text-emerald-400 font-black">{job.quantity} units</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Machine Utilization metrics */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 h-[500px] flex flex-col">
                  <h3 className="text-sm font-mono uppercase tracking-widest text-slate-400 mb-4">Line Load Capacities</h3>
                  <div className="flex-1 overflow-y-auto flex flex-col gap-4">
                    {jobShopPlan.workCenterLoads?.map((load, idx) => (
                      <div key={idx} className="bg-slate-950 border border-slate-900 p-4 rounded-xl font-mono text-xs">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-bold text-slate-200">{load.workCenterId}</span>
                          <span className="text-cyan-400 font-bold">{load.totalScheduledMinutes}m Scheduled</span>
                        </div>
                        <div className="w-full bg-slate-900 rounded-full h-2 border border-slate-800 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-cyan-500 to-emerald-500 h-full rounded-full"
                            style={{ width: `${Math.min(100, (load.totalScheduledMinutes / 480) * 100)}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                          <span>0 hrs</span>
                          <span>Shift Max: 8 hrs</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 12: BITEMPORAL HISTORY LEDGER */}
          {activeTab === 'bitemporal-history' && (
            <div className="flex flex-col gap-8">
              <div className="border-b border-slate-800 pb-4">
                <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Bitemporal Transaction Ledger</h1>
                <p className="text-sm text-slate-400 font-mono mt-1">Tracks bitemporal states (System Time as-of vs Business Effective Time) to prevent ledger discrepancies and drift.</p>
              </div>

              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
                {/* Search Queries */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-slate-950 p-4 rounded-xl border border-slate-850">
                  <div>
                    <label className="block text-[10px] uppercase font-mono text-slate-500 mb-1">Entity Class</label>
                    <select 
                      value={bitemporalEntityType}
                      onChange={(e) => {
                        setBitemporalEntityType(e.target.value);
                        fetchBitemporalHistory(e.target.value, bitemporalAsOf, bitemporalEffective);
                      }}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 font-mono text-xs text-slate-200 focus:outline-none focus:border-cyan-400">
                      <option value="stockPositions">stockPositions (Inventory Stock)</option>
                      <option value="purchaseOrders">purchaseOrders (Purchase Orders)</option>
                      <option value="plannedOrders">plannedOrders (MRP Output)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-mono text-slate-500 mb-1">Database As-Of Date (System)</label>
                    <input 
                      type="date"
                      value={bitemporalAsOf}
                      onChange={(e) => {
                        setBitemporalAsOf(e.target.value);
                        fetchBitemporalHistory(bitemporalEntityType, e.target.value, bitemporalEffective);
                      }}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 font-mono text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-mono text-slate-500 mb-1">Effective SCM Date (Business)</label>
                    <input 
                      type="date"
                      value={bitemporalEffective}
                      onChange={(e) => {
                        setBitemporalEffective(e.target.value);
                        fetchBitemporalHistory(bitemporalEntityType, bitemporalAsOf, e.target.value);
                      }}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 font-mono text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <button 
                    onClick={() => fetchBitemporalHistory(bitemporalEntityType, bitemporalAsOf, bitemporalEffective)}
                    className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-black py-2 rounded-lg text-xs transition-all h-[38px]">
                    Query Bitemporal Coordinates
                  </button>
                </div>

                {/* Audit trail results */}
                <div className="bg-slate-950 border border-slate-900 rounded-xl p-4 h-[350px] overflow-y-auto">
                  <h3 className="text-xs font-mono uppercase text-slate-400 border-b border-slate-900 pb-2 mb-4">Historical Audit Trail Facts</h3>
                  <div className="flex flex-col gap-3">
                    {bitemporalHistory.length === 0 ? (
                      <div className="text-slate-500 font-mono text-xs text-center py-12">
                        No transactions registered at this temporal coordinate. Run MRP or adjustments to seed logs.
                      </div>
                    ) : (
                      bitemporalHistory.map((fact, idx) => (
                        <div key={idx} className="bg-slate-900/40 border border-slate-800 p-4 rounded-lg font-mono text-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div>
                            <div className="font-bold text-slate-200">Fact ID: {fact.id || 'unassigned'} &bull; {fact.sku}</div>
                            <div className="text-[10px] text-slate-500">Warehouse Location Node: {fact.nodeId || 'N/A'}</div>
                          </div>
                          <div className="flex flex-col text-right">
                            <span className="text-[10px] text-slate-500 block">LEDGER RECORD VALUE</span>
                            <span className="text-cyan-400 font-black text-sm">{fact.quantity || fact.qty || 0} units</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 12.5: AGENT SWARM HUB */}
          {activeTab === 'agent-swarm' && (
            <div className="flex flex-col gap-8">
              <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">Agent Swarm Orchestration Suite</h1>
                  <p className="text-sm text-slate-400 font-mono mt-1">Autonomous ecosystem of specialized AI agents that proactively simulate, negotiate, and self-heal anomalies within strict symbolic guardrails.</p>
                </div>
                <div className="flex gap-2">
                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    <Users className="h-4 w-4" />
                    {swarmAgents.length} Agents Online
                  </span>
                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <Shield className="h-4 w-4" />
                    Symbolic Guardrails Active
                  </span>
                </div>
              </div>

              {/* THREE COLUMN INTEGRATED WORKSPACE */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* COLUMN 1: SWARM REGISTRY & POLICIES (lg:col-span-4) */}
                <div className="lg:col-span-4 flex flex-col gap-8">
                  
                  {/* Swarm Registry Panel */}
                  <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4 border-b border-slate-850 pb-2">
                      <div className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-purple-400" />
                        <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">Active AI Swarm</h2>
                      </div>
                    </div>

                    <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto pr-1 mb-6">
                      {swarmAgents.map(agent => (
                        <div key={agent.id} className="bg-slate-950 border border-slate-900 rounded-xl p-4 font-mono text-[11px] flex flex-col gap-2 relative">
                          <button
                            onClick={() => handleDecommissionAgent(agent.id)}
                            className="absolute top-4 right-4 text-slate-500 hover:text-rose-400 transition-colors"
                            title="Decommission Agent"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                            <span className="font-bold text-slate-200">{agent.name}</span>
                            <span className="bg-purple-950/60 text-purple-400 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ml-auto">{agent.domain}</span>
                          </div>
                          <div className="text-slate-400 text-[10px]"><strong className="text-slate-500">Target KPI:</strong> {agent.kpiTarget}</div>
                          <div className="text-slate-400 text-[10px]"><strong className="text-slate-500">Auto Limit:</strong> ${agent.autonomousLimit.toLocaleString()}</div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {agent.tools.map((tool, idx) => (
                              <span key={idx} className="bg-slate-900 border border-slate-850 px-1.5 py-0.5 rounded text-[9px] text-indigo-300">
                                {tool}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Semantic Instantiation Studio */}
                    <form onSubmit={handleCreateSwarmAgent} className="border-t border-slate-850 pt-4 flex flex-col gap-3">
                      <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-widest">Agent Instantiation Studio</h3>
                      <input
                        type="text"
                        value={newAgentName}
                        onChange={(e) => setNewAgentName(e.target.value)}
                        placeholder="Agent Name (e.g., Sourcing Agent)"
                        required
                        className="bg-slate-950 border border-slate-850 rounded px-3 py-1.5 font-mono text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={newAgentDomain}
                          onChange={(e) => setNewAgentDomain(e.target.value)}
                          className="bg-slate-950 border border-slate-850 rounded px-3 py-1.5 font-mono text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                        >
                          <option value="sourcing">Sourcing</option>
                          <option value="inventory">Inventory</option>
                          <option value="logistics">Logistics</option>
                        </select>
                        <input
                          type="number"
                          value={newAgentLimit}
                          onChange={(e) => setNewAgentLimit(e.target.value)}
                          placeholder="Action Limit ($)"
                          required
                          className="bg-slate-950 border border-slate-850 rounded px-3 py-1.5 font-mono text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                        />
                      </div>
                      <input
                        type="text"
                        value={newAgentKpi}
                        onChange={(e) => setNewAgentKpi(e.target.value)}
                        placeholder="KPI Target (e.g., Maximize OTIF)"
                        required
                        className="bg-slate-950 border border-slate-850 rounded px-3 py-1.5 font-mono text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                      />
                      <input
                        type="text"
                        value={newAgentTools}
                        onChange={(e) => setNewAgentTools(e.target.value)}
                        placeholder="Tools list, comma-separated"
                        className="bg-slate-950 border border-slate-850 rounded px-3 py-1.5 font-mono text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                      />
                      <button
                        type="submit"
                        className="w-full bg-purple-600 hover:bg-purple-500 text-slate-950 font-mono font-black py-2 rounded text-xs transition-all"
                      >
                        Instantiate AI Agent
                      </button>
                    </form>
                  </div>

                  {/* Institutional Policy RAG Portal */}
                  <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-4 border-b border-slate-850 pb-2">
                      <Shield className="h-5 w-5 text-indigo-400" />
                      <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">Policy & SOP RAG Engine</h2>
                    </div>

                    <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto pr-1 mb-4">
                      {swarmPolicies.map(pol => (
                        <div key={pol.id} className="bg-slate-950 border border-slate-900 p-3 rounded-xl font-mono text-[11px] flex flex-col gap-1">
                          <span className="font-bold text-slate-300">{pol.title}</span>
                          <p className="text-slate-400 text-[10px] leading-relaxed line-clamp-2">{pol.content}</p>
                          <div className="flex gap-2 mt-1">
                            <span className="bg-indigo-950/60 text-indigo-400 text-[8px] px-1 py-0.5 rounded uppercase font-bold">{pol.category}</span>
                            {pol.tags?.map((t, i) => (
                              <span key={i} className="text-slate-500 text-[8px]">&bull; {t}</span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Policy Creation Form */}
                    <form onSubmit={handleCreateSwarmPolicy} className="border-t border-slate-850 pt-4 flex flex-col gap-2.5">
                      <h4 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-widest">Ingest SOP Document</h4>
                      <input
                        type="text"
                        value={newPolicyTitle}
                        onChange={(e) => setNewPolicyTitle(e.target.value)}
                        placeholder="Document Title (SOP-X)"
                        required
                        className="bg-slate-950 border border-slate-850 rounded px-3 py-1.5 font-mono text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                      />
                      <textarea
                        value={newPolicyContent}
                        onChange={(e) => setNewPolicyContent(e.target.value)}
                        placeholder="Policy text content/rules/SLAs..."
                        rows="2"
                        required
                        className="bg-slate-950 border border-slate-850 rounded px-3 py-1.5 font-mono text-xs text-slate-200 focus:outline-none focus:border-purple-500 resize-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={newPolicyCategory}
                          onChange={(e) => setNewPolicyCategory(e.target.value)}
                          className="bg-slate-950 border border-slate-850 rounded px-3 py-1.5 font-mono text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                        >
                          <option value="logistics">Logistics</option>
                          <option value="customer-service">Customer SLA</option>
                          <option value="sourcing">Sourcing</option>
                          <option value="production">Production</option>
                        </select>
                        <input
                          type="text"
                          value={newPolicyTags}
                          onChange={(e) => setNewPolicyTags(e.target.value)}
                          placeholder="Tags, comma-sep"
                          className="bg-slate-950 border border-slate-850 rounded px-3 py-1.5 font-mono text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-slate-950 font-mono font-black py-2 rounded text-xs transition-all"
                      >
                        Ingest SOP and Embed to RAG
                      </button>
                    </form>
                  </div>
                </div>

                {/* COLUMN 2: NATURAL LANGUAGE CONTROL PLANE (lg:col-span-5) */}
                <div className="lg:col-span-5 flex flex-col gap-6 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 h-[780px] justify-between">
                  
                  {/* Chat Header */}
                  <div className="border-b border-slate-850 pb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Cpu className="h-5 w-5 text-purple-400" />
                      <div>
                        <h2 className="text-sm font-mono font-bold text-slate-200">Sovereign Chat Plane</h2>
                        <span className="text-[9px] text-slate-500 font-mono uppercase">Always-On Agent Mesh Collaboration</span>
                      </div>
                    </div>
                    <span className="bg-emerald-950/40 border border-emerald-800/30 text-emerald-400 font-mono text-[9px] px-2.5 py-1 rounded">
                      RECONCILIATION CO-PILOT
                    </span>
                  </div>

                  {/* Chat Messages Viewport */}
                  <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-4 scrollbar-thin pr-1">
                    {agentChatLogs.map((msg, idx) => (
                      <div key={idx} className={`flex flex-col gap-2 max-w-[85%] ${msg.role === 'user' ? 'self-end items-end' : 'self-start'}`}>
                        <div className={`p-3 rounded-2xl text-[11px] font-mono leading-relaxed ${msg.role === 'user' ? 'bg-purple-600 text-slate-950 rounded-tr-none' : 'bg-slate-950 border border-slate-900 text-slate-300 rounded-tl-none'}`}>
                          
                          {/* Markdown Simple Parsing */}
                          {msg.content.split('\n\n').map((paragraph, pIdx) => {
                            if (paragraph.startsWith('### ')) {
                              return <h3 key={pIdx} className="font-bold text-purple-400 mt-2 mb-1 border-b border-slate-900 pb-1 text-xs">{paragraph.replace('### ', '')}</h3>;
                            }
                            if (paragraph.startsWith('* ')) {
                              return (
                                <ul key={pIdx} className="list-disc pl-4 flex flex-col gap-1 my-1.5">
                                  {paragraph.split('\n').map((li, lIdx) => (
                                    <li key={lIdx} className="text-[10px] text-slate-400">{li.replace('* ', '')}</li>
                                  ))}
                                </ul>
                              );
                            }
                            return <p key={pIdx} className="mb-2 last:mb-0">{paragraph}</p>;
                          })}

                          {/* Chat Synthesized Data Viewport Panel (FR-1.2 Dynamic View Synthesis) */}
                          {msg.synthesizedView && (
                            <div className="mt-4 border-t border-slate-900 pt-3">
                              <span className="text-[9px] uppercase font-bold text-purple-400 flex items-center gap-1.5 mb-2.5">
                                <Activity className="h-3 w-3 animate-pulse" />
                                DynView Synthesized: {msg.synthesizedView.title}
                              </span>

                              {/* STOCK SYNTHETIC VIEW */}
                              {msg.synthesizedView.type === 'stock_chart' && (
                                <div className="grid grid-cols-2 gap-2">
                                  {msg.synthesizedView.data.map((st, sIdx) => (
                                    <div key={sIdx} className="bg-slate-900 border border-slate-850 p-2 rounded-lg flex flex-col gap-1">
                                      <span className="text-[9px] text-slate-500 font-bold truncate block">{st.nodeId.toUpperCase()}</span>
                                      <div className="flex justify-between items-end">
                                        <span className="text-slate-400 text-[10px]">On-hand</span>
                                        <span className="text-cyan-400 font-bold">{st.quantity}</span>
                                      </div>
                                      <div className="flex justify-between items-end">
                                        <span className="text-slate-500 text-[9px]">Reserved</span>
                                        <span className="text-amber-500">{st.reserved}</span>
                                      </div>
                                      <div className="h-1 bg-slate-950 rounded mt-1 overflow-hidden">
                                        <div className="h-full bg-cyan-400" style={{ width: `${Math.min(100, (st.quantity / st.safetyStock) * 100)}%` }}></div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* CAPACITY SYNTHETIC VIEW */}
                              {msg.synthesizedView.type === 'capacity_gauge' && (
                                <div className="flex flex-col gap-2">
                                  {msg.synthesizedView.data.map((wc, wIdx) => (
                                    <div key={wIdx} className="bg-slate-900 border border-slate-850 p-2.5 rounded-lg flex flex-col gap-1">
                                      <div className="flex justify-between items-center text-[10px]">
                                        <span className="font-bold text-slate-300">{wc.name}</span>
                                        <span className="text-purple-400 font-bold">{wc.capacity} hrs/wk</span>
                                      </div>
                                      <div className="flex justify-between items-center text-[9px] text-slate-500 mt-1">
                                        <span>Machine Efficiency</span>
                                        <span>{Math.round(wc.efficiency * 100)}%</span>
                                      </div>
                                      <div className="h-1.5 bg-slate-950 rounded mt-1 overflow-hidden">
                                        <div className="h-full bg-purple-500" style={{ width: `${Math.round(wc.efficiency * 100)}%` }}></div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* POLICIES RETRIEVED SYNTHETIC VIEW */}
                              {msg.synthesizedView.type === 'policy_list' && (
                                <div className="flex flex-col gap-2">
                                  {msg.synthesizedView.data.slice(0, 3).map((po, pIdx) => (
                                    <div key={pIdx} className="bg-slate-900 border border-slate-850 p-2.5 rounded-lg">
                                      <div className="flex justify-between font-bold text-slate-300 mb-1 border-b border-slate-850 pb-1">
                                        <span>{po.title}</span>
                                        <span className="text-indigo-400 uppercase text-[8px]">{po.category}</span>
                                      </div>
                                      <p className="text-slate-400 leading-relaxed text-[10px]">{po.content}</p>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* EXCEPTIONS SYNTHETIC VIEW */}
                              {msg.synthesizedView.type === 'exception_cards' && (
                                <div className="flex flex-col gap-2">
                                  {msg.synthesizedView.data.length === 0 ? (
                                    <div className="text-center text-slate-500 text-[10px] py-4 bg-slate-900 rounded-lg">
                                      No anomalies requiring simulation mitigation.
                                    </div>
                                  ) : (
                                    msg.synthesizedView.data.map((ex, eIdx) => (
                                      <div key={eIdx} className="bg-slate-900 border border-slate-850 p-2 rounded-lg flex justify-between items-center">
                                        <div>
                                          <span className="font-bold text-rose-400 block">{ex.title}</span>
                                          <span className="text-slate-500 text-[9px] block">Location: {ex.nodeId} &bull; SKU: {ex.sku || 'BOM'}</span>
                                        </div>
                                        <span className="bg-slate-950 border border-slate-800 px-2 py-1 rounded text-slate-300 text-[10px]">
                                          Cost: <strong className="text-rose-400">${ex.costImpact?.toLocaleString() || '1,500'}</strong>
                                        </span>
                                      </div>
                                    ))
                                  )}
                                </div>
                              )}

                            </div>
                          )}

                        </div>

                        {/* Reasoning Log Accordion underneath message */}
                        {msg.reasoningLogs && msg.reasoningLogs.length > 0 && (
                          <div className="bg-slate-950/60 border border-slate-900 rounded-xl p-3 w-full font-mono text-[9px] text-slate-500 flex flex-col gap-1">
                            <div className="font-bold uppercase tracking-wider text-[8px] text-slate-600 mb-1 flex items-center gap-1">
                              <Cpu className="h-2.5 w-2.5 animate-spin" />
                              Swarm Collaboration Reasoning Trail
                            </div>
                            {msg.reasoningLogs.map((log, lIdx) => (
                              <div key={lIdx} className="leading-relaxed">
                                <strong className="text-purple-400/80">{log.agent}:</strong> {log.message}
                              </div>
                            ))}
                          </div>
                        )}

                      </div>
                    ))}
                    {agentChatLoading && (
                      <div className="self-start bg-slate-950 border border-slate-900 p-3 rounded-2xl rounded-tl-none max-w-[85%] font-mono text-[11px] text-slate-500 flex items-center gap-2">
                        <RefreshCw className="h-3 w-3 animate-spin text-purple-400" />
                        AI Agent Swarm composing consensus variables...
                      </div>
                    )}
                  </div>

                  {/* Chat Input Bar */}
                  <form onSubmit={handleAgentChatSubmit} className="flex gap-2.5 border-t border-slate-850 pt-3">
                    <input
                      type="text"
                      value={agentChatInput}
                      onChange={(e) => setAgentChatInput(e.target.value)}
                      placeholder="Ask Orchestrator: 'Audit lithium stocks' or 'capacity load'..."
                      className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 font-mono text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                    />
                    <button
                      type="submit"
                      className="bg-purple-600 hover:bg-purple-500 text-slate-950 font-mono font-black px-4 py-2.5 rounded-xl transition-all"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </div>

                {/* COLUMN 3: ANOMALY SIMULATOR & RESOLUTION FEED (lg:col-span-3) */}
                <div className="lg:col-span-3 flex flex-col gap-8">
                  
                  {/* Background Micro-Sandbox Simulator */}
                  <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-4 border-b border-slate-850 pb-2">
                      <Zap className="h-5 w-5 text-amber-400" />
                      <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">Shadow Sandbox Simulator</h2>
                    </div>

                    <form onSubmit={handleSimulateAnomaly} className="flex flex-col gap-3 font-mono text-xs">
                      <p className="text-[10px] text-slate-400 leading-relaxed">Simulate a disruptive signal to test the autonomous multi-agent background sandboxing (Zero-Copy) and self-healing loop.</p>
                      
                      <div className="flex flex-col gap-1">
                        <span className="text-[9px] text-slate-500 uppercase font-bold">Signal Trigger Title</span>
                        <input
                          type="text"
                          value={simAnomalyTitle}
                          onChange={(e) => setSimAnomalyTitle(e.target.value)}
                          placeholder="e.g. Weather Delay Alert"
                          required
                          className="bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-purple-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] text-slate-500 uppercase font-bold">SKU Code</span>
                          <input
                            type="text"
                            value={simAnomalySku}
                            onChange={(e) => setSimAnomalySku(e.target.value)}
                            placeholder="SUB-CELL-PACK"
                            required
                            className="bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-purple-500"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] text-slate-500 uppercase font-bold">Facility Site</span>
                          <input
                            type="text"
                            value={simAnomalyNodeId}
                            onChange={(e) => setSimAnomalyNodeId(e.target.value)}
                            placeholder="plant-austin"
                            required
                            className="bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-purple-500"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <span className="text-[9px] text-slate-500 uppercase font-bold">Disruption Details</span>
                        <textarea
                          value={simAnomalyMessage}
                          onChange={(e) => setSimAnomalyMessage(e.target.value)}
                          placeholder="Carrier delayed by 5 days..."
                          rows="2"
                          required
                          className="bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-purple-500 resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-black py-2 rounded text-xs transition-all flex items-center justify-center gap-1.5 mt-1"
                      >
                        <Zap className="h-4 w-4" />
                        Trigger Shadow Sandbox
                      </button>
                    </form>
                  </div>

                  {/* Self-Healed Audits (Level 1) */}
                  <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-4 border-b border-slate-850 pb-2">
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">Self-Healed Feed (L1)</h2>
                    </div>

                    <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-1">
                      {exceptions.filter(e => e.governanceLevel === 1).length === 0 ? (
                        <div className="text-center text-slate-500 font-mono text-[10px] py-8">
                          No autonomous Level 1 actions executed yet.
                        </div>
                      ) : (
                        exceptions.filter(e => e.governanceLevel === 1).map(exc => (
                          <div key={exc.id} className="bg-slate-950 border border-slate-900 rounded-xl p-3 font-mono text-[10px] flex flex-col gap-1 border-l-2 border-l-emerald-500">
                            <span className="font-bold text-slate-200">{exc.title}</span>
                            <p className="text-slate-400 text-[9px] leading-relaxed">{exc.message}</p>
                            <div className="flex justify-between items-center text-[8px] text-slate-500 mt-1">
                              <span>COST: <strong className="text-emerald-400">${exc.costImpact}</strong></span>
                              <span className="uppercase text-emerald-400 font-bold bg-emerald-950/60 px-1 rounded">SELF-HEALED</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* TAB 12.6: BLUE YONDER LUMINATE EDGE COMPETITIVE OVERLAY */}
          {activeTab === 'agent-swarm' && (
            <div className="hidden">Placeholder to anchor index alignment</div>
          )}

          {activeTab === 'luminate-convergence' && (
            <div className="flex flex-col gap-8">
              <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Luminate Edge Core & Real-Time Convergence</h1>
                  <p className="text-sm text-slate-400 font-mono mt-1">Sovereign overlay bridging time-phased planning (MRP/SOP) with real-time Execution Systems (WMS/TMS/OMS).</p>
                </div>
                <div className="flex gap-2.5">
                  <button 
                    onClick={triggerDynamicTwinSync}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-all border border-cyan-500/20"
                  >
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Sync Digital Twin Telematics
                  </button>
                  <button 
                    onClick={triggerCognitiveMEIO}
                    disabled={cognitiveLoading}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold bg-indigo-600 hover:bg-indigo-500 text-slate-150 transition-all disabled:opacity-50"
                  >
                    {cognitiveLoading ? 'Running MEIO...' : 'Continuous Cognitive MEIO'}
                  </button>
                </div>
              </div>

              {/* THREE COLUMN PANELS */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                
                {/* COLUMN 1: LIVE DIGITAL TWIN TOPOLOGY & TELEMETRY (col-span-5) */}
                <div className="xl:col-span-5 flex flex-col gap-8">
                  <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
                    <div className="flex items-center gap-2 border-b border-slate-850 pb-2">
                      <Globe className="h-5 w-5 text-indigo-400" />
                      <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">Dynamic Digital Twin Maps</h2>
                    </div>

                    {/* Telemetry Weather Signals */}
                    <div className="bg-slate-950 border border-slate-900 rounded-xl p-4.5 font-mono text-xs flex flex-col gap-3">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest block border-b border-slate-900 pb-1.5">Live Weather Telematics Feeds</span>
                      {luminateSignals.weather?.activeTyphoons?.length === 0 ? (
                        <div className="text-center text-slate-500 py-4">No critical storm systems affecting supply lanes.</div>
                      ) : (
                        luminateSignals.weather.activeTyphoons.map((storm, idx) => (
                          <div key={idx} className="bg-indigo-950/20 border border-indigo-500/10 p-3 rounded-lg flex flex-col gap-1.5 border-l-2 border-l-indigo-400">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-slate-200">Typhoon: {storm.name} &bull; {storm.severity}</span>
                              <span className="text-indigo-400 text-[9px] uppercase font-bold animate-pulse">ACTIVE FEED</span>
                            </div>
                            <p className="text-slate-400 text-[10px]">Speed: {storm.speedMph} mph | Direction: {storm.direction}</p>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {storm.affectedLanes.map((ln, lIdx) => (
                                <span key={lIdx} className="bg-slate-900 border border-slate-850 px-1.5 py-0.5 rounded text-[9px] text-indigo-300">
                                  Storm lane: {ln}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Geopolitical Port wait times */}
                    <div className="bg-slate-950 border border-slate-900 rounded-xl p-4.5 font-mono text-xs flex flex-col gap-3">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest block border-b border-slate-900 pb-2">Geopolitical Congestion Queues</span>
                      <div className="flex flex-col gap-2">
                        {Object.entries(luminateSignals.geopolitical.portCongestionDays || {}).map(([portName, delayDays]) => (
                          <div key={portName} className="bg-slate-900 border border-slate-850 p-2.5 rounded-lg flex justify-between items-center">
                            <span className="font-bold text-slate-300">{portName}</span>
                            <span className="text-amber-500 font-bold">{delayDays} days delay</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Telemetric coordinates */}
                    <div className="bg-slate-950 border border-slate-900 rounded-xl p-4.5 font-mono text-xs flex flex-col gap-3">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest block border-b border-slate-900 pb-2">Maritime Telematic Transponders</span>
                      <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto pr-1">
                        {luminateAssets.map(asset => (
                          <div key={asset.id} className="bg-slate-900/50 border border-slate-850 p-3 rounded-lg flex justify-between items-start gap-3">
                            <div>
                              <span className="font-bold text-slate-200 block">{asset.name}</span>
                              <span className="text-[10px] text-slate-400 block">Cargo SKU: {asset.sku} | Route: {asset.route}</span>
                              <span className="text-[9px] text-slate-500 block mt-1">Coordinates: {asset.lat.toFixed(2)}&deg;N, {asset.lng.toFixed(2)}&deg;E | Speed: {asset.speedKnots} knots</span>
                            </div>
                            <span className="bg-cyan-950/40 border border-cyan-800/30 text-cyan-400 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase shrink-0">
                              {asset.status.toUpperCase()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>

                {/* COLUMN 2: PLANNING + EXECUTION SCE CONVERGENCE (col-span-4) */}
                <div className="xl:col-span-4 flex flex-col gap-8">
                  <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
                    <div className="flex items-center gap-2 border-b border-slate-850 pb-2">
                      <Zap className="h-5 w-5 text-cyan-400" />
                      <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">Execution Convergence Control</h2>
                    </div>

                    <form onSubmit={handleTriggerLuminateDisruption} className="flex flex-col gap-4 font-mono text-xs">
                      <p className="text-[10px] text-slate-400 leading-relaxed">Inject shipping lane blockages. Luminate Convergence instantly recalibrates MRP replenishment parameters, tenders freight spot bids, and reschedules WMS warehouse labor shifts simultaneously.</p>
                      
                      <div className="flex flex-col gap-1">
                        <span className="text-[9px] text-slate-500 uppercase font-bold">Disruption Event Name</span>
                        <input 
                          type="text"
                          value={disruptTitle}
                          onChange={(e) => setDisruptTitle(e.target.value)}
                          required
                          className="bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-400"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] text-slate-500 uppercase font-bold">Target SKU</span>
                          <input 
                            type="text"
                            value={disruptSku}
                            onChange={(e) => setDisruptSku(e.target.value)}
                            required
                            className="bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-400"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] text-slate-500 uppercase font-bold">Warehouse Node</span>
                          <input 
                            type="text"
                            value={disruptNodeId}
                            onChange={(e) => setDisruptNodeId(e.target.value)}
                            required
                            className="bg-slate-950 border border-slate-850 rounded px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-400"
                          />
                        </div>
                      </div>

                      <button 
                        type="submit"
                        className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black py-2.5 rounded-xl transition-all"
                      >
                        Commit E2E Convergence Run
                      </button>
                    </form>

                    {/* Convergence Report Panel */}
                    {luminateReport && (
                      <div className="bg-slate-950 border border-cyan-500/10 rounded-xl p-4.5 font-mono text-[11px] flex flex-col gap-4">
                        <div className="flex justify-between border-b border-slate-900 pb-1.5">
                          <span className="font-bold text-cyan-400 uppercase text-[10px]">Convergence Summary Report</span>
                          <span className="text-slate-500">ID: {luminateReport.id}</span>
                        </div>
                        
                        <div className="flex flex-col gap-2">
                          <span className="text-[9px] text-slate-500 uppercase font-bold">1. Upstream Planning Adjustments</span>
                          {luminateReport.upstreamPlanningAdjustments.map((planMsg, idx) => (
                            <p key={idx} className="text-slate-300 leading-relaxed pl-2.5 border-l border-cyan-500/40">{planMsg}</p>
                          ))}
                        </div>

                        <div className="flex flex-col gap-2">
                          <span className="text-[9px] text-slate-500 uppercase font-bold">2. Real-Time SCE Actions</span>
                          {luminateReport.downstreamExecutionActions.map((act, idx) => (
                            <div key={idx} className="bg-slate-900/60 border border-slate-850 p-2 rounded-lg flex flex-col gap-1">
                              <span className="font-bold text-indigo-400 uppercase text-[9px]">{act.system} ACTION TRIGGERED</span>
                              <p className="text-slate-400 text-[10px]">{act.message}</p>
                            </div>
                          ))}
                        </div>

                        <div className="border-t border-slate-900 pt-3 grid grid-cols-2 gap-4 text-center">
                          <div>
                            <span className="text-[9px] text-slate-500 block">Mitigation Landed Cost</span>
                            <span className="font-bold text-emerald-400">${luminateReport.mitigationCost.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-500 block">TMS Auction Spot Rate</span>
                            <span className="font-bold text-indigo-400">${luminateReport.spotBiddingRate.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>
                </div>

                {/* COLUMN 3: REAL-TIME COGNITIVE SCALING METRICS (col-span-3) */}
                <div className="xl:col-span-3 flex flex-col gap-8">
                  <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
                    <div className="flex items-center gap-2 border-b border-slate-850 pb-2">
                      <Cpu className="h-5 w-5 text-purple-400" />
                      <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">Sovereign Cognitive Scale</h2>
                    </div>

                    {/* Scale stats */}
                    <div className="grid grid-cols-1 gap-4 font-mono">
                      <div className="bg-slate-950 border border-slate-900 p-4 rounded-xl text-center">
                        <span className="text-[10px] text-slate-500 block">ML Solvers Streaming Latency</span>
                        <span className="font-black text-2xl text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                          {luminatePerformance.averageLatencyMs} ms
                        </span>
                      </div>
                      <div className="bg-slate-950 border border-slate-900 p-4 rounded-xl text-center">
                        <span className="text-[10px] text-slate-500 block">Streaming Reservations Throughput</span>
                        <span className="font-black text-lg text-emerald-400">
                          {luminatePerformance.throughputReservationsPerSec.toLocaleString()} res/sec
                        </span>
                      </div>
                      <div className="bg-slate-950 border border-slate-900 p-4 rounded-xl text-center">
                        <span className="text-[10px] text-slate-500 block">Total API Stream Iterations</span>
                        <span className="font-black text-slate-300">
                          {luminatePerformance.totalAPIRequestsProcessed.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Cognitive Optimizer Results */}
                    {cognitiveResult && (
                      <div className="bg-slate-950 border border-purple-500/20 rounded-xl p-4.5 font-mono text-[11px] flex flex-col gap-3">
                        <span className="text-[9px] text-purple-400 uppercase font-bold tracking-widest block border-b border-slate-900 pb-1.5">Cognitive Recalibrations</span>
                        <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
                          {cognitiveResult.optimizations?.slice(0, 5).map((opt, oIdx) => (
                            <div key={oIdx} className="bg-slate-900/40 border border-slate-850 p-2.5 rounded-lg flex flex-col gap-1">
                              <span className="font-bold text-slate-200">{opt.sku}</span>
                              <div className="flex justify-between items-center text-[10px]">
                                <span className="text-slate-500">Optimized Safety Stock</span>
                                <span className="text-emerald-400 font-bold">{opt.optimizedSafetyStock} units</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 13: ALWAYS-ON EXCEPTION CONTROL TOWER */}
          {activeTab === 'exceptions' && (
            <div className="flex flex-col gap-8">
              <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-amber-500">Always-On Exception Control Tower</h1>
                  <p className="text-sm text-slate-400 font-mono mt-1">Real-time concurrent constraint scanner detecting stock depletions, capacity bottlenecks, and late delivery commitments.</p>
                </div>
                <div className="flex gap-2">
                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <AlertTriangle className="h-4 w-4 animate-ping" />
                    {exceptions.length} Active Exceptions
                  </span>
                </div>
              </div>

              {/* Generative AI Prescriptive Solver Panel */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4 border-b border-slate-850 pb-2">
                  <Cpu className="h-5 w-5 text-purple-400" />
                  <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-slate-300">BYOK Generative AI Constraint Solver</h3>
                </div>
                <form onSubmit={handleTriggerAiSolver} className="flex flex-col gap-4">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={aiSolverPrompt}
                      onChange={(e) => setAiSolverPrompt(e.target.value)}
                      placeholder="e.g. Optimize capacity bottlenecks by mechatronics labor reallocation, or expedite Chilean lithium shipments..."
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 text-sm font-mono text-slate-200 focus:outline-none focus:border-purple-500"
                    />
                    <button
                      type="submit"
                      disabled={aiSolverLoading}
                      className="bg-purple-600 hover:bg-purple-500 text-slate-950 font-mono font-bold px-6 py-2 rounded-lg text-sm transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      {aiSolverLoading ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Solving PERMUTATIONS...
                        </>
                      ) : (
                        <>
                          <Zap className="h-4 w-4" />
                          Invoke AI Solver
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {aiSolverResult && (
                  <div className="mt-6 bg-slate-950 border border-purple-500/20 rounded-xl p-5 font-mono text-xs text-slate-300 flex flex-col gap-4">
                    <div className="flex justify-between border-b border-slate-900 pb-2">
                      <span className="font-bold text-purple-400">SOLVER TYPE: {aiSolverResult.solverType}</span>
                      <span className="text-emerald-400 font-bold">STATUS: SUCCESSFUL</span>
                    </div>
                    <p className="leading-relaxed text-[11px] text-slate-400">{aiSolverResult.rationale}</p>
                    <div className="border-t border-slate-900 pt-3">
                      <div className="text-[10px] text-slate-500 uppercase font-bold mb-2">REMEDIATION ACTIONS TAKEN:</div>
                      {aiSolverResult.actions.map((act, idx) => (
                        <div key={idx} className="bg-slate-900 border border-slate-850 p-3 rounded-lg flex items-center justify-between gap-4">
                          <div>
                            <span className="bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded text-[10px] uppercase font-bold">{act.type}</span>
                            <span className="ml-2 font-bold">{act.sku}</span>
                          </div>
                          <span className="text-[11px] text-slate-300">{act.message}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-slate-900 pt-3 grid grid-cols-3 gap-4 text-center">
                      <div>
                        <span className="text-[10px] text-slate-500 block">SERVICE LEVEL IMPACT</span>
                        <span className="font-bold text-emerald-400">+{aiSolverResult.expectedMetrics?.serviceLevelDelta}%</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">CARRY COST REDUCTION</span>
                        <span className="font-bold text-emerald-400">${Math.abs(aiSolverResult.expectedMetrics?.inventoryDelta || 0).toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">MARGIN UPGRADE</span>
                        <span className="font-bold text-emerald-400">+{aiSolverResult.expectedMetrics?.marginImprovement}%</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Exceptions List */}
              <div className="grid grid-cols-1 gap-6">
                {exceptions.length === 0 ? (
                  <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-12 text-center font-mono text-sm text-slate-500">
                    <CheckCircle2 className="h-12 w-12 text-emerald-400 mx-auto mb-4 animate-bounce" />
                    No active constraint violations detected across the global network. Always-on flight control is optimal.
                  </div>
                ) : (
                  exceptions.map(exc => (
                    <div key={exc.id} className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 font-mono text-xs flex flex-col gap-4">
                      <div className="flex justify-between items-start border-b border-slate-850 pb-3">
                        <div className="flex items-center gap-3">
                          <span className={'p-2 rounded-xl ' + (exc.severity === 'critical' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400')}>
                            <AlertTriangle className="h-5 w-5" />
                          </span>
                          <div>
                            <span className={'px-2 py-0.5 rounded text-[10px] uppercase font-bold border ' + (exc.severity === 'critical' ? 'bg-rose-950/40 border-rose-800/30 text-rose-400' : 'bg-amber-950/40 border-amber-800/30 text-amber-400')}>
                              {exc.severity.toUpperCase()}
                            </span>
                            <h4 className="text-sm font-bold text-slate-200 mt-1">{exc.title}</h4>
                          </div>
                        </div>
                        <span className="text-slate-500 font-mono text-[10px]">{new Date(exc.timestamp).toLocaleTimeString()}</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <p className="text-slate-300 leading-relaxed text-[11px] mb-2">{exc.message}</p>
                          <p className="text-slate-500 text-[10px]">{exc.details}</p>
                        </div>
                        
                        {/* Prescriptive mitigation pathways */}
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col gap-3">
                          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block mb-1">Prescriptive Remediation Solutions:</span>
                          {exc.prescriptiveSolutions?.map((sol, sIdx) => (
                            <div key={sIdx} className="border-b border-slate-900 last:border-0 pb-2 last:pb-0 flex flex-col gap-2">
                              <div className="flex justify-between items-start">
                                <span className="font-bold text-slate-300">{sol.label}</span>
                                <button
                                  onClick={() => handleApplyPrescriptiveSolution(exc.id, sol.id)}
                                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-3 py-1 rounded text-[10px] transition-all"
                                >
                                  Apply Solution
                                </button>
                              </div>
                              <p className="text-slate-400 text-[10px] leading-relaxed">{sol.message}</p>
                              <div className="flex gap-4 text-[10px] text-slate-500">
                                <span>Cost Impact: <strong className="text-rose-400">${sol.costImpact.toLocaleString()}</strong></span>
                                <span>Lead Time: <strong className="text-cyan-400">{sol.leadTimeDeltaDays >= 0 ? `+${sol.leadTimeDeltaDays}` : sol.leadTimeDeltaDays} days</strong></span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

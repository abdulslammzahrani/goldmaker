/**
 * Workflow Storage Utility
 * حفظ وتحميل Workflows من localStorage
 */

import { Workflow, WorkflowNode, WorkflowEdge } from './nodeTypes';

const STORAGE_KEY = 'goldmaker_workflows';
const CURRENT_WORKFLOW_KEY = 'goldmaker_current_workflow';

// ============================================================================
// STORAGE FUNCTIONS
// ============================================================================

export function saveWorkflow(workflow: Workflow): void {
  const workflows = getAllWorkflows();
  const existingIndex = workflows.findIndex(w => w.id === workflow.id);
  
  const updatedWorkflow = {
    ...workflow,
    updatedAt: new Date(),
  };

  if (existingIndex >= 0) {
    workflows[existingIndex] = updatedWorkflow;
  } else {
    workflows.push(updatedWorkflow);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(workflows));
}

export function getAllWorkflows(): Workflow[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    
    const workflows = JSON.parse(stored);
    return workflows.map((w: any) => ({
      ...w,
      createdAt: new Date(w.createdAt),
      updatedAt: new Date(w.updatedAt),
    }));
  } catch {
    return [];
  }
}

export function getWorkflow(id: string): Workflow | null {
  const workflows = getAllWorkflows();
  return workflows.find(w => w.id === id) || null;
}

export function deleteWorkflow(id: string): void {
  const workflows = getAllWorkflows();
  const filtered = workflows.filter(w => w.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export function duplicateWorkflow(id: string): Workflow | null {
  const workflow = getWorkflow(id);
  if (!workflow) return null;

  const newWorkflow: Workflow = {
    ...workflow,
    id: generateId(),
    name: `${workflow.name} (نسخة)`,
    nameAr: `${workflow.nameAr} (نسخة)`,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  saveWorkflow(newWorkflow);
  return newWorkflow;
}

// ============================================================================
// CURRENT WORKFLOW
// ============================================================================

export function setCurrentWorkflow(workflow: Workflow): void {
  localStorage.setItem(CURRENT_WORKFLOW_KEY, JSON.stringify(workflow));
}

export function getCurrentWorkflow(): Workflow | null {
  try {
    const stored = localStorage.getItem(CURRENT_WORKFLOW_KEY);
    if (!stored) return null;
    
    const workflow = JSON.parse(stored);
    return {
      ...workflow,
      createdAt: new Date(workflow.createdAt),
      updatedAt: new Date(workflow.updatedAt),
    };
  } catch {
    return null;
  }
}

export function clearCurrentWorkflow(): void {
  localStorage.removeItem(CURRENT_WORKFLOW_KEY);
}

// ============================================================================
// DEFAULT WORKFLOW
// ============================================================================

export function createDefaultWorkflow(): Workflow {
  const id = generateId();
  
  // ============================================================================
  // GOLDEN SIGHT AI v4.0 - ORGANIZED WITH GROUPS
  // ============================================================================
  // Layout: 5 main groups arranged horizontally
  // 
  // [بيانات السعر] ─────────────────────┐
  //                                      │
  // [مصادر الأخبار] ──────────────────┐  │
  //                                    ↓  ↓
  // [البيانات الاقتصادية] ─────────→ [محرك القرار] → [المخرجات]
  //                                    ↑
  // [بيانات السوق] ────────────────────┘
  // ============================================================================
  
  const nodes: WorkflowNode[] = [
    // =========================================================================
    // GROUP 1: بيانات السعر (Price Data) - Top Left
    // =========================================================================
    {
      id: 'group-price',
      type: 'group',
      position: { x: 50, y: 50 },
      data: {
        type: 'group',
        name: '📊 بيانات السعر',
        collapsed: true,
        color: '#F5C518',
        config: {},
        childNodes: [
          {
            id: 'input-price',
            type: 'priceData',
            position: { x: 0, y: 0 },
            data: {
              type: 'priceData',
              config: { symbol: 'XAUUSD', timeframe: '1h', candleCount: 100 },
              status: 'idle',
            },
          },
          {
            id: 'phase0-normalizer',
            type: 'normalizer',
            position: { x: 250, y: 0 },
            data: {
              type: 'normalizer',
              config: { method: 'zscore', windowSize: 20 },
              status: 'idle',
            },
          },
        ],
        childEdges: [
          { id: 'e-price-norm', source: 'input-price', target: 'phase0-normalizer', data: { sourcePort: 'price', targetPort: 'data' } },
        ],
        externalInputs: [],
        externalOutputs: [
          { id: 'normalized', label: 'Normalized', labelAr: 'بيانات مُعالجة', type: 'object' as const },
        ],
      },
    },

    // =========================================================================
    // GROUP 2: مصادر الأخبار (News Sources) - Second Row
    // =========================================================================
    {
      id: 'group-news',
      type: 'group',
      position: { x: 50, y: 200 },
      data: {
        type: 'group',
        name: '📰 مصادر الأخبار',
        collapsed: true,
        color: '#00E676',
        config: {},
        childNodes: [
          {
            id: 'input-news',
            type: 'newsInput',
            position: { x: 0, y: 0 },
            data: {
              type: 'newsInput',
              config: { sources: ['all'], categories: ['gold', 'usd', 'fed'], limit: 20 },
              status: 'idle',
            },
          },
          {
            id: 'input-twitter',
            type: 'twitterInput',
            position: { x: 0, y: 120 },
            data: {
              type: 'twitterInput',
              config: { keywords: ['gold', 'XAUUSD'], limit: 100, timeWindow: 5 },
              status: 'idle',
            },
          },
          {
            id: 'phase2-sentiment',
            type: 'sentiment',
            position: { x: 250, y: 60 },
            data: {
              type: 'sentiment',
              config: { model: 'finbert', threshold: 0.6 },
              status: 'idle',
            },
          },
        ],
        childEdges: [
          { id: 'e-news-sent', source: 'input-news', target: 'phase2-sentiment', data: { sourcePort: 'news', targetPort: 'news' } },
          { id: 'e-twitter-sent', source: 'input-twitter', target: 'phase2-sentiment', data: { sourcePort: 'tweets', targetPort: 'news' } },
        ],
        externalInputs: [],
        externalOutputs: [
          { id: 'sentiment', label: 'Sentiment', labelAr: 'تحليل المشاعر', type: 'object' as const },
        ],
      },
    },

    // =========================================================================
    // GROUP 3: البيانات الاقتصادية (Economic Data) - Third Row
    // =========================================================================
    {
      id: 'group-economic',
      type: 'group',
      position: { x: 50, y: 380 },
      data: {
        type: 'group',
        name: '🏦 البيانات الاقتصادية',
        collapsed: true,
        color: '#FF9800',
        config: {},
        childNodes: [
          {
            id: 'input-macro',
            type: 'macroData',
            position: { x: 0, y: 0 },
            data: {
              type: 'macroData',
              config: { sources: ['fred', 'treasury'] },
              status: 'idle',
            },
          },
          {
            id: 'input-tradingeconomics',
            type: 'tradingEconomics',
            position: { x: 0, y: 120 },
            data: {
              type: 'tradingEconomics',
              config: { countries: ['US', 'EU', 'CN'], importance: 'high' },
              status: 'idle',
            },
          },
          {
            id: 'phase1-regime',
            type: 'regime',
            position: { x: 250, y: 60 },
            data: {
              type: 'regime',
              config: {},
              status: 'idle',
            },
          },
        ],
        childEdges: [
          { id: 'e-macro-regime', source: 'input-macro', target: 'phase1-regime', data: { sourcePort: 'macro', targetPort: 'macro' } },
          { id: 'e-te-regime', source: 'input-tradingeconomics', target: 'phase1-regime', data: { sourcePort: 'fsi', targetPort: 'macro' } },
        ],
        externalInputs: [
          { id: 'normalized', label: 'Normalized', labelAr: 'بيانات مُعالجة', type: 'object' as const },
        ],
        externalOutputs: [
          { id: 'regime', label: 'Regime', labelAr: 'حالة السوق', type: 'object' as const },
        ],
      },
    },

    // =========================================================================
    // GROUP 4: بيانات السوق المترابطة (Correlated Market Data) - Fourth Row
    // =========================================================================
    {
      id: 'group-market',
      type: 'group',
      position: { x: 50, y: 560 },
      data: {
        type: 'group',
        name: '📈 بيانات السوق المترابطة',
        collapsed: true,
        color: '#00BCD4',
        config: {},
        childNodes: [
          {
            id: 'input-binance',
            type: 'binanceInput',
            position: { x: 0, y: 0 },
            data: {
              type: 'binanceInput',
              config: { symbol: 'BTCUSDT', timeframe: '1h' },
              status: 'idle',
            },
          },
          {
            id: 'input-yahoo',
            type: 'yahooFinance',
            position: { x: 0, y: 100 },
            data: {
              type: 'yahooFinance',
              config: { symbols: ['SPY', '^VIX'] },
              status: 'idle',
            },
          },
          {
            id: 'input-mining',
            type: 'miningStocks',
            position: { x: 0, y: 200 },
            data: {
              type: 'miningStocks',
              config: { symbols: ['GDX', 'NEM', 'GOLD'] },
              status: 'idle',
            },
          },
          {
            id: 'input-wgc',
            type: 'worldGoldCouncil',
            position: { x: 0, y: 300 },
            data: {
              type: 'worldGoldCouncil',
              config: { dataTypes: ['supply', 'demand', 'centralBanks'] },
              status: 'idle',
            },
          },
          {
            id: 'phase4-correlation',
            type: 'correlation',
            position: { x: 250, y: 50 },
            data: {
              type: 'correlation',
              config: { threshold: 0.9, windowSize: 20, exitOnTrigger: true },
              status: 'idle',
            },
          },
          {
            id: 'phase3-quantitative',
            type: 'quantitative',
            position: { x: 250, y: 200 },
            data: {
              type: 'quantitative',
              config: { volumeThreshold: 1.5, vwapBands: 2 },
              status: 'idle',
            },
          },
        ],
        childEdges: [
          { id: 'e-binance-corr', source: 'input-binance', target: 'phase4-correlation', data: { sourcePort: 'btcPrice', targetPort: 'btcData' } },
          { id: 'e-yahoo-corr', source: 'input-yahoo', target: 'phase4-correlation', data: { sourcePort: 'spyPrice', targetPort: 'spyData' } },
          { id: 'e-mining-quant', source: 'input-mining', target: 'phase3-quantitative', data: { sourcePort: 'gdxPrice', targetPort: 'price' } },
          { id: 'e-wgc-quant', source: 'input-wgc', target: 'phase3-quantitative', data: { sourcePort: 'supply', targetPort: 'candles' } },
        ],
        externalInputs: [
          { id: 'normalized', label: 'Normalized', labelAr: 'بيانات مُعالجة', type: 'object' as const },
        ],
        externalOutputs: [
          { id: 'correlation', label: 'Correlation', labelAr: 'مفتاح الإيقاف', type: 'object' as const },
          { id: 'quantitative', label: 'Quantitative', labelAr: 'التحليل الكمي', type: 'object' as const },
        ],
      },
    },

    // =========================================================================
    // GROUP 5: محرك القرار (Decision Engine) - Center
    // =========================================================================
    {
      id: 'group-decision',
      type: 'group',
      position: { x: 400, y: 300 },
      data: {
        type: 'group',
        name: '🧠 محرك القرار',
        collapsed: true,
        color: '#7C4DFF',
        config: {},
        childNodes: [
          {
            id: 'ai-decision',
            type: 'decision',
            position: { x: 0, y: 60 },
            data: {
              type: 'decision',
              config: {},
              status: 'idle',
            },
          },
          {
            id: 'ai-multi',
            type: 'multi-ai',
            position: { x: 280, y: 60 },
            data: {
              type: 'multi-ai',
              config: {
                providers: { openai: true, gemini: true, claude: false, ollama: false },
                consensusMethod: 'majority_voting',
                prompt: 'Analyze gold market based on:\n\n{{context}}\n\nProvide trading decision (BUY/SELL/HOLD) with confidence.',
                temperature: 0.7,
                maxTokens: 1000,
                parallelExecution: true,
              },
              status: 'idle',
            },
          },
        ],
        childEdges: [
          { id: 'e-dec-multi', source: 'ai-decision', target: 'ai-multi', data: { sourcePort: 'decision', targetPort: 'context' } },
        ],
        externalInputs: [
          { id: 'sentiment', label: 'Sentiment', labelAr: 'تحليل المشاعر', type: 'object' as const },
          { id: 'regime', label: 'Regime', labelAr: 'حالة السوق', type: 'object' as const },
          { id: 'quantitative', label: 'Quantitative', labelAr: 'التحليل الكمي', type: 'object' as const },
          { id: 'correlation', label: 'Correlation', labelAr: 'مفتاح الإيقاف', type: 'object' as const },
        ],
        externalOutputs: [
          { id: 'decision', label: 'Decision', labelAr: 'القرار النهائي', type: 'object' as const },
        ],
      },
    },

    // =========================================================================
    // GROUP 6: المخرجات (Outputs) - Right
    // =========================================================================
    {
      id: 'group-outputs',
      type: 'group',
      position: { x: 700, y: 300 },
      data: {
        type: 'group',
        name: '📤 المخرجات',
        collapsed: true,
        color: '#E91E63',
        config: {},
        childNodes: [
          {
            id: 'output-signal',
            type: 'signalOutput',
            position: { x: 0, y: 0 },
            data: {
              type: 'signalOutput',
              config: { format: 'detailed' },
              status: 'idle',
            },
          },
          {
            id: 'output-alert',
            type: 'alert',
            position: { x: 0, y: 100 },
            data: {
              type: 'alert',
              config: { channels: ['push', 'sound'], priority: 'high' },
              status: 'idle',
            },
          },
          {
            id: 'output-display',
            type: 'display',
            position: { x: 0, y: 200 },
            data: {
              type: 'display',
              config: { format: 'card' },
              status: 'idle',
            },
          },
        ],
        childEdges: [],
        externalInputs: [
          { id: 'decision', label: 'Decision', labelAr: 'القرار', type: 'object' as const },
        ],
        externalOutputs: [],
      },
    },
  ];

  const edges: WorkflowEdge[] = [
    // =========================================================================
    // بيانات السعر → البيانات الاقتصادية + بيانات السوق
    // =========================================================================
    { id: 'e-price-economic', source: 'group-price', target: 'group-economic', sourceHandle: 'normalized', targetHandle: 'normalized' },
    { id: 'e-price-market', source: 'group-price', target: 'group-market', sourceHandle: 'normalized', targetHandle: 'normalized' },

    // =========================================================================
    // All Data Groups → محرك القرار
    // =========================================================================
    { id: 'e-news-decision', source: 'group-news', target: 'group-decision', sourceHandle: 'sentiment', targetHandle: 'sentiment' },
    { id: 'e-economic-decision', source: 'group-economic', target: 'group-decision', sourceHandle: 'regime', targetHandle: 'regime' },
    { id: 'e-market-decision-corr', source: 'group-market', target: 'group-decision', sourceHandle: 'correlation', targetHandle: 'correlation' },
    { id: 'e-market-decision-quant', source: 'group-market', target: 'group-decision', sourceHandle: 'quantitative', targetHandle: 'quantitative' },

    // =========================================================================
    // محرك القرار → المخرجات
    // =========================================================================
    { id: 'e-decision-outputs', source: 'group-decision', target: 'group-outputs', sourceHandle: 'decision', targetHandle: 'decision' },
  ];

  return {
    id,
    name: 'Golden Sight AI v4.0',
    nameAr: 'خوارزمية الرؤية الذهبية v4.0',
    description: 'Organized workflow with 6 clear groups: Price Data, News Sources, Economic Data, Market Data, Decision Engine, and Outputs',
    nodes,
    edges,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

// ============================================================================
// EXPORT / IMPORT
// ============================================================================

export function exportWorkflow(workflow: Workflow): string {
  return JSON.stringify(workflow, null, 2);
}

export function importWorkflow(json: string): Workflow | null {
  try {
    const workflow = JSON.parse(json);
    // Validate required fields
    if (!workflow.nodes || !workflow.edges) {
      throw new Error('Invalid workflow format');
    }
    
    return {
      ...workflow,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch {
    return null;
  }
}

// ============================================================================
// HELPERS
// ============================================================================

export function generateId(): string {
  return `wf-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function generateNodeId(): string {
  return `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}


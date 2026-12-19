/**
 * MultiAINode Component
 * عقدة الذكاء الاصطناعي المتعدد مع إجماع التصويت
 */

import { memo, useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, 
  Settings, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Users,
  Vote,
  ChevronDown,
  ChevronUp,
  Zap
} from 'lucide-react';
import { nodeRegistry } from '../../utils/nodeTypes';

// ============================================================================
// TYPES
// ============================================================================

export interface AIProviderSelection {
  openai: boolean;
  gemini: boolean;
  claude: boolean;
  ollama: boolean;
}

export interface MultiAINodeConfig {
  providers: AIProviderSelection;
  consensusMethod: 'majority_voting' | 'weighted_average' | 'highest_confidence';
  prompt: string;
  temperature: number;
  maxTokens: number;
  parallelExecution: boolean;
}

export interface ProviderResult {
  providerId: string;
  providerName: string;
  decision: string;
  confidence: number;
  status: 'pending' | 'running' | 'completed' | 'error';
}

export interface MultiAINodeData {
  type: string;
  config: MultiAINodeConfig;
  status?: 'idle' | 'running' | 'completed' | 'error';
  providerResults?: ProviderResult[];
  consensusResult?: {
    decision: string;
    confidence: number;
    consensusStrength: string;
  };
  error?: string;
}

interface MultiAINodeProps {
  id: string;
  data: MultiAINodeData;
  selected?: boolean;
}

// ============================================================================
// PROVIDER COLORS
// ============================================================================

const PROVIDER_COLORS: Record<string, string> = {
  openai: '#00E676',
  gemini: '#4285F4',
  claude: '#D97706',
  ollama: '#FF9800',
};

const PROVIDER_NAMES: Record<string, string> = {
  openai: 'GPT-4',
  gemini: 'Gemini',
  claude: 'Claude',
  ollama: 'Ollama',
};

const PROVIDER_NAMES_AR: Record<string, string> = {
  openai: 'جي بي تي',
  gemini: 'جيميناي',
  claude: 'كلود',
  ollama: 'أولاما',
};

// ============================================================================
// COMPONENT
// ============================================================================

export const MultiAINode = memo(function MultiAINode({
  data,
  selected,
}: MultiAINodeProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const nodeType = nodeRegistry['multi-ai'] || nodeRegistry['ai'];
  const status = data.status || 'idle';
  const config = data.config || {
    providers: { openai: true, gemini: true, claude: false, ollama: false },
    consensusMethod: 'majority_voting',
    prompt: '',
    temperature: 0.7,
    maxTokens: 1000,
    parallelExecution: true,
  };

  const enabledProviders = Object.entries(config.providers)
    .filter(([_, enabled]) => enabled)
    .map(([id]) => id);

  const getStatusIcon = () => {
    switch (status) {
      case 'running':
        return (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <Loader2 className="w-3 h-3 text-[#F5C518]" />
          </motion.div>
        );
      case 'completed':
        return <CheckCircle2 className="w-3 h-3 text-[#00E676]" />;
      case 'error':
        return <AlertCircle className="w-3 h-3 text-[#FF1744]" />;
      default:
        return <Users className="w-3 h-3 text-[#7C4DFF]" />;
    }
  };

  const getStatusBorder = () => {
    switch (status) {
      case 'running':
        return 'border-[#F5C518]';
      case 'completed':
        return 'border-[#00E676]';
      case 'error':
        return 'border-[#FF1744]';
      default:
        return selected ? 'border-[#7C4DFF]' : 'border-zinc-700';
    }
  };

  const getConsensusMethodLabel = (method: string) => {
    switch (method) {
      case 'majority_voting':
        return 'تصويت الأغلبية';
      case 'weighted_average':
        return 'المتوسط المرجح';
      case 'highest_confidence':
        return 'الأعلى ثقة';
      default:
        return method;
    }
  };

  const getProviderStatusIcon = (result: ProviderResult) => {
    switch (result.status) {
      case 'running':
        return (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
          >
            <Loader2 className="w-3 h-3" style={{ color: PROVIDER_COLORS[result.providerId] }} />
          </motion.div>
        );
      case 'completed':
        return <CheckCircle2 className="w-3 h-3" style={{ color: PROVIDER_COLORS[result.providerId] }} />;
      case 'error':
        return <AlertCircle className="w-3 h-3 text-[#FF1744]" />;
      default:
        return <div className="w-3 h-3 rounded-full bg-zinc-700" />;
    }
  };

  return (
    <motion.div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        min-w-[260px] bg-zinc-900 rounded-lg border-2 transition-all
        ${getStatusBorder()}
        ${selected ? 'shadow-lg shadow-[#7C4DFF]/20' : ''}
      `}
    >
      {/* Input Handles */}
      {nodeType?.inputs?.map((input, index) => (
        <Handle
          key={input.id}
          type="target"
          position={Position.Left}
          id={input.id}
          style={{
            top: `${((index + 1) / ((nodeType.inputs?.length || 1) + 1)) * 100}%`,
            width: 12,
            height: 12,
            background: '#3f3f46',
            border: '2px solid #71717a',
          }}
          title={input.labelAr}
        />
      ))}

      {/* Header with gradient */}
      <div className="relative px-3 py-2 rounded-t-lg bg-gradient-to-r from-[#7C4DFF]/30 via-[#4285F4]/20 to-[#00E676]/10">
        {/* Animated multi-color effect */}
        {status === 'running' && (
          <motion.div
            className="absolute inset-0 rounded-t-lg opacity-50"
            animate={{
              background: [
                'linear-gradient(90deg, rgba(124, 77, 255, 0.4), rgba(66, 133, 244, 0.4), rgba(0, 230, 118, 0.4))',
                'linear-gradient(90deg, rgba(0, 230, 118, 0.4), rgba(124, 77, 255, 0.4), rgba(66, 133, 244, 0.4))',
                'linear-gradient(90deg, rgba(66, 133, 244, 0.4), rgba(0, 230, 118, 0.4), rgba(124, 77, 255, 0.4))',
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}

        <div className="relative flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7C4DFF] via-[#4285F4] to-[#00E676] flex items-center justify-center">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-mono font-bold text-white truncate">
              ذكاء اصطناعي متعدد
            </div>
            <div className="text-[10px] text-[#7C4DFF] truncate">
              Multi-AI Ensemble
            </div>
          </div>
          <div className="flex items-center gap-1">
            {getStatusIcon()}
          </div>
        </div>
      </div>

      {/* Provider indicators */}
      <div className="px-3 py-2 border-t border-zinc-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] text-zinc-500">النماذج النشطة:</span>
          <span className="text-xs text-white font-mono">{enabledProviders.length}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(config.providers).map(([id, enabled]) => (
            <motion.div
              key={id}
              className={`
                px-2 py-1 rounded text-[9px] font-mono flex items-center gap-1
                ${enabled 
                  ? 'bg-zinc-800' 
                  : 'bg-zinc-900/50 opacity-40'
                }
              `}
              style={{
                borderLeft: enabled ? `2px solid ${PROVIDER_COLORS[id]}` : '2px solid #3f3f46',
              }}
              whileHover={{ scale: enabled ? 1.05 : 1 }}
            >
              <div 
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: enabled ? PROVIDER_COLORS[id] : '#3f3f46' }}
              />
              <span className={enabled ? 'text-white' : 'text-zinc-600'}>
                {PROVIDER_NAMES[id]}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Consensus method */}
      <div className="px-3 py-2 border-t border-zinc-800 bg-zinc-950/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Vote className="w-3 h-3 text-[#7C4DFF]" />
            <span className="text-[10px] text-zinc-500">طريقة الإجماع:</span>
          </div>
          <span className="text-[10px] text-[#7C4DFF] font-mono">
            {getConsensusMethodLabel(config.consensusMethod)}
          </span>
        </div>
      </div>

      {/* Provider Results (when running or completed) */}
      <AnimatePresence>
        {(status === 'running' || status === 'completed') && data.providerResults && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-3 py-2 border-t border-zinc-800"
          >
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full flex items-center justify-between text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <span>نتائج النماذج</span>
              {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-2 space-y-1"
                >
                  {data.providerResults.map((result) => (
                    <div
                      key={result.providerId}
                      className="flex items-center justify-between py-1 px-2 bg-zinc-800/50 rounded"
                    >
                      <div className="flex items-center gap-2">
                        {getProviderStatusIcon(result)}
                        <span className="text-[10px] text-white font-mono">
                          {PROVIDER_NAMES_AR[result.providerId]}
                        </span>
                      </div>
                      {result.status === 'completed' && (
                        <div className="flex items-center gap-2">
                          <span 
                            className="text-[9px] font-bold px-1.5 py-0.5 rounded"
                            style={{
                              backgroundColor: `${PROVIDER_COLORS[result.providerId]}20`,
                              color: PROVIDER_COLORS[result.providerId],
                            }}
                          >
                            {result.decision}
                          </span>
                          <span className="text-[9px] text-zinc-500">
                            {result.confidence}%
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Consensus Result */}
      {status === 'completed' && data.consensusResult && (
        <div className="px-3 py-2 border-t border-zinc-800 bg-gradient-to-r from-[#00E676]/10 to-transparent">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-3 h-3 text-[#00E676]" />
            <span className="text-[10px] text-zinc-500">نتيجة الإجماع:</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#00E676]">
              {data.consensusResult.decision}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-white">
                {data.consensusResult.confidence.toFixed(0)}%
              </span>
              <span className={`
                text-[9px] px-1.5 py-0.5 rounded font-mono
                ${data.consensusResult.consensusStrength === 'strong' 
                  ? 'bg-[#00E676]/20 text-[#00E676]' 
                  : data.consensusResult.consensusStrength === 'moderate'
                  ? 'bg-[#F5C518]/20 text-[#F5C518]'
                  : 'bg-[#FF1744]/20 text-[#FF1744]'
                }
              `}>
                {data.consensusResult.consensusStrength === 'strong' ? 'إجماع قوي' :
                 data.consensusResult.consensusStrength === 'moderate' ? 'إجماع متوسط' : 'إجماع ضعيف'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Error display */}
      {status === 'error' && data.error && (
        <div className="px-3 py-2 border-t border-zinc-800 bg-[#FF1744]/10">
          <div className="text-[10px] text-[#FF1744]">{data.error}</div>
        </div>
      )}

      {/* Footer */}
      <div className="px-3 py-1.5 border-t border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[9px] text-zinc-600">
          <span>{config.parallelExecution ? 'متوازي' : 'متسلسل'}</span>
          <span>•</span>
          <span>Temp: {config.temperature}</span>
        </div>
        <Settings className="w-3 h-3 text-zinc-600" />
      </div>

      {/* Output Handles */}
      {nodeType?.outputs?.map((output, index) => (
        <Handle
          key={output.id}
          type="source"
          position={Position.Right}
          id={output.id}
          style={{
            top: `${((index + 1) / ((nodeType.outputs?.length || 1) + 1)) * 100}%`,
            width: 12,
            height: 12,
            background: '#7C4DFF',
            border: '2px solid #7C4DFF',
          }}
          title={output.labelAr}
        />
      ))}
    </motion.div>
  );
});

















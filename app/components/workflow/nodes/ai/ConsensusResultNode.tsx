/**
 * ConsensusResultNode Component
 * عقدة عرض نتائج الإجماع
 */

import { memo, useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Vote, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Minus,
  ChevronDown,
  ChevronUp,
  Users,
  Zap
} from 'lucide-react';
import { nodeRegistry } from '../../utils/nodeTypes';

// ============================================================================
// TYPES
// ============================================================================

export interface ConsensusVote {
  providerId: string;
  providerName: string;
  decision: string;
  confidence: number;
  reasoning: string;
  reasoningAr: string;
}

export interface ConsensusResultData {
  type: string;
  status?: 'idle' | 'completed' | 'error';
  result?: {
    decision: string;
    votes: Record<string, number>;
    confidence: number;
    consensusStrength: 'strong' | 'moderate' | 'weak' | 'no_consensus';
    agreeing: string[];
    dissent: string[];
    combinedReasoningAr: string;
    keyFactors: string[];
    priceTarget?: number;
    participatingModels: number;
  };
  individualVotes?: ConsensusVote[];
  error?: string;
}

interface ConsensusResultNodeProps {
  id: string;
  data: ConsensusResultData;
  selected?: boolean;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const DECISION_COLORS: Record<string, string> = {
  'STRONG_BUY': '#00E676',
  'DIP_BUY': '#4CAF50',
  'HOLD': '#F5C518',
  'RALLY_SELL': '#FF9800',
  'BIG_SHORT': '#FF1744',
  'LIQUIDATE': '#B71C1C',
};

const DECISION_LABELS: Record<string, string> = {
  'STRONG_BUY': 'شراء قوي',
  'DIP_BUY': 'شراء عند الهبوط',
  'HOLD': 'احتفاظ',
  'RALLY_SELL': 'بيع عند الارتفاع',
  'BIG_SHORT': 'بيع مكشوف',
  'LIQUIDATE': 'تسييل',
};

// ============================================================================
// COMPONENT
// ============================================================================

export const ConsensusResultNode = memo(function ConsensusResultNode({
  data,
  selected,
}: ConsensusResultNodeProps) {
  const [showDetails, setShowDetails] = useState(false);

  const nodeType = nodeRegistry['consensus-result'] || nodeRegistry['display'];
  const status = data.status || 'idle';
  const result = data.result;

  const getDecisionIcon = (decision: string) => {
    if (decision.includes('BUY')) {
      return <TrendingUp className="w-4 h-4" />;
    }
    if (decision.includes('SELL') || decision.includes('SHORT') || decision === 'LIQUIDATE') {
      return <TrendingDown className="w-4 h-4" />;
    }
    return <Minus className="w-4 h-4" />;
  };

  const getStrengthColor = (strength: string) => {
    switch (strength) {
      case 'strong': return '#00E676';
      case 'moderate': return '#F5C518';
      case 'weak': return '#FF9800';
      default: return '#FF1744';
    }
  };

  const getStrengthLabel = (strength: string) => {
    switch (strength) {
      case 'strong': return 'إجماع قوي';
      case 'moderate': return 'إجماع متوسط';
      case 'weak': return 'إجماع ضعيف';
      default: return 'لا إجماع';
    }
  };

  return (
    <motion.div
      className={`
        min-w-[280px] bg-zinc-900 rounded-lg border-2 transition-all
        ${status === 'completed' && result 
          ? `border-[${DECISION_COLORS[result.decision] || '#7C4DFF'}]` 
          : selected ? 'border-[#7C4DFF]' : 'border-zinc-700'
        }
        ${selected ? 'shadow-lg shadow-[#7C4DFF]/20' : ''}
      `}
      style={{
        borderColor: status === 'completed' && result 
          ? DECISION_COLORS[result.decision] || '#7C4DFF'
          : selected ? '#7C4DFF' : '#3f3f46'
      }}
    >
      {/* Input Handle */}
      <Handle
        type="target"
        position={Position.Left}
        id="consensus-input"
        style={{
          top: '50%',
          width: 12,
          height: 12,
          background: '#3f3f46',
          border: '2px solid #71717a',
        }}
      />

      {/* Header */}
      <div className="relative px-3 py-2 rounded-t-lg bg-gradient-to-r from-[#7C4DFF]/30 to-transparent">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7C4DFF] to-[#7C4DFF]/60 flex items-center justify-center">
            <Vote className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-mono font-bold text-white truncate">
              نتيجة الإجماع
            </div>
            <div className="text-[10px] text-[#7C4DFF] truncate">
              Consensus Result
            </div>
          </div>
          {status === 'completed' && (
            <CheckCircle2 className="w-4 h-4 text-[#00E676]" />
          )}
        </div>
      </div>

      {/* Waiting state */}
      {status === 'idle' && (
        <div className="px-3 py-4 text-center">
          <Users className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
          <div className="text-xs text-zinc-500">في انتظار نتائج النماذج...</div>
        </div>
      )}

      {/* Main Decision Display */}
      {status === 'completed' && result && (
        <>
          <div 
            className="px-4 py-3 border-t border-zinc-800"
            style={{ backgroundColor: `${DECISION_COLORS[result.decision]}10` }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${DECISION_COLORS[result.decision]}30` }}
                >
                  {getDecisionIcon(result.decision)}
                </div>
                <div>
                  <div 
                    className="text-lg font-bold font-mono"
                    style={{ color: DECISION_COLORS[result.decision] }}
                  >
                    {DECISION_LABELS[result.decision] || result.decision}
                  </div>
                  <div className="text-[10px] text-zinc-500">
                    {result.decision}
                  </div>
                </div>
              </div>
              <div className="text-left">
                <div className="text-xl font-bold text-white">
                  {result.confidence.toFixed(0)}%
                </div>
                <div className="text-[10px] text-zinc-500">ثقة</div>
              </div>
            </div>

            {/* Consensus Strength Bar */}
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1">
                <span 
                  className="text-[10px] font-mono"
                  style={{ color: getStrengthColor(result.consensusStrength) }}
                >
                  {getStrengthLabel(result.consensusStrength)}
                </span>
                <span className="text-[10px] text-zinc-500">
                  {result.agreeing.length}/{result.participatingModels} موافق
                </span>
              </div>
              <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: getStrengthColor(result.consensusStrength) }}
                  initial={{ width: 0 }}
                  animate={{ width: `${(result.agreeing.length / result.participatingModels) * 100}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>
            </div>
          </div>

          {/* Votes breakdown */}
          <div className="px-3 py-2 border-t border-zinc-800">
            <div className="flex flex-wrap gap-1">
              {Object.entries(result.votes).map(([decision, count]) => (
                <div
                  key={decision}
                  className="px-2 py-1 rounded text-[9px] font-mono flex items-center gap-1"
                  style={{
                    backgroundColor: `${DECISION_COLORS[decision]}20`,
                    color: DECISION_COLORS[decision],
                  }}
                >
                  <span>{decision}</span>
                  <span className="text-white bg-zinc-800 px-1 rounded">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Key Factors */}
          {result.keyFactors && result.keyFactors.length > 0 && (
            <div className="px-3 py-2 border-t border-zinc-800 bg-zinc-950/50">
              <div className="text-[10px] text-zinc-500 mb-1">العوامل الرئيسية:</div>
              <div className="flex flex-wrap gap-1">
                {result.keyFactors.slice(0, 4).map((factor, i) => (
                  <span
                    key={i}
                    className="px-1.5 py-0.5 bg-[#7C4DFF]/20 rounded text-[9px] text-[#7C4DFF]"
                  >
                    {factor}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Price Target */}
          {result.priceTarget && (
            <div className="px-3 py-2 border-t border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Zap className="w-3 h-3 text-[#F5C518]" />
                <span className="text-[10px] text-zinc-500">السعر المستهدف:</span>
              </div>
              <span className="text-xs font-bold text-[#F5C518]">
                ${result.priceTarget.toFixed(2)}
              </span>
            </div>
          )}

          {/* Agreeing & Dissenting */}
          <div className="px-3 py-2 border-t border-zinc-800">
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="w-full flex items-center justify-between text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <span>تفاصيل التصويت</span>
              {showDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            <AnimatePresence>
              {showDetails && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-2 space-y-2"
                >
                  {/* Agreeing */}
                  <div>
                    <div className="text-[9px] text-[#00E676] mb-1">موافقون:</div>
                    <div className="flex flex-wrap gap-1">
                      {result.agreeing.map((name) => (
                        <span
                          key={name}
                          className="px-1.5 py-0.5 bg-[#00E676]/20 rounded text-[9px] text-[#00E676]"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Dissenting */}
                  {result.dissent.length > 0 && (
                    <div>
                      <div className="text-[9px] text-[#FF9800] mb-1">معارضون:</div>
                      <div className="flex flex-wrap gap-1">
                        {result.dissent.map((name) => (
                          <span
                            key={name}
                            className="px-1.5 py-0.5 bg-[#FF9800]/20 rounded text-[9px] text-[#FF9800]"
                          >
                            {name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Combined Reasoning */}
                  {result.combinedReasoningAr && (
                    <div className="mt-2 p-2 bg-zinc-800/50 rounded">
                      <div className="text-[9px] text-zinc-500 mb-1">التحليل المجمع:</div>
                      <div className="text-[10px] text-zinc-300 leading-relaxed line-clamp-3">
                        {result.combinedReasoningAr.slice(0, 200)}...
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      )}

      {/* Error state */}
      {status === 'error' && data.error && (
        <div className="px-3 py-3 border-t border-zinc-800 bg-[#FF1744]/10">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#FF1744]" />
            <span className="text-xs text-[#FF1744]">{data.error}</span>
          </div>
        </div>
      )}

      {/* Output Handle */}
      <Handle
        type="source"
        position={Position.Right}
        id="consensus-output"
        style={{
          top: '50%',
          width: 12,
          height: 12,
          background: '#7C4DFF',
          border: '2px solid #7C4DFF',
        }}
      />
    </motion.div>
  );
});

















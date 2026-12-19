/**
 * AINode Component
 * عقدة الذكاء الاصطناعي المخصص مع Custom Prompt
 */

import { memo, useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion } from 'motion/react';
import { 
  Brain, 
  Settings, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Sparkles,
  Edit3
} from 'lucide-react';
import { nodeRegistry } from '../../utils/nodeTypes';

export interface AINodeConfig {
  model: 'openai' | 'gemini' | 'local';
  prompt: string;
  variables: string[];
  temperature: number;
  maxTokens: number;
}

export interface AINodeData {
  type: string;
  config: AINodeConfig;
  status?: 'idle' | 'running' | 'completed' | 'error';
  result?: any;
  error?: string;
}

interface AINodeProps {
  id: string;
  data: AINodeData;
  selected?: boolean;
  onEditPrompt?: () => void;
}

export const AINode = memo(function AINode({
  data,
  selected,
}: AINodeProps) {
  const [isHovered, setIsHovered] = useState(false);
  const nodeType = nodeRegistry['ai'];
  const status = data.status || 'idle';
  const config = data.config;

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
        return <Sparkles className="w-3 h-3 text-[#7C4DFF]" />;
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

  const getModelLabel = (model: string) => {
    switch (model) {
      case 'openai':
        return 'OpenAI GPT';
      case 'gemini':
        return 'Google Gemini';
      case 'local':
        return 'Local Model';
      default:
        return model;
    }
  };

  return (
    <motion.div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        min-w-[220px] bg-zinc-900 rounded-lg border-2 transition-all
        ${getStatusBorder()}
        ${selected ? 'shadow-lg shadow-[#7C4DFF]/20' : ''}
      `}
    >
      {/* Input Handles */}
      {nodeType?.inputs.map((input, index) => (
        <Handle
          key={input.id}
          type="target"
          position={Position.Left}
          id={input.id}
          style={{
            top: `${((index + 1) / (nodeType.inputs.length + 1)) * 100}%`,
            width: 12,
            height: 12,
            background: '#3f3f46',
            border: '2px solid #71717a',
          }}
          title={input.labelAr}
        />
      ))}

      {/* Header with gradient */}
      <div className="relative px-3 py-2 rounded-t-lg bg-gradient-to-r from-[#7C4DFF]/30 to-[#7C4DFF]/10">
        {/* Animated glow effect */}
        {status === 'running' && (
          <motion.div
            className="absolute inset-0 rounded-t-lg"
            animate={{
              background: [
                'linear-gradient(90deg, transparent, rgba(124, 77, 255, 0.3), transparent)',
                'linear-gradient(90deg, transparent, rgba(124, 77, 255, 0.1), transparent)',
              ],
            }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        )}

        <div className="relative flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7C4DFF] to-[#7C4DFF]/60 flex items-center justify-center">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-mono font-bold text-white truncate">
              ذكاء اصطناعي مخصص
            </div>
            <div className="text-[10px] text-[#7C4DFF] truncate">
              Custom AI Node
            </div>
          </div>
          <div className="flex items-center gap-1">
            {getStatusIcon()}
          </div>
        </div>
      </div>

      {/* Model selector */}
      <div className="px-3 py-2 border-t border-zinc-800">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-zinc-500">النموذج:</span>
          <span className="text-xs text-white font-mono">
            {getModelLabel(config.model)}
          </span>
        </div>
      </div>

      {/* Prompt preview */}
      <div className="px-3 py-2 border-t border-zinc-800 bg-zinc-950/50">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] text-zinc-500">Prompt:</span>
          <button className="p-1 hover:bg-zinc-800 rounded transition-colors">
            <Edit3 className="w-3 h-3 text-zinc-500 hover:text-[#7C4DFF]" />
          </button>
        </div>
        <div className="text-[10px] text-zinc-400 font-mono line-clamp-2 max-h-[32px] overflow-hidden">
          {config.prompt?.slice(0, 60) || 'No prompt defined...'}
          {config.prompt && config.prompt.length > 60 && '...'}
        </div>
      </div>

      {/* Variables */}
      {config.variables && config.variables.length > 0 && (
        <div className="px-3 py-2 border-t border-zinc-800">
          <div className="flex flex-wrap gap-1">
            {config.variables.map((v: string) => (
              <span
                key={v}
                className="px-1.5 py-0.5 bg-[#7C4DFF]/20 rounded text-[9px] text-[#7C4DFF] font-mono"
              >
                {`{{${v}}}`}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Result preview */}
      {status === 'completed' && data.result && (
        <div className="px-3 py-2 border-t border-zinc-800 bg-[#00E676]/10">
          <div className="text-[10px] text-zinc-500 mb-1">النتيجة:</div>
          <div className="text-xs text-[#00E676] font-mono truncate max-w-[180px]">
            {typeof data.result === 'object'
              ? JSON.stringify(data.result).slice(0, 40) + '...'
              : String(data.result).slice(0, 40)}
          </div>
        </div>
      )}

      {/* Error display */}
      {status === 'error' && data.error && (
        <div className="px-3 py-2 border-t border-zinc-800 bg-[#FF1744]/10">
          <div className="text-[10px] text-[#FF1744]">{data.error}</div>
        </div>
      )}

      {/* Settings indicator */}
      <div className="px-3 py-1.5 border-t border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[9px] text-zinc-600">
          <span>Temp: {config.temperature}</span>
          <span>•</span>
          <span>Max: {config.maxTokens}</span>
        </div>
        <Settings className="w-3 h-3 text-zinc-600" />
      </div>

      {/* Output Handles */}
      {nodeType?.outputs.map((output, index) => (
        <Handle
          key={output.id}
          type="source"
          position={Position.Right}
          id={output.id}
          style={{
            top: `${((index + 1) / (nodeType.outputs.length + 1)) * 100}%`,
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


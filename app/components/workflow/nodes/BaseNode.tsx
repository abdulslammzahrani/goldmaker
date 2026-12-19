/**
 * BaseNode Component
 * القالب الأساسي لجميع العقد
 */

import { memo, ReactNode } from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion } from 'motion/react';
import { 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  Settings,
  XCircle,
  AlertTriangle,
  Inbox,
} from 'lucide-react';
import { nodeRegistry } from '../utils/nodeTypes';
import { StatusBadge } from '../StatusBadge';
import { getWorkflowHealthMonitor } from '../../../services/workflow/WorkflowHealthMonitor';
import { createInitialNodeStatus } from '../utils/nodeStatus';

export interface BaseNodeData {
  type: string;
  config: Record<string, any>;
  status?: 'idle' | 'running' | 'completed' | 'error';
  result?: any;
  error?: string;
}

interface BaseNodeProps {
  id: string;
  data: BaseNodeData;
  selected?: boolean;
  icon: ReactNode;
  color: string;
  onConfigure?: () => void;
}

export const BaseNode = memo(function BaseNode({
  id,
  data,
  selected,
  icon,
  color,
  onConfigure,
}: BaseNodeProps) {
  const nodeType = nodeRegistry[data.type];
  const status = data.status || 'idle';
  
  // Get node status from health monitor
  const healthMonitor = getWorkflowHealthMonitor();
  const nodeStatus = healthMonitor.getNodeStatus(id) || createInitialNodeStatus(id, nodeType?.inputs.length || 0, nodeType?.outputs.length || 0);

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
        return null;
    }
  };

  const getStatusBorder = () => {
    // First check nodeStatus from health monitor (has priority)
    switch (nodeStatus.status) {
      case 'running':
        return 'border-blue-500';
      case 'completed':
        return 'border-green-500';
      case 'error':
        return 'border-red-500';
      case 'warning':
        return 'border-yellow-500';
      case 'no_data':
        return 'border-orange-500';
      case 'disabled':
        return 'border-zinc-600';
      case 'idle':
      default:
        // Fall back to data.status
        switch (status) {
          case 'running':
            return 'border-[#F5C518]';
          case 'completed':
            return 'border-[#00E676]';
          case 'error':
            return 'border-[#FF1744]';
          default:
            return selected ? 'border-white' : 'border-zinc-700';
        }
    }
  };

  return (
    <div
      className={`
        min-w-[180px] bg-zinc-900 rounded-lg border-2 transition-all relative
        ${getStatusBorder()}
        ${selected ? 'shadow-lg shadow-white/10' : ''}
      `}
    >
      {/* Status Badge - Larger and More Visible */}
      <div className="absolute -top-3 -right-3 z-20">
        <StatusBadge status={nodeStatus} size="md" showDetails={false} />
      </div>
      
      {/* Status Border Glow - Very Visible */}
      {nodeStatus.status === 'error' && (
        <motion.div
          className="absolute inset-0 rounded-lg border-4 border-red-500"
          animate={{
            boxShadow: [
              '0 0 20px rgba(239, 68, 68, 0.5)',
              '0 0 40px rgba(239, 68, 68, 0.8)',
              '0 0 20px rgba(239, 68, 68, 0.5)',
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
      
      {nodeStatus.status === 'warning' && (
        <motion.div
          className="absolute inset-0 rounded-lg border-4 border-yellow-500"
          animate={{
            boxShadow: [
              '0 0 15px rgba(245, 158, 11, 0.4)',
              '0 0 30px rgba(245, 158, 11, 0.6)',
              '0 0 15px rgba(245, 158, 11, 0.4)',
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
      
      {nodeStatus.status === 'running' && (
        <motion.div
          className="absolute inset-0 rounded-lg border-4 border-blue-500"
          animate={{
            boxShadow: [
              '0 0 15px rgba(59, 130, 246, 0.4)',
              '0 0 30px rgba(59, 130, 246, 0.6)',
              '0 0 15px rgba(59, 130, 246, 0.4)',
            ],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
      
      {nodeStatus.status === 'no_data' && (
        <motion.div
          className="absolute inset-0 rounded-lg border-4 border-orange-500"
          animate={{
            boxShadow: [
              '0 0 15px rgba(249, 115, 22, 0.4)',
              '0 0 30px rgba(249, 115, 22, 0.6)',
              '0 0 15px rgba(249, 115, 22, 0.4)',
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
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

      {/* Header */}
      <div
        className="flex items-center gap-2 px-3 py-2 rounded-t-lg"
        style={{ backgroundColor: `${color}20` }}
      >
        <div
          className="w-6 h-6 rounded flex items-center justify-center"
          style={{ backgroundColor: `${color}30` }}
        >
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-mono font-bold text-white truncate">
            {nodeType?.labelAr || data.type}
          </div>
          <div className="text-[10px] text-zinc-500 truncate">
            {nodeType?.label || data.type}
          </div>
        </div>
        <div className="flex items-center gap-1">
          {getStatusIcon()}
          {onConfigure && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onConfigure();
              }}
              className="p-1 hover:bg-zinc-800 rounded transition-colors"
            >
              <Settings className="w-3 h-3 text-zinc-500 hover:text-white" />
            </button>
          )}
        </div>
      </div>

      {/* Body - show result preview when completed */}
      {status === 'completed' && data.result && (
        <div className="px-3 py-2 border-t border-zinc-800">
          <div className="text-[10px] text-zinc-500 mb-1">النتيجة:</div>
          <div className="text-xs text-zinc-300 font-mono truncate max-w-[160px]">
            {typeof data.result === 'object' 
              ? JSON.stringify(data.result).slice(0, 40) + '...'
              : String(data.result).slice(0, 40)}
          </div>
        </div>
      )}

      {/* Error display - Very Visible */}
      {(status === 'error' || nodeStatus.status === 'error') && (data.error || nodeStatus.errorMessage) && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="px-3 py-3 border-t-2 border-red-500 bg-red-950/70"
        >
          <div className="flex items-start gap-2">
            <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="text-xs font-bold text-red-300">
                {nodeStatus.errorMessage || data.error}
              </div>
              {nodeStatus.lastExecutionTime && (
                <div className="text-[10px] text-red-400/70 mt-1">
                  {nodeStatus.lastExecutionTime.toLocaleTimeString('ar-SA')}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
      
      {/* Warning display - Very Visible */}
      {nodeStatus.status === 'warning' && nodeStatus.warningMessage && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="px-3 py-3 border-t-2 border-yellow-500 bg-yellow-950/70"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs font-bold text-yellow-300">{nodeStatus.warningMessage}</div>
          </div>
        </motion.div>
      )}

      {/* No Data display - Very Visible (Orange) */}
      {nodeStatus.status === 'no_data' && nodeStatus.warningMessage && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="px-3 py-3 border-t-2 border-orange-500 bg-orange-950/70"
        >
          <div className="flex items-start gap-2">
            <Inbox className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs font-bold text-orange-300">{nodeStatus.warningMessage}</div>
          </div>
        </motion.div>
      )}

      {/* Ports labels */}
      <div className="px-3 py-2 border-t border-zinc-800">
        <div className="flex justify-between text-[9px] text-zinc-600">
          <div>
            {nodeType?.inputs.map(i => i.labelAr).join(', ') || 'لا مدخلات'}
          </div>
          <div>
            {nodeType?.outputs.map(o => o.labelAr).join(', ') || 'لا مخرجات'}
          </div>
        </div>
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
            background: color,
            border: `2px solid ${color}`,
          }}
          title={output.labelAr}
        />
      ))}
    </div>
  );
});

// ============================================================================
// CATEGORY COLORS
// ============================================================================

export const categoryColors: Record<string, string> = {
  input: '#F5C518',
  processing: '#00BCD4',
  ai: '#7C4DFF',
  output: '#00E676',
};

export const getCategoryColor = (category: string): string => {
  return categoryColors[category] || '#71717a';
};


/**
 * GroupNode Component
 * عقدة المجموعة - تجمع عدة عقد في عقدة واحدة
 */

import { memo, useState, useCallback } from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion } from 'motion/react';
import {
  Package,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Layers,
  Plus,
} from 'lucide-react';
import { GroupNodeData, nodeRegistry } from '../utils/nodeTypes';

interface GroupNodeProps {
  id: string;
  data: GroupNodeData;
  selected?: boolean;
}

export const GroupNode = memo(function GroupNode({
  id,
  data,
  selected,
}: GroupNodeProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  
  const {
    name = 'مجموعة',
    childNodes = [],
    color = '#9C27B0',
    status = 'idle',
    error,
  } = data;

  const nodeCount = childNodes.length;
  
  // Calculate external inputs/outputs
  const externalInputs = data.externalInputs || [];
  const externalOutputs = data.externalOutputs || [];

  // Toggle expanded state
  const toggleExpand = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsExpanded(prev => !prev);
  }, []);

  // Handle drag over for drop zone
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    
    // Get the node type from the drag data
    const nodeType = e.dataTransfer.getData('application/reactflow');
    if (nodeType) {
      // Dispatch custom event for WorkflowCanvas to handle
      const customEvent = new CustomEvent('addNodeToGroup', {
        detail: { groupId: id, nodeType },
        bubbles: true,
      });
      e.currentTarget.dispatchEvent(customEvent);
    }
  }, [id]);

  // Get status icon
  const getStatusIcon = () => {
    switch (status) {
      case 'running':
        return (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <Loader2 className="w-4 h-4 text-amber-400" />
          </motion.div>
        );
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-green-400" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      default:
        return <Package className="w-4 h-4" style={{ color }} />;
    }
  };

  // Get child node names for preview
  const getChildNodeNames = () => {
    return childNodes.slice(0, 3).map((node) => {
      const nodeDef = nodeRegistry[node.data?.type];
      return nodeDef?.labelAr || node.data?.type || 'عقدة';
    });
  };

  // Get border color based on status
  const getBorderClass = () => {
    if (isDragOver) return 'border-green-500 shadow-green-500/40 border-dashed';
    if (status === 'running') return 'border-amber-500 shadow-amber-500/20';
    if (status === 'completed') return 'border-green-500 shadow-green-500/20';
    if (status === 'error') return 'border-red-500 shadow-red-500/20';
    if (selected) return 'border-purple-500 shadow-purple-500/30';
    return 'border-zinc-700 shadow-black/50';
  };

  return (
    <div
      className={`
        relative bg-gradient-to-br from-zinc-900 to-zinc-950 rounded-xl
        border-2 transition-all duration-200 shadow-xl
        ${getBorderClass()}
      `}
      style={{
        minWidth: isExpanded ? 300 : 200,
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drop zone overlay */}
      {isDragOver && (
        <div className="absolute inset-0 bg-green-500/10 rounded-xl flex items-center justify-center z-10 pointer-events-none">
          <div className="flex items-center gap-2 text-green-400 bg-zinc-900/90 px-3 py-2 rounded-lg">
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium">إضافة للمجموعة</span>
          </div>
        </div>
      )}

      {/* Input Handles */}
      {externalInputs.map((input, index) => (
        <Handle
          key={input.id}
          type="target"
          position={Position.Left}
          id={input.id}
          className="!w-3 !h-3 !bg-blue-500 !border-2 !border-blue-300"
          style={{
            top: `${((index + 1) / (externalInputs.length + 1)) * 100}%`,
          }}
        />
      ))}

      {/* Fallback single input handle */}
      {externalInputs.length === 0 && (
        <Handle
          type="target"
          position={Position.Left}
          id="input"
          className="!w-3 !h-3 !bg-blue-500 !border-2 !border-blue-300"
          style={{ top: '50%' }}
        />
      )}

      {/* Header */}
      <div
        className="px-3 py-2.5 flex items-center justify-between border-b border-zinc-800 rounded-t-xl cursor-move"
        style={{ backgroundColor: `${color}20` }}
      >
        <div className="flex items-center gap-2">
          {getStatusIcon()}
          <span className="font-bold text-white text-sm">{name}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2 py-0.5 bg-zinc-800/80 rounded-full text-zinc-400">
            {nodeCount} عقد
          </span>
          <button
            onClick={toggleExpand}
            className="p-1.5 hover:bg-zinc-700 rounded-lg transition-colors cursor-pointer"
            title={isExpanded ? 'طي' : 'فتح المحتوى'}
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-zinc-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-zinc-400" />
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="px-3 py-2.5">
        {!isExpanded ? (
          // Collapsed view - compact summary
          <div>
            <div className="flex flex-wrap gap-1 mb-2">
              {getChildNodeNames().map((nodeName, i) => (
                <span
                  key={i}
                  className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400"
                >
                  {nodeName}
                </span>
              ))}
              {nodeCount > 3 && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-700 text-zinc-500">
                  +{nodeCount - 3}
                </span>
              )}
            </div>
            
            {/* IO Summary */}
            <div className="flex items-center justify-between text-[10px] text-zinc-500">
              <span>← {externalInputs.length || 0} مدخل</span>
              <span>{externalOutputs.length || 0} مخرج →</span>
            </div>
          </div>
        ) : (
          // Expanded view - full details
          <div>
            {/* Child nodes list */}
            <div className="space-y-1.5 mb-2">
              {childNodes.map((node, i) => {
                const nodeDef = nodeRegistry[node.data?.type];
                return (
                  <div
                    key={node.id || i}
                    className="flex items-center gap-2 p-2 bg-zinc-800/50 rounded-lg text-xs border border-zinc-700/50"
                  >
                    <div
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: nodeDef?.color || '#666' }}
                    />
                    <span className="text-zinc-300 flex-1 text-[11px]">
                      {nodeDef?.labelAr || node.data?.type}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* IO Summary */}
            <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-2 border-t border-zinc-800">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <span>{externalInputs.length || 0} مدخل</span>
              </div>
              <div className="flex items-center gap-1">
                <span>{externalOutputs.length || 0} مخرج</span>
                <div className="w-2 h-2 rounded-full bg-green-500" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Error display */}
      {status === 'error' && error && (
        <div className="px-3 py-2 bg-red-500/10 border-t border-red-500/30 rounded-b-xl">
          <p className="text-[10px] text-red-400 truncate">{error}</p>
        </div>
      )}

      {/* Output Handles */}
      {externalOutputs.map((output, index) => (
        <Handle
          key={output.id}
          type="source"
          position={Position.Right}
          id={output.id}
          className="!w-3 !h-3 !bg-green-500 !border-2 !border-green-300"
          style={{
            top: `${((index + 1) / (externalOutputs.length + 1)) * 100}%`,
          }}
        />
      ))}

      {/* Fallback single output handle */}
      {externalOutputs.length === 0 && (
        <Handle
          type="source"
          position={Position.Right}
          id="output"
          className="!w-3 !h-3 !bg-green-500 !border-2 !border-green-300"
          style={{ top: '50%' }}
        />
      )}

      {/* Group indicator badge */}
      <div
        className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center shadow-lg border-2 border-zinc-900"
        style={{ backgroundColor: color }}
      >
        <Layers className="w-3 h-3 text-white" />
      </div>
    </div>
  );
});

export default GroupNode;

/**
 * Status Edge Component
 * Edge component متوافق مع React Flow API
 * يعرض حالة الاتصال بين Nodes بألوان وأنيميشن
 */

import { memo, useEffect, useState } from 'react';
import {
  getBezierPath,
  EdgeLabelRenderer,
  BaseEdge,
} from '@xyflow/react';
import type { EdgeProps } from '@xyflow/react';
import { motion } from 'motion/react';
import { getWorkflowHealthMonitor } from '../../../services/workflow/WorkflowHealthMonitor';
import { EdgeStatus, getEdgeStatusColor } from '../utils/nodeStatus';

function StatusEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  source,
  target,
  sourceHandleId,
  targetHandleId,
  data,
  style,
  markerEnd,
}: EdgeProps) {
  const [edgeStatus, setEdgeStatus] = useState<EdgeStatus | null>(null);
  const healthMonitor = getWorkflowHealthMonitor();
  
  // Build edge ID matching the format used in WorkflowHealthMonitor
  const edgeId = `${source}-${target}-${sourceHandleId || ''}-${targetHandleId || ''}`;

  // Subscribe to edge status updates
  useEffect(() => {
    // Get initial status
    const initialStatus = healthMonitor.getEdgeStatus(edgeId);
    if (initialStatus) {
      setEdgeStatus(initialStatus);
    } else {
      // Create default status
      setEdgeStatus({
        edgeId,
        sourceId: source,
        targetId: target,
        status: 'inactive',
      });
    }

    // Subscribe to updates
    const unsubscribe = healthMonitor.onEdgeStatusUpdate((updatedEdgeId, status) => {
      if (updatedEdgeId === edgeId) {
        setEdgeStatus(status);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [edgeId, source, target, healthMonitor]);

  // Calculate path
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  // Determine colors and styles based on status
  const status = edgeStatus?.status || 'inactive';
  const color = getEdgeStatusColor(status);
  const isActive = status === 'active';
  const isError = status === 'error';
  const isSlow = status === 'slow';

  // Calculate stroke width based on data flow
  const strokeWidth = isActive && edgeStatus?.dataFlowRate
    ? Math.min(4, 2 + (edgeStatus.dataFlowRate / 50))
    : isError ? 3 : 2;

  // Get label from data
  const label = (data as Record<string, unknown>)?.label as string | undefined;

  return (
    <>
      {/* Background glow for active/error edges */}
      {(isActive || isError) && (
        <path
          d={edgePath}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth + 4}
          strokeOpacity={0.2}
          style={{
            filter: `blur(4px)`,
          }}
        />
      )}

      {/* Main Edge Path */}
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          ...style,
          stroke: color,
          strokeWidth,
          strokeDasharray: isError ? '8,4' : isSlow ? '4,2' : undefined,
          transition: 'stroke 0.3s, stroke-width 0.3s',
        }}
        markerEnd={markerEnd}
      />

      {/* Animated flow dots for active edges */}
      {isActive && (
        <g>
          {/* First dot */}
          <motion.circle
            r={4}
            fill={color}
            filter="drop-shadow(0 0 4px rgba(16, 185, 129, 0.5))"
          >
            <animateMotion
              dur="1.5s"
              repeatCount="indefinite"
              path={edgePath}
            />
          </motion.circle>
          
          {/* Second dot (delayed) */}
          <motion.circle
            r={3}
            fill={color}
            opacity={0.7}
          >
            <animateMotion
              dur="1.5s"
              repeatCount="indefinite"
              begin="0.5s"
              path={edgePath}
            />
          </motion.circle>
          
          {/* Third dot (more delayed) */}
          <motion.circle
            r={2}
            fill={color}
            opacity={0.5}
          >
            <animateMotion
              dur="1.5s"
              repeatCount="indefinite"
              begin="1s"
              path={edgePath}
            />
          </motion.circle>
        </g>
      )}

      {/* Slow indicator dots */}
      {isSlow && (
        <motion.circle
          r={3}
          fill="#F59E0B"
          opacity={0.8}
        >
          <animateMotion
            dur="3s"
            repeatCount="indefinite"
            path={edgePath}
          />
        </motion.circle>
      )}

      {/* Edge Label Renderer for status indicators */}
      <EdgeLabelRenderer>
        {/* Error indicator */}
        {isError && (
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
            }}
            className="nodrag nopan"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white"
            >
              <span className="text-white text-xs font-bold">!</span>
            </motion.div>
            {edgeStatus?.errorMessage && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 px-2 py-1 bg-red-900 text-red-100 text-xs rounded whitespace-nowrap max-w-[200px] truncate">
                {edgeStatus.errorMessage}
              </div>
            )}
          </div>
        )}

        {/* Slow indicator */}
        {isSlow && (
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
            }}
            className="nodrag nopan"
          >
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-5 h-5 bg-yellow-500 rounded-full flex items-center justify-center shadow-lg"
            >
              <span className="text-white text-xs">⏱</span>
            </motion.div>
          </div>
        )}

        {/* Data flow rate label */}
        {isActive && edgeStatus?.dataFlowRate && edgeStatus.dataFlowRate > 0 && (
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY + 15}px)`,
              pointerEvents: 'none',
            }}
          >
            <span className="text-[10px] text-green-400 bg-zinc-900/80 px-1 py-0.5 rounded">
              {edgeStatus.dataFlowRate.toFixed(1)}/s
            </span>
          </div>
        )}

        {/* Custom label */}
        {label && (
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY - 12}px)`,
              pointerEvents: 'none',
            }}
          >
            <span className="text-xs text-zinc-400 bg-zinc-900/80 px-1.5 py-0.5 rounded">
              {label}
            </span>
          </div>
        )}
      </EdgeLabelRenderer>
    </>
  );
}

export const StatusEdge = memo(StatusEdgeComponent);

// Export edge types object for React Flow
export const edgeTypes = {
  default: StatusEdge,
  status: StatusEdge,
};

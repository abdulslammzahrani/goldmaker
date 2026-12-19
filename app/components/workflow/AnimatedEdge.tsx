/**
 * Animated Edge Component
 * مكون Edge متحرك لعرض تدفق البيانات
 */

import { motion } from 'motion/react';
import { EdgeStatus, getEdgeStatusColor } from './utils/nodeStatus';

interface AnimatedEdgeProps {
  edgeId: string;
  status: EdgeStatus;
  path: string; // SVG path
  labelX?: number;
  labelY?: number;
  label?: string;
}

export function AnimatedEdge({ edgeId, status, path, labelX, labelY, label }: AnimatedEdgeProps) {
  const color = getEdgeStatusColor(status.status);
  const isActive = status.status === 'active';
  const isError = status.status === 'error';
  const isSlow = status.status === 'slow';

  // Calculate stroke width based on data flow
  const strokeWidth = isActive && status.dataFlowRate
    ? Math.min(3, 1 + (status.dataFlowRate / 100))
    : isError ? 2.5 : 1.5;

  return (
    <g>
      {/* Main Edge Path */}
      <motion.path
        id={edgeId}
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={isError ? '5,5' : '0'}
        opacity={status.status === 'inactive' ? 0.3 : 1}
        animate={{
          strokeDashoffset: isActive ? [0, -20] : 0,
        }}
        transition={{
          duration: isActive ? 1 : 0,
          repeat: isActive ? Infinity : 0,
          ease: 'linear',
        }}
      />

      {/* Animated Dots for Active Edges */}
      {isActive && (
        <>
          <motion.circle
            r="3"
            fill={color}
            opacity={0.8}
          >
            <animateMotion
              dur="2s"
              repeatCount="indefinite"
              path={path}
            />
          </motion.circle>
          <motion.circle
            r="3"
            fill={color}
            opacity={0.6}
          >
            <animateMotion
              dur="2s"
              repeatCount="indefinite"
              begin="0.5s"
              path={path}
            />
          </motion.circle>
        </>
      )}

      {/* Error Marker */}
      {isError && (
        <motion.g
          transform={`translate(${labelX || 0}, ${labelY || 0})`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
        >
          <circle r="6" fill="#EF4444" />
          <text
            x="0"
            y="2"
            textAnchor="middle"
            fontSize="8"
            fill="white"
            fontWeight="bold"
          >
            !
          </text>
        </motion.g>
      )}

      {/* Slow Indicator */}
      {isSlow && (
        <motion.g
          transform={`translate(${labelX || 0}, ${labelY || 0})`}
        >
          <circle r="4" fill="#F59E0B" opacity={0.7} />
        </motion.g>
      )}

      {/* Label */}
      {label && labelX !== undefined && labelY !== undefined && (
        <text
          x={labelX}
          y={labelY}
          textAnchor="middle"
          fontSize="10"
          fill={color}
          className="pointer-events-none"
        >
          {label}
        </text>
      )}

      {/* Data Flow Rate Indicator */}
      {isActive && status.dataFlowRate && status.dataFlowRate > 0 && (
        <text
          x={labelX || 0}
          y={(labelY || 0) + 15}
          textAnchor="middle"
          fontSize="8"
          fill={color}
          opacity={0.7}
        >
          {status.dataFlowRate.toFixed(1)}/s
        </text>
      )}
    </g>
  );
}

/**
 * Helper to create animated edge wrapper for React Flow
 */
export function createAnimatedEdgeComponent(edgeStatus: EdgeStatus) {
  return (props: any) => {
    const edgeId = `${props.id || props.source}-${props.target}`;
    const status = edgeStatus || {
      edgeId,
      sourceId: props.source,
      targetId: props.target,
      status: 'inactive' as const,
    };

    // Extract path from React Flow edge
    const path = props.style?.path || '';

    return (
      <AnimatedEdge
        edgeId={edgeId}
        status={status}
        path={path}
        labelX={props.labelX}
        labelY={props.labelY}
        label={props.label}
      />
    );
  };
}









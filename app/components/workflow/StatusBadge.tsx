/**
 * Status Badge Component
 * مكون Badge لعرض حالة الـ Node
 */

import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, CheckCircle2, Clock, XCircle, AlertTriangle, PauseCircle, Inbox } from 'lucide-react';
import { NodeStatus, getNodeStatusColor, getNodeStatusIcon } from './utils/nodeStatus';

interface StatusBadgeProps {
  status: NodeStatus;
  size?: 'sm' | 'md' | 'lg';
  showDetails?: boolean;
  className?: string;
}

export function StatusBadge({ status, size = 'md', showDetails = false, className = '' }: StatusBadgeProps) {
  const color = getNodeStatusColor(status.status);
  const icon = getStatusIcon(status.status);
  
  const sizeClasses = {
    sm: 'w-4 h-4', // Made larger for visibility
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const badgeSizeClasses = {
    sm: 'w-7 h-7', // Made larger for visibility
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  const isRunning = status.status === 'running';
  const hasError = status.status === 'error';
  const hasWarning = status.status === 'warning';

  return (
    <div className={`relative ${className}`}>
      {/* Main Badge */}
      <motion.div
        className={`
          ${badgeSizeClasses[size]}
          rounded-full
          flex items-center justify-center
          shadow-lg
          border-2
          ${hasError ? 'border-red-500' : hasWarning ? 'border-yellow-500' : 'border-white/20'}
        `}
        style={{
          backgroundColor: color,
        }}
        animate={{
          scale: isRunning ? [1, 1.1, 1] : 1,
          opacity: status.status === 'disabled' ? 0.5 : 1,
        }}
        transition={{
          duration: isRunning ? 1 : 0.3,
          repeat: isRunning ? Infinity : 0,
        }}
      >
        {icon}
      </motion.div>

      {/* Pulse Animation for Running */}
      {isRunning && (
        <motion.div
          className={`
            absolute inset-0
            rounded-full
            ${badgeSizeClasses[size]}
          `}
          style={{
            backgroundColor: color,
            opacity: 0.3,
          }}
          animate={{
            scale: [1, 1.5, 1.5],
            opacity: [0.3, 0, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      )}

      {/* Progress Ring for Running */}
      {isRunning && status.executionTime && (
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-blue-400"
          style={{
            borderTopColor: 'transparent',
            borderRightColor: 'transparent',
          }}
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      )}

      {/* Tooltip with Details */}
      {showDetails && (
        <div className="absolute top-full right-0 mt-2 w-64 p-3 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="text-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">الحالة:</span>
              <span className="font-semibold" style={{ color }}>
                {getStatusLabel(status.status)}
              </span>
            </div>
            {status.executionTime && (
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">وقت التنفيذ:</span>
                <span className="text-zinc-300">{status.executionTime.toFixed(0)}ms</span>
              </div>
            )}
            {status.lastExecutionTime && (
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">آخر تنفيذ:</span>
                <span className="text-zinc-300">
                  {status.lastExecutionTime.toLocaleTimeString('ar-SA')}
                </span>
              </div>
            )}
            {status.errorMessage && (
              <div className="mt-2 pt-2 border-t border-zinc-700">
                <span className="text-red-400 text-xs">{status.errorMessage}</span>
              </div>
            )}
            {status.warningMessage && (
              <div className="mt-2 pt-2 border-t border-zinc-700">
                <span className="text-yellow-400 text-xs">{status.warningMessage}</span>
              </div>
            )}
            {status.totalExecutions !== undefined && (
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-700">
                <span className="text-zinc-400">إجمالي التنفيذات:</span>
                <span className="text-zinc-300">{status.totalExecutions}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function getStatusIcon(status: NodeStatus['status']) {
  const iconClass = 'w-3 h-3 text-white';
  
  switch (status) {
    case 'idle':
      return <PauseCircle className={iconClass} />;
    case 'running':
      return <Clock className={iconClass} />;
    case 'completed':
      return <CheckCircle2 className={iconClass} />;
    case 'error':
      return <XCircle className={iconClass} />;
    case 'warning':
      return <AlertTriangle className={iconClass} />;
    case 'disabled':
      return <PauseCircle className={iconClass} />;
    case 'no_data':
      return <Inbox className={iconClass} />;
    default:
      return <PauseCircle className={iconClass} />;
  }
}

function getStatusLabel(status: NodeStatus['status']): string {
  switch (status) {
    case 'idle':
      return 'غير نشط';
    case 'running':
      return 'يعمل';
    case 'completed':
      return 'مكتمل';
    case 'error':
      return 'خطأ';
    case 'warning':
      return 'تحذير';
    case 'disabled':
      return 'معطل';
    case 'no_data':
      return 'لا توجد بيانات';
    default:
      return 'غير معروف';
  }
}


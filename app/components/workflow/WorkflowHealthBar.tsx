/**
 * Workflow Health Bar
 * شريط حالة الـ Workflow - يظهر دائماً في الأعلى
 * 
 * يعرض الحالة العامة للـ workflow بشكل واضح جداً
 */

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Zap,
} from 'lucide-react';
import { getWorkflowHealthMonitor } from '../../services/workflow/WorkflowHealthMonitor';
import { WorkflowHealthMetrics, NodeStatus } from './utils/nodeStatus';

interface WorkflowHealthBarProps {
  className?: string;
}

export function WorkflowHealthBar({ className = '' }: WorkflowHealthBarProps) {
  const [metrics, setMetrics] = useState<WorkflowHealthMetrics | null>(null);
  const [errorNodes, setErrorNodes] = useState<NodeStatus[]>([]);
  const [warningNodes, setWarningNodes] = useState<NodeStatus[]>([]);
  const [isHealthy, setIsHealthy] = useState(true);

  const healthMonitor = getWorkflowHealthMonitor();

  useEffect(() => {
    // Subscribe to metrics updates
    const unsubscribeMetrics = healthMonitor.onMetricsUpdate((newMetrics) => {
      setMetrics(newMetrics);
      setIsHealthy(newMetrics.errorNodes === 0 && newMetrics.warningNodes === 0);
    });

    // Subscribe to node status updates to get errors/warnings
    const unsubscribeNodes = healthMonitor.onNodeStatusUpdate((nodeId, status) => {
      if (status.status === 'error' || status.status === 'warning') {
        // Refresh error/warning lists
        const allStatuses = Array.from(healthMonitor.getAllNodeStatuses().values());
        setErrorNodes(allStatuses.filter(s => s.status === 'error'));
        setWarningNodes(allStatuses.filter(s => s.status === 'warning'));
      }
    });

    // Initial load
    setMetrics(healthMonitor.calculateMetrics());
    const allStatuses = Array.from(healthMonitor.getAllNodeStatuses().values());
    setErrorNodes(allStatuses.filter(s => s.status === 'error'));
    setWarningNodes(allStatuses.filter(s => s.status === 'warning'));

    return () => {
      unsubscribeMetrics();
      unsubscribeNodes();
    };
  }, [healthMonitor]);

  if (!metrics) {
    return null;
  }

  const hasErrors = errorNodes.length > 0;
  const hasWarnings = warningNodes.length > 0;
  const hasIssues = hasErrors || hasWarnings;

  return (
    <motion.div
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`
        fixed top-0 left-0 right-0 z-50
        ${hasErrors 
          ? 'bg-red-950/95 border-b-2 border-red-500' 
          : hasWarnings
          ? 'bg-yellow-950/95 border-b-2 border-yellow-500'
          : 'bg-zinc-900/95 border-b border-zinc-800'
        }
        backdrop-blur-md shadow-lg
        ${className}
      `}
      dir="rtl"
    >
      <div className="px-6 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Status Icon & Summary */}
          <div className="flex items-center gap-4">
            {/* Status Icon - Large and Clear */}
            <div className={`
              w-12 h-12 rounded-full flex items-center justify-center
              ${hasErrors 
                ? 'bg-red-500 animate-pulse' 
                : hasWarnings
                ? 'bg-yellow-500'
                : metrics.activeNodes > 0
                ? 'bg-green-500'
                : 'bg-zinc-700'
              }
              shadow-lg
            `}>
              {hasErrors ? (
                <XCircle className="w-7 h-7 text-white" />
              ) : hasWarnings ? (
                <AlertTriangle className="w-7 h-7 text-white" />
              ) : metrics.activeNodes > 0 ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                >
                  <Activity className="w-7 h-7 text-white" />
                </motion.div>
              ) : (
                <CheckCircle2 className="w-7 h-7 text-white" />
              )}
            </div>

            {/* Status Text - Large and Clear */}
            <div>
              <div className="text-lg font-bold text-white">
                {hasErrors 
                  ? `⚠️ خطأ: ${errorNodes.length} node فاشل`
                  : hasWarnings
                  ? `⚠️ تحذير: ${warningNodes.length} node يحتاج انتباه`
                  : metrics.activeNodes > 0
                  ? `✅ يعمل: ${metrics.activeNodes} node نشط`
                  : '⏸️ غير نشط'
                }
              </div>
              {hasErrors && errorNodes.length > 0 && (
                <div className="text-sm text-red-300 mt-1">
                  {errorNodes.slice(0, 3).map(n => n.nodeId).join(', ')}
                  {errorNodes.length > 3 && ` +${errorNodes.length - 3} أكثر`}
                </div>
              )}
            </div>
          </div>

          {/* Right: Metrics */}
          <div className="flex items-center gap-6">
            {/* Success Rate */}
            <div className="text-center">
              <div className="text-xs text-zinc-400 mb-1">معدل النجاح</div>
              <div className={`
                text-2xl font-bold
                ${metrics.successRate >= 80 ? 'text-green-400' : metrics.successRate >= 50 ? 'text-yellow-400' : 'text-red-400'}
              `}>
                {metrics.successRate.toFixed(1)}%
              </div>
            </div>

            {/* Active Nodes */}
            <div className="text-center">
              <div className="text-xs text-zinc-400 mb-1">نشط</div>
              <div className="text-2xl font-bold text-green-400">
                {metrics.activeNodes}/{metrics.totalNodes}
              </div>
            </div>

            {/* Error Count */}
            {metrics.errorNodes > 0 && (
              <div className="text-center">
                <div className="text-xs text-red-400 mb-1">أخطاء</div>
                <div className="text-2xl font-bold text-red-400 animate-pulse">
                  {metrics.errorNodes}
                </div>
              </div>
            )}

            {/* Execution Time */}
            {metrics.averageExecutionTime > 0 && (
              <div className="text-center">
                <div className="text-xs text-zinc-400 mb-1">متوسط الوقت</div>
                <div className="text-xl font-bold text-zinc-300">
                  {metrics.averageExecutionTime.toFixed(0)}ms
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Error Details - Expandable */}
        {hasErrors && errorNodes.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="mt-4 pt-4 border-t border-red-500/30"
          >
            <div className="space-y-2">
              {errorNodes.map((node) => (
                <div
                  key={node.nodeId}
                  className="bg-red-900/30 border border-red-500/50 rounded-lg p-3 flex items-start gap-3"
                >
                  <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="font-bold text-red-300 text-sm">{node.nodeId}</div>
                    {node.errorMessage && (
                      <div className="text-red-400 text-xs mt-1">{node.errorMessage}</div>
                    )}
                    {node.lastExecutionTime && (
                      <div className="text-red-500/70 text-xs mt-1">
                        آخر تنفيذ: {node.lastExecutionTime.toLocaleTimeString('ar-SA')}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Warning Details */}
        {hasWarnings && !hasErrors && warningNodes.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="mt-4 pt-4 border-t border-yellow-500/30"
          >
            <div className="space-y-2">
              {warningNodes.map((node) => (
                <div
                  key={node.nodeId}
                  className="bg-yellow-900/30 border border-yellow-500/50 rounded-lg p-3 flex items-start gap-3"
                >
                  <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="font-bold text-yellow-300 text-sm">{node.nodeId}</div>
                    {node.warningMessage && (
                      <div className="text-yellow-400 text-xs mt-1">{node.warningMessage}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}









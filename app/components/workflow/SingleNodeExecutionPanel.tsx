/**
 * Single Node Execution Panel
 * لوحة عرض تفاصيل تشغيل Node واحد
 */

import { motion, AnimatePresence } from 'motion/react';
import { X, CheckCircle2, XCircle, Clock, Loader2, Zap } from 'lucide-react';
import { NodeResult } from './utils/workflowExecutor';
import { WorkflowNode } from './utils/nodeTypes';
import { nodeRegistry } from './utils/nodeTypes';

interface ExecutionStep {
  nodeId: string;
  nodeName: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  executionTime?: number;
  error?: string;
  result?: any;
}

interface SingleNodeExecutionPanelProps {
  targetNode: WorkflowNode;
  steps: ExecutionStep[];
  isVisible: boolean;
  onClose: () => void;
  totalTime?: number;
}

export function SingleNodeExecutionPanel({
  targetNode,
  steps,
  isVisible,
  onClose,
  totalTime,
}: SingleNodeExecutionPanelProps) {
  if (!isVisible) return null;

  const completedCount = steps.filter(s => s.status === 'completed').length;
  const errorCount = steps.filter(s => s.status === 'error').length;
  const runningCount = steps.filter(s => s.status === 'running').length;
  const totalSteps = steps.length;
  const progress = totalSteps > 0 ? (completedCount / totalSteps) * 100 : 0;

  const targetStep = steps.find(s => s.nodeId === targetNode.id);
  const isSuccess = targetStep?.status === 'completed';
  const isError = targetStep?.status === 'error';
  const isRunning = runningCount > 0;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-4 left-4 right-4 z-50 max-w-2xl mx-auto"
          dir="rtl"
        >
          <div className={`
            bg-zinc-900 border-2 rounded-lg shadow-2xl overflow-hidden
            ${isError ? 'border-red-500' : isSuccess ? 'border-green-500' : 'border-blue-500'}
          `}>
            {/* Header */}
            <div className={`
              px-4 py-3 flex items-center justify-between
              ${isError ? 'bg-red-950/50' : isSuccess ? 'bg-green-950/50' : 'bg-blue-950/50'}
            `}>
              <div className="flex items-center gap-3">
                {isRunning ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <Loader2 className="w-5 h-5 text-blue-400" />
                  </motion.div>
                ) : isError ? (
                  <XCircle className="w-5 h-5 text-red-400" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                )}
                <div>
                  <div className="font-bold text-white text-sm">
                    {isRunning ? 'جاري التشغيل...' : isError ? 'فشل التشغيل' : 'اكتمل التشغيل'}
                  </div>
                  <div className="text-xs text-zinc-400">
                    {nodeRegistry[targetNode.data.type]?.labelAr || targetNode.data.type}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                {totalTime !== undefined && (
                  <div className="text-xs text-zinc-400">
                    <Zap className="w-3 h-3 inline mr-1" />
                    {totalTime}ms
                  </div>
                )}
                <button
                  onClick={onClose}
                  className="p-1 hover:bg-zinc-800 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-zinc-400" />
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="px-4 py-2 bg-zinc-950 border-b border-zinc-800">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-zinc-400">
                  {completedCount}/{totalSteps} مكتمل
                </span>
                <span className={`
                  ${isError ? 'text-red-400' : isSuccess ? 'text-green-400' : 'text-blue-400'}
                `}>
                  {progress.toFixed(0)}%
                </span>
              </div>
              <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                  className={`
                    h-full
                    ${isError ? 'bg-red-500' : isSuccess ? 'bg-green-500' : 'bg-blue-500'}
                  `}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Steps List */}
            <div className="max-h-64 overflow-y-auto">
              {steps.map((step, index) => (
                <motion.div
                  key={step.nodeId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`
                    px-4 py-3 border-b border-zinc-800
                    ${step.status === 'running' ? 'bg-blue-950/30' : ''}
                    ${step.status === 'completed' ? 'bg-green-950/20' : ''}
                    ${step.status === 'error' ? 'bg-red-950/30' : ''}
                  `}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2 flex-1">
                      {/* Status Icon */}
                      {step.status === 'running' ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        >
                          <Loader2 className="w-4 h-4 text-blue-400 mt-0.5" />
                        </motion.div>
                      ) : step.status === 'completed' ? (
                        <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5" />
                      ) : step.status === 'error' ? (
                        <XCircle className="w-4 h-4 text-red-400 mt-0.5" />
                      ) : (
                        <Clock className="w-4 h-4 text-zinc-500 mt-0.5" />
                      )}

                      {/* Step Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`
                            text-sm font-medium
                            ${step.status === 'running' ? 'text-blue-300' : ''}
                            ${step.status === 'completed' ? 'text-green-300' : ''}
                            ${step.status === 'error' ? 'text-red-300' : 'text-zinc-400'}
                          `}>
                            {step.nodeName}
                          </span>
                          {step.nodeId === targetNode.id && (
                            <span className="text-xs px-1.5 py-0.5 bg-zinc-700 text-zinc-300 rounded">
                              الهدف
                            </span>
                          )}
                        </div>
                        {step.error && (
                          <div className="text-xs text-red-400 mt-1">{step.error}</div>
                        )}
                        {step.result && step.status === 'completed' && (
                          <div className="text-xs text-zinc-500 mt-1 font-mono truncate">
                            {typeof step.result === 'object'
                              ? JSON.stringify(step.result).slice(0, 50) + '...'
                              : String(step.result).slice(0, 50)}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Execution Time */}
                    {step.executionTime !== undefined && (
                      <div className="text-xs text-zinc-500 whitespace-nowrap">
                        {step.executionTime}ms
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Summary */}
            {!isRunning && (
              <div className={`
                px-4 py-3 border-t
                ${isError ? 'bg-red-950/30 border-red-500/30' : 'bg-green-950/30 border-green-500/30'}
              `}>
                <div className="flex items-center justify-between text-sm">
                  <div>
                    {isError ? (
                      <span className="text-red-300">
                        ❌ فشل: {errorCount} node
                      </span>
                    ) : (
                      <span className="text-green-300">
                        ✅ نجح: {completedCount} node
                      </span>
                    )}
                  </div>
                  {totalTime !== undefined && (
                    <span className="text-zinc-400">
                      الوقت الإجمالي: {totalTime}ms
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}









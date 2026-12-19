/**
 * Workflow Status Panel
 * لوحة حالة الـ Workflow
 * 
 * يعرض حالة جميع الـ nodes و metrics
 */

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Filter,
  Search,
  TrendingUp,
  Clock,
  Zap,
} from 'lucide-react';
import { getWorkflowHealthMonitor } from '../../services/workflow/WorkflowHealthMonitor';
import {
  NodeStatus,
  EdgeStatus,
  WorkflowHealthMetrics,
  getNodeStatusColor,
  getNodeStatusIcon,
} from './utils/nodeStatus';
import { StatusBadge } from './StatusBadge';

interface WorkflowStatusPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

type FilterType = 'all' | 'active' | 'error' | 'warning' | 'idle';

export function WorkflowStatusPanel({ isOpen, onClose }: WorkflowStatusPanelProps) {
  const [nodeStatuses, setNodeStatuses] = useState<Map<string, NodeStatus>>(new Map());
  const [edgeStatuses, setEdgeStatuses] = useState<Map<string, EdgeStatus>>(new Map());
  const [metrics, setMetrics] = useState<WorkflowHealthMetrics | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const healthMonitor = getWorkflowHealthMonitor();

  useEffect(() => {
    if (!isOpen) return;

    // Initial load
    setNodeStatuses(healthMonitor.getAllNodeStatuses());
    setEdgeStatuses(healthMonitor.getAllEdgeStatuses());
    setMetrics(healthMonitor.calculateMetrics());

    // Subscribe to updates
    const unsubscribeNode = healthMonitor.onNodeStatusUpdate((nodeId, status) => {
      setNodeStatuses(prev => {
        const newMap = new Map(prev);
        newMap.set(nodeId, status);
        return newMap;
      });
    });

    const unsubscribeEdge = healthMonitor.onEdgeStatusUpdate((edgeId, status) => {
      setEdgeStatuses(prev => {
        const newMap = new Map(prev);
        newMap.set(edgeId, status);
        return newMap;
      });
    });

    const unsubscribeMetrics = healthMonitor.onMetricsUpdate((newMetrics) => {
      setMetrics(newMetrics);
    });

    return () => {
      unsubscribeNode();
      unsubscribeEdge();
      unsubscribeMetrics();
    };
  }, [isOpen, healthMonitor]);

  // Filter nodes
  const filteredNodes = useMemo(() => {
    let nodes = Array.from(nodeStatuses.entries());

    // Apply filter
    if (filter !== 'all') {
      nodes = nodes.filter(([_, status]) => {
        switch (filter) {
          case 'active':
            return status.status === 'running' || status.status === 'completed';
          case 'error':
            return status.status === 'error';
          case 'warning':
            return status.status === 'warning';
          case 'idle':
            return status.status === 'idle';
          default:
            return true;
        }
      });
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      nodes = nodes.filter(([nodeId, status]) => {
        return (
          nodeId.toLowerCase().includes(query) ||
          status.status.toLowerCase().includes(query) ||
          (status.errorMessage?.toLowerCase().includes(query) || false)
        );
      });
    }

    return nodes.sort((a, b) => {
      // Sort by status priority
      const priority: Record<string, number> = {
        error: 0,
        warning: 1,
        running: 2,
        completed: 3,
        no_data: 4,
        idle: 5,
        disabled: 6,
      };
      return (priority[a[1].status] || 99) - (priority[b[1].status] || 99);
    });
  }, [nodeStatuses, filter, searchQuery]);

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      className="fixed top-0 right-0 h-full w-96 bg-zinc-900 border-l border-zinc-800 z-50 flex flex-col"
      dir="rtl"
    >
      {/* Header */}
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#F5C518]" />
          <h2 className="text-lg font-bold text-white">حالة الـ Workflow</h2>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-zinc-800 rounded transition-colors"
        >
          <XCircle className="w-5 h-5 text-zinc-400" />
        </button>
      </div>

      {/* Metrics Summary */}
      {metrics && (
        <div className="p-4 border-b border-zinc-800 bg-zinc-950/50">
          <div className="grid grid-cols-2 gap-3">
            <MetricCard
              icon={CheckCircle2}
              label="نشط"
              value={metrics.activeNodes}
              total={metrics.totalNodes}
              color="#10B981"
            />
            <MetricCard
              icon={XCircle}
              label="أخطاء"
              value={metrics.errorNodes}
              total={metrics.totalNodes}
              color="#EF4444"
            />
            <MetricCard
              icon={TrendingUp}
              label="معدل النجاح"
              value={`${metrics.successRate.toFixed(1)}%`}
              color="#3B82F6"
            />
            <MetricCard
              icon={Clock}
              label="متوسط الوقت"
              value={`${metrics.averageExecutionTime.toFixed(0)}ms`}
              color="#F59E0B"
            />
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div className="p-4 border-b border-zinc-800 space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="بحث..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-10 pl-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#F5C518]"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 flex-wrap">
          {(['all', 'active', 'error', 'warning', 'idle'] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`
                px-3 py-1 rounded-lg text-xs font-medium transition-colors
                ${filter === f
                  ? 'bg-[#F5C518] text-zinc-950'
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }
              `}
            >
              {getFilterLabel(f)}
            </button>
          ))}
        </div>
      </div>

      {/* Nodes List */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence>
          {filteredNodes.length === 0 ? (
            <div className="p-8 text-center text-zinc-500">
              <p>لا توجد nodes مطابقة</p>
            </div>
          ) : (
            filteredNodes.map(([nodeId, status]) => (
              <motion.div
                key={nodeId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-4 border-b border-zinc-800 hover:bg-zinc-800/50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <StatusBadge status={status} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-white truncate">{nodeId}</p>
                      <span
                        className="text-xs px-2 py-0.5 rounded"
                        style={{
                          backgroundColor: getNodeStatusColor(status.status) + '20',
                          color: getNodeStatusColor(status.status),
                        }}
                      >
                        {getStatusLabel(status.status)}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-zinc-400 mt-1">
                      {status.executionTime && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {status.executionTime.toFixed(0)}ms
                        </span>
                      )}
                      {status.totalExecutions !== undefined && (
                        <span className="flex items-center gap-1">
                          <Zap className="w-3 h-3" />
                          {status.totalExecutions}
                        </span>
                      )}
                    </div>
                    {status.errorMessage && (
                      <div className="mt-2 p-2 bg-red-500/10 border border-red-500/20 rounded text-xs text-red-400">
                        {status.errorMessage}
                      </div>
                    )}
                    {status.warningMessage && (
                      <div className="mt-2 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded text-xs text-yellow-400">
                        {status.warningMessage}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  total,
  color,
}: {
  icon: any;
  label: string;
  value: string | number;
  total?: number;
  color: string;
}) {
  return (
    <div className="bg-zinc-800/50 rounded-lg p-3">
      <div className="flex items-center gap-2 mb-1">
        <Icon className="w-4 h-4" style={{ color }} />
        <span className="text-xs text-zinc-400">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-lg font-bold text-white">{value}</span>
        {total !== undefined && (
          <span className="text-xs text-zinc-500">/ {total}</span>
        )}
      </div>
    </div>
  );
}

function getFilterLabel(filter: FilterType): string {
  switch (filter) {
    case 'all':
      return 'الكل';
    case 'active':
      return 'نشط';
    case 'error':
      return 'أخطاء';
    case 'warning':
      return 'تحذيرات';
    case 'idle':
      return 'غير نشط';
    default:
      return filter;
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
      return 'لا بيانات';
    default:
      return 'غير معروف';
  }
}









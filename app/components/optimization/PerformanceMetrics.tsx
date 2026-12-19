/**
 * PerformanceMetrics Component
 * عرض مقاييس الأداء
 */

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  TrendingUp,
  TrendingDown,
  Target,
  Award,
  Clock,
  BarChart3,
  Activity,
  AlertTriangle,
  Zap,
  RefreshCw,
} from 'lucide-react';
import {
  getPerformanceTracker,
  PerformanceMetrics as Metrics,
  DailyPerformance,
} from '../../services/optimization/PerformanceTracker';

// ============================================================================
// TYPES
// ============================================================================

interface PerformanceMetricsProps {
  compact?: boolean;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function PerformanceMetrics({ compact = false }: PerformanceMetricsProps) {
  const [tracker] = useState(() => getPerformanceTracker());
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [dailyPerformance, setDailyPerformance] = useState<DailyPerformance[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load data
  useEffect(() => {
    const loadData = () => {
      setMetrics(tracker.calculateMetrics());
      setDailyPerformance(tracker.calculateDailyPerformance());
    };

    loadData();
    const unsubscribe = tracker.subscribe(loadData);

    return () => unsubscribe();
  }, [tracker]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setMetrics(tracker.calculateMetrics());
    setDailyPerformance(tracker.calculateDailyPerformance());
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Format helpers
  const formatPercent = (value: number) => `${value.toFixed(1)}%`;
  const formatNumber = (value: number, decimals = 2) => value.toFixed(decimals);
  const formatCurrency = (value: number) => {
    const prefix = value >= 0 ? '+' : '';
    return `${prefix}$${value.toFixed(2)}`;
  };

  if (!metrics) {
    return (
      <div className="flex items-center justify-center h-40">
        <RefreshCw className="w-6 h-6 text-zinc-500 animate-spin" />
      </div>
    );
  }

  if (compact) {
    return (
      <div className="grid grid-cols-4 gap-3">
        <MetricCard
          icon={<Target className="w-4 h-4" />}
          label="الدقة"
          value={formatPercent(metrics.accuracy)}
          color={metrics.accuracy >= 60 ? '#00E676' : metrics.accuracy >= 50 ? '#F5C518' : '#FF1744'}
        />
        <MetricCard
          icon={<TrendingUp className="w-4 h-4" />}
          label="الربح/الخسارة"
          value={formatCurrency(metrics.totalProfitLoss)}
          color={metrics.totalProfitLoss >= 0 ? '#00E676' : '#FF1744'}
        />
        <MetricCard
          icon={<Award className="w-4 h-4" />}
          label="نسبة الفوز"
          value={formatPercent(metrics.winRate)}
          color={metrics.winRate >= 50 ? '#00E676' : '#FF1744'}
        />
        <MetricCard
          icon={<Activity className="w-4 h-4" />}
          label="Sharpe"
          value={formatNumber(metrics.sharpeRatio)}
          color={metrics.sharpeRatio >= 1 ? '#00E676' : metrics.sharpeRatio >= 0 ? '#F5C518' : '#FF1744'}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#7C4DFF]" />
          <h3 className="text-lg font-bold text-white">مقاييس الأداء</h3>
        </div>
        <button
          onClick={handleRefresh}
          className="p-2 hover:bg-zinc-800 rounded-lg transition-colors"
        >
          <RefreshCw
            className={`w-4 h-4 text-zinc-400 ${isRefreshing ? 'animate-spin' : ''}`}
          />
        </button>
      </div>

      {/* Main Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard
          icon={<Target className="w-4 h-4" />}
          label="الدقة"
          value={formatPercent(metrics.accuracy)}
          subValue={`${metrics.correctPredictions}/${metrics.totalPredictions}`}
          color={metrics.accuracy >= 60 ? '#00E676' : metrics.accuracy >= 50 ? '#F5C518' : '#FF1744'}
        />
        <MetricCard
          icon={metrics.totalProfitLoss >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          label="إجمالي الربح/الخسارة"
          value={formatCurrency(metrics.totalProfitLoss)}
          color={metrics.totalProfitLoss >= 0 ? '#00E676' : '#FF1744'}
        />
        <MetricCard
          icon={<Award className="w-4 h-4" />}
          label="نسبة الفوز"
          value={formatPercent(metrics.winRate)}
          color={metrics.winRate >= 50 ? '#00E676' : '#FF1744'}
        />
        <MetricCard
          icon={<Activity className="w-4 h-4" />}
          label="Sharpe Ratio"
          value={formatNumber(metrics.sharpeRatio)}
          color={metrics.sharpeRatio >= 1 ? '#00E676' : metrics.sharpeRatio >= 0 ? '#F5C518' : '#FF1744'}
        />
      </div>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <DetailCard label="متوسط الربح" value={formatCurrency(metrics.avgWin)} color="#00E676" />
        <DetailCard label="متوسط الخسارة" value={`-$${metrics.avgLoss.toFixed(2)}`} color="#FF1744" />
        <DetailCard label="معامل الربح" value={formatNumber(metrics.profitFactor)} color="#7C4DFF" />
        <DetailCard label="أكبر ربح" value={formatCurrency(metrics.maxWin)} color="#00E676" />
        <DetailCard label="أكبر خسارة" value={`-$${metrics.maxLoss.toFixed(2)}`} color="#FF1744" />
        <DetailCard
          label="أقصى انخفاض"
          value={`-$${metrics.maxDrawdown.toFixed(2)}`}
          color="#FF9800"
          icon={<AlertTriangle className="w-3 h-3" />}
        />
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-zinc-800/50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-[#F5C518]" />
            <span className="text-sm text-zinc-400">التوقع</span>
          </div>
          <div className="text-lg font-bold text-white">
            {formatCurrency(metrics.expectancy)}
          </div>
          <div className="text-xs text-zinc-500">لكل صفقة</div>
        </div>
        <div className="p-3 bg-zinc-800/50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-[#7C4DFF]" />
            <span className="text-sm text-zinc-400">متوسط وقت الاحتفاظ</span>
          </div>
          <div className="text-lg font-bold text-white">
            {Math.round(metrics.avgHoldingTime)} دقيقة
          </div>
        </div>
      </div>

      {/* Best/Worst Days */}
      {(metrics.bestDay.date || metrics.worstDay.date) && (
        <div className="grid grid-cols-2 gap-3">
          {metrics.bestDay.date && (
            <div className="p-3 bg-[#00E676]/10 border border-[#00E676]/20 rounded-lg">
              <div className="text-xs text-[#00E676] mb-1">أفضل يوم</div>
              <div className="text-sm text-white">{metrics.bestDay.date}</div>
              <div className="text-lg font-bold text-[#00E676]">
                {formatCurrency(metrics.bestDay.pnl)}
              </div>
            </div>
          )}
          {metrics.worstDay.date && (
            <div className="p-3 bg-[#FF1744]/10 border border-[#FF1744]/20 rounded-lg">
              <div className="text-xs text-[#FF1744] mb-1">أسوأ يوم</div>
              <div className="text-sm text-white">{metrics.worstDay.date}</div>
              <div className="text-lg font-bold text-[#FF1744]">
                {formatCurrency(metrics.worstDay.pnl)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Daily Performance Chart */}
      {dailyPerformance.length > 0 && (
        <div className="p-4 bg-zinc-800/50 rounded-lg">
          <h4 className="text-sm font-medium text-white mb-3">الأداء اليومي</h4>
          <div className="flex items-end gap-1 h-20">
            {dailyPerformance.slice(0, 14).reverse().map((day, i) => {
              const maxPnL = Math.max(
                ...dailyPerformance.map((d) => Math.abs(d.profitLoss))
              );
              const height = maxPnL > 0 ? (Math.abs(day.profitLoss) / maxPnL) * 100 : 0;
              const isPositive = day.profitLoss >= 0;

              return (
                <motion.div
                  key={day.date}
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(height, 5)}%` }}
                  transition={{ delay: i * 0.05 }}
                  className={`flex-1 rounded-t ${
                    isPositive ? 'bg-[#00E676]' : 'bg-[#FF1744]'
                  }`}
                  title={`${day.date}: ${formatCurrency(day.profitLoss)}`}
                />
              );
            })}
          </div>
          <div className="flex justify-between mt-2 text-[10px] text-zinc-500">
            <span>14 أيام</span>
            <span>اليوم</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subValue?: string;
  color: string;
}

function MetricCard({ icon, label, value, subValue, color }: MetricCardProps) {
  return (
    <motion.div
      className="p-3 bg-zinc-800/50 rounded-lg"
      whileHover={{ scale: 1.02 }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div
          className="w-6 h-6 rounded flex items-center justify-center"
          style={{ backgroundColor: `${color}20`, color }}
        >
          {icon}
        </div>
        <span className="text-xs text-zinc-400">{label}</span>
      </div>
      <div className="text-lg font-bold" style={{ color }}>
        {value}
      </div>
      {subValue && <div className="text-xs text-zinc-500">{subValue}</div>}
    </motion.div>
  );
}

interface DetailCardProps {
  label: string;
  value: string;
  color: string;
  icon?: React.ReactNode;
}

function DetailCard({ label, value, color, icon }: DetailCardProps) {
  return (
    <div className="flex items-center justify-between p-2 bg-zinc-800/30 rounded-lg">
      <div className="flex items-center gap-1">
        {icon}
        <span className="text-xs text-zinc-500">{label}</span>
      </div>
      <span className="text-sm font-mono" style={{ color }}>
        {value}
      </span>
    </div>
  );
}

















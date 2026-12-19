import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, BarChart3, Target, Calendar, DollarSign } from 'lucide-react';
import { useState, useEffect } from 'react';
import { CountUpNumber } from '../CountUpNumber';

interface PerformanceMetric {
  label: string;
  value: number;
  change: number;
  format: 'percentage' | 'decimal' | 'currency';
  icon: any;
  color: string;
}

export function PerformanceDashboard() {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([
    {
      label: 'معدل النجاح',
      value: 68.5,
      change: 4.2,
      format: 'percentage',
      icon: Target,
      color: '#00E676',
    },
    {
      label: 'نسبة شارب',
      value: 2.34,
      change: 0.18,
      format: 'decimal',
      icon: BarChart3,
      color: '#F5C518',
    },
    {
      label: 'الانخفاض الأقصى',
      value: -12.4,
      change: 2.1,
      format: 'percentage',
      icon: TrendingDown,
      color: '#FF1744',
    },
    {
      label: 'العائد الإجمالي',
      value: 47.8,
      change: 5.3,
      format: 'percentage',
      icon: TrendingUp,
      color: '#00E676',
    },
  ]);

  const [timeframeStats, setTimeframeStats] = useState([
    { period: 'اليوم', periodEn: 'Today', profit: 245.67, trades: 12, winRate: 75 },
    { period: 'هذا الأسبوع', periodEn: 'This Week', profit: 1834.21, trades: 47, winRate: 68 },
    { period: 'هذا الشهر', periodEn: 'This Month', profit: 6721.45, trades: 189, winRate: 71 },
    { period: 'هذا العام', periodEn: 'This Year', profit: 42567.89, trades: 1247, winRate: 69 },
  ]);

  const [monthlyPerformance, setMonthlyPerformance] = useState([
    { month: 'يناير', profit: 4523, winRate: 72 },
    { month: 'فبراير', profit: 3890, winRate: 68 },
    { month: 'مارس', profit: 5234, winRate: 74 },
    { month: 'أبريل', profit: 4102, winRate: 65 },
    { month: 'مايو', profit: 6431, winRate: 78 },
    { month: 'يونيو', profit: 5678, winRate: 71 },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev =>
        prev.map(metric => ({
          ...metric,
          value: metric.value + (Math.random() - 0.5) * 0.5,
          change: (Math.random() - 0.5) * 2,
        }))
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const maxProfit = Math.max(...monthlyPerformance.map(m => m.profit));

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#F5C518]" />
          <span className="text-sm font-mono text-zinc-500 tracking-wider">
            لوحة الأداء الشاملة
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Main Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {metrics.map((metric, idx) => {
          const isPositive = metric.change > 0;
          const Icon = metric.icon;

          return (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${metric.color}15` }}
                >
                  <Icon className="w-4 h-4" style={{ color: metric.color }} />
                </div>
                <span className="text-xs text-zinc-500">{metric.label}</span>
              </div>

              <div className="font-mono text-2xl font-bold mb-1" style={{ color: metric.color }}>
                {metric.format === 'percentage' && metric.value > 0 ? '+' : ''}
                {metric.format === 'currency' && '$'}
                <CountUpNumber end={metric.value} decimals={metric.format === 'decimal' ? 2 : 1} />
                {metric.format === 'percentage' && '%'}
              </div>

              <div className="flex items-center gap-1 text-xs">
                {isPositive ? (
                  <TrendingUp className="w-3 h-3 text-[#00E676]" />
                ) : (
                  <TrendingDown className="w-3 h-3 text-[#FF1744]" />
                )}
                <span
                  className="font-mono font-bold"
                  style={{ color: isPositive ? '#00E676' : '#FF1744' }}
                >
                  {isPositive ? '+' : ''}
                  {metric.change.toFixed(1)}%
                </span>
                <span className="text-zinc-600">من الأمس</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Timeframe Statistics */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4 text-[#7C4DFF]" />
          <span className="text-sm font-bold">إحصائيات الفترات الزمنية</span>
        </div>

        <div className="space-y-3">
          {timeframeStats.map((stat, idx) => (
            <motion.div
              key={stat.period}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-zinc-800/30 rounded-lg p-3"
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="font-bold text-sm">{stat.period}</div>
                  <div className="text-xs text-zinc-600 font-mono">{stat.periodEn}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-lg font-bold text-[#00E676]">
                    ${stat.profit.toLocaleString()}
                  </div>
                  <div className="text-xs text-zinc-600">{stat.trades} صفقة</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-zinc-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${stat.winRate}%` }}
                    transition={{ duration: 1, delay: idx * 0.1 }}
                    className="h-full bg-gradient-to-r from-[#00E676] to-[#F5C518] rounded-full"
                  />
                </div>
                <span className="text-xs font-mono font-bold text-[#00E676] w-12">
                  {stat.winRate}%
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Monthly Performance Chart */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-4">
          <DollarSign className="w-4 h-4 text-[#F5C518]" />
          <span className="text-sm font-bold">الأداء الشهري</span>
        </div>

        <div className="space-y-3">
          {monthlyPerformance.map((month, idx) => {
            const heightPercentage = (month.profit / maxProfit) * 100;

            return (
              <motion.div
                key={month.month}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-xs text-zinc-500 w-16">{month.month}</span>
                  <div className="flex-1 h-8 bg-zinc-800/50 rounded overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${heightPercentage}%` }}
                      transition={{ duration: 1, delay: idx * 0.1 }}
                      className="h-full bg-gradient-to-r from-[#00E676] to-[#F5C518] flex items-center justify-end px-2"
                    >
                      <span className="text-xs font-mono font-bold text-white">
                        ${month.profit.toLocaleString()}
                      </span>
                    </motion.div>
                  </div>
                  <span className="text-xs font-mono text-[#00E676] w-12">
                    {month.winRate}%
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

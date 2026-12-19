import { motion } from 'motion/react';
import { Play, RotateCcw, TrendingUp, AlertCircle, Clock, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';

interface BacktestResult {
  strategy: string;
  strategyAr: string;
  totalTrades: number;
  winRate: number;
  profit: number;
  maxDrawdown: number;
  sharpeRatio: number;
  avgWin: number;
  avgLoss: number;
  status: 'running' | 'completed' | 'idle';
}

export function BacktestingSystem() {
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedPeriod, setSelectedPeriod] = useState('1M');
  const [selectedStrategy, setSelectedStrategy] = useState('momentum');

  const [results, setResults] = useState<BacktestResult[]>([
    {
      strategy: 'momentum',
      strategyAr: 'استراتيجية الزخم',
      totalTrades: 247,
      winRate: 68.4,
      profit: 12847.56,
      maxDrawdown: -8.2,
      sharpeRatio: 2.14,
      avgWin: 87.3,
      avgLoss: -42.1,
      status: 'completed',
    },
    {
      strategy: 'meanReversion',
      strategyAr: 'العودة للمتوسط',
      totalTrades: 189,
      winRate: 61.2,
      profit: 8234.12,
      maxDrawdown: -12.7,
      sharpeRatio: 1.67,
      avgWin: 72.4,
      avgLoss: -51.2,
      status: 'completed',
    },
    {
      strategy: 'breakout',
      strategyAr: 'اختراق النطاقات',
      totalTrades: 156,
      winRate: 73.1,
      profit: 15623.89,
      maxDrawdown: -6.3,
      sharpeRatio: 2.89,
      avgWin: 124.6,
      avgLoss: -38.9,
      status: 'completed',
    },
  ]);

  const periods = [
    { value: '1W', label: 'أسبوع' },
    { value: '1M', label: 'شهر' },
    { value: '3M', label: '3 أشهر' },
    { value: '6M', label: '6 أشهر' },
    { value: '1Y', label: 'سنة' },
  ];

  const strategies = [
    { value: 'momentum', label: 'استراتيجية الزخم', description: 'تتبع الاتجاه السائد' },
    { value: 'meanReversion', label: 'العودة للمتوسط', description: 'الشراء عند التشبع البيعي' },
    { value: 'breakout', label: 'اختراق النطاقات', description: 'الدخول عند كسر المستويات' },
    { value: 'scalping', label: 'المضاربة السريعة', description: 'صفقات قصيرة المدى' },
  ];

  const runBacktest = () => {
    setIsRunning(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsRunning(false);
          // Update results with new random data
          setResults(prev =>
            prev.map(r =>
              r.strategy === selectedStrategy
                ? {
                    ...r,
                    totalTrades: Math.floor(Math.random() * 100) + 150,
                    winRate: Math.random() * 20 + 60,
                    profit: Math.random() * 10000 + 5000,
                    maxDrawdown: -(Math.random() * 10 + 5),
                    sharpeRatio: Math.random() * 2 + 1,
                    avgWin: Math.random() * 50 + 50,
                    avgLoss: -(Math.random() * 30 + 30),
                  }
                : r
            )
          );
          return 100;
        }
        return prev + 2;
      });
    }, 50);
  };

  const selectedResult = results.find(r => r.strategy === selectedStrategy);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <RotateCcw className="w-5 h-5 text-[#7C4DFF]" />
          <span className="text-sm font-mono text-zinc-500 tracking-wider">
            اختبار الاستراتيجيات
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Strategy Selection */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-[#F5C518]" />
          <span className="text-sm font-bold">اختر الاستراتيجية</span>
        </div>

        <div className="space-y-2">
          {strategies.map(strategy => (
            <button
              key={strategy.value}
              onClick={() => setSelectedStrategy(strategy.value)}
              disabled={isRunning}
              className={`w-full text-right p-3 rounded-lg border transition-all ${
                selectedStrategy === strategy.value
                  ? 'bg-[#7C4DFF]/10 border-[#7C4DFF]'
                  : 'bg-zinc-800/30 border-zinc-800/50 hover:border-zinc-700'
              } ${isRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="font-bold text-sm mb-1">{strategy.label}</div>
              <div className="text-xs text-zinc-600">{strategy.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Period Selection */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-[#F5C518]" />
          <span className="text-sm font-bold">الفترة الزمنية</span>
        </div>

        <div className="flex gap-2">
          {periods.map(period => (
            <button
              key={period.value}
              onClick={() => setSelectedPeriod(period.value)}
              disabled={isRunning}
              className={`flex-1 py-2 px-3 rounded-lg border font-mono text-sm transition-all ${
                selectedPeriod === period.value
                  ? 'bg-[#F5C518]/10 border-[#F5C518] text-[#F5C518]'
                  : 'bg-zinc-800/30 border-zinc-800/50 text-zinc-400 hover:border-zinc-700'
              } ${isRunning ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="font-bold">{period.value}</div>
              <div className="text-xs">{period.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Run Button */}
      <motion.button
        onClick={runBacktest}
        disabled={isRunning}
        whileHover={{ scale: isRunning ? 1 : 1.02 }}
        whileTap={{ scale: isRunning ? 1 : 0.98 }}
        className={`w-full py-4 rounded-lg border font-bold mb-4 transition-all ${
          isRunning
            ? 'bg-zinc-800/50 border-zinc-700 text-zinc-600 cursor-not-allowed'
            : 'bg-[#7C4DFF]/10 border-[#7C4DFF] text-[#7C4DFF] hover:bg-[#7C4DFF]/20'
        }`}
      >
        <div className="flex items-center justify-center gap-2">
          {isRunning ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                <RotateCcw className="w-5 h-5" />
              </motion.div>
              <span>جاري الاختبار... {progress.toFixed(0)}%</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              <span>تشغيل الاختبار</span>
            </>
          )}
        </div>
      </motion.button>

      {/* Progress Bar */}
      {isRunning && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mb-4"
        >
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[#7C4DFF] to-[#F5C518]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </motion.div>
      )}

      {/* Results */}
      {selectedResult && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-[#00E676]" />
            <span className="text-sm font-bold">نتائج الاختبار</span>
          </div>

          {/* Main Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-zinc-800/30 rounded-lg p-3">
              <div className="text-xs text-zinc-500 mb-1">إجمالي الصفقات</div>
              <div className="font-mono text-xl font-bold text-white">
                {selectedResult.totalTrades}
              </div>
            </div>

            <div className="bg-zinc-800/30 rounded-lg p-3">
              <div className="text-xs text-zinc-500 mb-1">معدل النجاح</div>
              <div className="font-mono text-xl font-bold text-[#00E676]">
                {selectedResult.winRate.toFixed(1)}%
              </div>
            </div>

            <div className="bg-zinc-800/30 rounded-lg p-3">
              <div className="text-xs text-zinc-500 mb-1">صافي الربح</div>
              <div className="font-mono text-xl font-bold text-[#00E676]">
                ${selectedResult.profit.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </div>
            </div>

            <div className="bg-zinc-800/30 rounded-lg p-3">
              <div className="text-xs text-zinc-500 mb-1">نسبة شارب</div>
              <div className="font-mono text-xl font-bold text-[#F5C518]">
                {selectedResult.sharpeRatio.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Additional Metrics */}
          <div className="space-y-2">
            <div className="flex items-center justify-between bg-zinc-800/30 rounded-lg p-2">
              <span className="text-xs text-zinc-500">الانخفاض الأقصى</span>
              <span className="font-mono text-sm font-bold text-[#FF1744]">
                {selectedResult.maxDrawdown.toFixed(1)}%
              </span>
            </div>

            <div className="flex items-center justify-between bg-zinc-800/30 rounded-lg p-2">
              <span className="text-xs text-zinc-500">متوسط الربح</span>
              <span className="font-mono text-sm font-bold text-[#00E676]">
                ${selectedResult.avgWin.toFixed(1)}
              </span>
            </div>

            <div className="flex items-center justify-between bg-zinc-800/30 rounded-lg p-2">
              <span className="text-xs text-zinc-500">متوسط الخسارة</span>
              <span className="font-mono text-sm font-bold text-[#FF1744]">
                ${selectedResult.avgLoss.toFixed(1)}
              </span>
            </div>
          </div>

          {/* Warning */}
          <div className="mt-4 bg-[#F5C518]/10 border border-[#F5C518]/30 rounded-lg p-3 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-[#F5C518] flex-shrink-0 mt-0.5" />
            <p className="text-xs text-zinc-400">
              النتائج السابقة لا تضمن الأداء المستقبلي. استخدم الاختبار الرجعي كأداة تحليلية
              فقط.
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}

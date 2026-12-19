/**
 * PredictionDashboard Component
 * لوحة نتائج التنبؤ مع Alpha Matrix
 */

import { motion } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  AlertTriangle,
  Target,
  DollarSign,
  Percent,
  Clock,
  Zap,
  Shield
} from 'lucide-react';
import { 
  GoldenSightOutput, 
  AlphaDecision,
  MarketMode 
} from '../../services/GoldenSightAI';

interface PredictionDashboardProps {
  result: GoldenSightOutput | null;
  isLoading: boolean;
}

const decisionConfig: Record<AlphaDecision, {
  label: string;
  labelAr: string;
  color: string;
  bgColor: string;
  icon: any;
}> = {
  STRONG_BUY: {
    label: 'STRONG BUY',
    labelAr: 'شراء قوي',
    color: '#00E676',
    bgColor: '#00E676/20',
    icon: TrendingUp,
  },
  DIP_BUY: {
    label: 'DIP BUY',
    labelAr: 'شراء تقني',
    color: '#4CAF50',
    bgColor: '#4CAF50/20',
    icon: TrendingUp,
  },
  HOLD: {
    label: 'HOLD',
    labelAr: 'انتظار',
    color: '#F5C518',
    bgColor: '#F5C518/20',
    icon: Minus,
  },
  RALLY_SELL: {
    label: 'RALLY SELL',
    labelAr: 'بيع تقني',
    color: '#FF9800',
    bgColor: '#FF9800/20',
    icon: TrendingDown,
  },
  BIG_SHORT: {
    label: 'BIG SHORT',
    labelAr: 'بيع قوي',
    color: '#FF1744',
    bgColor: '#FF1744/20',
    icon: TrendingDown,
  },
  LIQUIDATE: {
    label: 'LIQUIDATE',
    labelAr: 'تسييل فوري',
    color: '#FF1744',
    bgColor: '#FF1744/30',
    icon: AlertTriangle,
  },
};

const modeConfig: Record<MarketMode, {
  label: string;
  labelAr: string;
  color: string;
}> = {
  TRENDING: {
    label: 'Trending',
    labelAr: 'اتجاهي',
    color: '#00E676',
  },
  MEAN_REVERSION: {
    label: 'Mean Reversion',
    labelAr: 'تذبذبي',
    color: '#F5C518',
  },
  PANIC: {
    label: 'Panic Mode',
    labelAr: 'وضع الذعر',
    color: '#FF1744',
  },
};

export function PredictionDashboard({ result, isLoading }: PredictionDashboardProps) {
  if (isLoading) {
    return (
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-8">
        <div className="flex flex-col items-center justify-center py-12">
          <motion.div
            className="w-16 h-16 border-4 border-zinc-700 border-t-[#F5C518] rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="mt-4 text-zinc-400 font-mono">جاري تحليل البيانات...</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-8">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Target className="w-12 h-12 text-zinc-600 mb-4" />
          <p className="text-zinc-400 font-mono">اضغط "تحليل" لبدء التنبؤ</p>
          <p className="text-xs text-zinc-500 mt-2">
            سيتم تشغيل خوارزمية Golden Sight AI
          </p>
        </div>
      </div>
    );
  }

  const decision = decisionConfig[result.decision];
  const mode = modeConfig[result.marketMode];
  const DecisionIcon = decision.icon;

  return (
    <div className="space-y-4">
      {/* Main Decision Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg overflow-hidden"
      >
        {/* Decision Header */}
        <div 
          className="p-6 text-center"
          style={{ backgroundColor: `${decision.color}10` }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', bounce: 0.5 }}
            className="w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4"
            style={{ 
              backgroundColor: `${decision.color}20`,
              border: `3px solid ${decision.color}`
            }}
          >
            <DecisionIcon 
              className="w-10 h-10"
              style={{ color: decision.color }}
            />
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-3xl font-mono font-bold mb-1"
            style={{ color: decision.color }}
          >
            {decision.label}
          </motion.h2>
          
          <p className="text-lg text-zinc-300">{decision.labelAr}</p>
        </div>

        {/* Confidence Bar */}
        <div className="px-6 py-4 border-t border-zinc-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-zinc-400">الثقة</span>
            <span 
              className="text-lg font-mono font-bold"
              style={{ color: decision.color }}
            >
              {result.confidence}%
            </span>
          </div>
          <div className="h-3 bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${result.confidence}%` }}
              transition={{ duration: 1, delay: 0.3 }}
              className="h-full rounded-full"
              style={{ backgroundColor: decision.color }}
            />
          </div>
        </div>

        {/* Action */}
        <div className="px-6 py-4 border-t border-zinc-800 bg-zinc-900/50">
          <p className="text-sm text-zinc-300 text-center">
            {result.actionAr}
          </p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Position Size */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-[#00E676]" />
            <span className="text-xs text-zinc-400">حجم الصفقة</span>
          </div>
          <div className="text-xl font-mono font-bold text-white">
            ${result.positionSize.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </div>
          <div className="text-xs text-zinc-500 mt-1">
            {result.positionPercent.toFixed(1)}% من رأس المال
          </div>
        </motion.div>

        {/* Market Mode */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4" style={{ color: mode.color }} />
            <span className="text-xs text-zinc-400">وضع السوق</span>
          </div>
          <div 
            className="text-xl font-mono font-bold"
            style={{ color: mode.color }}
          >
            {mode.labelAr}
          </div>
          <div className="text-xs text-zinc-500 mt-1">
            {mode.label}
          </div>
        </motion.div>

        {/* Urgency */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-[#F5C518]" />
            <span className="text-xs text-zinc-400">الاستعجال</span>
          </div>
          <div className={`text-xl font-mono font-bold ${
            result.urgency === 'IMMEDIATE' ? 'text-[#FF1744]' :
            result.urgency === 'SOON' ? 'text-[#F5C518]' :
            'text-zinc-400'
          }`}>
            {result.urgency === 'IMMEDIATE' ? 'فوري' :
             result.urgency === 'SOON' ? 'قريباً' :
             'عند الجاهزية'}
          </div>
          <div className="text-xs text-zinc-500 mt-1">
            {result.urgency}
          </div>
        </motion.div>

        {/* Kill Switch Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-[#7C4DFF]" />
            <span className="text-xs text-zinc-400">صمام الأمان</span>
          </div>
          <div className={`text-xl font-mono font-bold ${
            result.reasoning.killSwitch.action === 'LIQUIDATE' ? 'text-[#FF1744]' :
            result.reasoning.killSwitch.action === 'WARNING' ? 'text-[#F5C518]' :
            'text-[#00E676]'
          }`}>
            {result.reasoning.killSwitch.action === 'LIQUIDATE' ? 'خطر!' :
             result.reasoning.killSwitch.action === 'WARNING' ? 'تحذير' :
             'آمن'}
          </div>
          <div className="text-xs text-zinc-500 mt-1">
            ارتباط: {(result.reasoning.killSwitch.correlationLevel * 100).toFixed(0)}%
          </div>
        </motion.div>
      </div>

      {/* Weights Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
      >
        <h4 className="text-sm font-medium text-zinc-400 mb-3">توزيع الأوزان</h4>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-zinc-500">الاقتصاد الكلي</span>
              <span className="text-[#00E676] font-mono">{result.weights.macro}%</span>
            </div>
            <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#00E676] rounded-full"
                style={{ width: `${result.weights.macro}%` }}
              />
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-zinc-500">الفني</span>
              <span className="text-[#F5C518] font-mono">{result.weights.technical}%</span>
            </div>
            <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#F5C518] rounded-full"
                style={{ width: `${result.weights.technical}%` }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Reasoning */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
      >
        <h4 className="text-sm font-medium text-zinc-400 mb-3">تفاصيل التحليل</h4>
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-zinc-800">
            <span className="text-zinc-500">نظام السوق</span>
            <span className="text-white font-mono">{result.reasoning.regime}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-zinc-800">
            <span className="text-zinc-500">Z-Score المركب</span>
            <span className={`font-mono ${
              result.reasoning.zScore > 0 ? 'text-[#00E676]' : 
              result.reasoning.zScore < 0 ? 'text-[#FF1744]' : 
              'text-zinc-400'
            }`}>
              {result.reasoning.zScore > 0 ? '+' : ''}{result.reasoning.zScore.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-zinc-800">
            <span className="text-zinc-500">المشاعر</span>
            <span className={`font-mono ${
              result.reasoning.sentiment.direction === 'up' ? 'text-[#00E676]' : 
              result.reasoning.sentiment.direction === 'down' ? 'text-[#FF1744]' : 
              'text-zinc-400'
            }`}>
              {result.reasoning.sentiment.overallSentiment}%
            </span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-zinc-500">النتيجة الفنية</span>
            <span className="text-white font-mono">
              {result.reasoning.quantitative.technicalScore.toFixed(0)}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Timestamp */}
      <div className="text-center text-xs text-zinc-500 font-mono">
        آخر تحديث: {result.timestamp.toLocaleTimeString('ar-SA')}
      </div>
    </div>
  );
}

















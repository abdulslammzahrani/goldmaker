import { motion } from 'motion/react';
import { BookOpen, TrendingUp, Clock, Target, Zap, Lock } from 'lucide-react';
import { useState } from 'react';

interface Strategy {
  id: string;
  name: string;
  nameAr: string;
  type: 'scalping' | 'daytrading' | 'swing' | 'position';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  timeframe: string;
  winRate: number;
  description: string;
  descriptionAr: string;
  rules: {
    entry: string[];
    exit: string[];
    stopLoss: string;
    takeProfit: string;
  };
  indicators: string[];
  premium: boolean;
}

export function StrategyLibrary() {
  const [selectedStrategy, setSelectedStrategy] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('all');

  const strategies: Strategy[] = [
    {
      id: '1',
      name: 'Golden Scalping',
      nameAr: 'المضاربة الذهبية السريعة',
      type: 'scalping',
      difficulty: 'advanced',
      timeframe: '1m - 5m',
      winRate: 68,
      description: 'Quick entries on gold volatility using RSI and MACD',
      descriptionAr: 'دخول سريع على تقلبات الذهب باستخدام RSI و MACD',
      rules: {
        entry: [
          'RSI > 70 (بيع) أو RSI < 30 (شراء)',
          'MACD يعطي إشارة تأكيد',
          'حجم التداول أعلى من المتوسط',
        ],
        exit: [
          'هدف 5-10 نقاط',
          'إشارة عكسية من RSI',
          'الوقت: لا تترك الصفقة أكثر من 15 دقيقة',
        ],
        stopLoss: '3-5 نقاط من نقطة الدخول',
        takeProfit: '1:2 Risk-Reward Ratio',
      },
      indicators: ['RSI', 'MACD', 'Volume'],
      premium: false,
    },
    {
      id: '2',
      name: 'Trend Rider',
      nameAr: 'راكب الاتجاه',
      type: 'swing',
      difficulty: 'intermediate',
      timeframe: '4H - 1D',
      winRate: 72,
      description: 'Follow major trends with moving averages',
      descriptionAr: 'تتبع الاتجاهات الكبرى باستخدام المتوسطات المتحركة',
      rules: {
        entry: [
          'السعر فوق MA50 و MA200 (اتجاه صاعد)',
          'تقاطع MA20 مع MA50 للأعلى',
          'مؤشر ADX أعلى من 25',
        ],
        exit: [
          'كسر MA50 للأسفل',
          'ADX ينخفض تحت 20',
          'إشارة انعكاس من الشموع اليابانية',
        ],
        stopLoss: 'تحت آخر قاع سوينج بـ 10 نقاط',
        takeProfit: '1:3 Risk-Reward Ratio',
      },
      indicators: ['MA20', 'MA50', 'MA200', 'ADX'],
      premium: false,
    },
    {
      id: '3',
      name: 'Support & Resistance Master',
      nameAr: 'سيد الدعم والمقاومة',
      type: 'daytrading',
      difficulty: 'beginner',
      timeframe: '15m - 1H',
      winRate: 65,
      description: 'Trade bounces from key S/R levels',
      descriptionAr: 'تداول الارتدادات من مستويات الدعم والمقاومة',
      rules: {
        entry: [
          'السعر يلامس مستوى دعم/مقاومة قوي',
          'شمعة انعكاسية (Hammer, Shooting Star)',
          'تأكيد بحجم تداول عالي',
        ],
        exit: [
          'الوصول للمستوى التالي',
          'كسر المستوى بشمعة قوية',
          'نهاية الجلسة',
        ],
        stopLoss: 'بعد المستوى بـ 15 نقطة',
        takeProfit: 'المسافة إلى المستوى التالي',
      },
      indicators: ['S/R Levels', 'Volume', 'Candlestick Patterns'],
      premium: false,
    },
    {
      id: '4',
      name: 'Fibonacci Retracement Pro',
      nameAr: 'فيبوناتشي الاحترافي',
      type: 'swing',
      difficulty: 'advanced',
      timeframe: '1H - 4H',
      winRate: 74,
      description: 'Advanced Fibonacci strategy with confluence',
      descriptionAr: 'استراتيجية فيبوناتشي متقدمة مع التقاء المستويات',
      rules: {
        entry: [
          'ارتداد من مستوى 61.8% أو 78.6%',
          'تقاطع مع مستوى S/R',
          'نمط هارمونيك يتشكل',
        ],
        exit: [
          'الوصول لامتداد 127.2%',
          'كسر مستوى فيبو رئيسي',
          'تشبع شرائي/بيعي',
        ],
        stopLoss: 'بعد مستوى 100% بـ 20 نقطة',
        takeProfit: 'امتداد 161.8%',
      },
      indicators: ['Fibonacci', 'S/R', 'Harmonic Patterns'],
      premium: true,
    },
    {
      id: '5',
      name: 'News Trading Mastery',
      nameAr: 'إتقان تداول الأخبار',
      type: 'scalping',
      difficulty: 'advanced',
      timeframe: '1m - 5m',
      winRate: 62,
      description: 'Capitalize on major news events volatility',
      descriptionAr: 'استغلال تقلبات الأخبار الاقتصادية الكبرى',
      rules: {
        entry: [
          'انتظار صدور خبر عالي التأثير (NFP, FOMC)',
          'الدخول مع اتجاه الكسر الأولي',
          'تأكيد بحجم تداول ضخم',
        ],
        exit: [
          'بعد 5-10 دقائق من الخبر',
          'عند بداية التصحيح',
          'وصول الهدف 30-50 نقطة',
        ],
        stopLoss: 'واسع 40-50 نقطة لامتصاص التقلب',
        takeProfit: 'سريع 30-80 نقطة',
      },
      indicators: ['Economic Calendar', 'Volume', 'Price Action'],
      premium: true,
    },
  ];

  const types = [
    { value: 'all', label: 'الكل', icon: BookOpen },
    { value: 'scalping', label: 'مضاربة', icon: Zap },
    { value: 'daytrading', label: 'يومي', icon: Clock },
    { value: 'swing', label: 'متأرجح', icon: TrendingUp },
    { value: 'position', label: 'طويل المدى', icon: Target },
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return '#00E676';
      case 'intermediate':
        return '#F5C518';
      case 'advanced':
        return '#FF1744';
      default:
        return '#7C4DFF';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'مبتدئ';
      case 'intermediate':
        return 'متوسط';
      case 'advanced':
        return 'متقدم';
      default:
        return '';
    }
  };

  const filteredStrategies = filterType === 'all' 
    ? strategies 
    : strategies.filter(s => s.type === filterType);

  const selectedStrategyData = strategies.find(s => s.id === selectedStrategy);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#7C4DFF]" />
          <span className="text-sm font-mono text-zinc-500 tracking-wider">
            مكتبة الاستراتيجيات
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Type Filter */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3 mb-4">
        <div className="flex gap-2 overflow-x-auto">
          {types.map(type => {
            const Icon = type.icon;
            return (
              <button
                key={type.value}
                onClick={() => setFilterType(type.value)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all ${
                  filterType === type.value
                    ? 'bg-[#7C4DFF] text-white'
                    : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800'
                }`}
              >
                <Icon className="w-3 h-3" />
                {type.label}
              </button>
            );
          })}
        </div>
      </div>

      {!selectedStrategyData ? (
        /* Strategy List */
        <div className="space-y-3">
          {filteredStrategies.map((strategy, idx) => {
            const difficultyColor = getDifficultyColor(strategy.difficulty);

            return (
              <motion.button
                key={strategy.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => setSelectedStrategy(strategy.id)}
                className="w-full bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 text-right hover:border-zinc-700 transition-all"
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${difficultyColor}15` }}
                    >
                      <BookOpen className="w-5 h-5" style={{ color: difficultyColor }} />
                    </div>
                    <div className="text-right">
                      <h3 className="font-bold text-base">{strategy.nameAr}</h3>
                      <p className="text-xs text-zinc-600 font-mono">{strategy.name}</p>
                    </div>
                  </div>

                  {strategy.premium && (
                    <div className="flex items-center gap-1 px-2 py-1 bg-[#F5C518]/10 border border-[#F5C518]/30 rounded">
                      <Lock className="w-3 h-3 text-[#F5C518]" />
                      <span className="text-xs text-[#F5C518] font-mono">PRO</span>
                    </div>
                  )}
                </div>

                {/* Description */}
                <p className="text-sm text-zinc-400 mb-3">{strategy.descriptionAr}</p>

                {/* Stats */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className="text-xs px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: `${difficultyColor}15`,
                        color: difficultyColor,
                      }}
                    >
                      {getDifficultyLabel(strategy.difficulty)}
                    </span>
                    <span className="text-xs text-zinc-600 font-mono">{strategy.timeframe}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-zinc-600">معدل النجاح: </span>
                    <span className="text-sm font-mono font-bold text-[#00E676]">
                      {strategy.winRate}%
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      ) : (
        /* Strategy Details */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={() => setSelectedStrategy(null)}
            className="mb-4 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            ← العودة إلى القائمة
          </button>

          <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-zinc-800">
              <div>
                <h2 className="font-bold text-xl mb-1">{selectedStrategyData.nameAr}</h2>
                <p className="text-sm text-zinc-600 font-mono">{selectedStrategyData.name}</p>
              </div>
              {selectedStrategyData.premium && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-[#F5C518]/10 border border-[#F5C518]/30 rounded-lg">
                  <Lock className="w-4 h-4 text-[#F5C518]" />
                  <span className="text-sm text-[#F5C518] font-bold">PRO</span>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="bg-zinc-800/30 rounded-lg p-2 text-center">
                <div className="text-xs text-zinc-600 mb-1">الإطار الزمني</div>
                <div className="font-mono text-sm font-bold">{selectedStrategyData.timeframe}</div>
              </div>
              <div className="bg-zinc-800/30 rounded-lg p-2 text-center">
                <div className="text-xs text-zinc-600 mb-1">معدل النجاح</div>
                <div className="font-mono text-sm font-bold text-[#00E676]">
                  {selectedStrategyData.winRate}%
                </div>
              </div>
              <div className="bg-zinc-800/30 rounded-lg p-2 text-center">
                <div className="text-xs text-zinc-600 mb-1">المستوى</div>
                <div
                  className="text-sm font-bold"
                  style={{ color: getDifficultyColor(selectedStrategyData.difficulty) }}
                >
                  {getDifficultyLabel(selectedStrategyData.difficulty)}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="mb-4">
              <h3 className="text-sm font-bold mb-2">الوصف</h3>
              <p className="text-sm text-zinc-400">{selectedStrategyData.descriptionAr}</p>
            </div>

            {/* Entry Rules */}
            <div className="mb-4">
              <h3 className="text-sm font-bold mb-2 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#00E676]" />
                قواعد الدخول
              </h3>
              <ul className="space-y-2">
                {selectedStrategyData.rules.entry.map((rule, idx) => (
                  <li key={idx} className="text-sm text-zinc-400 flex items-start gap-2">
                    <span className="text-[#00E676]">•</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Exit Rules */}
            <div className="mb-4">
              <h3 className="text-sm font-bold mb-2 flex items-center gap-2">
                <Target className="w-4 h-4 text-[#FF1744]" />
                قواعد الخروج
              </h3>
              <ul className="space-y-2">
                {selectedStrategyData.rules.exit.map((rule, idx) => (
                  <li key={idx} className="text-sm text-zinc-400 flex items-start gap-2">
                    <span className="text-[#FF1744]">•</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Risk Management */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="bg-[#FF1744]/10 border border-[#FF1744]/30 rounded-lg p-3">
                <div className="text-xs text-zinc-600 mb-1">وقف الخسارة</div>
                <div className="text-sm font-bold text-[#FF1744]">
                  {selectedStrategyData.rules.stopLoss}
                </div>
              </div>
              <div className="bg-[#00E676]/10 border border-[#00E676]/30 rounded-lg p-3">
                <div className="text-xs text-zinc-600 mb-1">جني الأرباح</div>
                <div className="text-sm font-bold text-[#00E676]">
                  {selectedStrategyData.rules.takeProfit}
                </div>
              </div>
            </div>

            {/* Indicators */}
            <div>
              <h3 className="text-sm font-bold mb-2">المؤشرات المستخدمة</h3>
              <div className="flex flex-wrap gap-2">
                {selectedStrategyData.indicators.map((indicator, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-[#7C4DFF]/10 border border-[#7C4DFF]/30 rounded-lg text-xs text-[#7C4DFF] font-mono"
                  >
                    {indicator}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

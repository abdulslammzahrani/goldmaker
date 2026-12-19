import { motion } from 'motion/react';
import { Scale, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchCOTReport, COTData as COTDataType } from '../../services/InstitutionalDataService';

interface COTData {
  commercials: {
    label: string;
    long: number;
    short: number;
    net: number;
  };
  nonCommercials: {
    label: string;
    long: number;
    short: number;
    net: number;
  };
  reportDate: string;
}

export function SmartMoneyMeter() {
  const [cotData, setCotData] = useState<COTData | null>(null);
  const [animatedComm, setAnimatedComm] = useState(0);
  const [animatedSpec, setAnimatedSpec] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch real COT data on mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const data = await fetchCOTReport();
        
        if (data) {
          // Transform API data to component format
          setCotData({
            commercials: {
              label: 'المال الذكي (المنتجون والتجار)',
              long: data.commercials.long,
              short: data.commercials.short,
              net: data.commercials.net,
            },
            nonCommercials: {
              label: 'المضاربون (صناديق التحوط)',
              long: data.nonCommercials.long,
              short: data.nonCommercials.short,
              net: data.nonCommercials.net,
            },
            reportDate: data.reportDate.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }),
          });
        } else {
          // No data available
          setCotData(null);
        }
      } catch (error) {
        console.error('Error loading COT data:', error);
        setCotData(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  if (!cotData) {
    return (
      <div className="pb-6">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#00E676] to-[#00E676]/60 rounded-lg flex items-center justify-center">
              <Scale className="w-6 h-6 text-zinc-950" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">مقياس المال الذكي</h2>
              <p className="text-sm text-zinc-500">تقرير COT - Commitment of Traders</p>
            </div>
          </div>
        </div>
        <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-12 text-center">
          <Scale className="w-12 h-12 mx-auto mb-4 text-zinc-600 opacity-50" />
          <p className="text-zinc-400 mb-2">لا توجد بيانات متاحة</p>
          <p className="text-xs text-zinc-600">يرجى التأكد من توفر بيانات COT من CFTC</p>
        </div>
      </div>
    );
  }

  const totalPositions =
    Math.abs(cotData.commercials.net) + Math.abs(cotData.nonCommercials.net);
  const commercialPercentage = totalPositions > 0 ? (Math.abs(cotData.commercials.net) / totalPositions) * 100 : 0;
  const speculatorPercentage = totalPositions > 0 ? (Math.abs(cotData.nonCommercials.net) / totalPositions) * 100 : 0;

  const isCommercialsLong = cotData.commercials.net > 0;
  const isSpeculatorsLong = cotData.nonCommercials.net > 0;

  // Animation
  useEffect(() => {
    if (!isLoading) {
      const timer = setTimeout(() => {
        setAnimatedComm(commercialPercentage);
        setAnimatedSpec(speculatorPercentage);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [commercialPercentage, speculatorPercentage, isLoading]);

  // Market Insight
  const getMarketInsight = () => {
    if (isCommercialsLong && !isSpeculatorsLong) {
      return {
        text: 'المال الذكي يشتري بينما المضاربون يبيعون → احتمال ضغط البيع القصير (Short Squeeze)',
        color: '#00E676',
        icon: TrendingUp,
        severity: 'BULLISH',
      };
    } else if (!isCommercialsLong && isSpeculatorsLong) {
      return {
        text: 'المال الذكي يبيع بينما المضاربون يشترون → احتمال تصحيح قريب',
        color: '#FF1744',
        icon: TrendingDown,
        severity: 'BEARISH',
      };
    } else if (isCommercialsLong && isSpeculatorsLong) {
      return {
        text: 'الجميع متفائل → احتمال استمرار الاتجاه الصعودي',
        color: '#00E676',
        icon: TrendingUp,
        severity: 'BULLISH',
      };
    } else {
      return {
        text: 'الجميع متشائم → احتمال انعكاس قريب',
        color: '#F5C518',
        icon: AlertTriangle,
        severity: 'WARNING',
      };
    }
  };

  const insight = getMarketInsight();
  const InsightIcon = insight.icon;

  return (
    <div className="pb-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-[#00E676] to-[#00E676]/60 rounded-lg flex items-center justify-center">
            <Scale className="w-6 h-6 text-zinc-950" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">مقياس المال الذكي</h2>
            <p className="text-sm text-zinc-500">تقرير COT - Commitment of Traders</p>
          </div>
        </div>
      </div>

      {/* Market Insight Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative border-2 rounded-lg p-4 mb-6 overflow-hidden"
        style={{
          backgroundColor: `${insight.color}10`,
          borderColor: `${insight.color}30`,
        }}
      >
        <motion.div
          className="absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl"
          style={{ backgroundColor: `${insight.color}20` }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
          }}
        />

        <div className="relative z-10">
          <div className="flex items-start gap-3">
            <InsightIcon className="w-6 h-6 flex-shrink-0 mt-0.5" style={{ color: insight.color }} />
            <div className="flex-1">
              <div
                className="text-xs font-bold uppercase tracking-wider mb-2"
                style={{ color: insight.color }}
              >
                تحليل السوق
              </div>
              <p className="text-sm leading-relaxed text-white">{insight.text}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tug-of-War Visualization */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6 mb-6">
        <div className="text-center mb-6">
          <div className="text-xs text-zinc-500 mb-2">حرب شد الحبل</div>
          <div className="text-lg font-bold">المال الذكي vs المضاربون</div>
        </div>

        {/* The Bar */}
        <div className="relative h-16 bg-zinc-950 rounded-lg overflow-hidden border border-zinc-800 mb-4">
          {/* Commercials (Smart Money) - Left Side */}
          <motion.div
            className="absolute top-0 left-0 h-full flex items-center justify-start px-4"
            initial={{ width: 0 }}
            animate={{ width: `${animatedComm}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            style={{
              backgroundColor: '#00E676',
              boxShadow: '0 0 20px #00E67680',
            }}
          >
            <span className="font-mono text-sm font-bold text-zinc-950">
              {animatedComm.toFixed(0)}%
            </span>
          </motion.div>

          {/* Speculators - Right Side */}
          <motion.div
            className="absolute top-0 right-0 h-full flex items-center justify-end px-4"
            initial={{ width: 0 }}
            animate={{ width: `${animatedSpec}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            style={{
              backgroundColor: '#FF1744',
              boxShadow: '0 0 20px #FF174480',
            }}
          >
            <span className="font-mono text-sm font-bold text-white">
              {animatedSpec.toFixed(0)}%
            </span>
          </motion.div>

          {/* Center Line */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-full w-0.5 bg-zinc-700 z-10" />
        </div>

        {/* Labels */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-[#00E676] rounded" />
            <span className="text-zinc-400">المال الذكي</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-zinc-400">المضاربون</span>
            <div className="w-3 h-3 bg-[#FF1744] rounded" />
          </div>
        </div>
      </div>

      {/* Detailed Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Commercials */}
        <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 bg-[#00E676] rounded" />
            <span className="text-sm font-bold">المال الذكي</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-500">مراكز شراء</span>
              <span className="font-mono text-white">
                {cotData.commercials.long.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">مراكز بيع</span>
              <span className="font-mono text-white">
                {cotData.commercials.short.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-zinc-800">
              <span className="text-zinc-500 font-bold">صافي المركز</span>
              <span className="font-mono font-bold text-[#00E676]">
                +{cotData.commercials.net.toLocaleString()}
              </span>
            </div>
          </div>

          <div
            className="mt-3 px-2 py-1 rounded text-center text-xs font-bold"
            style={{
              backgroundColor: '#00E67620',
              color: '#00E676',
            }}
          >
            {isCommercialsLong ? 'شراء صافي' : 'بيع صافي'}
          </div>
        </div>

        {/* Non-Commercials */}
        <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 bg-[#FF1744] rounded" />
            <span className="text-sm font-bold">المضاربون</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-500">مراكز شراء</span>
              <span className="font-mono text-white">
                {cotData.nonCommercials.long.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">مراكز بيع</span>
              <span className="font-mono text-white">
                {cotData.nonCommercials.short.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-zinc-800">
              <span className="text-zinc-500 font-bold">صافي المركز</span>
              <span className="font-mono font-bold text-[#FF1744]">
                {cotData.nonCommercials.net.toLocaleString()}
              </span>
            </div>
          </div>

          <div
            className="mt-3 px-2 py-1 rounded text-center text-xs font-bold"
            style={{
              backgroundColor: '#FF174420',
              color: '#FF1744',
            }}
          >
            {isSpeculatorsLong ? 'شراء صافي' : 'بيع صافي'}
          </div>
        </div>
      </div>

      {/* Explanation Cards */}
      <div className="space-y-3">
        {/* What is COT? */}
        <div className="bg-zinc-900/30 border border-zinc-800 rounded-lg p-4">
          <div className="text-sm font-bold mb-2 text-white">ما هو تقرير COT؟</div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            تقرير "Commitment of Traders" يصدر أسبوعياً من CFTC الأمريكية، ويكشف مراكز
            المتداولين الكبار في العقود الآجلة. يساعد على فهم توجه "المال الذكي" (المنتجون
            والبنوك التجارية).
          </p>
        </div>

        {/* Smart Money Explanation */}
        <div className="bg-[#00E676]/5 border border-[#00E676]/20 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-[#00E676] rounded-full" />
            <div className="text-sm font-bold text-white">من هم "المال الذكي"؟</div>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            التجار التجاريون (Commercials): منتجو الذهب، البنوك، والتجار الذين يستخدمون العقود
            للتحوط. عادة ما يكونون على الجانب الصحيح من السوق.
          </p>
        </div>

        {/* Report Date */}
        <div className="text-center text-xs text-zinc-600 font-mono">
          آخر تحديث: {cotData.reportDate}
        </div>
      </div>
    </div>
  );
}

import { motion, AnimatePresence } from 'motion/react';
import {
  Star,
  Calculator,
  Target,
  TrendingUp,
  BarChart3,
  Plus,
  X,
  ChevronRight,
  AlertTriangle,
  Check,
  Edit2,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useDataIntegration } from '../../contexts/DataIntegrationContext';

type ToolCategory = 'stopLoss' | 'riskReward' | 'positionSize' | 'profitTarget' | 'portfolioBalance' | 'watchlist' | 'fibonacci' | 'pivot' | 'support' | 'volume';

interface WatchlistItem {
  id: string;
  level: number;
  type: 'support' | 'resistance' | 'target';
  note: string;
  distance: number;
  enabled: boolean;
}

interface FibLevel {
  ratio: number;
  label: string;
  price: number;
  distance: number;
}

interface PivotPoint {
  level: string;
  price: number;
  type: 'pivot' | 'resistance' | 'support';
}

interface SupportResistance {
  level: number;
  type: 'support' | 'resistance';
  strength: 'strong' | 'moderate' | 'weak';
  touches: number;
  lastTouch: string;
}

interface VolumeNode {
  price: number;
  volume: number;
  percentage: number;
  type: 'high' | 'low' | 'poc';
}

export function TradingTools() {
  const [activeCategory, setActiveCategory] = useState<ToolCategory>('stopLoss');
  const { goldPrice } = useDataIntegration();
  const currentPrice = goldPrice?.price || 2048.75;
  const [showAddWatchlist, setShowAddWatchlist] = useState(false);

  // Professional Tools State
  const [stopLoss, setStopLoss] = useState<number>(2650.00);
  const [entryPrice, setEntryPrice] = useState<number>(2687.45);
  const [riskAmount, setRiskAmount] = useState<number>(500);
  const [rewardAmount, setRewardAmount] = useState<number>(1000);
  const [accountSize, setAccountSize] = useState<number>(50000);
  const [riskPercent, setRiskPercent] = useState<number>(2);
  const [leverage, setLeverage] = useState<number>(1);
  const [profitTarget, setProfitTarget] = useState<number>(2750.00);
  const [portfolioAllocation, setPortfolioAllocation] = useState<number>(20);

  // Watchlist
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([
    {
      id: '1',
      level: 2100,
      type: 'resistance',
      note: 'مقاومة رئيسية',
      distance: 51.25,
      enabled: true,
    },
    {
      id: '2',
      level: 2075,
      type: 'resistance',
      note: 'مقاومة ثانوية',
      distance: 26.25,
      enabled: true,
    },
    {
      id: '3',
      level: 2025,
      type: 'support',
      note: 'دعم قوي',
      distance: -23.75,
      enabled: true,
    },
    {
      id: '4',
      level: 2150,
      type: 'target',
      note: 'هدف صعودي',
      distance: 101.25,
      enabled: false,
    },
  ]);

  // Fibonacci
  const [fibHigh, setFibHigh] = useState(2100);
  const [fibLow, setFibLow] = useState(2000);
  const [fibDirection, setFibDirection] = useState<'retracement' | 'extension'>('retracement');

  const calculateFibonacci = (): FibLevel[] => {
    const diff = fibHigh - fibLow;
    const ratios =
      fibDirection === 'retracement'
        ? [
            { ratio: 0, label: '0%' },
            { ratio: 0.236, label: '23.6%' },
            { ratio: 0.382, label: '38.2%' },
            { ratio: 0.5, label: '50%' },
            { ratio: 0.618, label: '61.8%' },
            { ratio: 0.786, label: '78.6%' },
            { ratio: 1, label: '100%' },
          ]
        : [
            { ratio: 0, label: '0%' },
            { ratio: 0.618, label: '61.8%' },
            { ratio: 1, label: '100%' },
            { ratio: 1.272, label: '127.2%' },
            { ratio: 1.618, label: '161.8%' },
            { ratio: 2.618, label: '261.8%' },
          ];

    return ratios.map((r) => {
      const price = fibDirection === 'retracement' 
        ? fibHigh - diff * r.ratio 
        : fibLow + diff * r.ratio;
      return {
        ratio: r.ratio,
        label: r.label,
        price,
        distance: price - currentPrice,
      };
    });
  };

  // Pivot Points
  const [pivotTimeframe, setPivotTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [pivotHigh] = useState(2065);
  const [pivotLow] = useState(2030);
  const [pivotClose] = useState(2048);

  const calculatePivotPoints = (): PivotPoint[] => {
    const P = (pivotHigh + pivotLow + pivotClose) / 3;
    const R1 = 2 * P - pivotLow;
    const R2 = P + (pivotHigh - pivotLow);
    const R3 = pivotHigh + 2 * (P - pivotLow);
    const S1 = 2 * P - pivotHigh;
    const S2 = P - (pivotHigh - pivotLow);
    const S3 = pivotLow - 2 * (pivotHigh - P);

    return [
      { level: 'R3', price: R3, type: 'resistance' },
      { level: 'R2', price: R2, type: 'resistance' },
      { level: 'R1', price: R1, type: 'resistance' },
      { level: 'PP', price: P, type: 'pivot' },
      { level: 'S1', price: S1, type: 'support' },
      { level: 'S2', price: S2, type: 'support' },
      { level: 'S3', price: S3, type: 'support' },
    ];
  };

  // Support & Resistance
  const [supportResistance] = useState<SupportResistance[]>([
    {
      level: 2100,
      type: 'resistance',
      strength: 'strong',
      touches: 5,
      lastTouch: 'منذ 2 ساعة',
    },
    {
      level: 2075,
      type: 'resistance',
      strength: 'moderate',
      touches: 3,
      lastTouch: 'منذ 4 ساعات',
    },
    {
      level: 2050,
      type: 'support',
      strength: 'weak',
      touches: 2,
      lastTouch: 'منذ 6 ساعات',
    },
    {
      level: 2025,
      type: 'support',
      strength: 'strong',
      touches: 7,
      lastTouch: 'منذ ساعة',
    },
    {
      level: 2000,
      type: 'support',
      strength: 'strong',
      touches: 9,
      lastTouch: 'منذ 12 ساعة',
    },
  ]);

  // Volume Profile
  const [volumeProfile] = useState<VolumeNode[]>([
    { price: 2065, volume: 45000, percentage: 85, type: 'high' },
    { price: 2060, volume: 38000, percentage: 72, type: 'high' },
    { price: 2055, volume: 52000, percentage: 98, type: 'poc' },
    { price: 2050, volume: 41000, percentage: 78, type: 'high' },
    { price: 2045, volume: 35000, percentage: 66, type: 'high' },
    { price: 2040, volume: 28000, percentage: 53, type: 'low' },
    { price: 2035, volume: 32000, percentage: 61, type: 'low' },
    { price: 2030, volume: 26000, percentage: 49, type: 'low' },
  ]);

  const toggleWatchlist = (id: string) => {
    setWatchlist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item))
    );
  };

  const deleteWatchlist = (id: string) => {
    setWatchlist((prev) => prev.filter((item) => item.id !== id));
    toast.success('تم حذف المستوى');
  };

  const addWatchlistItem = (level: number, type: WatchlistItem['type']) => {
    const newItem: WatchlistItem = {
      id: Date.now().toString(),
      level,
      type,
      note: type === 'support' ? 'دعم' : type === 'resistance' ? 'مقاومة' : 'هدف',
      distance: level - currentPrice,
      enabled: true,
    };
    setWatchlist((prev) => [newItem, ...prev]);
    setShowAddWatchlist(false);
    toast.success(`تم إضافة ${type === 'support' ? 'دعم' : type === 'resistance' ? 'مقاومة' : 'هدف'} عند $${level}`);
  };

  const getStrengthColor = (strength: SupportResistance['strength']) => {
    switch (strength) {
      case 'strong':
        return '#00E676';
      case 'moderate':
        return '#F5C518';
      case 'weak':
        return '#FF1744';
    }
  };

  const getStrengthLabel = (strength: SupportResistance['strength']) => {
    switch (strength) {
      case 'strong':
        return 'قوي';
      case 'moderate':
        return 'متوسط';
      case 'weak':
        return 'ضعيف';
    }
  };

  // Calculate professional tools values
  const priceDiff = Math.abs(entryPrice - stopLoss);
  const positionSize = priceDiff > 0 ? (riskAmount / priceDiff) : 0;
  const marginRequired = positionSize > 0 ? (positionSize * entryPrice) / leverage : 0;
  const potentialLoss = priceDiff * positionSize * leverage;
  const riskRewardRatio = rewardAmount > 0 ? rewardAmount / riskAmount : 0;
  const profitTargetDistance = profitTarget - entryPrice;
  const portfolioValue = accountSize * (portfolioAllocation / 100);

  const categories = [
    {
      id: 'stopLoss' as const,
      label: 'إيقاف الخسارة',
      icon: AlertTriangle,
      color: '#FF1744',
      count: 1,
      isProfessional: true,
    },
    {
      id: 'riskReward' as const,
      label: 'المخاطرة/العائد',
      icon: TrendingUp,
      color: '#00E676',
      count: 1,
      isProfessional: true,
    },
    {
      id: 'positionSize' as const,
      label: 'حجم المركز',
      icon: Calculator,
      color: '#7C4DFF',
      count: 1,
      isProfessional: true,
    },
    {
      id: 'profitTarget' as const,
      label: 'هدف الربح',
      icon: Target,
      color: '#F5C518',
      count: 1,
      isProfessional: true,
    },
    {
      id: 'portfolioBalance' as const,
      label: 'موازن المحفظة',
      icon: BarChart3,
      color: '#7C4DFF',
      count: 1,
      isProfessional: true,
    },
    {
      id: 'watchlist' as const,
      label: 'المراقبة',
      icon: Star,
      color: '#52525B',
      count: watchlist.filter((w) => w.enabled).length,
      isProfessional: false,
    },
    {
      id: 'fibonacci' as const,
      label: 'فيبوناتشي',
      icon: Calculator,
      color: '#52525B',
      count: calculateFibonacci().length,
      isProfessional: false,
    },
    {
      id: 'pivot' as const,
      label: 'المحاور',
      icon: Target,
      color: '#52525B',
      count: calculatePivotPoints().length,
      isProfessional: false,
    },
    {
      id: 'support' as const,
      label: 'الدعم/المقاومة',
      icon: TrendingUp,
      color: '#52525B',
      count: supportResistance.length,
      isProfessional: false,
    },
    {
      id: 'volume' as const,
      label: 'الحجم',
      icon: BarChart3,
      color: '#52525B',
      count: volumeProfile.length,
      isProfessional: false,
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-[#F5C518]" />
            <h2 className="text-lg font-bold">أدوات التداول</h2>
          </div>
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="px-3 py-1 bg-[#F5C518]/10 border border-[#F5C518]/30 rounded-full"
          >
            <span className="text-xs font-mono font-bold text-[#F5C518]">
              ${currentPrice.toFixed(2)}
            </span>
          </motion.div>
        </div>
        <p className="text-xs text-zinc-500 font-mono">أدوات تحليل احترافية</p>
      </div>

      {/* Categories */}
      <div className="grid grid-cols-5 gap-2 mb-5">
        <div className="col-span-5 text-xs text-zinc-500 font-mono mb-2 px-1">أدوات احترافية</div>
        {categories.map((cat, idx) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;

          return (
            <motion.button
              key={cat.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => setActiveCategory(cat.id)}
              className={`relative py-3 rounded-lg transition-all ${
                isActive ? 'bg-zinc-800/50' : 'bg-zinc-900/30 hover:bg-zinc-900/50'
              }`}
            >
              <div className="flex flex-col items-center gap-1">
                <Icon className="w-4 h-4" style={{ color: isActive ? cat.color : '#71717a' }} />
                <span
                  className="text-[10px] font-bold text-center"
                  style={{ color: isActive ? cat.color : '#71717a' }}
                >
                  {cat.label}
                </span>
              </div>

              {isActive && (
                <motion.div
                  layoutId="activeCategory"
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCategory}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {/* STOP LOSS CALCULATOR */}
          {activeCategory === 'stopLoss' && (
            <div className="space-y-4">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4 space-y-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-2 font-mono">سعر الدخول ($)</label>
                  <input
                    type="number"
                    value={entryPrice}
                    onChange={(e) => setEntryPrice(parseFloat(e.target.value) || 0)}
                    step="0.01"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 font-mono text-white focus:outline-none focus:border-[#FF1744]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-2 font-mono">إيقاف الخسارة ($)</label>
                  <input
                    type="number"
                    value={stopLoss}
                    onChange={(e) => setStopLoss(parseFloat(e.target.value) || 0)}
                    step="0.01"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 font-mono text-white focus:outline-none focus:border-[#FF1744]"
                  />
                </div>
                <div className="pt-3 border-t border-zinc-800">
                  <div className="text-xs text-zinc-500 mb-1">فرق السعر</div>
                  <div className="font-mono text-xl font-bold text-[#FF1744]">${priceDiff.toFixed(2)}</div>
                  <div className="text-xs text-zinc-600 mt-1">{((priceDiff / entryPrice) * 100).toFixed(2)}% من السعر</div>
                </div>
              </div>
            </div>
          )}

          {/* RISK/REWARD ANALYZER */}
          {activeCategory === 'riskReward' && (
            <div className="space-y-4">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4 space-y-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-2 font-mono">مقدار المخاطرة ($)</label>
                  <input
                    type="number"
                    value={riskAmount}
                    onChange={(e) => setRiskAmount(parseFloat(e.target.value) || 0)}
                    step="0.01"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 font-mono text-white focus:outline-none focus:border-[#FF1744]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-2 font-mono">مقدار العائد ($)</label>
                  <input
                    type="number"
                    value={rewardAmount}
                    onChange={(e) => setRewardAmount(parseFloat(e.target.value) || 0)}
                    step="0.01"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 font-mono text-white focus:outline-none focus:border-[#00E676]"
                  />
                </div>
                <div className="pt-3 border-t border-zinc-800">
                  <div className="text-xs text-zinc-500 mb-1">نسبة المخاطرة/العائد</div>
                  <div className={`font-mono text-2xl font-bold ${riskRewardRatio >= 2 ? 'text-[#00E676]' : riskRewardRatio >= 1 ? 'text-[#F5C518]' : 'text-[#FF1744]'}`}>
                    1:{riskRewardRatio.toFixed(2)}
                  </div>
                  <div className={`text-xs mt-1 ${riskRewardRatio >= 2 ? 'text-[#00E676]' : 'text-zinc-600'}`}>
                    {riskRewardRatio >= 2 ? 'جيد جداً' : riskRewardRatio >= 1 ? 'مقبول' : 'ضعيف'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* POSITION SIZE CALCULATOR */}
          {activeCategory === 'positionSize' && (
            <div className="space-y-4">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4 space-y-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-2 font-mono">حجم الحساب ($)</label>
                  <input
                    type="number"
                    value={accountSize}
                    onChange={(e) => setAccountSize(parseFloat(e.target.value) || 0)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 font-mono text-white focus:outline-none focus:border-[#7C4DFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-2 font-mono">نسبة المخاطرة (%)</label>
                  <input
                    type="number"
                    value={riskPercent}
                    onChange={(e) => setRiskPercent(parseFloat(e.target.value) || 0)}
                    step="0.1"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 font-mono text-white focus:outline-none focus:border-[#7C4DFF]"
                  />
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 5, 10, 20].map((lev) => (
                    <button
                      key={lev}
                      onClick={() => setLeverage(lev)}
                      className={`py-2 rounded-md font-mono font-bold text-sm transition-all ${
                        leverage === lev
                          ? 'bg-[#7C4DFF] text-white'
                          : 'bg-zinc-800/50 border border-zinc-700 text-zinc-500'
                      }`}
                    >
                      {lev}x
                    </button>
                  ))}
                </div>
                <div className="pt-3 border-t border-zinc-800 space-y-2">
                  <div>
                    <div className="text-xs text-zinc-500 mb-1">حجم المركز</div>
                    <div className="font-mono text-lg font-bold text-[#7C4DFF]">{positionSize.toFixed(2)} oz</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 mb-1">الهامش المطلوب</div>
                    <div className="font-mono text-lg font-bold text-white">${marginRequired.toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 mb-1">الخسارة المحتملة</div>
                    <div className="font-mono text-lg font-bold text-[#FF1744]">-${potentialLoss.toFixed(2)}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PROFIT TARGET PLANNER */}
          {activeCategory === 'profitTarget' && (
            <div className="space-y-4">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4 space-y-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-2 font-mono">سعر الدخول ($)</label>
                  <input
                    type="number"
                    value={entryPrice}
                    onChange={(e) => setEntryPrice(parseFloat(e.target.value) || 0)}
                    step="0.01"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 font-mono text-white focus:outline-none focus:border-[#F5C518]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-2 font-mono">هدف الربح ($)</label>
                  <input
                    type="number"
                    value={profitTarget}
                    onChange={(e) => setProfitTarget(parseFloat(e.target.value) || 0)}
                    step="0.01"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 font-mono text-white focus:outline-none focus:border-[#00E676]"
                  />
                </div>
                <div className="pt-3 border-t border-zinc-800">
                  <div className="text-xs text-zinc-500 mb-1">المسافة للهدف</div>
                  <div className="font-mono text-xl font-bold text-[#00E676]">+${profitTargetDistance.toFixed(2)}</div>
                  <div className="text-xs text-zinc-600 mt-1">{((profitTargetDistance / entryPrice) * 100).toFixed(2)}% من السعر</div>
                </div>
              </div>
            </div>
          )}

          {/* PORTFOLIO BALANCER */}
          {activeCategory === 'portfolioBalance' && (
            <div className="space-y-4">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4 space-y-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-2 font-mono">إجمالي المحفظة ($)</label>
                  <input
                    type="number"
                    value={accountSize}
                    onChange={(e) => setAccountSize(parseFloat(e.target.value) || 0)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 font-mono text-white focus:outline-none focus:border-[#7C4DFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-2 font-mono">تخصيص الذهب (%)</label>
                  <input
                    type="number"
                    value={portfolioAllocation}
                    onChange={(e) => setPortfolioAllocation(parseFloat(e.target.value) || 0)}
                    min="0"
                    max="100"
                    step="1"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 font-mono text-white focus:outline-none focus:border-[#7C4DFF]"
                  />
                </div>
                <div className="pt-3 border-t border-zinc-800">
                  <div className="text-xs text-zinc-500 mb-1">قيمة الذهب</div>
                  <div className="font-mono text-xl font-bold text-[#F5C518]">${portfolioValue.toFixed(2)}</div>
                  <div className="text-xs text-zinc-600 mt-1">من أصل ${accountSize.toLocaleString()}</div>
                </div>
              </div>
            </div>
          )}

          {/* WATCHLIST */}
          {activeCategory === 'watchlist' && (
            <div className="space-y-3">
              {/* Add Button */}
              <button
                onClick={() => setShowAddWatchlist(true)}
                className="w-full py-3 bg-[#F5C518]/10 border border-[#F5C518]/30 rounded-lg flex items-center justify-center gap-2 hover:bg-[#F5C518]/20 transition-all"
              >
                <Plus className="w-4 h-4 text-[#F5C518]" />
                <span className="text-sm font-bold text-[#F5C518]">إضافة مستوى</span>
              </button>

              {/* Watchlist Items */}
              <div className="space-y-2">
                {watchlist.map((item, idx) => {
                  const isSupport = item.type === 'support';
                  const isResistance = item.type === 'resistance';
                  const isTarget = item.type === 'target';
                  const color = isSupport ? '#00E676' : isResistance ? '#FF1744' : '#7C4DFF';
                  const Icon = isSupport ? TrendingUp : isResistance ? TrendingUp : Target;

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`bg-zinc-900/50 backdrop-blur-sm border rounded-lg p-4 ${
                        item.enabled ? 'border-zinc-700' : 'border-zinc-800/50 opacity-50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${color}15` }}
                          >
                            <Icon className="w-5 h-5" style={{ color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-bold text-sm">{item.note}</h4>
                              <span
                                className="text-xs px-2 py-0.5 rounded font-mono font-bold"
                                style={{
                                  backgroundColor: `${color}20`,
                                  color,
                                }}
                              >
                                {item.type === 'support'
                                  ? 'دعم'
                                  : item.type === 'resistance'
                                  ? 'مقاومة'
                                  : 'هدف'}
                              </span>
                            </div>
                            <div className="flex items-baseline gap-2 mb-2">
                              <span className="text-xl font-mono font-bold text-white">
                                ${item.level.toFixed(2)}
                              </span>
                              <span
                                className={`text-xs font-mono ${
                                  item.distance > 0 ? 'text-[#00E676]' : 'text-[#FF1744]'
                                }`}
                              >
                                {item.distance > 0 ? '+' : ''}
                                {item.distance.toFixed(2)} ({((item.distance / currentPrice) * 100).toFixed(2)}%)
                              </span>
                            </div>
                            {/* Progress Bar */}
                            <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                              <motion.div
                                className="h-full"
                                style={{ backgroundColor: color }}
                                initial={{ width: 0 }}
                                animate={{
                                  width: `${Math.min(100, Math.abs((item.distance / item.level) * 100) * 10)}%`,
                                }}
                                transition={{ duration: 1, ease: 'easeOut' }}
                              />
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 ml-2">
                          <button
                            onClick={() => toggleWatchlist(item.id)}
                            className={`w-10 h-5 rounded-full transition-all ${
                              item.enabled ? 'bg-[#00E676]' : 'bg-zinc-700'
                            }`}
                          >
                            <motion.div
                              animate={{ x: item.enabled ? 20 : 2 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                              className="w-4 h-4 bg-white rounded-full"
                            />
                          </button>
                          <button
                            onClick={() => deleteWatchlist(item.id)}
                            className="w-6 h-6 bg-[#FF1744]/10 hover:bg-[#FF1744]/20 rounded flex items-center justify-center transition-all"
                          >
                            <Trash2 className="w-3 h-3 text-[#FF1744]" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* FIBONACCI */}
          {activeCategory === 'fibonacci' && (
            <div className="space-y-4">
              {/* Controls */}
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4 space-y-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => setFibDirection('retracement')}
                    className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${
                      fibDirection === 'retracement'
                        ? 'bg-[#7C4DFF] text-white'
                        : 'bg-zinc-800/50 text-zinc-400'
                    }`}
                  >
                    ارتداد
                  </button>
                  <button
                    onClick={() => setFibDirection('extension')}
                    className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${
                      fibDirection === 'extension'
                        ? 'bg-[#7C4DFF] text-white'
                        : 'bg-zinc-800/50 text-zinc-400'
                    }`}
                  >
                    امتداد
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-zinc-500 mb-1 block">أعلى سعر</label>
                    <input
                      type="number"
                      value={fibHigh}
                      onChange={(e) => setFibHigh(Number(e.target.value))}
                      className="w-full bg-zinc-800/50 border border-zinc-700 rounded-lg px-3 py-2 font-mono text-sm text-white focus:outline-none focus:border-[#7C4DFF]"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-zinc-500 mb-1 block">أدنى سعر</label>
                    <input
                      type="number"
                      value={fibLow}
                      onChange={(e) => setFibLow(Number(e.target.value))}
                      className="w-full bg-zinc-800/50 border border-zinc-700 rounded-lg px-3 py-2 font-mono text-sm text-white focus:outline-none focus:border-[#7C4DFF]"
                    />
                  </div>
                </div>
              </div>

              {/* Fib Levels */}
              <div className="space-y-1">
                {calculateFibonacci().map((level, idx) => {
                  const isNearPrice = Math.abs(level.distance) < 10;
                  const isAbove = level.distance > 0;

                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`bg-zinc-900/30 border rounded-lg p-3 ${
                        isNearPrice ? 'border-[#7C4DFF]' : 'border-zinc-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-8 bg-[#7C4DFF]/10 rounded flex items-center justify-center">
                            <span className="text-xs font-mono font-bold text-[#7C4DFF]">
                              {level.label}
                            </span>
                          </div>
                          <div>
                            <div className="font-mono font-bold text-white">
                              ${level.price.toFixed(2)}
                            </div>
                            <div
                              className={`text-xs font-mono ${
                                isAbove ? 'text-[#00E676]' : 'text-[#FF1744]'
                              }`}
                            >
                              {isAbove ? '+' : ''}
                              {level.distance.toFixed(2)}
                            </div>
                          </div>
                        </div>
                        {isNearPrice && (
                          <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            <AlertTriangle className="w-4 h-4 text-[#F5C518]" />
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* PIVOT POINTS */}
          {activeCategory === 'pivot' && (
            <div className="space-y-4">
              {/* Timeframe Selector */}
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-3">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'daily', label: 'يومي' },
                    { id: 'weekly', label: 'أسبوعي' },
                    { id: 'monthly', label: 'شهري' },
                  ].map((tf) => (
                    <button
                      key={tf.id}
                      onClick={() => setPivotTimeframe(tf.id as typeof pivotTimeframe)}
                      className={`py-2 rounded-lg font-bold text-sm transition-all ${
                        pivotTimeframe === tf.id
                          ? 'bg-[#00E676] text-black'
                          : 'bg-zinc-800/50 text-zinc-400'
                      }`}
                    >
                      {tf.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Pivot Levels */}
              <div className="space-y-1">
                {calculatePivotPoints().map((pivot, idx) => {
                  const isResistance = pivot.type === 'resistance';
                  const isSupport = pivot.type === 'support';
                  const isPivot = pivot.type === 'pivot';
                  const color = isResistance
                    ? '#FF1744'
                    : isSupport
                    ? '#00E676'
                    : '#F5C518';
                  const distance = pivot.price - currentPrice;

                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`border rounded-lg p-3 ${
                        isPivot
                          ? 'bg-[#F5C518]/10 border-[#F5C518]'
                          : 'bg-zinc-900/30 border-zinc-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-12 h-8 rounded flex items-center justify-center font-mono font-bold text-sm"
                            style={{
                              backgroundColor: `${color}15`,
                              color,
                            }}
                          >
                            {pivot.level}
                          </div>
                          <div>
                            <div className="font-mono font-bold text-white">
                              ${pivot.price.toFixed(2)}
                            </div>
                            <div
                              className={`text-xs font-mono ${
                                distance > 0 ? 'text-[#00E676]' : 'text-[#FF1744]'
                              }`}
                            >
                              {distance > 0 ? '+' : ''}
                              {distance.toFixed(2)}
                            </div>
                          </div>
                        </div>
                        <div
                          className="text-xs px-2 py-1 rounded font-bold"
                          style={{
                            backgroundColor: `${color}20`,
                            color,
                          }}
                        >
                          {isResistance ? 'مقاومة' : isSupport ? 'دعم' : 'محور'}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Info */}
              <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-lg p-3">
                <div className="text-xs text-zinc-500 mb-2">البيانات المستخدمة</div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-zinc-600">أعلى:</span>
                    <span className="font-mono text-white ml-1">${pivotHigh}</span>
                  </div>
                  <div>
                    <span className="text-zinc-600">أدنى:</span>
                    <span className="font-mono text-white ml-1">${pivotLow}</span>
                  </div>
                  <div>
                    <span className="text-zinc-600">إغلاق:</span>
                    <span className="font-mono text-white ml-1">${pivotClose}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUPPORT & RESISTANCE */}
          {activeCategory === 'support' && (
            <div className="space-y-2">
              {supportResistance.map((level, idx) => {
                const isSupport = level.type === 'support';
                const color = isSupport ? '#00E676' : '#FF1744';
                const strengthColor = getStrengthColor(level.strength);
                const distance = level.level - currentPrice;

                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-700 rounded-lg p-4"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${color}15` }}
                        >
                          <TrendingUp className="w-5 h-5" style={{ color }} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-sm">
                              {isSupport ? 'دعم' : 'مقاومة'}
                            </span>
                            <span
                              className="text-xs px-2 py-0.5 rounded font-mono font-bold"
                              style={{
                                backgroundColor: `${strengthColor}20`,
                                color: strengthColor,
                              }}
                            >
                              {getStrengthLabel(level.strength)}
                            </span>
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-xl font-mono font-bold text-white">
                              ${level.level.toFixed(2)}
                            </span>
                            <span
                              className={`text-xs font-mono ${
                                distance > 0 ? 'text-[#00E676]' : 'text-[#FF1744]'
                              }`}
                            >
                              {distance > 0 ? '+' : ''}
                              {distance.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="flex items-center gap-4 text-xs">
                      <div className="flex items-center gap-1">
                        <Target className="w-3 h-3 text-zinc-600" />
                        <span className="text-zinc-500">{level.touches} لمسة</span>
                      </div>
                      <div className="text-zinc-600">•</div>
                      <div className="text-zinc-500">{level.lastTouch}</div>
                    </div>

                    {/* Strength Bar */}
                    <div className="mt-3 h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full"
                        style={{ backgroundColor: strengthColor }}
                        initial={{ width: 0 }}
                        animate={{
                          width:
                            level.strength === 'strong'
                              ? '100%'
                              : level.strength === 'moderate'
                              ? '60%'
                              : '30%',
                        }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* VOLUME PROFILE */}
          {activeCategory === 'volume' && (
            <div className="space-y-3">
              {/* Legend */}
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-[#F5C518] rounded" />
                    <span className="text-zinc-400">POC (أعلى حجم)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-[#00E676] rounded" />
                    <span className="text-zinc-400">حجم مرتفع</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-zinc-700 rounded" />
                    <span className="text-zinc-400">حجم منخفض</span>
                  </div>
                </div>
              </div>

              {/* Volume Nodes */}
              <div className="space-y-1">
                {volumeProfile.map((node, idx) => {
                  const isPOC = node.type === 'poc';
                  const isHigh = node.type === 'high';
                  const color = isPOC ? '#F5C518' : isHigh ? '#00E676' : '#71717a';
                  const distance = node.price - currentPrice;

                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`border rounded-lg p-3 ${
                        isPOC
                          ? 'bg-[#F5C518]/10 border-[#F5C518]'
                          : 'bg-zinc-900/30 border-zinc-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <div className="flex items-baseline gap-2">
                            <span className="font-mono font-bold text-white">
                              ${node.price.toFixed(2)}
                            </span>
                            <span className="text-xs font-mono text-zinc-600">
                              {distance > 0 ? '+' : ''}
                              {distance.toFixed(2)}
                            </span>
                          </div>
                          {isPOC && (
                            <span className="text-xs text-[#F5C518] font-bold">
                              نقطة التحكم (POC)
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="font-mono font-bold text-sm text-white">
                            {node.volume.toLocaleString()}
                          </div>
                          <div className="text-xs text-zinc-500">عقد</div>
                        </div>
                      </div>

                      {/* Volume Bar */}
                      <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${node.percentage}%` }}
                          transition={{ duration: 1, ease: 'easeOut' }}
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Info */}
              <div className="bg-[#F5C518]/10 border border-[#F5C518]/30 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-[#F5C518] flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-sm text-[#F5C518] mb-1">Volume Profile</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      يوضح توزيع الحجم عند مستويات السعر المختلفة. نقطة التحكم (POC) تمثل
                      المستوى الذي تم تداول أكبر حجم عنده، وغالباً ما تعمل كمنطقة دعم أو
                      مقاومة قوية.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Add Watchlist Modal */}
      <AnimatePresence>
        {showAddWatchlist && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
              onClick={() => setShowAddWatchlist(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md bg-zinc-900 border border-zinc-800 rounded-lg p-5 z-50"
            >
              <h3 className="text-lg font-bold mb-4">إضافة مستوى للمراقبة</h3>
              <div className="space-y-2">
                <button
                  onClick={() => addWatchlistItem(2075, 'resistance')}
                  className="w-full py-3 bg-[#FF1744]/10 border border-[#FF1744]/30 rounded-lg flex items-center justify-between px-4 hover:bg-[#FF1744]/20 transition-all"
                >
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-[#FF1744]" />
                    <span className="font-bold text-sm">مقاومة $2,075</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-500" />
                </button>
                <button
                  onClick={() => addWatchlistItem(2025, 'support')}
                  className="w-full py-3 bg-[#00E676]/10 border border-[#00E676]/30 rounded-lg flex items-center justify-between px-4 hover:bg-[#00E676]/20 transition-all"
                >
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-[#00E676]" />
                    <span className="font-bold text-sm">دعم $2,025</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-500" />
                </button>
                <button
                  onClick={() => addWatchlistItem(2150, 'target')}
                  className="w-full py-3 bg-[#7C4DFF]/10 border border-[#7C4DFF]/30 rounded-lg flex items-center justify-between px-4 hover:bg-[#7C4DFF]/20 transition-all"
                >
                  <div className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-[#7C4DFF]" />
                    <span className="font-bold text-sm">هدف $2,150</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-500" />
                </button>
              </div>
              <button
                onClick={() => setShowAddWatchlist(false)}
                className="w-full mt-3 py-2 text-sm text-zinc-500 hover:text-white transition-all"
              >
                إلغاء
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

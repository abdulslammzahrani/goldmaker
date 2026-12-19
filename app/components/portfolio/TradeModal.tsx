import { motion, AnimatePresence } from 'motion/react';
import { X, TrendingUp, TrendingDown, AlertCircle, DollarSign } from 'lucide-react';
import { useState } from 'react';

interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTrade: (trade: TradeData) => void;
  currentPrice: number;
  balance: number;
}

export interface TradeData {
  type: 'BUY' | 'SELL';
  symbol: string;
  size: number;
  entryPrice: number;
  stopLoss?: number;
  takeProfit?: number;
  leverage: number;
}

export function TradeModal({ isOpen, onClose, onTrade, currentPrice, balance }: TradeModalProps) {
  const [type, setType] = useState<'BUY' | 'SELL'>('BUY');
  const [size, setSize] = useState<number>(1);
  const [leverage, setLeverage] = useState<number>(1);
  const [stopLoss, setStopLoss] = useState<string>('');
  const [takeProfit, setTakeProfit] = useState<string>('');
  const [useStopLoss, setUseStopLoss] = useState(false);
  const [useTakeProfit, setUseTakeProfit] = useState(false);

  const cost = size * currentPrice * leverage;
  const maxSize = Math.floor((balance * 0.95) / currentPrice / leverage * 10) / 10;

  const calculateRisk = () => {
    if (!useStopLoss || !stopLoss) return 0;
    const slPrice = parseFloat(stopLoss);
    const diff = Math.abs(currentPrice - slPrice);
    return (diff / currentPrice) * 100 * leverage;
  };

  const calculateReward = () => {
    if (!useTakeProfit || !takeProfit) return 0;
    const tpPrice = parseFloat(takeProfit);
    const diff = Math.abs(tpPrice - currentPrice);
    return (diff / currentPrice) * 100 * leverage;
  };

  const riskPercent = calculateRisk();
  const rewardPercent = calculateReward();
  const riskRewardRatio = riskPercent > 0 ? (rewardPercent / riskPercent).toFixed(2) : '0';

  const handleSubmit = () => {
    if (size <= 0 || size > maxSize) {
      alert('حجم غير صالح');
      return;
    }

    if (cost > balance) {
      alert('رصيد غير كافٍ');
      return;
    }

    const trade: TradeData = {
      type,
      symbol: 'XAU/USD',
      size,
      entryPrice: currentPrice,
      leverage,
      stopLoss: useStopLoss && stopLoss ? parseFloat(stopLoss) : undefined,
      takeProfit: useTakeProfit && takeProfit ? parseFloat(takeProfit) : undefined,
    };

    onTrade(trade);
    onClose();
    
    // Reset form
    setSize(1);
    setLeverage(1);
    setStopLoss('');
    setTakeProfit('');
    setUseStopLoss(false);
    setUseTakeProfit(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 50 }}
            className="fixed inset-4 top-20 bottom-20 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md z-50"
          >
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg h-full overflow-y-auto">
              {/* Header */}
              <div className="sticky top-0 bg-zinc-900 border-b border-zinc-800 p-4 flex items-center justify-between z-10">
                <h2 className="text-xl font-bold">فتح مركز جديد</h2>
                <button onClick={onClose} className="text-zinc-500 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-4 space-y-4">
                {/* Buy/Sell Toggle */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setType('BUY')}
                    className={`py-3 rounded-lg font-bold transition-all ${
                      type === 'BUY'
                        ? 'bg-[#00E676]/20 border-2 border-[#00E676] text-[#00E676]'
                        : 'bg-zinc-800/50 border border-zinc-700 text-zinc-500'
                    }`}
                  >
                    <TrendingUp className="w-5 h-5 mx-auto mb-1" />
                    شراء
                  </button>
                  <button
                    onClick={() => setType('SELL')}
                    className={`py-3 rounded-lg font-bold transition-all ${
                      type === 'SELL'
                        ? 'bg-[#FF1744]/20 border-2 border-[#FF1744] text-[#FF1744]'
                        : 'bg-zinc-800/50 border border-zinc-700 text-zinc-500'
                    }`}
                  >
                    <TrendingDown className="w-5 h-5 mx-auto mb-1" />
                    بيع
                  </button>
                </div>

                {/* Current Price */}
                <div className="bg-zinc-950/50 border border-zinc-800 rounded-lg p-4">
                  <div className="text-xs text-zinc-500 font-mono mb-1">السعر الحالي</div>
                  <div className="font-mono text-2xl font-bold text-[#F5C518]">
                    ${currentPrice.toFixed(2)}
                  </div>
                </div>

                {/* Size Input */}
                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    الحجم (أونصة)
                  </label>
                  <input
                    type="number"
                    value={size}
                    onChange={(e) => setSize(parseFloat(e.target.value) || 0)}
                    step="0.1"
                    min="0.1"
                    max={maxSize}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 font-mono text-white focus:outline-none focus:border-[#F5C518]"
                  />
                  <div className="text-xs text-zinc-600 mt-1 font-mono">
                    الحد الأقصى: {maxSize.toFixed(1)} أونصة
                  </div>
                </div>

                {/* Leverage Selector */}
                <div>
                  <label className="block text-sm text-zinc-400 mb-2">
                    الرافعة المالية: {leverage}x
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {[1, 2, 5, 10, 20].map((lev) => (
                      <button
                        key={lev}
                        onClick={() => setLeverage(lev)}
                        className={`py-2 rounded-md font-mono font-bold transition-all ${
                          leverage === lev
                            ? 'bg-[#7C4DFF] text-white'
                            : 'bg-zinc-800/50 border border-zinc-700 text-zinc-500'
                        }`}
                      >
                        {lev}x
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stop Loss */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-zinc-400">إيقاف الخسارة</label>
                    <button
                      onClick={() => setUseStopLoss(!useStopLoss)}
                      className={`text-xs font-mono px-2 py-1 rounded ${
                        useStopLoss ? 'bg-[#FF1744]/20 text-[#FF1744]' : 'bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      {useStopLoss ? 'مفعل' : 'معطل'}
                    </button>
                  </div>
                  <input
                    type="number"
                    value={stopLoss}
                    onChange={(e) => setStopLoss(e.target.value)}
                    disabled={!useStopLoss}
                    placeholder={`مثال: ${(currentPrice * (type === 'BUY' ? 0.98 : 1.02)).toFixed(2)}`}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 font-mono text-white focus:outline-none focus:border-[#FF1744] disabled:opacity-30"
                  />
                </div>

                {/* Take Profit */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-zinc-400">جني الأرباح</label>
                    <button
                      onClick={() => setUseTakeProfit(!useTakeProfit)}
                      className={`text-xs font-mono px-2 py-1 rounded ${
                        useTakeProfit ? 'bg-[#00E676]/20 text-[#00E676]' : 'bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      {useTakeProfit ? 'مفعل' : 'معطل'}
                    </button>
                  </div>
                  <input
                    type="number"
                    value={takeProfit}
                    onChange={(e) => setTakeProfit(e.target.value)}
                    disabled={!useTakeProfit}
                    placeholder={`مثال: ${(currentPrice * (type === 'BUY' ? 1.03 : 0.97)).toFixed(2)}`}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 font-mono text-white focus:outline-none focus:border-[#00E676] disabled:opacity-30"
                  />
                </div>

                {/* Risk/Reward Display */}
                {(useStopLoss || useTakeProfit) && (
                  <div className="bg-zinc-950/50 border border-zinc-800 rounded-lg p-4">
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div>
                        <div className="text-xs text-zinc-500 mb-1">المخاطرة</div>
                        <div className="font-mono font-bold text-[#FF1744]">
                          {riskPercent.toFixed(2)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-zinc-500 mb-1">العائد</div>
                        <div className="font-mono font-bold text-[#00E676]">
                          {rewardPercent.toFixed(2)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-zinc-500 mb-1">نسبة R:R</div>
                        <div className="font-mono font-bold text-[#F5C518]">
                          1:{riskRewardRatio}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Trade Summary */}
                <div className="bg-zinc-950/50 border border-zinc-800 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">التكلفة</span>
                    <span className="font-mono text-white">${cost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">الرصيد المتبقي</span>
                    <span className="font-mono text-white">${(balance - cost).toFixed(2)}</span>
                  </div>
                </div>

                {/* Warning */}
                {leverage > 5 && (
                  <div className="flex gap-2 bg-[#FF1744]/10 border border-[#FF1744]/30 rounded-lg p-3">
                    <AlertCircle className="w-5 h-5 text-[#FF1744] flex-shrink-0" />
                    <p className="text-xs text-[#FF1744]">
                      رافعة مالية عالية = مخاطر عالية. قد تخسر أكثر من رأس المال.
                    </p>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  onClick={handleSubmit}
                  disabled={size <= 0 || size > maxSize || cost > balance}
                  className={`w-full py-4 rounded-lg font-bold transition-all ${
                    type === 'BUY'
                      ? 'bg-[#00E676] text-black hover:bg-[#00E676]/90'
                      : 'bg-[#FF1744] text-white hover:bg-[#FF1744]/90'
                  } disabled:opacity-30 disabled:cursor-not-allowed`}
                >
                  تأكيد {type === 'BUY' ? 'الشراء' : 'البيع'}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

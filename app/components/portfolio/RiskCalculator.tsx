import { motion } from 'motion/react';
import { Calculator, AlertTriangle, TrendingUp, Shield } from 'lucide-react';
import { useState } from 'react';

export function RiskCalculator() {
  const [accountSize, setAccountSize] = useState<number>(50000);
  const [riskPercent, setRiskPercent] = useState<number>(2);
  const [entryPrice, setEntryPrice] = useState<number>(2687.45);
  const [stopLoss, setStopLoss] = useState<number>(2650.00);
  const [leverage, setLeverage] = useState<number>(1);

  const riskAmount = (accountSize * riskPercent) / 100;
  const priceDiff = Math.abs(entryPrice - stopLoss);
  const positionSize = riskAmount / priceDiff;
  const marginRequired = (positionSize * entryPrice) / leverage;
  const potentialLoss = priceDiff * positionSize * leverage;

  const getRiskLevel = () => {
    if (riskPercent <= 1) return { text: 'محافظ', color: '#00E676' };
    if (riskPercent <= 2) return { text: 'معتدل', color: '#F5C518' };
    if (riskPercent <= 5) return { text: 'عالي', color: '#FF9800' };
    return { text: 'خطير', color: '#FF1744' };
  };

  const riskLevel = getRiskLevel();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-zinc-800 bg-gradient-to-r from-zinc-900 to-zinc-950">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-[#7C4DFF]" />
          <h3 className="font-bold text-white">حاسبة المخاطر</h3>
        </div>
        <p className="text-xs text-zinc-500 font-mono mt-1">
          احسب حجم الصفقة المثالي
        </p>
      </div>

      <div className="p-4 space-y-4">
        {/* Account Size */}
        <div>
          <label className="block text-xs text-zinc-400 mb-2 font-mono">
            حجم الحساب ($)
          </label>
          <input
            type="number"
            value={accountSize}
            onChange={(e) => setAccountSize(parseFloat(e.target.value) || 0)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 font-mono text-white focus:outline-none focus:border-[#7C4DFF]"
          />
        </div>

        {/* Risk Percent */}
        <div>
          <label className="block text-xs text-zinc-400 mb-2 font-mono">
            نسبة المخاطرة (%)
          </label>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0.5"
              max="10"
              step="0.5"
              value={riskPercent}
              onChange={(e) => setRiskPercent(parseFloat(e.target.value))}
              className="flex-1"
              style={{
                accentColor: riskLevel.color,
              }}
            />
            <div 
              className="font-mono font-bold text-lg w-16 text-right"
              style={{ color: riskLevel.color }}
            >
              {riskPercent}%
            </div>
          </div>
          <div className="flex items-center justify-between mt-2">
            <div 
              className="text-xs font-mono px-2 py-1 rounded"
              style={{ 
                backgroundColor: `${riskLevel.color}20`,
                color: riskLevel.color 
              }}
            >
              {riskLevel.text}
            </div>
            <div className="text-xs text-zinc-600 font-mono">
              موصى به: 1-2%
            </div>
          </div>
        </div>

        {/* Entry Price */}
        <div>
          <label className="block text-xs text-zinc-400 mb-2 font-mono">
            سعر الدخول ($)
          </label>
          <input
            type="number"
            value={entryPrice}
            onChange={(e) => setEntryPrice(parseFloat(e.target.value) || 0)}
            step="0.01"
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 font-mono text-white focus:outline-none focus:border-[#7C4DFF]"
          />
        </div>

        {/* Stop Loss */}
        <div>
          <label className="block text-xs text-zinc-400 mb-2 font-mono">
            إيقاف الخسارة ($)
          </label>
          <input
            type="number"
            value={stopLoss}
            onChange={(e) => setStopLoss(parseFloat(e.target.value) || 0)}
            step="0.01"
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 font-mono text-white focus:outline-none focus:border-[#FF1744]"
          />
        </div>

        {/* Leverage */}
        <div>
          <label className="block text-xs text-zinc-400 mb-2 font-mono">
            الرافعة المالية
          </label>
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
        </div>

        {/* Results */}
        <div className="bg-zinc-950/50 border border-zinc-800 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-[#00E676]" />
            <span className="text-sm font-bold text-white">النتائج</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-xs text-zinc-500 mb-1">المبلغ المخاطر</div>
              <div className="font-mono font-bold text-[#FF1744]">
                ${riskAmount.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-500 mb-1">حجم الصفقة</div>
              <div className="font-mono font-bold text-[#F5C518]">
                {positionSize.toFixed(2)} oz
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-500 mb-1">الهامش المطلوب</div>
              <div className="font-mono font-bold text-white">
                ${marginRequired.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-500 mb-1">فرق السعر</div>
              <div className="font-mono font-bold text-white">
                ${priceDiff.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-800/50">
            <div className="text-xs text-zinc-500 mb-1">الخسارة المحتملة</div>
            <div className="font-mono font-bold text-xl text-[#FF1744]">
              -${potentialLoss.toFixed(2)}
            </div>
            <div className="text-xs text-zinc-600 font-mono mt-1">
              {((potentialLoss / accountSize) * 100).toFixed(2)}% من الحساب
            </div>
          </div>
        </div>

        {/* Warning */}
        {leverage > 5 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex gap-2 bg-[#FF1744]/10 border border-[#FF1744]/30 rounded-lg p-3"
          >
            <AlertTriangle className="w-5 h-5 text-[#FF1744] flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-[#FF1744] mb-1">
                تحذير: رافعة مالية عالية
              </div>
              <p className="text-xs text-[#FF1744]/80">
                الرافعة المالية العالية تضخم الأرباح والخسائر. احذر!
              </p>
            </div>
          </motion.div>
        )}

        {/* Best Practices */}
        <div className="flex gap-2 bg-[#00E676]/10 border border-[#00E676]/30 rounded-lg p-3">
          <Shield className="w-5 h-5 text-[#00E676] flex-shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-bold text-[#00E676] mb-1">
              نصائح إدارة المخاطر
            </div>
            <ul className="text-xs text-[#00E676]/80 space-y-1">
              <li>• لا تخاطر بأكثر من 1-2% لكل صفقة</li>
              <li>• استخدم إيقاف الخسارة دائماً</li>
              <li>• تجنب الرافعة المالية العالية</li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

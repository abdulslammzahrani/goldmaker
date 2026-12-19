import { motion } from 'motion/react';
import { History, TrendingUp, TrendingDown, Clock, DollarSign } from 'lucide-react';

export interface HistoricalTrade {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  entryPrice: number;
  exitPrice: number;
  size: number;
  pnl: number;
  pnlPercent: number;
  entryTime: string;
  exitTime: string;
  duration: string;
}

interface TradeHistoryProps {
  trades: HistoricalTrade[];
}

export function TradeHistory({ trades }: TradeHistoryProps) {
  const totalPnL = trades.reduce((sum, trade) => sum + trade.pnl, 0);
  const winningTrades = trades.filter(t => t.pnl > 0).length;
  const losingTrades = trades.filter(t => t.pnl < 0).length;
  const winRate = trades.length > 0 ? (winningTrades / trades.length * 100).toFixed(1) : '0';
  const avgWin = winningTrades > 0 
    ? trades.filter(t => t.pnl > 0).reduce((sum, t) => sum + t.pnl, 0) / winningTrades 
    : 0;
  const avgLoss = losingTrades > 0 
    ? Math.abs(trades.filter(t => t.pnl < 0).reduce((sum, t) => sum + t.pnl, 0) / losingTrades)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-zinc-800 bg-gradient-to-r from-zinc-900 to-zinc-950">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-[#F5C518]" />
            <h3 className="font-bold text-white">سجل الصفقات</h3>
          </div>
          <div className="text-xs text-zinc-500 font-mono">
            {trades.length} صفقة
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="p-4 border-b border-zinc-800 bg-zinc-950/30">
        <div className="grid grid-cols-4 gap-3">
          <div>
            <div className="text-xs text-zinc-500 mb-1">الربح/الخسارة</div>
            <div 
              className={`font-mono font-bold text-sm ${
                totalPnL >= 0 ? 'text-[#00E676]' : 'text-[#FF1744]'
              }`}
            >
              {totalPnL >= 0 ? '+' : ''}${totalPnL.toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-xs text-zinc-500 mb-1">معدل النجاح</div>
            <div className="font-mono font-bold text-sm text-[#F5C518]">
              {winRate}%
            </div>
          </div>
          <div>
            <div className="text-xs text-zinc-500 mb-1">متوسط الربح</div>
            <div className="font-mono font-bold text-sm text-[#00E676]">
              ${avgWin.toFixed(0)}
            </div>
          </div>
          <div>
            <div className="text-xs text-zinc-500 mb-1">متوسط الخسارة</div>
            <div className="font-mono font-bold text-sm text-[#FF1744]">
              ${avgLoss.toFixed(0)}
            </div>
          </div>
        </div>
      </div>

      {/* Trades List */}
      <div className="max-h-[400px] overflow-y-auto">
        {trades.length === 0 ? (
          <div className="p-8 text-center">
            <History className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
            <p className="text-sm text-zinc-600">لا توجد صفقات سابقة</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800">
            {trades.map((trade, idx) => (
              <motion.div
                key={trade.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="p-4 hover:bg-zinc-900/50 transition-colors"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-white text-sm">
                        {trade.symbol}
                      </h4>
                      <span 
                        className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                          trade.type === 'BUY'
                            ? 'bg-[#00E676]/15 text-[#00E676]'
                            : 'bg-[#FF1744]/15 text-[#FF1744]'
                        }`}
                      >
                        {trade.type === 'BUY' ? (
                          <TrendingUp className="w-3 h-3 inline mr-1" />
                        ) : (
                          <TrendingDown className="w-3 h-3 inline mr-1" />
                        )}
                        {trade.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-600 font-mono">
                      <Clock className="w-3 h-3" />
                      {trade.duration}
                    </div>
                  </div>
                  <div className="text-right">
                    <div 
                      className={`font-mono text-lg font-bold ${
                        trade.pnl >= 0 ? 'text-[#00E676]' : 'text-[#FF1744]'
                      }`}
                    >
                      {trade.pnl >= 0 ? '+' : ''}${trade.pnl.toFixed(2)}
                    </div>
                    <div 
                      className={`text-xs font-mono ${
                        trade.pnl >= 0 ? 'text-[#00E676]' : 'text-[#FF1744]'
                      }`}
                    >
                      {trade.pnlPercent >= 0 ? '+' : ''}{trade.pnlPercent.toFixed(2)}%
                    </div>
                  </div>
                </div>

                {/* Price Details */}
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <div className="text-zinc-600 mb-1">الدخول</div>
                    <div className="font-mono text-white">${trade.entryPrice.toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-zinc-600 mb-1">الخروج</div>
                    <div className="font-mono text-[#F5C518]">${trade.exitPrice.toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-zinc-600 mb-1">الحجم</div>
                    <div className="font-mono text-white">{trade.size} oz</div>
                  </div>
                </div>

                {/* Timestamps */}
                <div className="mt-3 pt-3 border-t border-zinc-800/50 flex justify-between text-xs text-zinc-600 font-mono">
                  <span>دخول: {trade.entryTime}</span>
                  <span>خروج: {trade.exitTime}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

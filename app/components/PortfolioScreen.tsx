import { motion } from 'motion/react';
import { TrendingUp, Activity, DollarSign, Clock, Calculator, History, Plus, Target } from 'lucide-react';
import { CountUpNumber } from './CountUpNumber';
import { TradeModal, TradeData } from './portfolio/TradeModal';
import { RiskCalculator } from './portfolio/RiskCalculator';
import { TradeHistory, HistoricalTrade } from './portfolio/TradeHistory';
import { TradingTools } from './trading/TradingTools';
import { useState, useEffect } from 'react';

interface Position {
  id: string;
  symbol: string;
  type: 'LONG' | 'SHORT';
  entry: number;
  current: number;
  size: number;
  pnl: number;
  pnlPercent: number;
  time: string;
  leverage: number;
  stopLoss?: number;
  takeProfit?: number;
}

export function PortfolioScreen() {
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [showRiskCalculator, setShowRiskCalculator] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showTradingTools, setShowTradingTools] = useState(false);
  const [positions, setPositions] = useState<Position[]>([
    {
      id: '1',
      symbol: 'XAU/USD',
      type: 'LONG',
      entry: 2645.30,
      current: 2687.45,
      size: 5.0,
      pnl: 210.75,
      pnlPercent: 1.59,
      time: '2d 14h',
      leverage: 1,
      stopLoss: 2620.00,
      takeProfit: 2720.00
    }
  ]);
  
  const [balance] = useState(50000);
  const [currentPrice, setCurrentPrice] = useState(2687.45);
  
  const [tradeHistory, setTradeHistory] = useState<HistoricalTrade[]>([
    {
      id: 'h1',
      symbol: 'XAU/USD',
      type: 'BUY',
      entryPrice: 2620.50,
      exitPrice: 2645.30,
      size: 3.0,
      pnl: 74.40,
      pnlPercent: 0.95,
      entryTime: '2024-01-05 10:30',
      exitTime: '2024-01-05 16:45',
      duration: '6h 15m'
    },
    {
      id: 'h2',
      symbol: 'XAU/USD',
      type: 'SELL',
      entryPrice: 2660.00,
      exitPrice: 2642.80,
      size: 2.5,
      pnl: 43.00,
      pnlPercent: 0.65,
      entryTime: '2024-01-04 14:20',
      exitTime: '2024-01-04 18:30',
      duration: '4h 10m'
    },
    {
      id: 'h3',
      symbol: 'XAU/USD',
      type: 'BUY',
      entryPrice: 2635.00,
      exitPrice: 2628.50,
      size: 4.0,
      pnl: -26.00,
      pnlPercent: -0.25,
      entryTime: '2024-01-03 09:15',
      exitTime: '2024-01-03 11:20',
      duration: '2h 5m'
    }
  ]);

  // Simulate price changes
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPrice(prev => {
        const change = (Math.random() - 0.5) * 2;
        return prev + change;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Update positions based on current price
  useEffect(() => {
    setPositions(prevPositions => 
      prevPositions.map(pos => {
        const priceDiff = currentPrice - pos.entry;
        const pnl = priceDiff * pos.size * (pos.type === 'LONG' ? 1 : -1) * pos.leverage;
        const pnlPercent = (priceDiff / pos.entry) * 100 * pos.leverage;
        
        return {
          ...pos,
          current: currentPrice,
          pnl,
          pnlPercent
        };
      })
    );
  }, [currentPrice]);

  const totalPnL = positions.reduce((sum, pos) => sum + pos.pnl, 0);
  const totalValue = balance + totalPnL;
  const usedMargin = positions.reduce((sum, pos) => sum + (pos.size * pos.entry / pos.leverage), 0);
  const availableBalance = balance - usedMargin;

  const handleTrade = (trade: TradeData) => {
    const newPosition: Position = {
      id: Date.now().toString(),
      symbol: trade.symbol,
      type: trade.type === 'BUY' ? 'LONG' : 'SHORT',
      entry: trade.entryPrice,
      current: currentPrice,
      size: trade.size,
      pnl: 0,
      pnlPercent: 0,
      time: 'الآن',
      leverage: trade.leverage,
      stopLoss: trade.stopLoss,
      takeProfit: trade.takeProfit
    };
    
    setPositions([...positions, newPosition]);
  };

  const handleClosePosition = (positionId: string) => {
    const position = positions.find(p => p.id === positionId);
    if (!position) return;

    // Add to history
    const historyTrade: HistoricalTrade = {
      id: Date.now().toString(),
      symbol: position.symbol,
      type: position.type === 'LONG' ? 'BUY' : 'SELL',
      entryPrice: position.entry,
      exitPrice: position.current,
      size: position.size,
      pnl: position.pnl,
      pnlPercent: position.pnlPercent,
      entryTime: new Date(Date.now() - 24 * 60 * 60 * 1000).toLocaleString('ar-EG'),
      exitTime: new Date().toLocaleString('ar-EG'),
      duration: position.time
    };

    setTradeHistory([historyTrade, ...tradeHistory]);
    setPositions(positions.filter(p => p.id !== positionId));
  };

  const winRate = tradeHistory.length > 0 
    ? ((tradeHistory.filter(t => t.pnl > 0).length / tradeHistory.length) * 100).toFixed(0)
    : '0';

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-4 py-5 border-b border-zinc-800 bg-gradient-to-b from-zinc-950 to-transparent">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl font-bold tracking-tight mb-2">
            المحفظة
          </h1>
          <p className="text-sm text-zinc-500 font-mono">
            حساب التداول التجريبي
          </p>
        </motion.div>
      </div>

      {/* Portfolio Value */}
      <div className="px-4 py-5">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-zinc-900/80 to-zinc-900/40 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
        >
          <div className="flex items-center gap-2 mb-3">
            <DollarSign className="w-4 h-4 text-zinc-500" />
            <span className="text-xs text-zinc-500 font-mono tracking-wider">
              القيمة الإجمالية
            </span>
          </div>
          
          <div className="mb-4">
            <div className="font-mono text-4xl font-bold text-[#F5C518] mb-1">
              $<CountUpNumber end={totalValue} decimals={2} />
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#00E676]" />
              <span className="text-lg font-mono font-bold text-[#00E676]">
                +$<CountUpNumber end={totalPnL} decimals={2} />
              </span>
              <span className="text-sm text-zinc-500 font-mono">
                ({((totalPnL / 50000) * 100).toFixed(2)}%)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-zinc-800/50">
            <div>
              <div className="text-xs text-zinc-600 font-mono mb-1">رأس المال</div>
              <div className="font-mono font-bold text-white">$50,000</div>
            </div>
            <div>
              <div className="text-xs text-zinc-600 font-mono mb-1">المراكز</div>
              <div className="font-mono font-bold text-white">{positions.length}</div>
            </div>
            <div>
              <div className="text-xs text-zinc-600 font-mono mb-1">معدل النجاح</div>
              <div className="font-mono font-bold text-[#00E676]">{winRate}%</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Positions */}
      <div className="px-4">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-zinc-500" />
          <h2 className="text-sm font-mono text-zinc-500 tracking-wider">
            المراكز النشطة
          </h2>
        </div>

        <div className="space-y-3">
          {positions.map((pos, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-white text-lg">
                      {pos.symbol}
                    </h3>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#00E676]/15 text-[#00E676]">
                      {pos.type}
                    </span>
                  </div>
                  <div className="text-xs text-zinc-600 font-mono flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    {pos.time}
                  </div>
                </div>
                <div className="text-right">
                  <div 
                    className={`font-mono text-xl font-bold ${
                      pos.pnl >= 0 ? 'text-[#00E676]' : 'text-[#FF1744]'
                    }`}
                  >
                    {pos.pnl >= 0 ? '+' : ''}${pos.pnl.toFixed(2)}
                  </div>
                  <div 
                    className={`text-sm font-mono ${
                      pos.pnl >= 0 ? 'text-[#00E676]' : 'text-[#FF1744]'
                    }`}
                  >
                    {pos.pnlPercent >= 0 ? '+' : ''}{pos.pnlPercent}%
                  </div>
                </div>
              </div>

              {/* Position Details */}
              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-zinc-800/50">
                <div>
                  <div className="text-xs text-zinc-600 font-mono mb-1">الدخول</div>
                  <div className="font-mono text-sm text-white">${pos.entry}</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-600 font-mono mb-1">الحالي</div>
                  <div className="font-mono text-sm text-[#F5C518]">${pos.current}</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-600 font-mono mb-1">الحجم</div>
                  <div className="font-mono text-sm text-white">{pos.size}</div>
                </div>
              </div>

              {/* Close Button */}
              <button className="w-full mt-4 py-2 bg-zinc-950/50 border border-zinc-800 rounded-md font-mono text-xs text-zinc-500 hover:border-[#FF1744] hover:text-[#FF1744] transition-all" onClick={() => handleClosePosition(pos.id)}>
                إغلاق المركز
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Quick Trade */}
      <div className="px-4 mt-5">
        <button 
          className="w-full py-4 bg-[#00E676]/10 border border-[#00E676]/30 rounded-lg font-bold text-[#00E676] hover:bg-[#00E676]/20 transition-all" 
          onClick={() => setIsTradeModalOpen(true)}
        >
          <Plus className="w-5 h-5 inline mr-2" />
          فتح مركز جديد
        </button>
      </div>

      {/* Toggle Buttons */}
      <div className="px-4 mt-3 grid grid-cols-3 gap-3">
        <button
          onClick={() => setShowRiskCalculator(!showRiskCalculator)}
          className={`py-3 rounded-lg font-bold text-sm transition-all ${
            showRiskCalculator
              ? 'bg-[#7C4DFF]/20 border border-[#7C4DFF] text-[#7C4DFF]'
              : 'bg-zinc-900/50 border border-zinc-800 text-zinc-500'
          }`}
        >
          <Calculator className="w-4 h-4 inline mr-1" />
          <span className="text-xs">حاسبة</span>
        </button>
        <button
          onClick={() => setShowHistory(!showHistory)}
          className={`py-3 rounded-lg font-bold text-sm transition-all ${
            showHistory
              ? 'bg-[#F5C518]/20 border border-[#F5C518] text-[#F5C518]'
              : 'bg-zinc-900/50 border border-zinc-800 text-zinc-500'
          }`}
        >
          <History className="w-4 h-4 inline mr-1" />
          <span className="text-xs">السجل</span>
        </button>
        <button
          onClick={() => setShowTradingTools(!showTradingTools)}
          className={`py-3 rounded-lg font-bold text-sm transition-all ${
            showTradingTools
              ? 'bg-[#00E676]/20 border border-[#00E676] text-[#00E676]'
              : 'bg-zinc-900/50 border border-zinc-800 text-zinc-500'
          }`}
        >
          <Target className="w-4 h-4 inline mr-1" />
          <span className="text-xs">الأدوات</span>
        </button>
      </div>

      {/* Risk Calculator */}
      {showRiskCalculator && (
        <div className="px-4 mt-5">
          <RiskCalculator />
        </div>
      )}

      {/* Trade History */}
      {showHistory && (
        <div className="px-4 mt-5">
          <TradeHistory trades={tradeHistory} />
        </div>
      )}

      {/* Trading Tools */}
      {showTradingTools && (
        <div className="px-4 mt-5">
          <TradingTools />
        </div>
      )}

      {/* Trade Modal */}
      <TradeModal
        isOpen={isTradeModalOpen}
        onClose={() => setIsTradeModalOpen(false)}
        onTrade={handleTrade}
        currentPrice={currentPrice}
        balance={availableBalance}
      />
    </div>
  );
}
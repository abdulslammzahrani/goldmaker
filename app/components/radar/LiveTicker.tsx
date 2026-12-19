import { SHOW_DEMO_WIDGETS } from '../../config/launch';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { useDataIntegration } from '../../contexts/DataIntegrationContext';
import { useMemo } from 'react';

interface TickerItem {
  symbol: string;
  price: string;
  change: number;
}

export function LiveTicker() {
  const { goldPrice, isGoldPriceLoading } = useDataIntegration();

  // Build ticker data with real gold price
  const tickerData = useMemo<TickerItem[]>(() => {
    const data: TickerItem[] = [];

    // Real XAU/USD data from API
    if (goldPrice) {
      const formattedPrice = goldPrice.price.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      const change = goldPrice.changePercent24h ?? 0;
      data.push({
        symbol: 'XAU/USD',
        price: formattedPrice,
        change: change,
      });
    } else if (!isGoldPriceLoading) {
      // Fallback if no data available
      data.push({
        symbol: 'XAU/USD',
        price: '---',
        change: 0,
      });
    }

    // Other market data (static for now - can be replaced with real APIs later)
    const otherMarkets: TickerItem[] = [
      { symbol: 'DXY', price: '109.234', change: -0.43 },
      { symbol: 'OIL', price: '73.82', change: 2.15 },
      { symbol: 'US10Y', price: '4.621%', change: -0.08 },
      { symbol: 'BTC', price: '97,234', change: 3.42 },
      { symbol: 'SPX', price: '5,842', change: 0.67 },
    ];

    // Only show other markets if we have gold price data (static values: demo only)
    if (goldPrice && SHOW_DEMO_WIDGETS) {
      data.push(...otherMarkets);
    }

    return data;
  }, [goldPrice, isGoldPriceLoading]);

  // Don't render if no data
  if (tickerData.length === 0) {
    return (
      <div className="relative w-full overflow-hidden border-y border-zinc-800 bg-zinc-950/80 backdrop-blur-sm py-3">
        <div className="flex items-center justify-center">
          <span className="font-mono text-zinc-500 text-sm">جاري تحميل البيانات...</span>
        </div>
      </div>
    );
  }

  // Duplicate data for seamless loop
  const duplicatedData = [...tickerData, ...tickerData, ...tickerData];

  return (
    <div className="relative w-full overflow-hidden border-y border-zinc-800 bg-zinc-950/80 backdrop-blur-sm py-3">
      {/* Scanline Effect */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-zinc-900/20 to-transparent pointer-events-none" 
           style={{ backgroundSize: '100% 2px' }} />
      
      <motion.div
        className="flex gap-8"
        animate={{
          x: [0, -33.33 * (tickerData.length * 100)],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "linear"
        }}
      >
        {duplicatedData.map((item, idx) => (
          <div 
            key={idx}
            className="flex items-center gap-3 px-4 whitespace-nowrap"
          >
            <span className="font-mono text-white tracking-wider text-base">
              {item.symbol}
            </span>
            <span className="font-mono font-semibold text-white text-lg">
              {item.price}
            </span>
            <div className={`flex items-center gap-1 ${item.change >= 0 ? 'text-[#00E676]' : 'text-[#FF1744]'}`}>
              {item.change >= 0 ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span className="font-mono text-sm">
                {item.change >= 0 ? '+' : ''}{item.change.toFixed(2)}%
              </span>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
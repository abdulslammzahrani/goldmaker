import { motion } from 'motion/react';
import { Flame, TrendingUp, TrendingDown } from 'lucide-react';
import { useState, useEffect } from 'react';

interface MarketAsset {
  symbol: string;
  nameAr: string;
  category: string;
  change24h: number;
  volume: number;
  volatility: number;
  color: string;
}

export function MarketHeatmap() {
  const [assets, setAssets] = useState<MarketAsset[]>([
    {
      symbol: 'XAU/USD',
      nameAr: 'الذهب',
      category: 'معادن',
      change24h: 2.34,
      volume: 234567,
      volatility: 1.2,
      color: '#F5C518',
    },
    {
      symbol: 'XAG/USD',
      nameAr: 'الفضة',
      category: 'معادن',
      change24h: 3.67,
      volume: 89234,
      volatility: 2.4,
      color: '#B8B8B8',
    },
    {
      symbol: 'DXY',
      nameAr: 'مؤشر الدولار',
      category: 'عملات',
      change24h: -0.89,
      volume: 456789,
      volatility: 0.8,
      color: '#00E676',
    },
    {
      symbol: 'EUR/USD',
      nameAr: 'اليورو/دولار',
      category: 'عملات',
      change24h: 0.45,
      volume: 892345,
      volatility: 0.6,
      color: '#2196F3',
    },
    {
      symbol: 'GBP/USD',
      nameAr: 'الجنيه/دولار',
      category: 'عملات',
      change24h: -1.23,
      volume: 567234,
      volatility: 1.1,
      color: '#E91E63',
    },
    {
      symbol: 'US10Y',
      nameAr: 'السندات 10 سنوات',
      category: 'سندات',
      change24h: 1.87,
      volume: 123456,
      volatility: 0.5,
      color: '#9C27B0',
    },
    {
      symbol: 'SPX',
      nameAr: 'S&P 500',
      category: 'أسهم',
      change24h: 1.45,
      volume: 678901,
      volatility: 1.5,
      color: '#7C4DFF',
    },
    {
      symbol: 'NASDAQ',
      nameAr: 'ناسداك',
      category: 'أسهم',
      change24h: 2.12,
      volume: 789012,
      volatility: 1.8,
      color: '#00BCD4',
    },
    {
      symbol: 'BTC',
      nameAr: 'بتكوين',
      category: 'عملات رقمية',
      change24h: 4.56,
      volume: 345678,
      volatility: 3.5,
      color: '#FF9800',
    },
    {
      symbol: 'ETH',
      nameAr: 'إيثيريوم',
      category: 'عملات رقمية',
      change24h: -2.34,
      volume: 234567,
      volatility: 4.2,
      color: '#673AB7',
    },
    {
      symbol: 'WTI',
      nameAr: 'النفط الخام',
      category: 'طاقة',
      change24h: -1.67,
      volume: 456123,
      volatility: 2.1,
      color: '#FF1744',
    },
    {
      symbol: 'NATGAS',
      nameAr: 'الغاز الطبيعي',
      category: 'طاقة',
      change24h: 3.21,
      volume: 123789,
      volatility: 2.8,
      color: '#FF5722',
    },
  ]);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setAssets(prev =>
        prev.map(asset => ({
          ...asset,
          change24h: asset.change24h + (Math.random() - 0.5) * 0.5,
          volume: Math.floor(asset.volume * (1 + (Math.random() - 0.5) * 0.1)),
        }))
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const categories = Array.from(new Set(assets.map(a => a.category)));

  const filteredAssets = selectedCategory
    ? assets.filter(a => a.category === selectedCategory)
    : assets;

  const getHeatColor = (change: number) => {
    if (change > 2) return '#00E676';
    if (change > 0) return '#8BC34A';
    if (change > -2) return '#FF9800';
    return '#FF1744';
  };

  const getHeatIntensity = (change: number) => {
    const absChange = Math.abs(change);
    return Math.min(absChange / 5, 1);
  };

  // Calculate grid size
  const gridSize = Math.ceil(Math.sqrt(filteredAssets.length));

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-[#FF1744]" />
          <span className="text-sm font-mono text-zinc-500 tracking-wider">
            خريطة حرارية للسوق
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Category Filter */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3 mb-4">
        <div className="flex gap-2 overflow-x-auto">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all ${
              selectedCategory === null
                ? 'bg-[#7C4DFF] text-white'
                : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800'
            }`}
          >
            الكل
          </button>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all ${
                selectedCategory === category
                  ? 'bg-[#7C4DFF] text-white'
                  : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-4">
        <div
          className="grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          }}
        >
          {filteredAssets.map((asset, idx) => {
            const heatColor = getHeatColor(asset.change24h);
            const intensity = getHeatIntensity(asset.change24h);
            const isPositive = asset.change24h > 0;

            return (
              <motion.div
                key={asset.symbol}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="aspect-square rounded-lg overflow-hidden relative"
                style={{
                  backgroundColor: `${heatColor}${Math.floor(intensity * 100 + 50)
                    .toString(16)
                    .padStart(2, '0')}`,
                  border: `2px solid ${heatColor}`,
                }}
              >
                {/* Content */}
                <div className="absolute inset-0 p-2 flex flex-col justify-between">
                  <div>
                    <div className="font-mono text-xs font-bold text-white">
                      {asset.symbol}
                    </div>
                    <div className="text-xs text-white/80">{asset.nameAr}</div>
                  </div>

                  <div>
                    <div className="flex items-center gap-1 mb-1">
                      {isPositive ? (
                        <TrendingUp className="w-3 h-3 text-white" />
                      ) : (
                        <TrendingDown className="w-3 h-3 text-white" />
                      )}
                      <span className="font-mono text-sm font-bold text-white">
                        {isPositive ? '+' : ''}
                        {asset.change24h.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Scanline Effect */}
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.1) 2px, rgba(255,255,255,0.1) 4px)',
                  }}
                />

                {/* Pulse Effect for High Volatility */}
                {asset.volatility > 2.5 && (
                  <motion.div
                    className="absolute inset-0 border-2 border-white rounded-lg"
                    animate={{
                      opacity: [0, 0.5, 0],
                      scale: [1, 1.05, 1],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                    }}
                  />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 pt-4 border-t border-zinc-800">
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-[#00E676]" />
              <span className="text-xs text-zinc-500">ارتفاع قوي (+2%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-[#8BC34A]" />
              <span className="text-xs text-zinc-500">ارتفاع (0-2%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-[#FF9800]" />
              <span className="text-xs text-zinc-500">انخفاض (0-2%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-[#FF1744]" />
              <span className="text-xs text-zinc-500">انخفاض قوي (-2%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Top Movers */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
        <div className="text-sm font-bold mb-3">الأكثر حركة</div>

        <div className="space-y-2">
          {assets
            .sort((a, b) => Math.abs(b.change24h) - Math.abs(a.change24h))
            .slice(0, 5)
            .map((asset, idx) => {
              const isPositive = asset.change24h > 0;
              const color = getHeatColor(asset.change24h);

              return (
                <motion.div
                  key={asset.symbol}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-zinc-800/30 rounded-lg p-3 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${color}30`, border: `1px solid ${color}` }}
                    >
                      {isPositive ? (
                        <TrendingUp className="w-4 h-4" style={{ color }} />
                      ) : (
                        <TrendingDown className="w-4 h-4" style={{ color }} />
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-sm">{asset.nameAr}</div>
                      <div className="text-xs text-zinc-600 font-mono">{asset.symbol}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono text-sm font-bold" style={{ color }}>
                      {isPositive ? '+' : ''}
                      {asset.change24h.toFixed(2)}%
                    </div>
                    <div className="text-xs text-zinc-600">{asset.category}</div>
                  </div>
                </motion.div>
              );
            })}
        </div>
      </div>
    </div>
  );
}

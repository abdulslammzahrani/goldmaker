import { motion } from 'motion/react';
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

interface CongressTrade {
  name: string;
  avatar: string;
  action: 'BOUGHT' | 'SOLD' | 'شراء' | 'بيع';
  sector: string;
  amount: string;
  date: string;
  insight: string;
  probability: number;
}

export function CongressCard({ trade }: { trade: CongressTrade }) {
  const isSell = trade.action === 'SOLD' || trade.action === 'بيع';
  const actionColor = isSell ? '#FF1744' : '#00E676';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 cursor-pointer transition-all hover:border-zinc-700"
    >
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <div className="w-14 h-14 rounded-full bg-zinc-800 overflow-hidden border-2"
               style={{ borderColor: actionColor }}>
            <img 
              src={trade.avatar} 
              alt={trade.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div 
            className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center border-2 border-zinc-900"
            style={{ backgroundColor: actionColor }}
          >
            {isSell ? (
              <TrendingDown className="w-3 h-3 text-zinc-900" />
            ) : (
              <TrendingUp className="w-3 h-3 text-zinc-900" />
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h4 className="font-bold text-white tracking-tight">
                {trade.name}
              </h4>
              <div className="flex items-center gap-2 mt-1">
                <span 
                  className="text-xs font-mono font-bold px-2 py-0.5 rounded"
                  style={{ 
                    backgroundColor: `${actionColor}15`,
                    color: actionColor 
                  }}
                >
                  {trade.action}
                </span>
                <span className="text-xs text-zinc-500 font-mono">
                  {trade.sector}
                </span>
              </div>
            </div>
            <span className="text-xs font-mono text-zinc-600">
              {trade.date}
            </span>
          </div>

          {/* Amount */}
          <div className="mb-3">
            <span className="text-lg font-mono font-bold" style={{ color: '#F5C518' }}>
              {trade.amount}
            </span>
          </div>

          {/* Insight */}
          <div className="bg-zinc-950/50 rounded-md p-3 border border-zinc-800/50">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-[#7C4DFF] flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs text-zinc-400 leading-relaxed mb-2">
                  {trade.insight}
                </p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[#7C4DFF] rounded-full"
                      style={{ width: `${trade.probability}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono font-bold text-[#7C4DFF]">
                    {trade.probability}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
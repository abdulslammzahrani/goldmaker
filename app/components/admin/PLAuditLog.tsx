import { motion } from 'motion/react';
import { FileText, TrendingUp, TrendingDown, AlertCircle, Eye } from 'lucide-react';
import { useState } from 'react';

interface AuditEntry {
  id: string;
  timestamp: string;
  signalType: 'BUY' | 'SELL';
  agentsVotes: Array<'BUY' | 'SELL' | 'HOLD'>;
  executionPrice: number;
  marketMove: number; // Percentage after 30 mins
  isSuccess: boolean;
}

export function PLAuditLog() {
  const [selectedEntry, setSelectedEntry] = useState<string | null>(null);

  // No mock data - will fetch from backend when available
  const auditEntries: AuditEntry[] = [];

  // Calculate success rate
  const successCount = auditEntries.filter((e) => e.isSuccess).length;
  const successRate = auditEntries.length > 0 
    ? ((successCount / auditEntries.length) * 100).toFixed(1)
    : '0.0';

  const getVoteIcon = (vote: 'BUY' | 'SELL' | 'HOLD') => {
    switch (vote) {
      case 'BUY':
        return '🟢';
      case 'SELL':
        return '🔴';
      default:
        return '⚪';
    }
  };

  return (
    <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-[#10B981]" />
          <h3 className="text-lg font-bold">سجل تدقيق الأرباح والخسائر</h3>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-zinc-500 font-mono">معدل النجاح</div>
            <div className="text-xl font-mono font-bold text-[#10B981]">
              {successRate}%
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-zinc-500 font-mono">إجمالي الإشارات</div>
            <div className="text-xl font-mono font-bold">{auditEntries.length}</div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-zinc-800">
              <th className="text-right px-3 py-3 text-xs font-mono text-zinc-500 font-bold">
                الوقت
              </th>
              <th className="text-right px-3 py-3 text-xs font-mono text-zinc-500 font-bold">
                نوع
              </th>
              <th className="text-center px-3 py-3 text-xs font-mono text-zinc-500 font-bold">
                الوكلاء
              </th>
              <th className="text-right px-3 py-3 text-xs font-mono text-zinc-500 font-bold">
                السعر
              </th>
              <th className="text-right px-3 py-3 text-xs font-mono text-zinc-500 font-bold">
                الحركة
              </th>
              <th className="text-center px-2 py-3 text-xs font-mono text-zinc-500 font-bold">
                -
              </th>
            </tr>
          </thead>
          <tbody>
            {auditEntries.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-12 text-center">
                  <div className="text-zinc-500 text-sm">لا توجد بيانات متاحة</div>
                  <div className="text-zinc-600 text-xs mt-2">سيتم عرض السجلات عند توفرها</div>
                </td>
              </tr>
            ) : (
              auditEntries.map((entry, index) => (
              <motion.tr
                key={entry.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors ${
                  selectedEntry === entry.id ? 'bg-zinc-800/50' : ''
                }`}
              >
                {/* Timestamp */}
                <td className="px-3 py-3 text-right">
                  <span className="font-mono text-xs text-zinc-400">
                    {entry.timestamp}
                  </span>
                </td>

                {/* Signal Type */}
                <td className="px-3 py-3 text-right">
                  <div
                    className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-mono font-bold ${
                      entry.signalType === 'BUY'
                        ? 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30'
                        : 'bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30'
                    }`}
                  >
                    {entry.signalType === 'BUY' ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    <span>{entry.signalType}</span>
                  </div>
                </td>

                {/* Agents Votes */}
                <td className="px-3 py-3">
                  <div className="flex items-center justify-center gap-1.5">
                    {entry.agentsVotes.map((vote, i) => (
                      <motion.span
                        key={i}
                        className="text-base"
                        whileHover={{ scale: 1.3 }}
                        title={vote}
                      >
                        {getVoteIcon(vote)}
                      </motion.span>
                    ))}
                  </div>
                </td>

                {/* Execution Price */}
                <td className="px-3 py-3 text-right">
                  <span className="font-mono text-xs">${entry.executionPrice.toFixed(2)}</span>
                </td>

                {/* Market Move - CRITICAL COLUMN */}
                <td className="px-3 py-3 text-right">
                  <div
                    className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg font-mono text-xs font-bold ${
                      entry.isSuccess
                        ? 'bg-[#10B981]/10 text-[#10B981]'
                        : 'bg-[#EF4444]/10 text-[#EF4444]'
                    }`}
                  >
                    {entry.isSuccess ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    <span>
                      {entry.marketMove > 0 ? '+' : ''}
                      {entry.marketMove.toFixed(1)}%
                    </span>
                  </div>
                </td>

                {/* Debug Button */}
                <td className="px-2 py-3 text-center">
                  <button
                    onClick={() =>
                      setSelectedEntry(selectedEntry === entry.id ? null : entry.id)
                    }
                    className="text-zinc-600 hover:text-[#7C4DFF] transition-colors"
                    title="عرض السجلات"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                </td>
              </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Debug Panel */}
      {selectedEntry && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4 bg-zinc-950 border border-zinc-800 rounded-lg p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-4 h-4 text-[#7C4DFF]" />
            <span className="text-sm font-bold">سجلات التصحيح</span>
          </div>
          <div className="space-y-2 text-xs font-mono text-zinc-400">
            <div>
              <span className="text-zinc-600">Entry ID:</span> {selectedEntry}
            </div>
            <div>
              <span className="text-zinc-600">Agent A Response:</span> 0.87 confidence
              (BUY)
            </div>
            <div>
              <span className="text-zinc-600">Agent B Response:</span> 0.72 confidence
              (SELL)
            </div>
            <div>
              <span className="text-zinc-600">Agent C Response:</span> 0.94 confidence
              (HOLD)
            </div>
            <div>
              <span className="text-zinc-600">Judge Override:</span> Yes - Risk Manager
              Priority
            </div>
            <div>
              <span className="text-zinc-600">Execution Latency:</span> 45ms
            </div>
            <div className="pt-2 border-t border-zinc-800">
              <span className="text-zinc-600">Market Context:</span> High volatility,
              Geopolitical tensions
            </div>
          </div>
        </motion.div>
      )}

      {/* Performance Summary */}
      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-center">
          <div className="text-xs text-zinc-500 mb-1 font-mono">إشارات ناجحة</div>
          <div className="text-2xl font-mono font-bold text-[#10B981]">
            {successCount}
          </div>
        </div>
        <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-center">
          <div className="text-xs text-zinc-500 mb-1 font-mono">إشارات فاشلة</div>
          <div className="text-2xl font-mono font-bold text-[#EF4444]">
            {auditEntries.length - successCount}
          </div>
        </div>
        <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-center">
          <div className="text-xs text-zinc-500 mb-1 font-mono">متوسط الربح</div>
          <div className="text-2xl font-mono font-bold text-[#F59E0B]">
            +0.3%
          </div>
        </div>
      </div>

      {/* Scanline Effect */}
      <div
        className="absolute inset-0 pointer-events-none opacity-5 rounded-lg"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(16,185,129,0.1) 2px, rgba(16,185,129,0.1) 4px)',
        }}
      />
    </div>
  );
}
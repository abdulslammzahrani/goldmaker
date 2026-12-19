import { motion } from 'motion/react';
import { BookMarked, TrendingUp, TrendingDown, Calendar, DollarSign, Plus } from 'lucide-react';
import { useState } from 'react';

interface JournalEntry {
  id: string;
  date: Date;
  pair: string;
  type: 'buy' | 'sell';
  entry: number;
  exit: number;
  lotSize: number;
  profitLoss: number;
  strategy: string;
  notes: string;
  emotion: 'confident' | 'fearful' | 'greedy' | 'neutral';
  mistakes: string[];
  learnings: string[];
}

export function TradingJournal() {
  const [entries, setEntries] = useState<JournalEntry[]>([
    {
      id: '1',
      date: new Date(2026, 0, 8, 14, 30),
      pair: 'XAU/USD',
      type: 'buy',
      entry: 2048.50,
      exit: 2055.20,
      lotSize: 0.5,
      profitLoss: 335,
      strategy: 'Support Bounce',
      notes: 'دخلت عند ارتداد من مستوى دعم قوي عند 2048. الإشارة كانت واضحة مع شمعة hammer.',
      emotion: 'confident',
      mistakes: [],
      learnings: ['انتظار التأكيد كان قرار صحيح', 'الصبر حتى الارتداد يوفر نقطة دخول أفضل'],
    },
    {
      id: '2',
      date: new Date(2026, 0, 7, 10, 15),
      pair: 'XAU/USD',
      type: 'sell',
      entry: 2062.80,
      exit: 2058.30,
      lotSize: 1.0,
      profitLoss: 450,
      strategy: 'Resistance Rejection',
      notes: 'رفض السعر المقاومة عند 2063 مع حجم تداول ضخم. دخلت بعد شمعة shooting star.',
      emotion: 'confident',
      mistakes: [],
      learnings: ['المقاومة القوية تعطي فرص بيع ممتازة'],
    },
    {
      id: '3',
      date: new Date(2026, 0, 6, 16, 45),
      pair: 'XAU/USD',
      type: 'buy',
      entry: 2051.20,
      exit: 2047.80,
      lotSize: 0.75,
      profitLoss: -255,
      strategy: 'Trend Following',
      notes: 'دخلت مع الاتجاه لكن تجاهلت إشارة RSI المشبعة شرائياً. خسارة مستحقة.',
      emotion: 'greedy',
      mistakes: [
        'تجاهلت مؤشر RSI',
        'لم أنتظر تصحيح',
        'حجم المركز كان كبيراً للإشارة الضعيفة',
      ],
      learnings: [
        'يجب احترام جميع المؤشرات',
        'الطمع يؤدي لقرارات سيئة',
        'انتظار التصحيح أفضل من المطاردة',
      ],
    },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<string | null>(null);

  const getTotalPL = () => {
    return entries.reduce((sum, entry) => sum + entry.profitLoss, 0);
  };

  const getWinRate = () => {
    const wins = entries.filter(e => e.profitLoss > 0).length;
    return entries.length > 0 ? (wins / entries.length) * 100 : 0;
  };

  const getEmotionColor = (emotion: string) => {
    switch (emotion) {
      case 'confident':
        return '#00E676';
      case 'neutral':
        return '#F5C518';
      case 'fearful':
        return '#FF9800';
      case 'greedy':
        return '#FF1744';
      default:
        return '#7C4DFF';
    }
  };

  const getEmotionLabel = (emotion: string) => {
    switch (emotion) {
      case 'confident':
        return 'واثق';
      case 'neutral':
        return 'محايد';
      case 'fearful':
        return 'خائف';
      case 'greedy':
        return 'طماع';
      default:
        return '';
    }
  };

  const selectedEntryData = entries.find(e => e.id === selectedEntry);

  const totalPL = getTotalPL();
  const winRate = getWinRate();

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <BookMarked className="w-5 h-5 text-[#F5C518]" />
          <span className="text-sm font-mono text-zinc-500 tracking-wider">
            يومية التداول
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Summary Stats */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center">
            <div className="text-xs text-zinc-600 mb-1">إجمالي الصفقات</div>
            <div className="font-mono text-2xl font-bold">{entries.length}</div>
          </div>
          <div className="text-center">
            <div className="text-xs text-zinc-600 mb-1">معدل النجاح</div>
            <div className="font-mono text-2xl font-bold text-[#00E676]">
              {winRate.toFixed(0)}%
            </div>
          </div>
          <div className="text-center">
            <div className="text-xs text-zinc-600 mb-1">صافي الربح</div>
            <div
              className="font-mono text-2xl font-bold"
              style={{ color: totalPL >= 0 ? '#00E676' : '#FF1744' }}
            >
              {totalPL >= 0 ? '+' : ''}${totalPL}
            </div>
          </div>
        </div>
      </div>

      {!selectedEntryData ? (
        /* Entries List */
        <>
          {/* Add New Button */}
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full mb-4 py-3 bg-[#7C4DFF]/10 border border-[#7C4DFF] rounded-lg font-bold text-[#7C4DFF] hover:bg-[#7C4DFF]/20 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            إضافة صفقة جديدة
          </button>

          <div className="space-y-3">
            {entries.map((entry, idx) => {
              const isProfit = entry.profitLoss > 0;

              return (
                <motion.button
                  key={entry.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  onClick={() => setSelectedEntry(entry.id)}
                  className="w-full bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 text-right hover:border-zinc-700 transition-all"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{
                          backgroundColor: isProfit ? '#00E67615' : '#FF174415',
                        }}
                      >
                        {isProfit ? (
                          <TrendingUp className="w-5 h-5 text-[#00E676]" />
                        ) : (
                          <TrendingDown className="w-5 h-5 text-[#FF1744]" />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-base">{entry.pair}</div>
                        <div className="text-xs text-zinc-600">
                          {entry.type === 'buy' ? 'شراء' : 'بيع'} • {entry.strategy}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div
                        className="font-mono text-lg font-bold"
                        style={{ color: isProfit ? '#00E676' : '#FF1744' }}
                      >
                        {isProfit ? '+' : ''}${entry.profitLoss}
                      </div>
                      <div className="text-xs text-zinc-600 font-mono">
                        {entry.date.toLocaleDateString('ar-EG')}
                      </div>
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3 text-zinc-600">
                      <span>دخول: {entry.entry}</span>
                      <span>خروج: {entry.exit}</span>
                    </div>
                    <span
                      className="px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: `${getEmotionColor(entry.emotion)}15`,
                        color: getEmotionColor(entry.emotion),
                      }}
                    >
                      {getEmotionLabel(entry.emotion)}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </>
      ) : (
        /* Entry Details */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={() => setSelectedEntry(null)}
            className="mb-4 text-sm text-zinc-400 hover:text-white transition-colors"
          >
            ← العودة إلى القائمة
          </button>

          <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-zinc-800">
              <div>
                <h2 className="font-bold text-xl mb-1">{selectedEntryData.pair}</h2>
                <p className="text-sm text-zinc-600">
                  {selectedEntryData.type === 'buy' ? 'صفقة شراء' : 'صفقة بيع'} •{' '}
                  {selectedEntryData.strategy}
                </p>
              </div>
              <div className="text-right">
                <div
                  className="font-mono text-2xl font-bold"
                  style={{
                    color: selectedEntryData.profitLoss >= 0 ? '#00E676' : '#FF1744',
                  }}
                >
                  {selectedEntryData.profitLoss >= 0 ? '+' : ''}${selectedEntryData.profitLoss}
                </div>
                <div className="text-xs text-zinc-600">
                  {selectedEntryData.date.toLocaleString('ar-EG')}
                </div>
              </div>
            </div>

            {/* Trade Details */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="bg-zinc-800/30 rounded-lg p-3">
                <div className="text-xs text-zinc-600 mb-1">نقطة الدخول</div>
                <div className="font-mono text-lg font-bold">${selectedEntryData.entry}</div>
              </div>
              <div className="bg-zinc-800/30 rounded-lg p-3">
                <div className="text-xs text-zinc-600 mb-1">نقطة الخروج</div>
                <div className="font-mono text-lg font-bold">${selectedEntryData.exit}</div>
              </div>
              <div className="bg-zinc-800/30 rounded-lg p-3">
                <div className="text-xs text-zinc-600 mb-1">حجم العقد</div>
                <div className="font-mono text-lg font-bold">{selectedEntryData.lotSize}</div>
              </div>
              <div className="bg-zinc-800/30 rounded-lg p-3">
                <div className="text-xs text-zinc-600 mb-1">الحالة النفسية</div>
                <div
                  className="text-sm font-bold"
                  style={{ color: getEmotionColor(selectedEntryData.emotion) }}
                >
                  {getEmotionLabel(selectedEntryData.emotion)}
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="mb-4">
              <h3 className="text-sm font-bold mb-2">ملاحظات</h3>
              <p className="text-sm text-zinc-400 bg-zinc-800/30 rounded-lg p-3">
                {selectedEntryData.notes}
              </p>
            </div>

            {/* Mistakes */}
            {selectedEntryData.mistakes.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-bold mb-2 text-[#FF1744]">الأخطاء</h3>
                <ul className="space-y-2">
                  {selectedEntryData.mistakes.map((mistake, idx) => (
                    <li
                      key={idx}
                      className="text-sm text-zinc-400 bg-[#FF1744]/10 border border-[#FF1744]/30 rounded-lg p-2 flex items-start gap-2"
                    >
                      <span className="text-[#FF1744]">✕</span>
                      <span>{mistake}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Learnings */}
            {selectedEntryData.learnings.length > 0 && (
              <div>
                <h3 className="text-sm font-bold mb-2 text-[#00E676]">الدروس المستفادة</h3>
                <ul className="space-y-2">
                  {selectedEntryData.learnings.map((learning, idx) => (
                    <li
                      key={idx}
                      className="text-sm text-zinc-400 bg-[#00E676]/10 border border-[#00E676]/30 rounded-lg p-2 flex items-start gap-2"
                    >
                      <span className="text-[#00E676]">✓</span>
                      <span>{learning}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}

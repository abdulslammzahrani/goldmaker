import { motion } from 'motion/react';
import { Fish, AlertCircle, DollarSign, Clock } from 'lucide-react';

interface WhaleAlert {
  id: string;
  type: 'شراء ضخم' | 'بيع ضخم' | 'تراكم' | 'توزيع';
  amount: number;
  price: number;
  timestamp: string;
  confidence: number;
  impact: string;
}

export function WhaleAlerts() {
  const alerts: WhaleAlert[] = [
    {
      id: '1',
      type: 'شراء ضخم',
      amount: 1500000,
      price: 2687.45,
      timestamp: 'منذ 5 دقائق',
      confidence: 94,
      impact: 'صعود محتمل +0.8%'
    },
    {
      id: '2',
      type: 'تراكم',
      amount: 850000,
      price: 2686.20,
      timestamp: 'منذ 20 دقيقة',
      confidence: 87,
      impact: 'اتجاه صاعد قوي'
    },
    {
      id: '3',
      type: 'توزيع',
      amount: 620000,
      price: 2685.10,
      timestamp: 'منذ 45 دقيقة',
      confidence: 79,
      impact: 'حذر من التصحيح'
    }
  ];

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'شراء ضخم':
      case 'تراكم':
        return '#00E676';
      case 'بيع ضخم':
      case 'توزيع':
        return '#FF1744';
      default:
        return '#F5C518';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'شراء ضخم':
      case 'تراكم':
        return '🐋 ↗';
      case 'بيع ضخم':
      case 'توزيع':
        return '🐋 ↘';
      default:
        return '🐋';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-[#00E676]/10 to-zinc-900/50 backdrop-blur-md border border-[#00E676]/30 rounded-lg overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-[#00E676]/20 bg-zinc-950/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Fish className="w-5 h-5 text-[#00E676]" />
            <h3 className="font-bold text-white">Whale Alerts</h3>
          </div>
          <div className="flex items-center gap-1">
            <motion.div
              animate={{
                scale: [1, 1.3, 1],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity
              }}
              className="w-2 h-2 rounded-full bg-[#00E676]"
            />
            <span className="text-xs text-[#00E676] font-mono">مباشر</span>
          </div>
        </div>
        <p className="text-xs text-[#00E676]/70 font-mono mt-1">
          تنبيهات الحيتان • تحركات السوق الضخمة
        </p>
      </div>

      {/* Stats */}
      <div className="p-4 bg-zinc-950/30 grid grid-cols-3 gap-3">
        <div>
          <div className="text-xs text-zinc-500 mb-1">تنبيهات اليوم</div>
          <div className="font-mono font-bold text-[#00E676]">
            {alerts.length}
          </div>
        </div>
        <div>
          <div className="text-xs text-zinc-500 mb-1">إجمالي الحجم</div>
          <div className="font-mono font-bold text-[#F5C518]">
            ${(alerts.reduce((sum, a) => sum + a.amount, 0) / 1000000).toFixed(1)}M
          </div>
        </div>
        <div>
          <div className="text-xs text-zinc-500 mb-1">متوسط الثقة</div>
          <div className="font-mono font-bold text-white">
            {(alerts.reduce((sum, a) => sum + a.confidence, 0) / alerts.length).toFixed(0)}%
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="p-4 space-y-3 max-h-[400px] overflow-y-auto">
        {alerts.map((alert, idx) => (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="relative bg-zinc-950/50 border border-zinc-800 rounded-lg p-4 overflow-hidden"
          >
            {/* Animated background */}
            <motion.div
              className="absolute inset-0 opacity-5"
              animate={{
                backgroundPosition: ['0% 0%', '100% 100%'],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                repeatType: 'reverse'
              }}
              style={{
                background: `linear-gradient(45deg, ${getTypeColor(alert.type)}, transparent)`,
              }}
            />

            {/* Content */}
            <div className="relative">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{getTypeIcon(alert.type)}</span>
                    <span 
                      className="font-bold text-sm"
                      style={{ color: getTypeColor(alert.type) }}
                    >
                      {alert.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-zinc-600 font-mono">
                    <Clock className="w-3 h-3" />
                    {alert.timestamp}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-zinc-500 mb-1">الثقة</div>
                  <div 
                    className="font-mono font-bold text-lg"
                    style={{ color: getTypeColor(alert.type) }}
                  >
                    {alert.confidence}%
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="bg-zinc-900/50 rounded-lg p-2">
                  <div className="text-xs text-zinc-500 mb-1">المبلغ</div>
                  <div className="font-mono font-bold text-white">
                    ${(alert.amount / 1000000).toFixed(2)}M
                  </div>
                </div>
                <div className="bg-zinc-900/50 rounded-lg p-2">
                  <div className="text-xs text-zinc-500 mb-1">السعر</div>
                  <div className="font-mono font-bold text-[#F5C518]">
                    ${alert.price.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Impact */}
              <div 
                className="flex items-center gap-2 p-2 rounded-lg"
                style={{
                  backgroundColor: `${getTypeColor(alert.type)}15`,
                  border: `1px solid ${getTypeColor(alert.type)}30`
                }}
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0" style={{ color: getTypeColor(alert.type) }} />
                <span className="text-xs font-mono" style={{ color: getTypeColor(alert.type) }}>
                  {alert.impact}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Summary */}
      <div className="p-4 bg-[#00E676]/10 border-t border-[#00E676]/20">
        <div className="text-xs text-[#00E676]">
          <span className="font-bold">💡 ملخص: </span>
          نشاط حيتان مرتفع. الاتجاه العام صاعد مع تراكم قوي من المؤسسات الكبرى.
        </div>
      </div>
    </motion.div>
  );
}

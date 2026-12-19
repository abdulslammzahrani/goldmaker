import { motion } from 'motion/react';
import { Calendar, TrendingUp, AlertCircle, Clock, Flame } from 'lucide-react';
import { useState, useEffect } from 'react';

interface EconomicEvent {
  id: string;
  date: Date;
  time: string;
  event: string;
  eventAr: string;
  currency: string;
  impact: 'low' | 'medium' | 'high' | 'critical';
  forecast: string;
  previous: string;
  actual?: string;
  country: string;
  countryAr: string;
}

export function EconomicCalendar() {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'high' | 'critical'>('all');
  const [events, setEvents] = useState<EconomicEvent[]>([]);

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'critical':
        return '#FF1744';
      case 'high':
        return '#FF9800';
      case 'medium':
        return '#F5C518';
      case 'low':
        return '#00E676';
      default:
        return '#7C4DFF';
    }
  };

  const getImpactLabel = (impact: string) => {
    switch (impact) {
      case 'critical':
        return 'حرج';
      case 'high':
        return 'مرتفع';
      case 'medium':
        return 'متوسط';
      case 'low':
        return 'منخفض';
      default:
        return '';
    }
  };

  const isUpcoming = (date: Date) => {
    return date > new Date();
  };

  const filteredEvents = events.filter(event => {
    if (selectedFilter === 'all') return true;
    return event.impact === selectedFilter;
  });

  const upcomingEvents = filteredEvents.filter(e => isUpcoming(e.date)).sort((a, b) => a.date.getTime() - b.date.getTime());
  const pastEvents = filteredEvents.filter(e => !isUpcoming(e.date)).sort((a, b) => b.date.getTime() - a.date.getTime());

  const getTimeUntil = (date: Date) => {
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours < 0) return 'انتهى';
    if (hours === 0) return `بعد ${minutes} دقيقة`;
    if (hours < 24) return `بعد ${hours} ساعة`;
    const days = Math.floor(hours / 24);
    return `بعد ${days} يوم`;
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#F5C518]" />
          <span className="text-sm font-mono text-zinc-500 tracking-wider">
            التقويم الاقتصادي
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Filters */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-3 mb-4">
        <div className="flex gap-2 overflow-x-auto">
          <button
            onClick={() => setSelectedFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all ${
              selectedFilter === 'all'
                ? 'bg-[#7C4DFF] text-white'
                : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800'
            }`}
          >
            الكل
          </button>
          <button
            onClick={() => setSelectedFilter('critical')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all ${
              selectedFilter === 'critical'
                ? 'bg-[#FF1744] text-white'
                : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800'
            }`}
          >
            حرج
          </button>
          <button
            onClick={() => setSelectedFilter('high')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all ${
              selectedFilter === 'high'
                ? 'bg-[#FF9800] text-white'
                : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800'
            }`}
          >
            مرتفع
          </button>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-[#00E676]" />
          <span className="text-sm font-bold">الأحداث القادمة</span>
          <span className="text-xs text-zinc-600">({upcomingEvents.length})</span>
        </div>

        <div className="space-y-2">
          {upcomingEvents.length === 0 ? (
            <div className="text-center py-8 text-zinc-600 text-sm">
              لا توجد أحداث قادمة
            </div>
          ) : (
            upcomingEvents.map((event, idx) => {
              const impactColor = getImpactColor(event.impact);

              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-zinc-800/30 rounded-lg p-3 border-r-4"
                  style={{ borderColor: impactColor }}
                >
                  {/* Time and Impact */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: impactColor }}
                      />
                      <span className="text-xs font-mono text-zinc-500">{event.time}</span>
                      <span className="text-xs text-zinc-600">{event.currency}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {event.impact === 'critical' && (
                        <Flame className="w-3 h-3 text-[#FF1744]" />
                      )}
                      <span
                        className="text-xs font-mono font-bold px-2 py-0.5 rounded"
                        style={{
                          backgroundColor: `${impactColor}15`,
                          color: impactColor,
                        }}
                      >
                        {getImpactLabel(event.impact)}
                      </span>
                    </div>
                  </div>

                  {/* Event Name */}
                  <div className="mb-2">
                    <div className="font-bold text-sm">{event.eventAr}</div>
                    <div className="text-xs text-zinc-600 font-mono">{event.event}</div>
                  </div>

                  {/* Data */}
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    <div className="bg-zinc-900/50 rounded p-2">
                      <div className="text-xs text-zinc-600 mb-1">السابق</div>
                      <div className="font-mono text-sm font-bold">{event.previous}</div>
                    </div>
                    <div className="bg-zinc-900/50 rounded p-2">
                      <div className="text-xs text-zinc-600 mb-1">التوقع</div>
                      <div className="font-mono text-sm font-bold text-[#F5C518]">
                        {event.forecast}
                      </div>
                    </div>
                    <div className="bg-zinc-900/50 rounded p-2">
                      <div className="text-xs text-zinc-600 mb-1">الفعلي</div>
                      <div className="font-mono text-sm font-bold text-zinc-600">-</div>
                    </div>
                  </div>

                  {/* Countdown */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-600">{event.countryAr}</span>
                    <span className="text-xs font-mono text-[#00E676]">
                      {getTimeUntil(event.date)}
                    </span>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* Past Events */}
      {pastEvents.length > 0 && (
        <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-[#7C4DFF]" />
            <span className="text-sm font-bold">الأحداث السابقة</span>
            <span className="text-xs text-zinc-600">({pastEvents.length})</span>
          </div>

          <div className="space-y-2">
            {pastEvents.slice(0, 3).map((event, idx) => {
              const impactColor = getImpactColor(event.impact);
              const isPositive = event.actual && parseFloat(event.actual) > parseFloat(event.forecast);

              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-zinc-800/30 rounded-lg p-3 opacity-70"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-bold text-sm">{event.eventAr}</div>
                    <span className="text-xs font-mono text-zinc-600">{event.time}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <div className="text-xs text-zinc-600 mb-1">السابق</div>
                      <div className="font-mono text-sm">{event.previous}</div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-600 mb-1">التوقع</div>
                      <div className="font-mono text-sm">{event.forecast}</div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-600 mb-1">الفعلي</div>
                      <div
                        className="font-mono text-sm font-bold"
                        style={{
                          color: isPositive ? '#00E676' : '#FF1744',
                        }}
                      >
                        {event.actual || '-'}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Warning */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 bg-[#FF1744]/10 border border-[#FF1744]/30 rounded-lg p-3 flex items-start gap-2"
      >
        <AlertCircle className="w-4 h-4 text-[#FF1744] flex-shrink-0 mt-0.5" />
        <p className="text-xs text-zinc-400">
          الأحداث ذات التأثير الحرج قد تسبب تقلبات عنيفة في السوق. استخدم إدارة المخاطر المناسبة.
        </p>
      </motion.div>
    </div>
  );
}

import { motion } from "motion/react";
import {
  TrendingUp,
  TrendingDown,
  Activity,
  Bell,
  Newspaper,
  Calendar,
  ChevronLeft,
  AlertTriangle,
} from "lucide-react";
import { useLayout } from "../../contexts/LayoutContext";
import { useDataIntegration } from "../../contexts/DataIntegrationContext";
import { useNews } from "../../contexts/NewsContext";
import { CountUpNumber } from "../CountUpNumber";
import { generateTechnicalSignals } from "../../services/TechnicalAnalysisService";
import { calculateAllIndicators } from "../../services/TechnicalAnalysisService";
import { useEffect, useState } from "react";

export function LivePanel() {
  const { livePanelCollapsed, toggleLivePanel } = useLayout();
  const {
    goldPrice: apiGoldPrice,
    historicalData,
    candleData,
  } = useDataIntegration();
  const { news } = useNews();
  const [signals, setSignals] = useState<
    Array<{ type: string; confidence: number; time: string }>
  >([]);
  const [alerts, setAlerts] = useState<
    Array<{ text: string; priority: string; time: string }>
  >([]);

  // Use real price from API - prioritize context data
  // Calculate price and percentage change consistently with GoldNarrativeChart
  const goldPrice = apiGoldPrice?.price || null;
  const priceChangePercent = apiGoldPrice?.changePercent24h ?? null;
  const isPositive =
    priceChangePercent !== null ? priceChangePercent >= 0 : true;

  // Generate real signals from technical analysis
  useEffect(() => {
    if (!goldPrice || !historicalData || historicalData.length === 0) {
      setSignals([]);
      return;
    }

    try {
      const priceData = historicalData.map((d) => ({
        timestamp: d.timestamp,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
        volume: d.volume,
      }));

      const indicators = calculateAllIndicators(priceData);
      const technicalSignals = generateTechnicalSignals(indicators, goldPrice);

      // Convert technical signals to display format
      const displaySignals = technicalSignals.slice(0, 3).map((signal, i) => ({
        type: signal.type.toUpperCase(),
        confidence:
          signal.strength === "very_strong"
            ? 95
            : signal.strength === "strong"
            ? 85
            : 75,
        time: i === 0 ? "الآن" : i === 1 ? "5 دقائق" : "15 دقيقة",
      }));

      setSignals(displaySignals);
    } catch (error) {
      console.error("Error generating signals:", error);
      setSignals([]);
    }
  }, [goldPrice, historicalData]);

  // Generate alerts from news
  useEffect(() => {
    if (!news || news.length === 0) {
      setAlerts([]);
      return;
    }

    const highImpactNews = news
      .filter((item) => item.impact === "high")
      .slice(0, 2)
      .map((item) => {
        const timeAgo = Math.floor(
          (Date.now() - item.timestamp.getTime()) / (1000 * 60)
        );
        return {
          text: item.titleAr,
          priority: "high" as const,
          time:
            timeAgo < 60
              ? `${timeAgo} دقيقة`
              : `${Math.floor(timeAgo / 60)} ساعة`,
        };
      });

    setAlerts(highImpactNews);
  }, [news]);

  // Get real news titles
  const newsTitles = news.slice(0, 4).map((item) => item.titleAr);

  // No real economic events available - will show empty state
  const events: Array<{ time: string; name: string; impact: string }> = [];

  if (livePanelCollapsed) {
    return (
      <motion.div
        initial={false}
        animate={{ width: 60 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="bg-zinc-950 border-r border-zinc-800 flex flex-col h-screen sticky top-0 shrink-0"
      >
        <button
          onClick={toggleLivePanel}
          className="p-4 hover:bg-zinc-900 transition-colors"
          title="فتح اللوحة المباشرة"
        >
          <ChevronLeft className="w-5 h-5 text-zinc-500 rotate-180" />
        </button>

        {/* Mini indicators when collapsed */}
        <div className="flex-1 flex flex-col items-center gap-4 py-4">
          <div className="w-2 h-2 bg-[#00E676] rounded-full animate-pulse" />
          <div className="w-2 h-2 bg-[#F5C518] rounded-full animate-pulse" />
          <div className="w-2 h-2 bg-[#FF1744] rounded-full animate-pulse" />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.aside
      initial={false}
      animate={{ width: 320 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="bg-zinc-950 border-r border-zinc-800 flex flex-col h-screen sticky top-0 overflow-y-auto shrink-0"
      dir="rtl"
    >
      {/* Header */}
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between sticky top-0 bg-zinc-950/95 backdrop-blur-md z-10">
        <h3 className="font-bold text-sm">البيانات المباشرة</h3>
        <button
          onClick={toggleLivePanel}
          className="w-6 h-6 hover:bg-zinc-900 rounded flex items-center justify-center transition-colors"
          title="طي اللوحة"
        >
          <ChevronLeft className="w-4 h-4 text-zinc-500" />
        </button>
      </div>

      {/* Gold Price */}
      <div className="p-4 border-b border-zinc-800 bg-zinc-900/50">
        <div className="text-xs text-zinc-500 mb-1 font-mono">XAU/USD</div>
        {goldPrice !== null ? (
          <>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-mono font-bold">
                $<CountUpNumber end={goldPrice} decimals={2} />
              </span>
              {isPositive ? (
                <TrendingUp className="w-4 h-4 text-[#00E676]" />
              ) : (
                <TrendingDown className="w-4 h-4 text-[#FF1744]" />
              )}
            </div>
            {priceChangePercent !== null ? (
              <div
                className={`text-sm font-mono mt-1 ${
                  isPositive ? "text-[#00E676]" : "text-[#FF1744]"
                }`}
              >
                {isPositive ? "+" : ""}
                {priceChangePercent.toFixed(2)}%
              </div>
            ) : (
              <div className="text-sm font-mono mt-1 text-zinc-500">--</div>
            )}
          </>
        ) : (
          <div className="text-sm text-zinc-500">جاري التحميل...</div>
        )}

        {/* Mini Sparkline - Use real candle data if available */}
        {candleData && candleData.length > 0 ? (
          <div className="mt-3 h-12 flex items-end gap-0.5">
            {candleData.slice(-12).map((candle, i) => {
              const min = Math.min(...candleData.slice(-12).map((c) => c.low));
              const max = Math.max(...candleData.slice(-12).map((c) => c.high));
              const range = max - min;
              const height =
                range > 0 ? ((candle.close - min) / range) * 100 : 50;
              return (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{
                    height: `${Math.max(10, Math.min(100, height))}%`,
                  }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                  className="flex-1 bg-[#F5C518]/30 rounded-t"
                />
              );
            })}
          </div>
        ) : (
          <div className="mt-3 h-12 flex items-center justify-center">
            <span className="text-xs text-zinc-600">لا توجد بيانات للرسم</span>
          </div>
        )}
      </div>

      {/* Signals */}
      <div className="p-4 border-b border-zinc-800">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-[#7C4DFF]" />
          <h4 className="text-sm font-bold">إشارات نشطة</h4>
          <span className="mr-auto text-xs text-zinc-600 font-mono">
            {signals.length}
          </span>
        </div>
        <div className="space-y-2">
          {signals.length > 0 ? (
            signals.map((signal, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center justify-between p-2 bg-zinc-900/50 rounded-lg text-xs hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      signal.type === "BUY" ? "bg-[#00E676]" : "bg-[#FF1744]"
                    }`}
                  />
                  <span className="font-mono font-bold">{signal.type}</span>
                  <span className="text-zinc-500">{signal.confidence}%</span>
                </div>
                <span className="text-zinc-600">{signal.time}</span>
              </motion.div>
            ))
          ) : (
            <div className="text-xs text-zinc-500 text-center py-4">
              لا توجد إشارات متاحة
            </div>
          )}
        </div>
      </div>

      {/* News */}
      <div className="p-4 border-b border-zinc-800">
        <div className="flex items-center gap-2 mb-3">
          <Newspaper className="w-4 h-4 text-[#00E676]" />
          <h4 className="text-sm font-bold">أخبار عاجلة</h4>
        </div>
        <div className="space-y-2">
          {newsTitles.length > 0 ? (
            newsTitles.map((title, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                className="text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer line-clamp-2 p-2 hover:bg-zinc-900/50 rounded"
              >
                • {title}
              </motion.div>
            ))
          ) : (
            <div className="text-xs text-zinc-500 text-center py-4">
              لا توجد أخبار متاحة
            </div>
          )}
        </div>
        {newsTitles.length > 0 && (
          <button className="w-full mt-2 text-xs text-[#F5C518] hover:text-[#F5C518]/80 transition-colors text-center py-1">
            عرض المزيد ←
          </button>
        )}
      </div>

      {/* Alerts */}
      <div className="p-4 border-b border-zinc-800">
        <div className="flex items-center gap-2 mb-3">
          <Bell className="w-4 h-4 text-[#FF1744]" />
          <h4 className="text-sm font-bold">تنبيهات</h4>
          {alerts.length > 0 && (
            <span className="mr-auto w-5 h-5 bg-[#FF1744] text-white rounded-full text-[10px] flex items-center justify-center font-bold">
              {alerts.length}
            </span>
          )}
        </div>
        <div className="space-y-2">
          {alerts.length > 0 ? (
            alerts.map((alert, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className={`p-2 rounded-lg text-xs cursor-pointer hover:brightness-110 transition-all ${
                  alert.priority === "high"
                    ? "bg-[#FF1744]/10 border border-[#FF1744]/30"
                    : "bg-zinc-900/50 border border-zinc-800"
                }`}
              >
                <div className="flex items-start gap-2">
                  {alert.priority === "high" && (
                    <AlertTriangle className="w-3 h-3 text-[#FF1744] mt-0.5 shrink-0" />
                  )}
                  <div className="flex-1">
                    <div className="font-medium">{alert.text}</div>
                    <div className="text-zinc-600 mt-1">{alert.time}</div>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-xs text-zinc-500 text-center py-4">
              لا توجد تنبيهات متاحة
            </div>
          )}
        </div>
      </div>

      {/* Economic Calendar */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4 text-[#F5C518]" />
          <h4 className="text-sm font-bold">أحداث اليوم</h4>
        </div>
        <div className="space-y-2">
          {events.length > 0 ? (
            events.map((event, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="text-xs p-2 bg-zinc-900/50 rounded-lg hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                <div className="text-zinc-500 font-mono">{event.time}</div>
                <div className="font-medium mt-1">{event.name}</div>
                <div
                  className={`text-xs mt-1 ${
                    event.impact === "high"
                      ? "text-[#FF1744]"
                      : "text-[#F5C518]"
                  }`}
                >
                  تأثير {event.impact === "high" ? "عالي" : "متوسط"}
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-xs text-zinc-500 text-center py-4">
              لا توجد أحداث متاحة
            </div>
          )}
        </div>
      </div>

      {/* Scanline Effect */}
      <div
        className="absolute inset-0 pointer-events-none opacity-5"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(245,197,24,0.1) 2px, rgba(245,197,24,0.1) 4px)",
        }}
      />
    </motion.aside>
  );
}

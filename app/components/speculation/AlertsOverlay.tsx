/**
 * Alerts Overlay Component
 * مكون طبقة التنبيهات البصرية
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bell, X, Volume2, VolumeX, Check, Trash2 } from "lucide-react";
import {
  SmartAlert,
  AlertConfig,
  getAlertManager,
  DEFAULT_ALERT_CONFIG,
} from "../../services/SmartAlertsSystem";

// ============================================================================
// Alert Toast Component
// ============================================================================

interface AlertToastProps {
  alert: SmartAlert;
  onDismiss: () => void;
  lang?: "en" | "ar";
}

export function AlertToast({ alert, onDismiss, lang = "ar" }: AlertToastProps) {
  useEffect(() => {
    // Auto-dismiss after 5 seconds for non-critical alerts
    if (alert.priority !== "critical") {
      const timer = setTimeout(onDismiss, 5000);
      return () => clearTimeout(timer);
    }
  }, [alert.priority, onDismiss]);

  // دالة للحصول على لون ونص الإجراء
  const getActionInfo = () => {
    if (!alert.actionSuggestions) return null;
    switch (alert.actionSuggestions.action) {
      case "buy":
        return {
          text: lang === "ar" ? "📈 شراء" : "📈 Buy",
          color: "#00E676",
          bg: "rgba(0, 230, 118, 0.15)",
        };
      case "sell":
        return {
          text: lang === "ar" ? "📉 بيع" : "📉 Sell",
          color: "#FF1744",
          bg: "rgba(255, 23, 68, 0.15)",
        };
      case "watch":
        return {
          text: lang === "ar" ? "👁 ترقب" : "👁 Watch",
          color: "#F5C518",
          bg: "rgba(245, 197, 24, 0.15)",
        };
      default:
        return {
          text: lang === "ar" ? "⏳ انتظر" : "⏳ Wait",
          color: "#71717a",
          bg: "rgba(113, 113, 122, 0.15)",
        };
    }
  };

  const actionInfo = getActionInfo();

  return (
    <motion.div
      initial={{ opacity: 0, x: 100, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.9 }}
      className="relative overflow-hidden rounded-xl border shadow-2xl backdrop-blur-xl"
      style={{
        backgroundColor: "rgba(24, 24, 27, 0.95)",
        borderColor: `${alert.color}50`,
        boxShadow: `0 0 30px ${alert.color}30`,
      }}
    >
      {/* Priority indicator */}
      <div
        className="absolute top-0 left-0 right-0 h-1"
        style={{ backgroundColor: alert.color }}
      />

      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div
            className="text-2xl flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${alert.color}20` }}
          >
            {alert.icon}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span
                className="font-bold text-sm"
                style={{ color: alert.color }}
              >
                {lang === "ar" ? alert.titleAr : alert.title}
              </span>
              {alert.priority === "critical" && (
                <span className="text-[10px] bg-[#FF1744]/20 text-[#FF1744] px-1.5 py-0.5 rounded animate-pulse">
                  {lang === "ar" ? "عاجل" : "URGENT"}
                </span>
              )}
            </div>

            {/* الشرح المختصر */}
            <p className="text-xs text-zinc-300 leading-relaxed">
              {lang === "ar"
                ? alert.simpleExplanationAr || alert.messageAr
                : alert.simpleExplanation || alert.message}
            </p>

            {/* السعر */}
            {alert.priceLevel && (
              <div
                className="mt-1 font-mono text-xs font-bold"
                style={{ color: alert.color }}
              >
                ${alert.priceLevel.toFixed(2)}
              </div>
            )}

            {/* شارة الإجراء مع تفاصيل الصفقة */}
            {actionInfo && (
              <div className="mt-2 space-y-2">
                <span
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: actionInfo.bg,
                    color: actionInfo.color,
                    border: `1px solid ${actionInfo.color}40`,
                  }}
                >
                  {actionInfo.text}
                </span>

                {/* تفاصيل الصفقة للإشارات القوية */}
                {alert.actionSuggestions &&
                  (alert.actionSuggestions.action === "buy" ||
                    alert.actionSuggestions.action === "sell") && (
                    <div className="bg-zinc-900/60 rounded-lg p-2 text-[10px] font-mono space-y-1">
                      {alert.actionSuggestions.entryPrice && (
                        <div className="flex justify-between">
                          <span className="text-zinc-500">
                            {lang === "ar" ? "الدخول:" : "Entry:"}
                          </span>
                          <span className="text-white font-bold">
                            ${alert.actionSuggestions.entryPrice.toFixed(2)}
                          </span>
                        </div>
                      )}
                      {alert.actionSuggestions.stopLoss && (
                        <div className="flex justify-between">
                          <span className="text-zinc-500">
                            {lang === "ar" ? "الوقف:" : "SL:"}
                          </span>
                          <span className="text-[#FF1744] font-bold">
                            ${alert.actionSuggestions.stopLoss.toFixed(2)}
                          </span>
                        </div>
                      )}
                      {alert.actionSuggestions.takeProfit && (
                        <div className="flex justify-between">
                          <span className="text-zinc-500">
                            {lang === "ar" ? "الهدف:" : "TP:"}
                          </span>
                          <span className="text-[#00E676] font-bold">
                            ${alert.actionSuggestions.takeProfit.toFixed(2)}
                          </span>
                        </div>
                      )}
                      {alert.actionSuggestions.riskRewardRatio && (
                        <div className="flex justify-between border-t border-zinc-800 pt-1 mt-1">
                          <span className="text-zinc-500">R:R</span>
                          <span
                            className="font-bold"
                            style={{
                              color:
                                alert.actionSuggestions.riskRewardRatio >= 2
                                  ? "#00E676"
                                  : alert.actionSuggestions.riskRewardRatio >=
                                    1.5
                                  ? "#F5C518"
                                  : "#FF1744",
                            }}
                          >
                            1:
                            {alert.actionSuggestions.riskRewardRatio.toFixed(1)}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
              </div>
            )}
          </div>

          {/* Dismiss */}
          <button
            onClick={onDismiss}
            className="p-1 rounded-lg hover:bg-zinc-800 transition-colors flex-shrink-0"
          >
            <X className="w-4 h-4 text-zinc-500" />
          </button>
        </div>
      </div>

      {/* Time ago */}
      <div className="px-4 pb-2">
        <span className="text-[10px] text-zinc-600">
          {formatTimeAgo(alert.timestamp, lang)}
        </span>
      </div>
    </motion.div>
  );
}

function formatTimeAgo(date: Date, lang: "en" | "ar"): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) {
    return lang === "ar" ? "الآن" : "Just now";
  }

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return lang === "ar" ? `منذ ${minutes} دقيقة` : `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);
  return lang === "ar" ? `منذ ${hours} ساعة` : `${hours}h ago`;
}

// ============================================================================
// Alerts Overlay (Toast Container)
// ============================================================================

interface AlertsOverlayProps {
  maxToasts?: number;
  position?: "top-right" | "top-left" | "bottom-right" | "bottom-left";
  lang?: "en" | "ar";
}

export function AlertsOverlay({
  maxToasts = 3,
  position = "top-right",
  lang = "ar",
}: AlertsOverlayProps) {
  const [toasts, setToasts] = useState<SmartAlert[]>([]);

  useEffect(() => {
    const manager = getAlertManager();

    const unsubscribe = manager.addListener((alert) => {
      setToasts((prev) => [alert, ...prev].slice(0, maxToasts));
    });

    return unsubscribe;
  }, [maxToasts]);

  const dismissToast = (alertId: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== alertId));
    getAlertManager().markAsRead(alertId);
  };

  const positionClasses = {
    "top-right": "top-4 right-4",
    "top-left": "top-4 left-4",
    "bottom-right": "bottom-4 right-4",
    "bottom-left": "bottom-4 left-4",
  };

  return (
    <div
      className={`fixed ${positionClasses[position]} z-50 space-y-2 w-80 max-w-full`}
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <AlertToast
            key={toast.id}
            alert={toast}
            onDismiss={() => dismissToast(toast.id)}
            lang={lang}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

// ============================================================================
// Alerts Panel (Full List)
// ============================================================================

interface AlertsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  lang?: "en" | "ar";
}

export function AlertsPanel({
  isOpen,
  onClose,
  lang = "ar",
}: AlertsPanelProps) {
  const [alerts, setAlerts] = useState<SmartAlert[]>([]);
  const [config, setConfig] = useState<AlertConfig>(DEFAULT_ALERT_CONFIG);

  useEffect(() => {
    const manager = getAlertManager();
    setAlerts(manager.getAlerts());
    setConfig(manager.getConfig());

    const unsubscribe = manager.addListener(() => {
      setAlerts(manager.getAlerts());
    });

    return unsubscribe;
  }, [isOpen]);

  const markAsRead = (alertId: string) => {
    getAlertManager().markAsRead(alertId);
    setAlerts(getAlertManager().getAlerts());
  };

  const markAllAsRead = () => {
    getAlertManager().markAllAsRead();
    setAlerts(getAlertManager().getAlerts());
  };

  const clearAll = () => {
    getAlertManager().clearAll();
    setAlerts([]);
  };

  const toggleSound = () => {
    const newConfig = { ...config, soundEnabled: !config.soundEnabled };
    getAlertManager().setConfig(newConfig);
    setConfig(newConfig);
  };

  const unreadCount = alerts.filter((a) => !a.isRead).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="fixed top-0 right-0 bottom-0 w-96 max-w-full bg-zinc-950 border-l border-zinc-800 z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-zinc-800">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-[#F5C518]" />
                <span className="font-bold text-white">
                  {lang === "ar" ? "التنبيهات" : "Alerts"}
                </span>
                {unreadCount > 0 && (
                  <span className="text-xs bg-[#FF1744] text-white px-2 py-0.5 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={toggleSound}
                  className={`p-2 rounded-lg transition-colors ${
                    config.soundEnabled
                      ? "bg-[#00E676]/20 text-[#00E676]"
                      : "bg-zinc-800 text-zinc-500"
                  }`}
                >
                  {config.soundEnabled ? (
                    <Volume2 className="w-4 h-4" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </button>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors"
                >
                  <X className="w-4 h-4 text-zinc-400" />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 p-3 border-b border-zinc-800">
              <button
                onClick={markAllAsRead}
                className="flex-1 flex items-center justify-center gap-2 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-xs text-zinc-400 transition-colors"
              >
                <Check className="w-3 h-3" />
                {lang === "ar" ? "قراءة الكل" : "Mark All Read"}
              </button>
              <button
                onClick={clearAll}
                className="flex-1 flex items-center justify-center gap-2 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-xs text-zinc-400 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                {lang === "ar" ? "مسح الكل" : "Clear All"}
              </button>
            </div>

            {/* Alerts List */}
            <div className="flex-1 overflow-y-auto">
              {alerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-zinc-500">
                  <Bell className="w-12 h-12 mb-3 opacity-50" />
                  <p className="text-sm">
                    {lang === "ar" ? "لا توجد تنبيهات" : "No alerts"}
                  </p>
                </div>
              ) : (
                <div className="p-3 space-y-2">
                  {alerts.map((alert) => (
                    <motion.div
                      key={alert.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`relative overflow-hidden rounded-lg border p-3 transition-colors ${
                        alert.isRead
                          ? "bg-zinc-900/50 border-zinc-800/50"
                          : "bg-zinc-900 border-zinc-700"
                      }`}
                      style={{
                        borderLeftColor: alert.color,
                        borderLeftWidth: 3,
                      }}
                      onClick={() => markAsRead(alert.id)}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-xl">{alert.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className="font-medium text-sm"
                              style={{
                                color: alert.isRead ? "#71717a" : alert.color,
                              }}
                            >
                              {lang === "ar" ? alert.titleAr : alert.title}
                            </span>
                          </div>
                          <p
                            className={`text-xs leading-relaxed ${
                              alert.isRead ? "text-zinc-600" : "text-zinc-400"
                            }`}
                          >
                            {lang === "ar" ? alert.messageAr : alert.message}
                          </p>

                          {/* Simple Explanation */}
                          {alert.simpleExplanation && (
                            <p
                              className={`text-xs leading-relaxed mt-1 ${
                                alert.isRead ? "text-zinc-600" : "text-zinc-300"
                              }`}
                            >
                              {lang === "ar"
                                ? alert.simpleExplanationAr
                                : alert.simpleExplanation}
                            </p>
                          )}

                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-[10px] text-zinc-600">
                              {formatTimeAgo(alert.timestamp, lang)}
                            </span>
                            {alert.priceLevel && (
                              <span className="text-[10px] font-mono text-zinc-500">
                                ${alert.priceLevel.toFixed(2)}
                              </span>
                            )}
                          </div>

                          {/* شارة الإجراء */}
                          {alert.actionSuggestions && (
                            <div className="mt-2">
                              <span
                                className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold"
                                style={{
                                  backgroundColor:
                                    alert.actionSuggestions.action === "buy"
                                      ? "rgba(0, 230, 118, 0.15)"
                                      : alert.actionSuggestions.action ===
                                        "sell"
                                      ? "rgba(255, 23, 68, 0.15)"
                                      : alert.actionSuggestions.action ===
                                        "watch"
                                      ? "rgba(245, 197, 24, 0.15)"
                                      : "rgba(113, 113, 122, 0.15)",
                                  color:
                                    alert.actionSuggestions.action === "buy"
                                      ? "#00E676"
                                      : alert.actionSuggestions.action ===
                                        "sell"
                                      ? "#FF1744"
                                      : alert.actionSuggestions.action ===
                                        "watch"
                                      ? "#F5C518"
                                      : "#71717a",
                                }}
                              >
                                {alert.actionSuggestions.action === "buy"
                                  ? lang === "ar"
                                    ? "📈 شراء"
                                    : "📈 Buy"
                                  : alert.actionSuggestions.action === "sell"
                                  ? lang === "ar"
                                    ? "📉 بيع"
                                    : "📉 Sell"
                                  : alert.actionSuggestions.action === "watch"
                                  ? lang === "ar"
                                    ? "👁 ترقب"
                                    : "👁 Watch"
                                  : lang === "ar"
                                  ? "⏳ انتظر"
                                  : "⏳ Wait"}
                              </span>
                            </div>
                          )}
                        </div>
                        {!alert.isRead && (
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: alert.color }}
                          />
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ============================================================================
// Alerts Bell Button
// ============================================================================

interface AlertsBellProps {
  onClick: () => void;
  lang?: "en" | "ar";
}

export function AlertsBell({ onClick, lang = "ar" }: AlertsBellProps) {
  const [unreadCount, setUnreadCount] = useState(0);
  const [hasNewAlert, setHasNewAlert] = useState(false);

  useEffect(() => {
    const manager = getAlertManager();
    setUnreadCount(manager.getUnreadCount());

    const unsubscribe = manager.addListener(() => {
      setUnreadCount(manager.getUnreadCount());
      setHasNewAlert(true);
      setTimeout(() => setHasNewAlert(false), 500);
    });

    return unsubscribe;
  }, []);

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      animate={hasNewAlert ? { scale: [1, 1.2, 1] } : {}}
      onClick={onClick}
      className="relative p-2 rounded-xl bg-zinc-800/50 hover:bg-zinc-800 transition-colors"
    >
      <Bell className="w-5 h-5 text-zinc-400" />
      {unreadCount > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 w-5 h-5 bg-[#FF1744] text-white text-[10px] font-bold rounded-full flex items-center justify-center"
        >
          {unreadCount > 9 ? "9+" : unreadCount}
        </motion.div>
      )}
    </motion.button>
  );
}

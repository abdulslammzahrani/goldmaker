/**
 * Smart Alerts System
 * نظام التنبيهات الذكية الصوتية والبصرية
 *
 * - تنبيهات صوتية (Web Audio API)
 * - تنبيهات عند الاقتراب من S/R
 * - تنبيهات Order Block
 * - تنبيهات Fibonacci levels
 */

// ============================================================================
// Types
// ============================================================================

export type AlertType =
  | "entry_signal"
  | "exit_signal"
  | "stop_loss"
  | "take_profit"
  | "sr_approach"
  | "sr_break"
  | "order_block"
  | "fvg"
  | "fibonacci"
  | "volume_spike"
  | "trend_change"
  | "price_target"
  | "trading_signal" // إشارة تداول من المحرك الذكي
  | "entry_opportunity" // فرصة دخول
  | "exit_warning"; // تحذير خروج

export type AlertPriority = "critical" | "high" | "medium" | "low";

export type AlertSound =
  | "success"
  | "warning"
  | "error"
  | "notification"
  | "ping"
  | "chime";

export interface ActionSuggestion {
  action: "buy" | "sell" | "watch" | "wait";
  entryPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
  reasoning: string;
  reasoningAr: string;
  riskLevel: "low" | "medium" | "high";
  riskRewardRatio?: number;
}

export interface SmartAlert {
  id: string;
  type: AlertType;
  priority: AlertPriority;
  title: string;
  titleAr: string;
  message: string;
  messageAr: string;
  simpleExplanation?: string;
  simpleExplanationAr?: string;
  detailedExplanation?: string;
  detailedExplanationAr?: string;
  actionSuggestions?: ActionSuggestion;
  priceLevel?: number;
  currentPrice?: number;
  timestamp: Date;
  sound: AlertSound;
  color: string;
  icon: string;
  isRead: boolean;
  expiresAt?: Date;
}

export interface AlertConfig {
  soundEnabled: boolean;
  soundVolume: number; // 0-1
  visualEnabled: boolean;
  vibrationEnabled: boolean;
  priorities: Record<AlertPriority, boolean>;
  types: Record<AlertType, boolean>;
}

// ============================================================================
// Default Configuration
// ============================================================================

export const DEFAULT_ALERT_CONFIG: AlertConfig = {
  soundEnabled: true,
  soundVolume: 0.5,
  visualEnabled: true,
  vibrationEnabled: true,
  priorities: {
    critical: true,
    high: true,
    medium: true,
    low: false,
  },
  types: {
    entry_signal: true,
    exit_signal: true,
    stop_loss: true,
    take_profit: true,
    sr_approach: true,
    sr_break: true,
    order_block: true,
    fvg: true,
    fibonacci: true,
    volume_spike: true,
    trend_change: true,
    price_target: true,
    trading_signal: true,
    entry_opportunity: true,
    exit_warning: true,
  },
};

// ============================================================================
// Audio Context & Sounds
// ============================================================================

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext)();
  }
  return audioContext;
}

/**
 * Generate alert sound using Web Audio API
 */
export function playAlertSound(sound: AlertSound, volume: number = 0.5): void {
  try {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    const now = ctx.currentTime;

    switch (sound) {
      case "success":
        // Rising two-tone
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(523.25, now); // C5
        oscillator.frequency.setValueAtTime(659.25, now + 0.1); // E5
        oscillator.frequency.setValueAtTime(783.99, now + 0.2); // G5
        gainNode.gain.setValueAtTime(volume * 0.3, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        oscillator.start(now);
        oscillator.stop(now + 0.4);
        break;

      case "warning":
        // Two quick beeps
        oscillator.type = "square";
        oscillator.frequency.setValueAtTime(800, now);
        gainNode.gain.setValueAtTime(volume * 0.2, now);
        gainNode.gain.setValueAtTime(0, now + 0.1);
        gainNode.gain.setValueAtTime(volume * 0.2, now + 0.15);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        oscillator.start(now);
        oscillator.stop(now + 0.3);
        break;

      case "error":
        // Descending tone
        oscillator.type = "sawtooth";
        oscillator.frequency.setValueAtTime(600, now);
        oscillator.frequency.exponentialRampToValueAtTime(200, now + 0.3);
        gainNode.gain.setValueAtTime(volume * 0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        oscillator.start(now);
        oscillator.stop(now + 0.35);
        break;

      case "notification":
        // Soft chime
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(880, now); // A5
        oscillator.frequency.setValueAtTime(1046.5, now + 0.1); // C6
        gainNode.gain.setValueAtTime(volume * 0.15, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        oscillator.start(now);
        oscillator.stop(now + 0.35);
        break;

      case "ping":
        // Quick ping
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(1200, now);
        gainNode.gain.setValueAtTime(volume * 0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        oscillator.start(now);
        oscillator.stop(now + 0.2);
        break;

      case "chime":
        // Soft bell
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(1318.5, now); // E6
        gainNode.gain.setValueAtTime(volume * 0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        oscillator.start(now);
        oscillator.stop(now + 0.55);
        break;
    }
  } catch (error) {
    console.warn("Audio playback failed:", error);
  }
}

/**
 * Trigger vibration if supported
 */
export function triggerVibration(pattern: number | number[] = 100): void {
  if ("vibrate" in navigator) {
    navigator.vibrate(pattern);
  }
}

// ============================================================================
// Alert Factory
// ============================================================================

const ALERT_CONFIGS: Record<
  AlertType,
  {
    sound: AlertSound;
    color: string;
    icon: string;
    defaultPriority: AlertPriority;
  }
> = {
  entry_signal: {
    sound: "success",
    color: "#00E676",
    icon: "🎯",
    defaultPriority: "high",
  },
  exit_signal: {
    sound: "notification",
    color: "#7C4DFF",
    icon: "🚪",
    defaultPriority: "high",
  },
  stop_loss: {
    sound: "error",
    color: "#FF1744",
    icon: "🛑",
    defaultPriority: "critical",
  },
  take_profit: {
    sound: "success",
    color: "#00E676",
    icon: "💰",
    defaultPriority: "high",
  },
  sr_approach: {
    sound: "ping",
    color: "#FFC107",
    icon: "⚠️",
    defaultPriority: "medium",
  },
  sr_break: {
    sound: "warning",
    color: "#FF9800",
    icon: "💥",
    defaultPriority: "high",
  },
  order_block: {
    sound: "notification",
    color: "#00BCD4",
    icon: "📦",
    defaultPriority: "medium",
  },
  fvg: { sound: "chime", color: "#00BCD4", icon: "📊", defaultPriority: "low" },
  fibonacci: {
    sound: "ping",
    color: "#F5C518",
    icon: "📐",
    defaultPriority: "medium",
  },
  volume_spike: {
    sound: "warning",
    color: "#FF9800",
    icon: "📈",
    defaultPriority: "medium",
  },
  trend_change: {
    sound: "notification",
    color: "#7C4DFF",
    icon: "🔄",
    defaultPriority: "high",
  },
  price_target: {
    sound: "success",
    color: "#00E676",
    icon: "🎯",
    defaultPriority: "high",
  },
  trading_signal: {
    sound: "success",
    color: "#00E676",
    icon: "🚀",
    defaultPriority: "critical",
  },
  entry_opportunity: {
    sound: "notification",
    color: "#F5C518",
    icon: "🎯",
    defaultPriority: "high",
  },
  exit_warning: {
    sound: "warning",
    color: "#FF9100",
    icon: "⚠️",
    defaultPriority: "high",
  },
};

/**
 * Create a smart alert
 */
export function createAlert(
  type: AlertType,
  title: string,
  titleAr: string,
  message: string,
  messageAr: string,
  options?: {
    priority?: AlertPriority;
    priceLevel?: number;
    currentPrice?: number;
    expiresIn?: number; // minutes
    simpleExplanation?: string;
    simpleExplanationAr?: string;
    detailedExplanation?: string;
    detailedExplanationAr?: string;
    actionSuggestions?: ActionSuggestion;
  }
): SmartAlert {
  const config = ALERT_CONFIGS[type];

  return {
    id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    priority: options?.priority || config.defaultPriority,
    title,
    titleAr,
    message,
    messageAr,
    simpleExplanation: options?.simpleExplanation,
    simpleExplanationAr: options?.simpleExplanationAr,
    detailedExplanation: options?.detailedExplanation,
    detailedExplanationAr: options?.detailedExplanationAr,
    actionSuggestions: options?.actionSuggestions,
    priceLevel: options?.priceLevel,
    currentPrice: options?.currentPrice,
    timestamp: new Date(),
    sound: config.sound,
    color: config.color,
    icon: config.icon,
    isRead: false,
    expiresAt: options?.expiresIn
      ? new Date(Date.now() + options.expiresIn * 60 * 1000)
      : undefined,
  };
}

// ============================================================================
// Alert Manager Class
// ============================================================================

type AlertCallback = (alert: SmartAlert) => void;

class AlertManager {
  private config: AlertConfig;
  private alerts: SmartAlert[] = [];
  private listeners: Set<AlertCallback> = new Set();
  private maxAlerts: number = 50;

  constructor(config: AlertConfig = DEFAULT_ALERT_CONFIG) {
    this.config = config;
  }

  /**
   * Update configuration
   */
  setConfig(config: Partial<AlertConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Get current configuration
   */
  getConfig(): AlertConfig {
    return { ...this.config };
  }

  /**
   * Add a listener for new alerts
   */
  addListener(callback: AlertCallback): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  /**
   * Trigger an alert
   */
  trigger(alert: SmartAlert): void {
    // Check if this alert type is enabled
    if (!this.config.types[alert.type]) return;

    // Check if this priority is enabled
    if (!this.config.priorities[alert.priority]) return;

    // Add to alerts list
    this.alerts.unshift(alert);

    // Trim if exceeding max
    if (this.alerts.length > this.maxAlerts) {
      this.alerts = this.alerts.slice(0, this.maxAlerts);
    }

    // Play sound if enabled
    if (this.config.soundEnabled) {
      playAlertSound(alert.sound, this.config.soundVolume);
    }

    // Trigger vibration for high priority
    if (
      this.config.vibrationEnabled &&
      (alert.priority === "critical" || alert.priority === "high")
    ) {
      triggerVibration(alert.priority === "critical" ? [100, 50, 100] : 100);
    }

    // Notify listeners
    this.listeners.forEach((callback) => callback(alert));
  }

  /**
   * Get all alerts
   */
  getAlerts(): SmartAlert[] {
    // Filter out expired alerts
    const now = new Date();
    this.alerts = this.alerts.filter((a) => !a.expiresAt || a.expiresAt > now);
    return [...this.alerts];
  }

  /**
   * Get unread alerts count
   */
  getUnreadCount(): number {
    return this.alerts.filter((a) => !a.isRead).length;
  }

  /**
   * Mark alert as read
   */
  markAsRead(alertId: string): void {
    const alert = this.alerts.find((a) => a.id === alertId);
    if (alert) {
      alert.isRead = true;
    }
  }

  /**
   * Mark all as read
   */
  markAllAsRead(): void {
    this.alerts.forEach((a) => (a.isRead = true));
  }

  /**
   * Clear all alerts
   */
  clearAll(): void {
    this.alerts = [];
  }

  /**
   * Remove a specific alert
   */
  remove(alertId: string): void {
    this.alerts = this.alerts.filter((a) => a.id !== alertId);
  }
}

// Singleton instance
let alertManagerInstance: AlertManager | null = null;

export function getAlertManager(): AlertManager {
  if (!alertManagerInstance) {
    alertManagerInstance = new AlertManager();
  }
  return alertManagerInstance;
}

// ============================================================================
// Alert Creation Helpers
// ============================================================================

export function alertEntrySignal(
  type: "buy" | "sell",
  price: number,
  confidence: number
): SmartAlert {
  const isBuy = type === "buy";
  return createAlert(
    "entry_signal",
    isBuy ? "Buy Signal Detected" : "Sell Signal Detected",
    isBuy ? "إشارة شراء" : "إشارة بيع",
    `${isBuy ? "Bullish" : "Bearish"} entry signal at $${price.toFixed(
      2
    )} with ${confidence}% confidence`,
    `إشارة ${isBuy ? "صعودية" : "هبوطية"} عند $${price.toFixed(
      2
    )} بثقة ${confidence}%`,
    {
      priceLevel: price,
      currentPrice: price,
      priority: confidence >= 80 ? "critical" : "high",
    }
  );
}

export function alertSRApproach(
  type: "support" | "resistance",
  level: number,
  currentPrice: number,
  distancePercent: number
): SmartAlert {
  const isSupport = type === "support";

  // حساب أسعار الدخول والوقف والهدف
  const entryPrice = isSupport ? level * 1.002 : level * 0.998;
  const stopLoss = isSupport ? level * 0.99 : level * 1.01;
  const takeProfit = isSupport ? level * 1.02 : level * 0.98;
  const riskRewardRatio =
    Math.abs(takeProfit - entryPrice) / Math.abs(entryPrice - stopLoss);

  return createAlert(
    "sr_approach",
    `Approaching ${isSupport ? "Support" : "Resistance"}`,
    `الاقتراب من ${isSupport ? "الدعم" : "المقاومة"}`,
    `Price ${distancePercent.toFixed(2)}% from ${type} at $${level.toFixed(2)}`,
    `السعر على بعد ${distancePercent.toFixed(2)}% من ${
      isSupport ? "الدعم" : "المقاومة"
    } عند $${level.toFixed(2)}`,
    {
      priceLevel: level,
      currentPrice,
      simpleExplanation: `Approaching ${type} at $${level.toFixed(2)}`,
      simpleExplanationAr: `يقترب من ${
        isSupport ? "الدعم" : "المقاومة"
      } - راقب ${isSupport ? "الارتداد صعوداً" : "الرفض هبوطاً"}`,
      actionSuggestions: {
        action: "watch",
        entryPrice: entryPrice,
        stopLoss: stopLoss,
        takeProfit: takeProfit,
        reasoning: `Wait for price to ${
          isSupport ? "bounce from support" : "reject from resistance"
        } at $${level.toFixed(2)} before entering.`,
        reasoningAr: `الإجراء المطلوب: ترقب

• راقب السعر عند وصوله ${isSupport ? "للدعم" : "للمقاومة"} $${level.toFixed(2)}
• انتظر ${isSupport ? "تأكيد الارتداد صعوداً" : "تأكيد الرفض هبوطاً"}
• بعد التأكيد، ${
          isSupport ? "ادخل صفقة شراء" : "ادخل صفقة بيع"
        } عند السعر المقترح`,
        riskLevel:
          riskRewardRatio > 2
            ? "low"
            : riskRewardRatio > 1.5
            ? "medium"
            : "high",
        riskRewardRatio: riskRewardRatio,
      },
    }
  );
}

export function alertSRBreak(
  type: "support" | "resistance",
  level: number,
  currentPrice: number
): SmartAlert {
  const isSupport = type === "support";
  const direction = isSupport ? "bearish" : "bullish";
  return createAlert(
    "sr_break",
    `${isSupport ? "Support" : "Resistance"} Broken!`,
    `كسر ${isSupport ? "الدعم" : "المقاومة"}!`,
    `Price broke ${type} at $${level.toFixed(2)} - ${direction} signal`,
    `السعر كسر ${isSupport ? "الدعم" : "المقاومة"} عند $${level.toFixed(
      2
    )} - إشارة ${isSupport ? "هبوطية" : "صعودية"}`,
    { priceLevel: level, currentPrice, priority: "high" }
  );
}

export function alertOrderBlock(
  type: "bullish" | "bearish",
  price: number,
  currentPrice: number
): SmartAlert {
  const isBullish = type === "bullish";

  // حساب أسعار الدخول والوقف والهدف
  const entryPrice = isBullish ? price * 1.002 : price * 0.998;
  const stopLoss = isBullish ? price * 0.99 : price * 1.01;
  const takeProfit = isBullish ? price * 1.025 : price * 0.975;
  const riskRewardRatio =
    Math.abs(takeProfit - entryPrice) / Math.abs(entryPrice - stopLoss);

  return createAlert(
    "order_block",
    `Testing ${isBullish ? "Bullish" : "Bearish"} Order Block`,
    `اختبار Order Block ${isBullish ? "صاعد" : "هابط"}`,
    `Price testing ${type} Order Block at $${price.toFixed(2)}`,
    `السعر يختبر Order Block ${
      isBullish ? "صاعد" : "هابط"
    } عند $${price.toFixed(2)}`,
    {
      priceLevel: price,
      currentPrice,
      simpleExplanation: `Testing ${type} Order Block at $${price.toFixed(2)}`,
      simpleExplanationAr: `مستوى مؤسسي - ${
        isBullish ? "راقب الارتداد للشراء" : "راقب الرفض للبيع"
      }`,
      actionSuggestions: {
        action: "watch",
        entryPrice: entryPrice,
        stopLoss: stopLoss,
        takeProfit: takeProfit,
        reasoning: `Wait for price reaction at ${type} Order Block. ${
          isBullish
            ? "Enter on bounce confirmation."
            : "Enter on rejection confirmation."
        }`,
        reasoningAr: `الإجراء المطلوب: ترقب ثم ${isBullish ? "شراء" : "بيع"}

• راقب رد فعل السعر عند Order Block $${price.toFixed(2)}
${
  isBullish
    ? "• إذا ارتد صعوداً، ادخل صفقة شراء"
    : "• إذا رفض وهبط، ادخل صفقة بيع"
}
• استخدم الأسعار المقترحة للدخول والوقف والهدف`,
        riskLevel:
          riskRewardRatio > 2
            ? "low"
            : riskRewardRatio > 1.5
            ? "medium"
            : "high",
        riskRewardRatio: riskRewardRatio,
      },
    }
  );
}

export function alertFibonacci(
  level: string,
  price: number,
  currentPrice: number,
  isGolden: boolean
): SmartAlert {
  // تحديد اتجاه الحركة المتوقعة بناءً على موقع السعر
  const isBullish = currentPrice < price;

  // حساب أسعار الدخول والوقف والهدف
  const entryPrice = isBullish ? price * 1.002 : price * 0.998;
  const stopLoss = isBullish ? price * 0.985 : price * 1.015;
  const takeProfit = isBullish ? price * 1.03 : price * 0.97;
  const riskRewardRatio =
    Math.abs(takeProfit - entryPrice) / Math.abs(entryPrice - stopLoss);

  // تحديد الإجراء بناءً على ما إذا كانت المنطقة ذهبية
  const action: "watch" | "buy" | "sell" = isGolden ? "watch" : "watch";

  return createAlert(
    "fibonacci",
    `At Fibonacci ${level}${isGolden ? " (Golden)" : ""}`,
    `عند فيبوناتشي ${level}${isGolden ? " (ذهبي)" : ""}`,
    `Price at ${level} Fibonacci level ($${price.toFixed(2)})${
      isGolden ? " - Key reversal zone" : ""
    }`,
    `السعر عند مستوى فيبوناتشي ${level} ($${price.toFixed(2)})${
      isGolden ? " - منطقة انعكاس رئيسية" : ""
    }`,
    {
      priceLevel: price,
      currentPrice,
      priority: isGolden ? "high" : "medium",
      simpleExplanation: `At Fibonacci ${level}${
        isGolden ? " (Golden Zone)" : ""
      }`,
      simpleExplanationAr: `${
        isGolden
          ? "المنطقة الذهبية - احتمال انعكاس عالي"
          : `مستوى فيبوناتشي ${level}`
      }`,
      actionSuggestions: {
        action: action,
        entryPrice: entryPrice,
        stopLoss: stopLoss,
        takeProfit: takeProfit,
        reasoning: `${
          isGolden ? "Golden Zone detected. " : ""
        }Wait for reversal confirmation at Fibonacci ${level} level.`,
        reasoningAr: `الإجراء المطلوب: ترقب${isGolden ? " (منطقة ذهبية!)" : ""}

• السعر عند مستوى فيبوناتشي ${level}
${
  isGolden ? "• هذه المنطقة الذهبية - احتمال انعكاس عالي\n" : ""
}• انتظر تأكيد ${isBullish ? "الارتداد صعوداً" : "الرفض هبوطاً"}
• بعد التأكيد، ادخل صفقة ${isBullish ? "شراء" : "بيع"} عند السعر المقترح`,
        riskLevel:
          isGolden && riskRewardRatio > 2
            ? "low"
            : riskRewardRatio > 1.5
            ? "medium"
            : "high",
        riskRewardRatio: riskRewardRatio,
      },
    }
  );
}

export function alertStopLoss(price: number, currentPrice: number): SmartAlert {
  return createAlert(
    "stop_loss",
    "Stop Loss Hit!",
    "تفعيل وقف الخسارة!",
    `Stop loss triggered at $${price.toFixed(2)}`,
    `تم تفعيل وقف الخسارة عند $${price.toFixed(2)}`,
    { priceLevel: price, currentPrice, priority: "critical" }
  );
}

export function alertTakeProfit(
  level: number,
  price: number,
  currentPrice: number
): SmartAlert {
  return createAlert(
    "take_profit",
    `Take Profit ${level} Reached!`,
    `تم بلوغ الهدف ${level}!`,
    `Take profit ${level} hit at $${price.toFixed(2)}`,
    `تم بلوغ الهدف ${level} عند $${price.toFixed(2)}`,
    { priceLevel: price, currentPrice, priority: "high" }
  );
}

export function alertTrendChange(
  newTrend: "bullish" | "bearish",
  currentPrice: number
): SmartAlert {
  const isBullish = newTrend === "bullish";
  return createAlert(
    "trend_change",
    `Trend Change: ${isBullish ? "Bullish" : "Bearish"}`,
    `تغير الاتجاه: ${isBullish ? "صعودي" : "هبوطي"}`,
    `Market structure changed to ${newTrend}`,
    `تغير هيكل السوق إلى ${isBullish ? "صعودي" : "هبوطي"}`,
    { currentPrice, priority: "high" }
  );
}

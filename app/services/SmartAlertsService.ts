/**
 * Smart Alerts Service
 * نظام التنبيهات الذكية
 */

import { NewsItem } from './NewsAnalysisService';
import { Decision } from './DecisionEngine';
import { PatternRecord } from './PatternDatabase';
import { ActionSuggestion } from './SmartAlertsSystem';
import { generateRecommendation, RecommendationInput, AdvancedRecommendation } from './RecommendationEngine';
import { TechnicalIndicators } from './TechnicalAnalysisService';

export interface SmartAlert {
  id: string;
  type: 'decision' | 'news' | 'pattern' | 'price' | 'risk';
  priority: 'critical' | 'high' | 'medium' | 'low';

  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;

  // القرار المقترح
  suggestedAction?: Decision;

  // البيانات الداعمة
  relatedNews?: NewsItem[];
  relatedPatterns?: PatternRecord[];

  // التوقيت
  createdAt: Date;
  expiresAt: Date;

  // الحالة
  status: 'active' | 'acknowledged' | 'expired' | 'executed';

  // بيانات إضافية
  metadata?: {
    price?: number;
    impact?: number;
    confidence?: number;
    [key: string]: any;
  };
}

/**
 * خدمة التنبيهات الذكية
 */
export class SmartAlertsService {
  private alerts: Map<string, SmartAlert> = new Map();
  private maxAlerts: number = 50;
  private listeners: Set<(alert: SmartAlert) => void> = new Set();

  /**
   * إضافة مستمع للتنبيهات
   */
  addListener(listener: (alert: SmartAlert) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * إنشاء تنبيه من قرار
   */
  createDecisionAlert(decision: Decision): SmartAlert {
    const priority: SmartAlert['priority'] =
      decision.urgency === 'immediate'
        ? 'critical'
        : decision.urgency === 'soon'
        ? 'high'
        : decision.confidence > 80
        ? 'high'
        : 'medium';

    const alert: SmartAlert = {
      id: `alert-${decision.id}`,
      type: 'decision',
      priority,
      title: `Trading Decision: ${decision.action}`,
      titleAr: `قرار تداول: ${decision.action === 'STRONG_BUY' ? 'شراء قوي' : decision.action === 'BUY' ? 'شراء' : decision.action === 'SELL' ? 'بيع' : decision.action === 'STRONG_SELL' ? 'بيع قوي' : 'انتظار'}`,
      description: `${decision.primaryReason}. Confidence: ${decision.confidence}%`,
      descriptionAr: `${decision.primaryReasonAr}. الثقة: ${decision.confidence}%`,
      suggestedAction: decision,
      relatedNews: decision.relatedNews,
      relatedPatterns: decision.relatedPatterns,
      createdAt: new Date(),
      expiresAt: decision.expiresAt,
      status: 'active',
      metadata: {
        confidence: decision.confidence,
        entryPrice: decision.entryPrice,
        targetPrice: decision.targetPrice,
        stopLoss: decision.stopLoss,
        riskRewardRatio: decision.riskRewardRatio,
      },
    };

    this.addAlert(alert);
    return alert;
  }

  /**
   * إنشاء تنبيه من خبر
   */
  createNewsAlert(
    news: NewsItem,
    impact: number,
    confidence: number
  ): SmartAlert | null {
    // Only create alert for high-impact news
    if (Math.abs(impact) < 10 && confidence < 70) {
      return null;
    }

    const priority: SmartAlert['priority'] =
      impact > 30 || confidence > 85
        ? 'critical'
        : impact > 15 || confidence > 75
        ? 'high'
        : 'medium';

    const direction = impact > 0 ? 'صعودي' : 'هبوطي';
    const impactText = Math.abs(impact).toFixed(2);

    const alert: SmartAlert = {
      id: `alert-news-${news.id}`,
      type: 'news',
      priority,
      title: `High Impact News: ${news.title}`,
      titleAr: `خبر عالي التأثير: ${news.titleAr}`,
      description: `Expected ${impact > 0 ? 'positive' : 'negative'} impact: $${impactText}. Confidence: ${confidence}%`,
      descriptionAr: `تأثير ${direction} متوقع: $${impactText}. الثقة: ${confidence}%`,
      relatedNews: [news],
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours
      status: 'active',
      metadata: {
        impact,
        confidence,
        category: news.category,
        sentiment: news.sentiment,
      },
    };

    this.addAlert(alert);
    return alert;
  }

  /**
   * إنشاء تنبيه من نمط
   */
  createPatternAlert(
    pattern: PatternRecord,
    matchedPatterns: PatternRecord[]
  ): SmartAlert | null {
    // Only create alert for high-confidence patterns
    if ((pattern.accuracy || 0) < 70) {
      return null;
    }

    const priority: SmartAlert['priority'] =
      (pattern.accuracy || 0) > 85 && matchedPatterns.length >= 3
        ? 'high'
        : 'medium';

    const alert: SmartAlert = {
      id: `alert-pattern-${pattern.id}`,
      type: 'pattern',
      priority,
      title: `Pattern Match: ${pattern.category} - ${pattern.sentiment}`,
      titleAr: `نمط متطابق: ${pattern.category} - ${pattern.sentiment}`,
      description: `Historical pattern detected with ${pattern.accuracy}% accuracy. Expected impact: $${pattern.predictedImpact.toFixed(2)}`,
      descriptionAr: `تم اكتشاف نمط تاريخي بدقة ${pattern.accuracy}%. التأثير المتوقع: $${pattern.predictedImpact.toFixed(2)}`,
      relatedPatterns: matchedPatterns,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + pattern.predictedTimeToImpact * 60 * 1000),
      status: 'active',
      metadata: {
        accuracy: pattern.accuracy,
        predictedImpact: pattern.predictedImpact,
        predictedTimeToImpact: pattern.predictedTimeToImpact,
      },
    };

    this.addAlert(alert);
    return alert;
  }

  /**
   * إنشاء تنبيه سعري
   */
  createPriceAlert(
    currentPrice: number,
    targetPrice: number,
    direction: 'up' | 'down',
    reason: string,
    reasonAr: string
  ): SmartAlert {
    const priceDiff = Math.abs(targetPrice - currentPrice);
    const priority: SmartAlert['priority'] = priceDiff > 50 ? 'high' : 'medium';

    const alert: SmartAlert = {
      id: `alert-price-${Date.now()}`,
      type: 'price',
      priority,
      title: `Price Alert: ${direction === 'up' ? 'Target Reached' : 'Support Broken'}`,
      titleAr: `تنبيه سعري: ${direction === 'up' ? 'تم الوصول للهدف' : 'كسر الدعم'}`,
      description: `${reason}. Current: $${currentPrice.toFixed(2)}, Target: $${targetPrice.toFixed(2)}`,
      descriptionAr: `${reasonAr}. الحالي: $${currentPrice.toFixed(2)}, الهدف: $${targetPrice.toFixed(2)}`,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      status: 'active',
      metadata: {
        price: currentPrice,
        targetPrice,
        direction,
      },
    };

    this.addAlert(alert);
    return alert;
  }

  /**
   * إنشاء تنبيه مخاطر
   */
  createRiskAlert(
    riskLevel: 'low' | 'medium' | 'high' | 'extreme',
    reason: string,
    reasonAr: string,
    recommendations?: string[]
  ): SmartAlert {
    const priority: SmartAlert['priority'] =
      riskLevel === 'extreme'
        ? 'critical'
        : riskLevel === 'high'
        ? 'high'
        : 'medium';

    const alert: SmartAlert = {
      id: `alert-risk-${Date.now()}`,
      type: 'risk',
      priority,
      title: `Risk Alert: ${riskLevel.toUpperCase()} Risk Detected`,
      titleAr: `تنبيه مخاطر: تم اكتشاف مخاطر ${riskLevel === 'extreme' ? 'عالية جداً' : riskLevel === 'high' ? 'عالية' : riskLevel === 'medium' ? 'متوسطة' : 'منخفضة'}`,
      description: reason,
      descriptionAr: reasonAr,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours
      status: 'active',
      metadata: {
        riskLevel,
        recommendations,
      },
    };

    this.addAlert(alert);
    return alert;
  }

  /**
   * إضافة تنبيه
   */
  private addAlert(alert: SmartAlert): void {
    // Check if alert already exists
    if (this.alerts.has(alert.id)) {
      return;
    }

    // Limit total alerts
    if (this.alerts.size >= this.maxAlerts) {
      // Remove oldest low-priority alert
      const sortedAlerts = Array.from(this.alerts.values()).sort((a, b) => {
        const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      });

      const oldestLowPriority = sortedAlerts
        .reverse()
        .find((a) => a.priority === 'low' || a.priority === 'medium');
      if (oldestLowPriority) {
        this.alerts.delete(oldestLowPriority.id);
      } else {
        // Remove oldest alert
        const oldest = sortedAlerts[sortedAlerts.length - 1];
        this.alerts.delete(oldest.id);
      }
    }

    this.alerts.set(alert.id, alert);

    // Notify listeners
    this.listeners.forEach((listener) => {
      try {
        listener(alert);
      } catch (error) {
        console.error('Error in alert listener:', error);
      }
    });
  }

  /**
   * الحصول على جميع التنبيهات النشطة
   */
  getActiveAlerts(): SmartAlert[] {
    const now = new Date();
    return Array.from(this.alerts.values())
      .filter((alert) => {
        if (alert.status !== 'active') return false;
        if (alert.expiresAt < now) {
          alert.status = 'expired';
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        if (priorityOrder[b.priority] !== priorityOrder[a.priority]) {
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        }
        return b.createdAt.getTime() - a.createdAt.getTime();
      });
  }

  /**
   * الحصول على تنبيهات حسب الأولوية
   */
  getAlertsByPriority(priority: SmartAlert['priority']): SmartAlert[] {
    return this.getActiveAlerts().filter((alert) => alert.priority === priority);
  }

  /**
   * الحصول على تنبيهات حسب النوع
   */
  getAlertsByType(type: SmartAlert['type']): SmartAlert[] {
    return this.getActiveAlerts().filter((alert) => alert.type === type);
  }

  /**
   * تحديث حالة التنبيه
   */
  updateAlertStatus(alertId: string, status: SmartAlert['status']): void {
    const alert = this.alerts.get(alertId);
    if (alert) {
      alert.status = status;
      this.alerts.set(alertId, alert);
    }
  }

  /**
   * حذف تنبيه
   */
  removeAlert(alertId: string): void {
    this.alerts.delete(alertId);
  }

  /**
   * مسح التنبيهات المنتهية
   */
  clearExpiredAlerts(): void {
    const now = new Date();
    Array.from(this.alerts.entries()).forEach(([id, alert]) => {
      if (alert.expiresAt < now || alert.status === 'expired') {
        this.alerts.delete(id);
      }
    });
  }

  /**
   * الحصول على إحصائيات
   */
  getStats(): {
    total: number;
    active: number;
    byPriority: Record<SmartAlert['priority'], number>;
    byType: Record<SmartAlert['type'], number>;
  } {
    const active = this.getActiveAlerts();
    const byPriority: Record<SmartAlert['priority'], number> = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };
    const byType: Record<SmartAlert['type'], number> = {
      decision: 0,
      news: 0,
      pattern: 0,
      price: 0,
      risk: 0,
    };

    active.forEach((alert) => {
      byPriority[alert.priority]++;
      byType[alert.type]++;
    });

    return {
      total: this.alerts.size,
      active: active.length,
      byPriority,
      byType,
    };
  }

  /**
   * توليد مقترحات إجراءات من توصية متقدمة
   */
  generateActionSuggestionsFromRecommendation(
    recommendation: AdvancedRecommendation
  ): ActionSuggestion {
    const action = recommendation.action === 'BUY' || recommendation.action === 'STRONG_BUY' 
      ? 'buy' 
      : recommendation.action === 'SELL' || recommendation.action === 'STRONG_SELL'
      ? 'sell'
      : 'wait';

    return {
      action,
      entryPrice: recommendation.entryPrice,
      stopLoss: recommendation.stopLoss,
      takeProfit: recommendation.targetPrice,
      reasoning: recommendation.reasons.join('. '),
      reasoningAr: recommendation.reasonsAr.join('. '),
      riskLevel: recommendation.riskLevel === 'extreme' ? 'high' : recommendation.riskLevel,
      riskRewardRatio: recommendation.riskRewardRatio,
    };
  }

  /**
   * توليد مقترحات إجراءات بناءً على السعر والمستويات الفنية
   */
  generateActionSuggestions(
    currentPrice: number,
    priceLevel: number,
    type: 'support' | 'resistance' | 'fibonacci' | 'order_block',
    direction: 'bullish' | 'bearish' | 'neutral',
    technicalIndicators?: TechnicalIndicators
  ): ActionSuggestion {
    let action: ActionSuggestion['action'] = 'watch';
    let entryPrice: number | undefined;
    let stopLoss: number | undefined;
    let takeProfit: number | undefined;
    let reasoning = '';
    let reasoningAr = '';
    let riskLevel: ActionSuggestion['riskLevel'] = 'medium';
    let riskRewardRatio: number | undefined;

    if (type === 'support' && direction === 'bullish') {
      action = 'watch';
      entryPrice = priceLevel * 1.001; // Slightly above support for confirmation
      stopLoss = priceLevel * 0.998; // Below support
      
      // Calculate target based on resistance or default
      if (technicalIndicators?.supportResistance?.resistance && technicalIndicators.supportResistance.resistance.length > 0) {
        takeProfit = technicalIndicators.supportResistance.resistance[0];
      } else {
        takeProfit = currentPrice * 1.015; // 1.5% default target
      }

      const risk = entryPrice - stopLoss;
      const reward = takeProfit - entryPrice;
      riskRewardRatio = reward > 0 && risk > 0 ? reward / risk : 1;

      reasoning = `Wait for price to bounce from support at $${priceLevel.toFixed(2)} before entering. Entry after confirmation.`;
      reasoningAr = `الإجراء: ترقب

• راقب السعر عند وصوله لمستوى الدعم $${priceLevel.toFixed(2)}
• انتظر تأكيد الارتداد (ارتفاع السعر بعد لمس الدعم)
• بعد التأكيد، يمكنك الدخول في صفقة شراء عند السعر المقترح`;
      riskLevel = riskRewardRatio > 2 ? 'low' : riskRewardRatio > 1.5 ? 'medium' : 'high';
    } else if (type === 'resistance' && direction === 'bearish') {
      action = 'watch';
      entryPrice = priceLevel * 0.999; // Slightly below resistance for confirmation
      stopLoss = priceLevel * 1.002; // Above resistance
      
      // Calculate target based on support or default
      if (technicalIndicators?.supportResistance?.support && technicalIndicators.supportResistance.support.length > 0) {
        takeProfit = technicalIndicators.supportResistance.support[0];
      } else {
        takeProfit = currentPrice * 0.985; // 1.5% default target
      }

      const risk = stopLoss - entryPrice;
      const reward = entryPrice - takeProfit;
      riskRewardRatio = reward > 0 && risk > 0 ? reward / risk : 1;

      reasoning = `Wait for price to reject from resistance at $${priceLevel.toFixed(2)} before entering. Entry after confirmation.`;
      reasoningAr = `الإجراء: ترقب

• راقب السعر عند وصوله لمستوى المقاومة $${priceLevel.toFixed(2)}
• انتظر تأكيد الرفض (هبوط السعر بعد لمس المقاومة)
• بعد التأكيد، يمكنك الدخول في صفقة بيع عند السعر المقترح`;
      riskLevel = riskRewardRatio > 2 ? 'low' : riskRewardRatio > 1.5 ? 'medium' : 'high';
    } else if (type === 'order_block') {
      action = direction === 'bullish' ? 'buy' : 'sell';
      entryPrice = priceLevel * (direction === 'bullish' ? 1.001 : 0.999);
      stopLoss = priceLevel * (direction === 'bullish' ? 0.998 : 1.002);
      takeProfit = priceLevel * (direction === 'bullish' ? 1.02 : 0.98);

      const risk = Math.abs(entryPrice - stopLoss);
      const reward = Math.abs(takeProfit - entryPrice);
      riskRewardRatio = reward > 0 && risk > 0 ? reward / risk : 1;

      reasoning = `${direction === 'bullish' ? 'Buy' : 'Sell'} at Order Block reaction. ${direction === 'bullish' ? 'Enter on bounce confirmation.' : 'Enter on rejection confirmation.'}`;
      reasoningAr = `الإجراء: ترقب ثم ${direction === 'bullish' ? 'شراء' : 'بيع'}

• راقب رد فعل السعر عند Order Block $${priceLevel.toFixed(2)}
${direction === 'bullish' 
  ? '• إذا ارتد السعر صعوداً، هذه إشارة شراء قوية' 
  : '• إذا رفض السعر وبدأ بالهبوط، هذه إشارة بيع قوية'}
• انتظر تأكيد الحركة قبل الدخول
• بعد التأكيد، ادخل في صفقة ${direction === 'bullish' ? 'شراء' : 'بيع'} عند السعر المقترح`;
      riskLevel = riskRewardRatio > 2 ? 'low' : riskRewardRatio > 1.5 ? 'medium' : 'high';
    } else if (type === 'fibonacci') {
      action = direction === 'bullish' ? 'buy' : direction === 'bearish' ? 'sell' : 'watch';
      entryPrice = currentPrice;
      stopLoss = priceLevel * (direction === 'bullish' ? 0.998 : 1.002);
      takeProfit = priceLevel * (direction === 'bullish' ? 1.02 : 0.98);

      const risk = Math.abs(entryPrice - stopLoss);
      const reward = Math.abs(takeProfit - entryPrice);
      riskRewardRatio = reward > 0 && risk > 0 ? reward / risk : 1;

      reasoning = `${direction === 'bullish' ? 'Buy' : direction === 'bearish' ? 'Sell' : 'Watch'} in Fibonacci zone. This is a high-probability reversal area.`;
      reasoningAr = `الإجراء: ${direction === 'bullish' ? 'ترقب ثم شراء' : direction === 'bearish' ? 'ترقب ثم بيع' : 'ترقب'}

• السعر في منطقة فيبوناتشي الذهبية (50-61.8%)
• هذه أهم منطقة انعكاس في التحليل الفني
${direction === 'bullish' 
  ? '• إذا تأكد الانعكاس الصعودي، ادخل في صفقة شراء' 
  : direction === 'bearish'
  ? '• إذا تأكد الانعكاس الهبوطي، ادخل في صفقة بيع'
  : '• راقب حركة السعر وانتظر تأكيد الانعكاس'}
• استخدم الأسعار المقترحة أدناه للدخول والوقف والهدف`;
      riskLevel = riskRewardRatio > 2 ? 'low' : riskRewardRatio > 1.5 ? 'medium' : 'high';
    } else {
      action = 'wait';
      reasoning = 'Mixed signals - wait for confirmation';
      reasoningAr = 'إشارات مختلطة - انتظر التأكيد';
    }

    return {
      action,
      entryPrice,
      stopLoss,
      takeProfit,
      reasoning,
      reasoningAr,
      riskLevel,
      riskRewardRatio,
    };
  }
}

// Singleton instance
let smartAlertsInstance: SmartAlertsService | null = null;

/**
 * الحصول على instance خدمة التنبيهات
 */
export function getSmartAlertsService(): SmartAlertsService {
  if (!smartAlertsInstance) {
    smartAlertsInstance = new SmartAlertsService();
  }
  return smartAlertsInstance;
}






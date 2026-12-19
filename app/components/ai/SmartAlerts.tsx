import { motion, AnimatePresence } from 'motion/react';
import { Bell, TrendingUp, Brain, Activity, Target, Newspaper, Fish } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNews } from '../../contexts/NewsContext';

interface Alert {
  id: string;
  type: 'pattern' | 'sentiment' | 'volume' | 'level' | 'news' | 'whale';
  title: string;
  description: string;
  priority: 'critical' | 'high' | 'medium';
  timestamp: Date;
  enabled: boolean;
  color: string;
}

export function SmartAlerts() {
  const { news, newsAnalysis, getNewsAnalysis } = useNews();
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const [alertSettings, setAlertSettings] = useState({
    pattern: true,
    sentiment: true,
    volume: true,
    level: false,
    news: true,
    whale: true,
  });

  const toggleAlert = (id: string) => {
    setAlerts(prev =>
      prev.map(alert => (alert.id === id ? { ...alert, enabled: !alert.enabled } : alert))
    );
  };

  const toggleAlertType = (type: keyof typeof alertSettings) => {
    setAlertSettings(prev => ({ ...prev, [type]: !prev[type] }));
  };

  const getIcon = (type: Alert['type']) => {
    switch (type) {
      case 'pattern':
        return TrendingUp;
      case 'sentiment':
        return Brain;
      case 'volume':
        return Activity;
      case 'level':
        return Target;
      case 'news':
        return Newspaper;
      case 'whale':
        return Fish;
    }
  };

  const getPriorityColor = (priority: Alert['priority']) => {
    switch (priority) {
      case 'critical':
        return '#FF1744';
      case 'high':
        return '#F5C518';
      case 'medium':
        return '#7C4DFF';
    }
  };

  const getPriorityLabel = (priority: Alert['priority']) => {
    switch (priority) {
      case 'critical':
        return 'حرج';
      case 'high':
        return 'مرتفع';
      case 'medium':
        return 'متوسط';
    }
  };

  const getTimeAgo = (date: Date) => {
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
    if (minutes < 1) return 'الآن';
    if (minutes < 60) return `منذ ${minutes} دقيقة`;
    const hours = Math.floor(minutes / 60);
    return `منذ ${hours} ساعة`;
  };

  // Auto-generate alerts from news
  useEffect(() => {
    if (!news || news.length === 0) return;

    setAlerts(prev => {
      const existingIds = new Set(prev.map(a => a.id));
      const newAlerts: Alert[] = [];
      
      // Check for high-impact news
      news.forEach(item => {
        const analysis = getNewsAnalysis(item.id);
        if (analysis && analysis.impactScore > 75 && !existingIds.has(`news-${item.id}`)) {
          newAlerts.push({
            id: `news-${item.id}`,
            type: 'news',
            title: `خبر عاجل: ${item.titleAr}`,
            description: `تأثير عالي متوقع: ${analysis.priceImpact > 0 ? '+' : ''}$${analysis.priceImpact.toFixed(2)} خلال ${analysis.timeToImpact} دقيقة`,
            priority: analysis.impactScore > 85 ? 'critical' : 'high',
            timestamp: item.timestamp,
            enabled: true,
            color: analysis.sentimentScore > 60 ? '#00E676' : analysis.sentimentScore < 40 ? '#FF1744' : '#F5C518',
          });
        }
      });

      // Add sentiment change alerts
      if (newsAnalysis) {
        const sentimentChange = newsAnalysis.averageSentiment;
        if ((sentimentChange > 70 || sentimentChange < 30) && !existingIds.has('sentiment-extreme')) {
          newAlerts.push({
            id: 'sentiment-extreme',
            type: 'sentiment',
            title: 'تغير شديد في المشاعر',
            description: `المعنويات العامة: ${sentimentChange}% (${sentimentChange > 70 ? 'صعودي قوي' : 'هبوطي قوي'})`,
            priority: 'high',
            timestamp: new Date(),
            enabled: true,
            color: sentimentChange > 70 ? '#00E676' : '#FF1744',
          });
        }
      }

      if (newAlerts.length > 0) {
        return [...newAlerts, ...prev].slice(0, 20); // Keep max 20 alerts
      }
      return prev;
    });
  }, [news, newsAnalysis, getNewsAnalysis]);

  const enabledAlerts = alerts.filter(a => a.enabled);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 h-px bg-zinc-800" />
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#FF1744]" />
          <span className="text-xs font-mono text-zinc-500 tracking-wider">
            التنبيهات الذكية
          </span>
        </div>
        <div className="flex-1 h-px bg-zinc-800" />
      </div>

      {/* Active Alerts Count */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4 mb-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm text-zinc-400">التنبيهات النشطة</span>
          <motion.span
            key={enabledAlerts.length}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            className="font-mono text-2xl font-bold text-[#FF1744]"
          >
            {enabledAlerts.length}
          </motion.span>
        </div>
      </motion.div>

      {/* Alert Settings */}
      <div className="bg-zinc-900/30 backdrop-blur-sm border border-zinc-800/50 rounded-lg p-4 mb-3">
        <div className="text-xs font-mono text-zinc-500 mb-3">إعدادات التنبيهات</div>
        <div className="space-y-2">
          {Object.entries(alertSettings).map(([key, value]) => {
            const Icon = getIcon(key as Alert['type']);
            const label = alerts.find(a => a.type === key)?.title || key;
            return (
              <div key={key} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-zinc-600" />
                  <span className="text-sm text-zinc-400">{label}</span>
                </div>
                <button
                  onClick={() => toggleAlertType(key as keyof typeof alertSettings)}
                  className={`w-11 h-6 rounded-full transition-all ${
                    value ? 'bg-[#00E676]' : 'bg-zinc-700'
                  }`}
                >
                  <motion.div
                    animate={{ x: value ? 20 : 2 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="w-5 h-5 bg-white rounded-full"
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-2">
        <AnimatePresence>
          {alerts.map((alert, idx) => {
            const Icon = getIcon(alert.type);
            const priorityColor = getPriorityColor(alert.priority);

            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: idx * 0.05 }}
                className={`bg-zinc-900/30 backdrop-blur-sm border rounded-lg p-3 ${
                  alert.enabled ? 'border-zinc-700' : 'border-zinc-800/50 opacity-50'
                }`}
              >
                <div className="flex items-start gap-3 mb-2">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${alert.color}15` }}
                  >
                    <Icon className="w-4 h-4" style={{ color: alert.color }} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-bold text-sm text-white">{alert.title}</h4>
                      <button
                        onClick={() => toggleAlert(alert.id)}
                        className={`w-8 h-5 rounded-full transition-all flex-shrink-0 ${
                          alert.enabled ? 'bg-[#00E676]' : 'bg-zinc-700'
                        }`}
                      >
                        <motion.div
                          animate={{ x: alert.enabled ? 14 : 2 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          className="w-4 h-4 bg-white rounded-full"
                        />
                      </button>
                    </div>

                    <p className="text-xs text-zinc-400 mb-2">{alert.description}</p>

                    <div className="flex items-center gap-2">
                      <span
                        className="text-xs font-mono font-bold px-2 py-0.5 rounded"
                        style={{
                          backgroundColor: `${priorityColor}15`,
                          color: priorityColor,
                        }}
                      >
                        {getPriorityLabel(alert.priority)}
                      </span>
                      <span className="text-xs text-zinc-600 font-mono">
                        {getTimeAgo(alert.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
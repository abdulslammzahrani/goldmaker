import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  Plus, 
  DollarSign, 
  Activity, 
  Newspaper, 
  Smartphone,
  Target,
  TrendingUp,
  TrendingDown,
  X,
  Check,
  ChevronRight
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

type AlertCategory = 'price' | 'indicator' | 'news' | 'push';

interface PriceAlert {
  id: string;
  type: 'above' | 'below';
  price: number;
  enabled: boolean;
  triggered: boolean;
  createdAt: Date;
}

interface IndicatorAlert {
  id: string;
  indicator: 'RSI' | 'MACD' | 'MA' | 'Stochastic';
  condition: string;
  value: number;
  enabled: boolean;
  triggered: boolean;
  createdAt: Date;
}

interface NewsAlert {
  id: string;
  category: 'الفيدرالي' | 'حرب' | 'اقتصاد' | 'بنوك مركزية';
  priority: 'critical' | 'high' | 'medium';
  enabled: boolean;
  count: number;
}

export function AlertsNotifications() {
  const [activeCategory, setActiveCategory] = useState<AlertCategory>('price');
  const [showAddPriceAlert, setShowAddPriceAlert] = useState(false);
  const [showAddIndicatorAlert, setShowAddIndicatorAlert] = useState(false);
  const [currentPrice] = useState(2048.75);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  // Price Alerts
  const [priceAlerts, setPriceAlerts] = useState<PriceAlert[]>([
    {
      id: '1',
      type: 'above',
      price: 2100,
      enabled: true,
      triggered: false,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
      id: '2',
      type: 'below',
      price: 2000,
      enabled: true,
      triggered: false,
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    },
    {
      id: '3',
      type: 'above',
      price: 2075,
      enabled: false,
      triggered: true,
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
  ]);

  // Indicator Alerts
  const [indicatorAlerts, setIndicatorAlerts] = useState<IndicatorAlert[]>([
    {
      id: '1',
      indicator: 'RSI',
      condition: 'أعلى من',
      value: 70,
      enabled: true,
      triggered: false,
      createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    },
    {
      id: '2',
      indicator: 'RSI',
      condition: 'أقل من',
      value: 30,
      enabled: true,
      triggered: false,
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    },
    {
      id: '3',
      indicator: 'MACD',
      condition: 'تقاطع صعودي',
      value: 0,
      enabled: true,
      triggered: false,
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    },
  ]);

  // News Alerts
  const [newsAlerts, setNewsAlerts] = useState<NewsAlert[]>([
    {
      id: '1',
      category: 'الفيدرالي',
      priority: 'critical',
      enabled: true,
      count: 3,
    },
    {
      id: '2',
      category: 'حرب',
      priority: 'high',
      enabled: true,
      count: 7,
    },
    {
      id: '3',
      category: 'اقتصاد',
      priority: 'medium',
      enabled: false,
      count: 12,
    },
    {
      id: '4',
      category: 'بنوك مركزية',
      priority: 'high',
      enabled: true,
      count: 5,
    },
  ]);

  // Check notification permission on mount
  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
      setNotificationsEnabled(Notification.permission === 'granted');
    }
  }, []);

  // Request notification permission
  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      toast.error('المتصفح لا يدعم الإشعارات');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      
      if (permission === 'granted') {
        setNotificationsEnabled(true);
        toast.success('تم تفعيل الإشعارات بنجاح!');
        
        // Send test notification
        new Notification('Maker AI', {
          body: 'تم تفعيل الإشعارات بنجاح! ستصلك التنبيهات الهامة.',
          icon: '/icon-192.png',
          badge: '/icon-192.png',
          tag: 'test-notification',
        });
      } else {
        toast.error('تم رفض إذن الإشعارات');
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      toast.error('حدث خطأ في طلب الإشعارات');
    }
  };

  // Toggle price alert
  const togglePriceAlert = (id: string) => {
    setPriceAlerts(prev =>
      prev.map(alert =>
        alert.id === id ? { ...alert, enabled: !alert.enabled } : alert
      )
    );
  };

  // Delete price alert
  const deletePriceAlert = (id: string) => {
    setPriceAlerts(prev => prev.filter(alert => alert.id !== id));
    toast.success('تم حذف التنبيه');
  };

  // Add price alert
  const addPriceAlert = (type: 'above' | 'below', price: number) => {
    const newAlert: PriceAlert = {
      id: Date.now().toString(),
      type,
      price,
      enabled: true,
      triggered: false,
      createdAt: new Date(),
    };
    setPriceAlerts(prev => [newAlert, ...prev]);
    setShowAddPriceAlert(false);
    toast.success(`تم إضافة تنبيه ${type === 'above' ? 'أعلى من' : 'أقل من'} $${price}`);
  };

  // Toggle indicator alert
  const toggleIndicatorAlert = (id: string) => {
    setIndicatorAlerts(prev =>
      prev.map(alert =>
        alert.id === id ? { ...alert, enabled: !alert.enabled } : alert
      )
    );
  };

  // Delete indicator alert
  const deleteIndicatorAlert = (id: string) => {
    setIndicatorAlerts(prev => prev.filter(alert => alert.id !== id));
    toast.success('تم حذف التنبيه');
  };

  // Toggle news alert
  const toggleNewsAlert = (id: string) => {
    setNewsAlerts(prev =>
      prev.map(alert =>
        alert.id === id ? { ...alert, enabled: !alert.enabled } : alert
      )
    );
  };

  const categories = [
    {
      id: 'price' as const,
      label: 'السعر',
      icon: DollarSign,
      color: '#F5C518',
      count: priceAlerts.filter(a => a.enabled).length,
    },
    {
      id: 'indicator' as const,
      label: 'المؤشرات',
      icon: Activity,
      color: '#7C4DFF',
      count: indicatorAlerts.filter(a => a.enabled).length,
    },
    {
      id: 'news' as const,
      label: 'الأخبار',
      icon: Newspaper,
      color: '#00E676',
      count: newsAlerts.filter(a => a.enabled).length,
    },
    {
      id: 'push' as const,
      label: 'الإشعارات',
      icon: Smartphone,
      color: '#FF1744',
      count: notificationsEnabled ? 1 : 0,
    },
  ];

  const getTimeAgo = (date: Date) => {
    const hours = Math.floor((Date.now() - date.getTime()) / 3600000);
    if (hours < 1) return 'منذ دقائق';
    if (hours < 24) return `منذ ${hours} ساعة`;
    const days = Math.floor(hours / 24);
    return `منذ ${days} يوم`;
  };

  const getPriorityColor = (priority: NewsAlert['priority']) => {
    switch (priority) {
      case 'critical':
        return '#FF1744';
      case 'high':
        return '#F5C518';
      case 'medium':
        return '#7C4DFF';
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#FF1744]" />
            <h2 className="text-lg font-bold">التنبيهات والإشعارات</h2>
          </div>
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="px-3 py-1 bg-[#FF1744]/10 border border-[#FF1744]/30 rounded-full"
          >
            <span className="text-xs font-mono font-bold text-[#FF1744]">
              {priceAlerts.filter(a => a.enabled).length + 
               indicatorAlerts.filter(a => a.enabled).length + 
               newsAlerts.filter(a => a.enabled).length} نشط
            </span>
          </motion.div>
        </div>
        <p className="text-xs text-zinc-500 font-mono">
          إدارة التنبيهات والإشعارات الفورية
        </p>
      </div>

      {/* Categories */}
      <div className="grid grid-cols-4 gap-2 mb-5">
        {categories.map((cat, idx) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;

          return (
            <motion.button
              key={cat.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => setActiveCategory(cat.id)}
              className={`relative py-3 rounded-lg transition-all ${
                isActive ? 'bg-zinc-800/50' : 'bg-zinc-900/30 hover:bg-zinc-900/50'
              }`}
            >
              <div className="flex flex-col items-center gap-1">
                <div className="relative">
                  <Icon
                    className="w-5 h-5"
                    style={{ color: isActive ? cat.color : '#71717a' }}
                  />
                  {cat.count > 0 && (
                    <div
                      className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold"
                      style={{ backgroundColor: cat.color, color: '#000' }}
                    >
                      {cat.count}
                    </div>
                  )}
                </div>
                <span
                  className="text-xs font-bold"
                  style={{ color: isActive ? cat.color : '#71717a' }}
                >
                  {cat.label}
                </span>
              </div>

              {isActive && (
                <motion.div
                  layoutId="activeCategory"
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeCategory}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {/* PRICE ALERTS */}
          {activeCategory === 'price' && (
            <div className="space-y-3">
              {/* Current Price */}
              <div className="bg-gradient-to-r from-[#F5C518]/10 to-transparent border border-[#F5C518]/30 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-400">السعر الحالي</span>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#00E676]" />
                    <span className="text-2xl font-mono font-bold text-[#F5C518]">
                      ${currentPrice.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Add Alert Button */}
              <button
                onClick={() => setShowAddPriceAlert(true)}
                className="w-full py-3 bg-[#F5C518]/10 border border-[#F5C518]/30 rounded-lg flex items-center justify-center gap-2 hover:bg-[#F5C518]/20 transition-all"
              >
                <Plus className="w-4 h-4 text-[#F5C518]" />
                <span className="text-sm font-bold text-[#F5C518]">إضافة تنبيه سعر</span>
              </button>

              {/* Price Alerts List */}
              <div className="space-y-2">
                {priceAlerts.map((alert, idx) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`bg-zinc-900/50 backdrop-blur-sm border rounded-lg p-4 ${
                      alert.enabled ? 'border-zinc-700' : 'border-zinc-800/50 opacity-50'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-start gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: alert.type === 'above' ? '#00E67615' : '#FF174415' }}
                        >
                          {alert.type === 'above' ? (
                            <TrendingUp className="w-5 h-5 text-[#00E676]" />
                          ) : (
                            <TrendingDown className="w-5 h-5 text-[#FF1744]" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-sm">
                              {alert.type === 'above' ? 'أعلى من' : 'أقل من'}
                            </h4>
                            {alert.triggered && (
                              <span className="text-xs px-2 py-0.5 bg-[#00E676]/20 text-[#00E676] rounded-full font-mono">
                                تم التفعيل
                              </span>
                            )}
                          </div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-mono font-bold text-[#F5C518]">
                              ${alert.price.toFixed(2)}
                            </span>
                            <span className="text-xs text-zinc-600 font-mono">
                              {getTimeAgo(alert.createdAt)}
                            </span>
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            <span className="text-xs text-zinc-500">الفارق:</span>
                            <span
                              className={`text-xs font-mono font-bold ${
                                alert.type === 'above'
                                  ? currentPrice >= alert.price
                                    ? 'text-[#00E676]'
                                    : 'text-zinc-400'
                                  : currentPrice <= alert.price
                                  ? 'text-[#FF1744]'
                                  : 'text-zinc-400'
                              }`}
                            >
                              ${Math.abs(alert.price - currentPrice).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => togglePriceAlert(alert.id)}
                          className={`w-11 h-6 rounded-full transition-all ${
                            alert.enabled ? 'bg-[#00E676]' : 'bg-zinc-700'
                          }`}
                        >
                          <motion.div
                            animate={{ x: alert.enabled ? 20 : 2 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            className="w-5 h-5 bg-white rounded-full"
                          />
                        </button>
                        <button
                          onClick={() => deletePriceAlert(alert.id)}
                          className="w-6 h-6 bg-[#FF1744]/10 hover:bg-[#FF1744]/20 rounded flex items-center justify-center transition-all"
                        >
                          <X className="w-3 h-3 text-[#FF1744]" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* INDICATOR ALERTS */}
          {activeCategory === 'indicator' && (
            <div className="space-y-3">
              {/* Add Alert Button */}
              <button
                onClick={() => setShowAddIndicatorAlert(true)}
                className="w-full py-3 bg-[#7C4DFF]/10 border border-[#7C4DFF]/30 rounded-lg flex items-center justify-center gap-2 hover:bg-[#7C4DFF]/20 transition-all"
              >
                <Plus className="w-4 h-4 text-[#7C4DFF]" />
                <span className="text-sm font-bold text-[#7C4DFF]">إضافة تنبيه مؤشر</span>
              </button>

              {/* Indicator Alerts List */}
              <div className="space-y-2">
                {indicatorAlerts.map((alert, idx) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`bg-zinc-900/50 backdrop-blur-sm border rounded-lg p-4 ${
                      alert.enabled ? 'border-zinc-700' : 'border-zinc-800/50 opacity-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#7C4DFF]/10 flex items-center justify-center">
                          <Activity className="w-5 h-5 text-[#7C4DFF]" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-sm">{alert.indicator}</h4>
                            <span className="text-xs px-2 py-0.5 bg-[#7C4DFF]/20 text-[#7C4DFF] rounded font-mono">
                              {alert.condition}
                            </span>
                          </div>
                          {alert.value !== 0 && (
                            <p className="text-sm text-zinc-400 mb-1">
                              القيمة: <span className="font-mono text-white">{alert.value}</span>
                            </p>
                          )}
                          <span className="text-xs text-zinc-600 font-mono">
                            {getTimeAgo(alert.createdAt)}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => toggleIndicatorAlert(alert.id)}
                          className={`w-11 h-6 rounded-full transition-all ${
                            alert.enabled ? 'bg-[#00E676]' : 'bg-zinc-700'
                          }`}
                        >
                          <motion.div
                            animate={{ x: alert.enabled ? 20 : 2 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            className="w-5 h-5 bg-white rounded-full"
                          />
                        </button>
                        <button
                          onClick={() => deleteIndicatorAlert(alert.id)}
                          className="w-6 h-6 bg-[#FF1744]/10 hover:bg-[#FF1744]/20 rounded flex items-center justify-center transition-all"
                        >
                          <X className="w-3 h-3 text-[#FF1744]" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Common Indicator Info */}
              <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-lg p-4">
                <div className="text-xs font-mono text-zinc-500 mb-3">المؤشرات الشائعة</div>
                <div className="space-y-2">
                  {[
                    { name: 'RSI', desc: 'مؤشر القوة النسبية', range: '0-100' },
                    { name: 'MACD', desc: 'تقارب وتباعد المتوسطات', range: 'Cross' },
                    { name: 'MA', desc: 'المتوسط المتحرك', range: 'Price' },
                    { name: 'Stochastic', desc: 'المذبذب العشوائي', range: '0-100' },
                  ].map((ind) => (
                    <div key={ind.name} className="flex items-center justify-between text-sm">
                      <div>
                        <span className="font-bold text-white">{ind.name}</span>
                        <span className="text-zinc-500 mr-2">{ind.desc}</span>
                      </div>
                      <span className="text-xs font-mono text-zinc-600">{ind.range}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* NEWS ALERTS */}
          {activeCategory === 'news' && (
            <div className="space-y-2">
              {newsAlerts.map((alert, idx) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`bg-zinc-900/50 backdrop-blur-sm border rounded-lg p-4 ${
                    alert.enabled ? 'border-zinc-700' : 'border-zinc-800/50 opacity-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${getPriorityColor(alert.priority)}15` }}
                      >
                        <Newspaper
                          className="w-5 h-5"
                          style={{ color: getPriorityColor(alert.priority) }}
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-bold text-sm">{alert.category}</h4>
                          <span
                            className="text-xs px-2 py-0.5 rounded font-mono font-bold"
                            style={{
                              backgroundColor: `${getPriorityColor(alert.priority)}20`,
                              color: getPriorityColor(alert.priority),
                            }}
                          >
                            {alert.priority === 'critical'
                              ? 'حرج'
                              : alert.priority === 'high'
                              ? 'مرتفع'
                              : 'متوسط'}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500">
                          {alert.count} تنبيهات خلال الـ 24 ساعة الماضية
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleNewsAlert(alert.id)}
                      className={`w-11 h-6 rounded-full transition-all ${
                        alert.enabled ? 'bg-[#00E676]' : 'bg-zinc-700'
                      }`}
                    >
                      <motion.div
                        animate={{ x: alert.enabled ? 20 : 2 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        className="w-5 h-5 bg-white rounded-full"
                      />
                    </button>
                  </div>
                </motion.div>
              ))}

              {/* Info Box */}
              <div className="bg-[#00E676]/10 border border-[#00E676]/30 rounded-lg p-4 mt-4">
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-[#00E676] flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-sm text-[#00E676] mb-1">
                      تنبيهات فورية
                    </h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      ستتلقى إشعاراً فورياً عند نشر أخبار عاجلة في الفئات المفعّلة. يتم تحليل
                      الأخبار بالذكاء الاصطناعي لتحديد التأثير على السوق.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PUSH NOTIFICATIONS */}
          {activeCategory === 'push' && (
            <div className="space-y-4">
              {/* Notification Status */}
              <div
                className={`border rounded-lg p-5 ${
                  notificationsEnabled
                    ? 'bg-[#00E676]/10 border-[#00E676]/30'
                    : 'bg-[#FF1744]/10 border-[#FF1744]/30'
                }`}
              >
                <div className="flex items-start gap-3 mb-4">
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center"
                    style={{
                      backgroundColor: notificationsEnabled ? '#00E67620' : '#FF174420',
                    }}
                  >
                    <Smartphone
                      className="w-6 h-6"
                      style={{ color: notificationsEnabled ? '#00E676' : '#FF1744' }}
                    />
                  </div>
                  <div>
                    <h3 className="font-bold mb-1">
                      {notificationsEnabled ? 'الإشعارات مفعّلة' : 'الإشعارات معطّلة'}
                    </h3>
                    <p className="text-sm text-zinc-400">
                      {notificationsEnabled
                        ? 'ستتلقى إشعارات فورية على جهازك'
                        : 'قم بتفعيل الإشعارات لاستقبال التنبيهات'}
                    </p>
                  </div>
                </div>

                {!notificationsEnabled && (
                  <button
                    onClick={requestNotificationPermission}
                    disabled={notificationPermission === 'denied'}
                    className={`w-full py-3 rounded-lg font-bold transition-all ${
                      notificationPermission === 'denied'
                        ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                        : 'bg-[#FF1744] text-white hover:bg-[#FF1744]/90'
                    }`}
                  >
                    {notificationPermission === 'denied'
                      ? 'تم رفض الإشعارات من المتصفح'
                      : 'تفعيل الإشعارات'}
                  </button>
                )}
              </div>

              {/* Notification Settings */}
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-4">
                <div className="text-xs font-mono text-zinc-500 mb-3">
                  إعدادات الإشعارات
                </div>
                <div className="space-y-3">
                  {[
                    {
                      label: 'تنبيهات السعر',
                      desc: 'عند وصول السعر للمستوى المحدد',
                      enabled: true,
                    },
                    {
                      label: 'تنبيهات المؤشرات',
                      desc: 'عند تفعيل شروط المؤشرات',
                      enabled: true,
                    },
                    {
                      label: 'الأخبار العاجلة',
                      desc: 'الأخبار ذات التأثير الكبير فقط',
                      enabled: true,
                    },
                    {
                      label: 'تحديثات السوق',
                      desc: 'ملخص يومي للسوق',
                      enabled: false,
                    },
                  ].map((setting, idx) => (
                    <div key={idx} className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-bold text-sm mb-0.5">{setting.label}</div>
                        <div className="text-xs text-zinc-500">{setting.desc}</div>
                      </div>
                      <div
                        className={`w-11 h-6 rounded-full ${
                          setting.enabled ? 'bg-[#00E676]' : 'bg-zinc-700'
                        }`}
                      >
                        <motion.div
                          animate={{ x: setting.enabled ? 20 : 2 }}
                          className="w-5 h-5 bg-white rounded-full"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* PWA Info */}
              <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Target className="w-5 h-5 text-[#7C4DFF] flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-sm text-[#7C4DFF] mb-1">
                      Progressive Web App
                    </h4>
                    <p className="text-xs text-zinc-400 leading-relaxed mb-2">
                      Maker AI هو تطبيق ويب تقدمي (PWA) يمكنك تثبيته على جهازك لتجربة أفضل
                      واستقبال الإشعارات حتى عند إغلاق المتصفح.
                    </p>
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <Check className="w-3 h-3 text-[#00E676]" />
                      <span>يعمل بدون اتصال</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <Check className="w-3 h-3 text-[#00E676]" />
                      <span>إشعارات فورية</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <Check className="w-3 h-3 text-[#00E676]" />
                      <span>أداء عالي</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Test Notification */}
              {notificationsEnabled && (
                <button
                  onClick={() => {
                    new Notification('Maker AI - تنبيه تجريبي', {
                      body: 'الذهب يقترب من مستوى $2,100 📈',
                      icon: '/icon-192.png',
                      badge: '/icon-192.png',
                      tag: 'test-alert',
                      requireInteraction: true,
                    });
                    toast.success('تم إرسال إشعار تجريبي');
                  }}
                  className="w-full py-3 bg-zinc-900/50 border border-zinc-800 rounded-lg flex items-center justify-center gap-2 hover:bg-zinc-900 transition-all"
                >
                  <Bell className="w-4 h-4 text-zinc-400" />
                  <span className="text-sm font-bold text-zinc-400">
                    إرسال إشعار تجريبي
                  </span>
                </button>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Add Price Alert Modal */}
      <AnimatePresence>
        {showAddPriceAlert && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
              onClick={() => setShowAddPriceAlert(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md bg-zinc-900 border border-zinc-800 rounded-lg p-5 z-50"
            >
              <h3 className="text-lg font-bold mb-4">إضافة تنبيه سعر</h3>
              <div className="space-y-3">
                <button
                  onClick={() => addPriceAlert('above', 2100)}
                  className="w-full py-3 bg-[#00E676]/10 border border-[#00E676]/30 rounded-lg flex items-center justify-between px-4 hover:bg-[#00E676]/20 transition-all"
                >
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-[#00E676]" />
                    <span className="font-bold text-sm">أعلى من $2,100</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-500" />
                </button>
                <button
                  onClick={() => addPriceAlert('below', 2000)}
                  className="w-full py-3 bg-[#FF1744]/10 border border-[#FF1744]/30 rounded-lg flex items-center justify-between px-4 hover:bg-[#FF1744]/20 transition-all"
                >
                  <div className="flex items-center gap-2">
                    <TrendingDown className="w-5 h-5 text-[#FF1744]" />
                    <span className="font-bold text-sm">أقل من $2,000</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-500" />
                </button>
              </div>
              <button
                onClick={() => setShowAddPriceAlert(false)}
                className="w-full mt-3 py-2 text-sm text-zinc-500 hover:text-white transition-all"
              >
                إلغاء
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

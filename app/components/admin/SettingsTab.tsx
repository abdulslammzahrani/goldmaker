import { motion } from 'motion/react';
import {
  Settings,
  Key,
  Bell,
  Shield,
  Palette,
  Globe,
  Database,
  Mail,
  Save,
  RefreshCw,
  Brain,
  Sparkles,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { setAIConfig, getAIConfig } from '../../services/AIAnalysisService';
import { loadAPIKeys, saveAPIKeys, setAPIKey } from '../../utils/apiKeysStorage';

export function SettingsTab() {
  const [settings, setSettings] = useState({
    siteName: 'Maker AI',
    siteDescription: 'نظام الذكاء المالي لتداول الذهب',
    maintenanceMode: false,
    allowNewRegistrations: true,
    emailNotifications: true,
    pushNotifications: true,
    autoBackup: true,
    backupFrequency: 'daily',
  });

  // Load API keys from unified storage
  const [apiKeys, setApiKeys] = useState(() => {
    const savedKeys = loadAPIKeys();
    return {
      goldPriceApi: savedKeys.goldPriceApi || '',
      newsApi: savedKeys.newsApi || savedKeys.newsapi_key || '',
      supabaseUrl: savedKeys.supabaseUrl || '',
      supabaseKey: savedKeys.supabaseKey || '',
    };
  });

  // Save API keys using unified storage
  const handleApiKeyChange = (keyId: string, value: string) => {
    setApiKeys(prev => ({ ...prev, [keyId]: value }));
    // Save immediately to unified storage
    if (value.trim() !== '') {
      setAPIKey(keyId, value);
    }
  };

  // AI Settings
  const [aiSettings, setAiSettings] = useState({
    provider: 'local' as 'openai' | 'gemini' | 'local',
    enabled: false,
    openaiApiKey: '',
    openaiModel: 'gpt-4',
    geminiApiKey: '',
    geminiModel: 'gemini-pro',
  });

  // Load AI config on mount
  useEffect(() => {
    const config = getAIConfig();
    setAiSettings({
      provider: config.provider,
      enabled: config.enabled,
      openaiApiKey: config.provider === 'openai' ? (config.apiKey || '') : '',
      openaiModel: config.model || 'gpt-4',
      geminiApiKey: config.provider === 'gemini' ? (config.apiKey || '') : '',
      geminiModel: config.model || 'gemini-pro',
    });
  }, []);

  const handleSave = () => {
    // Save AI config
    setAIConfig({
      provider: aiSettings.provider,
      enabled: aiSettings.enabled,
      apiKey: aiSettings.provider === 'openai' 
        ? aiSettings.openaiApiKey 
        : aiSettings.provider === 'gemini'
        ? aiSettings.geminiApiKey
        : undefined,
      model: aiSettings.provider === 'openai'
        ? aiSettings.openaiModel
        : aiSettings.provider === 'gemini'
        ? aiSettings.geminiModel
        : undefined,
    });

    // Save API keys using unified storage
    const currentKeys = loadAPIKeys();
    const mergedKeys = {
      ...currentKeys,
      goldPriceApi: apiKeys.goldPriceApi || currentKeys.goldPriceApi || '',
      newsApi: apiKeys.newsApi || currentKeys.newsApi || '',
      supabaseUrl: apiKeys.supabaseUrl || currentKeys.supabaseUrl || '',
      supabaseKey: apiKeys.supabaseKey || currentKeys.supabaseKey || '',
    };
    saveAPIKeys(mergedKeys);

    // Save other settings to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('appSettings', JSON.stringify(settings));
    }

    console.log('✅ Settings saved:', settings);
    console.log('✅ API keys saved and preserved:', mergedKeys);
    console.log('✅ AI config saved:', getAIConfig());
    
    // Show success message (you can add a toast notification here)
    alert('تم حفظ جميع الإعدادات و API Keys بنجاح!');
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-6">
      {/* General Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
      >
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
          <Settings className="w-5 h-5 text-[#F5C518]" />
          الإعدادات العامة
        </h3>

        <div className="space-y-4">
          {/* Site Name */}
          <div>
            <label className="block text-sm font-medium mb-2">اسم الموقع</label>
            <input
              type="text"
              value={settings.siteName}
              onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#F5C518] transition-all"
            />
          </div>

          {/* Site Description */}
          <div>
            <label className="block text-sm font-medium mb-2">وصف الموقع</label>
            <textarea
              value={settings.siteDescription}
              onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
              rows={3}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#F5C518] transition-all resize-none"
            />
          </div>

          {/* Toggles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
            {/* Maintenance Mode */}
            <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-[#FF1744]" />
                <div>
                  <div className="font-medium">وضع الصيانة</div>
                  <div className="text-xs text-zinc-500">تعطيل الوصول للموقع مؤقتاً</div>
                </div>
              </div>
              <button
                onClick={() =>
                  setSettings({ ...settings, maintenanceMode: !settings.maintenanceMode })
                }
                className={`relative w-12 h-6 rounded-full transition-all ${
                  settings.maintenanceMode ? 'bg-[#FF1744]' : 'bg-zinc-700'
                }`}
              >
                <motion.div
                  className="absolute top-1 w-4 h-4 bg-white rounded-full"
                  animate={{ left: settings.maintenanceMode ? 28 : 4 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </button>
            </div>

            {/* Allow New Registrations */}
            <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg">
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-[#00E676]" />
                <div>
                  <div className="font-medium">السماح بالتسجيل</div>
                  <div className="text-xs text-zinc-500">السماح للمستخدمين الجدد</div>
                </div>
              </div>
              <button
                onClick={() =>
                  setSettings({
                    ...settings,
                    allowNewRegistrations: !settings.allowNewRegistrations,
                  })
                }
                className={`relative w-12 h-6 rounded-full transition-all ${
                  settings.allowNewRegistrations ? 'bg-[#00E676]' : 'bg-zinc-700'
                }`}
              >
                <motion.div
                  className="absolute top-1 w-4 h-4 bg-white rounded-full"
                  animate={{ left: settings.allowNewRegistrations ? 28 : 4 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Notifications Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
      >
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#7C4DFF]" />
          إعدادات التنبيهات
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Email Notifications */}
          <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-[#F5C518]" />
              <div>
                <div className="font-medium">تنبيهات البريد</div>
                <div className="text-xs text-zinc-500">إرسال تنبيهات عبر الإيميل</div>
              </div>
            </div>
            <button
              onClick={() =>
                setSettings({ ...settings, emailNotifications: !settings.emailNotifications })
              }
              className={`relative w-12 h-6 rounded-full transition-all ${
                settings.emailNotifications ? 'bg-[#00E676]' : 'bg-zinc-700'
              }`}
            >
              <motion.div
                className="absolute top-1 w-4 h-4 bg-white rounded-full"
                animate={{ left: settings.emailNotifications ? 28 : 4 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </button>
          </div>

          {/* Push Notifications */}
          <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-[#7C4DFF]" />
              <div>
                <div className="font-medium">تنبيهات فورية</div>
                <div className="text-xs text-zinc-500">تنبيهات Push للمتصفح</div>
              </div>
            </div>
            <button
              onClick={() =>
                setSettings({ ...settings, pushNotifications: !settings.pushNotifications })
              }
              className={`relative w-12 h-6 rounded-full transition-all ${
                settings.pushNotifications ? 'bg-[#00E676]' : 'bg-zinc-700'
              }`}
            >
              <motion.div
                className="absolute top-1 w-4 h-4 bg-white rounded-full"
                animate={{ left: settings.pushNotifications ? 28 : 4 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </button>
          </div>
        </div>
      </motion.div>

      {/* API Keys */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
      >
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
          <Key className="w-5 h-5 text-[#00E676]" />
          مفاتيح API
        </h3>

        <div className="space-y-4">
          {/* Gold Price API */}
          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <span>Gold Price API Key</span>
              <span className="text-xs text-zinc-500">(مطلوب)</span>
            </label>
            <input
              type="password"
              value={apiKeys.goldPriceApi}
              onChange={(e) => handleApiKeyChange('goldPriceApi', e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-[#F5C518] transition-all"
            />
          </div>

          {/* News API */}
          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <span>News API Key</span>
              <span className="text-xs text-zinc-500">(مطلوب)</span>
            </label>
            <input
              type="password"
              value={apiKeys.newsApi}
              onChange={(e) => handleApiKeyChange('newsApi', e.target.value)}
              placeholder="أدخل مفتاح API الحقيقي هنا"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-[#F5C518] transition-all"
            />
          </div>

          {/* Supabase URL */}
          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <span>Supabase URL</span>
              <span className="text-xs text-zinc-500">(مطلوب)</span>
            </label>
            <input
              type="text"
              value={apiKeys.supabaseUrl}
              onChange={(e) => handleApiKeyChange('supabaseUrl', e.target.value)}
              placeholder="https://your-project.supabase.co"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-[#F5C518] transition-all"
            />
          </div>

          {/* Supabase Key */}
          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <span>Supabase Anon Key</span>
              <span className="text-xs text-zinc-500">(مطلوب)</span>
            </label>
            <input
              type="password"
              value={apiKeys.supabaseKey}
              onChange={(e) => handleApiKeyChange('supabaseKey', e.target.value)}
              placeholder="أدخل مفتاح Supabase الحقيقي هنا"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-[#F5C518] transition-all"
            />
          </div>
        </div>
      </motion.div>

      {/* AI Analysis Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
      >
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
          <Brain className="w-5 h-5 text-[#7C4DFF]" />
          إعدادات تحليل الذكاء الاصطناعي
        </h3>

        <div className="space-y-4">
          {/* Enable AI Analysis */}
          <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-[#7C4DFF]" />
              <div>
                <div className="font-medium">تفعيل تحليل AI</div>
                <div className="text-xs text-zinc-500">استخدام AI خارجي لتحليل الأخبار</div>
              </div>
            </div>
            <button
              onClick={() => setAiSettings({ ...aiSettings, enabled: !aiSettings.enabled })}
              className={`relative w-12 h-6 rounded-full transition-all ${
                aiSettings.enabled ? 'bg-[#7C4DFF]' : 'bg-zinc-700'
              }`}
            >
              <motion.div
                className="absolute top-1 w-4 h-4 bg-white rounded-full"
                animate={{ left: aiSettings.enabled ? 28 : 4 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </button>
          </div>

          {/* AI Provider Selection */}
          <div>
            <label className="block text-sm font-medium mb-2">مزود AI</label>
            <select
              value={aiSettings.provider}
              onChange={(e) => setAiSettings({ ...aiSettings, provider: e.target.value as 'openai' | 'gemini' | 'local' })}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#F5C518] transition-all"
            >
              <option value="local">محلي (بدون AI خارجي)</option>
              <option value="openai">OpenAI (GPT-4)</option>
              <option value="gemini">Google Gemini</option>
            </select>
          </div>

          {/* OpenAI Settings */}
          {aiSettings.provider === 'openai' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <span>OpenAI API Key</span>
                  <span className="text-xs text-zinc-500">(اختياري)</span>
                </label>
                <input
                  type="password"
                  value={aiSettings.openaiApiKey}
                  onChange={(e) => setAiSettings({ ...aiSettings, openaiApiKey: e.target.value })}
                  placeholder="sk-..."
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-[#F5C518] transition-all"
                />
                <p className="text-xs text-zinc-500 mt-1">
                  احصل على API Key من{' '}
                  <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-[#7C4DFF] hover:underline">
                    platform.openai.com
                  </a>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">نموذج OpenAI</label>
                <select
                  value={aiSettings.openaiModel}
                  onChange={(e) => setAiSettings({ ...aiSettings, openaiModel: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#F5C518] transition-all"
                >
                  <option value="gpt-4">GPT-4 (الأفضل)</option>
                  <option value="gpt-4-turbo">GPT-4 Turbo</option>
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo (أرخص)</option>
                </select>
              </div>
            </>
          )}

          {/* Gemini Settings */}
          {aiSettings.provider === 'gemini' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <span>Gemini API Key</span>
                  <span className="text-xs text-zinc-500">(اختياري)</span>
                </label>
                <input
                  type="password"
                  value={aiSettings.geminiApiKey}
                  onChange={(e) => setAiSettings({ ...aiSettings, geminiApiKey: e.target.value })}
                  placeholder="AIza..."
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-[#F5C518] transition-all"
                />
                <p className="text-xs text-zinc-500 mt-1">
                  احصل على API Key من{' '}
                  <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-[#7C4DFF] hover:underline">
                    makersuite.google.com
                  </a>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">نموذج Gemini</label>
                <select
                  value={aiSettings.geminiModel}
                  onChange={(e) => setAiSettings({ ...aiSettings, geminiModel: e.target.value })}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#F5C518] transition-all"
                >
                  <option value="gemini-pro">Gemini Pro</option>
                  <option value="gemini-pro-vision">Gemini Pro Vision</option>
                </select>
              </div>
            </>
          )}

          {/* Info Box */}
          <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-700">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#7C4DFF] mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <div className="font-medium mb-1">ملاحظات مهمة:</div>
                <ul className="text-xs text-zinc-400 space-y-1 list-disc list-inside">
                  <li>AI الخارجي اختياري - النظام يعمل بدون AI باستخدام الأنماط التاريخية</li>
                  <li>OpenAI/Gemini لهم تكلفة لكل طلب - استخدم بحذر</li>
                  <li>بدون API Key، سيتم استخدام التحليل المحلي فقط</li>
                  <li>البيانات المرسلة للAI: عنوان الخبر وملخصه فقط</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Backup Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6"
      >
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
          <Database className="w-5 h-5 text-[#7C4DFF]" />
          النسخ الاحتياطي
        </h3>

        <div className="space-y-4">
          {/* Auto Backup Toggle */}
          <div className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-lg">
            <div className="flex items-center gap-3">
              <RefreshCw className="w-5 h-5 text-[#00E676]" />
              <div>
                <div className="font-medium">نسخ احتياطي تلقائي</div>
                <div className="text-xs text-zinc-500">نسخ قاعدة البيانات تلقائياً</div>
              </div>
            </div>
            <button
              onClick={() => setSettings({ ...settings, autoBackup: !settings.autoBackup })}
              className={`relative w-12 h-6 rounded-full transition-all ${
                settings.autoBackup ? 'bg-[#00E676]' : 'bg-zinc-700'
              }`}
            >
              <motion.div
                className="absolute top-1 w-4 h-4 bg-white rounded-full"
                animate={{ left: settings.autoBackup ? 28 : 4 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </button>
          </div>

          {/* Backup Frequency */}
          {settings.autoBackup && (
            <div>
              <label className="block text-sm font-medium mb-2">تكرار النسخ</label>
              <select
                value={settings.backupFrequency}
                onChange={(e) => setSettings({ ...settings, backupFrequency: e.target.value })}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#F5C518] transition-all"
              >
                <option value="hourly">كل ساعة</option>
                <option value="daily">يومياً</option>
                <option value="weekly">أسبوعياً</option>
                <option value="monthly">شهرياً</option>
              </select>
            </div>
          )}

          {/* Manual Backup Button */}
          <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg font-medium transition-all">
            <Database className="w-4 h-4" />
            نسخ احتياطي يدوي الآن
          </button>
        </div>
      </motion.div>

      {/* Save Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex justify-end gap-3"
      >
        <button className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg font-medium transition-all">
          إعادة تعيين
        </button>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-3 bg-[#00E676] hover:bg-[#00E676]/90 text-zinc-950 rounded-lg font-medium transition-all"
        >
          <Save className="w-4 h-4" />
          حفظ التغييرات
        </button>
      </motion.div>
    </div>
  );
}
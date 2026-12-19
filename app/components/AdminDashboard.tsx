import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Users,
  Newspaper,
  Settings,
  Database,
  Activity,
  Shield,
  TrendingUp,
  AlertTriangle,
  X,
  ChevronLeft,
  Menu,
  Rss,
  Brain,
  Zap,
} from 'lucide-react';
import { OverviewTab } from './admin/OverviewTab';
import { UsersTab } from './admin/UsersTab';
import { ContentTab } from './admin/ContentTab';
import { SettingsTab } from './admin/SettingsTab';
import { DatabaseTab } from './admin/DatabaseTab';
import { AnalyticsTab } from './admin/AnalyticsTab';
import { DataSourcesTab } from './admin/DataSourcesTab';
import { AIAgentsTab } from './admin/AIAgentsTab';
import { TacticalControlTab } from './admin/TacticalControlTab';

type AdminTab = 'overview' | 'tactical' | 'users' | 'content' | 'settings' | 'database' | 'analytics' | 'datasources' | 'aiagents';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AdminDashboard({ isOpen, onClose }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const tabs = [
    { id: 'overview' as AdminTab, label: 'نظرة عامة', icon: LayoutDashboard, color: '#F5C518' },
    { id: 'tactical' as AdminTab, label: 'التحكم التكتيكي', icon: Zap, color: '#EF4444' },
    { id: 'users' as AdminTab, label: 'المستخدمين', icon: Users, color: '#00E676' },
    { id: 'content' as AdminTab, label: 'المحتوى', icon: Newspaper, color: '#7C4DFF' },
    { id: 'analytics' as AdminTab, label: 'التحليلات', icon: TrendingUp, color: '#00E676' },
    { id: 'datasources' as AdminTab, label: 'مصادر البيانات', icon: Rss, color: '#FF1744' },
    { id: 'aiagents' as AdminTab, label: 'وكلاء AI', icon: Brain, color: '#7C4DFF' },
    { id: 'database' as AdminTab, label: 'قاعدة البيانات', icon: Database, color: '#71717A' },
    { id: 'settings' as AdminTab, label: 'الإعدادات', icon: Settings, color: '#71717A' },
  ];

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab />;
      case 'tactical':
        return <TacticalControlTab />;
      case 'users':
        return <UsersTab />;
      case 'content':
        return <ContentTab />;
      case 'analytics':
        return <AnalyticsTab />;
      case 'database':
        return <DatabaseTab />;
      case 'settings':
        return <SettingsTab />;
      case 'datasources':
        return <DataSourcesTab />;
      case 'aiagents':
        return <AIAgentsTab />;
      default:
        return <OverviewTab />;
    }
  };

  // Check if we're in admin layout (no backdrop needed)
  const isInAdminLayout = typeof window !== 'undefined' && (
    window.location.pathname.startsWith('/admin') ||
    window.location.search.includes('admin=true')
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop - Only show if not in admin layout */}
          {!isInAdminLayout && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
              onClick={onClose}
            />
          )}

          {/* Main Container */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 pointer-events-none"
          >
            <div className="h-full flex pointer-events-auto" dir="rtl">
              {/* Sidebar - First in DOM = Right in RTL */}
              <motion.div
                initial={{ x: 100 }}
                animate={{ x: 0 }}
                exit={{ x: 100 }}
                className={`bg-zinc-900 border-l border-zinc-800 flex flex-col transition-all duration-300 ${
                  isSidebarCollapsed ? 'w-20' : 'w-72'
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Sidebar Header */}
                <div className="relative p-6 border-b border-zinc-800">
                  {/* Scanline Effect */}
                  <div
                    className="absolute inset-0 pointer-events-none opacity-10"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(245,197,24,0.1) 2px, rgba(245,197,24,0.1) 4px)',
                    }}
                  />

                  {!isSidebarCollapsed && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="relative"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-lg flex items-center justify-center">
                          <Shield className="w-7 h-7 text-zinc-950" />
                        </div>
                        <div>
                          <h2 className="font-bold text-lg">لوحة التحكم</h2>
                          <span className="text-xs text-zinc-500 font-mono">v4.1.0</span>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {isSidebarCollapsed && (
                    <div className="flex justify-center">
                      <div className="w-10 h-10 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-lg flex items-center justify-center">
                        <Shield className="w-6 h-6 text-zinc-950" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Navigation */}
                <div className="flex-1 overflow-y-auto p-4">
                  <div className="space-y-2">
                    {tabs.map((tab) => {
                      const Icon = tab.icon;
                      const isActive = activeTab === tab.id;

                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`relative w-full rounded-lg transition-all ${
                            isActive
                              ? 'bg-zinc-800 text-white'
                              : 'text-zinc-500 hover:text-white hover:bg-zinc-800/50'
                          } ${isSidebarCollapsed ? 'p-3' : 'p-3'}`}
                          title={isSidebarCollapsed ? tab.label : undefined}
                        >
                          {/* Active Indicator */}
                          {isActive && (
                            <motion.div
                              layoutId="activeSidebarTab"
                              className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full"
                              style={{ backgroundColor: tab.color }}
                            />
                          )}

                          <div
                            className={`flex items-center gap-3 ${
                              isSidebarCollapsed ? 'justify-center' : ''
                            }`}
                          >
                            <Icon
                              className={`${isSidebarCollapsed ? 'w-6 h-6' : 'w-5 h-5'}`}
                              style={{ color: isActive ? tab.color : undefined }}
                            />
                            {!isSidebarCollapsed && (
                              <span className="text-sm font-medium">{tab.label}</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sidebar Footer */}
                <div className="p-4 border-t border-zinc-800">
                  {!isSidebarCollapsed && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <Activity className="w-3 h-3 text-[#00E676]" />
                        <span>السيرفر: نشط</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <Database className="w-3 h-3 text-[#7C4DFF]" />
                        <span>قاعدة البيانات: متصلة</span>
                      </div>
                    </div>
                  )}

                  {isSidebarCollapsed && (
                    <div className="flex flex-col items-center gap-2">
                      <Activity className="w-4 h-4 text-[#00E676]" />
                      <Database className="w-4 h-4 text-[#7C4DFF]" />
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Content Area - Second in DOM = Left in RTL */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="flex-1 bg-zinc-950 overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Top Bar */}
                <div className="sticky top-0 z-10 bg-zinc-900/95 backdrop-blur-md border-b border-zinc-800 px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                        className="w-10 h-10 bg-zinc-800 hover:bg-zinc-700 rounded-lg flex items-center justify-center transition-all"
                      >
                        <Menu className="w-5 h-5" />
                      </button>
                      <div>
                        <h1 className="text-xl font-bold">
                          {tabs.find((t) => t.id === activeTab)?.label}
                        </h1>
                        <div className="flex items-center gap-2 mt-1">
                          <motion.div
                            className="w-2 h-2 bg-[#00E676] rounded-full"
                            animate={{
                              scale: [1, 1.3, 1],
                              opacity: [0.8, 1, 0.8],
                            }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                            }}
                          />
                          <span className="text-xs text-zinc-400 font-mono">النظام نشط</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-left text-xs text-zinc-500 font-mono">
                        آخر تحديث: {new Date().toLocaleTimeString('ar-SA')}
                      </div>
                      <button
                        onClick={onClose}
                        className="w-10 h-10 bg-zinc-800 hover:bg-[#FF1744]/10 hover:border-[#FF1744] border border-zinc-700 rounded-lg flex items-center justify-center transition-all group"
                      >
                        <X className="w-5 h-5 text-zinc-400 group-hover:text-[#FF1744] transition-colors" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.2 }}
                    >
                      {renderTab()}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Scanline Overlay */}
          <div
            className="fixed inset-0 pointer-events-none opacity-5 z-[60]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
            }}
          />
        </>
      )}
    </AnimatePresence>
  );
}
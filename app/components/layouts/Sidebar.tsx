import { motion, AnimatePresence } from 'motion/react';
import {
  Newspaper,
  Eye,
  TrendingUp,
  Settings,
  HelpCircle,
  ChevronRight,
  User,
  Activity,
  Database,
  Brain,
  Zap,
} from 'lucide-react';
import { useLayout } from '../../contexts/LayoutContext';

import type { NavItem } from '../../types/navigation';
import { isScreenEnabled } from '../../config/launch';

interface SidebarProps {
  activeScreen: NavItem;
  onNavigate: (screen: NavItem) => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
}

export function Sidebar({ 
  activeScreen, 
  onNavigate, 
  onOpenSettings,
  onOpenProfile
}: SidebarProps) {
  const { sidebarCollapsed, toggleSidebar } = useLayout();

  // Navigation items - ordered by priority
  const navItems = [
    { id: 'speculation' as NavItem, icon: Zap, label: 'المضاربة', color: '#00BCD4' },
    { id: 'prediction' as NavItem, icon: Brain, label: 'التنبؤ', color: '#7C4DFF', premium: true },
    { id: 'news' as NavItem, icon: Newspaper, label: 'الأخبار', color: '#00E676' },
    { id: 'portfolio' as NavItem, icon: TrendingUp, label: 'التداول', color: '#F5C518' },
    { id: 'godview' as NavItem, icon: Eye, label: 'الرؤية الشاملة', color: '#7C4DFF', premium: true },
  ].filter((item) => isScreenEnabled(item.id));

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarCollapsed ? 80 : 240 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="bg-zinc-900 border-l border-zinc-800 flex flex-col h-screen sticky top-0 shrink-0"
      dir="rtl"
    >
      {/* Header */}
      <div className="p-6 border-b border-zinc-800 relative">
        {/* Scanline Effect */}
        <div
          className="absolute inset-0 pointer-events-none opacity-10"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(245,197,24,0.1) 2px, rgba(245,197,24,0.1) 4px)',
          }}
        />

        <AnimatePresence mode="wait">
          {!sidebarCollapsed ? (
            <motion.div
              key="expanded"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-3 relative"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-lg flex items-center justify-center">
                <span className="font-bold text-zinc-950 text-lg">M</span>
              </div>
              <div>
                <h2 className="font-mono font-bold text-sm">
                  ميكر <span className="text-[#F5C518]">[AI]</span>
                </h2>
                <span className="text-xs text-zinc-500 font-mono">v4.2.0</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="collapsed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex justify-center relative"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-lg flex items-center justify-center">
                <span className="font-bold text-zinc-950 text-lg">M</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeScreen === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`relative w-full rounded-lg transition-all ${
                  isActive
                    ? 'bg-zinc-800'
                    : 'hover:bg-zinc-800/50'
                } ${sidebarCollapsed ? 'p-3' : 'p-3'}`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                {/* Active Indicator */}
                {isActive && (
                  <motion.div
                    layoutId="sidebarActive"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full"
                    style={{ backgroundColor: item.color }}
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}

                <div className={`flex items-center gap-3 ${sidebarCollapsed ? 'justify-center' : ''}`}>
                  <Icon
                    className={`${sidebarCollapsed ? 'w-6 h-6' : 'w-5 h-5'} transition-colors`}
                    style={{ color: isActive ? item.color : '#71717A' }}
                  />
                  
                  {!sidebarCollapsed && (
                    <span
                      className={`text-sm font-medium transition-colors ${
                        isActive ? 'text-white' : 'text-zinc-500'
                      }`}
                    >
                      {item.label}
                    </span>
                  )}

                  {/* Premium Badge */}
                  {item.premium && !sidebarCollapsed && (
                    <motion.div
                      className="mr-auto w-2 h-2 bg-[#7C4DFF] rounded-full"
                      animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.6, 1, 0.6],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                      }}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Divider */}
        <div className="my-4 border-t border-zinc-800" />

        {/* Bottom Actions */}
        <div className="space-y-2">
          <button
            onClick={onOpenSettings}
            className={`w-full rounded-lg hover:bg-zinc-800/50 transition-all ${
              sidebarCollapsed ? 'p-3' : 'p-3'
            }`}
            title={sidebarCollapsed ? 'الإعدادات' : undefined}
          >
            <div className={`flex items-center gap-3 ${sidebarCollapsed ? 'justify-center' : ''}`}>
              <Settings className={`${sidebarCollapsed ? 'w-6 h-6' : 'w-5 h-5'} text-zinc-500`} />
              {!sidebarCollapsed && (
                <span className="text-sm font-medium text-zinc-500">الإعدادات</span>
              )}
            </div>
          </button>

          <button
            className={`w-full rounded-lg hover:bg-zinc-800/50 transition-all ${
              sidebarCollapsed ? 'p-3' : 'p-3'
            }`}
            title={sidebarCollapsed ? 'الدعم' : undefined}
          >
            <div className={`flex items-center gap-3 ${sidebarCollapsed ? 'justify-center' : ''}`}>
              <HelpCircle className={`${sidebarCollapsed ? 'w-6 h-6' : 'w-5 h-5'} text-zinc-500`} />
              {!sidebarCollapsed && (
                <span className="text-sm font-medium text-zinc-500">الدعم</span>
              )}
            </div>
          </button>
        </div>
      </nav>

      {/* Footer - Status */}
      <div className="p-4 border-t border-zinc-800">
        {!sidebarCollapsed ? (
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
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Activity className="w-4 h-4 text-[#00E676]" />
            <Database className="w-4 h-4 text-[#7C4DFF]" />
          </div>
        )}
      </div>

      {/* User Profile */}
      <div className="p-4 border-t border-zinc-800">
        <button 
          onClick={onOpenProfile}
          className="w-full hover:bg-zinc-800/50 rounded-lg transition-all"
        >
          {!sidebarCollapsed ? (
            <div className="flex items-center gap-3 p-2">
              <div className="w-8 h-8 bg-zinc-800 rounded-lg flex items-center justify-center">
                <User className="w-4 h-4 text-zinc-500" />
              </div>
              <div className="flex-1 min-w-0 text-right">
                <div className="text-sm font-medium truncate">محمد أحمد</div>
                <div className="text-xs text-zinc-500 truncate">Pro Account</div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-600" />
            </div>
          ) : (
            <div className="flex justify-center py-2">
              <div className="w-8 h-8 bg-zinc-800 rounded-lg flex items-center justify-center">
                <User className="w-4 h-4 text-zinc-500" />
              </div>
            </div>
          )}
        </button>
      </div>

      {/* Toggle Button */}
      <button
        onClick={toggleSidebar}
        className="absolute -left-3 top-20 w-6 h-6 bg-zinc-800 border border-zinc-700 rounded-full flex items-center justify-center hover:bg-zinc-700 transition-all z-10 shadow-lg"
        title={sidebarCollapsed ? 'توسيع الشريط الجانبي' : 'طي الشريط الجانبي'}
      >
        <motion.div
          animate={{ rotate: sidebarCollapsed ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronRight className="w-3 h-3 text-zinc-400" />
        </motion.div>
      </button>
    </motion.aside>
  );
}
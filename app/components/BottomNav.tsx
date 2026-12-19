import { motion } from 'motion/react';
import { Newspaper, Eye, TrendingUp, Brain, Zap } from 'lucide-react';

import type { NavItem } from '../types/navigation';
import { isScreenEnabled } from '../config/launch';

interface BottomNavProps {
  active: NavItem;
  onNavigate: (item: NavItem) => void;
}

export function BottomNav({ active, onNavigate }: BottomNavProps) {
  const navItems = [
    { id: 'speculation' as NavItem, icon: Zap, label: 'المضاربة', color: '#00BCD4' },
    { id: 'prediction' as NavItem, icon: Brain, label: 'التنبؤ', isPremium: true },
    { id: 'news' as NavItem, icon: Newspaper, label: 'الأخبار' },
    { id: 'godview' as NavItem, icon: Eye, label: 'الرؤية الشاملة', isPremium: true },
    { id: 'portfolio' as NavItem, icon: TrendingUp, label: 'التداول' },
  ].filter((item) => isScreenEnabled(item.id));

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-zinc-950/95 backdrop-blur-md border-t border-zinc-800 z-50">
      <div className="max-w-2xl mx-auto px-4 py-3">
        <div className="flex items-center justify-around overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            const isPremium = item.isPremium;
            
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className="relative flex flex-col items-center gap-1 px-2 py-2 transition-all"
              >
                {/* Active Indicator */}
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 bg-zinc-800/50 rounded-lg"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                
                <div className="relative">
                  <Icon 
                    className={`w-5 h-5 transition-colors`}
                    style={{
                      color: isActive 
                        ? (item.color || (isPremium ? '#7C4DFF' : '#F5C518'))
                        : (item.color ? `${item.color}80` : (isPremium ? '#7C4DFF80' : '#71717a'))
                    }}
                  />
                  {/* Premium Glow Effect */}
                  {isPremium && (
                    <motion.div
                      className="absolute -top-1 -right-1 w-2 h-2 bg-[#7C4DFF] rounded-full"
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
                
                <span 
                  className="text-xs font-mono tracking-wide transition-colors"
                  style={{
                    color: isActive 
                      ? (item.color || (isPremium ? '#7C4DFF' : '#F5C518'))
                      : (item.color ? `${item.color}B3` : (isPremium ? '#7C4DFFB3' : 'rgba(255,255,255,0.7)'))
                  }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
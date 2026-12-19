import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  User,
  Settings,
  Bell,
  Shield,
  Info,
  LogOut,
  Crown,
  TrendingUp,
  Target,
  Award,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  const [userName] = useState('متداول محترف');
  const [userLevel] = useState('God Mode');
  const [totalTrades] = useState(127);
  const [winRate] = useState(73);
  const [totalProfit] = useState(15420);

  const menuItems = [
    {
      icon: User,
      label: 'الملف الشخصي',
      description: 'إدارة معلومات الحساب',
      color: '#F5C518',
    },
    {
      icon: Settings,
      label: 'الإعدادات',
      description: 'تخصيص التطبيق',
      color: '#7C4DFF',
    },
    {
      icon: Bell,
      label: 'الإشعارات',
      description: 'إدارة التنبيهات',
      color: '#00E676',
    },
    {
      icon: Shield,
      label: 'الخصوصية والأمان',
      description: 'إعدادات الحماية',
      color: '#FF1744',
    },
    {
      icon: Info,
      label: 'حول التطبيق',
      description: 'الإصدار والمعلومات',
      color: '#F5C518',
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl bg-zinc-900 border-b border-zinc-800 z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="relative bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 border-b border-zinc-800">
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 left-4 w-8 h-8 bg-zinc-800/50 rounded-lg flex items-center justify-center hover:bg-zinc-800 transition-all"
              >
                <X className="w-4 h-4 text-zinc-400" />
              </button>


              {/* Profile Info */}
              <div className="flex flex-col items-center gap-4 mt-2">
                {/* Avatar */}
                <div className="relative">
                  <div className="w-20 h-20 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-full flex items-center justify-center">
                    <User className="w-10 h-10 text-zinc-950" />
                  </div>
                  {/* God Mode Badge */}
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#7C4DFF] rounded-full flex items-center justify-center border-2 border-zinc-900">
                    <Crown className="w-4 h-4 text-white" />
                  </div>
                </div>

                {/* User Info */}
                <div className="text-center">
                  <h2 className="text-xl font-bold mb-1">{userName}</h2>
                  <div className="flex items-center justify-center gap-2">
                    <div className="px-3 py-1 bg-[#7C4DFF]/20 border border-[#7C4DFF]/30 rounded-full">
                      <span className="text-xs font-mono font-bold text-[#7C4DFF]">
                        {userLevel}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mt-6">
                <div className="bg-zinc-950/50 backdrop-blur-sm border border-zinc-800 rounded-lg p-3">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <TrendingUp className="w-4 h-4 text-[#00E676]" />
                  </div>
                  <div className="text-center">
                    <div className="font-mono text-lg font-bold text-white">
                      {totalTrades}
                    </div>
                    <div className="text-xs text-zinc-500">صفقة</div>
                  </div>
                </div>

                <div className="bg-zinc-950/50 backdrop-blur-sm border border-zinc-800 rounded-lg p-3">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <Target className="w-4 h-4 text-[#F5C518]" />
                  </div>
                  <div className="text-center">
                    <div className="font-mono text-lg font-bold text-white">
                      {winRate}%
                    </div>
                    <div className="text-xs text-zinc-500">نجاح</div>
                  </div>
                </div>

                <div className="bg-zinc-950/50 backdrop-blur-sm border border-zinc-800 rounded-lg p-3">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <Award className="w-4 h-4 text-[#7C4DFF]" />
                  </div>
                  <div className="text-center">
                    <div className="font-mono text-lg font-bold text-white">
                      ${totalProfit.toLocaleString()}
                    </div>
                    <div className="text-xs text-zinc-500">ربح</div>
                  </div>
                </div>
              </div>

              {/* Scanline Effect */}
              <div
                className="absolute inset-0 pointer-events-none opacity-10"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
                }}
              />
            </div>

            {/* Menu Items */}
            <div className="max-h-[50vh] overflow-y-auto">
              <div className="p-4 space-y-2">

                {menuItems.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <motion.button
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="w-full bg-zinc-950/50 backdrop-blur-sm border border-zinc-800 rounded-lg p-4 hover:border-zinc-700 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${item.color}15` }}
                          >
                            <Icon className="w-5 h-5" style={{ color: item.color }} />
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-sm text-white mb-0.5">
                              {item.label}
                            </div>
                            <div className="text-xs text-zinc-500">
                              {item.description}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400 transition-all" />
                      </div>
                    </motion.button>
                  );
                })}

                {/* Logout Button */}
                <motion.button
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: menuItems.length * 0.05 }}
                  className="w-full bg-[#FF1744]/10 border border-[#FF1744]/30 rounded-lg p-4 hover:bg-[#FF1744]/20 transition-all group"
                >
                  <div className="flex items-center justify-center gap-2">
                    <LogOut className="w-5 h-5 text-[#FF1744]" />
                    <span className="font-bold text-sm text-[#FF1744]">
                      تسجيل الخروج
                    </span>
                  </div>
                </motion.button>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-zinc-950/50 backdrop-blur-sm border-t border-zinc-800 p-4">
              <div className="text-center">
                <div className="text-xs text-zinc-600 font-mono">
                  Maker AI v1.0.0
                </div>
                <div className="text-xs text-zinc-700 mt-1">
                  © 2026 جميع الحقوق محفوظة
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
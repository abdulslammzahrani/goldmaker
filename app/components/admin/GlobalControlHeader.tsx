import { motion } from 'motion/react';
import { Eye, ShieldAlert, Activity, Lock } from 'lucide-react';
import { useState } from 'react';

interface GlobalControlHeaderProps {
  systemStatus: 'online' | 'frozen';
  latency: number;
  queueSize: number;
  shadowMode: boolean;
  onToggleShadowMode: () => void;
  onEmergencyFreeze: () => void;
}

export function GlobalControlHeader({
  systemStatus,
  latency,
  queueSize,
  shadowMode,
  onToggleShadowMode,
  onEmergencyFreeze,
}: GlobalControlHeaderProps) {
  const [showFreezeConfirm, setShowFreezeConfirm] = useState(false);
  const [clickCount, setClickCount] = useState(0);

  const isOnline = systemStatus === 'online';

  const handleFreezeClick = () => {
    if (clickCount === 0) {
      setClickCount(1);
      setShowFreezeConfirm(true);
      // Reset after 3 seconds
      setTimeout(() => {
        setClickCount(0);
        setShowFreezeConfirm(false);
      }, 3000);
    } else if (clickCount === 1) {
      // Second click - Execute freeze
      onEmergencyFreeze();
      setClickCount(0);
      setShowFreezeConfirm(false);
    }
  };

  return (
    <div className="bg-zinc-950 border-b border-zinc-800 sticky top-0 z-50">
      <div className="px-6 py-3 flex items-center justify-between">
        {/* Left: System Status */}
        <div className="flex items-center gap-6">
          {/* Heartbeat */}
          <div className="flex items-center gap-3">
            <motion.div
              className={`w-3 h-3 rounded-full ${
                isOnline ? 'bg-[#10B981]' : 'bg-[#EF4444]'
              }`}
              animate={{
                scale: isOnline ? [1, 1.4, 1] : 1,
                opacity: isOnline ? [0.8, 1, 0.8] : 0.5,
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
              }}
            />
            <span
              className={`font-mono text-xs font-bold tracking-wider ${
                isOnline ? 'text-[#10B981]' : 'text-[#EF4444]'
              }`}
            >
              {isOnline ? 'SYSTEM ONLINE' : 'OPS FROZEN'}
            </span>
          </div>

          {/* Latency Monitor */}
          <div className="flex items-center gap-4 text-xs font-mono text-zinc-500">
            <div className="flex items-center gap-2">
              <Activity className="w-3 h-3" />
              <span>
                Latency: <span className="text-white">{latency}ms</span>
              </span>
            </div>
            <div className="border-r border-zinc-700 h-4" />
            <div>
              Queue: <span className="text-white">{queueSize}</span>
            </div>
          </div>
        </div>

        {/* Right: Action Buttons */}
        <div className="flex items-center gap-3">
          {/* Shadow Mode Toggle */}
          <button
            onClick={onToggleShadowMode}
            className={`relative px-4 py-2 rounded-lg font-mono text-xs font-bold tracking-wider transition-all ${
              shadowMode
                ? 'bg-[#F59E0B] text-zinc-950 shadow-lg shadow-[#F59E0B]/30'
                : 'bg-zinc-800 text-zinc-500 border border-zinc-700 hover:border-[#F59E0B]'
            }`}
          >
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4" />
              <span>SHADOW MODE</span>
            </div>
            {shadowMode && (
              <motion.div
                className="absolute inset-0 rounded-lg"
                style={{
                  background:
                    'linear-gradient(45deg, transparent 30%, rgba(245, 158, 11, 0.3) 50%, transparent 70%)',
                  backgroundSize: '200% 200%',
                }}
                animate={{
                  backgroundPosition: ['0% 0%', '100% 100%'],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />
            )}
          </button>

          {/* Emergency Freeze - The Kill Switch */}
          <div className="relative">
            <motion.button
              onClick={handleFreezeClick}
              className="relative px-4 py-2 bg-zinc-950 border-2 border-[#EF4444] rounded-lg font-mono text-xs font-bold tracking-wider text-[#EF4444] hover:bg-[#EF4444]/10 transition-all overflow-hidden"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {/* Glow Effect */}
              <motion.div
                className="absolute inset-0 bg-[#EF4444]/20"
                animate={{
                  opacity: [0.2, 0.4, 0.2],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                }}
              />

              <div className="relative flex items-center gap-2">
                {showFreezeConfirm ? (
                  <>
                    <ShieldAlert className="w-4 h-4 animate-pulse" />
                    <span>CONFIRM FREEZE</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>EMERGENCY FREEZE</span>
                  </>
                )}
              </div>
            </motion.button>

            {/* Double-tap indicator */}
            {showFreezeConfirm && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-mono text-[#EF4444] whitespace-nowrap"
              >
                انقر مرة أخرى للتأكيد
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Status Bar */}
      {shadowMode && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="bg-[#F59E0B]/10 border-t border-[#F59E0B]/30 px-6 py-2"
        >
          <div className="flex items-center gap-2 text-xs font-mono">
            <Eye className="w-3 h-3 text-[#F59E0B]" />
            <span className="text-[#F59E0B]">
              ⚠️ وضع الظل نشط: الذكاء الاصطناعي يعمل لكن لا يتم إرسال إشعارات للمستخدمين
            </span>
          </div>
        </motion.div>
      )}

      {!isOnline && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="bg-[#EF4444]/10 border-t border-[#EF4444]/30 px-6 py-2"
        >
          <div className="flex items-center gap-2 text-xs font-mono">
            <ShieldAlert className="w-3 h-3 text-[#EF4444]" />
            <span className="text-[#EF4444]">
              🔒 تم تجميد العمليات - جميع الإشارات متوقفة
            </span>
          </div>
        </motion.div>
      )}
    </div>
  );
}

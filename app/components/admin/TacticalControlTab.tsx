import { useState } from 'react';
import { toast } from 'sonner';
import { GlobalControlHeader } from './GlobalControlHeader';
import { ConsensusEngine } from './ConsensusEngine';
import { PLAuditLog } from './PLAuditLog';

export function TacticalControlTab() {
  const [systemStatus, setSystemStatus] = useState<'online' | 'frozen'>('online');
  const [shadowMode, setShadowMode] = useState(false);
  const [latency] = useState(45);
  const [queueSize] = useState(0);

  const handleToggleShadowMode = () => {
    setShadowMode(!shadowMode);
    
    if (!shadowMode) {
      toast.warning('تم تفعيل وضع الظل', {
        description: 'الذكاء الاصطناعي يعمل لكن لا يتم إرسال إشعارات للمستخدمين',
      });
    } else {
      toast.success('تم إيقاف وضع الظل', {
        description: 'عودة العمليات إلى الوضع الطبيعي',
      });
    }
  };

  const handleEmergencyFreeze = () => {
    if (systemStatus === 'online') {
      setSystemStatus('frozen');
      toast.error('🔒 تم تجميد النظام', {
        description: 'جميع العمليات متوقفة - لا إشارات جديدة',
        duration: 5000,
      });
    } else {
      setSystemStatus('online');
      toast.success('✅ تم تشغيل النظام', {
        description: 'عودة العمليات إلى الوضع الطبيعي',
        duration: 3000,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Global Control Header - Fixed at top */}
      <div className="-mx-6 -mt-6">
        <GlobalControlHeader
          systemStatus={systemStatus}
          latency={latency}
          queueSize={queueSize}
          shadowMode={shadowMode}
          onToggleShadowMode={handleToggleShadowMode}
          onEmergencyFreeze={handleEmergencyFreeze}
        />
      </div>

      {/* Content Container - Two Column Layout */}
      <div className="max-w-[1600px] mx-auto pt-6">
        <div className="grid grid-cols-2 gap-6">
          {/* Right Column */}
          <div className="space-y-6">
            {/* Tactical Metrics - Right Side (2 cards) */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
                <div className="text-xs text-zinc-500 mb-2 font-mono">إجمالي الإشارات اليوم</div>
                <div className="text-3xl font-mono font-bold text-[#10B981]">47</div>
                <div className="text-xs text-zinc-600 mt-1 font-mono">+12 من الأمس</div>
              </div>

              <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
                <div className="text-xs text-zinc-500 mb-2 font-mono">معدل النجاح</div>
                <div className="text-3xl font-mono font-bold text-[#F59E0B]">84.2%</div>
                <div className="text-xs text-zinc-600 mt-1 font-mono">+2.1% من الأمس</div>
              </div>
            </div>

            {/* Consensus Engine */}
            <ConsensusEngine isLive={systemStatus === 'online'} />
          </div>

          {/* Left Column */}
          <div className="space-y-6">
            {/* Tactical Metrics - Left Side (2 cards) */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
                <div className="text-xs text-zinc-500 mb-2 font-mono">متوسط الثقة</div>
                <div className="text-3xl font-mono font-bold text-[#7C4DFF]">91.5%</div>
                <div className="text-xs text-zinc-600 mt-1 font-mono">استقرار عالي</div>
              </div>

              <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
                <div className="text-xs text-zinc-500 mb-2 font-mono">وقت الاستجابة</div>
                <div className="text-3xl font-mono font-bold">{latency}ms</div>
                <div className="text-xs text-zinc-600 mt-1 font-mono">ممتاز</div>
              </div>
            </div>

            {/* P&L Audit Log */}
            <PLAuditLog />

            {/* System Health */}
            <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6">
              <h3 className="text-lg font-bold mb-4">حالة النظام</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-lg">
                  <span className="text-sm text-zinc-400">حالة الوكلاء</span>
                  <span className="text-sm font-mono text-[#10B981]">3/3 نشط</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-lg">
                  <span className="text-sm text-zinc-400">مصادر البيانات</span>
                  <span className="text-sm font-mono text-[#10B981]">8/8 متصلة</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-lg">
                  <span className="text-sm text-zinc-400">قاعدة البيانات</span>
                  <span className="text-sm font-mono text-[#10B981]">متصلة</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-lg">
                  <span className="text-sm text-zinc-400">استخدام الذاكرة</span>
                  <span className="text-sm font-mono">2.4 GB / 8 GB</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-lg">
                  <span className="text-sm text-zinc-400">استخدام CPU</span>
                  <span className="text-sm font-mono">23%</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-lg">
                  <span className="text-sm text-zinc-400">وقت التشغيل</span>
                  <span className="text-sm font-mono">14h 23m</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import { motion } from 'motion/react';
import { Plane, MapPin } from 'lucide-react';

export function FlightRadar() {
  return (
    <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-6 overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-bold text-white tracking-tight mb-1">
            متتبع الرحلات الخفية
          </h3>
          <p className="text-xs text-zinc-500 font-mono">
            تم اكتشاف حركة سرية
          </p>
        </div>
        <motion.div
          animate={{
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
        >
          <div className="w-2 h-2 bg-[#FF1744] rounded-full" />
        </motion.div>
      </div>

      {/* Map Container */}
      <div className="relative aspect-[16/10] bg-zinc-950 rounded-lg border border-zinc-800 overflow-hidden">
        {/* Grid Background */}
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(to right, #27272a 1px, transparent 1px),
              linear-gradient(to bottom, #27272a 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px'
          }}
        />

        {/* Route Line */}
        <svg className="absolute inset-0 w-full h-full">
          <motion.path
            d="M 50 150 Q 150 80, 250 120"
            stroke="#F5C518"
            strokeWidth="2"
            fill="none"
            strokeDasharray="5,5"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.6 }}
            transition={{ duration: 2 }}
          />
        </svg>

        {/* Origin Point */}
        <div className="absolute left-[15%] top-[60%]">
          <MapPin className="w-6 h-6 text-[#00E676]" />
          <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs font-mono text-[#00E676] whitespace-nowrap">
            المصدر
          </span>
        </div>

        {/* Destination Hot Zone */}
        <div className="absolute right-[15%] top-[45%]">
          <motion.div
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.6, 1, 0.6],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
            }}
          >
            <div className="w-8 h-8 rounded-full bg-[#FF1744]/20 border-2 border-[#FF1744] flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-[#FF1744]" />
            </div>
          </motion.div>
          <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs font-mono text-[#FF1744] whitespace-nowrap">
            منطقة ساخنة
          </span>
        </div>

        {/* Animated Plane */}
        <motion.div
          className="absolute"
          initial={{ left: '15%', top: '60%' }}
          animate={{
            left: ['15%', '85%'],
            top: ['60%', '45%'],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear"
          }}
        >
          <Plane className="w-5 h-5 text-[#F5C518] -rotate-45" />
        </motion.div>
      </div>

      {/* Flight Info */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="bg-zinc-950/50 rounded-md p-3 border border-zinc-800/50">
          <div className="text-xs text-zinc-500 font-mono mb-1">رمز النداء</div>
          <div className="font-mono font-bold text-white">C-32A</div>
        </div>
        <div className="bg-zinc-950/50 rounded-md p-3 border border-zinc-800/50">
          <div className="text-xs text-zinc-500 font-mono mb-1">الوجهة</div>
          <div className="font-mono font-bold text-[#FF1744]">غير معروف</div>
        </div>
      </div>
    </div>
  );
}
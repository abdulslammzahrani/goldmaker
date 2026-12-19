import { motion } from "motion/react";
import { Search, Bell, User, TrendingUp } from "lucide-react";
import { useState } from "react";
import { useDataIntegration } from "../../contexts/DataIntegrationContext";

import type { NavItem } from '../../types/navigation';

interface DesktopTopBarProps {
  activeScreen: NavItem;
  onOpenProfile: () => void;
}

export function DesktopTopBar({
  activeScreen,
  onOpenProfile,
}: DesktopTopBarProps) {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const { goldPrice } = useDataIntegration();
  const priceChange = goldPrice?.changePercent24h ?? 0;

  const screenNames: Record<NavItem, string> = {
    intel: "استخبارات مالية",
    godview: "الرؤية الإلهية",
    portfolio: "المحفظة",
    institutional: "الرادار المؤسساتي",
    news: "الأخبار الحية",
    calendar: "التقويم الاقتصادي",
    prediction: "التنبؤ الذكي",
    speculation: "المضاربة",
  };

  return (
    <div className="h-16 bg-zinc-900/95 backdrop-blur-md border-b border-zinc-800 px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Right: Breadcrumb & Status */}
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-bold">{screenNames[activeScreen]}</h1>
        <div className="flex items-center gap-2">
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
          <span className="text-xs text-zinc-500 font-mono">نشط</span>
        </div>
      </div>

      {/* Center: Search */}
      <motion.div
        animate={{ width: isSearchFocused ? 400 : 300 }}
        transition={{ duration: 0.3 }}
        className="relative"
      >
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
        <input
          type="text"
          placeholder="ابحث في النظام... (Cmd+K)"
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
          className="w-full h-10 bg-zinc-800 border border-zinc-700 rounded-lg pr-10 pl-4 text-sm focus:outline-none focus:border-[#F5C518] transition-all placeholder:text-zinc-600"
        />
        {isSearchFocused && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-zinc-800 rounded-lg shadow-2xl p-2 text-xs text-zinc-500"
          >
            <div className="p-2">اضغط Enter للبحث...</div>
          </motion.div>
        )}
      </motion.div>

      {/* Left: Quick Stats & Actions */}
      <div className="flex items-center gap-3">
        {/* Quick Price Indicator */}
        {goldPrice && (
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 bg-zinc-800 rounded-lg border border-zinc-700">
            <TrendingUp className={`w-4 h-4 ${priceChange >= 0 ? "text-[#00E676]" : "text-[#FF1744] rotate-180"}`} />
            <span className="text-xs font-mono text-zinc-400">
              ${goldPrice.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className={`text-xs font-mono ${priceChange >= 0 ? "text-[#00E676]" : "text-[#FF1744]"}`}>
              {priceChange >= 0 ? "+" : ""}{priceChange.toFixed(2)}%
            </span>
          </div>
        )}

        {/* Notifications */}
        <button className="relative w-10 h-10 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg flex items-center justify-center transition-all group">
          <Bell className="w-5 h-5 text-zinc-400 group-hover:text-white transition-colors" />
        </button>

        {/* Profile */}
        <button
          onClick={onOpenProfile}
          className="w-10 h-10 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg flex items-center justify-center transition-all group"
        >
          <User className="w-5 h-5 text-zinc-400 group-hover:text-[#F5C518] transition-colors" />
        </button>
      </div>

      {/* Scanline Effect */}
      <div
        className="absolute inset-0 pointer-events-none opacity-5"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)",
        }}
      />
    </div>
  );
}

/**
 * Chart Control Panel Component
 * لوحة التحكم الموحدة للتشارت
 *
 * - أزرار تفعيل/إلغاء كل طبقة
 * - إعدادات سريعة
 * - اختيار Trading Mode
 */

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Layers,
  Settings,
  Eye,
  EyeOff,
  TrendingUp,
  BarChart3,
  GitBranch,
  Target,
  Volume2,
  Zap,
  ChevronDown,
  ChevronUp,
  Gauge,
  Clock,
  Activity,
  Brain,
  Sparkles,
  Calendar,
  Award,
} from "lucide-react";

// ============================================================================
// Types
// ============================================================================

export type TradingMode = "scalping" | "day_trading" | "swing" | "custom";

export interface ChartLayerConfig {
  id: string;
  name: string;
  nameAr: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  enabled: boolean;
  color: string;
}

export interface ChartControlPanelProps {
  layers: ChartLayerConfig[];
  onLayerToggle: (layerId: string) => void;
  tradingMode: TradingMode;
  onModeChange: (mode: TradingMode) => void;
  showAIPanel?: boolean;
  onAIPanelToggle?: () => void;
  predictionPeriod?: "day" | "week";
  onPredictionPeriodChange?: (period: "day" | "week") => void;
  onShowAccuracy?: () => void;
  lang?: "en" | "ar";
}

// ============================================================================
// Default Layer Configs
// ============================================================================

export const DEFAULT_LAYERS: ChartLayerConfig[] = [
  {
    id: "sr_zones",
    name: "S/R Zones",
    nameAr: "مناطق الدعم/المقاومة",
    icon: Layers,
    enabled: true,
    color: "#7C4DFF",
  },
  {
    id: "order_blocks",
    name: "Order Blocks",
    nameAr: "Order Blocks",
    icon: GitBranch,
    enabled: true,
    color: "#00E676",
  },
  {
    id: "fvg",
    name: "Fair Value Gaps",
    nameAr: "فجوات القيمة",
    icon: Activity,
    enabled: true,
    color: "#00BCD4",
  },
  {
    id: "fibonacci",
    name: "Fibonacci",
    nameAr: "فيبوناتشي",
    icon: TrendingUp,
    enabled: true,
    color: "#F5C518",
  },
  {
    id: "volume_profile",
    name: "Volume Profile",
    nameAr: "ملف الحجم",
    icon: BarChart3,
    enabled: false,
    color: "#FF9800",
  },
  {
    id: "entry_exit",
    name: "Entry/Exit",
    nameAr: "الدخول/الخروج",
    icon: Target,
    enabled: true,
    color: "#FF1744",
  },
  {
    id: "prediction",
    name: "AI Prediction",
    nameAr: "التنبؤ الذكي",
    icon: Sparkles,
    enabled: true,
    color: "#F5C518",
  },
];

// ============================================================================
// Trading Mode Configs
// ============================================================================

const TRADING_MODES: {
  id: TradingMode;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  color: string;
  defaultLayers: string[];
}[] = [
  {
    id: "scalping",
    name: "Scalping",
    nameAr: "سكالبنج",
    description: "Quick trades (minutes)",
    descriptionAr: "صفقات سريعة (دقائق)",
    icon: Zap,
    color: "#FF1744",
    defaultLayers: ["sr_zones", "order_blocks", "entry_exit", "prediction"],
  },
  {
    id: "day_trading",
    name: "Day Trading",
    nameAr: "تداول يومي",
    description: "Intraday trades (hours)",
    descriptionAr: "صفقات يومية (ساعات)",
    icon: Clock,
    color: "#F5C518",
    defaultLayers: [
      "sr_zones",
      "order_blocks",
      "fvg",
      "fibonacci",
      "entry_exit",
      "prediction",
    ],
  },
  {
    id: "swing",
    name: "Swing",
    nameAr: "سوينج",
    description: "Multi-day trades",
    descriptionAr: "صفقات متعددة الأيام",
    icon: TrendingUp,
    color: "#00E676",
    defaultLayers: [
      "sr_zones",
      "fibonacci",
      "volume_profile",
      "entry_exit",
      "prediction",
    ],
  },
  {
    id: "custom",
    name: "Custom",
    nameAr: "مخصص",
    description: "Your own settings",
    descriptionAr: "إعداداتك الخاصة",
    icon: Settings,
    color: "#7C4DFF",
    defaultLayers: [],
  },
];

// ============================================================================
// Main Control Panel
// ============================================================================

export function ChartControlPanel({
  layers,
  onLayerToggle,
  tradingMode,
  onModeChange,
  showAIPanel = true,
  onAIPanelToggle,
  predictionPeriod = "day",
  onPredictionPeriodChange,
  onShowAccuracy,
  lang = "ar",
}: ChartControlPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showModeSelector, setShowModeSelector] = useState(false);

  const currentMode =
    TRADING_MODES.find((m) => m.id === tradingMode) || TRADING_MODES[3];
  const enabledLayersCount = layers.filter((l) => l.enabled).length;

  return (
    <div className="relative">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center gap-2 bg-zinc-900/90 backdrop-blur-xl rounded-xl p-2 border border-zinc-800/50">
        {/* Mode Selector Button */}
        <button
          onClick={() => setShowModeSelector(!showModeSelector)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors hover:bg-zinc-800"
          style={{ backgroundColor: `${currentMode.color}15` }}
        >
          <currentMode.icon
            className="w-4 h-4"
            style={{ color: currentMode.color }}
          />
          <span
            className="text-xs font-medium"
            style={{ color: currentMode.color }}
          >
            {lang === "ar" ? currentMode.nameAr : currentMode.name}
          </span>
          <ChevronDown className="w-3 h-3 text-zinc-500" />
        </button>

        {/* Divider */}
        <div className="w-px h-6 bg-zinc-800" />

        {/* Quick Layer Toggles */}
        <div className="flex items-center gap-1">
          {layers.slice(0, 4).map((layer) => (
            <button
              key={layer.id}
              onClick={() => onLayerToggle(layer.id)}
              className={`p-1.5 rounded-lg transition-all ${
                layer.enabled
                  ? "bg-zinc-800"
                  : "bg-transparent hover:bg-zinc-800/50"
              }`}
              title={lang === "ar" ? layer.nameAr : layer.name}
            >
              <layer.icon
                className="w-3.5 h-3.5 transition-colors"
                style={{ color: layer.enabled ? layer.color : "#52525b" }}
              />
            </button>
          ))}
        </div>

        {/* Expand Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-zinc-800/50 hover:bg-zinc-800 transition-colors"
        >
          <Layers className="w-3.5 h-3.5 text-zinc-400" />
          <span className="text-[10px] text-zinc-400 font-mono">
            {enabledLayersCount}/{layers.length}
          </span>
          {isExpanded ? (
            <ChevronUp className="w-3 h-3 text-zinc-500" />
          ) : (
            <ChevronDown className="w-3 h-3 text-zinc-500" />
          )}
        </button>

        {/* Prediction Period Toggle (Day/Week) */}
        {onPredictionPeriodChange && (
          <button
            onClick={() =>
              onPredictionPeriodChange(
                predictionPeriod === "day" ? "week" : "day"
              )
            }
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-all ${
              predictionPeriod === "week"
                ? "bg-[#F5C518]/20"
                : "bg-transparent hover:bg-zinc-800/50"
            }`}
            title={
              lang === "ar"
                ? predictionPeriod === "day"
                  ? "التنبؤ لأسبوع"
                  : "التنبؤ ليوم"
                : predictionPeriod === "day"
                ? "Predict Week"
                : "Predict Day"
            }
          >
            <Calendar
              className={`w-3.5 h-3.5 ${
                predictionPeriod === "week" ? "text-[#F5C518]" : "text-zinc-500"
              }`}
            />
            <span
              className={`text-[10px] font-mono ${
                predictionPeriod === "week" ? "text-[#F5C518]" : "text-zinc-500"
              }`}
            >
              {predictionPeriod === "week"
                ? lang === "ar"
                  ? "أسبوع"
                  : "Week"
                : lang === "ar"
                ? "يوم"
                : "Day"}
            </span>
          </button>
        )}

        {/* AI Panel Toggle */}
        {onAIPanelToggle && (
          <button
            onClick={onAIPanelToggle}
            className={`p-1.5 rounded-lg transition-all ${
              showAIPanel
                ? "bg-[#F5C518]/20"
                : "bg-transparent hover:bg-zinc-800/50"
            }`}
            title={lang === "ar" ? "لوحة الذكاء الاصطناعي" : "AI Panel"}
          >
            <Brain
              className="w-4 h-4"
              style={{ color: showAIPanel ? "#F5C518" : "#52525b" }}
            />
          </button>
        )}

        {/* Accuracy Button */}
        {onShowAccuracy && (
          <>
            <div className="w-px h-6 bg-zinc-800" />
            <button
              onClick={onShowAccuracy}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-transparent hover:bg-zinc-800/50 transition-all"
              title={
                lang === "ar" ? "عرض دقة التنبؤات" : "View Prediction Accuracy"
              }
            >
              <Award className="w-3.5 h-3.5 text-[#F5C518]" />
              <span className="text-[10px] text-zinc-400 font-medium">
                {lang === "ar" ? "الدقة" : "Accuracy"}
              </span>
            </button>
          </>
        )}
      </div>

      {/* Mode Selector Dropdown */}
      <AnimatePresence>
        {showModeSelector && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 mt-2 bg-zinc-900/95 backdrop-blur-xl rounded-xl border border-zinc-800/50 p-2 z-50 min-w-[200px]"
          >
            {TRADING_MODES.map((mode) => (
              <button
                key={mode.id}
                onClick={() => {
                  onModeChange(mode.id);
                  setShowModeSelector(false);
                }}
                className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors ${
                  tradingMode === mode.id
                    ? "bg-zinc-800"
                    : "hover:bg-zinc-800/50"
                }`}
              >
                <mode.icon className="w-4 h-4" style={{ color: mode.color }} />
                <div className="flex-1 text-left">
                  <div className="text-xs font-medium text-white">
                    {lang === "ar" ? mode.nameAr : mode.name}
                  </div>
                  <div className="text-[10px] text-zinc-500">
                    {lang === "ar" ? mode.descriptionAr : mode.description}
                  </div>
                </div>
                {tradingMode === mode.id && (
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: mode.color }}
                  />
                )}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanded Layers Panel */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-2 bg-zinc-900/95 backdrop-blur-xl rounded-xl border border-zinc-800/50 overflow-hidden"
          >
            <div className="p-3">
              <div className="text-[10px] text-zinc-500 mb-2 font-medium">
                {lang === "ar" ? "طبقات التشارت" : "Chart Layers"}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {layers.map((layer) => (
                  <button
                    key={layer.id}
                    onClick={() => onLayerToggle(layer.id)}
                    className={`flex items-center gap-2 p-2 rounded-lg transition-all ${
                      layer.enabled
                        ? "bg-zinc-800"
                        : "bg-zinc-800/30 hover:bg-zinc-800/50"
                    }`}
                  >
                    <layer.icon
                      className="w-4 h-4"
                      style={{ color: layer.enabled ? layer.color : "#52525b" }}
                    />
                    <span
                      className="text-xs flex-1 text-left"
                      style={{ color: layer.enabled ? "#fff" : "#71717a" }}
                    >
                      {lang === "ar" ? layer.nameAr : layer.name}
                    </span>
                    {layer.enabled ? (
                      <Eye className="w-3 h-3 text-zinc-400" />
                    ) : (
                      <EyeOff className="w-3 h-3 text-zinc-600" />
                    )}
                  </button>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2 mt-3 pt-3 border-t border-zinc-800">
                <button
                  onClick={() =>
                    layers.forEach((l) => !l.enabled && onLayerToggle(l.id))
                  }
                  className="flex-1 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-[10px] text-zinc-400 transition-colors"
                >
                  {lang === "ar" ? "تفعيل الكل" : "Enable All"}
                </button>
                <button
                  onClick={() =>
                    layers.forEach((l) => l.enabled && onLayerToggle(l.id))
                  }
                  className="flex-1 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-[10px] text-zinc-400 transition-colors"
                >
                  {lang === "ar" ? "إلغاء الكل" : "Disable All"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================================
// Mini Control Bar (for Mobile)
// ============================================================================

interface MiniControlBarProps {
  layers: ChartLayerConfig[];
  onLayerToggle: (layerId: string) => void;
  onExpandClick?: () => void;
}

export function MiniControlBar({
  layers,
  onLayerToggle,
  onExpandClick,
}: MiniControlBarProps) {
  return (
    <div className="flex items-center gap-1 bg-zinc-900/80 backdrop-blur-md rounded-full px-2 py-1">
      {layers.slice(0, 5).map((layer) => (
        <button
          key={layer.id}
          onClick={() => onLayerToggle(layer.id)}
          className={`p-1.5 rounded-full transition-all ${
            layer.enabled ? "bg-zinc-800" : "bg-transparent"
          }`}
        >
          <layer.icon
            className="w-3 h-3"
            style={{ color: layer.enabled ? layer.color : "#52525b" }}
          />
        </button>
      ))}

      {onExpandClick && (
        <button
          onClick={onExpandClick}
          className="p-1.5 rounded-full bg-zinc-800/50 hover:bg-zinc-800 transition-colors"
        >
          <Settings className="w-3 h-3 text-zinc-400" />
        </button>
      )}
    </div>
  );
}

// ============================================================================
// Layer Toggle Hook
// ============================================================================

export function useChartLayers(
  initialLayers: ChartLayerConfig[] = DEFAULT_LAYERS
) {
  const [layers, setLayers] = useState(initialLayers);

  const toggleLayer = (layerId: string) => {
    setLayers((prev) =>
      prev.map((layer) =>
        layer.id === layerId ? { ...layer, enabled: !layer.enabled } : layer
      )
    );
  };

  const setLayerEnabled = (layerId: string, enabled: boolean) => {
    setLayers((prev) =>
      prev.map((layer) =>
        layer.id === layerId ? { ...layer, enabled } : layer
      )
    );
  };

  const applyModePreset = (mode: TradingMode) => {
    const modeConfig = TRADING_MODES.find((m) => m.id === mode);
    if (modeConfig && mode !== "custom") {
      setLayers((prev) =>
        prev.map((layer) => ({
          ...layer,
          enabled: modeConfig.defaultLayers.includes(layer.id),
        }))
      );
    }
  };

  const isLayerEnabled = (layerId: string) => {
    return layers.find((l) => l.id === layerId)?.enabled || false;
  };

  return {
    layers,
    toggleLayer,
    setLayerEnabled,
    applyModePreset,
    isLayerEnabled,
  };
}

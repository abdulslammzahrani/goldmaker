/**
 * Speculation Components Index
 * تصدير جميع مكونات المضاربة الذكية
 */

// Chart Layers
export { SmartZonesLayer, ZoneLabel, ZoneTooltip, ZonesSummary } from './SmartZonesLayer';
export { 
  SMCLayer, 
  OrderBlocksLayer, 
  FVGLayer, 
  StructureBreaksLayer, 
  LiquidityPoolsLayer,
  SMCSummary,
  OBTooltip,
  FVGTooltip 
} from './SMCLayer';
export { FibonacciLayer, FibonacciSummary, FibTooltip } from './FibonacciLayer';
export { 
  VolumeProfileLayer, 
  VolumeHistogram, 
  VolumeProfileSummary, 
  VolumeNodeTooltip 
} from './VolumeProfileLayer';
export { 
  EntryExitMarkersLayer, 
  TradeSetupPanel, 
  QuickTradeButtons,
  type TradeSetup 
} from './EntryExitMarkers';

// Control Panel
export { 
  ChartControlPanel, 
  MiniControlBar,
  useChartLayers,
  DEFAULT_LAYERS,
  type ChartLayerConfig,
  type TradingMode 
} from './ChartControlPanel';

// Alerts
export { AlertsOverlay, AlertsPanel, AlertToast, AlertsBell } from './AlertsOverlay';

// Prediction Layer
export { 
  PredictionLineLayer, 
  PredictionDirection, 
  PredictionTargetsPanel, 
  ScenarioSelector,
  PredictionTimeline,
  PredictionBadge,
} from './PredictionLayer';

export { 
  PredictionSummary, 
  CompactPredictionWidget, 
  PredictionConfidenceMeter 
} from './PredictionSummary';

// Main Smart Chart
export { SmartSpeculationChart, default as SmartSpeculationChartDefault } from './SmartSpeculationChart';

// Re-export existing components
export { default as ActiveSignalCard } from './ActiveSignalCard';
export { default as EntryExitPanel } from './EntryExitPanel';
export { default as LivePriceCard } from './LivePriceCard';
export { default as MarketSpeedMeter } from './MarketSpeedMeter';
export { default as QuickTradeButtons as LegacyQuickTradeButtons } from './QuickTradeButtons';
export { default as ScalpingTools } from './ScalpingTools';
export { default as TrendIndicator } from './TrendIndicator';

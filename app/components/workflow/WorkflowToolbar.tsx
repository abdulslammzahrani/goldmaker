/**
 * WorkflowToolbar Component
 * شريط أدوات المحرر
 */

import { motion } from 'motion/react';
import {
  Play,
  Square,
  Save,
  FolderOpen,
  Download,
  Upload,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Settings,
  HelpCircle,
  FlaskConical,
  Sliders,
  Plug,
  Activity,
  Group,
  Ungroup,
  PlusCircle,
} from 'lucide-react';

interface WorkflowToolbarProps {
  workflowName: string;
  isRunning: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onRun: () => void;
  onStop: () => void;
  onSave: () => void;
  onLoad: () => void;
  onExport: () => void;
  onImport: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onReset: () => void;
  onSettings: () => void;
  onABTest?: () => void;
  onAPIHub?: () => void;
  onStatusPanel?: () => void;
  onGroup?: () => void;
  onUngroup?: () => void;
  onAddToGroup?: () => void;
  canGroup?: boolean;
  canUngroup?: boolean;
  canAddToGroup?: boolean;
}

export function WorkflowToolbar({
  workflowName,
  isRunning,
  canUndo,
  canRedo,
  onRun,
  onStop,
  onSave,
  onLoad,
  onExport,
  onImport,
  onUndo,
  onRedo,
  onZoomIn,
  onZoomOut,
  onFitView,
  onReset,
  onSettings,
  onABTest,
  onAPIHub,
  onStatusPanel,
  onGroup,
  onUngroup,
  onAddToGroup,
  canGroup = false,
  canUngroup = false,
  canAddToGroup = false,
}: WorkflowToolbarProps) {
  const ToolButton = ({
    icon: Icon,
    label,
    onClick,
    disabled = false,
    active = false,
    danger = false,
  }: {
    icon: any;
    label: string;
    onClick: () => void;
    disabled?: boolean;
    active?: boolean;
    danger?: boolean;
  }) => (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.05 }}
      whileTap={{ scale: disabled ? 1 : 0.95 }}
      onClick={onClick}
      disabled={disabled}
      className={`
        p-2 rounded-lg transition-all
        ${disabled ? 'opacity-40 cursor-not-allowed' : 'hover:bg-zinc-700'}
        ${active ? 'bg-[#7C4DFF] text-white' : ''}
        ${danger ? 'hover:bg-[#FF1744]/20 text-[#FF1744]' : ''}
      `}
      title={label}
    >
      <Icon className="w-4 h-4" />
    </motion.button>
  );

  const Divider = () => (
    <div className="w-px h-6 bg-zinc-700 mx-1" />
  );

  return (
    <div className="h-14 bg-zinc-900 border-b border-zinc-800 px-4 flex items-center justify-between">
      {/* Left: Workflow Name & Run Controls */}
      <div className="flex items-center gap-4">
        {/* Run/Stop */}
        <div className="flex items-center gap-1 bg-zinc-800 rounded-lg p-1">
          {isRunning ? (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onStop}
              className="flex items-center gap-2 px-4 py-2 bg-[#FF1744] text-white rounded-lg font-medium text-sm"
            >
              <Square className="w-4 h-4" />
              إيقاف
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onRun}
              className="flex items-center gap-2 px-4 py-2 bg-[#00E676] text-zinc-950 rounded-lg font-medium text-sm"
            >
              <Play className="w-4 h-4" />
              تشغيل
            </motion.button>
          )}
        </div>

        <Divider />

        {/* Workflow Name */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono text-zinc-400">Workflow:</span>
          <span className="text-sm font-bold text-white">{workflowName}</span>
        </div>
      </div>

      {/* Center: Edit Controls */}
      <div className="flex items-center gap-1 bg-zinc-800 rounded-lg p-1">
        <ToolButton icon={Undo} label="تراجع" onClick={onUndo} disabled={!canUndo} />
        <ToolButton icon={Redo} label="إعادة" onClick={onRedo} disabled={!canRedo} />
        <Divider />
        <ToolButton 
          icon={Group} 
          label="تجميع العقد المحددة" 
          onClick={onGroup || (() => {})} 
          disabled={!canGroup}
          active={canGroup}
        />
        <ToolButton 
          icon={Ungroup} 
          label="فك التجميع" 
          onClick={onUngroup || (() => {})} 
          disabled={!canUngroup}
        />
        <ToolButton 
          icon={PlusCircle} 
          label="إضافة للمجموعة" 
          onClick={onAddToGroup || (() => {})} 
          disabled={!canAddToGroup}
          active={canAddToGroup}
        />
        <Divider />
        <ToolButton icon={ZoomOut} label="تصغير" onClick={onZoomOut} />
        <ToolButton icon={ZoomIn} label="تكبير" onClick={onZoomIn} />
        <ToolButton icon={Maximize2} label="ملء الشاشة" onClick={onFitView} />
        <Divider />
        <ToolButton icon={RotateCcw} label="إعادة تعيين" onClick={onReset} danger />
      </div>

      {/* Right: File Controls */}
      <div className="flex items-center gap-1 bg-zinc-800 rounded-lg p-1">
        <ToolButton icon={Save} label="حفظ" onClick={onSave} />
        <ToolButton icon={FolderOpen} label="فتح" onClick={onLoad} />
        <Divider />
        <ToolButton icon={Download} label="تصدير" onClick={onExport} />
        <ToolButton icon={Upload} label="استيراد" onClick={onImport} />
        <Divider />
        <ToolButton icon={Activity} label="حالة الـ Workflow" onClick={onStatusPanel || (() => {})} />
        <ToolButton icon={Plug} label="مركز APIs" onClick={onAPIHub || (() => {})} />
        <ToolButton icon={Sliders} label="ضبط المعاملات" onClick={onSettings} />
        <ToolButton icon={FlaskConical} label="اختبارات A/B" onClick={onABTest || (() => {})} />
        <ToolButton icon={HelpCircle} label="مساعدة" onClick={() => {}} />
      </div>
    </div>
  );
}


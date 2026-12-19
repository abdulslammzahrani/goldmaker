/**
 * WorkflowSidebar Component
 * قائمة العقد المتاحة للسحب والإفلات
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronDown,
  ChevronLeft,
  TrendingUp,
  Newspaper,
  BarChart3,
  Globe2,
  Sigma,
  Heart,
  Target,
  Activity,
  Brain,
  Zap,
  Radio,
  Bell,
  Monitor,
  Search,
  GripVertical,
} from 'lucide-react';
import { NodeCategory, nodesByCategory, NodeTypeDefinition } from './utils/nodeTypes';

interface WorkflowSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  onDragStart: (event: React.DragEvent, nodeType: string) => void;
}

const categoryInfo: Record<NodeCategory, { label: string; labelAr: string; color: string }> = {
  input: { label: 'Inputs', labelAr: 'المدخلات', color: '#F5C518' },
  processing: { label: 'Processing', labelAr: 'المعالجة', color: '#00BCD4' },
  ai: { label: 'AI', labelAr: 'الذكاء الاصطناعي', color: '#7C4DFF' },
  output: { label: 'Outputs', labelAr: 'المخرجات', color: '#00E676' },
  group: { label: 'Groups', labelAr: 'المجموعات', color: '#9C27B0' },
};

const iconMap: Record<string, any> = {
  TrendingUp,
  Newspaper,
  BarChart3,
  Globe2,
  Sigma,
  Heart,
  Target,
  Activity,
  Brain,
  Zap,
  Radio,
  Bell,
  Monitor,
};

export function WorkflowSidebar({
  isCollapsed,
  onToggle,
  onDragStart,
}: WorkflowSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<NodeCategory[]>([
    'input', 'processing', 'ai', 'output'
  ]);

  const toggleCategory = (category: NodeCategory) => {
    setExpandedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const filteredNodes = (category: NodeCategory): NodeTypeDefinition[] => {
    const nodes = nodesByCategory[category] || [];
    if (!searchQuery) return nodes;

    const query = searchQuery.toLowerCase();
    return nodes.filter(
      node =>
        node.label.toLowerCase().includes(query) ||
        node.labelAr.includes(query) ||
        node.description.toLowerCase().includes(query)
    );
  };

  const NodeItem = ({ node }: { node: NodeTypeDefinition }) => {
    const Icon = iconMap[node.icon] || Brain;

    return (
      <motion.div
        draggable
        onDragStart={(e) => onDragStart(e as unknown as React.DragEvent, node.type)}
        whileHover={{ scale: 1.02, x: -4 }}
        whileTap={{ scale: 0.98 }}
        className="flex items-center gap-2 p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg cursor-grab active:cursor-grabbing transition-colors group"
      >
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <GripVertical className="w-3 h-3 text-zinc-500" />
        </div>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${node.color}20` }}
        >
          <Icon className="w-4 h-4" style={{ color: node.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-medium text-white truncate">
            {node.labelAr}
          </div>
          <div className="text-[10px] text-zinc-500 truncate">
            {node.label}
          </div>
        </div>
      </motion.div>
    );
  };

  if (isCollapsed) {
    return (
      <div className="w-12 bg-zinc-900 border-l border-zinc-800 flex flex-col items-center py-4">
        <button
          onClick={onToggle}
          className="p-2 hover:bg-zinc-800 rounded-lg transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-zinc-400" />
        </button>
        
        <div className="mt-4 space-y-2">
          {(Object.keys(categoryInfo) as NodeCategory[]).map(category => (
            <div
              key={category}
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${categoryInfo[category].color}20` }}
              title={categoryInfo[category].labelAr}
            >
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: categoryInfo[category].color }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-64 bg-zinc-900 border-l border-zinc-800 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-zinc-800">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-white">العقد</h3>
          <button
            onClick={onToggle}
            className="p-1 hover:bg-zinc-800 rounded transition-colors"
          >
            <ChevronLeft className="w-4 h-4 text-zinc-400 rotate-180" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث..."
            className="w-full h-9 bg-zinc-800 border border-zinc-700 rounded-lg pr-9 pl-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#7C4DFF]"
          />
        </div>
      </div>

      {/* Node Categories */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {(Object.keys(categoryInfo) as NodeCategory[]).map(category => {
          const info = categoryInfo[category];
          const nodes = filteredNodes(category);
          const isExpanded = expandedCategories.includes(category);

          return (
            <div key={category} className="rounded-lg border border-zinc-800 overflow-hidden">
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(category)}
                className="w-full flex items-center justify-between p-3 hover:bg-zinc-800 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: info.color }}
                  />
                  <span className="text-sm font-medium text-white">
                    {info.labelAr}
                  </span>
                  <span className="text-xs text-zinc-500">
                    ({nodes.length})
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-zinc-500 transition-transform ${
                    isExpanded ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Category Nodes */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="px-2 pb-2 space-y-1"
                  >
                    {nodes.map(node => (
                      <NodeItem key={node.id} node={node} />
                    ))}
                    {nodes.length === 0 && (
                      <div className="text-xs text-zinc-500 text-center py-2">
                        لا توجد عقد
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-zinc-800">
        <p className="text-[10px] text-zinc-500 text-center">
          اسحب العقدة وأفلتها على الـ Canvas
        </p>
      </div>
    </div>
  );
}










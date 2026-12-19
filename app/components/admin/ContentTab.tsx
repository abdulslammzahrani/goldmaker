import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Newspaper,
  Plus,
  Edit,
  Trash2,
  Eye,
  Clock,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  FileText,
  Image as ImageIcon,
  Video,
} from 'lucide-react';

interface NewsItem {
  id: string;
  title: string;
  category: 'breaking' | 'market' | 'central-banks' | 'economy';
  impact: 'high' | 'medium' | 'low';
  status: 'published' | 'draft' | 'scheduled';
  views: number;
  publishedAt: string;
  author: string;
}

type ContentSubTab = 'all' | 'published' | 'drafts' | 'scheduled' | 'media';

export function ContentTab() {
  const [selectedCategory, setSelectedCategory] = useState<'all' | NewsItem['category']>('all');
  const [activeSubTab, setActiveSubTab] = useState<ContentSubTab>('all');

  const subTabs = [
    { id: 'all' as ContentSubTab, label: 'الكل', icon: FileText, count: '1,234' },
    { id: 'published' as ContentSubTab, label: 'منشور', icon: CheckCircle, count: '987' },
    { id: 'drafts' as ContentSubTab, label: 'مسودات', icon: Edit, count: '145' },
    { id: 'scheduled' as ContentSubTab, label: 'مجدول', icon: Clock, count: '102' },
    { id: 'media' as ContentSubTab, label: 'الوسائط', icon: ImageIcon, count: '456' },
  ];

  const newsItems: NewsItem[] = [
    {
      id: '1',
      title: 'الفيدرالي يشير إلى خفض الفائدة في مارس',
      category: 'breaking',
      impact: 'high',
      status: 'published',
      views: 12543,
      publishedAt: 'منذ 5 دقائق',
      author: 'محمد أحمد',
    },
    {
      id: '2',
      title: 'الصين تشتري 22 طن من الذهب في الربع الرابع',
      category: 'central-banks',
      impact: 'high',
      status: 'published',
      views: 8234,
      publishedAt: 'منذ ساعة',
      author: 'سارة علي',
    },
    {
      id: '3',
      title: 'توقعات التضخم لعام 2026',
      category: 'economy',
      impact: 'medium',
      status: 'draft',
      views: 0,
      publishedAt: '-',
      author: 'أحمد خالد',
    },
    {
      id: '4',
      title: 'الذهب يكسر حاجز $2,100',
      category: 'market',
      impact: 'high',
      status: 'scheduled',
      views: 0,
      publishedAt: 'غداً 10:00 ص',
      author: 'فاطمة حسن',
    },
    {
      id: '5',
      title: 'تحليل أسبوعي لسوق المعادن الثمينة',
      category: 'market',
      impact: 'low',
      status: 'published',
      views: 3421,
      publishedAt: 'منذ يومين',
      author: 'عمر يوسف',
    },
  ];

  const getCategoryLabel = (category: NewsItem['category']) => {
    const labels = {
      breaking: 'عاجل',
      market: 'السوق',
      'central-banks': 'البنوك المركزية',
      economy: 'الاقتصاد',
    };
    return labels[category];
  };

  const getCategoryColor = (category: NewsItem['category']) => {
    const colors = {
      breaking: '#FF1744',
      market: '#F5C518',
      'central-banks': '#7C4DFF',
      economy: '#00E676',
    };
    return colors[category];
  };

  const getImpactColor = (impact: NewsItem['impact']) => {
    const colors = {
      high: '#FF1744',
      medium: '#F5C518',
      low: '#71717A',
    };
    return colors[impact];
  };

  const getStatusIcon = (status: NewsItem['status']) => {
    const icons = {
      published: { icon: CheckCircle, color: '#00E676' },
      draft: { icon: Edit, color: '#71717A' },
      scheduled: { icon: Clock, color: '#F5C518' },
    };
    return icons[status];
  };

  const filteredNews =
    selectedCategory === 'all'
      ? newsItems
      : newsItems.filter((item) => item.category === selectedCategory);

  const stats = [
    {
      label: 'إجمالي المقالات',
      value: '1,234',
      change: '+45',
      color: '#7C4DFF',
      icon: Newspaper,
    },
    {
      label: 'منشورة',
      value: '987',
      change: '+23',
      color: '#00E676',
      icon: CheckCircle,
    },
    {
      label: 'مسودات',
      value: '145',
      change: '+12',
      color: '#71717A',
      icon: Edit,
    },
    {
      label: 'مجدولة',
      value: '102',
      change: '+10',
      color: '#F5C518',
      icon: Clock,
    },
  ];

  return (
    <div className="max-w-[1600px] mx-auto space-y-6">
      {/* Sub Tabs */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-2">
        <div className="flex items-center gap-2 overflow-x-auto">
          {subTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`relative flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-500 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeContentSubTab"
                    className="absolute inset-0 bg-zinc-800 rounded-lg"
                    style={{ zIndex: -1 }}
                  />
                )}
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium">{tab.label}</span>
                <span className="text-xs font-mono px-2 py-0.5 bg-zinc-900 rounded-full">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className="w-5 h-5" style={{ color: stat.color }} />
                <span className="text-xs font-bold text-[#00E676]">{stat.change}</span>
              </div>
              <div className="text-2xl font-bold mb-1">{stat.value}</div>
              <div className="text-xs text-zinc-500">{stat.label}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
        <div className="flex items-center justify-between">
          {/* Categories */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedCategory === 'all'
                  ? 'bg-[#F5C518] text-zinc-950'
                  : 'bg-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              الكل
            </button>
            {(['breaking', 'market', 'central-banks', 'economy'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-zinc-700 text-white'
                    : 'bg-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                {getCategoryLabel(cat)}
              </button>
            ))}
          </div>

          {/* Add Button */}
          <button className="flex items-center gap-2 px-4 py-2 bg-[#00E676] hover:bg-[#00E676]/90 text-zinc-950 rounded-lg font-medium transition-all">
            <Plus className="w-4 h-4" />
            إضافة مقال
          </button>
        </div>
      </div>

      {/* News List */}
      <div className="space-y-3">
        {filteredNews.map((item, idx) => {
          const statusIcon = getStatusIcon(item.status);
          const StatusIcon = statusIcon.icon;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-5 hover:border-zinc-700 transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                {/* Content */}
                <div className="flex-1">
                  {/* Title */}
                  <h3 className="text-lg font-bold mb-3">{item.title}</h3>

                  {/* Meta */}
                  <div className="flex items-center gap-4 flex-wrap">
                    {/* Category */}
                    <div
                      className="px-2.5 py-1 rounded text-xs font-bold"
                      style={{
                        backgroundColor: `${getCategoryColor(item.category)}20`,
                        color: getCategoryColor(item.category),
                      }}
                    >
                      {getCategoryLabel(item.category)}
                    </div>

                    {/* Impact */}
                    <div className="flex items-center gap-1.5">
                      <AlertCircle
                        className="w-3.5 h-3.5"
                        style={{ color: getImpactColor(item.impact) }}
                      />
                      <span className="text-xs text-zinc-500">
                        تأثير{' '}
                        {item.impact === 'high' && 'عالي'}
                        {item.impact === 'medium' && 'متوسط'}
                        {item.impact === 'low' && 'منخفض'}
                      </span>
                    </div>

                    {/* Status */}
                    <div className="flex items-center gap-1.5">
                      <StatusIcon className="w-3.5 h-3.5" style={{ color: statusIcon.color }} />
                      <span className="text-xs text-zinc-500">
                        {item.status === 'published' && 'منشور'}
                        {item.status === 'draft' && 'مسودة'}
                        {item.status === 'scheduled' && 'مجدول'}
                      </span>
                    </div>

                    {/* Views */}
                    {item.status === 'published' && (
                      <div className="flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5 text-zinc-500" />
                        <span className="text-xs text-zinc-500 font-mono">
                          {item.views.toLocaleString()} مشاهدة
                        </span>
                      </div>
                    )}

                    {/* Time */}
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-zinc-500" />
                      <span className="text-xs text-zinc-500">{item.publishedAt}</span>
                    </div>

                    {/* Author */}
                    <span className="text-xs text-zinc-600">بواسطة {item.author}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button className="w-9 h-9 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg flex items-center justify-center transition-all group">
                    <Eye className="w-4 h-4 text-zinc-400 group-hover:text-[#F5C518]" />
                  </button>
                  <button className="w-9 h-9 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg flex items-center justify-center transition-all group">
                    <Edit className="w-4 h-4 text-zinc-400 group-hover:text-[#7C4DFF]" />
                  </button>
                  <button className="w-9 h-9 bg-zinc-800 hover:bg-[#FF1744]/10 border border-zinc-700 hover:border-[#FF1744] rounded-lg flex items-center justify-center transition-all group">
                    <Trash2 className="w-4 h-4 text-zinc-400 group-hover:text-[#FF1744]" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredNews.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg">
          <Newspaper className="w-12 h-12 text-zinc-700 mb-3" />
          <p className="text-zinc-500">لا توجد مقالات في هذه الفئة</p>
        </div>
      )}
    </div>
  );
}
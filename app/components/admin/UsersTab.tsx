import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Users,
  Search,
  Filter,
  MoreVertical,
  UserCheck,
  UserX,
  Shield,
  Mail,
  Calendar,
  TrendingUp,
  Eye,
  UserPlus,
  Crown,
  Award,
} from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'premium';
  status: 'active' | 'inactive' | 'suspended';
  joinDate: string;
  lastActive: string;
  trades: number;
  balance: string;
}

type UsersSubTab = 'all' | 'active' | 'premium' | 'admins' | 'suspended';

export function UsersTab() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'admin' | 'user' | 'premium'>('all');
  const [activeSubTab, setActiveSubTab] = useState<UsersSubTab>('all');

  const subTabs = [
    { id: 'all' as UsersSubTab, label: 'الكل', icon: Users, count: '12,543' },
    { id: 'active' as UsersSubTab, label: 'نشطين', icon: UserCheck, count: '8,234' },
    { id: 'premium' as UsersSubTab, label: 'مميزين', icon: Crown, count: '1,234' },
    { id: 'admins' as UsersSubTab, label: 'مديرين', icon: Shield, count: '12' },
    { id: 'suspended' as UsersSubTab, label: 'موقوفين', icon: UserX, count: '45' },
  ];

  const users: User[] = [
    {
      id: '1',
      name: 'محمد أحمد',
      email: 'mohammed@example.com',
      role: 'premium',
      status: 'active',
      joinDate: '2025-01-01',
      lastActive: 'منذ 5 دقائق',
      trades: 234,
      balance: '$12,500',
    },
    {
      id: '2',
      name: 'سارة علي',
      email: 'sara@example.com',
      role: 'user',
      status: 'active',
      joinDate: '2025-01-03',
      lastActive: 'منذ ساعة',
      trades: 45,
      balance: '$3,200',
    },
    {
      id: '3',
      name: 'أحمد خالد',
      email: 'ahmed@example.com',
      role: 'admin',
      status: 'active',
      joinDate: '2024-12-15',
      lastActive: 'منذ 10 دقائق',
      trades: 567,
      balance: '$45,000',
    },
    {
      id: '4',
      name: 'فاطمة حسن',
      email: 'fatima@example.com',
      role: 'user',
      status: 'inactive',
      joinDate: '2025-01-05',
      lastActive: 'منذ يومين',
      trades: 12,
      balance: '$1,800',
    },
    {
      id: '5',
      name: 'عمر يوسف',
      email: 'omar@example.com',
      role: 'premium',
      status: 'active',
      joinDate: '2024-12-20',
      lastActive: 'منذ 30 دقيقة',
      trades: 189,
      balance: '$23,400',
    },
  ];

  const getRoleBadge = (role: User['role']) => {
    const styles = {
      admin: { bg: '#FF174420', text: '#FF1744', label: 'مدير' },
      premium: { bg: '#F5C51820', text: '#F5C518', label: 'مميز' },
      user: { bg: '#71717A20', text: '#A1A1AA', label: 'عادي' },
    };
    return styles[role];
  };

  const getStatusColor = (status: User['status']) => {
    const colors = {
      active: '#00E676',
      inactive: '#71717A',
      suspended: '#FF1744',
    };
    return colors[status];
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const stats = [
    { label: 'إجمالي المستخدمين', value: '12,543', icon: Users, color: '#7C4DFF' },
    { label: 'نشطين اليوم', value: '8,234', icon: UserCheck, color: '#00E676' },
    { label: 'حسابات مميزة', value: '1,234', icon: Shield, color: '#F5C518' },
    { label: 'موقوفين', value: '45', icon: UserX, color: '#FF1744' },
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
                    layoutId="activeUsersSubTab"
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
              </div>
              <div className="text-2xl font-bold mb-1">{stat.value}</div>
              <div className="text-xs text-zinc-500">{stat.label}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
            <input
              type="text"
              placeholder="بحث عن مستخدم..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg pr-10 pl-4 py-2.5 text-sm focus:outline-none focus:border-[#F5C518] transition-all"
            />
          </div>

          {/* Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-zinc-500" />
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value as any)}
              className="bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#F5C518] transition-all"
            >
              <option value="all">جميع الأدوار</option>
              <option value="admin">مدير</option>
              <option value="premium">مميز</option>
              <option value="user">عادي</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 rounded-lg overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-800/50 border-b border-zinc-700">
              <tr>
                <th className="text-right px-6 py-4 text-sm font-medium text-zinc-400">
                  المستخدم
                </th>
                <th className="text-right px-6 py-4 text-sm font-medium text-zinc-400">الدور</th>
                <th className="text-right px-6 py-4 text-sm font-medium text-zinc-400">الحالة</th>
                <th className="text-right px-6 py-4 text-sm font-medium text-zinc-400">
                  التداولات
                </th>
                <th className="text-right px-6 py-4 text-sm font-medium text-zinc-400">الرصيد</th>
                <th className="text-right px-6 py-4 text-sm font-medium text-zinc-400">
                  آخر نشاط
                </th>
                <th className="text-right px-6 py-4 text-sm font-medium text-zinc-400">
                  إجراءات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {filteredUsers.map((user, idx) => {
                const roleBadge = getRoleBadge(user.role);

                return (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="hover:bg-zinc-800/30 transition-colors"
                  >
                    {/* User Info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-[#F5C518] to-[#F5C518]/60 rounded-lg flex items-center justify-center">
                          <span className="font-bold text-zinc-950">
                            {user.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-xs text-zinc-500 flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="px-6 py-4">
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold"
                        style={{
                          backgroundColor: roleBadge.bg,
                          color: roleBadge.text,
                        }}
                      >
                        {roleBadge.label}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: getStatusColor(user.status) }}
                        />
                        <span className="text-sm text-zinc-400">
                          {user.status === 'active' && 'نشط'}
                          {user.status === 'inactive' && 'غير نشط'}
                          {user.status === 'suspended' && 'موقوف'}
                        </span>
                      </div>
                    </td>

                    {/* Trades */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[#00E676]" />
                        <span className="font-mono text-sm">{user.trades}</span>
                      </div>
                    </td>

                    {/* Balance */}
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-[#F5C518]">{user.balance}</span>
                    </td>

                    {/* Last Active */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-xs text-zinc-500">
                        <Calendar className="w-3 h-3" />
                        {user.lastActive}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button className="w-8 h-8 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg flex items-center justify-center transition-all group">
                          <Eye className="w-4 h-4 text-zinc-400 group-hover:text-[#F5C518]" />
                        </button>
                        <button className="w-8 h-8 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg flex items-center justify-center transition-all group">
                          <MoreVertical className="w-4 h-4 text-zinc-400 group-hover:text-white" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredUsers.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12">
            <Users className="w-12 h-12 text-zinc-700 mb-3" />
            <p className="text-zinc-500">لا توجد نتائج</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
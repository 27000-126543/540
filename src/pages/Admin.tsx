import { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Users,
  FolderKanban,
  Presentation,
  Award,
  Download,
  Filter,
  Sparkles,
  LineChart,
  PieChart as PieChartIcon,
  Calendar,
  ChevronDown,
} from 'lucide-react';
import {
  LineChart as RechartsLineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useAdminStore } from '@/store/useAdminStore';
import { cn } from '@/lib/utils';
import { FIELDS } from '@/types';

const Admin = () => {
  const [fieldFilter, setFieldFilter] = useState('all');
  const [timeRange, setTimeRange] = useState('6months');
  const [showFieldDropdown, setShowFieldDropdown] = useState(false);

  const stats = useAdminStore(state => state.stats);
  const prediction = useAdminStore(state => state.prediction);
  const monthlyReports = useAdminStore(state => state.monthlyReports);

  const statCards = [
    { title: '项目总数', value: stats.totalProjects, unit: '个', change: `+${stats.newProjectsThisMonth} 本月`, icon: FolderKanban, color: 'from-blue-500 to-primary-600', bgColor: 'bg-blue-50' },
    { title: '融资总额', value: (stats.totalFunding / 10000).toFixed(1), unit: '亿', change: `+${(stats.fundingThisMonth / 1000).toFixed(1)}千万 本月`, icon: TrendingUp, color: 'from-emerald-500 to-teal-600', bgColor: 'bg-emerald-50' },
    { title: '总用户数', value: stats.totalUsers, unit: '人', change: `+${stats.newUsersThisMonth} 本月`, icon: Users, color: 'from-violet-500 to-purple-600', bgColor: 'bg-violet-50' },
    { title: '匹配成功率', value: stats.matchSuccessRate, unit: '%', change: '较上月+3.2%', icon: Award, color: 'from-amber-500 to-orange-600', bgColor: 'bg-amber-50' },
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#84cc16', '#f97316'];

  const industryData = stats.industryFunding.map(item => ({
    name: item.industry,
    value: item.amount,
  }));

  const exportReport = () => {
    const report = useAdminStore.getState().exportReport(monthlyReports[monthlyReports.length - 1].month);
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `月度运营报表_${new Date().toLocaleDateString()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">管理看板</h1>
          <p className="text-slate-500 mt-1">实时监控平台运营数据</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => setShowFieldDropdown(!showFieldDropdown)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm hover:bg-slate-50 transition-colors"
            >
              <Filter className="w-4 h-4 text-slate-400" />
              {fieldFilter === 'all' ? '全部领域' : fieldFilter}
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>
            {showFieldDropdown && (
              <div className="absolute top-full right-0 mt-1 w-40 bg-white rounded-lg shadow-lg border border-slate-100 py-1 z-10">
                <button
                  onClick={() => { setFieldFilter('all'); setShowFieldDropdown(false); }}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-slate-50"
                >
                  全部领域
                </button>
                {FIELDS.slice(0, 6).map(field => (
                  <button
                    key={field}
                    onClick={() => { setFieldFilter(field); setShowFieldDropdown(false); }}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-slate-50"
                  >
                    {field}
                  </button>
                ))}
              </div>
            )}
          </div>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm"
          >
            <option value="1month">近1个月</option>
            <option value="3months">近3个月</option>
            <option value="6months">近6个月</option>
            <option value="1year">近1年</option>
          </select>
          <button
            onClick={exportReport}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors"
          >
            <Download className="w-4 h-4" />
            导出报表
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white rounded-2xl p-5 border border-slate-100 shadow-soft hover:shadow-medium transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-start justify-between">
                <div className={`p-3 rounded-xl ${card.bgColor}`}>
                  <Icon className={`w-6 h-6 text-${card.color.split(' ')[0].replace('from-', '')}`} style={{ color: '#3b82f6' }} />
                </div>
                <span className="text-xs text-slate-400">{card.change}</span>
              </div>
              <div className="mt-4">
                <p className="text-sm text-slate-500">{card.title}</p>
                <p className="text-3xl font-bold text-slate-800 mt-1 font-display">
                  {card.value}
                  <span className="text-lg font-normal text-slate-400 ml-1">{card.unit}</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <LineChart className="w-5 h-5 text-primary-500" />
              融资趋势
            </h2>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsLineChart data={stats.fundingTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                  }}
                  formatter={(value: number) => [`${value}万`, '融资额']}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="url(#colorGradient)"
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#1e3a8a" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
              </RechartsLineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-6 flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-emerald-500" />
            行业分布
          </h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={industryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {industryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => [`${value}万`, '融资额']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {industryData.slice(0, 4).map((item, index) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                <span className="text-xs text-slate-600 truncate">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-violet-500" />
            项目领域分布
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.projectsByField} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" stroke="#94a3b8" fontSize={12} />
                <YAxis dataKey="field" type="category" stroke="#94a3b8" fontSize={12} width={80} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                  }}
                  formatter={(value: number) => [`${value}个`, '项目数']}
                />
                <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 rounded-2xl border border-amber-100 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            热门赛道预测
          </h2>
          
          <div className="space-y-4">
            {prediction.hotTracks.map((track, index) => (
              <div key={track.track} className="bg-white/60 backdrop-blur-sm rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      'w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold',
                      index === 0 ? 'bg-amber-500 text-white' :
                      index === 1 ? 'bg-slate-300 text-white' :
                      index === 2 ? 'bg-amber-700 text-white' :
                      'bg-slate-100 text-slate-500'
                    )}>
                      {index + 1}
                    </span>
                    <span className="font-medium text-slate-800">{track.track}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-lg font-bold text-amber-600">{track.score}</span>
                    <span className="text-xs text-slate-400">热度</span>
                  </div>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all"
                    style={{ width: `${track.score}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-2 text-xs">
                  <span className={cn(
                    'flex items-center gap-1',
                    track.trend === 'up' ? 'text-emerald-600' :
                    track.trend === 'down' ? 'text-rose-600' : 'text-slate-500'
                  )}>
                    {track.trend === 'up' ? '↑ 上升' : track.trend === 'down' ? '↓ 下降' : '— 持平'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-white/60 backdrop-blur-sm rounded-xl">
            <h4 className="font-medium text-slate-800 mb-3 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              智能建议
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              {prediction.suggestions.slice(0, 3).map((suggestion, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-amber-500 mt-0.5">•</span>
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary-500" />
            月度运营报表
          </h2>
          <button
            onClick={exportReport}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors"
          >
            <Download className="w-4 h-4" />
            导出全部
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase">月份</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase">项目数</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase">融资额</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase">转化率</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase">满意度</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase">新增用户</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-slate-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...monthlyReports].reverse().map((report) => (
                <tr key={report.month} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-800">{report.month}</td>
                  <td className="px-6 py-4 text-right text-slate-600">{report.totalProjects}</td>
                  <td className="px-6 py-4 text-right font-medium text-emerald-600">
                    {report.totalFunding}万
                  </td>
                  <td className="px-6 py-4 text-right text-slate-600">{report.conversionRate}%</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <span className="text-amber-500">★</span>
                      <span className="text-slate-600">{report.satisfaction}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-slate-600">{report.newUsers}</td>
                  <td className="px-6 py-4 text-center">
                    <button className="text-primary-600 hover:text-primary-700 text-sm">
                      查看详情
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

function Lightbulb(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
      <path d="M9 18h6" />
      <path d="M10 22h4" />
    </svg>
  );
}

export default Admin;

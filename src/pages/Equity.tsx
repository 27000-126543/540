import { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Users, TrendingUp, Building2, UserCog, Award, History, ChevronDown, ChevronUp } from 'lucide-react';
import { useInvestmentStore } from '@/store/useInvestmentStore';
import { useProjectStore } from '@/store/useProjectStore';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const Equity = () => {
  const [selectedProjectId, setSelectedProjectId] = useState('proj-1');
  const [expandedShareholder, setExpandedShareholder] = useState<string | null>(null);
  const projects = useProjectStore(state => state.projects);
  const allShareholders = useInvestmentStore(state => state.shareholders);
  const allInvestments = useInvestmentStore(state => state.investments);
  const equityChangeRecords = useInvestmentStore(state => state.equityChangeRecords);
  const getEquityChangesByProject = useInvestmentStore(state => state.getEquityChangesByProject);
  
  const shareholders = useMemo(() => {
    return allShareholders.filter(s => s.projectId === selectedProjectId);
  }, [allShareholders, selectedProjectId]);

  const equityChanges = useMemo(() => {
    return getEquityChangesByProject(selectedProjectId);
  }, [getEquityChangesByProject, selectedProjectId]);

  const getInvestmentsByShareholder = (userId: string) => {
    return allInvestments.filter(
      inv => inv.projectId === selectedProjectId && inv.investorId === userId && inv.status === 'completed'
    );
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  const pieData = shareholders.map(s => ({
    name: s.userName,
    value: s.percentage,
    type: s.type,
  }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'founder': return <UserCog className="w-4 h-4" />;
      case 'investor': return <TrendingUp className="w-4 h-4" />;
      case 'employee': return <Users className="w-4 h-4" />;
      default: return <Award className="w-4 h-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'founder': return '创始人';
      case 'investor': return '投资人';
      case 'employee': return '员工期权';
      default: return '其他';
    }
  };

  const totalShares = shareholders.reduce((sum, s) => sum + s.shares, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-800">股权管理</h1>
        <p className="text-slate-500 mt-1">查看项目股权结构和股东名册</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {projects.map(project => {
          const hasShareholders = allShareholders.some(s => s.projectId === project.id);
          return (
            <button
              key={project.id}
              onClick={() => setSelectedProjectId(project.id)}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                selectedProjectId === project.id
                  ? 'bg-primary-500 text-white shadow-md'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
              )}
            >
              {project.name}
              {hasShareholders && <span className="ml-1.5 text-xs opacity-70">· 有股权数据</span>}
            </button>
          );
        })}
      </div>

      {selectedProject && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
              <h2 className="text-lg font-semibold text-slate-800 mb-6">股权结构图</h2>
              
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={120}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => [`${value}%`, '股权比例']}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                {shareholders.map((shareholder, index) => (
                  <div key={shareholder.id} className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">
                        {shareholder.userName}
                      </p>
                      <p className="text-xs text-slate-400">{shareholder.percentage}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-soft p-6">
              <h3 className="font-semibold text-slate-800 mb-4">股权概览</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-sm">总股本</span>
                  <span className="font-bold text-slate-800">
                    {totalShares.toLocaleString()} 股
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-sm">股东人数</span>
                  <span className="font-bold text-slate-800">{shareholders.length} 人</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-sm">估值</span>
                  <span className="font-bold text-emerald-600">
                    {selectedProject.fundingGoal * 10}万
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-sm">已融资</span>
                  <span className="font-bold text-primary-600">
                    {selectedProject.fundingRaised}万
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-primary-50 to-blue-50 rounded-2xl border border-primary-100 p-6">
              <Building2 className="w-8 h-8 text-primary-600 mb-3" />
              <h3 className="font-semibold text-slate-800 mb-2">股权激励计划</h3>
              <p className="text-sm text-slate-600 mb-4">
                设立员工期权池，吸引优秀人才加入团队
              </p>
              <button className="w-full py-2 bg-white text-primary-600 rounded-lg text-sm font-medium hover:bg-primary-50 transition-colors">
                查看详情
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-800">股东名册</h2>
          <p className="text-sm text-slate-500 mt-1">点击投资人可查看多笔投资记录</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase">
                  股东
                </th>
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase">
                  类型
                </th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase">
                  持股数
                </th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase">
                  比例
                </th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase">
                  累计投资额
                </th>
                <th className="text-right px-6 py-3 text-xs font-medium text-slate-500 uppercase"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shareholders.map((shareholder, index) => {
                const investments = getInvestmentsByShareholder(shareholder.userId);
                const isExpanded = expandedShareholder === shareholder.id;
                const hasMultiple = investments.length > 1;
                return (
                  <>
                    <tr key={shareholder.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {shareholder.userAvatar ? (
                            <img
                              src={shareholder.userAvatar}
                              alt={shareholder.userName}
                              className="w-10 h-10 rounded-xl object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center">
                              <Users className="w-5 h-5 text-slate-400" />
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-slate-800">{shareholder.userName}</p>
                            {hasMultiple && (
                              <p className="text-xs text-slate-500">{investments.length} 笔投资</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-600 text-xs rounded-full">
                          {getTypeIcon(shareholder.type)}
                          {getTypeLabel(shareholder.type)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-slate-700">
                        {shareholder.shares.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${shareholder.percentage}%`,
                                backgroundColor: COLORS[index % COLORS.length],
                              }}
                            />
                          </div>
                          <span className="text-sm font-medium text-slate-700 min-w-[50px]">
                            {shareholder.percentage}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right text-slate-600">
                        {shareholder.investmentAmount
                          ? `${shareholder.investmentAmount}万`
                          : '-'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {hasMultiple && (
                          <button
                            onClick={() => setExpandedShareholder(isExpanded ? null : shareholder.id)}
                            className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-slate-500" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-slate-500" />
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                    {isExpanded && investments.length > 0 && (
                      <tr className="bg-slate-50/60">
                        <td colSpan={6} className="px-12 py-4">
                          <div className="space-y-3">
                            <p className="text-xs font-medium text-slate-500 uppercase">投资明细</p>
                            {investments.map(inv => (
                              <div key={inv.id} className="flex items-center justify-between bg-white rounded-lg px-4 py-3 border border-slate-100">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center">
                                    <TrendingUp className="w-4 h-4 text-primary-600" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-slate-800">{inv.amount} 万元</p>
                                    <p className="text-xs text-slate-500">
                                      股权 {inv.equity}%
                                      {inv.contract?.signedAt && ` · 签署于 ${format(new Date(inv.contract.signedAt), 'yyyy-MM-dd')}`}
                                    </p>
                                  </div>
                                </div>
                                <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2.5 py-1 rounded-full">
                                  已完成
                                </span>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-2">
          <History className="w-5 h-5 text-slate-500" />
          <h2 className="text-lg font-semibold text-slate-800">股权变更记录</h2>
        </div>
        {equityChanges.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {equityChanges.map(record => (
              <div key={record.id} className="p-6 hover:bg-slate-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0">
                      <TrendingUp className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{record.description}</p>
                      <p className="text-sm text-slate-500 mt-1">
                        {record.userName}
                        {record.beforePercentage !== undefined && record.afterPercentage !== undefined && (
                          <span className="ml-2">
                            · 股权比例 {record.beforePercentage}% → <span className="text-primary-600 font-medium">{record.afterPercentage}%</span>
                          </span>
                        )}
                        {record.beforeShares !== undefined && record.afterShares !== undefined && (
                          <span className="ml-2">
                            · 持股数 {record.beforeShares.toLocaleString()} → <span className="text-primary-600 font-medium">{record.afterShares.toLocaleString()}</span>
                          </span>
                        )}
                        {record.investmentAmount && (
                          <span className="ml-2">
                            · 投资金额 <span className="text-emerald-600 font-medium">{record.investmentAmount}万</span>
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-700">
                      {format(new Date(record.changedAt), 'yyyy-MM-dd')}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {format(new Date(record.changedAt), 'HH:mm')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-slate-400">
            <History className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p>暂无股权变更记录</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Equity;

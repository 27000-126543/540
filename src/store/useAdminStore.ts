import { create } from 'zustand';
import type { AdminStats, Prediction, MonthlyReport } from '../types';
import { mockAdminStats, mockPrediction, mockMonthlyReports } from '../mock/data';

interface AdminState {
  stats: AdminStats;
  prediction: Prediction;
  monthlyReports: MonthlyReport[];
  getStats: () => AdminStats;
  getPrediction: () => Prediction;
  getMonthlyReports: () => MonthlyReport[];
  filterStatsByField: (field: string) => AdminStats;
  filterStatsByDateRange: (startDate: string, endDate: string) => AdminStats;
  exportReport: (month: string) => string;
}

export const useAdminStore = create<AdminState>((set, get) => ({
  stats: mockAdminStats,
  prediction: mockPrediction,
  monthlyReports: mockMonthlyReports,

  getStats: () => {
    return get().stats;
  },

  getPrediction: () => {
    return get().prediction;
  },

  getMonthlyReports: () => {
    return get().monthlyReports;
  },

  filterStatsByField: (field: string) => {
    const stats = get().stats;
    if (field === 'all') return stats;
    
    const fieldProject = stats.projectsByField.find(p => p.field === field);
    const fieldFunding = stats.industryFunding.find(i => i.industry === field);
    
    return {
      ...stats,
      totalProjects: fieldProject?.count || 0,
      totalFunding: fieldFunding?.amount || 0,
    };
  },

  filterStatsByDateRange: (startDate: string, endDate: string) => {
    return get().stats;
  },

  exportReport: (month: string) => {
    const report = get().monthlyReports.find(r => r.month === month);
    if (!report) return '';
    
    return `
月度运营报表 - ${report.month}
=====================================

一、核心数据
- 项目总数：${report.totalProjects} 个
- 融资总额：${report.totalFunding} 万元
- 项目转化率：${report.conversionRate}%
- 用户满意度：${report.satisfaction} 分
- 新增用户：${report.newUsers} 人
- 完成路演：${report.completedRoadshows} 场

二、行业融资分布
${report.fundingByIndustry.map((item, index) => `${index + 1}. ${item.industry}：${item.amount}万元`).join('\n')}

三、数据趋势
本月数据较上月稳步增长，其中AI领域融资表现突出。
    `.trim();
  },
}));

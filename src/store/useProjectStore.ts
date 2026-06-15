import { create } from 'zustand';
import type { Project, Milestone, Match, ProjectStage, ProjectStatus } from '../types';
import { mockProjects, mockMilestones, mockMatches } from '../mock/data';

interface ProjectState {
  projects: Project[];
  milestones: Milestone[];
  matches: Match[];
  selectedProject: Project | null;
  getProjects: (filters?: { field?: string; stage?: ProjectStage; status?: ProjectStatus; search?: string }) => Project[];
  getProjectById: (id: string) => Project | undefined;
  setSelectedProject: (project: Project | null) => void;
  getProjectMilestones: (projectId: string) => Milestone[];
  getProjectMatches: (projectId: string) => Match[];
  getMatchById: (id: string) => Match | undefined;
  createProject: (project: Omit<Project, 'id' | 'createdAt' | 'views' | 'likes' | 'founderId' | 'founderName' | 'mentorIds' | 'investorIds' | 'status'>) => void;
  getHotProjects: (limit?: number) => Project[];
  getProjectsByFounder: (founderId: string) => Project[];
  updateMilestoneStatus: (milestoneId: string, status: Milestone['status'], evidence?: string) => void;
  addFunding: (projectId: string, amount: number, investorId?: string) => void;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: mockProjects,
  milestones: mockMilestones,
  matches: mockMatches,
  selectedProject: null,

  getProjects: (filters) => {
    let result = [...get().projects];
    
    if (filters?.field) {
      result = result.filter(p => p.field === filters.field);
    }
    if (filters?.stage) {
      result = result.filter(p => p.stage === filters.stage);
    }
    if (filters?.status) {
      result = result.filter(p => p.status === filters.status);
    }
    if (filters?.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.tags.some(t => t.toLowerCase().includes(search))
      );
    }
    
    return result;
  },

  getProjectById: (id: string) => {
    return get().projects.find(p => p.id === id);
  },

  setSelectedProject: (project) => {
    set({ selectedProject: project });
  },

  getProjectMilestones: (projectId: string) => {
    return get().milestones
      .filter(m => m.projectId === projectId)
      .sort((a, b) => a.order - b.order);
  },

  getProjectMatches: (projectId: string) => {
    return get().matches.filter(m => m.projectId === projectId);
  },

  getMatchById: (id: string) => {
    return get().matches.find(m => m.id === id);
  },

  createProject: (projectData) => {
    const newProject: Project = {
      ...projectData,
      id: `proj-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      views: 0,
      likes: 0,
      founderId: 'user-1',
      founderName: '张明远',
      mentorIds: [],
      investorIds: [],
      status: 'active',
    };
    set(state => ({
      projects: [newProject, ...state.projects],
    }));
  },

  getHotProjects: (limit = 6) => {
    return [...get().projects]
      .sort((a, b) => b.views - a.views)
      .slice(0, limit);
  },

  getProjectsByFounder: (founderId: string) => {
    return get().projects.filter(p => p.founderId === founderId);
  },

  updateMilestoneStatus: (milestoneId: string, status: Milestone['status'], evidence?: string) => {
    set(state => ({
      milestones: state.milestones.map(m =>
        m.id === milestoneId
          ? {
              ...m,
              status,
              evidence: evidence || m.evidence,
              completedAt: status === 'completed' || status === 'verified'
                ? new Date().toISOString().split('T')[0]
                : m.completedAt,
            }
          : m
      ),
    }));
  },

  addFunding: (projectId: string, amount: number, investorId?: string) => {
    set(state => ({
      projects: state.projects.map(p => {
        if (p.id !== projectId) return p;
        const newInvestorIds = investorId && !p.investorIds.includes(investorId)
          ? [...p.investorIds, investorId]
          : p.investorIds;
        return {
          ...p,
          fundingRaised: p.fundingRaised + amount,
          investorIds: newInvestorIds,
        };
      }),
    }));
  },
}));

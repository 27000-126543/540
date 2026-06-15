import { create } from 'zustand';
import type { Investment, Shareholder, InvestmentStatus, DDTaskStatus } from '../types';
import { mockInvestments, mockShareholders, mockUsers } from '../mock/data';

interface InvestmentState {
  investments: Investment[];
  shareholders: Shareholder[];
  getInvestments: (status?: InvestmentStatus) => Investment[];
  getInvestmentById: (id: string) => Investment | undefined;
  getInvestmentsByProject: (projectId: string) => Investment[];
  getInvestmentsByInvestor: (investorId: string) => Investment[];
  getShareholdersByProject: (projectId: string) => Shareholder[];
  updateInvestmentStatus: (id: string, status: InvestmentStatus) => void;
  confirmTermSheet: (id: string, by: 'founder' | 'investor') => void;
  updateDDTaskStatus: (investmentId: string, taskId: string, status: DDTaskStatus, submitNote?: string, attachments?: string[]) => void;
  approveDDTask: (investmentId: string, taskId: string) => void;
  signContract: (id: string, by: 'founder' | 'investor') => void;
}

export const useInvestmentStore = create<InvestmentState>((set, get) => ({
  investments: mockInvestments,
  shareholders: mockShareholders,

  getInvestments: (status) => {
    let result = [...get().investments];
    if (status) {
      result = result.filter(i => i.status === status);
    }
    return result;
  },

  getInvestmentById: (id: string) => {
    return get().investments.find(i => i.id === id);
  },

  getInvestmentsByProject: (projectId: string) => {
    return get().investments.filter(i => i.projectId === projectId);
  },

  getInvestmentsByInvestor: (investorId: string) => {
    return get().investments.filter(i => i.investorId === investorId);
  },

  getShareholdersByProject: (projectId: string) => {
    return get().shareholders.filter(s => s.projectId === projectId);
  },

  updateInvestmentStatus: (id: string, status: InvestmentStatus) => {
    set(state => ({
      investments: state.investments.map(i =>
        i.id === id ? { ...i, status } : i
      ),
    }));
  },

  confirmTermSheet: (id: string, by: 'founder' | 'investor') => {
    set(state => ({
      investments: state.investments.map(i => {
        if (i.id !== id || !i.termSheet) return i;
        
        const updatedTermSheet = {
          ...i.termSheet,
          founderConfirmed: by === 'founder' ? true : i.termSheet.founderConfirmed,
          investorConfirmed: by === 'investor' ? true : i.termSheet.investorConfirmed,
        };
        
        const bothConfirmed = updatedTermSheet.founderConfirmed && updatedTermSheet.investorConfirmed;
        
        return {
          ...i,
          termSheet: updatedTermSheet,
          status: bothConfirmed ? 'due_diligence' as InvestmentStatus : i.status,
        };
      }),
    }));
  },

  updateDDTaskStatus: (investmentId: string, taskId: string, status: DDTaskStatus, submitNote?: string, attachments?: string[]) => {
    set(state => ({
      investments: state.investments.map(i => {
        if (i.id !== investmentId || !i.dueDiligence) return i;
        
        const updatedTasks = i.dueDiligence.tasks.map(t =>
          t.id === taskId ? { 
            ...t, 
            status, 
            submittedAt: (status === 'submitted' || status === 'approved') ? new Date().toISOString() : t.submittedAt,
            attachments: attachments || t.attachments,
            description: submitNote ? `${t.description}\n\n提交说明：${submitNote}` : t.description,
          } : t
        );
        
        const allApproved = updatedTasks.every(t => t.status === 'approved');
        
        const result: any = {
          ...i,
          dueDiligence: {
            ...i.dueDiligence,
            tasks: updatedTasks,
            status: allApproved ? 'completed' as const : 'in_progress' as const,
          },
          status: allApproved ? 'contract' as InvestmentStatus : i.status,
        };
        
        if (allApproved && !i.contract && i.termSheet) {
          result.contract = {
            id: `ct-${Date.now()}`,
            equityRatio: i.termSheet.equity,
            boardSeats: i.termSheet.boardSeats,
            terms: `根据投资条款清单，${i.investorName}以${i.amount}万元人民币投资${i.projectName}，获得${i.termSheet.equity}%股权，董事会${i.termSheet.boardSeats}个席位。主要条款包括：${i.termSheet.terms.join('、')}。`,
            founderSigned: false,
            investorSigned: false,
          };
        }
        
        return result;
      }),
    }));
  },

  approveDDTask: (investmentId: string, taskId: string) => {
    get().updateDDTaskStatus(investmentId, taskId, 'approved');
  },

  signContract: (id: string, by: 'founder' | 'investor') => {
    set(state => {
      let newShareholders = [...state.shareholders];
      
      const updatedInvestments = state.investments.map(i => {
        if (i.id !== id || !i.contract) return i;
        
        const wasBothSigned = i.contract.founderSigned && i.contract.investorSigned;
        
        const updatedContract = {
          ...i.contract,
          founderSigned: by === 'founder' ? true : i.contract.founderSigned,
          investorSigned: by === 'investor' ? true : i.contract.investorSigned,
          signedAt: (by === 'investor' && i.contract.founderSigned) || (by === 'founder' && i.contract.investorSigned) 
            ? new Date().toISOString() 
            : i.contract.signedAt,
        };
        
        const bothSigned = updatedContract.founderSigned && updatedContract.investorSigned;
        
        if (bothSigned && !wasBothSigned) {
          const existingIdx = newShareholders.findIndex(
            s => s.projectId === i.projectId && s.userId === i.investorId
          );
          
          const newShares = Math.round(i.equity * 10000);
          
          if (existingIdx >= 0) {
            const existing = newShareholders[existingIdx];
            newShareholders[existingIdx] = {
              ...existing,
              shares: existing.shares + newShares,
              percentage: Number((existing.percentage + i.equity).toFixed(2)),
              investmentAmount: (existing.investmentAmount || 0) + i.amount,
            };
          } else {
            newShareholders.push({
              id: `sh-${Date.now()}`,
              projectId: i.projectId,
              userId: i.investorId,
              userName: i.investorName,
              userAvatar: i.investorAvatar,
              shares: newShares,
              percentage: i.equity,
              type: 'investor',
              investmentAmount: i.amount,
            });
          }
        }
        
        return {
          ...i,
          contract: updatedContract,
          status: bothSigned ? 'completed' as InvestmentStatus : i.status,
        };
      });
      
      return {
        investments: updatedInvestments,
        shareholders: newShareholders,
      };
    });
  },
}));

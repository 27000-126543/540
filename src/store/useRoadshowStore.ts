import { create } from 'zustand';
import type { Roadshow, RoadshowStatus } from '../types';
import { mockRoadshows } from '../mock/data';

interface RoadshowState {
  roadshows: Roadshow[];
  getRoadshows: (status?: RoadshowStatus) => Roadshow[];
  getRoadshowById: (id: string) => Roadshow | undefined;
  getRoadshowsByProject: (projectId: string) => Roadshow[];
  getRoadshowsByUser: (userId: string) => Roadshow[];
  bookRoadshow: (roadshow: Omit<Roadshow, 'id' | 'reminderSent'>) => void;
  cancelRoadshow: (id: string) => void;
  completeRoadshow: (id: string, hostRating: number, hostComment: string, guestRating: number, guestComment: string) => void;
  checkTimeConflict: (startTime: string, endTime: string, excludeId?: string) => boolean;
  checkUserTimeConflict: (userIds: string[], startTime: string, endTime: string, excludeId?: string) => boolean;
  getAvailableTimeSlots: (date: string, duration: number) => { start: string; end: string; available: boolean }[];
  getAvailableTimeSlotsForUsers: (userIds: string[], date: string, duration: number) => { start: string; end: string; available: boolean }[];
}

export const useRoadshowStore = create<RoadshowState>((set, get) => ({
  roadshows: mockRoadshows,

  getRoadshows: (status) => {
    let result = [...get().roadshows];
    if (status) {
      result = result.filter(r => r.status === status);
    }
    return result.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  },

  getRoadshowById: (id: string) => {
    return get().roadshows.find(r => r.id === id);
  },

  getRoadshowsByProject: (projectId: string) => {
    return get().roadshows.filter(r => r.projectId === projectId);
  },

  getRoadshowsByUser: (userId: string) => {
    return get().roadshows.filter(r => r.hostId === userId || r.guestId === userId);
  },

  bookRoadshow: (roadshowData) => {
    const newRoadshow: Roadshow = {
      ...roadshowData,
      id: `rs-${Date.now()}`,
      reminderSent: false,
    };
    set(state => ({
      roadshows: [...state.roadshows, newRoadshow],
    }));
  },

  cancelRoadshow: (id: string) => {
    set(state => ({
      roadshows: state.roadshows.map(r =>
        r.id === id ? { ...r, status: 'cancelled' as RoadshowStatus } : r
      ),
    }));
  },

  completeRoadshow: (id: string, hostRating: number, hostComment: string, guestRating: number, guestComment: string) => {
    set(state => ({
      roadshows: state.roadshows.map(r =>
        r.id === id
          ? {
              ...r,
              status: 'completed' as RoadshowStatus,
              hostRating,
              hostComment,
              guestRating,
              guestComment,
            }
          : r
      ),
    }));
  },

  checkTimeConflict: (startTime: string, endTime: string, excludeId?: string) => {
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();
    
    return get().roadshows.some(r => {
      if (excludeId && r.id === excludeId) return false;
      if (r.status === 'cancelled') return false;
      
      const rStart = new Date(r.startTime).getTime();
      const rEnd = new Date(r.endTime).getTime();
      
      return start < rEnd && end > rStart;
    });
  },

  checkUserTimeConflict: (userIds: string[], startTime: string, endTime: string, excludeId?: string) => {
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();
    
    return get().roadshows.some(r => {
      if (excludeId && r.id === excludeId) return false;
      if (r.status === 'cancelled') return false;
      const userInvolved = userIds.some(uid => r.hostId === uid || r.guestId === uid);
      if (!userInvolved) return false;
      
      const rStart = new Date(r.startTime).getTime();
      const rEnd = new Date(r.endTime).getTime();
      
      return start < rEnd && end > rStart;
    });
  },

  getAvailableTimeSlots: (date: string, duration: number) => {
    const slots = [];
    const startHour = 9;
    const endHour = 18;
    
    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += duration) {
        const start = new Date(`${date}T${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:00`);
        const end = new Date(start.getTime() + duration * 60 * 1000);
        
        if (end.getHours() > endHour) break;
        
        const startStr = start.toISOString();
        const endStr = end.toISOString();
        const available = !get().checkTimeConflict(startStr, endStr);
        
        slots.push({
          start: startStr,
          end: endStr,
          available,
        });
      }
    }
    
    return slots;
  },

  getAvailableTimeSlotsForUsers: (userIds: string[], date: string, duration: number) => {
    const slots = [];
    const startHour = 9;
    const endHour = 18;
    
    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += duration) {
        const start = new Date(`${date}T${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:00`);
        const end = new Date(start.getTime() + duration * 60 * 1000);
        
        if (end.getHours() > endHour) break;
        
        const startStr = start.toISOString();
        const endStr = end.toISOString();
        const available = !get().checkUserTimeConflict(userIds, startStr, endStr);
        
        slots.push({
          start: startStr,
          end: endStr,
          available,
        });
      }
    }
    
    return slots;
  },
}));

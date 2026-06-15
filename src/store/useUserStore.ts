import { create } from 'zustand';
import type { User, UserRole } from '../types';
import { mockUsers, mockNotifications, mockPointRecords } from '../mock/data';
import type { Notification, PointRecord } from '../types';

interface UserState {
  currentUser: User | null;
  users: User[];
  notifications: Notification[];
  pointRecords: PointRecord[];
  isLogin: boolean;
  login: (email: string, role: UserRole) => void;
  logout: () => void;
  setCurrentUser: (user: User) => void;
  getMentors: () => User[];
  getInvestors: () => User[];
  getUserById: (id: string) => User | undefined;
  getUnreadNotificationsCount: () => number;
  markNotificationRead: (id: string) => void;
  addPoints: (points: number, reason: string, source: string) => void;
  spendPoints: (points: number, reason: string, source: string) => boolean;
}

export const useUserStore = create<UserState>((set, get) => ({
  currentUser: mockUsers[0],
  users: mockUsers,
  notifications: mockNotifications,
  pointRecords: mockPointRecords,
  isLogin: true,

  login: (email: string, role: UserRole) => {
    const user = mockUsers.find(u => u.role === role);
    if (user) {
      set({ currentUser: user, isLogin: true });
    }
  },

  logout: () => {
    set({ currentUser: null, isLogin: false });
  },

  setCurrentUser: (user: User) => {
    set({ currentUser: user });
  },

  getMentors: () => {
    return get().users.filter(u => u.role === 'mentor');
  },

  getInvestors: () => {
    return get().users.filter(u => u.role === 'investor');
  },

  getUserById: (id: string) => {
    return get().users.find(u => u.id === id);
  },

  getUnreadNotificationsCount: () => {
    return get().notifications.filter(n => !n.read).length;
  },

  markNotificationRead: (id: string) => {
    set(state => ({
      notifications: state.notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  },

  addPoints: (points: number, reason: string, source: string) => {
    const newRecord: PointRecord = {
      id: `pr-${Date.now()}`,
      userId: get().currentUser?.id || '',
      points,
      type: 'earn',
      reason,
      source,
      createdAt: new Date().toISOString(),
    };
    set(state => ({
      pointRecords: [newRecord, ...state.pointRecords],
      currentUser: state.currentUser
        ? { ...state.currentUser, points: state.currentUser.points + points }
        : null,
    }));
  },

  spendPoints: (points: number, reason: string, source: string) => {
    const currentUser = get().currentUser;
    if (!currentUser || currentUser.points < points) return false;

    const newRecord: PointRecord = {
      id: `pr-${Date.now()}`,
      userId: currentUser.id,
      points: -points,
      type: 'spend',
      reason,
      source,
      createdAt: new Date().toISOString(),
    };
    set(state => ({
      pointRecords: [newRecord, ...state.pointRecords],
      currentUser: state.currentUser
        ? { ...state.currentUser, points: state.currentUser.points - points }
        : null,
    }));
    return true;
  },
}));

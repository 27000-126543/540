import { create } from 'zustand';
import type { Post, Comment, PostType, ExchangeItem, ExchangeRecord } from '../types';
import { mockPosts, mockComments, mockExchangeItems } from '../mock/data';
import { useUserStore } from './useUserStore';

interface CommunityState {
  posts: Post[];
  comments: Comment[];
  exchangeItems: ExchangeItem[];
  exchangeRecords: ExchangeRecord[];
  getPosts: (filters?: { type?: PostType; search?: string; sort?: 'hot' | 'latest' }) => Post[];
  getPostById: (id: string) => Post | undefined;
  getCommentsByPost: (postId: string) => Comment[];
  toggleLikePost: (postId: string) => void;
  toggleLikeComment: (commentId: string) => void;
  addComment: (postId: string, content: string) => void;
  addPost: (post: Omit<Post, 'id' | 'likes' | 'comments' | 'views' | 'isLiked' | 'createdAt' | 'hotScore'>) => void;
  getHotPosts: (limit?: number) => Post[];
  getExchangeItems: () => ExchangeItem[];
  exchangeItem: (itemId: string) => boolean;
}

export const useCommunityStore = create<CommunityState>((set, get) => ({
  posts: mockPosts,
  comments: mockComments,
  exchangeItems: mockExchangeItems,
  exchangeRecords: [],

  getPosts: (filters) => {
    let result = [...get().posts];
    
    if (filters?.type) {
      result = result.filter(p => p.type === filters.type);
    }
    if (filters?.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(p =>
        p.title.toLowerCase().includes(search) ||
        p.content.toLowerCase().includes(search) ||
        p.tags.some(t => t.toLowerCase().includes(search))
      );
    }
    
    if (filters?.sort === 'hot' || !filters?.sort) {
      result.sort((a, b) => b.hotScore - a.hotScore);
    } else {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    
    return result;
  },

  getPostById: (id: string) => {
    return get().posts.find(p => p.id === id);
  },

  getCommentsByPost: (postId: string) => {
    return get().comments.filter(c => c.postId === postId);
  },

  toggleLikePost: (postId: string) => {
    set(state => ({
      posts: state.posts.map(p =>
        p.id === postId
          ? {
              ...p,
              isLiked: !p.isLiked,
              likes: p.isLiked ? p.likes - 1 : p.likes + 1,
              hotScore: p.isLiked ? p.hotScore - 1 : p.hotScore + 1,
            }
          : p
      ),
    }));
  },

  toggleLikeComment: (commentId: string) => {
    set(state => ({
      comments: state.comments.map(c =>
        c.id === commentId
          ? { ...c, isLiked: !c.isLiked, likes: c.isLiked ? c.likes - 1 : c.likes + 1 }
          : c
      ),
    }));
  },

  addComment: (postId: string, content: string) => {
    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      postId,
      userId: 'user-1',
      userName: '张明远',
      userAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
      userRole: 'founder',
      content,
      likes: 0,
      isLiked: false,
      createdAt: new Date().toISOString(),
    };
    
    set(state => ({
      comments: [...state.comments, newComment],
      posts: state.posts.map(p =>
        p.id === postId ? { ...p, comments: p.comments + 1, hotScore: p.hotScore + 2 } : p
      ),
    }));
  },

  addPost: (postData) => {
    const newPost: Post = {
      ...postData,
      id: `post-${Date.now()}`,
      likes: 0,
      comments: 0,
      views: 0,
      isLiked: false,
      createdAt: new Date().toISOString(),
      hotScore: 0,
    };
    
    set(state => ({
      posts: [newPost, ...state.posts],
    }));
  },

  getHotPosts: (limit = 5) => {
    return [...get().posts]
      .sort((a, b) => b.hotScore - a.hotScore)
      .slice(0, limit);
  },

  getExchangeItems: () => {
    return get().exchangeItems;
  },

  exchangeItem: (itemId: string) => {
    const item = get().exchangeItems.find(i => i.id === itemId);
    if (!item || item.stock <= 0) return false;

    const spendSuccess = useUserStore.getState().spendPoints(
      item.points,
      `兑换：${item.name}`,
      '积分商城'
    );
    if (!spendSuccess) return false;
    
    const currentUser = useUserStore.getState().currentUser;
    if (!currentUser) return false;
    
    const record: ExchangeRecord = {
      id: `er-${Date.now()}`,
      userId: currentUser.id,
      itemId,
      itemName: item.name,
      points: item.points,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    
    set(state => ({
      exchangeItems: state.exchangeItems.map(i =>
        i.id === itemId ? { ...i, stock: i.stock - 1 } : i
      ),
      exchangeRecords: [...state.exchangeRecords, record],
    }));
    
    return true;
  },
}));

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types';
import { MOCK_USERS } from '../data/mockData';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isNewUser: boolean;
  isProfileComplete: boolean;
  mockLogin: (userId?: string) => void;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
  completeProfile: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isNewUser: false,
      isProfileComplete: false,

      mockLogin: (userId = 'user-1') => {
        const user = MOCK_USERS.find((u) => u.id === userId) ?? MOCK_USERS[0];
        set({
          user,
          token: 'mock-jwt-token-' + userId,
          isAuthenticated: true,
          isNewUser: false,
          isProfileComplete: true,
        });
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isNewUser: false,
          isProfileComplete: false,
        });
      },

      updateProfile: (data) => {
        const current = get().user;
        if (!current) return;
        set({ user: { ...current, ...data } });
      },

      completeProfile: () => {
        set({ isProfileComplete: true, isNewUser: false });
      },
    }),
    { name: 'auth-store' }
  )
);

import { create } from 'zustand';
import type { TaskList } from '../types';
import { MOCK_TASK_LISTS } from '../data/mockData';

interface TaskListStore {
  lists: TaskList[];
  loadLists: (familyId: string) => void;
  createList: (name: string, color: string, icon: string, familyId: string, userId: string) => TaskList;
  updateList: (id: string, data: Partial<Pick<TaskList, 'name' | 'color' | 'icon'>>) => void;
  deleteList: (id: string) => void;
}

export const useTaskListStore = create<TaskListStore>()((set) => ({
  lists: [],

  loadLists: (familyId) => {
    set({ lists: MOCK_TASK_LISTS.filter((l) => l.familyId === familyId) });
  },

  createList: (name, color, icon, familyId, userId) => {
    const list: TaskList = {
      id: 'list-' + Date.now(),
      name,
      color,
      icon,
      familyId,
      createdBy: userId,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ lists: [...s.lists, list] }));
    return list;
  },

  updateList: (id, data) => {
    set((s) => ({
      lists: s.lists.map((l) => (l.id === id ? { ...l, ...data } : l)),
    }));
  },

  deleteList: (id) => {
    set((s) => ({ lists: s.lists.filter((l) => l.id !== id) }));
  },
}));

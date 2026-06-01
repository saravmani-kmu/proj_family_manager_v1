import { create } from 'zustand';
import type { Task, CreateTaskInput, TaskStatus } from '../types';
import { MOCK_TASKS } from '../data/mockData';

interface TaskStore {
  tasks: Task[];
  loadTasks: (familyId: string) => void;
  createTask: (input: CreateTaskInput, familyId: string, userId: string) => Task;
  updateTask: (id: string, data: Partial<Task>) => void;
  updateStatus: (id: string, status: TaskStatus) => void;
  assignTask: (id: string, userId: string) => void;
  deleteTask: (id: string) => void;
  getMyTasks: (userId: string) => Task[];
  getFamilyTasks: (familyId: string) => Task[];
}

export const useTaskStore = create<TaskStore>()((set, get) => ({
  tasks: [],

  loadTasks: (familyId) => {
    set({ tasks: MOCK_TASKS.filter((t) => t.familyId === familyId) });
  },

  createTask: (input, familyId, userId) => {
    const task: Task = {
      id: 'task-' + Date.now(),
      title: input.title,
      description: input.description,
      familyId,
      createdBy: userId,
      assignedTo: input.assignedTo,
      listId: input.listId,
      status: 'pending',
      priority: input.priority,
      dueDate: input.dueDate,
      isPersonal: input.isPersonal,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set((s) => ({ tasks: [task, ...s.tasks] }));
    return task;
  },

  updateTask: (id, data) => {
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t
      ),
    }));
  },

  updateStatus: (id, status) => {
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t
      ),
    }));
  },

  assignTask: (id, userId) => {
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === id ? { ...t, assignedTo: userId, updatedAt: new Date().toISOString() } : t
      ),
    }));
  },

  deleteTask: (id) => {
    set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
  },

  getMyTasks: (userId) => get().tasks.filter((t) => t.assignedTo === userId),

  getFamilyTasks: (familyId) => get().tasks.filter((t) => t.familyId === familyId),
}));

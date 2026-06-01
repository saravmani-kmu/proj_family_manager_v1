import { create } from 'zustand';
import type { Expense, CreateExpenseInput } from '../types';
import { MOCK_EXPENSES } from '../data/mockData';

interface ExpenseStore {
  expenses: Expense[];
  loadExpenses: (familyId: string) => void;
  addExpense: (input: CreateExpenseInput, familyId: string) => Expense;
  softDelete: (id: string) => void;
  restore: (id: string) => void;
  getByMonth: (month: string) => Expense[];
  getActiveByMonth: (month: string) => Expense[];
}

export const useExpenseStore = create<ExpenseStore>()((set, get) => ({
  expenses: [],

  loadExpenses: (familyId) => {
    set({ expenses: MOCK_EXPENSES.filter((e) => e.familyId === familyId) });
  },

  addExpense: (input, familyId) => {
    const month = input.date.slice(0, 7); // 'YYYY-MM' from 'YYYY-MM-DD'
    const expense: Expense = {
      id: 'exp-' + Date.now(),
      title: input.title,
      amount: input.amount,
      category: input.category,
      familyId,
      paidBy: input.paidBy,
      isPersonal: input.isPersonal,
      month,
      date: input.date,
      note: input.note,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ expenses: [expense, ...s.expenses] }));
    return expense;
  },

  softDelete: (id) => {
    set((s) => ({
      expenses: s.expenses.map((e) =>
        e.id === id ? { ...e, deletedAt: new Date().toISOString() } : e
      ),
    }));
  },

  restore: (id) => {
    set((s) => ({
      expenses: s.expenses.map((e) =>
        e.id === id ? { ...e, deletedAt: undefined } : e
      ),
    }));
  },

  getByMonth: (month) =>
    get().expenses.filter((e) => e.month === month),

  getActiveByMonth: (month) =>
    get().expenses.filter((e) => e.month === month && !e.deletedAt),
}));

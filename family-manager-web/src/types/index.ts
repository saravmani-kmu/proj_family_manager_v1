export type UserRole = 'admin' | 'parent' | 'child';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  role: UserRole;
  familyId?: string;
  googleId?: string;
  createdAt: string;
}

export interface Family {
  id: string;
  name: string;
  inviteCode: string;
  createdBy: string;
  members: User[];
  createdAt: string;
}

export interface TaskList {
  id: string;
  name: string;
  familyId: string;
  color: string;
  icon: string;
  createdBy: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  familyId: string;
  listId?: string;
  createdBy: string;
  assignedTo?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  isPersonal: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ExpenseCategory =
  | 'food'
  | 'utilities'
  | 'transport'
  | 'education'
  | 'health'
  | 'entertainment'
  | 'shopping'
  | 'other';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  familyId: string;
  paidBy: string;
  isPersonal: boolean;
  month: string;       // 'YYYY-MM'
  date: string;        // ISO date string
  note?: string;
  deletedAt?: string;  // soft delete — set to ISO timestamp, never truly removed
  createdAt: string;
}

export interface CreateExpenseInput {
  title: string;
  amount: number;
  category: ExpenseCategory;
  paidBy: string;
  isPersonal: boolean;
  date: string;
  note?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isNewUser: boolean;
  isProfileComplete: boolean;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  assignedTo?: string;
  listId?: string;
  priority: TaskPriority;
  dueDate?: string;
  isPersonal: boolean;
}

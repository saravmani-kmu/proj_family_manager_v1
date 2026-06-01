import { create } from 'zustand';
import type { Family, User } from '../types';
import { MOCK_FAMILIES, MOCK_USERS } from '../data/mockData';

interface FamilyStore {
  family: Family | null;
  members: User[];
  inviteCode: string;
  loadFamily: (familyId: string) => void;
  regenerateInviteCode: () => void;
  joinFamily: (code: string, userId: string) => boolean;
  createFamily: (name: string, userId: string) => Family;
}

const generateCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

export const useFamilyStore = create<FamilyStore>()((set, get) => ({
  family: null,
  members: [],
  inviteCode: '',

  loadFamily: (familyId) => {
    const family = MOCK_FAMILIES.find((f) => f.id === familyId);
    if (family) {
      set({ family, members: family.members, inviteCode: family.inviteCode });
    }
  },

  regenerateInviteCode: () => {
    const newCode = generateCode();
    const family = get().family;
    if (!family) return;
    const updated = { ...family, inviteCode: newCode };
    set({ family: updated, inviteCode: newCode });
  },

  joinFamily: (code, userId) => {
    const family = MOCK_FAMILIES.find(
      (f) => f.inviteCode.toUpperCase() === code.toUpperCase()
    );
    if (!family) return false;
    const user = MOCK_USERS.find((u) => u.id === userId);
    if (!user) return false;
    const updatedMembers = [...family.members.filter((m) => m.id !== userId), { ...user, familyId: family.id }];
    const updated = { ...family, members: updatedMembers };
    set({ family: updated, members: updatedMembers, inviteCode: family.inviteCode });
    return true;
  },

  createFamily: (name, userId) => {
    const user = MOCK_USERS.find((u) => u.id === userId);
    const newFamily: Family = {
      id: 'family-' + Date.now(),
      name,
      inviteCode: generateCode(),
      createdBy: userId,
      members: user ? [{ ...user, familyId: 'family-' + Date.now() }] : [],
      createdAt: new Date().toISOString(),
    };
    set({ family: newFamily, members: newFamily.members, inviteCode: newFamily.inviteCode });
    return newFamily;
  },
}));

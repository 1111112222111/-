import { create } from 'zustand';
import type { Habit } from '../db/schema';
import { habitsDB } from '../db/habits';
import { checkInsDB } from '../db/checkIns';

interface HabitState {
  habits: Habit[];
  loading: boolean;
  loadHabits: () => Promise<void>;
  createHabit: (data: Omit<Habit, 'id' | 'createdAt' | 'updatedAt' | 'archived'>) => Promise<string>;
  updateHabit: (id: string, data: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleArchive: (id: string) => Promise<void>;
}

export const useHabitStore = create<HabitState>((set, get) => ({
  habits: [],
  loading: false,

  loadHabits: async () => {
    set({ loading: true });
    const habits = await habitsDB.list({ includeArchived: true });
    set({ habits, loading: false });
  },

  createHabit: async (data) => {
    const id = await habitsDB.create(data);
    await get().loadHabits();
    return id;
  },

  updateHabit: async (id, data) => {
    await habitsDB.update(id, data);
    await get().loadHabits();
  },

  deleteHabit: async (id) => {
    await checkInsDB.removeByHabit(id);
    await habitsDB.remove(id);
    await get().loadHabits();
  },

  toggleArchive: async (id) => {
    await habitsDB.toggleArchive(id);
    await get().loadHabits();
  },
}));

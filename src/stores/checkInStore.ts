import { create } from 'zustand';
import type { CheckIn } from '../db/schema';
import { checkInsDB } from '../db/checkIns';

interface CheckInState {
  todayRecords: Map<string, CheckIn>;
  historyCache: Map<string, CheckIn[]>;
  loadToday: () => Promise<void>;
  upsertToday: (habitId: string, value: number) => Promise<void>;
  removeToday: (habitId: string) => Promise<void>;
  loadHistory: (habitId: string, limit?: number) => Promise<CheckIn[]>;
}

export const useCheckInStore = create<CheckInState>((set, get) => ({
  todayRecords: new Map(),
  historyCache: new Map(),

  loadToday: async () => {
    const records = await checkInsDB.getToday();
    const map = new Map<string, CheckIn>();
    records.forEach((r) => map.set(r.habitId, r));
    set({ todayRecords: map });
  },

  upsertToday: async (habitId, value) => {
    const today = new Date().toISOString().slice(0, 10);
    await checkInsDB.upsert(habitId, today, value);
    const updated = new Map(get().todayRecords);
    updated.set(habitId, {
      id: crypto.randomUUID(),
      habitId,
      date: today,
      value,
      note: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    set({ todayRecords: updated });
  },

  removeToday: async (habitId) => {
    const today = new Date().toISOString().slice(0, 10);
    await checkInsDB.remove(habitId, today);
    const updated = new Map(get().todayRecords);
    updated.delete(habitId);
    set({ todayRecords: updated });
  },

  loadHistory: async (habitId, limit) => {
    const records = await checkInsDB.getHistory(habitId, limit);
    const updated = new Map(get().historyCache);
    updated.set(habitId, records);
    set({ historyCache: updated });
    return records;
  },
}));

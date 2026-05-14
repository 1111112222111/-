import { create } from 'zustand';
import { db } from '../db/schema';

interface Settings {
  quietModeEnabled: boolean;
  quietStart: string;
  quietEnd: string;
}

interface SettingsState {
  settings: Settings;
  loading: boolean;
  loadSettings: () => Promise<void>;
  updateSettings: (data: Partial<Settings>) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: { quietModeEnabled: true, quietStart: '22:00', quietEnd: '08:00' },
  loading: false,

  loadSettings: async () => {
    set({ loading: true });
    const enabled = await db.settings.get('quietModeEnabled');
    const start = await db.settings.get('quietStart');
    const end = await db.settings.get('quietEnd');
    set({
      settings: {
        quietModeEnabled: (enabled?.value as boolean) ?? true,
        quietStart: (start?.value as string) ?? '22:00',
        quietEnd: (end?.value as string) ?? '08:00',
      },
      loading: false,
    });
  },

  updateSettings: async (data) => {
    const next = { ...get().settings, ...data };
    await db.transaction('rw', db.settings, async () => {
      await db.settings.put({ key: 'quietModeEnabled', value: next.quietModeEnabled });
      await db.settings.put({ key: 'quietStart', value: next.quietStart });
      await db.settings.put({ key: 'quietEnd', value: next.quietEnd });
    });
    set({ settings: next });
  },
}));

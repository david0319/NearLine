import { create } from 'zustand';
import type { AppSettings } from '../types/models';
import { defaultSettings } from '../lib/defaults';
import { settingsService } from '../services/storage';

interface SettingsState {
  settings: AppSettings;
  hydrate: () => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: defaultSettings,
  async hydrate() {
    const settings = await settingsService.load();
    set({ settings });
  },
  async updateSettings(patch) {
    const settings = { ...get().settings, ...patch };
    set({ settings });
    await settingsService.save(settings);
  },
}));

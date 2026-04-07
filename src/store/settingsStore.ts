import { create } from 'zustand';

interface Settings {
  pinEnabled: boolean;
  pin: string | undefined;
  biometricEnabled: boolean;
  clipboardAutoClear: boolean;
}

interface SettingsState {
  settings: Settings;
  updateSettings: (updates: Partial<Settings>) => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS: Settings = {
  pinEnabled: false,
  pin: undefined,
  biometricEnabled: false,
  clipboardAutoClear: false,
};

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: DEFAULT_SETTINGS,

  updateSettings: (updates: Partial<Settings>): void => {
    set((state) => ({
      settings: { ...state.settings, ...updates },
    }));
  },

  resetSettings: (): void => {
    set({ settings: DEFAULT_SETTINGS });
  },
}));

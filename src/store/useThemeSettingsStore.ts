import {
  applyThemeSettings,
  DEFAULT_THEME_SETTINGS,
  THEME_SETTINGS_KEY,
  type ThemeSettings,
} from "@/lib/theme-settings";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface ThemeSettingsState extends ThemeSettings {
  update: (patch: Partial<ThemeSettings>) => void;
  reset: () => void;
}

export const useThemeSettingsStore = create<ThemeSettingsState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_THEME_SETTINGS,
      update: (patch) => {
        set(patch);
        const { radius, color, scale, aura, surface } = get();
        applyThemeSettings({ radius, color, scale, aura, surface });
      },
      reset: () => {
        set(DEFAULT_THEME_SETTINGS);
        applyThemeSettings(DEFAULT_THEME_SETTINGS);
      },
    }),
    {
      name: THEME_SETTINGS_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ radius, color, scale, aura, surface }) => ({
        radius,
        color,
        scale,
        aura,
        surface,
      }),
    },
  ),
);

/**
 * Runtime theme settings (radius, two-colour palette, UI scale, aura).
 * Values are applied on <html>; globals.css reads them.
 * Light/dark mode stays with next-themes.
 */

export const THEME_SETTINGS_KEY = "admin-theme-settings";

export const RADIUS_OPTIONS = [0, 0.25, 0.5, 0.625, 0.75, 1] as const;
export type ThemeRadius = (typeof RADIUS_OPTIONS)[number];

/** Brand + second colour per palette. Light uses the deep shade, dark the bright one. */
export const COLOR_OPTIONS = [
  {
    value: "blue",
    label: "Blue",
    light: ["#2563eb", "#d97706"],
    dark: ["#60a5fa", "#fbbf24"],
  },
  {
    value: "teal",
    label: "Teal",
    light: ["#0f766e", "#ea580c"],
    dark: ["#2dd4bf", "#fb923c"],
  },
  {
    value: "forest",
    label: "Forest",
    light: ["#15803d", "#a16207"],
    dark: ["#4ade80", "#facc15"],
  },
  {
    value: "royal",
    label: "Royal",
    light: ["#7c3aed", "#0d9488"],
    dark: ["#a78bfa", "#2dd4bf"],
  },
  {
    value: "sunset",
    label: "Sunset",
    light: ["#c2410c", "#1e40af"],
    dark: ["#fb923c", "#60a5fa"],
  },
  {
    value: "crimson",
    label: "Crimson",
    light: ["#be123c", "#475569"],
    dark: ["#fb7185", "#94a3b8"],
  },
  {
    value: "indigo",
    label: "Indigo",
    light: ["#4f46e5", "#059669"],
    dark: ["#a5b4fc", "#34d399"],
  },
  {
    value: "ocean",
    label: "Ocean",
    light: ["#0369a1", "#d97706"],
    dark: ["#38bdf8", "#fbbf24"],
  },
  {
    value: "fuchsia",
    label: "Fuchsia",
    light: ["#a21caf", "#0891b2"],
    dark: ["#f0abfc", "#22d3ee"],
  },
  {
    value: "electric",
    label: "Electric",
    light: ["#5b5bd6", "#65a30d"],
    dark: ["#8b8cf8", "#a3e635"],
  },
  {
    value: "sage",
    label: "Sage",
    light: ["#3d6b80", "#4f9a5a"],
    dark: ["#7fb3c8", "#86d08f"],
  },
  {
    value: "candy",
    label: "Candy",
    light: ["#7c3aed", "#db2777"],
    dark: ["#a78bfa", "#f472b6"],
  },
  {
    value: "neutral",
    label: "Neutral",
    light: ["#18181b", "#71717a"],
    dark: ["#e4e4e7", "#a1a1aa"],
  },
] as const;
export type ThemeColor = (typeof COLOR_OPTIONS)[number]["value"];

/** html[data-color=x] sets the four raw colours; globals.css picks light or dark. */
export const paletteCss = COLOR_OPTIONS.map(
  (p) =>
    `html[data-color="${p.value}"]{--brand-l:${p.light[0]};--second-l:${p.light[1]};--brand-d:${p.dark[0]};--second-d:${p.dark[1]}}`,
).join("");

export const SCALE_OPTIONS = [
  { value: "compact", label: "Compact" },
  { value: "default", label: "Default" },
  { value: "comfortable", label: "Large" },
] as const;
export type ThemeScale = (typeof SCALE_OPTIONS)[number]["value"];

/**
 * Card and canvas look. glow: ambient brand glow (dark shines);
 * soft: borderless cards floating on a tinted canvas; flat: hairline borders, no shadow.
 */
export const SURFACE_OPTIONS = [
  { value: "glow", label: "Glow" },
  { value: "soft", label: "Soft" },
  { value: "flat", label: "Flat" },
] as const;
export type ThemeSurface = (typeof SURFACE_OPTIONS)[number]["value"];

export interface ThemeSettings {
  radius: ThemeRadius;
  color: ThemeColor;
  scale: ThemeScale;
  /** Soft two-colour glow behind the shell. */
  aura: boolean;
  surface: ThemeSurface;
}

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  radius: 1,
  color: "blue",
  scale: "default",
  aura: true,
  surface: "soft",
};

export function applyThemeSettings({
  radius,
  color,
  scale,
  aura,
  surface,
}: ThemeSettings) {
  const root = document.documentElement;
  root.style.setProperty("--radius", `${radius}rem`);
  root.dataset.color = color;
  root.dataset.scale = scale;
  root.dataset.aura = aura ? "on" : "off";
  root.dataset.surface = surface;
}

/**
 * Runs in <head> before first paint so a saved theme never flashes the
 * default. Reads the same localStorage entry the zustand store persists.
 */
export const themeSettingsInitScript = `(function(){try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(
  THEME_SETTINGS_KEY,
)})||"{}").state||{};var r=document.documentElement;if(typeof s.radius==="number")r.style.setProperty("--radius",s.radius+"rem");r.dataset.color=s.color||"${DEFAULT_THEME_SETTINGS.color}";if(s.scale)r.dataset.scale=s.scale;r.dataset.aura=s.aura===false?"off":"on";r.dataset.surface=s.surface||"${DEFAULT_THEME_SETTINGS.surface}";}catch(e){}})();`;

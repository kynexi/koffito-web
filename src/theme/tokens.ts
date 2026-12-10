/**
 * Koffito design tokens — the single source of truth for colors, radii, shadows and motion.
 * Colors are CSS variables in `src/index.css` (light by default, dark under `data-theme="dark"`),
 * exposed to Tailwind in `tailwind.config.js` and to JS via `useKoffitoTheme()`.
 */

export type ColorScheme = "light" | "dark";

const light = {
  background: "#F7F1E8",
  surface: "#FFFCF7",
  "surface-muted": "#EEE4D6",
  primary: "#A0623A",
  "primary-pressed": "#804C2C",
  "on-primary": "#FFFCF7",
  secondary: "#F0D6BE",
  "on-secondary": "#4A2C1C",
  /** Matcha green: the one accent that sits next to the coffee browns. */
  accent: "#5F8A4B",
  "accent-strong": "#466B36",
  "accent-soft": "#DDE9CD",
  "on-accent": "#FFFCF7",
  /** Espresso panel (welcome screen, highlight cards). */
  panel: "#3B2418",
  "on-panel": "#F7ECDE",
  foreground: "#2E1E15",
  muted: "#736256",
  border: "#E6DACB",
  success: "#4F8259",
  "success-soft": "#E3F0E3",
  warning: "#9C6F1E",
  "warning-soft": "#F8ECD2",
  error: "#B24D46",
  "error-soft": "#F8E1DE",
  overlay: "#2A1A10",
};

const dark: typeof light = {
  background: "#18120F",
  surface: "#241C17",
  "surface-muted": "#322720",
  primary: "#DEA573",
  "primary-pressed": "#EAB98C",
  "on-primary": "#23160E",
  secondary: "#4A3427",
  "on-secondary": "#F6DEC8",
  accent: "#A0C47A",
  "accent-strong": "#B8D696",
  "accent-soft": "#2C3924",
  "on-accent": "#18120F",
  panel: "#281E18",
  "on-panel": "#F7ECDE",
  foreground: "#F5EBE0",
  muted: "#B8A89A",
  border: "#3E322A",
  success: "#8CC49A",
  "success-soft": "#2C3A2E",
  warning: "#E3BD6F",
  "warning-soft": "#3D3222",
  error: "#E58A82",
  "error-soft": "#44292A",
  overlay: "#0E0A08",
};

export const palette = { light, dark };

export type ColorToken = keyof typeof light;
export type ThemeColors = Record<ColorToken, string>;

/** Warm tones for avatar initials fallbacks. */
export const avatarTones = {
  light: ["#F0D6BE", "#DDE9CD", "#E8D5C0", "#F2C6B4", "#E4DCEB"],
  dark: ["#5A3F30", "#3A4A2E", "#5C4433", "#553A35", "#433A4E"],
} as const;

export const radii = {
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  full: 9999,
} as const;

export const shadows = {
  light: {
    soft: "0px 4px 16px rgba(92, 58, 34, 0.08)",
    raised: "0px 10px 30px rgba(92, 58, 34, 0.14)",
  },
  dark: {
    soft: "0px 4px 16px rgba(0, 0, 0, 0.35)",
    raised: "0px 10px 30px rgba(0, 0, 0, 0.5)",
  },
} as const;

export const motion = {
  fast: 150,
  base: 220,
  slow: 320,
  pressScale: 0.97,
  spring: { damping: 18, stiffness: 320, mass: 0.6 },
} as const;

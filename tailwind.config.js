/** @type {import('tailwindcss').Config} */
import animate from "tailwindcss-animate";
import plugin from "tailwindcss/plugin";

// Color values live in src/index.css as CSS variables (light + dark), the same
// tokens as src/theme/tokens.ts, so every color switches with the chosen theme.
const colorTokens = [
  "background",
  "surface",
  "surface-muted",
  "primary",
  "primary-pressed",
  "on-primary",
  "secondary",
  "on-secondary",
  "accent",
  "accent-strong",
  "accent-soft",
  "on-accent",
  "panel",
  "on-panel",
  "foreground",
  "muted",
  "border",
  "success",
  "success-soft",
  "warning",
  "warning-soft",
  "error",
  "error-soft",
  "overlay",
  "sidebar",
];

const rgb = (token) => `rgb(var(--color-${token}) / <alpha-value>)`;

// shadcn/ui names, pointed at Koffito tokens. Koffito already uses `muted` (a text color) and
// `accent` (terracotta) differently from shadcn, so shadcn files use `surface-muted` for the
// muted surface and hover fill instead of `bg-muted` / `bg-accent`.
const shadcnAliases = {
  card: { DEFAULT: rgb("surface"), foreground: rgb("foreground") },
  popover: { DEFAULT: rgb("surface"), foreground: rgb("foreground") },
  "primary-foreground": rgb("on-primary"),
  "secondary-foreground": rgb("on-secondary"),
  "muted-foreground": rgb("muted"),
  "accent-foreground": rgb("foreground"),
  destructive: { DEFAULT: rgb("error"), foreground: rgb("on-primary") },
  input: rgb("border"),
  ring: rgb("primary"),
};

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  // `hover:` only on devices that can hover, so tapped buttons and cards don't stay highlighted on phones.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        ...Object.fromEntries(colorTokens.map((token) => [token, rgb(token)])),
        ...shadcnAliases,
        sidebar: {
          DEFAULT: rgb("sidebar"),
          foreground: rgb("foreground"),
          primary: rgb("primary"),
          "primary-foreground": rgb("on-primary"),
          accent: rgb("surface-muted"),
          "accent-foreground": rgb("foreground"),
          border: rgb("border"),
          ring: rgb("primary"),
        },
      },
      // Softer than shadcn's defaults: Koffito is rounded everywhere.
      borderRadius: {
        sm: "0.5rem",
        md: "0.75rem",
        lg: "1rem",
        xl: "1.25rem",
        sheet: "32px",
      },
      boxShadow: {
        soft: "var(--shadow-soft)",
        raised: "var(--shadow-raised)",
      },
    },
  },
  plugins: [
    animate,
    // Nunito weights as single classes, matching the app's `font-body`, `font-heading`, … names.
    plugin(({ addUtilities }) => {
      addUtilities({
        ".font-body": { fontFamily: "Nunito, system-ui, sans-serif", fontWeight: "400" },
        ".font-body-medium": { fontFamily: "Nunito, system-ui, sans-serif", fontWeight: "600" },
        ".font-body-bold": { fontFamily: "Nunito, system-ui, sans-serif", fontWeight: "700" },
        ".font-heading": { fontFamily: "Nunito, system-ui, sans-serif", fontWeight: "800" },
        // Display face for big headlines and the wordmark.
        ".font-display": {
          fontFamily: "'Bricolage Grotesque Variable', Nunito, system-ui, sans-serif",
          fontWeight: "800",
          letterSpacing: "-0.035em",
          fontVariationSettings: "'opsz' 96",
        },
      });
    }),
  ],
};

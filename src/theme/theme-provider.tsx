import { useSyncExternalStore } from "react";

import { type ColorScheme, palette, shadows } from "./tokens";

/**
 * Light is the default. People can switch to dark with the theme toggle; the choice is kept in
 * localStorage and applied as `data-theme` on <html> (index.html applies it before first paint).
 */
const STORAGE_KEY = "koffito-theme";
const listeners = new Set<() => void>();

function readScheme(): ColorScheme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function setColorScheme(scheme: ColorScheme) {
  document.documentElement.dataset.theme = scheme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", palette[scheme].background);
  try {
    localStorage.setItem(STORAGE_KEY, scheme);
  } catch {
    // Private mode or storage disabled: the choice just lasts for this visit.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/** Current scheme plus raw token values, for the few spots that need them in JS. */
export function useKoffitoTheme() {
  const scheme = useSyncExternalStore(subscribe, readScheme, () => "light" as const);

  return {
    scheme,
    colors: palette[scheme],
    shadows: shadows[scheme],
    setScheme: setColorScheme,
    toggle: () => setColorScheme(scheme === "dark" ? "light" : "dark"),
  };
}

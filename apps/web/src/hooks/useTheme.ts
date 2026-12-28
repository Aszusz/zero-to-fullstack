import { useEffect, useSyncExternalStore } from "react";

export type ThemePreference = "light" | "dark" | "system";

const THEME_STORAGE_KEY = "zero-to-fullstack-theme";
const themeListeners = new Set<() => void>();
let currentTheme: ThemePreference | undefined;

function isThemePreference(value: string | null): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

function readThemePreference(): ThemePreference {
  try {
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(storedTheme) ? storedTheme : "system";
  } catch {
    return "system";
  }
}

function getThemeSnapshot(): ThemePreference {
  currentTheme ??= readThemePreference();
  return currentTheme;
}

function getServerThemeSnapshot(): ThemePreference {
  return "system";
}

function subscribeToTheme(listener: () => void) {
  themeListeners.add(listener);
  const handleStorage = () => {
    currentTheme = undefined;
    listener();
  };
  window.addEventListener("storage", handleStorage);

  return () => {
    themeListeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function setThemePreference(nextTheme: ThemePreference) {
  currentTheme = nextTheme;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  } catch {
    // Keep the in-memory preference when storage is unavailable.
  }
  for (const listener of themeListeners) listener();
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot);

  useEffect(() => {
    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const syncColorScheme = () => {
      // During hydration, the server snapshot is "system"; resolve the browser's saved preference.
      const preference = getThemeSnapshot();
      const isDark = preference === "dark" || (preference === "system" && colorScheme.matches);
      document.documentElement.classList.toggle("dark", isDark);
      document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    };

    syncColorScheme();
    if (theme === "system") colorScheme.addEventListener("change", syncColorScheme);
    return () => colorScheme.removeEventListener("change", syncColorScheme);
  }, [theme]);

  return { theme, setTheme: setThemePreference };
}

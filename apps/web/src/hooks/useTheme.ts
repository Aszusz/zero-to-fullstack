import { useEffect } from "react";
import { useLocalStorage, type LocalStorageOptions } from "./useLocalStorage";

export type ThemePreference = "light" | "dark" | "system";

const THEME_STORAGE_KEY = "zero-to-fullstack-theme";
const themeStorageOptions: LocalStorageOptions<string> = {
  deserialize: (value) => value,
  serialize: (value) => value,
};

function isThemePreference(value: string): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

export function useTheme() {
  const [storedTheme, setStoredTheme] = useLocalStorage(
    THEME_STORAGE_KEY,
    "system",
    themeStorageOptions,
  );
  const theme = isThemePreference(storedTheme) ? storedTheme : "system";

  useEffect(() => {
    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const syncColorScheme = () => {
      const isDark = theme === "dark" || (theme === "system" && colorScheme.matches);
      document.documentElement.classList.toggle("dark", isDark);
      document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    };

    syncColorScheme();
    if (theme === "system") colorScheme.addEventListener("change", syncColorScheme);
    return () => colorScheme.removeEventListener("change", syncColorScheme);
  }, [theme]);

  function updateTheme(nextTheme: ThemePreference) {
    setStoredTheme(nextTheme);
  }

  return { theme, setTheme: updateTheme };
}

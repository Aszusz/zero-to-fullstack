import { useEffect } from "react";

export function useTheme() {
  useEffect(() => {
    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const syncColorScheme = () => {
      document.documentElement.classList.toggle("dark", colorScheme.matches);
    };

    syncColorScheme();
    colorScheme.addEventListener("change", syncColorScheme);
    return () => colorScheme.removeEventListener("change", syncColorScheme);
  }, []);
}

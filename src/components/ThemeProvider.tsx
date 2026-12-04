"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type ThemeMode = "light" | "dark" | "pastel";

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
});

const STORAGE_KEY = "jeje-skd-theme";

function applyThemeClass(mode: ThemeMode) {
  const root = document.documentElement;
  root.classList.remove("dark", "pastel");
  if (mode === "dark") root.classList.add("dark");
  if (mode === "pastel") root.classList.add("pastel");
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
      const initial: ThemeMode =
        saved === "dark" || saved === "pastel" ? saved : "light";
      setThemeState(initial);
      applyThemeClass(initial);
    } catch {
      // ignore storage errors
    }
  }, []);

  function setTheme(mode: ThemeMode) {
    setThemeState(mode);
    applyThemeClass(mode);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // ignore
    }
  }

  function toggleTheme() {
    const next: ThemeMode =
      theme === "light" ? "dark" : theme === "dark" ? "pastel" : "light";
    setTheme(next);
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

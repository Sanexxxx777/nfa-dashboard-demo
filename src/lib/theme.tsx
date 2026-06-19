"use client";

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";

export type BgMode = "glass" | "minimal";

interface ThemeContextType {
  mode: BgMode;
  setMode: (m: BgMode) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: "glass",
  setMode: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<BgMode>("glass");

  useEffect(() => {
    const saved = localStorage.getItem("nfa-bg-mode");
    if (saved === "minimal" || saved === "glass") setModeState(saved);
  }, []);

  useEffect(() => {
    document.body.setAttribute("data-bg", mode);
  }, [mode]);

  const setMode = useCallback((m: BgMode) => {
    setModeState(m);
    localStorage.setItem("nfa-bg-mode", m);
  }, []);

  return <ThemeContext.Provider value={{ mode, setMode }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

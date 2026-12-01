import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  ThemeContextValue,
  ThemePreference,
  TimeTheme,
} from "../types/theme";

import { getTimeTheme } from "../utils/timeTheme";

const STORAGE_KEY = "bookmind-theme-preference";

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

function getSavedPreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (
      saved === "auto" ||
      saved === "morning" ||
      saved === "day" ||
      saved === "evening"
    ) {
      return saved;
    }
  } catch {
    // Tarayıcı depolaması kullanılamıyorsa otomatik tema kullanılır.
  }

  return "auto";
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [preference, setPreference] =
    useState<ThemePreference>(getSavedPreference);

  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const updateTime = () => setCurrentTime(new Date());

    const interval = window.setInterval(updateTime, 60_000);

    window.addEventListener("focus", updateTime);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", updateTime);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      // Depolama kullanılamıyorsa tema oturum boyunca çalışmaya devam eder.
    }
  }, [preference]);

  const theme: TimeTheme = useMemo(() => {
    return preference === "auto"
      ? getTimeTheme(currentTime)
      : preference;
  }, [preference, currentTime]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const value = useMemo(
    () => ({ theme, preference, setPreference }),
    [theme, preference]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}

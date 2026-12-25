import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type ThemeMode = 'light' | 'dark';

interface ThemeState {
  theme: ThemeMode;
  setTheme: (value: ThemeMode) => void;
  toggleTheme: () => void;
}

const BASE_KEY = 'craftberry_theme';

const ThemeContext = createContext<ThemeState | undefined>(undefined);

function readStoredTheme(userId?: string | null): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const keys = userId ? [`${BASE_KEY}:${userId}`, BASE_KEY] : [BASE_KEY];
  for (const key of keys) {
    const saved = window.localStorage.getItem(key);
    if (saved === 'dark' || saved === 'light') return saved;
  }
  return 'light';
}

function applyTheme(theme: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
}

export function ThemeProvider({ children, userId }: { children: ReactNode; userId?: string | null }) {
  const [theme, setThemeState] = useState<ThemeMode>('light');

  useEffect(() => {
    // Logged-out visitors always see Light. Logged-in users get their saved preference.
    const next = userId ? readStoredTheme(userId) : 'light';
    setThemeState(next);
    applyTheme(next);
  }, [userId]);

  const setTheme = useCallback((value: ThemeMode) => {
    setThemeState(value);
    applyTheme(value);
    try {
      if (userId) {
        window.localStorage.setItem(`${BASE_KEY}:${userId}`, value);
      } else {
        window.localStorage.setItem(BASE_KEY, value);
      }
    } catch {
      // ignore
    }
  }, [userId]);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [setTheme, theme]);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}

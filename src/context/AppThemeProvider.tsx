import type { ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { ThemeProvider } from './ThemeContext';

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return <ThemeProvider userId={user?.id ?? null}>{children}</ThemeProvider>;
}

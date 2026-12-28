import { useEffect, useState } from 'react';
import type { ThemeMode } from '../types';

const STORAGE_KEY = 'cordillera_theme_mode';

function getSantiagoHour(): number {
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Santiago',
    hour: '2-digit',
    hour12: false,
  }).format(new Date());
  return parseInt(formatted, 10) % 24;
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveIsDark(
  mode: ThemeMode,
  darkStartHour: number,
  darkEndHour: number
): boolean {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  if (mode === 'system') return getSystemPrefersDark();

  const hour = getSantiagoHour();
  if (darkStartHour > darkEndHour) {
    return hour >= darkStartHour || hour < darkEndHour;
  }
  return hour >= darkStartHour && hour < darkEndHour;
}

export function useTheme(darkStartHour = 20, darkEndHour = 7) {
  const [mode, setMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
      if (saved === 'auto-chile' || saved === 'system' || saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'auto-chile';
  });

  const [isDark, setIsDark] = useState<boolean>(() =>
    resolveIsDark(mode, darkStartHour, darkEndHour)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // ignore storage errors
    }

    const applyTheme = () => {
      const dark = resolveIsDark(mode, darkStartHour, darkEndHour);
      setIsDark(dark);
      document.documentElement.classList.toggle('dark', dark);
    };

    applyTheme();

    const interval = window.setInterval(applyTheme, 30_000);
    const mediaQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
    const handleMedia = () => {
      if (mode === 'system') applyTheme();
    };
    mediaQuery?.addEventListener?.('change', handleMedia);

    return () => {
      window.clearInterval(interval);
      mediaQuery?.removeEventListener?.('change', handleMedia);
    };
  }, [mode, darkStartHour, darkEndHour]);

  return { mode, setMode, isDark };
}

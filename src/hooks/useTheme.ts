import { useEffect, useState } from 'react';
import type { ThemeMode } from '../types';

const STORAGE_KEY = 'cordillera_theme_mode';

function getHourInTimeZone(timeZone: string): number {
  try {
    const formatted = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: '2-digit',
      hour12: false,
    }).format(new Date());
    return parseInt(formatted, 10) % 24;
  } catch {
    return new Date().getHours();
  }
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveIsDark(
  mode: ThemeMode,
  timeZone: string,
  darkStartHour: number,
  darkEndHour: number
): boolean {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  if (mode === 'system') return getSystemPrefersDark();

  const hour = getHourInTimeZone(timeZone);
  if (darkStartHour > darkEndHour) {
    return hour >= darkStartHour || hour < darkEndHour;
  }
  return hour >= darkStartHour && hour < darkEndHour;
}

export function useTheme(timeZone: string, darkStartHour = 20, darkEndHour = 7) {
  const [mode, setMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'auto-chile') return 'auto-local';
      if (saved === 'auto-local' || saved === 'system' || saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'auto-local';
  });

  const [isDark, setIsDark] = useState<boolean>(() =>
    resolveIsDark(mode, timeZone, darkStartHour, darkEndHour)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // ignore storage errors
    }

    const applyTheme = () => {
      const dark = resolveIsDark(mode, timeZone, darkStartHour, darkEndHour);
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
  }, [mode, timeZone, darkStartHour, darkEndHour]);

  return { mode, setMode, isDark };
}

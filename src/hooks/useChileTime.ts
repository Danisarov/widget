import { useEffect, useState } from 'react';

export interface ZonedTimeParts {
  hours24: number;
  hours12: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
  dayPeriod: string;
  hh24: string;
  hh12: string;
  mm: string;
  ss: string;
  offsetLabel: string;
  fullDate: string;
  isNight: boolean;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function getBrowserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function getZonedTimeParts(date: Date, timeZone: string): ZonedTimeParts {
  const safeTz = timeZone || getBrowserTimeZone();
  let hours24 = date.getHours();
  let minutes = date.getMinutes();
  let seconds = date.getSeconds();

  try {
    const numFormatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: safeTz,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
    const parts = numFormatter.formatToParts(date);
    hours24 = parseInt(parts.find((p) => p.type === 'hour')?.value ?? '0', 10) % 24;
    minutes = parseInt(parts.find((p) => p.type === 'minute')?.value ?? '0', 10);
    seconds = parseInt(parts.find((p) => p.type === 'second')?.value ?? '0', 10);
  } catch {
    // keep local Date fallback
  }

  const milliseconds = date.getMilliseconds();
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const dayPeriod = hours24 < 12 ? 'a. m.' : 'p. m.';

  let offsetLabel = 'Local';
  try {
    const offsetFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone: safeTz,
      timeZoneName: 'shortOffset',
    });
    const tzPart = offsetFormatter
      .formatToParts(date)
      .find((p) => p.type === 'timeZoneName')?.value;
    if (tzPart) {
      offsetLabel = tzPart.replace('GMT', 'UTC').replace('-', '−');
    }
  } catch {
    // keep fallback
  }

  let fullDate = '';
  try {
    const fullDateRaw = new Intl.DateTimeFormat('es-CL', {
      timeZone: safeTz,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(date);
    fullDate = fullDateRaw.charAt(0).toUpperCase() + fullDateRaw.slice(1);
  } catch {
    fullDate = date.toLocaleDateString('es-CL', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  }

  return {
    hours24,
    hours12,
    minutes,
    seconds,
    milliseconds,
    dayPeriod,
    hh24: pad2(hours24),
    hh12: pad2(hours12),
    mm: pad2(minutes),
    ss: pad2(seconds),
    offsetLabel,
    fullDate,
    isNight: hours24 >= 20 || hours24 < 7,
  };
}

export function getGreetingForHour(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Buenos días';
  if (hour >= 12 && hour < 20) return 'Buenas tardes';
  return 'Buenas noches';
}

export function useChileTime() {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 250);
    return () => window.clearInterval(id);
  }, []);

  return now;
}

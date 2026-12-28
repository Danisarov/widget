import { useEffect, useState } from 'react';
import type { ChileTimeZoneId } from '../types';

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
  zoneAbbr: string;
  fullDate: string;
  weekday: string;
  dayMonth: string;
  isNight: boolean;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function getZonedTimeParts(date: Date, timeZone: ChileTimeZoneId): ZonedTimeParts {
  const numFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  const parts = numFormatter.formatToParts(date);
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '00';
  const minStr = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const secStr = parts.find((p) => p.type === 'second')?.value ?? '00';

  const hours24 = parseInt(hourStr, 10) % 24;
  const minutes = parseInt(minStr, 10);
  const seconds = parseInt(secStr, 10);
  const milliseconds = date.getMilliseconds();

  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const dayPeriod = hours24 < 12 ? 'a. m.' : 'p. m.';

  let offsetLabel = 'UTC−3';
  try {
    const offsetFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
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

  let zoneAbbr = 'CL';
  if (timeZone === 'Pacific/Easter') {
    zoneAbbr = offsetLabel.includes('−5') ? 'EASST' : 'EAST';
  } else if (timeZone === 'America/Punta_Arenas') {
    zoneAbbr = 'CLT';
  } else {
    zoneAbbr = offsetLabel.includes('−3') ? 'CLST' : 'CLT';
  }

  const fullDateRaw = new Intl.DateTimeFormat('es-CL', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  const fullDate = fullDateRaw.charAt(0).toUpperCase() + fullDateRaw.slice(1);

  const weekdayRaw = new Intl.DateTimeFormat('es-CL', {
    timeZone,
    weekday: 'long',
  }).format(date);
  const weekday = weekdayRaw.charAt(0).toUpperCase() + weekdayRaw.slice(1);

  const dayMonth = new Intl.DateTimeFormat('es-CL', {
    timeZone,
    day: 'numeric',
    month: 'long',
  }).format(date);

  const isNight = hours24 >= 20 || hours24 < 7;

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
    zoneAbbr,
    fullDate,
    weekday,
    dayMonth,
    isNight,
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

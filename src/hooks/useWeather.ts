import { useCallback, useEffect, useState } from 'react';
import { CHILE_CITIES } from '../data/chile';
import type { ChileCity, DailyPoint, HourlyPoint, WeatherData } from '../types';

const CACHE_PREFIX = 'cordillera_weather_v1_';
const CACHE_TTL_MS = 10 * 60 * 1000;

interface OpenMeteoResponse {
  timezone: string;
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
    is_day: number;
    precipitation: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: number[];
    is_day: number[];
    uv_index?: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    sunrise: string[];
    sunset: string[];
  };
}

function readCache(cityId: string): WeatherData | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + cityId);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WeatherData;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(data: WeatherData): void {
  try {
    localStorage.setItem(CACHE_PREFIX + data.cityId, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

function formatDayShort(isoDate: string, idx: number): string {
  if (idx === 0) return 'Hoy';
  if (idx === 1) return 'Mañana';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const raw = new Intl.DateTimeFormat('es-CL', { weekday: 'short' }).format(dt);
  return raw.replace('.', '').charAt(0).toUpperCase() + raw.replace('.', '').slice(1);
}

function getCurrentLocalIsoHour(timezone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  const h = parts.find((p) => p.type === 'hour')?.value ?? '00';
  return `${y}-${m}-${d}T${h}:00`;
}

export async function fetchWeatherForCoords(
  city: { id: string; name: string; region: string; lat: number; lon: number; timezone: string },
  signal?: AbortSignal
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: city.lat.toFixed(4),
    longitude: city.lon.toFixed(4),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
    hourly: 'temperature_2m,precipitation_probability,weather_code,is_day,uv_index',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max',
    timezone: city.timezone,
    forecast_days: '7',
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error('No se pudo obtener el pronóstico del clima.');
  }
  const json = (await res.json()) as OpenMeteoResponse;

  const targetHour = getCurrentLocalIsoHour(json.timezone || city.timezone);
  let startIdx = json.hourly.time.findIndex((t) => t >= targetHour);
  if (startIdx < 0) startIdx = 0;

  const hourly: HourlyPoint[] = json.hourly.time
    .slice(startIdx, startIdx + 12)
    .map((t, offset) => {
      const i = startIdx + offset;
      const hourText = t.slice(11, 16);
      return {
        time: t,
        hourLabel: offset === 0 ? 'Ahora' : hourText,
        temperature: Math.round(json.hourly.temperature_2m[i] ?? 0),
        weatherCode: json.hourly.weather_code[i] ?? 0,
        precipitationProbability: Math.round(json.hourly.precipitation_probability[i] ?? 0),
        isDay: (json.hourly.is_day[i] ?? 1) === 1,
      };
    });

  const currentUv = json.hourly.uv_index?.[startIdx] ?? 0;

  const daily: DailyPoint[] = json.daily.time.map((dateStr, i) => ({
    date: dateStr,
    dayLabel: formatDayShort(dateStr, i),
    tempMin: Math.round(json.daily.temperature_2m_min[i] ?? 0),
    tempMax: Math.round(json.daily.temperature_2m_max[i] ?? 0),
    weatherCode: json.daily.weather_code[i] ?? 0,
    precipitationProbability: Math.round(json.daily.precipitation_probability_max[i] ?? 0),
    sunrise: (json.daily.sunrise[i] ?? '').slice(11, 16),
    sunset: (json.daily.sunset[i] ?? '').slice(11, 16),
  }));

  return {
    cityId: city.id,
    cityName: city.name,
    region: city.region,
    timezone: json.timezone || city.timezone,
    fetchedAt: Date.now(),
    current: {
      temperature: Math.round(json.current.temperature_2m),
      apparentTemperature: Math.round(json.current.apparent_temperature),
      humidity: Math.round(json.current.relative_humidity_2m),
      windSpeed: Math.round(json.current.wind_speed_10m),
      uvIndex: Math.round(currentUv * 10) / 10,
      weatherCode: json.current.weather_code,
      isDay: json.current.is_day === 1,
      precipitation: json.current.precipitation ?? 0,
    },
    hourly,
    daily,
  };
}

export function useWeather(selectedCityId: string) {
  const [customCity, setCustomCity] = useState<{
    id: string;
    name: string;
    region: string;
    lat: number;
    lon: number;
    timezone: string;
  } | null>(null);

  const activeCity: ChileCity | {
    id: string;
    name: string;
    region: string;
    lat: number;
    lon: number;
    timezone: string;
  } =
    (selectedCityId === 'geo' && customCity) ||
    CHILE_CITIES.find((c) => c.id === selectedCityId) ||
    CHILE_CITIES[0];

  const [data, setData] = useState<WeatherData | null>(() => readCache(activeCity.id));
  const [loading, setLoading] = useState<boolean>(!readCache(activeCity.id));
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState<boolean>(false);

  const load = useCallback(
    async (
      cityObj: { id: string; name: string; region: string; lat: number; lon: number; timezone: string },
      force = false,
      signal?: AbortSignal
    ) => {
      const cached = readCache(cityObj.id);
      if (cached) {
        setData(cached);
        if (!force && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
          setLoading(false);
          setError(null);
          return;
        }
      } else {
        setLoading(true);
      }

      try {
        setError(null);
        const fresh = await fetchWeatherForCoords(cityObj, signal);
        if (!signal?.aborted) {
          setData(fresh);
          writeCache(fresh);
          setLoading(false);
        }
      } catch (err) {
        if (signal?.aborted) return;
        setLoading(false);
        if (!cached) {
          setError(err instanceof Error ? err.message : 'Error al cargar el clima.');
        }
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(activeCity, false, controller.signal);
    return () => controller.abort();
  }, [activeCity.id, activeCity.lat, activeCity.lon, load]);

  const refresh = useCallback(() => {
    setLoading(true);
    void load(activeCity, true);
  }, [activeCity, load]);

  const locateDevice = useCallback(
    (onSuccess: () => void) => {
      if (!navigator.geolocation) {
        setError('Tu navegador no permite geolocalización.');
        return;
      }
      setLocating(true);
      setError(null);
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const geoCity = {
            id: 'geo',
            name: 'Tu ubicación',
            region: `${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°`,
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Santiago',
          };
          setCustomCity(geoCity);
          setLocating(false);
          onSuccess();
          await load(geoCity, true);
        },
        () => {
          setLocating(false);
          setError('No pudimos obtener tu ubicación. Elige una ciudad de Chile.');
        },
        { enableHighAccuracy: false, timeout: 8000 }
      );
    },
    [load]
  );

  return { data, loading, error, locating, refresh, locateDevice };
}

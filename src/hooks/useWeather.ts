import { useCallback, useEffect, useState } from 'react';
import { CHILE_CITIES } from '../data/chile';
import { getBrowserTimeZone } from './useChileTime';
import type { DailyPoint, HourlyPoint, UserLocation, WeatherData } from '../types';

const CACHE_PREFIX = 'cordillera_weather_v2_';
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

interface ReverseGeoResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
}

function readCache(cityId: string): WeatherData | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + cityId);
    if (!raw) return null;
    return JSON.parse(raw) as WeatherData;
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
  try {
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
  } catch {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}T${String(now.getHours()).padStart(2, '0')}:00`;
  }
}

async function reverseGeocode(
  lat: number,
  lon: number
): Promise<{ cityName: string; region: string; country?: string }> {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(
        4
      )}&longitude=${lon.toFixed(4)}&localityLanguage=es`
    );
    if (!res.ok) throw new Error('reverse geocode failed');
    const json = (await res.json()) as ReverseGeoResponse;
    const cityName = json.city || json.locality || 'Tu ubicación';
    const region = json.principalSubdivision || json.countryName || '';
    return { cityName, region, country: json.countryName };
  } catch {
    return {
      cityName: 'Tu ubicación',
      region: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
    };
  }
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
    timezone: city.timezone || 'auto',
    forecast_days: '7',
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error('No se pudo obtener el pronóstico.');
  }
  const json = (await res.json()) as OpenMeteoResponse;
  const resolvedTz = json.timezone || getBrowserTimeZone();

  const targetHour = getCurrentLocalIsoHour(resolvedTz);
  let startIdx = json.hourly.time.findIndex((t) => t >= targetHour);
  if (startIdx < 0) startIdx = 0;

  const hourly: HourlyPoint[] = json.hourly.time
    .slice(startIdx, startIdx + 12)
    .map((t, offset) => {
      const i = startIdx + offset;
      return {
        time: t,
        hourLabel: offset === 0 ? 'Ahora' : t.slice(11, 16),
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
    timezone: resolvedTz,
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

export function useWeather(
  selectedCityId: string,
  savedLocation: UserLocation | null,
  onLocationResolved: (loc: UserLocation) => void
) {
  const activeCity = (() => {
    if (selectedCityId === 'geo' && savedLocation) {
      return {
        id: 'geo',
        name: savedLocation.cityName,
        region: savedLocation.region,
        lat: savedLocation.lat,
        lon: savedLocation.lon,
        timezone: 'auto',
      };
    }
    const found = CHILE_CITIES.find((c) => c.id === selectedCityId) ?? CHILE_CITIES[0];
    return {
      id: found.id,
      name: found.name,
      region: found.region,
      lat: found.lat,
      lon: found.lon,
      timezone: found.timezone,
    };
  })();

  const [data, setData] = useState<WeatherData | null>(() => readCache(activeCity.id));
  const [loading, setLoading] = useState<boolean>(!readCache(activeCity.id));
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState<boolean>(false);
  const [permissionState, setPermissionState] = useState<
    'prompt' | 'granted' | 'denied' | 'unsupported'
  >('prompt');

  const load = useCallback(
    async (
      cityObj: {
        id: string;
        name: string;
        region: string;
        lat: number;
        lon: number;
        timezone: string;
      },
      force = false,
      signal?: AbortSignal
    ) => {
      const cached = readCache(cityObj.id);
      if (cached) {
        setData(cached);
        if (!force && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
          setLoading(false);
          setError(null);
          return cached;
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
          return fresh;
        }
      } catch (err) {
        if (signal?.aborted) return null;
        setLoading(false);
        if (!cached) {
          setError(err instanceof Error ? err.message : 'Error al cargar el clima.');
        }
      }
      return null;
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(activeCity, false, controller.signal);
    return () => controller.abort();
  }, [activeCity.id, activeCity.lat, activeCity.lon, load]);

  const locateDevice = useCallback(
    (silent = false) => {
      if (!navigator.geolocation) {
        setPermissionState('unsupported');
        if (!silent) {
          setError('Tu navegador no admite geolocalización.');
        }
        return;
      }
      setLocating(true);
      setError(null);
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          setPermissionState('granted');
          const { latitude, longitude } = pos.coords;
          const place = await reverseGeocode(latitude, longitude);
          const geoCity = {
            id: 'geo',
            name: place.cityName,
            region: place.region,
            lat: latitude,
            lon: longitude,
            timezone: 'auto',
          };
          const fresh = await load(geoCity, true);
          const resolvedTz = fresh?.timezone || getBrowserTimeZone();
          onLocationResolved({
            id: 'geo',
            cityName: place.cityName,
            region: place.region,
            country: place.country,
            lat: latitude,
            lon: longitude,
            timezone: resolvedTz,
            source: 'gps',
          });
          setLocating(false);
        },
        () => {
          setLocating(false);
          setPermissionState('denied');
          if (!silent) {
            setError('Permiso de ubicación denegado. Puedes activar tu zona manualmente.');
          }
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 }
      );
    },
    [load, onLocationResolved]
  );

  // Check geolocation permission silently on mount and auto-sync if already granted
  useEffect(() => {
    if (!navigator.geolocation) {
      setPermissionState('unsupported');
      return;
    }
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((status) => {
          setPermissionState(status.state);
          if (status.state === 'granted' && selectedCityId !== 'geo') {
            locateDevice(true);
          }
          status.onchange = () => setPermissionState(status.state);
        })
        .catch(() => {
          // ignore unsupported Permissions API
        });
    }
  }, []);

  const refresh = useCallback(() => {
    setLoading(true);
    void load(activeCity, true);
  }, [activeCity, load]);

  return { data, loading, error, locating, permissionState, refresh, locateDevice };
}

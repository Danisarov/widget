import type { ChileCity, TaskItem, WeatherCategory } from '../types';

export const CHILE_CITIES: ChileCity[] = [
  {
    id: 'santiago',
    name: 'Santiago',
    region: 'Metropolitana',
    lat: -33.4489,
    lon: -70.6693,
    timezone: 'America/Santiago',
  },
  {
    id: 'valparaiso',
    name: 'Valparaíso',
    region: 'Valparaíso',
    lat: -33.0472,
    lon: -71.6127,
    timezone: 'America/Santiago',
  },
  {
    id: 'concepcion',
    name: 'Concepción',
    region: 'Biobío',
    lat: -36.8201,
    lon: -73.0444,
    timezone: 'America/Santiago',
  },
  {
    id: 'antofagasta',
    name: 'Antofagasta',
    region: 'Antofagasta',
    lat: -23.6509,
    lon: -70.3975,
    timezone: 'America/Santiago',
  },
  {
    id: 'la-serena',
    name: 'La Serena',
    region: 'Coquimbo',
    lat: -29.9027,
    lon: -71.2519,
    timezone: 'America/Santiago',
  },
  {
    id: 'iquique',
    name: 'Iquique',
    region: 'Tarapacá',
    lat: -20.2307,
    lon: -70.1357,
    timezone: 'America/Santiago',
  },
  {
    id: 'temuco',
    name: 'Temuco',
    region: 'La Araucanía',
    lat: -38.7359,
    lon: -72.5904,
    timezone: 'America/Santiago',
  },
  {
    id: 'puerto-montt',
    name: 'Puerto Montt',
    region: 'Los Lagos',
    lat: -41.4693,
    lon: -72.9424,
    timezone: 'America/Santiago',
  },
  {
    id: 'punta-arenas',
    name: 'Punta Arenas',
    region: 'Magallanes',
    lat: -53.1638,
    lon: -70.9171,
    timezone: 'America/Punta_Arenas',
  },
  {
    id: 'rapa-nui',
    name: 'Hanga Roa',
    region: 'Rapa Nui',
    lat: -27.1497,
    lon: -109.427,
    timezone: 'Pacific/Easter',
  },
];

export interface WeatherMeta {
  label: string;
  category: WeatherCategory;
}

export function getWeatherMeta(code: number): WeatherMeta {
  if (code === 0) return { label: 'Despejado', category: 'clear' };
  if (code === 1) return { label: 'Mayormente despejado', category: 'clear' };
  if (code === 2) return { label: 'Parcialmente nublado', category: 'partly-cloudy' };
  if (code === 3) return { label: 'Nublado', category: 'cloudy' };
  if (code === 45 || code === 48) return { label: 'Neblina', category: 'fog' };
  if (code >= 51 && code <= 57) return { label: 'Llovizna', category: 'drizzle' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: code >= 65 || code === 82 ? 'Lluvia fuerte' : 'Lluvia', category: 'rain' };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: 'Nieve', category: 'snow' };
  }
  if (code >= 95) return { label: 'Tormenta eléctrica', category: 'storm' };
  return { label: 'Variable', category: 'partly-cloudy' };
}

export function getUvLabel(uv: number): string {
  if (uv < 3) return 'Bajo';
  if (uv < 6) return 'Moderado';
  if (uv < 8) return 'Alto';
  if (uv < 11) return 'Muy alto';
  return 'Extremo';
}

export const INITIAL_TASKS: TaskItem[] = [
  {
    id: 'starter-1',
    title: 'Revisar pendientes de la mañana',
    completed: false,
    priority: 'alta',
    category: 'trabajo',
    dueLabel: '10:00',
    createdAt: Date.now() - 1000 * 60 * 60 * 3,
  },
  {
    id: 'starter-2',
    title: 'Comprar fruta y café',
    completed: false,
    priority: 'media',
    category: 'hogar',
    dueLabel: 'Tarde',
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
  },
  {
    id: 'starter-3',
    title: 'Salir a caminar 30 minutos',
    completed: false,
    priority: 'baja',
    category: 'personal',
    createdAt: Date.now() - 1000 * 60 * 60,
  },
];

export type ThemeMode = 'auto-local' | 'system' | 'light' | 'dark';

export interface UserLocation {
  id: string;
  cityName: string;
  region: string;
  country?: string;
  lat: number;
  lon: number;
  timezone: string;
  source: 'gps' | 'preset' | 'browser';
}

export interface ChileCity {
  id: string;
  name: string;
  region: string;
  lat: number;
  lon: number;
  timezone: string;
}

export type WeatherCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm';

export interface WeatherCurrent {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  uvIndex: number;
  weatherCode: number;
  isDay: boolean;
  precipitation: number;
}

export interface HourlyPoint {
  time: string;
  hourLabel: string;
  temperature: number;
  weatherCode: number;
  precipitationProbability: number;
  isDay: boolean;
}

export interface DailyPoint {
  date: string;
  dayLabel: string;
  tempMin: number;
  tempMax: number;
  weatherCode: number;
  precipitationProbability: number;
  sunrise: string;
  sunset: string;
}

export interface WeatherData {
  cityId: string;
  cityName: string;
  region: string;
  timezone: string;
  fetchedAt: number;
  current: WeatherCurrent;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
}

export type TaskPriority = 'alta' | 'media' | 'baja';
export type TaskCategory = 'trabajo' | 'personal' | 'hogar';

export interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
  priority: TaskPriority;
  category: TaskCategory;
  dueLabel?: string;
  createdAt: number;
}

export type WidgetId = 'clock' | 'weather' | 'tasks';

export type LayoutDensity = 'comfortable' | 'compact';

export type LayoutMode = 'grid' | 'canvas';

export type WidgetSpan = 4 | 5 | 6 | 7 | 8 | 12;

export type MonitorPreset = 'laptop' | 'widescreen' | 'vertical';

export interface FreeWidgetPosition {
  x: number;
  y: number;
  width: number;
  z: number;
}

export interface DashboardPreferences {
  visibleWidgets: Record<WidgetId, boolean>;
  widgetOrder: WidgetId[];
  widgetSpans: Record<WidgetId, WidgetSpan>;
  layoutMode: LayoutMode;
  canvasPositions: Record<WidgetId, FreeWidgetPosition>;
  snapToGrid: boolean;
  density: LayoutDensity;
  darkStartHour: number;
  darkEndHour: number;
  clockFormat24: boolean;
  selectedCityId: string;
  savedLocation: UserLocation | null;
}

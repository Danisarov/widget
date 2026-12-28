import { useState } from 'react';
import { Droplets, LocateFixed, RefreshCw, Sun, Wind } from 'lucide-react';
import { CHILE_CITIES, getUvLabel, getWeatherMeta } from '../data/chile';
import type { LayoutDensity, WeatherData } from '../types';
import { WeatherArtwork } from './WeatherArtwork';

interface WeatherWidgetProps {
  selectedCityId: string;
  onSelectCity: (cityId: string) => void;
  data: WeatherData | null;
  loading: boolean;
  error: string | null;
  locating: boolean;
  onRefresh: () => void;
  onLocate: () => void;
  density: LayoutDensity;
}

export function WeatherWidget({
  selectedCityId,
  onSelectCity,
  data,
  loading,
  error,
  locating,
  onRefresh,
  onLocate,
  density,
}: WeatherWidgetProps) {
  const [forecastTab, setForecastTab] = useState<'hourly' | 'daily'>('hourly');
  const padClass = density === 'compact' ? 'p-5 sm:p-6' : 'p-7 sm:p-8';

  const currentMeta = data ? getWeatherMeta(data.current.weatherCode) : null;
  const todayDaily = data?.daily?.[0];

  const hourlyTemps = data?.hourly.map((h) => h.temperature) ?? [];
  const hMin = hourlyTemps.length ? Math.min(...hourlyTemps) : 0;
  const hMax = hourlyTemps.length ? Math.max(...hourlyTemps) : 1;
  const hSpan = Math.max(1, hMax - hMin);

  const weekTempsMin = data?.daily.map((d) => d.tempMin) ?? [];
  const weekTempsMax = data?.daily.map((d) => d.tempMax) ?? [];
  const wMin = weekTempsMin.length ? Math.min(...weekTempsMin) : 0;
  const wMax = weekTempsMax.length ? Math.max(...weekTempsMax) : 1;
  const wSpan = Math.max(1, wMax - wMin);

  return (
    <section
      id="clima"
      aria-label="Clima actual y pronóstico"
      className={`flex-1 widget-surface glass-panel animate-widget-enter rounded-[1.75rem] flex flex-col justify-between ${padClass}`}
      style={{ animationDelay: '60ms' }}
    >
      {/* Clean minimalist toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 min-w-0">
          <label htmlFor="city-select" className="sr-only">
            Seleccionar ciudad
          </label>
          <select
            id="city-select"
            value={selectedCityId}
            onChange={(e) => onSelectCity(e.target.value)}
            className="min-h-[34px] pl-3 pr-7 rounded-full text-xs font-medium glass-subtle text-slate-800 dark:text-slate-100 outline-none cursor-pointer transition-colors hover:bg-white/70 dark:hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {selectedCityId === 'geo' && (
              <option value="geo" className="bg-white dark:bg-slate-900">
                {data?.cityName ? `${data.cityName} (GPS)` : 'Tu ubicación (GPS)'}
              </option>
            )}
            {CHILE_CITIES.map((city) => (
              <option key={city.id} value={city.id} className="bg-white dark:bg-slate-900">
                {city.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onLocate}
            disabled={locating}
            title="Usar mi ubicación"
            aria-label="Usar mi ubicación actual"
            className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-full glass-subtle text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <LocateFixed className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="Actualizar clima"
            aria-label="Actualizar pronóstico del clima"
            className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-full glass-subtle text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Tipo de pronóstico"
          className="flex items-center gap-0.5 p-0.5 rounded-full glass-subtle"
        >
          <button
            type="button"
            role="tab"
            aria-selected={forecastTab === 'hourly'}
            onClick={() => setForecastTab('hourly')}
            className={`min-h-[28px] px-3 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              forecastTab === 'hourly'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Por hora
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={forecastTab === 'daily'}
            onClick={() => setForecastTab('daily')}
            className={`min-h-[28px] px-3 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              forecastTab === 'daily'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            7 días
          </button>
        </div>
      </div>

      {/* Main Content */}
      {loading && !data ? (
        <div className="mt-8 space-y-6 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="space-y-3">
              <div className="h-14 w-28 rounded-2xl bg-slate-900/10 dark:bg-white/10" />
              <div className="h-4 w-40 rounded-lg bg-slate-900/10 dark:bg-white/10" />
            </div>
            <div className="w-20 h-20 rounded-full bg-slate-900/10 dark:bg-white/10" />
          </div>
          <div className="h-20 w-full rounded-2xl bg-slate-900/5 dark:bg-white/5" />
        </div>
      ) : error && !data ? (
        <div className="mt-8 py-8 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">{error}</p>
          <button
            type="button"
            onClick={onRefresh}
            className="mt-4 min-h-[38px] px-5 rounded-full text-xs font-medium bg-slate-900 dark:bg-white text-white dark:text-slate-900 transition-opacity hover:opacity-90 cursor-pointer"
          >
            Reintentar
          </button>
        </div>
      ) : data && currentMeta ? (
        <div key={data.cityId} className="animate-fade-slide">
          {/* Hero temperature + artwork */}
          <div className="mt-6 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-baseline gap-3">
                <span className="font-mono font-medium tabular-nums text-5xl sm:text-[4rem] leading-none tracking-tight text-slate-900 dark:text-slate-50">
                  {data.current.temperature}°
                </span>
                {todayDaily && (
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    ↑ {todayDaily.tempMax}°  ↓ {todayDaily.tempMin}°
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                {currentMeta.label}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Sensación {data.current.apparentTemperature}° · {data.cityName}
                {data.region ? `, ${data.region}` : ''}
              </p>
            </div>

            <div className="shrink-0">
              <WeatherArtwork code={data.current.weatherCode} isDay={data.current.isDay} size="lg" />
            </div>
          </div>

          {/* Hairline metrics row */}
          <div className="mt-6 grid grid-cols-3 gap-4 py-3.5 border-y border-slate-900/[0.06] dark:border-white/[0.07]">
            <div className="flex items-center gap-2 min-w-0">
              <Droplets className="w-3.5 h-3.5 text-sky-500/90 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Humedad</div>
                <div className="font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {data.current.humidity}%
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 min-w-0">
              <Wind className="w-3.5 h-3.5 text-slate-500/90 dark:text-slate-400 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Viento</div>
                <div className="font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100">
                  {data.current.windSpeed} km/h
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 min-w-0">
              <Sun className="w-3.5 h-3.5 text-amber-500/90 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">UV</div>
                <div className="font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100 truncate">
                  {data.current.uvIndex.toFixed(0)} · {getUvLabel(data.current.uvIndex)}
                </div>
              </div>
            </div>
          </div>

          {/* Forecast */}
          {forecastTab === 'hourly' ? (
            <div
              key="hourly"
              className="mt-5 animate-fade-slide overflow-x-auto thin-scrollbar pb-1"
            >
              <div className="flex items-end gap-2 min-w-[500px]">
                {data.hourly.map((point, idx) => {
                  const ratio = (point.temperature - hMin) / hSpan;
                  const barHeight = Math.round(10 + ratio * 28);
                  const isNow = idx === 0;
                  return (
                    <div
                      key={point.time}
                      className={`flex-1 flex flex-col items-center py-2.5 px-1 rounded-2xl transition-colors ${
                        isNow
                          ? 'bg-slate-900/[0.05] dark:bg-white/[0.07]'
                          : 'hover:bg-slate-900/[0.03] dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <span
                        className={`text-[11px] font-mono tabular-nums ${
                          isNow
                            ? 'font-medium text-blue-600 dark:text-blue-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {point.hourLabel}
                      </span>
                      <div className="my-2">
                        <WeatherArtwork code={point.weatherCode} isDay={point.isDay} size="sm" />
                      </div>
                      <div className="h-10 flex items-end justify-center">
                        <div
                          className={`w-1.5 rounded-full transition-all duration-500 ${
                            isNow
                              ? 'bg-blue-600/85 dark:bg-blue-400/85'
                              : 'bg-slate-900/15 dark:bg-white/20'
                          }`}
                          style={{ height: `${barHeight}px` }}
                        />
                      </div>
                      <span className="mt-1.5 font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100">
                        {point.temperature}°
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div
              key="daily"
              className="mt-3 animate-fade-slide divide-y divide-slate-900/[0.05] dark:divide-white/[0.06]"
            >
              {data.daily.map((day) => {
                const leftPct = ((day.tempMin - wMin) / wSpan) * 100;
                const widthPct = Math.max(8, ((day.tempMax - day.tempMin) / wSpan) * 100);
                return (
                  <div
                    key={day.date}
                    className="grid grid-cols-[64px_34px_38px_1fr_34px] items-center gap-2.5 py-2.5 text-sm"
                  >
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                      {day.dayLabel}
                    </span>
                    <div className="flex items-center justify-center">
                      <WeatherArtwork code={day.weatherCode} isDay={true} size="sm" />
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-sky-600 dark:text-sky-400 text-right">
                      {day.precipitationProbability >= 15 ? `${day.precipitationProbability}%` : ''}
                    </span>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400 w-7 text-right shrink-0">
                        {day.tempMin}°
                      </span>
                      <div className="relative flex-1 h-1 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
                        <div
                          className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500"
                          style={{
                            left: `${leftPct}%`,
                            width: `${widthPct}%`,
                          }}
                        />
                      </div>
                    </div>
                    <span className="font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100 text-right">
                      {day.tempMax}°
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {error && (
            <p className="mt-3 text-[11px] text-amber-600 dark:text-amber-400">
              {error}
            </p>
          )}
        </div>
      ) : null}
    </section>
  );
}

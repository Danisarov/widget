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
  const padClass = density === 'compact' ? 'p-5' : 'p-6 sm:p-7';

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
      className={`flex-1 widget-surface animate-widget-enter rounded-3xl bg-white dark:bg-[#131A26] border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] flex flex-col justify-between ${padClass}`}
      style={{ animationDelay: '60ms' }}
    >
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <label htmlFor="city-select" className="sr-only">
            Seleccionar ciudad de Chile
          </label>
          <select
            id="city-select"
            value={selectedCityId}
            onChange={(e) => onSelectCity(e.target.value)}
            className="min-h-[40px] pl-3 pr-8 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/90 dark:hover:bg-slate-700/80 text-slate-900 dark:text-slate-100 border-0 outline-none cursor-pointer transition-colors focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {selectedCityId === 'geo' && <option value="geo">Tu ubicación actual</option>}
            {CHILE_CITIES.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name} — {city.region}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onLocate}
            disabled={locating}
            title="Usar mi ubicación"
            aria-label="Usar mi ubicación actual"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/90 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <LocateFixed className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="Actualizar clima"
            aria-label="Actualizar pronóstico del clima"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/90 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Forecast toggle */}
        <div
          role="tablist"
          aria-label="Tipo de pronóstico"
          className="flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-900/70"
        >
          <button
            type="button"
            role="tab"
            aria-selected={forecastTab === 'hourly'}
            onClick={() => setForecastTab('hourly')}
            className={`min-h-[32px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              forecastTab === 'hourly'
                ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Por hora
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={forecastTab === 'daily'}
            onClick={() => setForecastTab('daily')}
            className={`min-h-[32px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              forecastTab === 'daily'
                ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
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
              <div className="h-14 w-32 rounded-2xl bg-slate-200/80 dark:bg-slate-800" />
              <div className="h-4 w-44 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
            </div>
            <div className="w-24 h-24 rounded-full bg-slate-200/80 dark:bg-slate-800" />
          </div>
          <div className="h-24 w-full rounded-2xl bg-slate-100 dark:bg-slate-800/60" />
        </div>
      ) : error && !data ? (
        <div className="mt-8 py-8 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-400">{error}</p>
          <button
            type="button"
            onClick={onRefresh}
            className="mt-4 min-h-[40px] px-5 rounded-xl text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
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
                <span className="font-mono font-semibold tabular-nums text-5xl sm:text-6xl leading-none tracking-tight text-slate-900 dark:text-slate-50">
                  {data.current.temperature}°
                </span>
                {todayDaily && (
                  <span className="font-mono text-sm tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    Máx {todayDaily.tempMax}° · Mín {todayDaily.tempMin}°
                  </span>
                )}
              </div>
              <p className="mt-2 text-base font-medium text-slate-800 dark:text-slate-200">
                {currentMeta.label}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Sensación {data.current.apparentTemperature}° · {data.cityName}, {data.region}
              </p>
            </div>

            <div className="shrink-0">
              <WeatherArtwork code={data.current.weatherCode} isDay={data.current.isDay} size="lg" />
            </div>
          </div>

          {/* Metrics hairline strip */}
          <div className="mt-6 grid grid-cols-3 gap-4 py-4 border-y border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-2.5 min-w-0">
              <Droplets className="w-4 h-4 text-sky-500 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Humedad</div>
                <div className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {data.current.humidity}%
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 min-w-0">
              <Wind className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Viento</div>
                <div className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {data.current.windSpeed} km/h
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 min-w-0">
              <Sun className="w-4 h-4 text-amber-500 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Índice UV</div>
                <div className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100 truncate">
                  {data.current.uvIndex.toFixed(0)} · {getUvLabel(data.current.uvIndex)}
                </div>
              </div>
            </div>
          </div>

          {/* Forecast views */}
          {forecastTab === 'hourly' ? (
            <div
              key="hourly"
              className="mt-5 animate-fade-slide overflow-x-auto thin-scrollbar pb-1"
            >
              <div className="flex items-end gap-2.5 min-w-[540px]">
                {data.hourly.map((point, idx) => {
                  const ratio = (point.temperature - hMin) / hSpan;
                  const barHeight = Math.round(14 + ratio * 30);
                  const isNow = idx === 0;
                  return (
                    <div
                      key={point.time}
                      className={`flex-1 flex flex-col items-center py-2.5 px-1 rounded-2xl transition-colors ${
                        isNow
                          ? 'bg-blue-50/90 dark:bg-blue-500/12'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <span
                        className={`text-[11px] font-mono tabular-nums ${
                          isNow
                            ? 'font-semibold text-blue-600 dark:text-blue-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {point.hourLabel}
                      </span>
                      <div className="my-2">
                        <WeatherArtwork code={point.weatherCode} isDay={point.isDay} size="sm" />
                      </div>
                      <div className="h-12 flex items-end justify-center">
                        <div
                          className={`w-2 rounded-full transition-all duration-500 ${
                            isNow
                              ? 'bg-blue-600 dark:bg-blue-400'
                              : 'bg-slate-200 dark:bg-slate-700'
                          }`}
                          style={{ height: `${barHeight}px` }}
                        />
                      </div>
                      <span className="mt-1.5 font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {point.temperature}°
                      </span>
                      <span className="mt-0.5 font-mono text-[10px] tabular-nums text-sky-600 dark:text-sky-400 h-3.5">
                        {point.precipitationProbability >= 15
                          ? `${point.precipitationProbability}%`
                          : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div key="daily" className="mt-4 animate-fade-slide divide-y divide-slate-100 dark:divide-slate-800/70">
              {data.daily.map((day) => {
                const leftPct = ((day.tempMin - wMin) / wSpan) * 100;
                const widthPct = Math.max(8, ((day.tempMax - day.tempMin) / wSpan) * 100);
                return (
                  <div
                    key={day.date}
                    className="grid grid-cols-[68px_36px_42px_1fr_36px] sm:grid-cols-[76px_36px_48px_1fr_42px] items-center gap-2.5 py-2.5 text-sm"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {day.dayLabel}
                    </span>
                    <div className="flex items-center justify-center">
                      <WeatherArtwork code={day.weatherCode} isDay={true} size="sm" />
                    </div>
                    <span className="font-mono text-xs tabular-nums text-sky-600 dark:text-sky-400 text-right">
                      {day.precipitationProbability >= 15 ? `${day.precipitationProbability}%` : '—'}
                    </span>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 w-7 text-right shrink-0">
                        {day.tempMin}°
                      </span>
                      <div className="relative flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500"
                          style={{
                            left: `${leftPct}%`,
                            width: `${widthPct}%`,
                          }}
                        />
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100 text-right">
                      {day.tempMax}°
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {error && (
            <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
              Mostrando último pronóstico guardado. {error}
            </p>
          )}
        </div>
      ) : null}
    </section>
  );
}

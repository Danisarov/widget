import { LocateFixed, Moon, Sun } from 'lucide-react';
import { getZonedTimeParts } from '../hooks/useChileTime';
import type { LayoutDensity } from '../types';

interface ClockWidgetProps {
  now: Date;
  timeZone: string;
  locationLabel: string;
  isGpsActive: boolean;
  locating: boolean;
  onLocate: () => void;
  format24: boolean;
  onToggleFormat: () => void;
  density: LayoutDensity;
  sunrise?: string;
  sunset?: string;
}

function timeStringToMinutes(str?: string): number | null {
  if (!str || !str.includes(':')) return null;
  const [h, m] = str.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

export function ClockWidget({
  now,
  timeZone,
  locationLabel,
  isGpsActive,
  locating,
  onLocate,
  format24,
  onToggleFormat,
  density,
  sunrise,
  sunset,
}: ClockWidgetProps) {
  const parts = getZonedTimeParts(now, timeZone);

  const currentTotalMin = parts.hours24 * 60 + parts.minutes;
  const sunriseMin = timeStringToMinutes(sunrise) ?? 6 * 60 + 30;
  const sunsetMin = timeStringToMinutes(sunset) ?? 20 * 60 + 30;
  const solarSpan = Math.max(1, sunsetMin - sunriseMin);
  const solarProgress = Math.min(1, Math.max(0, (currentTotalMin - sunriseMin) / solarSpan));
  const isDaytimeWindow = currentTotalMin >= sunriseMin && currentTotalMin <= sunsetMin;

  const colonVisible = parts.seconds % 2 === 0;
  const padClass = density === 'compact' ? 'p-5 sm:p-6' : 'p-7 sm:p-8';

  return (
    <section
      id="hora"
      aria-label="Hora local"
      className={`flex-1 widget-surface glass-panel animate-widget-enter rounded-[1.75rem] flex flex-col justify-between ${padClass}`}
    >
      {/* Minimal top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="truncate">{locationLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums shrink-0">{parts.offsetLabel}</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
            {parts.fullDate}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onLocate}
            disabled={locating}
            title={isGpsActive ? 'Actualizar mi ubicación' : 'Usar mi ubicación'}
            aria-label={isGpsActive ? 'Actualizar mi ubicación' : 'Activar ubicación para la hora local'}
            className={`min-h-[34px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isGpsActive
                ? 'bg-blue-500/12 text-blue-700 dark:text-blue-300'
                : 'glass-subtle text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-white/10'
            }`}
          >
            <LocateFixed className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isGpsActive ? 'Local' : 'Ubicar'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleFormat}
            className="min-h-[34px] px-2.5 rounded-full text-[11px] font-mono font-medium glass-subtle text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-label="Cambiar formato entre 12 y 24 horas"
          >
            {format24 ? '24h' : '12h'}
          </button>
        </div>
      </div>

      {/* Large minimalist digital clock readout */}
      <div className="my-8 flex flex-col items-center justify-center text-center">
        <div
          role="timer"
          aria-live="off"
          aria-label={`Son las ${format24 ? parts.hh24 : parts.hh12} con ${parts.mm} y ${parts.ss} segundos`}
          className="flex items-baseline justify-center font-mono tabular-nums tracking-[-0.04em] leading-none text-slate-900 dark:text-slate-50 select-none"
        >
          <span className="font-semibold text-[clamp(3.75rem,7vw,5.75rem)]">
            {format24 ? parts.hh24 : parts.hh12}
          </span>
          <span
            aria-hidden="true"
            className={`font-normal text-[clamp(3.25rem,6vw,5rem)] mx-0.5 sm:mx-1 transition-opacity duration-300 ${
              colonVisible ? 'opacity-90' : 'opacity-25'
            }`}
          >
            :
          </span>
          <span className="font-semibold text-[clamp(3.75rem,7vw,5.75rem)]">
            {parts.mm}
          </span>
          <div className="ml-2 sm:ml-3 flex flex-col items-start justify-between self-stretch py-1.5 sm:py-2.5">
            {!format24 && (
              <span className="text-[11px] sm:text-xs font-sans font-medium tracking-wide text-slate-500 dark:text-slate-400 uppercase leading-none">
                {parts.dayPeriod.replace(/\./g, '')}
              </span>
            )}
            <span className="mt-auto text-xl sm:text-2xl font-medium text-blue-600/90 dark:text-blue-400/90 leading-none tracking-normal">
              {parts.ss}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          {isDaytimeWindow ? (
            <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
          ) : (
            <Moon className="w-3.5 h-3.5 text-indigo-400 shrink-0" aria-hidden="true" />
          )}
          <span>{isDaytimeWindow ? 'Día' : 'Noche'}</span>
        </div>
      </div>

      {/* Whisper-quiet solar cycle bar */}
      <div className="pt-4 border-t border-slate-900/[0.06] dark:border-white/[0.07]">
        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
          <span>Amanece {sunrise || '06:30'}</span>
          <span>Atardece {sunset || '20:30'}</span>
        </div>
        <div className="mt-2 relative h-1 rounded-full bg-slate-900/[0.07] dark:bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full transition-transform duration-500 ease-out origin-left"
            style={{
              width: '100%',
              transform: `scaleX(${isDaytimeWindow ? solarProgress : parts.hours24 >= 12 ? 1 : 0})`,
              background: isDaytimeWindow
                ? 'linear-gradient(90deg, #F59E0B, #3B82F6)'
                : 'linear-gradient(90deg, #4338CA, #6366F1)',
            }}
          />
        </div>
      </div>
    </section>
  );
}

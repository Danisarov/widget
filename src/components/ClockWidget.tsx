import { Moon, Sun } from 'lucide-react';
import { CHILE_TIMEZONES } from '../data/chile';
import { getZonedTimeParts } from '../hooks/useChileTime';
import type { ChileTimeZoneId, LayoutDensity } from '../types';

interface ClockWidgetProps {
  now: Date;
  selectedZone: ChileTimeZoneId;
  onSelectZone: (zone: ChileTimeZoneId) => void;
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
  selectedZone,
  onSelectZone,
  format24,
  onToggleFormat,
  density,
  sunrise,
  sunset,
}: ClockWidgetProps) {
  const parts = getZonedTimeParts(now, selectedZone);
  const activeZoneMeta =
    CHILE_TIMEZONES.find((z) => z.id === selectedZone) ?? CHILE_TIMEZONES[0];

  const smoothSeconds = parts.seconds + parts.milliseconds / 1000;
  const minuteAngle = (parts.minutes + smoothSeconds / 60) * 6;
  const hourAngle = ((parts.hours24 % 12) + parts.minutes / 60) * 30;
  const secondAngle = smoothSeconds * 6;

  const currentTotalMin = parts.hours24 * 60 + parts.minutes;
  const sunriseMin = timeStringToMinutes(sunrise) ?? 6 * 60 + 30;
  const sunsetMin = timeStringToMinutes(sunset) ?? 20 * 60 + 45;
  const solarSpan = Math.max(1, sunsetMin - sunriseMin);
  const solarProgress = Math.min(1, Math.max(0, (currentTotalMin - sunriseMin) / solarSpan));
  const isDaytimeWindow = currentTotalMin >= sunriseMin && currentTotalMin <= sunsetMin;

  const otherZones = CHILE_TIMEZONES.filter((z) => z.id !== selectedZone);
  const padClass = density === 'compact' ? 'p-5' : 'p-6 sm:p-7';

  return (
    <section
      id="hora"
      aria-label="Hora actual en Chile"
      className={`flex-1 widget-surface animate-widget-enter rounded-3xl bg-white dark:bg-[#131A26] border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] flex flex-col justify-between ${padClass}`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Hora en Chile</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{parts.offsetLabel}</span>
          </div>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100 truncate">
            {activeZoneMeta.label}
          </h2>
        </div>

        <button
          type="button"
          onClick={onToggleFormat}
          className="min-h-[40px] px-3 rounded-xl text-xs font-mono font-medium bg-slate-100 hover:bg-slate-200/80 text-slate-700 dark:bg-slate-800/90 dark:hover:bg-slate-700/80 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label="Cambiar formato entre 12 y 24 horas"
        >
          {format24 ? '24 h' : '12 h'}
        </button>
      </div>

      {/* Zone segmented control */}
      <div
        role="tablist"
        aria-label="Seleccionar zona horaria de Chile"
        className="mt-4 grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-100/90 dark:bg-slate-900/70"
      >
        {CHILE_TIMEZONES.map((zone) => {
          const active = zone.id === selectedZone;
          return (
            <button
              key={zone.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectZone(zone.id)}
              className={`min-h-[38px] px-2 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                active
                  ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {zone.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Main Analog + Digital display */}
      <div className="mt-6 flex items-center gap-5 sm:gap-6">
        {/* Smooth analog watch face */}
        <div className="relative shrink-0 w-24 h-24 sm:w-28 sm:h-28">
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full"
            role="img"
            aria-label={`Reloj analógico marcando ${parts.hh24}:${parts.mm}`}
          >
            <circle
              cx="60"
              cy="60"
              r="55"
              className="fill-slate-50 dark:fill-[#0F1520] stroke-slate-200 dark:stroke-slate-700/80"
              strokeWidth="2"
            />
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = i * 30;
              const isQuarter = i % 3 === 0;
              return (
                <line
                  key={i}
                  x1="60"
                  y1={isQuarter ? 12 : 14}
                  x2="60"
                  y2={isQuarter ? 20 : 18}
                  transform={`rotate(${angle} 60 60)`}
                  className={
                    isQuarter
                      ? 'stroke-slate-700 dark:stroke-slate-200'
                      : 'stroke-slate-300 dark:stroke-slate-600'
                  }
                  strokeWidth={isQuarter ? 2.4 : 1.5}
                  strokeLinecap="round"
                />
              );
            })}
            {/* Hour hand */}
            <line
              x1="60"
              y1="60"
              x2="60"
              y2="34"
              transform={`rotate(${hourAngle} 60 60)`}
              className="stroke-slate-900 dark:stroke-slate-100"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Minute hand */}
            <line
              x1="60"
              y1="60"
              x2="60"
              y2="22"
              transform={`rotate(${minuteAngle} 60 60)`}
              className="stroke-slate-700 dark:stroke-slate-300"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* Smooth sweeping second hand */}
            <g transform={`rotate(${secondAngle} 60 60)`}>
              <line
                x1="60"
                y1="69"
                x2="60"
                y2="17"
                className="stroke-blue-600 dark:stroke-blue-400"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </g>
            <circle cx="60" cy="60" r="3.8" className="fill-blue-600 dark:fill-blue-400" />
            <circle cx="60" cy="60" r="1.5" className="fill-white dark:fill-[#0F1520]" />
          </svg>
        </div>

        {/* Digital tabular clock */}
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="font-mono font-semibold tracking-tight tabular-nums text-4xl sm:text-[2.75rem] leading-none text-slate-900 dark:text-slate-50">
              {format24 ? parts.hh24 : parts.hh12}:{parts.mm}
            </span>
            <span className="font-mono text-lg sm:text-xl font-medium tabular-nums text-blue-600 dark:text-blue-400">
              {parts.ss}
            </span>
            {!format24 && (
              <span className="ml-1 text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {parts.dayPeriod}
              </span>
            )}
          </div>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {parts.fullDate}
          </p>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            {isDaytimeWindow ? (
              <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-indigo-400 shrink-0" aria-hidden="true" />
            )}
            <span>
              {isDaytimeWindow ? 'Luz de día' : 'Horario nocturno'} · {activeZoneMeta.region}
            </span>
          </div>
        </div>
      </div>

      {/* Solar cycle progress */}
      <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          <span>Amanecer {sunrise || '06:30'}</span>
          <span>Atardecer {sunset || '20:45'}</span>
        </div>
        <div className="mt-2 relative h-2 rounded-full bg-slate-100 dark:bg-slate-800/90 overflow-hidden">
          <div
            className="h-full rounded-full transition-transform duration-500 ease-out origin-left"
            style={{
              width: '100%',
              transform: `scaleX(${isDaytimeWindow ? solarProgress : parts.hours24 >= 12 ? 1 : 0})`,
              background: isDaytimeWindow
                ? 'linear-gradient(90deg, #F59E0B, #3B82F6)'
                : 'linear-gradient(90deg, #312E81, #4F46E5)',
            }}
          />
        </div>
      </div>

      {/* Secondary Chilean timezones */}
      <div className="mt-4 grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
        {otherZones.map((zone) => {
          const zParts = getZonedTimeParts(now, zone.id);
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZone(zone.id)}
              className="text-left group cursor-pointer rounded-xl px-2.5 py-2 -mx-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors truncate">
                {zone.shortLabel}
              </div>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {format24 ? `${zParts.hh24}:${zParts.mm}` : `${zParts.hh12}:${zParts.mm}`}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                  {zParts.offsetLabel}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

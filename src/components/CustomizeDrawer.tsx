import { Columns2, Columns3, Grid2x2, Move, Rows3, X } from 'lucide-react';
import type {
  DashboardPreferences,
  LayoutDensity,
  LayoutMode,
  MonitorPreset,
  ThemeMode,
  WidgetId,
} from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface CustomizeDrawerProps {
  open: boolean;
  onClose: () => void;
  preferences: DashboardPreferences;
  themeMode: ThemeMode;
  onThemeModeChange: (mode: ThemeMode) => void;
  onToggleWidget: (id: WidgetId) => void;
  onDensityChange: (density: LayoutDensity) => void;
  onScheduleChange: (startHour: number, endHour: number) => void;
  onLayoutModeChange: (mode: LayoutMode) => void;
  onApplyPreset: (preset: MonitorPreset) => void;
  onEnterEditMode: () => void;
}

const WIDGET_LABELS: { id: WidgetId; name: string; desc: string }[] = [
  { id: 'clock', name: 'Hora local', desc: 'Reloj digital grande y ciclo solar' },
  { id: 'weather', name: 'Clima', desc: 'Pronóstico por hora y 7 días' },
  { id: 'tasks', name: 'Tareas', desc: 'Lista rápida con filtros y prioridades' },
];

export function CustomizeDrawer({
  open,
  onClose,
  preferences,
  themeMode,
  onThemeModeChange,
  onToggleWidget,
  onDensityChange,
  onScheduleChange,
  onLayoutModeChange,
  onApplyPreset,
  onEnterEditMode,
}: CustomizeDrawerProps) {
  if (!open) return null;

  const visibleCount = Object.values(preferences.visibleWidgets).filter(Boolean).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Personalizar widgets"
    >
      <div
        className="absolute inset-0 bg-slate-900/25 dark:bg-black/50 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative animate-sheet-in w-full max-w-sm h-full glass-panel border-l border-white/50 dark:border-white/10 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-900/[0.06] dark:border-white/[0.08]">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Ajustes
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel"
            className="min-h-[38px] min-w-[38px] rounded-full inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-900/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8 thin-scrollbar">
          {/* Install to desktop */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Escritorio
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Instálala como aplicación independiente y déjala fija en tu monitor.
            </p>
            <div className="mt-3">
              <PWAInstallButton variant="panel" />
            </div>
          </div>

          {/* Layout & monitor position */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Ubicación en tu monitor
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onLayoutModeChange('grid')}
                className={`min-h-[38px] rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  preferences.layoutMode === 'grid'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'glass-subtle text-slate-700 dark:text-slate-300'
                }`}
              >
                <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Rejilla</span>
              </button>
              <button
                type="button"
                onClick={() => onLayoutModeChange('canvas')}
                className={`min-h-[38px] rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  preferences.layoutMode === 'canvas'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'glass-subtle text-slate-700 dark:text-slate-300'
                }`}
              >
                <Move className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Libre</span>
              </button>
            </div>

            <div className="mt-2 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => onApplyPreset('laptop')}
                className="min-h-[38px] px-2 rounded-xl text-[11px] font-medium glass-subtle hover:bg-white/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 inline-flex flex-col items-center justify-center gap-0.5 cursor-pointer py-1.5"
              >
                <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Laptop</span>
              </button>
              <button
                type="button"
                onClick={() => onApplyPreset('widescreen')}
                className="min-h-[38px] px-2 rounded-xl text-[11px] font-medium glass-subtle hover:bg-white/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 inline-flex flex-col items-center justify-center gap-0.5 cursor-pointer py-1.5"
              >
                <Columns3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ancho</span>
              </button>
              <button
                type="button"
                onClick={() => onApplyPreset('vertical')}
                className="min-h-[38px] px-2 rounded-xl text-[11px] font-medium glass-subtle hover:bg-white/70 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 inline-flex flex-col items-center justify-center gap-0.5 cursor-pointer py-1.5"
              >
                <Rows3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Vertical</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onEnterEditMode();
              }}
              className="mt-2.5 w-full min-h-[38px] rounded-xl text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
            >
              Mover widgets en pantalla
            </button>
          </div>

          {/* Visible widgets */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Widgets visibles
            </h3>
            <div className="mt-3 divide-y divide-slate-900/[0.06] dark:divide-white/[0.07]">
              {WIDGET_LABELS.map((item) => {
                const enabled = preferences.visibleWidgets[item.id];
                const disabled = enabled && visibleCount <= 1;
                return (
                  <label
                    key={item.id}
                    className={`flex items-center justify-between gap-4 py-3 ${
                      disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.desc}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      disabled={disabled}
                      onClick={() => onToggleWidget(item.id)}
                      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                        enabled
                          ? 'bg-slate-900 dark:bg-white'
                          : 'bg-slate-900/15 dark:bg-white/15'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full shadow-sm transition-transform duration-200 ${
                          enabled
                            ? 'translate-x-5 bg-white dark:bg-slate-900'
                            : 'translate-x-0 bg-white'
                        }`}
                      />
                    </button>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Theme mode */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Apariencia
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              El modo automático sigue el horario de tu ubicación actual.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'auto-local', label: 'Automático' },
                  { id: 'system', label: 'Sistema' },
                  { id: 'light', label: 'Claro' },
                  { id: 'dark', label: 'Oscuro' },
                ] as { id: ThemeMode; label: string }[]
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onThemeModeChange(option.id)}
                  className={`min-h-[38px] rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    themeMode === option.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'glass-subtle text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {themeMode === 'auto-local' && (
              <div className="mt-4 grid grid-cols-2 gap-3 pt-4 border-t border-slate-900/[0.06] dark:border-white/[0.07]">
                <label className="text-xs text-slate-600 dark:text-slate-400">
                  <span>Oscuro desde</span>
                  <select
                    value={preferences.darkStartHour}
                    onChange={(e) =>
                      onScheduleChange(Number(e.target.value), preferences.darkEndHour)
                    }
                    className="mt-1 w-full min-h-[36px] px-3 rounded-xl glass-subtle font-mono text-xs text-slate-900 dark:text-slate-100 outline-none"
                  >
                    {[18, 19, 20, 21, 22].map((h) => (
                      <option key={h} value={h} className="bg-white dark:bg-slate-900">
                        {String(h).padStart(2, '0')}:00
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs text-slate-600 dark:text-slate-400">
                  <span>Claro desde</span>
                  <select
                    value={preferences.darkEndHour}
                    onChange={(e) =>
                      onScheduleChange(preferences.darkStartHour, Number(e.target.value))
                    }
                    className="mt-1 w-full min-h-[36px] px-3 rounded-xl glass-subtle font-mono text-xs text-slate-900 dark:text-slate-100 outline-none"
                  >
                    {[5, 6, 7, 8, 9].map((h) => (
                      <option key={h} value={h} className="bg-white dark:bg-slate-900">
                        {String(h).padStart(2, '0')}:00
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>

          {/* Density */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Espaciado
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'comfortable', label: 'Amplio' },
                  { id: 'compact', label: 'Compacto' },
                ] as { id: LayoutDensity; label: string }[]
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onDensityChange(d.id)}
                  className={`min-h-[38px] rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    preferences.density === d.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'glass-subtle text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

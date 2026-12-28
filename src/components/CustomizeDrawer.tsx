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
  { id: 'clock', name: 'Hora en Chile', desc: 'Reloj analógico, digital y zonas' },
  { id: 'weather', name: 'Clima en vivo', desc: 'Pronóstico por hora y 7 días' },
  { id: 'tasks', name: 'Tareas pendientes', desc: 'Lista interactiva con filtros' },
  { id: 'focus', name: 'Enfoque', desc: 'Temporizador de concentración' },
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
        className="absolute inset-0 bg-slate-900/35 dark:bg-black/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative animate-sheet-in w-full max-w-sm h-full bg-white dark:bg-[#131A26] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Personalizar escritorio
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel"
            className="min-h-[40px] min-w-[40px] rounded-xl inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8 thin-scrollbar">
          {/* Install to desktop */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Pantalla de escritorio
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
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Elige entre rejilla adaptable o posición libre para arrastrar cada widget.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onLayoutModeChange('grid')}
                className={`min-h-[40px] rounded-xl text-xs font-medium border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  preferences.layoutMode === 'grid'
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Rejilla</span>
              </button>
              <button
                type="button"
                onClick={() => onLayoutModeChange('canvas')}
                className={`min-h-[40px] rounded-xl text-xs font-medium border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  preferences.layoutMode === 'canvas'
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Move className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Posición libre</span>
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => onApplyPreset('laptop')}
                className="min-h-[36px] px-2 rounded-xl text-[11px] font-medium bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 inline-flex flex-col items-center justify-center gap-0.5 cursor-pointer py-1.5"
              >
                <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Laptop</span>
              </button>
              <button
                type="button"
                onClick={() => onApplyPreset('widescreen')}
                className="min-h-[36px] px-2 rounded-xl text-[11px] font-medium bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 inline-flex flex-col items-center justify-center gap-0.5 cursor-pointer py-1.5"
              >
                <Columns3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ancho</span>
              </button>
              <button
                type="button"
                onClick={() => onApplyPreset('vertical')}
                className="min-h-[36px] px-2 rounded-xl text-[11px] font-medium bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 inline-flex flex-col items-center justify-center gap-0.5 cursor-pointer py-1.5"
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
              className="mt-2.5 w-full min-h-[40px] rounded-xl text-xs font-medium bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 transition-colors cursor-pointer"
            >
              Mover y ajustar widgets en pantalla
            </button>
          </div>

          {/* Visible widgets */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Widgets visibles
            </h3>
            <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800/80">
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
                          ? 'bg-blue-600 dark:bg-blue-500'
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                          enabled ? 'translate-x-5' : 'translate-x-0'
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
              El modo automático sigue el horario de Chile continental.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'auto-chile', label: 'Auto Chile' },
                  { id: 'system', label: 'Sistema' },
                  { id: 'light', label: 'Claro' },
                  { id: 'dark', label: 'Oscuro' },
                ] as { id: ThemeMode; label: string }[]
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onThemeModeChange(option.id)}
                  className={`min-h-[40px] rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    themeMode === option.id
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {themeMode === 'auto-chile' && (
              <div className="mt-4 grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                <label className="text-xs text-slate-600 dark:text-slate-400">
                  <span>Oscuro desde</span>
                  <select
                    value={preferences.darkStartHour}
                    onChange={(e) =>
                      onScheduleChange(Number(e.target.value), preferences.darkEndHour)
                    }
                    className="mt-1 w-full min-h-[38px] px-3 rounded-xl bg-slate-100 dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-slate-100 outline-none"
                  >
                    {[18, 19, 20, 21, 22].map((h) => (
                      <option key={h} value={h}>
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
                    className="mt-1 w-full min-h-[38px] px-3 rounded-xl bg-slate-100 dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-slate-100 outline-none"
                  >
                    {[5, 6, 7, 8, 9].map((h) => (
                      <option key={h} value={h}>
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
                  className={`min-h-[40px] rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    preferences.density === d.id
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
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

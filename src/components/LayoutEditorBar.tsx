import {
  Check,
  Columns2,
  Columns3,
  Eye,
  EyeOff,
  Grid2x2,
  Move,
  RotateCcw,
  Rows3,
} from 'lucide-react';
import type { LayoutMode, MonitorPreset, WidgetId } from '../types';
import { WIDGET_NAMES } from './WidgetFrame';

interface LayoutEditorBarProps {
  visibleWidgets: Record<WidgetId, boolean>;
  layoutMode: LayoutMode;
  snapToGrid: boolean;
  onLayoutModeChange: (mode: LayoutMode) => void;
  onApplyPreset: (preset: MonitorPreset) => void;
  onToggleWidget: (id: WidgetId) => void;
  onToggleSnap: () => void;
  onResetLayout: () => void;
  onDone: () => void;
}

const ALL_WIDGETS: WidgetId[] = ['clock', 'weather', 'tasks', 'focus'];

export function LayoutEditorBar({
  visibleWidgets,
  layoutMode,
  snapToGrid,
  onLayoutModeChange,
  onApplyPreset,
  onToggleWidget,
  onToggleSnap,
  onResetLayout,
  onDone,
}: LayoutEditorBarProps) {
  const visibleCount = Object.values(visibleWidgets).filter(Boolean).length;

  return (
    <div className="animate-fade-slide mb-6 rounded-3xl bg-white dark:bg-[#131A26] border border-blue-200/80 dark:border-blue-500/35 p-4 sm:p-5 shadow-sm space-y-4">
      {/* Row 1: Mode + Monitor presets + Done */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Modo de ubicación de widgets"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => onLayoutModeChange('grid')}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                layoutMode === 'grid'
                  ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Grid2x2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Rejilla</span>
            </button>
            <button
              type="button"
              onClick={() => onLayoutModeChange('canvas')}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                layoutMode === 'canvas'
                  ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Move className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Posición libre</span>
            </button>
          </div>

          {layoutMode === 'grid' ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onApplyPreset('laptop')}
                className="min-h-[34px] px-2.5 rounded-xl text-xs font-medium bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Laptop</span>
              </button>
              <button
                type="button"
                onClick={() => onApplyPreset('widescreen')}
                className="min-h-[34px] px-2.5 rounded-xl text-xs font-medium bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Columns3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Monitor ancho</span>
              </button>
              <button
                type="button"
                onClick={() => onApplyPreset('vertical')}
                className="min-h-[34px] px-2.5 rounded-xl text-xs font-medium bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Rows3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Vertical</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onToggleSnap}
              className={`min-h-[34px] px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                snapToGrid
                  ? 'border-blue-500/50 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              {snapToGrid ? 'Alineación activa' : 'Alineación libre'}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetLayout}
            className="min-h-[36px] px-3 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Restablecer</span>
          </button>
          <button
            type="button"
            onClick={onDone}
            className="min-h-[36px] px-4 rounded-xl text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Listo</span>
          </button>
        </div>
      </div>

      {/* Row 2: Visibility toggles for every widget */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
          Visibles:
        </span>
        {ALL_WIDGETS.map((id) => {
          const isOn = visibleWidgets[id];
          const locked = isOn && visibleCount <= 1;
          return (
            <button
              key={id}
              type="button"
              disabled={locked}
              onClick={() => onToggleWidget(id)}
              className={`min-h-[32px] px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap ${
                isOn
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'bg-slate-100 text-slate-500 dark:bg-slate-800/80 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {isOn ? (
                <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{WIDGET_NAMES[id]}</span>
            </button>
          );
        })}
        <span className="ml-auto hidden sm:inline text-[11px] text-slate-400 dark:text-slate-500">
          {layoutMode === 'canvas'
            ? 'Arrastra cada widget o usa las esquinas en pantallas de escritorio.'
            : 'Arrastra o usa las flechas para ordenar cada widget.'}
        </span>
      </div>
    </div>
  );
}

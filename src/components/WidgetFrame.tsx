import { useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  EyeOff,
  GripHorizontal,
  Move,
} from 'lucide-react';
import type { FreeWidgetPosition, LayoutMode, WidgetId, WidgetSpan } from '../types';

export const WIDGET_NAMES: Record<WidgetId, string> = {
  clock: 'Hora en Chile',
  weather: 'Clima en vivo',
  tasks: 'Tareas pendientes',
  focus: 'Enfoque',
};

const SPAN_CLASS: Record<WidgetSpan, string> = {
  4: 'lg:col-span-4',
  5: 'lg:col-span-5',
  6: 'lg:col-span-6',
  7: 'lg:col-span-7',
  8: 'lg:col-span-8',
  12: 'lg:col-span-12',
};

const SPAN_OPTIONS: { value: WidgetSpan; label: string }[] = [
  { value: 4, label: '1/3' },
  { value: 6, label: '1/2' },
  { value: 8, label: '2/3' },
  { value: 12, label: 'Full' },
];

const CANVAS_WIDTH_OPTIONS: { value: number; label: string }[] = [
  { value: 380, label: 'S' },
  { value: 480, label: 'M' },
  { value: 640, label: 'L' },
  { value: 820, label: 'XL' },
];

interface WidgetFrameProps {
  id: WidgetId;
  layoutMode: LayoutMode;
  editing: boolean;
  isDesktop: boolean;
  span: WidgetSpan;
  position: FreeWidgetPosition;
  index: number;
  totalVisible: number;
  canHide: boolean;
  snapToGrid: boolean;
  canvasWidth: number;
  onSpanChange: (id: WidgetId, span: WidgetSpan) => void;
  onMoveGrid: (id: WidgetId, dir: -1 | 1) => void;
  onHide: (id: WidgetId) => void;
  onCanvasChange: (id: WidgetId, patch: Partial<FreeWidgetPosition>) => void;
  onBringToFront: (id: WidgetId) => void;
  onGridDragStart: (id: WidgetId) => void;
  onGridDragEnter: (id: WidgetId) => void;
  onGridDragEnd: () => void;
  isDraggingGrid: boolean;
  children: React.ReactNode;
}

export function WidgetFrame({
  id,
  layoutMode,
  editing,
  isDesktop,
  span,
  position,
  index,
  totalVisible,
  canHide,
  snapToGrid,
  canvasWidth,
  onSpanChange,
  onMoveGrid,
  onHide,
  onCanvasChange,
  onBringToFront,
  onGridDragStart,
  onGridDragEnter,
  onGridDragEnd,
  isDraggingGrid,
  children,
}: WidgetFrameProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    pointerId: number;
  } | null>(null);
  const [draggingFree, setDraggingFree] = useState(false);

  const isFreeActive = layoutMode === 'canvas' && isDesktop;

  const snapValue = (v: number) => (snapToGrid ? Math.round(v / 16) * 16 : Math.round(v));

  const clampX = (x: number, w: number) => {
    const maxX = Math.max(0, canvasWidth - Math.min(w, canvasWidth));
    return Math.min(maxX, Math.max(0, x));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isFreeActive) return;
    e.preventDefault();
    onBringToFront(id);
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: position.x,
      originY: position.y,
      pointerId: e.pointerId,
    };
    setDraggingFree(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = dragStateRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    const nextX = clampX(snapValue(st.originX + dx), position.width);
    const nextY = Math.max(0, snapValue(st.originY + dy));
    onCanvasChange(id, { x: nextX, y: nextY });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const st = dragStateRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    dragStateRef.current = null;
    setDraggingFree(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const snapToCorner = (corner: 'tl' | 'tr' | 'bl' | 'br' | 'center') => {
    const w = Math.min(position.width, canvasWidth);
    const maxX = Math.max(0, canvasWidth - w);
    const rectH = frameRef.current?.offsetHeight ?? 360;
    const targetY = Math.max(0, Math.round((Math.max(680, window.innerHeight - 240) - rectH - 16)));
    if (corner === 'tl') onCanvasChange(id, { x: 0, y: 0 });
    if (corner === 'tr') onCanvasChange(id, { x: maxX, y: 0 });
    if (corner === 'bl') onCanvasChange(id, { x: 0, y: snapValue(targetY) });
    if (corner === 'br') onCanvasChange(id, { x: maxX, y: snapValue(targetY) });
    if (corner === 'center') onCanvasChange(id, { x: snapValue(maxX / 2), y: position.y });
  };

  const activeSpanClass = SPAN_CLASS[span] ?? 'lg:col-span-6';
  const clampedWidth = Math.min(position.width, Math.max(300, canvasWidth));

  return (
    <div
      ref={frameRef}
      draggable={editing && !isFreeActive}
      onDragStart={editing && !isFreeActive ? () => onGridDragStart(id) : undefined}
      onDragEnter={editing && !isFreeActive ? () => onGridDragEnter(id) : undefined}
      onDragOver={editing && !isFreeActive ? (e) => e.preventDefault() : undefined}
      onDragEnd={editing && !isFreeActive ? onGridDragEnd : undefined}
      onPointerDown={isFreeActive && editing ? () => onBringToFront(id) : undefined}
      style={
        isFreeActive
          ? {
              position: 'absolute',
              left: 0,
              top: 0,
              width: `${clampedWidth}px`,
              transform: `translate3d(${clampX(position.x, clampedWidth)}px, ${Math.max(0, position.y)}px, 0)`,
              zIndex: draggingFree ? 40 : position.z,
            }
          : undefined
      }
      className={`flex flex-col ${!isFreeActive ? activeSpanClass : ''} ${
        isDraggingGrid ? 'opacity-45 scale-[0.98]' : 'opacity-100'
      } ${
        editing
          ? 'rounded-[1.6rem] ring-2 ring-blue-500/45 dark:ring-blue-400/50 bg-blue-50/40 dark:bg-blue-950/20 p-1.5 transition-shadow'
          : ''
      } ${draggingFree ? 'shadow-2xl ring-2 ring-blue-500' : ''}`}
    >
      {editing && (
        <div className="mb-1.5 px-2.5 py-1.5 rounded-2xl bg-white/95 dark:bg-[#1A2434]/95 border border-blue-200/80 dark:border-blue-500/30 flex flex-wrap items-center justify-between gap-2 text-xs shadow-sm">
          {/* Drag handle + widget label */}
          <div className="flex items-center gap-1.5 min-w-0">
            {isFreeActive ? (
              <button
                type="button"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                aria-label={`Arrastrar ${WIDGET_NAMES[id]}`}
                className="min-h-[30px] px-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center gap-1.5 cursor-grab active:cursor-grabbing touch-none whitespace-nowrap"
              >
                <Move className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="font-medium truncate max-w-[130px]">{WIDGET_NAMES[id]}</span>
              </button>
            ) : (
              <span
                className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-semibold cursor-grab active:cursor-grabbing truncate"
                title="Arrastra para cambiar el orden"
              >
                <GripHorizontal className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <span className="truncate max-w-[130px]">{WIDGET_NAMES[id]}</span>
              </span>
            )}
          </div>

          {/* Controls: Order/Corner + Size + Hide */}
          <div className="flex flex-wrap items-center gap-1">
            {!isFreeActive ? (
              <>
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => onMoveGrid(id, -1)}
                  title="Mover antes"
                  aria-label={`Mover ${WIDGET_NAMES[id]} antes`}
                  className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index >= totalVisible - 1}
                  onClick={() => onMoveGrid(id, 1)}
                  title="Mover después"
                  aria-label={`Mover ${WIDGET_NAMES[id]} después`}
                  className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <div className="hidden lg:flex items-center gap-0.5 ml-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900">
                  {SPAN_OPTIONS.map((opt) => {
                    const active =
                      span === opt.value ||
                      (opt.value === 4 && span === 5) ||
                      (opt.value === 8 && span === 7);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onSpanChange(id, opt.value)}
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-medium cursor-pointer transition-colors ${
                          active
                            ? 'bg-white dark:bg-[#1E293B] text-blue-600 dark:text-blue-400 shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-0.5 mr-1">
                  <button
                    type="button"
                    onClick={() => snapToCorner('tl')}
                    title="Esquina superior izquierda"
                    aria-label="Ubicar arriba a la izquierda"
                    className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ArrowUpLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => snapToCorner('tr')}
                    title="Esquina superior derecha"
                    aria-label="Ubicar arriba a la derecha"
                    className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => snapToCorner('bl')}
                    title="Esquina inferior izquierda"
                    aria-label="Ubicar abajo a la izquierda"
                    className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ArrowDownLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => snapToCorner('br')}
                    title="Esquina inferior derecha"
                    aria-label="Ubicar abajo a la derecha"
                    className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900">
                  {CANVAS_WIDTH_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        onCanvasChange(id, {
                          width: opt.value,
                          x: clampX(position.x, opt.value),
                        })
                      }
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-medium cursor-pointer transition-colors ${
                        Math.abs(position.width - opt.value) < 40
                          ? 'bg-white dark:bg-[#1E293B] text-blue-600 dark:text-blue-400 shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            <button
              type="button"
              disabled={!canHide}
              onClick={() => onHide(id)}
              title={canHide ? 'Ocultar widget' : 'Debe quedar al menos un widget visible'}
              aria-label={`Ocultar ${WIDGET_NAMES[id]}`}
              className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed ml-0.5"
            >
              <EyeOff className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">{children}</div>
    </div>
  );
}

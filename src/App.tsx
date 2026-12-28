import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGrid, Monitor, Moon, SlidersHorizontal, Sun, Undo2 } from 'lucide-react';
import { ClockWidget } from './components/ClockWidget';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { FocusWidget } from './components/FocusWidget';
import { LayoutEditorBar } from './components/LayoutEditorBar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TasksWidget } from './components/TasksWidget';
import { WeatherWidget } from './components/WeatherWidget';
import { WidgetFrame } from './components/WidgetFrame';
import { INITIAL_TASKS } from './data/chile';
import { getGreetingForHour, getZonedTimeParts, useChileTime } from './hooks/useChileTime';
import { useTheme } from './hooks/useTheme';
import { useWeather } from './hooks/useWeather';
import type {
  ChileTimeZoneId,
  DashboardPreferences,
  FreeWidgetPosition,
  LayoutDensity,
  LayoutMode,
  MonitorPreset,
  TaskCategory,
  TaskItem,
  TaskPriority,
  WidgetId,
  WidgetSpan,
} from './types';

const TASKS_STORAGE_KEY = 'cordillera_tasks_v1';
const PREFS_STORAGE_KEY = 'cordillera_prefs_v1';

const DEFAULT_ORDER: WidgetId[] = ['clock', 'weather', 'tasks', 'focus'];

const DEFAULT_SPANS: Record<WidgetId, WidgetSpan> = {
  clock: 5,
  weather: 7,
  tasks: 8,
  focus: 4,
};

const DEFAULT_CANVAS_POSITIONS: Record<WidgetId, FreeWidgetPosition> = {
  clock: { x: 0, y: 0, width: 464, z: 1 },
  weather: { x: 488, y: 0, width: 720, z: 2 },
  tasks: { x: 0, y: 464, width: 760, z: 3 },
  focus: { x: 784, y: 464, width: 424, z: 4 },
};

const DEFAULT_PREFS: DashboardPreferences = {
  visibleWidgets: {
    clock: true,
    weather: true,
    tasks: true,
    focus: true,
  },
  widgetOrder: DEFAULT_ORDER,
  widgetSpans: DEFAULT_SPANS,
  layoutMode: 'grid',
  canvasPositions: DEFAULT_CANVAS_POSITIONS,
  snapToGrid: true,
  density: 'comfortable',
  darkStartHour: 20,
  darkEndHour: 7,
  clockFormat24: true,
  selectedZone: 'America/Santiago',
  selectedCityId: 'santiago',
};

function loadInitialTasks(): TaskItem[] {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) return INITIAL_TASKS;
    const parsed = JSON.parse(raw) as TaskItem[];
    return Array.isArray(parsed) ? parsed : INITIAL_TASKS;
  } catch {
    return INITIAL_TASKS;
  }
}

function loadInitialPrefs(): DashboardPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<DashboardPreferences>;

    const orderSet = new Set<WidgetId>(
      Array.isArray(parsed.widgetOrder) ? parsed.widgetOrder : DEFAULT_ORDER
    );
    for (const id of DEFAULT_ORDER) orderSet.add(id);

    return {
      ...DEFAULT_PREFS,
      ...parsed,
      visibleWidgets: {
        ...DEFAULT_PREFS.visibleWidgets,
        ...(parsed.visibleWidgets ?? {}),
      },
      widgetOrder: Array.from(orderSet).filter((id): id is WidgetId =>
        DEFAULT_ORDER.includes(id)
      ),
      widgetSpans: {
        ...DEFAULT_SPANS,
        ...(parsed.widgetSpans ?? {}),
      },
      canvasPositions: {
        clock: { ...DEFAULT_CANVAS_POSITIONS.clock, ...(parsed.canvasPositions?.clock ?? {}) },
        weather: {
          ...DEFAULT_CANVAS_POSITIONS.weather,
          ...(parsed.canvasPositions?.weather ?? {}),
        },
        tasks: { ...DEFAULT_CANVAS_POSITIONS.tasks, ...(parsed.canvasPositions?.tasks ?? {}) },
        focus: { ...DEFAULT_CANVAS_POSITIONS.focus, ...(parsed.canvasPositions?.focus ?? {}) },
      },
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

export default function App() {
  const [preferences, setPreferences] = useState<DashboardPreferences>(loadInitialPrefs);
  const [tasks, setTasks] = useState<TaskItem[]>(loadInitialTasks);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingLayout, setEditingLayout] = useState(false);
  const [draggingWidgetId, setDraggingWidgetId] = useState<WidgetId | null>(null);
  const dragOverWidgetRef = useRef<WidgetId | null>(null);
  const [undoInfo, setUndoInfo] = useState<{ task: TaskItem; index: number } | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const taskInputRef = useRef<HTMLInputElement | null>(null);

  // Measure actual monitor canvas width & desktop breakpoint for free-positioning
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const [canvasWidth, setCanvasWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? Math.min(1440, window.innerWidth - 64) : 1200
  );
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const syncDesktop = () => setIsDesktop(mq.matches);
    syncDesktop();
    mq.addEventListener?.('change', syncDesktop);

    const el = canvasContainerRef.current;
    let observer: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry) {
          setCanvasWidth(Math.floor(entry.contentRect.width));
        }
      });
      observer.observe(el);
    }

    return () => {
      mq.removeEventListener?.('change', syncDesktop);
      observer?.disconnect();
    };
  }, []);

  const now = useChileTime();
  const { mode: themeMode, setMode: setThemeMode, isDark } = useTheme(
    preferences.darkStartHour,
    preferences.darkEndHour
  );

  const weather = useWeather(preferences.selectedCityId);

  const santiagoParts = useMemo(
    () => getZonedTimeParts(now, preferences.selectedZone),
    [now, preferences.selectedZone]
  );

  const greeting = getGreetingForHour(santiagoParts.hours24);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // ignore storage errors
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // ignore storage errors
    }
  }, [preferences]);

  // Keyboard shortcut: "n" focuses new task input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'n' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (preferences.visibleWidgets.tasks && taskInputRef.current) {
        e.preventDefault();
        taskInputRef.current.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [preferences.visibleWidgets.tasks]);

  const handleAddTask = useCallback(
    (title: string, priority: TaskPriority, category: TaskCategory, dueLabel?: string) => {
      const next: TaskItem = {
        id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title,
        completed: false,
        priority,
        category,
        dueLabel,
        createdAt: Date.now(),
      };
      setTasks((prev) => [next, ...prev]);
    },
    []
  );

  const handleToggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
  }, []);

  const handleDeleteTask = useCallback((id: string) => {
    setTasks((prev) => {
      const index = prev.findIndex((t) => t.id === id);
      if (index === -1) return prev;
      const removed = prev[index];
      setUndoInfo({ task: removed, index });
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = window.setTimeout(() => {
        setUndoInfo(null);
      }, 5000);
      return prev.filter((t) => t.id !== id);
    });
  }, []);

  const handleUndoDelete = useCallback(() => {
    if (!undoInfo) return;
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setTasks((prev) => {
      const next = [...prev];
      next.splice(Math.min(undoInfo.index, next.length), 0, undoInfo.task);
      return next;
    });
    setUndoInfo(null);
  }, [undoInfo]);

  const handleUpdateTask = useCallback(
    (
      id: string,
      patch: Partial<Pick<TaskItem, 'title' | 'priority' | 'category' | 'dueLabel'>>
    ) => {
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    },
    []
  );

  const handleReorderTask = useCallback((fromIndex: number, toIndex: number) => {
    setTasks((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  const handleClearCompleted = useCallback(() => {
    setTasks((prev) => prev.filter((t) => !t.completed));
  }, []);

  const handleSelectZone = useCallback((selectedZone: ChileTimeZoneId) => {
    setPreferences((prev) => ({ ...prev, selectedZone }));
  }, []);

  const handleToggleFormat = useCallback(() => {
    setPreferences((prev) => ({ ...prev, clockFormat24: !prev.clockFormat24 }));
  }, []);

  const handleSelectCity = useCallback((selectedCityId: string) => {
    setPreferences((prev) => ({ ...prev, selectedCityId }));
  }, []);

  const handleToggleWidget = useCallback((id: WidgetId) => {
    setPreferences((prev) => {
      const currentlyOn = prev.visibleWidgets[id];
      const activeCount = Object.values(prev.visibleWidgets).filter(Boolean).length;
      if (currentlyOn && activeCount <= 1) return prev;
      return {
        ...prev,
        visibleWidgets: {
          ...prev.visibleWidgets,
          [id]: !currentlyOn,
        },
      };
    });
  }, []);

  const handleDensityChange = useCallback((density: LayoutDensity) => {
    setPreferences((prev) => ({ ...prev, density }));
  }, []);

  const handleScheduleChange = useCallback((darkStartHour: number, darkEndHour: number) => {
    setPreferences((prev) => ({ ...prev, darkStartHour, darkEndHour }));
  }, []);

  const handleLayoutModeChange = useCallback((layoutMode: LayoutMode) => {
    setPreferences((prev) => ({ ...prev, layoutMode }));
  }, []);

  const handleSpanChange = useCallback((id: WidgetId, span: WidgetSpan) => {
    setPreferences((prev) => ({
      ...prev,
      widgetSpans: {
        ...prev.widgetSpans,
        [id]: span,
      },
    }));
  }, []);

  const handleMoveGrid = useCallback((id: WidgetId, dir: -1 | 1) => {
    setPreferences((prev) => {
      const visibleOrdered = prev.widgetOrder.filter((w) => prev.visibleWidgets[w]);
      const pos = visibleOrdered.indexOf(id);
      const targetPos = pos + dir;
      if (pos === -1 || targetPos < 0 || targetPos >= visibleOrdered.length) return prev;

      const swapId = visibleOrdered[targetPos];
      const full = [...prev.widgetOrder];
      const a = full.indexOf(id);
      const b = full.indexOf(swapId);
      [full[a], full[b]] = [full[b], full[a]];
      return { ...prev, widgetOrder: full };
    });
  }, []);

  const handleGridDragEnd = useCallback(() => {
    const fromId = draggingWidgetId;
    const toId = dragOverWidgetRef.current;
    setDraggingWidgetId(null);
    dragOverWidgetRef.current = null;
    if (!fromId || !toId || fromId === toId) return;

    setPreferences((prev) => {
      const next = [...prev.widgetOrder];
      const fromIdx = next.indexOf(fromId);
      const toIdx = next.indexOf(toId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return { ...prev, widgetOrder: next };
    });
  }, [draggingWidgetId]);

  const handleCanvasChange = useCallback((id: WidgetId, patch: Partial<FreeWidgetPosition>) => {
    setPreferences((prev) => ({
      ...prev,
      canvasPositions: {
        ...prev.canvasPositions,
        [id]: {
          ...prev.canvasPositions[id],
          ...patch,
        },
      },
    }));
  }, []);

  const handleBringToFront = useCallback((id: WidgetId) => {
    setPreferences((prev) => {
      const maxZ = Math.max(...Object.values(prev.canvasPositions).map((p) => p.z));
      if (prev.canvasPositions[id].z === maxZ) return prev;
      return {
        ...prev,
        canvasPositions: {
          ...prev.canvasPositions,
          [id]: {
            ...prev.canvasPositions[id],
            z: maxZ + 1,
          },
        },
      };
    });
  }, []);

  const handleApplyPreset = useCallback((preset: MonitorPreset) => {
    setPreferences((prev) => {
      if (preset === 'widescreen') {
        return {
          ...prev,
          layoutMode: 'grid',
          widgetOrder: ['clock', 'weather', 'focus', 'tasks'],
          widgetSpans: { clock: 4, weather: 4, focus: 4, tasks: 12 },
        };
      }
      if (preset === 'vertical') {
        return {
          ...prev,
          layoutMode: 'grid',
          widgetOrder: ['clock', 'weather', 'tasks', 'focus'],
          widgetSpans: { clock: 12, weather: 12, tasks: 12, focus: 12 },
        };
      }
      return {
        ...prev,
        layoutMode: 'grid',
        widgetOrder: DEFAULT_ORDER,
        widgetSpans: DEFAULT_SPANS,
      };
    });
  }, []);

  const handleResetLayout = useCallback(() => {
    setPreferences((prev) => ({
      ...prev,
      visibleWidgets: { clock: true, weather: true, tasks: true, focus: true },
      widgetOrder: DEFAULT_ORDER,
      widgetSpans: DEFAULT_SPANS,
      canvasPositions: DEFAULT_CANVAS_POSITIONS,
      layoutMode: 'grid',
      snapToGrid: true,
    }));
  }, []);

  const topTask = useMemo(() => {
    const priorityRank: Record<TaskPriority, number> = { alta: 0, media: 1, baja: 2 };
    const pending = tasks.filter((t) => !t.completed);
    if (!pending.length) return null;
    return [...pending].sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority])[0];
  }, [tasks]);

  const { visibleWidgets } = preferences;
  const visibleOrderedIds = useMemo(
    () => preferences.widgetOrder.filter((id) => visibleWidgets[id]),
    [preferences.widgetOrder, visibleWidgets]
  );

  const gapClass = preferences.density === 'compact' ? 'gap-4' : 'gap-5 sm:gap-6';
  const todaySun = weather.data?.daily?.[0];
  const isFreeCanvasActive = preferences.layoutMode === 'canvas' && isDesktop;

  const freeCanvasMinHeight = useMemo(() => {
    if (!isFreeCanvasActive) return undefined;
    let maxBottom = 640;
    for (const id of visibleOrderedIds) {
      const pos = preferences.canvasPositions[id];
      const estimatedH = id === 'tasks' ? 540 : id === 'weather' ? 490 : 450;
      maxBottom = Math.max(maxBottom, pos.y + estimatedH + (editingLayout ? 72 : 24));
    }
    return `${maxBottom}px`;
  }, [isFreeCanvasActive, visibleOrderedIds, preferences.canvasPositions, editingLayout]);

  const renderWidget = (id: WidgetId) => {
    if (id === 'clock') {
      return (
        <ClockWidget
          now={now}
          selectedZone={preferences.selectedZone}
          onSelectZone={handleSelectZone}
          format24={preferences.clockFormat24}
          onToggleFormat={handleToggleFormat}
          density={preferences.density}
          sunrise={todaySun?.sunrise}
          sunset={todaySun?.sunset}
        />
      );
    }
    if (id === 'weather') {
      return (
        <WeatherWidget
          selectedCityId={preferences.selectedCityId}
          onSelectCity={handleSelectCity}
          data={weather.data}
          loading={weather.loading}
          error={weather.error}
          locating={weather.locating}
          onRefresh={weather.refresh}
          onLocate={() => weather.locateDevice(() => handleSelectCity('geo'))}
          density={preferences.density}
        />
      );
    }
    if (id === 'tasks') {
      return (
        <TasksWidget
          tasks={tasks}
          onAdd={handleAddTask}
          onToggle={handleToggleTask}
          onDelete={handleDeleteTask}
          onUpdate={handleUpdateTask}
          onReorder={handleReorderTask}
          onClearCompleted={handleClearCompleted}
          inputRef={taskInputRef}
          density={preferences.density}
        />
      );
    }
    return (
      <FocusWidget
        topTask={topTask}
        onCompleteTopTask={handleToggleTask}
        density={preferences.density}
      />
    );
  };

  return (
    <div id="inicio" className="min-h-screen flex flex-col">
      {/* Three-zone single-row header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/75 dark:border-slate-800/75 bg-[#F4F5F7]/85 dark:bg-[#0B0F17]/85 backdrop-blur-md transition-colors duration-400">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Wordmark */}
          <a
            href="#inicio"
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
          >
            Cordillera
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Secciones principales"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-400"
          >
            {visibleWidgets.clock && (
              <a
                href="#hora"
                className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                Hora
              </a>
            )}
            {visibleWidgets.weather && (
              <a
                href="#clima"
                className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                Clima
              </a>
            )}
            {visibleWidgets.tasks && (
              <a
                href="#tareas"
                className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                Tareas
              </a>
            )}
            {visibleWidgets.focus && (
              <a
                href="#enfoque"
                className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                Enfoque
              </a>
            )}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="min-h-[40px] px-4 rounded-xl text-xs font-medium bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Personalizar</span>
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
        {/* Contextual greeting + Desktop install, layout editor & automatic dark mode controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 sm:mb-7">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
              {greeting}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {santiagoParts.fullDate}
              <span aria-hidden="true"> · </span>
              {themeMode === 'auto-chile'
                ? `Tema ${isDark ? 'oscuro' : 'claro'} automático (${formatHour(
                    preferences.darkStartHour
                  )}–${formatHour(preferences.darkEndHour)})`
                : themeMode === 'system'
                ? `Tema del sistema (${isDark ? 'oscuro' : 'claro'})`
                : isDark
                ? 'Modo oscuro activo'
                : 'Modo claro activo'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            <PWAInstallButton variant="compact" />

            <button
              type="button"
              onClick={() => setEditingLayout((v) => !v)}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                editingLayout
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-white dark:bg-[#131A26] border border-slate-200/80 dark:border-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{editingLayout ? 'Editando pantalla' : 'Editar pantalla'}</span>
            </button>

            {/* Interactive theme segmented control */}
            <div
              role="group"
              aria-label="Modo de apariencia"
              className="inline-flex items-center gap-1 p-1 rounded-2xl bg-white dark:bg-[#131A26] border border-slate-200/80 dark:border-slate-800/80"
            >
              <button
                type="button"
                onClick={() => setThemeMode('auto-chile')}
                className={`min-h-[30px] px-2.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  themeMode === 'auto-chile'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Auto</span>
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('light')}
                className={`min-h-[30px] px-2.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  themeMode === 'light'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Claro</span>
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('dark')}
                className={`min-h-[30px] px-2.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  themeMode === 'dark'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Oscuro</span>
              </button>
            </div>
          </div>
        </div>

        {/* Layout editor toolbar when active */}
        {editingLayout && (
          <LayoutEditorBar
            visibleWidgets={visibleWidgets}
            layoutMode={preferences.layoutMode}
            snapToGrid={preferences.snapToGrid}
            onLayoutModeChange={handleLayoutModeChange}
            onApplyPreset={handleApplyPreset}
            onToggleWidget={handleToggleWidget}
            onToggleSnap={() =>
              setPreferences((prev) => ({ ...prev, snapToGrid: !prev.snapToGrid }))
            }
            onResetLayout={handleResetLayout}
            onDone={() => setEditingLayout(false)}
          />
        )}

        {/* Adaptive Monitor Widget Grid / Free-Position Canvas */}
        <div
          ref={canvasContainerRef}
          style={isFreeCanvasActive ? { minHeight: freeCanvasMinHeight } : undefined}
          className={
            isFreeCanvasActive
              ? `relative w-full transition-colors ${
                  editingLayout
                    ? 'canvas-edit-grid rounded-3xl border border-dashed border-slate-300 dark:border-slate-700/80'
                    : ''
                }`
              : `grid grid-cols-1 lg:grid-cols-12 items-stretch ${gapClass}`
          }
        >
          {visibleOrderedIds.map((id, idx) => (
            <WidgetFrame
              key={id}
              id={id}
              layoutMode={preferences.layoutMode}
              editing={editingLayout}
              isDesktop={isDesktop}
              span={preferences.widgetSpans[id]}
              position={preferences.canvasPositions[id]}
              index={idx}
              totalVisible={visibleOrderedIds.length}
              canHide={visibleOrderedIds.length > 1}
              snapToGrid={preferences.snapToGrid}
              canvasWidth={canvasWidth}
              onSpanChange={handleSpanChange}
              onMoveGrid={handleMoveGrid}
              onHide={handleToggleWidget}
              onCanvasChange={handleCanvasChange}
              onBringToFront={handleBringToFront}
              onGridDragStart={(wId) => setDraggingWidgetId(wId)}
              onGridDragEnter={(wId) => {
                dragOverWidgetRef.current = wId;
              }}
              onGridDragEnd={handleGridDragEnd}
              isDraggingGrid={draggingWidgetId === id}
            >
              {renderWidget(id)}
            </WidgetFrame>
          ))}
        </div>
      </main>

      {/* Quiet minimal footer */}
      <footer className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 text-xs text-slate-500 dark:text-slate-500 flex flex-wrap items-center justify-between gap-2">
        <span>Cordillera · Datos climáticos de Open-Meteo</span>
        <span>Pulsa N para agregar una tarea rápida</span>
      </footer>

      {/* Customization drawer */}
      <CustomizeDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        preferences={preferences}
        themeMode={themeMode}
        onThemeModeChange={setThemeMode}
        onToggleWidget={handleToggleWidget}
        onDensityChange={handleDensityChange}
        onScheduleChange={handleScheduleChange}
        onLayoutModeChange={handleLayoutModeChange}
        onApplyPreset={handleApplyPreset}
        onEnterEditMode={() => setEditingLayout(true)}
      />

      {/* Offline indicator */}
      <OfflineIndicator />

      {/* Undo delete toast */}
      {undoInfo && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-up fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-2xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg flex items-center gap-3 text-xs font-medium"
        >
          <span className="truncate max-w-[200px]">Tarea eliminada</span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="inline-flex items-center gap-1 text-blue-300 dark:text-blue-600 hover:underline cursor-pointer whitespace-nowrap"
          >
            <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
            Deshacer
          </button>
        </div>
      )}
    </div>
  );
}

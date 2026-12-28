import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGrid, LocateFixed, Monitor, Moon, SlidersHorizontal, Sun, Undo2 } from 'lucide-react';
import { ClockWidget } from './components/ClockWidget';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { LayoutEditorBar } from './components/LayoutEditorBar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TasksWidget } from './components/TasksWidget';
import { WeatherWidget } from './components/WeatherWidget';
import { WidgetFrame } from './components/WidgetFrame';
import { CHILE_CITIES, INITIAL_TASKS } from './data/chile';
import {
  getBrowserTimeZone,
  getGreetingForHour,
  getZonedTimeParts,
  useChileTime,
} from './hooks/useChileTime';
import { useTheme } from './hooks/useTheme';
import { useWeather } from './hooks/useWeather';
import type {
  DashboardPreferences,
  FreeWidgetPosition,
  LayoutDensity,
  LayoutMode,
  MonitorPreset,
  TaskCategory,
  TaskItem,
  TaskPriority,
  UserLocation,
  WidgetId,
  WidgetSpan,
} from './types';

const TASKS_STORAGE_KEY = 'cordillera_tasks_v1';
const PREFS_STORAGE_KEY = 'cordillera_prefs_v2';

const DEFAULT_ORDER: WidgetId[] = ['clock', 'weather', 'tasks'];

const DEFAULT_SPANS: Record<WidgetId, WidgetSpan> = {
  clock: 5,
  weather: 7,
  tasks: 12,
};

const DEFAULT_CANVAS_POSITIONS: Record<WidgetId, FreeWidgetPosition> = {
  clock: { x: 0, y: 0, width: 480, z: 1 },
  weather: { x: 504, y: 0, width: 704, z: 2 },
  tasks: { x: 0, y: 420, width: 1208, z: 3 },
};

const DEFAULT_PREFS: DashboardPreferences = {
  visibleWidgets: {
    clock: true,
    weather: true,
    tasks: true,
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
  selectedCityId: 'santiago',
  savedLocation: null,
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

    const filteredOrder = (
      Array.isArray(parsed.widgetOrder) ? parsed.widgetOrder : DEFAULT_ORDER
    ).filter((id): id is WidgetId => DEFAULT_ORDER.includes(id));

    const orderSet = new Set<WidgetId>(filteredOrder);
    for (const id of DEFAULT_ORDER) orderSet.add(id);

    return {
      ...DEFAULT_PREFS,
      ...parsed,
      visibleWidgets: {
        clock: parsed.visibleWidgets?.clock ?? true,
        weather: parsed.visibleWidgets?.weather ?? true,
        tasks: parsed.visibleWidgets?.tasks ?? true,
      },
      widgetOrder: Array.from(orderSet),
      widgetSpans: {
        clock: parsed.widgetSpans?.clock ?? DEFAULT_SPANS.clock,
        weather: parsed.widgetSpans?.weather ?? DEFAULT_SPANS.weather,
        tasks: parsed.widgetSpans?.tasks ?? DEFAULT_SPANS.tasks,
      },
      canvasPositions: {
        clock: { ...DEFAULT_CANVAS_POSITIONS.clock, ...(parsed.canvasPositions?.clock ?? {}) },
        weather: {
          ...DEFAULT_CANVAS_POSITIONS.weather,
          ...(parsed.canvasPositions?.weather ?? {}),
        },
        tasks: { ...DEFAULT_CANVAS_POSITIONS.tasks, ...(parsed.canvasPositions?.tasks ?? {}) },
      },
    };
  } catch {
    return DEFAULT_PREFS;
  }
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
        if (entry) setCanvasWidth(Math.floor(entry.contentRect.width));
      });
      observer.observe(el);
    }

    return () => {
      mq.removeEventListener?.('change', syncDesktop);
      observer?.disconnect();
    };
  }, []);

  const handleLocationResolved = useCallback((loc: UserLocation) => {
    setPreferences((prev) => ({
      ...prev,
      selectedCityId: 'geo',
      savedLocation: loc,
    }));
  }, []);

  const weather = useWeather(
    preferences.selectedCityId,
    preferences.savedLocation,
    handleLocationResolved
  );

  // Active timezone: GPS location if active, otherwise browser's local timezone
  const activeTimeZone = useMemo(() => {
    if (preferences.selectedCityId === 'geo' && preferences.savedLocation?.timezone) {
      return preferences.savedLocation.timezone;
    }
    return getBrowserTimeZone();
  }, [preferences.selectedCityId, preferences.savedLocation]);

  const activeLocationLabel = useMemo(() => {
    if (preferences.selectedCityId === 'geo' && preferences.savedLocation) {
      return preferences.savedLocation.cityName;
    }
    const tzCity = activeTimeZone.split('/').pop()?.replace(/_/g, ' ');
    if (tzCity) return tzCity;
    const found = CHILE_CITIES.find((c) => c.id === preferences.selectedCityId);
    return found ? found.name : 'Hora local';
  }, [preferences.selectedCityId, preferences.savedLocation, activeTimeZone]);

  const now = useChileTime();
  const { mode: themeMode, setMode: setThemeMode, isDark } = useTheme(
    activeTimeZone,
    preferences.darkStartHour,
    preferences.darkEndHour
  );

  const localParts = useMemo(
    () => getZonedTimeParts(now, activeTimeZone),
    [now, activeTimeZone]
  );

  const greeting = getGreetingForHour(localParts.hours24);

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
          widgetOrder: ['clock', 'weather', 'tasks'],
          widgetSpans: { clock: 4, weather: 4, tasks: 4 },
        };
      }
      if (preset === 'vertical') {
        return {
          ...prev,
          layoutMode: 'grid',
          widgetOrder: ['clock', 'weather', 'tasks'],
          widgetSpans: { clock: 12, weather: 12, tasks: 12 },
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
      visibleWidgets: { clock: true, weather: true, tasks: true },
      widgetOrder: DEFAULT_ORDER,
      widgetSpans: DEFAULT_SPANS,
      canvasPositions: DEFAULT_CANVAS_POSITIONS,
      layoutMode: 'grid',
      snapToGrid: true,
    }));
  }, []);

  const { visibleWidgets } = preferences;
  const visibleOrderedIds = useMemo(
    () => preferences.widgetOrder.filter((id) => visibleWidgets[id]),
    [preferences.widgetOrder, visibleWidgets]
  );

  const gapClass = preferences.density === 'compact' ? 'gap-4' : 'gap-5 sm:gap-6';
  const todaySun = weather.data?.daily?.[0];
  const isFreeCanvasActive = preferences.layoutMode === 'canvas' && isDesktop;
  const isGpsActive = preferences.selectedCityId === 'geo' && Boolean(preferences.savedLocation);

  const freeCanvasMinHeight = useMemo(() => {
    if (!isFreeCanvasActive) return undefined;
    let maxBottom = 640;
    for (const id of visibleOrderedIds) {
      const pos = preferences.canvasPositions[id];
      const estimatedH = id === 'tasks' ? 420 : id === 'weather' ? 440 : 380;
      maxBottom = Math.max(maxBottom, pos.y + estimatedH + (editingLayout ? 72 : 24));
    }
    return `${maxBottom}px`;
  }, [isFreeCanvasActive, visibleOrderedIds, preferences.canvasPositions, editingLayout]);

  const renderWidget = (id: WidgetId) => {
    if (id === 'clock') {
      return (
        <ClockWidget
          now={now}
          timeZone={activeTimeZone}
          locationLabel={activeLocationLabel}
          isGpsActive={isGpsActive}
          locating={weather.locating}
          onLocate={() => weather.locateDevice(false)}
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
          onLocate={() => weather.locateDevice(false)}
          density={preferences.density}
        />
      );
    }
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
  };

  return (
    <div id="inicio" className="min-h-screen flex flex-col">
      {/* Minimal translucent three-zone header */}
      <header className="sticky top-0 z-30 glass-header transition-colors duration-400">
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-8">
          <a
            href="#inicio"
            className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
          >
            Cordillera
          </a>

          <nav
            aria-label="Widgets"
            className="hidden md:flex items-center gap-7 text-xs font-medium text-slate-600 dark:text-slate-400"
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
          </nav>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="min-h-[34px] px-3.5 rounded-full text-xs font-medium glass-subtle hover:bg-white/75 dark:hover:bg-white/10 text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ajustes</span>
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 w-full max-w-[1520px] mx-auto px-5 sm:px-8 py-8 sm:py-10">
        {/* Minimalist greeting & compact controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
              {greeting}
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {activeLocationLabel}
              <span aria-hidden="true"> · </span>
              {themeMode === 'auto-local'
                ? `Tema ${isDark ? 'oscuro' : 'claro'} automático`
                : themeMode === 'system'
                ? `Tema del sistema`
                : isDark
                ? 'Modo oscuro'
                : 'Modo claro'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            {!isGpsActive && weather.permissionState !== 'unsupported' && (
              <button
                type="button"
                onClick={() => weather.locateDevice(false)}
                disabled={weather.locating}
                className="min-h-[34px] px-3 rounded-full text-xs font-medium glass-subtle hover:bg-white/75 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LocateFixed
                  className={`w-3.5 h-3.5 text-blue-600 dark:text-blue-400 ${
                    weather.locating ? 'animate-spin' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>Usar mi ubicación</span>
              </button>
            )}

            <PWAInstallButton variant="compact" />

            <button
              type="button"
              onClick={() => setEditingLayout((v) => !v)}
              className={`min-h-[34px] px-3 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                editingLayout
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'glass-subtle hover:bg-white/75 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{editingLayout ? 'Editando' : 'Editar'}</span>
            </button>

            <div
              role="group"
              aria-label="Tema"
              className="inline-flex items-center gap-0.5 p-0.5 rounded-full glass-subtle"
            >
              <button
                type="button"
                onClick={() => setThemeMode('auto-local')}
                aria-label="Tema automático"
                title="Automático según tu hora local"
                className={`min-h-[28px] px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                  themeMode === 'auto-local'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Monitor className="w-3 h-3" aria-hidden="true" />
                <span>Auto</span>
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('light')}
                aria-label="Modo claro"
                className={`min-h-[28px] min-w-[28px] rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
                  themeMode === 'light'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('dark')}
                aria-label="Modo oscuro"
                className={`min-h-[28px] min-w-[28px] rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
                  themeMode === 'dark'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Layout editor toolbar */}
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

        {/* Adaptive Widget Grid / Free-Position Canvas */}
        <div
          ref={canvasContainerRef}
          style={isFreeCanvasActive ? { minHeight: freeCanvasMinHeight } : undefined}
          className={
            isFreeCanvasActive
              ? `relative w-full transition-colors ${
                  editingLayout
                    ? 'canvas-edit-grid rounded-[1.75rem] border border-dashed border-slate-400/50 dark:border-white/20'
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

      <footer className="max-w-[1520px] w-full mx-auto px-5 sm:px-8 py-6 text-[11px] text-slate-500/80 dark:text-slate-500 flex flex-wrap items-center justify-between gap-2">
        <span>Cordillera</span>
        <span>Open-Meteo · Pulsa N para añadir tarea</span>
      </footer>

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

      <OfflineIndicator />

      {undoInfo && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast-up fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-full bg-slate-900/90 dark:bg-white/95 backdrop-blur-md text-white dark:text-slate-900 shadow-lg flex items-center gap-3 text-xs font-medium"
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

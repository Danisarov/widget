import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { LayoutDensity, TaskCategory, TaskItem, TaskPriority } from '../types';

interface TasksWidgetProps {
  tasks: TaskItem[];
  onAdd: (title: string, priority: TaskPriority, category: TaskCategory, dueLabel?: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, patch: Partial<Pick<TaskItem, 'title' | 'priority' | 'category' | 'dueLabel'>>) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onClearCompleted: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  density: LayoutDensity;
}

type StatusFilter = 'pending' | 'completed' | 'all';

const PRIORITY_META: Record<TaskPriority, { label: string; dotClass: string; textClass: string }> = {
  alta: {
    label: 'Alta',
    dotClass: 'bg-rose-500',
    textClass: 'text-rose-600 dark:text-rose-400',
  },
  media: {
    label: 'Media',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-600 dark:text-amber-400',
  },
  baja: {
    label: 'Baja',
    dotClass: 'bg-slate-400 dark:bg-slate-500',
    textClass: 'text-slate-500 dark:text-slate-400',
  },
};

const CATEGORY_LABEL: Record<TaskCategory, string> = {
  trabajo: 'Trabajo',
  personal: 'Personal',
  hogar: 'Hogar',
};

export function TasksWidget({
  tasks,
  onAdd,
  onToggle,
  onDelete,
  onUpdate,
  onReorder,
  onClearCompleted,
  inputRef,
  density,
}: TasksWidgetProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('media');
  const [category, setCategory] = useState<TaskCategory>('personal');
  const [dueLabel, setDueLabel] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('pending');
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | 'todas'>('todas');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingDue, setEditingDue] = useState('');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const dragOverIndex = useRef<number | null>(null);

  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = tasks.length - completedCount;
  const progress = tasks.length ? completedCount / tasks.length : 0;

  const ringRadius = 18;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - progress);

  const filteredTasks = tasks.filter((task) => {
    if (statusFilter === 'pending' && task.completed) return false;
    if (statusFilter === 'completed' && !task.completed) return false;
    if (categoryFilter !== 'todas' && task.category !== categoryFilter) return false;
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = title.trim();
    if (!cleaned) return;
    onAdd(cleaned, priority, category, dueLabel.trim() || undefined);
    setTitle('');
    setDueLabel('');
  };

  const startEdit = (task: TaskItem) => {
    setEditingId(task.id);
    setEditingTitle(task.title);
    setEditingDue(task.dueLabel ?? '');
  };

  const saveEdit = (id: string) => {
    const cleaned = editingTitle.trim();
    if (cleaned) {
      onUpdate(id, { title: cleaned, dueLabel: editingDue.trim() || undefined });
    }
    setEditingId(null);
  };

  const padClass = density === 'compact' ? 'p-5' : 'p-6 sm:p-7';

  return (
    <section
      id="tareas"
      aria-label="Tareas pendientes"
      className={`flex-1 widget-surface animate-widget-enter rounded-3xl bg-white dark:bg-[#131A26] border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] flex flex-col ${padClass}`}
      style={{ animationDelay: '120ms' }}
    >
      {/* Header + SVG completion ring */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 48 48" className="w-12 h-12 -rotate-90" aria-hidden="true">
              <circle
                cx="24"
                cy="24"
                r={ringRadius}
                fill="none"
                strokeWidth="3.5"
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              <circle
                cx="24"
                cy="24"
                r={ringRadius}
                fill="none"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringDashOffset}
                className="stroke-blue-600 dark:stroke-blue-400 transition-[stroke-dashoffset] duration-500 ease-out"
              />
            </svg>
            <span className="absolute font-mono text-[11px] font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {Math.round(progress * 100)}%
            </span>
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Tareas pendientes
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {pendingCount} {pendingCount === 1 ? 'pendiente' : 'pendientes'} · {completedCount} de {tasks.length} completadas
            </p>
          </div>
        </div>

        {completedCount > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="min-h-[36px] px-3 rounded-xl text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Limpiar listas
          </button>
        )}
      </div>

      {/* Quick-add form */}
      <form onSubmit={handleSubmit} className="mt-5 space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            ref={inputRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Agregar una nueva tarea..."
            aria-label="Título de la nueva tarea"
            className="flex-1 min-h-[44px] px-4 rounded-2xl bg-slate-100/90 dark:bg-slate-900/70 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-[#0F1520] outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={!title.trim()}
            className="min-h-[44px] px-5 rounded-2xl text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 text-white inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            aria-label="Prioridad de la tarea"
            className="min-h-[34px] px-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 outline-none cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <option value="alta">Prioridad alta</option>
            <option value="media">Prioridad media</option>
            <option value="baja">Prioridad baja</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as TaskCategory)}
            aria-label="Categoría de la tarea"
            className="min-h-[34px] px-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 outline-none cursor-pointer focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <option value="trabajo">Trabajo</option>
            <option value="personal">Personal</option>
            <option value="hogar">Hogar</option>
          </select>

          <input
            type="text"
            value={dueLabel}
            onChange={(e) => setDueLabel(e.target.value)}
            placeholder="Horario opcional (ej. 16:30)"
            aria-label="Horario o fecha opcional"
            className="min-h-[34px] px-3 rounded-xl bg-slate-100/80 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 w-full sm:w-48"
          />
        </div>
      </form>

      {/* Filter bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
        <div
          role="tablist"
          aria-label="Filtrar tareas por estado"
          className="flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-900/70"
        >
          {(
            [
              { id: 'pending', label: 'Pendientes' },
              { id: 'completed', label: 'Listas' },
              { id: 'all', label: 'Todas' },
            ] as { id: StatusFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[32px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                statusFilter === tab.id
                  ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {(['todas', 'trabajo', 'personal', 'hogar'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[32px] px-2.5 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                categoryFilter === cat
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/12'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {cat === 'todas' ? 'Todas' : CATEGORY_LABEL[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Task list */}
      <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800/70 max-h-[360px] overflow-y-auto thin-scrollbar pr-1">
        {filteredTasks.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {statusFilter === 'completed'
                ? 'Aún no completas tareas en esta vista.'
                : 'Todo al día por aquí.'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {statusFilter === 'completed'
                ? 'Marca una tarea como lista para verla registrada aquí.'
                : 'Agrega una nueva tarea arriba o cambia el filtro.'}
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const globalIndex = tasks.findIndex((t) => t.id === task.id);
            const pMeta = PRIORITY_META[task.priority];
            const isEditing = editingId === task.id;
            const isDragging = dragIndex === globalIndex;

            return (
              <div
                key={task.id}
                draggable={!isEditing && categoryFilter === 'todas' && statusFilter === 'all'}
                onDragStart={() => setDragIndex(globalIndex)}
                onDragEnter={() => {
                  dragOverIndex.current = globalIndex;
                }}
                onDragOver={(e) => e.preventDefault()}
                onDragEnd={() => {
                  if (
                    dragIndex !== null &&
                    dragOverIndex.current !== null &&
                    dragIndex !== dragOverIndex.current
                  ) {
                    onReorder(dragIndex, dragOverIndex.current);
                  }
                  setDragIndex(null);
                  dragOverIndex.current = null;
                }}
                className={`group flex items-start gap-3 py-3 transition-opacity duration-200 ${
                  isDragging ? 'opacity-40' : 'opacity-100'
                }`}
              >
                {/* Check button with >=40px tap area */}
                <button
                  type="button"
                  onClick={() => onToggle(task.id)}
                  aria-label={task.completed ? `Marcar "${task.title}" como pendiente` : `Completar "${task.title}"`}
                  className="mt-0.5 -ml-1.5 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all duration-200 ${
                      task.completed
                        ? 'bg-emerald-600 border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500 text-white animate-check-pop'
                        : 'border-slate-300 dark:border-slate-600 group-hover:border-blue-500 dark:group-hover:border-blue-400 bg-transparent'
                    }`}
                  >
                    {task.completed && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>

                {/* Task body */}
                <div className="min-w-0 flex-1 pt-1">
                  {isEditing ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(task.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        autoFocus
                        className="w-full min-h-[36px] px-3 rounded-xl bg-slate-100 dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={editingDue}
                          onChange={(e) => setEditingDue(e.target.value)}
                          placeholder="Horario opcional"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEdit(task.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          className="min-h-[32px] px-2.5 rounded-lg bg-slate-100 dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-300 outline-none focus:ring-2 focus:ring-blue-500 w-40"
                        />
                        <button
                          type="button"
                          onClick={() => saveEdit(task.id)}
                          className="min-h-[32px] px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer"
                        >
                          Guardar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="min-h-[32px] px-2.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 text-xs cursor-pointer inline-flex items-center"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p
                        className={`text-sm font-medium leading-snug transition-colors ${
                          task.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className={`inline-flex items-center gap-1.5 font-medium ${pMeta.textClass}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${pMeta.dotClass}`} aria-hidden="true" />
                          {pMeta.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{CATEGORY_LABEL[task.category]}</span>
                        {task.dueLabel && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{task.dueLabel}</span>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Row actions */}
                {!isEditing && (
                  <div className="flex items-center gap-0.5 shrink-0 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                    {categoryFilter === 'todas' && statusFilter === 'all' && (
                      <span
                        className="hidden sm:inline-flex items-center justify-center w-7 h-8 text-slate-300 dark:text-slate-600 cursor-grab active:cursor-grabbing"
                        title="Arrastrar para reordenar"
                        aria-hidden="true"
                      >
                        <GripVertical className="w-4 h-4" />
                      </span>
                    )}
                    {globalIndex > 0 && (
                      <button
                        type="button"
                        onClick={() => onReorder(globalIndex, globalIndex - 1)}
                        aria-label="Subir tarea"
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {globalIndex < tasks.length - 1 && (
                      <button
                        type="button"
                        onClick={() => onReorder(globalIndex, globalIndex + 1)}
                        aria-label="Bajar tarea"
                        className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => startEdit(task)}
                      aria-label={`Editar "${task.title}"`}
                      className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(task.id)}
                      aria-label={`Eliminar "${task.title}"`}
                      className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

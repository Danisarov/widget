import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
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
  onUpdate: (
    id: string,
    patch: Partial<Pick<TaskItem, 'title' | 'priority' | 'category' | 'dueLabel'>>
  ) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onClearCompleted: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  density: LayoutDensity;
}

type StatusFilter = 'pending' | 'completed' | 'all';

const PRIORITY_DOT: Record<TaskPriority, { label: string; dotClass: string }> = {
  alta: { label: 'Alta', dotClass: 'bg-rose-500/85' },
  media: { label: 'Media', dotClass: 'bg-amber-500/85' },
  baja: { label: 'Baja', dotClass: 'bg-slate-400/75' },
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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingDue, setEditingDue] = useState('');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const dragOverIndex = useRef<number | null>(null);

  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = tasks.length - completedCount;

  const filteredTasks = tasks.filter((task) => {
    if (statusFilter === 'pending' && task.completed) return false;
    if (statusFilter === 'completed' && !task.completed) return false;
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

  const padClass = density === 'compact' ? 'p-5 sm:p-6' : 'p-7 sm:p-8';

  return (
    <section
      id="tareas"
      aria-label="Tareas pendientes"
      className={`flex-1 widget-surface glass-panel animate-widget-enter rounded-[1.75rem] flex flex-col ${padClass}`}
      style={{ animationDelay: '110ms' }}
    >
      {/* Minimal header + filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Tareas
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {pendingCount} {pendingCount === 1 ? 'pendiente' : 'pendientes'}
            {completedCount > 0 ? ` · ${completedCount} hechas` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="tablist"
            aria-label="Filtrar tareas"
            className="flex items-center gap-0.5 p-0.5 rounded-full glass-subtle"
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
                className={`min-h-[28px] px-3 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={onClearCompleted}
              className="text-[11px] text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-colors cursor-pointer px-2 py-1"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Minimal quick-add bar */}
      <form onSubmit={handleSubmit} className="mt-5 flex flex-col sm:flex-row gap-2">
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Escribir nueva tarea..."
          aria-label="Título de la nueva tarea"
          className="flex-1 min-h-[42px] px-4 rounded-2xl glass-subtle text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:bg-white/75 dark:focus:bg-white/10 transition-colors"
        />

        <div className="flex items-center gap-1.5">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            aria-label="Prioridad"
            className="min-h-[42px] px-2.5 rounded-2xl glass-subtle text-xs text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
          >
            <option value="alta" className="bg-white dark:bg-slate-900">Alta</option>
            <option value="media" className="bg-white dark:bg-slate-900">Media</option>
            <option value="baja" className="bg-white dark:bg-slate-900">Baja</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as TaskCategory)}
            aria-label="Categoría"
            className="min-h-[42px] px-2.5 rounded-2xl glass-subtle text-xs text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
          >
            <option value="trabajo" className="bg-white dark:bg-slate-900">Trabajo</option>
            <option value="personal" className="bg-white dark:bg-slate-900">Personal</option>
            <option value="hogar" className="bg-white dark:bg-slate-900">Hogar</option>
          </select>

          <input
            type="text"
            value={dueLabel}
            onChange={(e) => setDueLabel(e.target.value)}
            placeholder="Hora"
            aria-label="Horario opcional"
            className="hidden md:block min-h-[42px] w-24 px-3 rounded-2xl glass-subtle text-xs text-slate-700 dark:text-slate-300 placeholder:text-slate-400 outline-none"
          />

          <button
            type="submit"
            disabled={!title.trim()}
            aria-label="Agregar tarea"
            className="min-h-[42px] min-w-[42px] px-4 rounded-2xl text-xs font-medium bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 disabled:opacity-30 inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:cursor-not-allowed shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Añadir</span>
          </button>
        </div>
      </form>

      {/* Task rows */}
      <div className="mt-4 divide-y divide-slate-900/[0.05] dark:divide-white/[0.06] max-h-[340px] overflow-y-auto thin-scrollbar pr-1">
        {filteredTasks.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
            {statusFilter === 'completed'
              ? 'Aún no hay tareas completadas.'
              : 'Sin tareas pendientes.'}
          </div>
        ) : (
          filteredTasks.map((task) => {
            const globalIndex = tasks.findIndex((t) => t.id === task.id);
            const pMeta = PRIORITY_DOT[task.priority];
            const isEditing = editingId === task.id;
            const isDragging = dragIndex === globalIndex;

            return (
              <div
                key={task.id}
                draggable={!isEditing && statusFilter === 'all'}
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
                className={`group flex items-center gap-3 py-3 transition-opacity ${
                  isDragging ? 'opacity-35' : 'opacity-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggle(task.id)}
                  aria-label={task.completed ? `Reabrir "${task.title}"` : `Completar "${task.title}"`}
                  className="-ml-1.5 min-w-[34px] min-h-[34px] flex items-center justify-center rounded-full cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <span
                    className={`w-[18px] h-[18px] rounded-full flex items-center justify-center border transition-all duration-200 ${
                      task.completed
                        ? 'bg-emerald-500 border-emerald-500 text-white animate-check-pop'
                        : 'border-slate-400/60 dark:border-slate-500/70 group-hover:border-slate-900 dark:group-hover:border-white'
                    }`}
                  >
                    {task.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                </button>

                <div className="min-w-0 flex-1">
                  {isEditing ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(task.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        autoFocus
                        className="flex-1 min-w-[160px] min-h-[34px] px-3 rounded-xl glass-subtle text-sm text-slate-900 dark:text-slate-100 outline-none"
                      />
                      <input
                        type="text"
                        value={editingDue}
                        onChange={(e) => setEditingDue(e.target.value)}
                        placeholder="Hora"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(task.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        className="w-24 min-h-[34px] px-2.5 rounded-xl glass-subtle text-xs text-slate-700 dark:text-slate-300 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => saveEdit(task.id)}
                        className="min-h-[34px] px-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-medium cursor-pointer"
                      >
                        Guardar
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancelar edición"
                        className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-xl text-slate-500 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p
                          className={`text-sm leading-snug truncate ${
                            task.completed
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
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
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0 opacity-75 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                        {globalIndex > 0 && (
                          <button
                            type="button"
                            onClick={() => onReorder(globalIndex, globalIndex - 1)}
                            aria-label="Subir tarea"
                            className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {globalIndex < tasks.length - 1 && (
                          <button
                            type="button"
                            onClick={() => onReorder(globalIndex, globalIndex + 1)}
                            aria-label="Bajar tarea"
                            className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => startEdit(task)}
                          aria-label={`Editar "${task.title}"`}
                          className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(task.id)}
                          aria-label={`Eliminar "${task.title}"`}
                          className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

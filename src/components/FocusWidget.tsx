import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { LayoutDensity, TaskItem } from '../types';

interface FocusWidgetProps {
  topTask: TaskItem | null;
  onCompleteTopTask: (id: string) => void;
  density: LayoutDensity;
}

const PRESETS = [
  { id: 'focus-25', label: '25 min', seconds: 25 * 60 },
  { id: 'focus-15', label: '15 min', seconds: 15 * 60 },
  { id: 'break-5', label: '5 min', seconds: 5 * 60 },
];

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.95);
  } catch {
    // ignore audio block
  }
}

export function FocusWidget({ topTask, onCompleteTopTask, density }: FocusWidgetProps) {
  const [presetId, setPresetId] = useState('focus-25');
  const activePreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const [remaining, setRemaining] = useState(activePreset.seconds);
  const [running, setRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const finishedRef = useRef(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (!finishedRef.current && soundEnabled) {
            finishedRef.current = true;
            playChime();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, soundEnabled]);

  const handleSelectPreset = (id: string) => {
    const next = PRESETS.find((p) => p.id === id) ?? PRESETS[0];
    setPresetId(next.id);
    setRunning(false);
    finishedRef.current = false;
    setRemaining(next.seconds);
  };

  const handleReset = () => {
    setRunning(false);
    finishedRef.current = false;
    setRemaining(activePreset.seconds);
  };

  const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs = String(remaining % 60).padStart(2, '0');
  const progress = activePreset.seconds > 0 ? 1 - remaining / activePreset.seconds : 0;

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const padClass = density === 'compact' ? 'p-5' : 'p-6 sm:p-7';

  return (
    <section
      id="enfoque"
      aria-label="Temporizador de enfoque"
      className={`flex-1 widget-surface animate-widget-enter rounded-3xl bg-white dark:bg-[#131A26] border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] flex flex-col justify-between ${padClass}`}
      style={{ animationDelay: '180ms' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Enfoque
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {running
              ? 'Sesión en curso'
              : remaining === 0
              ? 'Sesión terminada'
              : 'Temporizador de concentración'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSoundEnabled((v) => !v)}
          aria-label={soundEnabled ? 'Silenciar aviso sonoro' : 'Activar aviso sonoro'}
          className="min-h-[38px] min-w-[38px] rounded-xl inline-flex items-center justify-center bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/90 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Preset tabs */}
      <div
        role="tablist"
        aria-label="Duración del temporizador"
        className="mt-4 grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-100/90 dark:bg-slate-900/70"
      >
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            role="tab"
            aria-selected={presetId === preset.id}
            onClick={() => handleSelectPreset(preset.id)}
            className={`min-h-[34px] rounded-xl text-xs font-medium font-mono tabular-nums transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              presetId === preset.id
                ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Circular countdown */}
      <div className="my-6 flex flex-col items-center justify-center">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg viewBox="0 0 140 140" className="w-36 h-36 -rotate-90" aria-hidden="true">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              strokeWidth="6"
              className="stroke-slate-100 dark:stroke-slate-800"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`transition-[stroke-dashoffset] duration-700 ease-linear ${
                remaining === 0
                  ? 'stroke-emerald-500'
                  : running
                  ? 'stroke-blue-600 dark:stroke-blue-400'
                  : 'stroke-slate-400 dark:stroke-slate-500'
              }`}
            />
          </svg>
          <span className="absolute font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {mins}:{secs}
          </span>
        </div>

        <div className="mt-5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (remaining === 0) {
                finishedRef.current = false;
                setRemaining(activePreset.seconds);
              }
              setRunning((v) => !v);
            }}
            className="min-h-[42px] px-5 rounded-2xl text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center gap-2 transition-all active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'Pausar' : remaining === 0 ? 'Reiniciar' : 'Iniciar'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Restablecer temporizador"
            className="min-h-[42px] min-w-[42px] rounded-2xl inline-flex items-center justify-center bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800/90 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Next priority task highlight */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Siguiente prioridad
        </div>
        {topTask ? (
          <div className="mt-1.5 flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
              {topTask.title}
            </p>
            <button
              type="button"
              onClick={() => onCompleteTopTask(topTask.id)}
              className="min-h-[34px] px-3 rounded-xl text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/12 dark:hover:bg-emerald-500/20 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Listo
            </button>
          </div>
        ) : (
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            No tienes tareas pendientes.
          </p>
        )}
      </div>
    </section>
  );
}

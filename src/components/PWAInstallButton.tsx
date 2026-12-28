import { useState } from 'react';
import { Check, Download, Monitor, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'panel';
}

export function PWAInstallButton({ variant = 'compact' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isSafariDesktop, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'panel') {
      return (
        <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Ya está instalada en tu escritorio</span>
        </div>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'panel' ? (
        <button
          type="button"
          onClick={handleClick}
          className="w-full min-h-[42px] px-4 rounded-xl text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{isInstallable ? 'Instalar en el escritorio' : 'Cómo añadir al escritorio'}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="min-h-[36px] px-3 rounded-xl text-xs font-medium bg-white dark:bg-[#131A26] border border-slate-200/80 dark:border-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <Download className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>Instalar</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Cómo instalar Cordillera en el escritorio"
        >
          <div
            className="absolute inset-0 bg-slate-900/45 dark:bg-black/65 backdrop-blur-[2px]"
            onClick={() => setShowGuide(false)}
            aria-hidden="true"
          />
          <div className="relative animate-fade-slide w-full max-w-md rounded-3xl bg-white dark:bg-[#131A26] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 inline-flex items-center justify-center shrink-0">
                  {isIOS ? <Share className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Añadir a tu escritorio
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Úsala como ventana independiente sin barras del navegador
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar instrucciones"
                className="min-h-[36px] min-w-[36px] rounded-xl inline-flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isIOS ? (
                <ol className="list-decimal list-inside space-y-2">
                  <li>
                    Toca el botón <strong>Compartir</strong> en la barra de Safari.
                  </li>
                  <li>
                    Desliza hacia abajo y selecciona <strong>Agregar a inicio</strong>.
                  </li>
                </ol>
              ) : isSafariDesktop ? (
                <ol className="list-decimal list-inside space-y-2">
                  <li>
                    Abre el menú <strong>Archivo</strong> en Safari (macOS Sonoma o superior).
                  </li>
                  <li>
                    Elige <strong>Agregar al Dock</strong> para tener Cordillera en tu escritorio.
                  </li>
                </ol>
              ) : (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/70">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Google Chrome o Microsoft Edge (Windows / macOS)
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      Abre la aplicación en una pestaña directa (fuera de la vista previa), haz clic
                      en el icono de <strong>Instalar</strong> en la barra de direcciones o ve al
                      menú <strong>⋮ → Guardar y compartir → Instalar Cordillera</strong>.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/70">
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Acceso fijo en el monitor
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      Una vez instalada, puedes fijarla a la barra de tareas o al Dock y moverla al
                      monitor secundario que prefieras. Recuerda la posición y visibilidad de cada
                      widget.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[42px] rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-sm font-medium transition-colors cursor-pointer"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}

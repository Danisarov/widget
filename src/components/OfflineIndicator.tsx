import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast-up fixed bottom-5 left-5 z-40 px-3.5 py-2 rounded-2xl bg-amber-600 text-white shadow-lg inline-flex items-center gap-2 text-xs font-medium"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Sin conexión · Mostrando datos guardados</span>
    </div>
  );
}

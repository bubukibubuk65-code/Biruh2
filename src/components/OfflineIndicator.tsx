import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

export default function OfflineIndicator({ label }: { label: string }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-4 mt-2 rounded-card bg-gold-light border border-gold/40 px-3.5 py-2 text-xs font-medium text-teal-dark flex items-center gap-2"
    >
      <WifiOff className="w-4 h-4 text-gold-dark shrink-0" />
      <span>{label}</span>
    </div>
  );
}

import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

interface PWAInstallButtonProps {
  installLabel: string;
  iosButtonLabel: string;
  iosTitle: string;
  iosSteps: string;
  closeLabel: string;
}

export default function PWAInstallButton({
  installLabel,
  iosButtonLabel,
  iosTitle,
  iosSteps,
  closeLabel,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="w-full rounded-card bg-teal-light border border-teal/25 px-4 py-3 text-sm font-semibold text-teal-dark hover:bg-teal hover:text-white transition-colors duration-200 flex items-center justify-center gap-2 min-h-[44px]"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{installLabel}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="w-full rounded-card bg-white border border-teal/25 px-4 py-3 text-sm font-medium text-teal hover:bg-teal-light transition-colors duration-200 flex items-center justify-center gap-2 min-h-[44px]"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{iosButtonLabel}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-[360px] rounded-card bg-white p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-teal-dark">{iosTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={closeLabel}
                  className="p-1 text-stone-400 hover:text-teal-dark"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-line mb-5">
                {iosSteps}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-full bg-teal py-3 text-base font-semibold text-white hover:bg-teal-dark transition-colors duration-200"
              >
                {closeLabel}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

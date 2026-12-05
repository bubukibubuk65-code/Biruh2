import { useState, useEffect } from 'react';
import { Shield, AlertTriangle } from 'lucide-react';

export default function PrivacyBadge({ t }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 min-h-[40px] rounded-full bg-teal-light border border-teal/25 px-3 text-xs sm:text-sm font-medium text-teal-dark hover:bg-teal-light/80 transition-colors duration-200"
      >
        <Shield className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate max-w-[140px] sm:max-w-none">{t.noTraces}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-modal-title"
          className="fixed inset-0 z-30 flex items-end justify-center bg-black/40 px-4 pb-6 sm:items-center fade-in"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-[390px] rounded-card bg-white p-6 shadow-xl fade-in max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-5 h-5 text-teal shrink-0" />
              <h2 id="privacy-modal-title" className="text-lg font-semibold text-teal-dark">
                {t.privacyTitle}
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-stone-600 mb-4">{t.privacyBody}</p>

            <div className="rounded-card bg-gold-light/70 border border-gold/35 p-3.5 mb-5">
              <div className="flex items-center gap-1.5 mb-1">
                <AlertTriangle className="w-4 h-4 text-gold-dark shrink-0" />
                <h3 className="text-sm font-semibold text-teal-dark">{t.privacyLimitsTitle}</h3>
              </div>
              <p className="text-xs leading-relaxed text-teal-dark/90">
                {t.privacyLimitsBody}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-full rounded-full bg-teal py-3 text-base font-semibold text-white hover:bg-teal-dark transition-colors duration-200 min-h-[44px]"
            >
              {t.close || 'OK'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

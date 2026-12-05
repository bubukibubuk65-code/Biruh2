import { useState } from 'react';
import { Phone, ClipboardCheck } from 'lucide-react';
import { LANGUAGES } from '@/i18n/translations';
import ScreenShell from '@/components/ScreenShell';
import ExitButton from '@/components/ExitButton';
import TranslationReviewModal from '@/components/TranslationReviewModal';

export default function LanguageScreen({ t, lang, onLangChange, onContinue, onExit }) {
  const [showReviewModal, setShowReviewModal] = useState(false);

  return (
    <ScreenShell footer={t.footerNote} topRight={<ExitButton onExit={onExit} t={t} />}>
      <div className="flex flex-col min-h-[70vh]">
        <h1 className="text-2xl font-bold text-teal-dark font-ethiopic text-center mb-6">
          {t.chooseLanguage}
        </h1>

        <div className="flex flex-col gap-3">
          {LANGUAGES.map((l) => (
            <button
              type="button"
              key={l.code}
              onClick={() => onLangChange(l.code)}
              className={`rounded-card border px-5 py-4 text-left text-lg font-medium transition-all duration-200 min-h-[56px] flex items-center justify-between gap-2 ${
                l.code === lang
                  ? 'bg-teal text-white border-teal shadow-md'
                  : 'bg-white text-teal-dark border-teal/15 hover:border-teal/40'
              }`}
            >
              <span>{l.label}</span>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                  l.status === 'verified'
                    ? l.code === lang
                      ? 'bg-white/20 text-white'
                      : 'bg-teal-light text-teal-dark'
                    : l.code === lang
                      ? 'bg-white/20 text-white'
                      : 'bg-gold-light text-gold-dark'
                }`}
              >
                {l.status === 'verified' ? t.reviewApprovedLabel : t.reviewPendingLabel}
              </span>
            </button>
          ))}
        </div>

        {t.languageReviewStatus === 'pending_review' && (
          <div className="mt-4 rounded-card bg-gold-light/80 border border-gold/40 p-3.5 text-xs text-teal-dark leading-relaxed space-y-2.5">
            <p>{t.languageReviewNotice}</p>
            <a
              href="tel:7711"
              className="inline-flex items-center gap-1.5 rounded-full bg-teal px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-dark"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{t.call7711LangNote}</span>
            </a>
          </div>
        )}

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={() => setShowReviewModal(true)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-teal underline underline-offset-4 hover:text-teal-dark"
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>{t.reviewFrameworkBtn}</span>
          </button>
        </div>

        <div className="mt-auto pt-8">
          <button
            type="button"
            onClick={onContinue}
            className="w-full rounded-full bg-teal py-4 text-lg font-semibold text-white hover:bg-teal-dark transition-colors duration-200 min-h-[52px]"
          >
            {t.continueButton}
          </button>
        </div>
      </div>

      {showReviewModal && (
        <TranslationReviewModal
          t={t}
          initialLang={lang === 'ti' ? 'ti' : 'om'}
          onClose={() => setShowReviewModal(false)}
        />
      )}
    </ScreenShell>
  );
}

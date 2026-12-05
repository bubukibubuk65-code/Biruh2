import { useMemo, useState } from 'react';
import { X, Download, CheckCircle2, Clock } from 'lucide-react';
import {
  buildReviewTemplate,
  getReviewProgress,
  type KeyPriority,
  type ReviewLangCode,
  type TranslationReviewEntry,
} from '@/i18n/reviewFramework';

interface TranslationReviewModalProps {
  t: Record<string, string>;
  initialLang: ReviewLangCode;
  onClose: () => void;
}

const PRIORITIES: Array<'all' | KeyPriority> = [
  'all',
  'emergency',
  'consent',
  'reporting',
  'vault',
  'support',
  'education',
];

export default function TranslationReviewModal({
  t,
  initialLang,
  onClose,
}: TranslationReviewModalProps) {
  const [targetLang, setTargetLang] = useState<ReviewLangCode>(initialLang);
  const [priorityFilter, setPriorityFilter] = useState<'all' | KeyPriority>('all');
  const [entriesByLang, setEntriesByLang] = useState<
    Record<ReviewLangCode, TranslationReviewEntry[]>
  >(() => ({
    om: buildReviewTemplate('om'),
    ti: buildReviewTemplate('ti'),
  }));

  const entries = entriesByLang[targetLang];
  const progress = useMemo(() => getReviewProgress(entries), [entries]);

  const filtered = useMemo(
    () =>
      entries.filter(
        (item) => priorityFilter === 'all' || item.priority === priorityFilter
      ),
    [entries, priorityFilter]
  );

  const updateEntry = (key: string, patch: Partial<TranslationReviewEntry>) => {
    setEntriesByLang((prev) => ({
      ...prev,
      [targetLang]: prev[targetLang].map((e) => (e.key === key ? { ...e, ...patch } : e)),
    }));
  };

  const exportReviewJson = () => {
    const payload = {
      app: 'BIRUH',
      languageCode: targetLang,
      languageName: targetLang === 'om' ? 'Afaan Oromoo' : 'Tigrinya',
      reviewerRole: 'Member 4 - Domain & Content Lead',
      exportedAt: new Date().toISOString(),
      note: 'Only entries with status="approved" should be published to users.',
      summary: progress,
      entries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `biruh-${targetLang}-translation-review.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-framework-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-4 fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] max-h-[88vh] rounded-card bg-cream shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-white border-b border-teal/15 px-4 py-3.5 flex items-center justify-between gap-2">
          <div>
            <h2 id="review-framework-title" className="text-base font-bold text-teal-dark">
              {t.reviewFrameworkTitle}
            </h2>
            <p className="text-xs text-stone-500">{t.reviewFrameworkSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-1.5 text-stone-500 hover:text-teal-dark"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-3 bg-white/70 border-b border-teal/10 space-y-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTargetLang('om')}
              className={`flex-1 rounded-full py-2 text-xs font-semibold border ${
                targetLang === 'om'
                  ? 'bg-teal text-white border-teal'
                  : 'bg-white text-teal-dark border-teal/20'
              }`}
            >
              Afaan Oromoo (om)
            </button>
            <button
              type="button"
              onClick={() => setTargetLang('ti')}
              className={`flex-1 rounded-full py-2 text-xs font-semibold border ${
                targetLang === 'ti'
                  ? 'bg-teal text-white border-teal'
                  : 'bg-white text-teal-dark border-teal/20'
              }`}
            >
              ትግርኛ / Tigrinya (ti)
            </button>
          </div>

          <div className="flex items-center justify-between text-xs text-stone-600">
            <span>
              {progress.approved}/{progress.total} {t.reviewApprovedLabel}
            </span>
            <span>
              {progress.drafted} {t.reviewDraftedLabel}
            </span>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {PRIORITIES.map((p) => (
              <button
                type="button"
                key={p}
                onClick={() => setPriorityFilter(p)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium border ${
                  priorityFilter === p
                    ? 'bg-gold-light border-gold text-teal-dark font-semibold'
                    : 'bg-white border-stone-200 text-stone-600'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.slice(0, 40).map((item) => (
            <div
              key={item.key}
              className="rounded-card bg-white border border-teal/15 p-3.5 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-teal-dark">{item.key}</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    item.status === 'approved'
                      ? 'bg-teal-light text-teal-dark'
                      : 'bg-gold-light text-gold-dark'
                  }`}
                >
                  {item.status === 'approved' ? (
                    <CheckCircle2 className="w-3 h-3" />
                  ) : (
                    <Clock className="w-3 h-3" />
                  )}
                  {item.status === 'approved' ? t.reviewApprovedLabel : t.reviewPendingLabel}
                </span>
              </div>

              <p className="text-stone-700">
                <strong className="text-stone-500">EN:</strong> {item.en}
              </p>
              <p className="text-stone-700 font-ethiopic">
                <strong className="text-stone-500">AM:</strong> {item.am}
              </p>

              <textarea
                rows={2}
                value={item.draftText}
                onChange={(e) =>
                  updateEntry(item.key, {
                    draftText: e.target.value,
                    status: 'pending_domain_review',
                  })
                }
                placeholder={
                  targetLang === 'om'
                    ? 'Enter verified Afaan Oromoo translation…'
                    : 'Enter verified Tigrinya (ትግርኛ) translation…'
                }
                className="w-full rounded-lg border border-teal/20 p-2 text-xs outline-none focus:border-teal"
              />

              <label className="flex items-center gap-2 text-[11px] text-teal-dark cursor-pointer">
                <input
                  type="checkbox"
                  checked={item.status === 'approved'}
                  disabled={!item.draftText.trim()}
                  onChange={(e) =>
                    updateEntry(item.key, {
                      status: e.target.checked ? 'approved' : 'pending_domain_review',
                    })
                  }
                  className="accent-teal"
                />
                <span>{t.reviewApproveToggle}</span>
              </label>
            </div>
          ))}
          {filtered.length > 40 && (
            <p className="text-center text-xs text-stone-500">
              Showing first 40 of {filtered.length} entries. Filter by category or export JSON for full review.
            </p>
          )}
        </div>

        <div className="bg-white border-t border-teal/15 p-3.5 flex gap-2">
          <button
            type="button"
            onClick={exportReviewJson}
            className="flex-1 rounded-full bg-teal py-2.5 text-xs font-semibold text-white flex items-center justify-center gap-1.5 min-h-[42px]"
          >
            <Download className="w-4 h-4" />
            {t.reviewExportBtn}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-stone-200 bg-white px-4 py-2.5 text-xs font-medium text-stone-600 min-h-[42px]"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}

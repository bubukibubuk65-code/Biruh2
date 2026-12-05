import { useEffect, useState } from 'react';
import { Check, CircleDashed, Trash2, ServerOff, ArrowLeft } from 'lucide-react';
import ScreenShell from '@/components/ScreenShell';
import BottomBar from '@/components/BottomBar';
import PrivacyBadge from '@/components/PrivacyBadge';
import ExitButton from '@/components/ExitButton';
import { CASE_STATUS_STAGES } from '@/data/mockData';
import { deleteLocalCaseRecord, listLocalCaseRecords } from '@/services/evidenceVault';
import { isBackendConfigured } from '@/services/supabaseClient';

export default function ReportStatus({
  t,
  sessionReport,
  selectedCaseKey,
  onBackHome,
  onExit,
  languageSwitcher,
}) {
  const [cases, setCases] = useState([]);
  const [activeKey, setActiveKey] = useState(selectedCaseKey || '');
  const [loading, setLoading] = useState(true);
  const backendReady = isBackendConfigured();

  const refresh = async () => {
    setLoading(true);
    try {
      const saved = await listLocalCaseRecords();
      const merged = [...saved];
      if (
        sessionReport?.caseKey &&
        !merged.some((c) => c.caseKey === sessionReport.caseKey)
      ) {
        merged.unshift(sessionReport);
      }
      setCases(merged);
      if (selectedCaseKey && merged.some((c) => c.caseKey === selectedCaseKey)) {
        setActiveKey(selectedCaseKey);
      } else if (merged.length > 0 && !merged.some((c) => c.caseKey === activeKey)) {
        setActiveKey(merged[0].caseKey);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionReport?.caseKey, selectedCaseKey]);

  const activeCase = cases.find((c) => c.caseKey === activeKey) || cases[0] || null;

  const handleDelete = async (caseKey) => {
    await deleteLocalCaseRecord(caseKey);
    await refresh();
  };

  const getStageIndex = (status) => {
    const idx = CASE_STATUS_STAGES.findIndex((s) => s.id === status);
    return idx >= 0 ? idx : 0;
  };

  return (
    <ScreenShell
      footer={t.footerNote}
      language={languageSwitcher}
      privacy={<PrivacyBadge t={t} />}
      topRight={<ExitButton onExit={onExit} t={t} />}
      bottom={<BottomBar t={t} />}
    >
      <button
        type="button"
        onClick={onBackHome}
        className="flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-teal mb-3 min-h-[36px]"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.back}
      </button>

      <h1 className="text-2xl font-bold text-teal-dark font-ethiopic mb-1">
        {t.statusTitle}
      </h1>
      <p className="text-xs text-stone-500 mb-4">{t.myReportsDesc}</p>

      {!backendReady && (
        <div className="rounded-card bg-gold-light/70 border border-gold/35 p-3.5 mb-5 flex items-start gap-2.5 text-xs text-teal-dark leading-relaxed">
          <ServerOff className="w-4 h-4 text-gold-dark shrink-0 mt-0.5" />
          <span>{t.statusBackendNotice}</span>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-stone-500 py-8 text-center">…</p>
      ) : !activeCase ? (
        <div className="flex flex-col items-center text-center py-14 fade-in">
          <div className="w-14 h-14 rounded-full bg-teal-light flex items-center justify-center mb-4">
            <CircleDashed className="w-6 h-6 text-teal" />
          </div>
          <p className="text-base text-stone-500">{t.emptyHere}</p>
        </div>
      ) : (
        <>
          {cases.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
              {cases.map((c) => (
                <button
                  type="button"
                  key={c.caseKey}
                  onClick={() => setActiveKey(c.caseKey)}
                  className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors ${
                    c.caseKey === activeCase.caseKey
                      ? 'bg-teal text-white border-teal'
                      : 'bg-white text-teal-dark border-teal/20'
                  }`}
                >
                  {c.caseKey}
                </button>
              ))}
            </div>
          )}

          <div className="rounded-card bg-white border border-teal/15 p-4 mb-5 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs text-stone-500">{t.statusCaseKey}</p>
              <p className="text-lg font-bold text-teal-dark tracking-wider">{activeCase.caseKey}</p>
              <p className="text-xs text-stone-500 mt-0.5">
                {activeCase.consent ? t[activeCase.consent] : t.consentAnonymous} •{' '}
                {t.statusLocationLocalOnly}
              </p>
            </div>
            {activeCase.status === 'locally_saved' && (
              <button
                type="button"
                onClick={() => void handleDelete(activeCase.caseKey)}
                className="rounded-full border border-danger/30 px-3 py-2 text-xs font-medium text-danger hover:bg-danger hover:text-white transition-colors flex items-center gap-1 min-h-[36px]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.deleteCase}
              </button>
            )}
          </div>

          <div className="relative pl-2">
            {CASE_STATUS_STAGES.map((stageObj, i) => {
              const currentIdx = getStageIndex(activeCase.status);
              const done = i < currentIdx;
              const current = i === currentIdx;
              const unavailable = i >= 2 && !backendReady;

              return (
                <div key={stageObj.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        done
                          ? 'bg-teal text-white'
                          : current
                            ? 'bg-gold text-white'
                            : 'bg-white border-2 border-stone-200 text-stone-300'
                      }`}
                    >
                      {done ? (
                        <Check className="w-4 h-4" />
                      ) : current ? (
                        <div className="w-2.5 h-2.5 rounded-full bg-white" />
                      ) : (
                        <CircleDashed className="w-4 h-4" />
                      )}
                    </div>
                    {i < CASE_STATUS_STAGES.length - 1 && (
                      <div
                        className={`w-0.5 flex-1 min-h-[34px] ${
                          done ? 'bg-teal' : 'bg-stone-200'
                        }`}
                      />
                    )}
                  </div>
                  <div className="pb-6 pt-0.5">
                    <p
                      className={`text-sm font-semibold ${
                        current
                          ? 'text-gold-dark'
                          : done
                            ? 'text-teal-dark'
                            : unavailable
                              ? 'text-stone-400'
                              : 'text-stone-600'
                      }`}
                    >
                      {t[stageObj.labelKey]}
                    </p>
                    <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">
                      {t[stageObj.descKey]}
                    </p>
                    {current && (
                      <span className="inline-block mt-1 rounded-full bg-gold-light px-2.5 py-0.5 text-[11px] font-semibold text-gold-dark">
                        {t.stageCurrent}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </ScreenShell>
  );
}

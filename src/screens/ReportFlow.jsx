import { useState, useRef } from 'react';
import { ArrowLeft, Check, MapPin, Pause, Play, ShieldAlert, CheckCircle2 } from 'lucide-react';
import ScreenShell from '@/components/ScreenShell';
import BottomBar from '@/components/BottomBar';
import ExitButton from '@/components/ExitButton';
import { generateSecureCaseKey } from '@/services/crypto';
import { saveLocalCaseRecord } from '@/services/evidenceVault';
import {
  REPORT_TYPES,
  WHEN_OPTIONS,
  SAFE_OPTIONS,
  CONTACT_WHO,
  CONTACT_HOW,
  REGIONS,
  CONSENT_LEVELS,
} from '@/data/mockData';

const STEPS = ['type', 'when', 'safe', 'contact', 'location', 'consent', 'review'];

export default function ReportFlow({
  t,
  draft,
  setDraft,
  onComplete,
  onBackHome,
  onExit,
  languageSwitcher,
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [saveLocally, setSaveLocally] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const submitLockRef = useRef(false);

  const step = STEPS[stepIndex];
  const progress = ((stepIndex + 1) / STEPS.length) * 100;

  const setField = (field, value) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const advanceWithPatch = (patch) => {
    if (patch) {
      setDraft((prev) => ({ ...prev, ...patch }));
    }
    if (stepIndex < STEPS.length - 1) {
      setStepIndex((i) => i + 1);
    }
  };

  const back = () => {
    if (stepIndex > 0) {
      setStepIndex((i) => i - 1);
    } else if (onBackHome) {
      onBackHome();
    }
  };

  const handleConfirmSubmit = async () => {
    if (submitLockRef.current || submitting) return;
    submitLockRef.current = true;
    setSubmitting(true);
    setSubmitError('');

    try {
      const caseKey = generateSecureCaseKey();
      const now = new Date().toISOString();
      const finalReport = {
        ...draft,
        consent: draft.consent || 'consentAnonymous',
        caseKey,
        createdAt: now,
        updatedAt: now,
        status: saveLocally ? 'locally_saved' : 'local_draft',
      };

      if (saveLocally) {
        await saveLocalCaseRecord(finalReport);
      }
      onComplete(finalReport);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Could not save locally. Try memory-only mode.'
      );
      submitLockRef.current = false;
      setSubmitting(false);
    }
  };

  if (paused) {
    return (
      <PausedOverlay
        t={t}
        stepIndex={stepIndex}
        total={STEPS.length}
        progress={progress}
        onResume={() => setPaused(false)}
        onExit={onExit}
        languageSwitcher={languageSwitcher}
      />
    );
  }

  return (
    <ScreenShell
      footer={t.footerNote}
      language={languageSwitcher}
      topRight={<ExitButton onExit={onExit} t={t} />}
      bottom={<BottomBar t={t} />}
    >
      <ProgressBar progress={progress} stepIndex={stepIndex} total={STEPS.length} t={t} />

      <button
        type="button"
        onClick={back}
        className="flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-teal transition-colors duration-200 mb-3 mt-4 min-h-[36px]"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.back}
      </button>

      <div className="fade-in" key={step}>
        {step === 'type' && (
          <StepShell title={t.reportType} hint={t.reportTypeHint}>
            <OptionList
              options={REPORT_TYPES.map((o) => ({ id: o.id, label: t[o.key] }))}
              selected={draft.reportType}
              onSelect={(v) => advanceWithPatch({ reportType: v })}
            />
          </StepShell>
        )}

        {step === 'when' && (
          <StepShell title={t.whenTitle} hint={t.whenHint}>
            <OptionList
              options={WHEN_OPTIONS.map((k) => ({ id: k, label: t[k] }))}
              selected={draft.when}
              onSelect={(v) => advanceWithPatch({ when: v })}
            />
          </StepShell>
        )}

        {step === 'safe' && (
          <StepShell title={t.safeTitle} hint={t.safeHint} danger>
            <OptionList
              options={SAFE_OPTIONS.map((k) => ({ id: k, label: t[k] }))}
              selected={draft.safe}
              onSelect={(v) => advanceWithPatch({ safe: v })}
            />
            {draft.safe === 'safeNo' && (
              <div className="mt-4 rounded-card bg-danger/10 border border-danger/30 p-4 flex flex-col gap-2">
                <p className="text-sm font-semibold text-danger">{t.urgentCard}</p>
                <div className="flex gap-2">
                  <a
                    href="tel:991"
                    className="flex-1 rounded-full bg-danger py-2.5 text-center text-sm font-semibold text-white"
                  >
                    {t.policeShortLabel}
                  </a>
                  <a
                    href="tel:7711"
                    className="flex-1 rounded-full bg-teal py-2.5 text-center text-sm font-semibold text-white"
                  >
                    {t.helplineShortLabel}
                  </a>
                </div>
              </div>
            )}
          </StepShell>
        )}

        {step === 'contact' && (
          <StepShell title={t.contactTitle} hint={t.contactHint}>
            <OptionList
              options={CONTACT_WHO.map((k) => ({ id: k, label: t[k] }))}
              selected={draft.contactWho}
              onSelect={(v) => {
                if (v === 'contactNone') {
                  setDraft((prev) => ({ ...prev, contactWho: v, contactHow: undefined }));
                } else {
                  setField('contactWho', v);
                }
              }}
            />
            {draft.contactWho && draft.contactWho !== 'contactNone' && (
              <div className="mt-6">
                <p className="text-sm font-medium text-stone-600 mb-2">{t.contactHowLabel}</p>
                <OptionList
                  options={CONTACT_HOW.map((k) => ({ id: k, label: t[k] }))}
                  selected={draft.contactHow}
                  onSelect={(v) => setField('contactHow', v)}
                  small
                />
              </div>
            )}
          </StepShell>
        )}

        {step === 'location' && <LocationStep t={t} draft={draft} set={setField} />}

        {step === 'consent' && (
          <StepShell title={t.consentTitle} hint={t.consentHint}>
            <OptionList
              options={CONSENT_LEVELS.map((c) => ({
                id: c.id,
                label: t[c.id],
                note: t[c.noteKey],
              }))}
              selected={draft.consent}
              onSelect={(v) => advanceWithPatch({ consent: v })}
              withNotes
            />
          </StepShell>
        )}

        {step === 'review' && (
          <StepShell title={t.reportReviewTitle} hint={t.reportReviewNote}>
            <div className="rounded-card bg-white border border-teal/15 p-4 space-y-2.5 text-sm">
              <SummaryRow label={t.reportType} value={draft.reportType ? t[draft.reportType] : t.skip} />
              <SummaryRow label={t.whenTitle} value={draft.when ? t[draft.when] : t.skip} />
              <SummaryRow label={t.safeTitle} value={draft.safe ? t[draft.safe] : t.skip} />
              <SummaryRow
                label={t.contactTitle}
                value={
                  draft.contactWho
                    ? `${t[draft.contactWho]}${draft.contactHow ? ` (${t[draft.contactHow]})` : ''}`
                    : t.skip
                }
              />
              <SummaryRow
                label={t.locationTitle}
                value={
                  draft.gpsCoords
                    ? `${draft.gpsCoords.lat}°, ${draft.gpsCoords.lng}°`
                    : draft.region
                      ? `${t[draft.region] || draft.region}${draft.city ? `, ${draft.city}` : ''}`
                      : t.locationSkipped
                }
              />
              <SummaryRow
                label={t.consentTitle}
                value={draft.consent ? t[draft.consent] : t.consentAnonymous}
                highlight
              />
            </div>

            <label className="mt-4 flex items-start gap-3 rounded-card bg-teal-light/60 border border-teal/20 p-4 cursor-pointer">
              <input
                type="checkbox"
                checked={saveLocally}
                onChange={(e) => setSaveLocally(e.target.checked)}
                className="mt-1 h-4 w-4 accent-teal"
              />
              <span className="text-sm text-teal-dark leading-relaxed">
                {t.saveLocallyToggle}
              </span>
            </label>

            {submitError && (
              <div className="mt-3 rounded-card bg-danger/10 border border-danger/30 p-3 text-sm text-danger flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}
          </StepShell>
        )}
      </div>

      <div className="flex items-center gap-3 mt-8">
        {step === 'review' ? (
          <button
            type="button"
            onClick={() => void handleConfirmSubmit()}
            disabled={submitting}
            className="flex-1 rounded-full bg-teal py-3.5 text-base font-semibold text-white hover:bg-teal-dark disabled:opacity-50 transition-colors duration-200 flex items-center justify-center gap-2 min-h-[48px]"
          >
            <CheckCircle2 className="w-5 h-5" />
            {submitting ? t.savingReport : t.confirmSaveReport}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => advanceWithPatch(null)}
            className="flex-1 rounded-full bg-teal py-3.5 text-base font-semibold text-white hover:bg-teal-dark transition-colors duration-200 min-h-[48px]"
          >
            {stepIndex === STEPS.length - 2 ? t.finish : t.continueNext}
          </button>
        )}
        <button
          type="button"
          onClick={() => setPaused(true)}
          className="rounded-full bg-white border border-teal/25 px-5 py-3.5 text-base font-medium text-teal hover:bg-teal-light transition-colors duration-200 flex items-center gap-2 min-h-[48px]"
        >
          <Pause className="w-4 h-4" />
          {t.pause}
        </button>
      </div>
    </ScreenShell>
  );
}

function SummaryRow({ label, value, highlight }) {
  return (
    <div className="flex justify-between gap-3 border-b border-stone-100 pb-2 last:border-b-0 last:pb-0">
      <span className="text-stone-500">{label}</span>
      <span className={`text-right font-medium ${highlight ? 'text-teal-dark' : 'text-stone-800'}`}>
        {value}
      </span>
    </div>
  );
}

function ProgressBar({ progress, stepIndex, total, t }) {
  return (
    <div className="mt-2">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-stone-500">
          {t.stepOf} {stepIndex + 1} / {total}
        </span>
      </div>
      <div className="h-1.5 w-full bg-cream rounded-full overflow-hidden border border-teal/10">
        <div
          className="h-full bg-gold transition-all duration-300"
          style={{ width: `${Math.max(progress, 6)}%` }}
        />
      </div>
    </div>
  );
}

function StepShell({ title, hint, danger, children }) {
  return (
    <div className="mt-4">
      <h1 className={`text-2xl font-bold font-ethiopic mb-2 ${danger ? 'text-danger' : 'text-teal-dark'}`}>
        {title}
      </h1>
      <p className={`text-sm mb-5 leading-relaxed ${danger ? 'text-danger/85' : 'text-stone-600'}`}>
        {hint}
      </p>
      {children}
    </div>
  );
}

function OptionList({ options, selected, onSelect, small }) {
  return (
    <div className="flex flex-col gap-3">
      {options.map((o) => {
        const isSelected = selected === o.id;
        return (
          <button
            type="button"
            key={o.id}
            onClick={() => onSelect(o.id)}
            className={`rounded-card border text-left transition-all duration-200 active:scale-[0.99] min-h-[52px] ${
              small ? 'px-4 py-3' : 'px-5 py-4'
            } ${
              isSelected
                ? 'bg-teal text-white border-teal shadow-md'
                : 'bg-white text-teal-dark border-teal/15 hover:border-teal/40'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className={`${small ? 'text-base' : 'text-lg'} font-medium`}>
                  {o.label}
                </span>
                {o.note && (
                  <span
                    className={`block text-sm mt-0.5 ${
                      isSelected ? 'text-white/90' : 'text-stone-500'
                    }`}
                  >
                    {o.note}
                  </span>
                )}
              </div>
              {isSelected && <Check className="w-5 h-5 shrink-0" />}
            </div>
          </button>
        );
      })}
    </div>
  );
}

function LocationStep({ t, draft, set }) {
  const [mode, setMode] = useState(draft.locationMode || null);
  const [region, setRegion] = useState(draft.region || '');
  const [city, setCity] = useState(draft.city || '');
  const [subcity, setSubcity] = useState(draft.subcity || '');
  const [gpsState, setGpsState] = useState(draft.gpsCoords ? 'done' : 'idle');
  const [coords, setCoords] = useState(draft.gpsCoords || null);
  const [manualSaved, setManualSaved] = useState(Boolean(draft.region));

  const requestGps = () => {
    setGpsState('working');
    if (!navigator.geolocation) {
      setGpsState('failed');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextCoords = {
          lat: Math.round(pos.coords.latitude * 1000) / 1000,
          lng: Math.round(pos.coords.longitude * 1000) / 1000,
        };
        setCoords(nextCoords);
        setGpsState('done');
        set('locationMode', 'gps');
        set('gpsCoords', nextCoords);
      },
      (err) => {
        if (err && err.code === 1) setGpsState('denied');
        else setGpsState('failed');
      },
      { timeout: 8000 }
    );
  };

  const pickManual = () => {
    setMode('manual');
    set('locationMode', 'manual');
  };

  const skip = () => {
    setMode('skip');
    set('locationMode', 'skip');
    set('gpsCoords', null);
    set('region', '');
    set('city', '');
    set('subcity', '');
  };

  const saveManual = () => {
    set('region', region);
    set('city', city.trim());
    set('subcity', subcity.trim());
    set('gpsCoords', null);
    setManualSaved(true);
  };

  return (
    <StepShell title={t.locationTitle} hint={t.locationHint}>
      {!mode && (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setMode('gps')}
            className="rounded-card border border-teal/15 bg-white text-left px-5 py-4 text-lg font-medium text-teal-dark hover:border-teal/40 transition-all duration-200 min-h-[54px]"
          >
            {t.gpsOption}
          </button>
          <button
            type="button"
            onClick={pickManual}
            className="rounded-card border border-teal/15 bg-white text-left px-5 py-4 text-lg font-medium text-teal-dark hover:border-teal/40 transition-all duration-200 min-h-[54px]"
          >
            {t.manualOption}
          </button>
          <button
            type="button"
            onClick={skip}
            className="rounded-card border border-stone-200 bg-white text-left px-5 py-4 text-lg font-medium text-stone-600 hover:border-stone-400 transition-all duration-200 min-h-[54px]"
          >
            {t.skip}
          </button>
        </div>
      )}

      {mode === 'gps' && gpsState === 'idle' && (
        <div className="rounded-card bg-gold-light border border-gold/30 p-5 fade-in">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-gold-dark shrink-0 mt-0.5" />
            <div>
              <p className="text-base text-teal-dark leading-relaxed mb-4">{t.gpsConsent}</p>
              <button
                type="button"
                onClick={requestGps}
                className="w-full rounded-full bg-teal py-3 text-base font-semibold text-white hover:bg-teal-dark transition-colors duration-200 min-h-[44px]"
              >
                {t.gpsAllow}
              </button>
              <button
                type="button"
                onClick={pickManual}
                className="mt-2 w-full rounded-full bg-white border border-teal/20 py-2.5 text-sm font-medium text-teal"
              >
                {t.manualOption}
              </button>
            </div>
          </div>
        </div>
      )}

      {mode === 'gps' && gpsState === 'working' && (
        <p className="text-base text-stone-600 fade-in">{t.gpsAllow}…</p>
      )}

      {mode === 'gps' && gpsState === 'done' && coords && (
        <div className="rounded-card bg-teal-light border border-teal/20 p-5 flex items-start gap-3 fade-in">
          <MapPin className="w-5 h-5 text-teal shrink-0 mt-0.5" />
          <p className="text-base text-teal-dark font-medium">
            {coords.lat}°, {coords.lng}°
          </p>
        </div>
      )}

      {mode === 'gps' && (gpsState === 'denied' || gpsState === 'failed') && (
        <div className="space-y-3 fade-in">
          <p className="text-base text-danger">
            {gpsState === 'denied' ? t.gpsDenied : t.gpsFailed}
          </p>
          <button
            type="button"
            onClick={pickManual}
            className="rounded-full bg-teal px-5 py-2.5 text-sm font-semibold text-white"
          >
            {t.manualOption}
          </button>
        </div>
      )}

      {mode === 'manual' && (
        <div className="flex flex-col gap-3 fade-in">
          <select
            value={region}
            onChange={(e) => {
              setRegion(e.target.value);
              setManualSaved(false);
            }}
            className="w-full rounded-card border border-teal/20 bg-white px-4 py-3.5 text-base text-teal-dark outline-none focus:border-teal transition-colors duration-200 min-h-[48px]"
          >
            <option value="">{t.regionLabel}</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {t[r]}
              </option>
            ))}
          </select>
          <input
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setManualSaved(false);
            }}
            placeholder={t.cityLabel}
            maxLength={80}
            className="w-full rounded-card border border-teal/20 bg-white px-4 py-3.5 text-base text-teal-dark outline-none focus:border-teal transition-colors duration-200 min-h-[48px]"
          />
          <input
            value={subcity}
            onChange={(e) => {
              setSubcity(e.target.value);
              setManualSaved(false);
            }}
            placeholder={t.subcityLabel}
            maxLength={80}
            className="w-full rounded-card border border-teal/20 bg-white px-4 py-3.5 text-base text-teal-dark outline-none focus:border-teal transition-colors duration-200 min-h-[48px]"
          />
          <button
            type="button"
            onClick={saveManual}
            disabled={!region}
            className="w-full rounded-full bg-teal py-3.5 text-base font-semibold text-white hover:bg-teal-dark disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200 min-h-[48px]"
          >
            {t.saveArea}
          </button>
          {manualSaved && (
            <p className="text-sm text-teal flex items-center gap-1.5 fade-in">
              <Check className="w-4 h-4" />
              {t.locationSaved}
            </p>
          )}
        </div>
      )}

      {mode === 'skip' && <p className="text-base text-stone-500 fade-in">{t.locationSkipped}</p>}
    </StepShell>
  );
}

function PausedOverlay({ t, stepIndex, total, progress, onResume, onExit, languageSwitcher }) {
  return (
    <div className="min-h-screen flex flex-col fade-in">
      <header className="flex items-center justify-between gap-2 px-4 pt-4">
        <div />
        <div className="flex items-center gap-2">
          {languageSwitcher}
          <ExitButton onExit={onExit} t={t} />
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="w-16 h-16 rounded-full bg-teal-light flex items-center justify-center mb-6">
          <Pause className="w-7 h-7 text-teal" />
        </div>
        <h1 className="text-2xl font-bold text-teal-dark font-ethiopic mb-3">{t.pause}</h1>
        <p className="text-base text-stone-500 leading-relaxed max-w-[300px] mb-2">
          {t.stepOf} {stepIndex + 1} / {total}
        </p>
        <div className="h-1.5 w-48 bg-cream rounded-full overflow-hidden mb-8 border border-teal/10">
          <div
            className="h-full bg-gold transition-all duration-300"
            style={{ width: `${Math.max(progress, 6)}%` }}
          />
        </div>
        <button
          type="button"
          onClick={onResume}
          className="w-full max-w-[300px] rounded-full bg-teal py-4 text-lg font-semibold text-white hover:bg-teal-dark transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <Play className="w-5 h-5" />
          {t.resumeReport}
        </button>
      </div>
    </div>
  );
}

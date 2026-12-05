import { useState } from 'react';
import { Users, ShieldAlert, CheckCircle2, Phone, ArrowLeft } from 'lucide-react';
import ScreenShell from '@/components/ScreenShell';
import BottomBar from '@/components/BottomBar';
import ExitButton from '@/components/ExitButton';
import { generateSecureCaseKey } from '@/services/crypto';
import { saveLocalCaseRecord } from '@/services/evidenceVault';

export default function NeighbourSafeScreen({
  t,
  onNavigate,
  onBackHome,
  onExit,
  languageSwitcher,
}) {
  const [observation, setObservation] = useState('');
  const [certainty, setCertainty] = useState('direct'); // direct | unsure
  const [noNamesConfirmed, setNoNamesConfirmed] = useState(false);
  const [savedKey, setSavedKey] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    if (!observation.trim() || !noNamesConfirmed) {
      setError(t.neighbourValidationError);
      return;
    }
    const now = new Date().toISOString();
    const caseKey = `NS-${generateSecureCaseKey()}`;
    await saveLocalCaseRecord({
      caseKey,
      createdAt: now,
      updatedAt: now,
      status: 'locally_saved',
      consent: 'consentAnonymous',
      reportType: 'bystander_observation',
      notes: `[${certainty}] ${observation.trim()}`,
    });
    setSavedKey(caseKey);
    setObservation('');
  };

  return (
    <ScreenShell
      footer={t.footerNote}
      language={languageSwitcher}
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

      <div className="inline-flex items-center gap-1.5 rounded-full bg-gold-light px-3 py-1 text-[11px] font-semibold text-gold-dark mb-2">
        <Users className="w-3.5 h-3.5" />
        <span>{t.neighbourBadge}</span>
      </div>

      <h1 className="text-2xl font-bold text-teal-dark font-ethiopic mb-1">
        {t.neighbourTitle}
      </h1>
      <p className="text-sm text-stone-600 mb-4 leading-relaxed">{t.neighbourIntro}</p>

      {/* Safety & anti-abuse rules */}
      <div className="rounded-card bg-white border border-teal/15 p-4 mb-4 space-y-2">
        <h2 className="text-sm font-semibold text-teal-dark flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-gold-dark shrink-0" />
          {t.neighbourSafetyRulesTitle}
        </h2>
        <ul className="text-xs text-stone-700 space-y-1.5 list-disc pl-4 leading-relaxed">
          <li>{t.neighbourRule1}</li>
          <li>{t.neighbourRule2}</li>
          <li>{t.neighbourRule3}</li>
          <li>{t.neighbourRule4}</li>
        </ul>
      </div>

      {/* Safe referral actions */}
      <div className="flex gap-2 mb-5">
        <a
          href="tel:7711"
          className="flex-1 rounded-full bg-teal py-2.5 text-center text-xs font-semibold text-white flex items-center justify-center gap-1.5 min-h-[42px]"
        >
          <Phone className="w-3.5 h-3.5" />
          7711
        </a>
        <a
          href="tel:991"
          className="flex-1 rounded-full bg-danger py-2.5 text-center text-xs font-semibold text-white flex items-center justify-center gap-1.5 min-h-[42px]"
        >
          <Phone className="w-3.5 h-3.5" />
          991
        </a>
        <button
          type="button"
          onClick={() => onNavigate('findHelp')}
          className="flex-1 rounded-full bg-white border border-teal/30 py-2.5 text-xs font-semibold text-teal min-h-[42px]"
        >
          {t.findHelp}
        </button>
      </div>

      {/* Local observation reflection draft */}
      <form
        onSubmit={(e) => void handleSave(e)}
        className="rounded-card bg-white border border-teal/15 p-4 space-y-3"
      >
        <label className="block text-sm font-medium text-teal-dark">
          {t.neighbourObsLabel}
        </label>
        <textarea
          rows={3}
          value={observation}
          onChange={(e) => setObservation(e.target.value)}
          placeholder={t.neighbourObsPlaceholder}
          maxLength={1000}
          className="w-full rounded-card border border-teal/20 p-3 text-sm outline-none focus:border-teal"
        />

        <div>
          <p className="text-xs font-medium text-stone-600 mb-1.5">
            {t.neighbourAssumptionLabel}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCertainty('direct')}
              className={`flex-1 rounded-full py-2 px-3 text-xs font-medium border ${
                certainty === 'direct'
                  ? 'bg-teal text-white border-teal'
                  : 'bg-cream text-teal-dark border-teal/15'
              }`}
            >
              {t.neighbourDirectLabel}
            </button>
            <button
              type="button"
              onClick={() => setCertainty('unsure')}
              className={`flex-1 rounded-full py-2 px-3 text-xs font-medium border ${
                certainty === 'unsure'
                  ? 'bg-teal text-white border-teal'
                  : 'bg-cream text-teal-dark border-teal/15'
              }`}
            >
              {t.neighbourUnsureLabel}
            </button>
          </div>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-stone-700 cursor-pointer">
          <input
            type="checkbox"
            checked={noNamesConfirmed}
            onChange={(e) => setNoNamesConfirmed(e.target.checked)}
            className="mt-0.5 accent-teal"
          />
          <span>{t.neighbourRule1}</span>
        </label>

        {error && <p className="text-xs text-danger">{error}</p>}

        <button
          type="submit"
          className="w-full rounded-full bg-teal py-3 text-sm font-semibold text-white hover:bg-teal-dark min-h-[44px]"
        >
          {t.neighbourSaveDraft}
        </button>

        {savedKey && (
          <div className="rounded-card bg-teal-light p-3 text-xs text-teal-dark flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal shrink-0" />
            <span>
              {t.neighbourSavedLocalMsg} ({savedKey})
            </span>
          </div>
        )}
      </form>

      <p className="text-xs text-stone-500 mt-4 leading-relaxed bg-gold-light/60 border border-gold/25 rounded-card p-3">
        {t.neighbourDemoNotice}
      </p>
    </ScreenShell>
  );
}

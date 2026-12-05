import { useEffect, useState } from 'react';
import { UserRound, KeyRound, ShieldCheck, Fingerprint, Lock } from 'lucide-react';
import ScreenShell from '@/components/ScreenShell';
import ExitButton from '@/components/ExitButton';
import PrivacyBadge from '@/components/PrivacyBadge';
import BottomBar from '@/components/BottomBar';
import PWAInstallButton from '@/components/PWAInstallButton';
import { findLocalCaseByKey } from '@/services/evidenceVault';
import {
  checkWebAuthnSupport,
  clearCustomAccessPin,
  getAccessConfig,
  registerLocalBiometricGate,
  removeLocalBiometricGate,
  setCustomAccessPin,
} from '@/services/accessProtection';

export default function AccessScreen({
  t,
  onGuest,
  onOpenLocalCase,
  onExit,
  languageSwitcher,
}) {
  const [mode, setMode] = useState('choose'); // choose | caseKey | settings
  const [caseKeyInput, setCaseKeyInput] = useState('');
  const [lookupError, setLookupError] = useState('');

  // Access Settings state
  const [config, setConfig] = useState(null);
  const [webAuthnStatus, setWebAuthnStatus] = useState(null);
  const [newPin, setNewPin] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');
  const [settingsErr, setSettingsErr] = useState('');

  const refreshAccessSettings = async () => {
    const [cfg, wa] = await Promise.all([getAccessConfig(), checkWebAuthnSupport()]);
    setConfig(cfg);
    setWebAuthnStatus(wa);
  };

  useEffect(() => {
    if (mode === 'settings') {
      void refreshAccessSettings();
    }
  }, [mode]);

  const handleLookup = async (e) => {
    e.preventDefault();
    setLookupError('');
    const found = await findLocalCaseByKey(caseKeyInput);
    if (!found) {
      setLookupError(t.caseKeyNotFound);
      return;
    }
    onOpenLocalCase(found);
  };

  const handleSavePin = async (e) => {
    e.preventDefault();
    setSettingsErr('');
    setSettingsMsg('');
    try {
      await setCustomAccessPin(newPin);
      setNewPin('');
      setSettingsMsg(t.pinSavedMsg);
      await refreshAccessSettings();
    } catch (err) {
      setSettingsErr(err instanceof Error ? err.message : 'Invalid PIN');
    }
  };

  const handleRemovePin = async () => {
    setSettingsErr('');
    setSettingsMsg('');
    await clearCustomAccessPin();
    setSettingsMsg(t.pinRemovedMsg);
    await refreshAccessSettings();
  };

  const handleEnableBio = async () => {
    setSettingsErr('');
    setSettingsMsg('');
    try {
      await registerLocalBiometricGate();
      await refreshAccessSettings();
    } catch (err) {
      setSettingsErr(err instanceof Error ? err.message : t.biometricUnsupported);
    }
  };

  const handleRemoveBio = async () => {
    setSettingsErr('');
    setSettingsMsg('');
    await removeLocalBiometricGate();
    await refreshAccessSettings();
  };

  return (
    <ScreenShell
      footer={t.footerNote}
      language={languageSwitcher}
      privacy={<PrivacyBadge t={t} />}
      topRight={<ExitButton onExit={onExit} t={t} />}
      bottom={<BottomBar t={t} />}
    >
      {mode === 'choose' && (
        <div className="flex flex-col gap-4 fade-in">
          <div className="text-center mb-4 mt-2">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-teal-light flex items-center justify-center">
              <UserRound className="w-8 h-8 text-teal" />
            </div>
            <h1 className="text-2xl font-bold text-teal-dark font-ethiopic mb-2">
              {t.appTitle}
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed max-w-[320px] mx-auto">
              {t.guestNote}
            </p>
          </div>

          <button
            type="button"
            onClick={onGuest}
            className="w-full rounded-full bg-teal py-4 text-lg font-semibold text-white hover:bg-teal-dark transition-colors duration-200 min-h-[52px]"
          >
            {t.continueAsGuest}
          </button>

          <button
            type="button"
            onClick={() => setMode('caseKey')}
            className="w-full rounded-full bg-white border border-teal/25 py-3.5 text-base font-medium text-teal hover:bg-teal-light transition-colors duration-200 flex items-center justify-center gap-2 min-h-[48px]"
          >
            <KeyRound className="w-4 h-4" />
            {t.openByCaseKey}
          </button>

          <button
            type="button"
            onClick={() => setMode('settings')}
            className="w-full rounded-full bg-white border border-stone-200 py-3 text-sm font-medium text-stone-600 hover:border-teal/30 hover:text-teal transition-colors duration-200 flex items-center justify-center gap-2 min-h-[44px]"
          >
            <ShieldCheck className="w-4 h-4" />
            {t.accessSettings}
          </button>

          <div className="pt-2">
            <PWAInstallButton
              installLabel={t.installApp}
              iosButtonLabel={t.installIosBtn}
              iosTitle={t.installIosTitle}
              iosSteps={t.installIosSteps}
              closeLabel={t.close}
            />
          </div>
        </div>
      )}

      {mode === 'caseKey' && (
        <form onSubmit={(e) => void handleLookup(e)} className="flex flex-col fade-in">
          <h1 className="text-2xl font-bold text-teal-dark font-ethiopic text-center mb-3 mt-2">
            {t.caseKeyLookupTitle}
          </h1>
          <p className="text-sm text-stone-600 text-center mb-6 leading-relaxed">
            {t.caseKeyLookupNote}
          </p>

          <input
            type="text"
            value={caseKeyInput}
            onChange={(e) => {
              setCaseKeyInput(e.target.value.toUpperCase());
              setLookupError('');
            }}
            placeholder={t.caseKeyPlaceholder}
            maxLength={24}
            className="w-full rounded-card border border-teal/25 bg-white px-4 py-3.5 text-center text-lg font-semibold tracking-wider text-teal-dark outline-none focus:border-teal mb-2"
          />

          <p className="text-sm text-danger min-h-5 mb-3 text-center">{lookupError}</p>

          <button
            type="submit"
            disabled={!caseKeyInput.trim()}
            className="w-full rounded-full bg-teal py-4 text-base font-semibold text-white hover:bg-teal-dark disabled:opacity-40 min-h-[48px]"
          >
            {t.openByCaseKey}
          </button>

          <button
            type="button"
            onClick={() => setMode('choose')}
            className="mt-6 text-sm font-medium text-stone-500 hover:text-teal"
          >
            ← {t.back}
          </button>
        </form>
      )}

      {mode === 'settings' && (
        <div className="flex flex-col gap-4 fade-in">
          <h1 className="text-xl font-bold text-teal-dark font-ethiopic mt-2">
            {t.accessSettingsTitle}
          </h1>

          <div className="rounded-card bg-white border border-teal/15 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-teal" />
              <h2 className="text-base font-semibold text-teal-dark">{t.pinSettingsTitle}</h2>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">{t.pinSettingsDesc}</p>
            <form onSubmit={(e) => void handleSavePin(e)} className="flex gap-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={8}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                placeholder={t.pinInputLabel}
                className="flex-1 rounded-card border border-teal/20 px-3 py-2.5 text-sm outline-none focus:border-teal"
              />
              <button
                type="submit"
                disabled={newPin.length < 4}
                className="rounded-full bg-teal px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                {t.savePinBtn}
              </button>
            </form>
            {config?.pinHashRecord && (
              <button
                type="button"
                onClick={() => void handleRemovePin()}
                className="text-xs font-medium text-danger underline"
              >
                {t.removePinBtn}
              </button>
            )}
          </div>

          <div className="rounded-card bg-white border border-teal/15 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-teal" />
              <h2 className="text-base font-semibold text-teal-dark">{t.biometricTitle}</h2>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">{t.biometricDesc}</p>
            {webAuthnStatus?.supported && webAuthnStatus?.platformAuthenticatorAvailable ? (
              config?.webAuthnCredentialId ? (
                <button
                  type="button"
                  onClick={() => void handleRemoveBio()}
                  className="rounded-full border border-danger/40 px-4 py-2 text-xs font-semibold text-danger"
                >
                  {t.biometricRemoveBtn}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleEnableBio()}
                  className="rounded-full bg-teal-light border border-teal/25 px-4 py-2.5 text-xs font-semibold text-teal-dark"
                >
                  {t.biometricEnableBtn}
                </button>
              )
            ) : (
              <p className="text-xs text-stone-500 bg-cream rounded-card p-3">
                {webAuthnStatus?.reason || t.biometricUnsupported}
              </p>
            )}
          </div>

          {settingsMsg && <p className="text-xs font-medium text-teal">{settingsMsg}</p>}
          {settingsErr && <p className="text-xs font-medium text-danger">{settingsErr}</p>}

          <button
            type="button"
            onClick={() => setMode('choose')}
            className="mt-2 text-sm font-medium text-stone-500 hover:text-teal text-left"
          >
            ← {t.back}
          </button>
        </div>
      )}
    </ScreenShell>
  );
}

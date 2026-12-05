import { useState, useRef, useEffect } from 'react';
import { Fingerprint, ShieldAlert, Lock } from 'lucide-react';
import { usePuzzle, PuzzleBoard } from '@/components/PuzzleGame';
import {
  getAccessConfig,
  verifyCustomAccessPin,
  verifyLocalBiometricGate,
} from '@/services/accessProtection';

// Neutral Number Puzzle screen. Long-pressing the title for 1.2s opens the entry prompt.
// No hardcoded PINs exist anywhere in the codebase.
export default function DecoyScreen({ t, onEnterApp }) {
  const { tiles, blank, moves, won, move, reset } = usePuzzle();
  const [progress, setProgress] = useState(0);
  const [showEntry, setShowEntry] = useState(false);
  const timerRef = useRef(null);
  const unlockedRef = useRef(false);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startHold = () => {
    if (timerRef.current || showEntry) return;
    const started = Date.now();
    timerRef.current = setInterval(() => {
      const pct = Math.min((Date.now() - started) / 1200, 1) * 100;
      setProgress(pct);
      if (pct >= 100 && !unlockedRef.current) {
        unlockedRef.current = true;
        clearInterval(timerRef.current);
        timerRef.current = null;
        setShowEntry(true);
      }
    }, 40);
  };

  const stopHold = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setProgress(0);
  };

  return (
    <div className="min-h-screen flex flex-col px-4 py-6 fade-in">
      <div className="text-center mb-5 select-none">
        <h1
          className="text-2xl font-bold text-teal-dark cursor-pointer font-ethiopic inline-block px-3 py-1"
          onTouchStart={startHold}
          onTouchEnd={stopHold}
          onMouseDown={startHold}
          onMouseUp={stopHold}
          onMouseLeave={stopHold}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.shiftKey) {
              setShowEntry(true);
            }
          }}
          tabIndex={0}
        >
          {t.decoyTitle}
        </h1>
        <div className="h-1 w-24 mx-auto mt-1 bg-cream rounded-full overflow-hidden">
          <div
            className="h-full bg-gold transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-sm text-stone-500 mt-2">{t.decoySubtitle}</p>
      </div>

      <div className="flex items-center justify-between mb-3 px-1">
        <span className="text-sm font-medium text-stone-500">
          {t.moves}: {moves}
        </span>
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-white border border-teal/20 px-4 py-1.5 text-sm font-medium text-teal hover:bg-teal-light transition-colors duration-200 min-h-[38px]"
        >
          {t.newGame}
        </button>
      </div>

      <div className="bg-white rounded-card border border-teal/10 p-3 shadow-sm">
        <PuzzleBoard tiles={tiles} blank={blank} onMove={move} />
      </div>

      <p className="text-center text-xs text-stone-400 mt-4">{t.decoyHint}</p>

      {won && (
        <p className="text-center text-base font-semibold text-gold-dark mt-3 fade-in">
          {t.youWin}
        </p>
      )}

      {showEntry && (
        <EntryModal
          t={t}
          onClose={() => {
            setShowEntry(false);
            unlockedRef.current = false;
          }}
          onSuccess={onEnterApp}
        />
      )}
    </div>
  );
}

function EntryModal({ t, onClose, onSuccess }) {
  const [config, setConfig] = useState(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    void getAccessConfig().then(setConfig);
  }, []);

  const hasCustomPin = Boolean(config?.pinHashRecord);
  const hasBiometric = Boolean(config?.webAuthnCredentialId);

  const submitPin = async () => {
    if (pin.length < 4 || checking) return;
    setChecking(true);
    setError('');
    try {
      const ok = await verifyCustomAccessPin(pin);
      if (ok) {
        onSuccess();
      } else {
        setError(t.pinWrong);
        setPin('');
      }
    } finally {
      setChecking(false);
    }
  };

  const tryBiometric = async () => {
    setError('');
    try {
      const ok = await verifyLocalBiometricGate();
      if (ok) {
        onSuccess();
      } else {
        setError(t.entryBiometricFailed);
      }
    } catch {
      setError(t.entryBiometricFailed);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 px-4 fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[340px] rounded-card bg-white p-6 shadow-xl fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {!config ? (
          <p className="text-center text-sm text-stone-500 py-6">…</p>
        ) : !hasCustomPin && !hasBiometric ? (
          <div>
            <div className="flex items-center justify-center gap-2 mb-3">
              <Lock className="w-5 h-5 text-teal" />
              <h2 className="text-lg font-bold text-teal-dark">{t.entryPromptTitle}</h2>
            </div>
            <p className="text-sm text-stone-600 leading-relaxed mb-4">{t.entryNoPinNote}</p>
            <div className="rounded-card bg-gold-light/70 border border-gold/30 p-3 text-xs text-teal-dark leading-relaxed mb-5 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-gold-dark shrink-0 mt-0.5" />
              <span>{t.entryDiscretionWarning}</span>
            </div>
            <button
              type="button"
              onClick={onSuccess}
              className="w-full rounded-full bg-teal py-3.5 text-base font-semibold text-white hover:bg-teal-dark transition-colors mb-2 min-h-[48px]"
            >
              {t.entryEnterButton}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-full bg-white border border-stone-200 py-2.5 text-sm font-medium text-stone-600"
            >
              {t.cancel}
            </button>
          </div>
        ) : (
          <div>
            <p className="text-center text-base font-semibold text-teal-dark mb-3">
              {hasCustomPin ? t.pinPrompt : t.entryPromptTitle}
            </p>

            {hasCustomPin && (
              <>
                <div className="flex justify-center gap-2 mb-2">
                  {Array.from({ length: Math.max(4, pin.length) }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-3.5 h-3.5 rounded-full border-2 ${
                        error
                          ? 'border-danger bg-danger'
                          : pin.length > i
                            ? 'border-teal bg-teal'
                            : 'border-stone-300'
                      }`}
                    />
                  ))}
                </div>

                <p className="text-center text-xs text-danger min-h-4 mb-2">{error}</p>

                <div className="grid grid-cols-3 gap-2.5 mb-3">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                    <button
                      type="button"
                      key={d}
                      onClick={() => pin.length < 8 && setPin((p) => p + String(d))}
                      className="h-12 rounded-xl bg-cream text-lg font-semibold text-teal-dark hover:bg-teal-light active:scale-95 transition-all"
                    >
                      {d}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPin((p) => p.slice(0, -1))}
                    className="h-12 rounded-xl bg-cream text-base font-medium text-stone-600 hover:bg-teal-light"
                    aria-label="Backspace"
                  >
                    ⌫
                  </button>
                  <button
                    type="button"
                    onClick={() => pin.length < 8 && setPin((p) => p + '0')}
                    className="h-12 rounded-xl bg-cream text-lg font-semibold text-teal-dark hover:bg-teal-light"
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={() => void submitPin()}
                    disabled={pin.length < 4 || checking}
                    className="h-12 rounded-xl bg-teal text-sm font-semibold text-white disabled:opacity-40"
                  >
                    OK
                  </button>
                </div>
              </>
            )}

            {hasBiometric && (
              <button
                type="button"
                onClick={() => void tryBiometric()}
                className="w-full rounded-full bg-teal-light border border-teal/25 py-3 text-sm font-semibold text-teal-dark flex items-center justify-center gap-2 mb-2 min-h-[44px]"
              >
                <Fingerprint className="w-4 h-4" />
                {t.entryBiometricButton}
              </button>
            )}

            {!hasCustomPin && error && (
              <p className="text-center text-xs text-danger mb-2">{error}</p>
            )}

            <p className="text-[11px] text-stone-500 leading-relaxed text-center mt-2">
              {t.entryDiscretionWarning}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

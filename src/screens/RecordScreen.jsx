import { useState, useEffect, useRef } from 'react';
import {
  Mic,
  Pause,
  Play,
  Square,
  Lock,
  Unlock,
  Upload,
  Camera,
  Video,
  FileText,
  Trash2,
  Download,
  Eye,
  ShieldAlert,
  CheckCircle2,
  ArrowLeft,
  HardDrive,
} from 'lucide-react';
import ScreenShell from '@/components/ScreenShell';
import BottomBar from '@/components/BottomBar';
import ExitButton from '@/components/ExitButton';
import PrivacyBadge from '@/components/PrivacyBadge';
import {
  checkStorageEstimate,
  countStoredEvidenceItems,
  deleteEvidenceItem,
  getEncryptedEvidenceEnvelope,
  hasVaultInitialized,
  initializeVault,
  listEvidenceItems,
  loadEvidenceBlob,
  saveEvidenceItem,
  validateEvidenceFile,
  verifyVaultPassphrase,
} from '@/services/evidenceVault';

function pickSupportedAudioMime() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
  for (const type of candidates) {
    if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return '';
}

function fmtTime(s) {
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function fmtBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function RecordScreen({
  t,
  vaultPassphrase,
  setVaultPassphrase,
  defaultCaseKey,
  onBackHome,
  onExit,
  languageSwitcher,
}) {
  const [vaultExists, setVaultExists] = useState(null);
  const [passInput, setPassInput] = useState('');
  const [passConfirm, setPassConfirm] = useState('');
  const [authError, setAuthError] = useState('');
  const [items, setItems] = useState([]);
  const [storedCount, setStoredCount] = useState(0);
  const [storageInfo, setStorageInfo] = useState(null);

  // Audio recording state (real MediaRecorder)
  const [recState, setRecState] = useState('idle'); // idle | recording | paused | preview
  const [recSeconds, setRecSeconds] = useState(0);
  const [recError, setRecError] = useState('');
  const [pendingAudio, setPendingAudio] = useState(null); // { blob, url, mimeType, duration }
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  // Notes & file state
  const [caseTag, setCaseTag] = useState(defaultCaseKey || '');
  const [noteText, setNoteText] = useState('');
  const [actionStatus, setActionStatus] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  // Decrypted preview state
  const [previewItem, setPreviewItem] = useState(null); // { id, url, text, metadata, integrityOk }

  const mediaSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  const refreshMeta = async () => {
    const [exists, count, storage] = await Promise.all([
      hasVaultInitialized(),
      countStoredEvidenceItems(),
      checkStorageEstimate(),
    ]);
    setVaultExists(exists);
    setStoredCount(count);
    setStorageInfo(storage);
  };

  const refreshItems = async (pass) => {
    if (!pass) {
      setItems([]);
      return;
    }
    const list = await listEvidenceItems(pass);
    setItems(list);
    await refreshMeta();
  };

  useEffect(() => {
    void refreshMeta();
    if (vaultPassphrase) {
      void refreshItems(vaultPassphrase);
    }
    return () => {
      clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      if (pendingAudio?.url) URL.revokeObjectURL(pendingAudio.url);
    };
  }, [pendingAudio]);

  useEffect(() => {
    return () => {
      if (previewItem?.url) URL.revokeObjectURL(previewItem.url);
    };
  }, [previewItem]);

  const handleUnlockOrCreate = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (passInput.length < 6) {
      setAuthError(t.vaultPassMismatch);
      return;
    }
    try {
      if (!vaultExists) {
        if (passInput !== passConfirm) {
          setAuthError(t.vaultPassMismatch);
          return;
        }
        await initializeVault(passInput);
        setVaultExists(true);
      } else {
        const ok = await verifyVaultPassphrase(passInput);
        if (!ok) {
          setAuthError(t.vaultWrongPass);
          return;
        }
      }
      setVaultPassphrase(passInput);
      await refreshItems(passInput);
      setPassInput('');
      setPassConfirm('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : t.vaultWrongPass);
    }
  };

  const lockVault = () => {
    setVaultPassphrase('');
    setItems([]);
    setPreviewItem(null);
  };

  const startRecording = async () => {
    setRecError('');
    setActionStatus('');
    if (!mediaSupported) {
      setRecError(t.micUnsupported);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = pickSupportedAudioMime();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        clearInterval(timerRef.current);
        stream.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
        const actualMime = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: actualMime });
        if (blob.size === 0) {
          setRecState('idle');
          setRecError(t.recordingEmptyMsg);
          return;
        }
        const url = URL.createObjectURL(blob);
        setPendingAudio({ blob, url, mimeType: actualMime, duration: recSeconds });
        setRecState('preview');
      };

      setRecSeconds(0);
      recorder.start(500);
      setRecState('recording');
      timerRef.current = setInterval(() => {
        setRecSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      if (
        err &&
        typeof err === 'object' &&
        'name' in err &&
        (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')
      ) {
        setRecError(t.micDenied);
      } else {
        setRecError(err instanceof Error ? err.message : t.micUnsupported);
      }
      setRecState('idle');
    }
  };

  const pauseRecording = () => {
    const rec = recorderRef.current;
    if (rec && rec.state === 'recording' && typeof rec.pause === 'function') {
      rec.pause();
      clearInterval(timerRef.current);
      setRecState('paused');
    }
  };

  const resumeRecording = () => {
    const rec = recorderRef.current;
    if (rec && rec.state === 'paused' && typeof rec.resume === 'function') {
      rec.resume();
      timerRef.current = setInterval(() => {
        setRecSeconds((s) => s + 1);
      }, 1000);
      setRecState('recording');
    }
  };

  const stopRecording = () => {
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') {
      rec.stop();
    }
  };

  const discardAudio = () => {
    if (pendingAudio?.url) URL.revokeObjectURL(pendingAudio.url);
    setPendingAudio(null);
    setRecState('idle');
    setRecSeconds(0);
  };

  const saveRecordedAudio = async () => {
    if (!pendingAudio || !vaultPassphrase) return;
    setBusy(true);
    setActionError('');
    setActionStatus('');
    try {
      const buf = await pendingAudio.blob.arrayBuffer();
      const ext = pendingAudio.mimeType.includes('mp4')
        ? 'm4a'
        : pendingAudio.mimeType.includes('ogg')
          ? 'ogg'
          : 'webm';
      await saveEvidenceItem(
        {
          bytes: new Uint8Array(buf),
          originalFilename: `biruh-audio-${new Date().toISOString().replace(/[:.]/g, '-')}.${ext}`,
          mimeType: pendingAudio.mimeType,
          kind: 'audio',
          captureMethod: 'microphone_recording',
          durationSeconds: pendingAudio.duration,
          caseKey: caseTag,
        },
        vaultPassphrase
      );
      discardAudio();
      await refreshItems(vaultPassphrase);
      setActionStatus(t.audioSavedMsg);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t.audioSaveFailed);
    } finally {
      setBusy(false);
    }
  };

  const handleFilePicked = async (e, kind, captureMethod) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !vaultPassphrase) return;

    setActionError('');
    setActionStatus('');
    const validation = validateEvidenceFile(file);
    if (!validation.ok) {
      setActionError(validation.reason || t.fileSaveFailed);
      return;
    }

    setBusy(true);
    try {
      const buf = await file.arrayBuffer();
      const inferredKind =
        kind ||
        (file.type.startsWith('image/')
          ? 'photo'
          : file.type.startsWith('video/')
            ? 'video'
            : file.type.startsWith('audio/')
              ? 'audio'
              : 'document');
      await saveEvidenceItem(
        {
          bytes: new Uint8Array(buf),
          originalFilename: file.name,
          mimeType: file.type || 'application/octet-stream',
          kind: inferredKind,
          captureMethod,
          caseKey: caseTag,
        },
        vaultPassphrase
      );
      await refreshItems(vaultPassphrase);
      setActionStatus(`${t.fileSavedMsg} ${file.name}`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t.fileSaveFailed);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim() || !vaultPassphrase) return;
    setBusy(true);
    setActionError('');
    setActionStatus('');
    try {
      const bytes = new TextEncoder().encode(noteText.trim());
      await saveEvidenceItem(
        {
          bytes,
          originalFilename: `incident-note-${new Date().toISOString().slice(0, 10)}.txt`,
          mimeType: 'text/plain;charset=utf-8',
          kind: 'note',
          captureMethod: 'incident_note',
          note: noteText.trim().slice(0, 120),
          caseKey: caseTag,
        },
        vaultPassphrase
      );
      setNoteText('');
      await refreshItems(vaultPassphrase);
      setActionStatus(t.noteSavedMsg);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t.noteSaveFailed);
    } finally {
      setBusy(false);
    }
  };

  const handlePreview = async (item) => {
    if (!vaultPassphrase) return;
    setActionError('');
    try {
      const { blob, metadata, integrityOk } = await loadEvidenceBlob(item.id, vaultPassphrase);
      if (previewItem?.url) URL.revokeObjectURL(previewItem.url);
      let text = null;
      let url = null;
      if (metadata.mimeType.startsWith('text/')) {
        text = await blob.text();
      } else {
        url = URL.createObjectURL(blob);
      }
      setPreviewItem({ id: item.id, url, text, metadata, integrityOk });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t.decryptFailedMsg);
    }
  };

  const handleExportDecrypted = async (item) => {
    if (!vaultPassphrase) return;
    const { blob, metadata } = await loadEvidenceBlob(item.id, vaultPassphrase);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = metadata.originalFilename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportEncrypted = async (item) => {
    const envelope = await getEncryptedEvidenceEnvelope(item.id);
    if (!envelope) return;
    const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `biruh-encrypted-${item.id.slice(0, 8)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDelete = async (id) => {
    await deleteEvidenceItem(id);
    if (previewItem?.id === id) setPreviewItem(null);
    await refreshItems(vaultPassphrase);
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

      <div className="flex items-center justify-between gap-2 mb-1">
        <h1 className="text-2xl font-bold text-teal-dark font-ethiopic">{t.recordTitle}</h1>
        {vaultPassphrase && (
          <button
            type="button"
            onClick={lockVault}
            className="rounded-full bg-white border border-teal/25 px-3 py-1.5 text-xs font-medium text-teal flex items-center gap-1"
          >
            <Lock className="w-3.5 h-3.5" />
            {t.vaultLockBtn}
          </button>
        )}
      </div>
      <p className="text-sm text-stone-600 mb-4 leading-relaxed">{t.recordHint}</p>

      {storageInfo?.supported && (
        <div className="rounded-card bg-white border border-teal/10 px-3.5 py-2.5 mb-4 text-xs text-stone-600 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-teal" />
            {t.storageAvailable}: {fmtBytes(storageInfo.availableBytes)} {t.storageFreeLabel}
          </span>
          <span>
            {storedCount} {t.encryptedCountLabel}
          </span>
        </div>
      )}

      {!vaultPassphrase ? (
        <div className="space-y-4">
          <form
            onSubmit={(e) => void handleUnlockOrCreate(e)}
            className="rounded-card bg-white border border-teal/15 p-5 space-y-3"
          >
            <div className="flex items-center gap-2">
              <Unlock className="w-5 h-5 text-teal" />
              <h2 className="text-base font-semibold text-teal-dark">
                {vaultExists === false ? t.vaultCreateTitle : t.vaultLockedTitle}
              </h2>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              {vaultExists === false ? t.vaultCreateNote : t.vaultUnlockNote}
            </p>
            <input
              type="password"
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              placeholder={t.vaultPassphraseLabel}
              className="w-full rounded-card border border-teal/20 px-4 py-3 text-sm outline-none focus:border-teal"
            />
            {vaultExists === false && (
              <input
                type="password"
                value={passConfirm}
                onChange={(e) => setPassConfirm(e.target.value)}
                placeholder={t.vaultPassphraseConfirm}
                className="w-full rounded-card border border-teal/20 px-4 py-3 text-sm outline-none focus:border-teal"
              />
            )}
            {authError && <p className="text-xs text-danger font-medium">{authError}</p>}
            <button
              type="submit"
              className="w-full rounded-full bg-teal py-3.5 text-sm font-semibold text-white hover:bg-teal-dark min-h-[46px]"
            >
              {vaultExists === false ? t.vaultCreateBtn : t.vaultUnlockBtn}
            </button>
          </form>

          <div className="rounded-card bg-gold-light/70 border border-gold/30 p-4 text-xs text-teal-dark leading-relaxed flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-gold-dark shrink-0 mt-0.5" />
            <span>{t.vaultDisclaimer}</span>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Case Tag */}
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">
              {t.caseTagLabel}
            </label>
            <input
              type="text"
              value={caseTag}
              onChange={(e) => setCaseTag(e.target.value.toUpperCase())}
              placeholder="XXXX-XXXX-XXXX"
              maxLength={24}
              className="w-full rounded-card border border-teal/20 bg-white px-3.5 py-2.5 text-sm text-teal-dark outline-none focus:border-teal"
            />
          </div>

          {/* Genuine Audio Recording */}
          <section className="rounded-card bg-white border border-teal/15 p-4 space-y-3">
            {recState === 'idle' && (
              <button
                type="button"
                onClick={() => void startRecording()}
                disabled={!mediaSupported}
                className="w-full rounded-card border-2 border-dashed border-teal/30 bg-teal-light/40 py-6 flex flex-col items-center gap-2 hover:border-teal/60 disabled:opacity-50"
              >
                <div className="w-12 h-12 rounded-full bg-teal flex items-center justify-center">
                  <Mic className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-semibold text-teal-dark">{t.startRecording}</span>
              </button>
            )}

            {(recState === 'recording' || recState === 'paused') && (
              <div className="rounded-card bg-danger/10 border border-danger/30 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-danger font-semibold text-sm">
                    <span
                      className={`w-3 h-3 rounded-full bg-danger ${
                        recState === 'recording' ? 'animate-pulse' : ''
                      }`}
                    />
                    <span>{recState === 'recording' ? t.recordingIndicator : t.recordingPaused}</span>
                  </div>
                  <span className="font-mono text-base font-bold text-teal-dark">
                    {fmtTime(recSeconds)}
                  </span>
                </div>
                <div className="flex gap-2">
                  {recState === 'recording' ? (
                    <button
                      type="button"
                      onClick={pauseRecording}
                      className="flex-1 rounded-full bg-white border border-teal/25 py-2.5 text-sm font-medium text-teal flex items-center justify-center gap-1.5 min-h-[44px]"
                    >
                      <Pause className="w-4 h-4" />
                      {t.pauseRecording}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={resumeRecording}
                      className="flex-1 rounded-full bg-white border border-teal/25 py-2.5 text-sm font-medium text-teal flex items-center justify-center gap-1.5 min-h-[44px]"
                    >
                      <Play className="w-4 h-4" />
                      {t.resumeRecording}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="flex-1 rounded-full bg-danger py-2.5 text-sm font-semibold text-white flex items-center justify-center gap-1.5 min-h-[44px]"
                  >
                    <Square className="w-4 h-4" />
                    {t.stopRecording}
                  </button>
                </div>
              </div>
            )}

            {recState === 'preview' && pendingAudio && (
              <div className="space-y-3 bg-teal-light/40 rounded-card p-3.5 border border-teal/20">
                <p className="text-xs font-semibold text-teal-dark">
                  {t.previewBeforeSave} ({fmtTime(pendingAudio.duration)})
                </p>
                <audio controls src={pendingAudio.url} className="w-full" />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void saveRecordedAudio()}
                    className="flex-1 rounded-full bg-teal py-2.5 text-xs font-semibold text-white min-h-[42px]"
                  >
                    {t.saveToVault}
                  </button>
                  <button
                    type="button"
                    onClick={discardAudio}
                    className="rounded-full bg-white border border-stone-300 px-4 py-2.5 text-xs font-medium text-stone-600 min-h-[42px]"
                  >
                    {t.discardPreview}
                  </button>
                </div>
              </div>
            )}

            {!mediaSupported && !recError && (
              <p className="text-xs text-stone-500">{t.micUnsupported}</p>
            )}
            {recError && <p className="text-xs text-danger font-medium">{recError}</p>}
          </section>

          {/* Photos, Videos, Screenshots & Documents */}
          <section className="rounded-card bg-white border border-teal/15 p-4 space-y-2.5">
            <h2 className="text-sm font-semibold text-teal-dark">{t.attachFileTitle}</h2>
            <div className="grid grid-cols-2 gap-2">
              <label className="cursor-pointer rounded-card border border-teal/20 bg-cream px-3 py-3 text-xs font-medium text-teal-dark flex items-center justify-center gap-1.5 hover:bg-teal-light min-h-[44px]">
                <Camera className="w-4 h-4 text-teal shrink-0" />
                <span>{t.takePhotoBtn}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => void handleFilePicked(e, 'photo', 'camera_capture')}
                />
              </label>

              <label className="cursor-pointer rounded-card border border-teal/20 bg-cream px-3 py-3 text-xs font-medium text-teal-dark flex items-center justify-center gap-1.5 hover:bg-teal-light min-h-[44px]">
                <Video className="w-4 h-4 text-teal shrink-0" />
                <span>{t.recordVideoBtn}</span>
                <input
                  type="file"
                  accept="video/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => void handleFilePicked(e, 'video', 'camera_capture')}
                />
              </label>
            </div>

            <label className="cursor-pointer w-full rounded-card border border-teal/25 bg-white px-4 py-3 text-xs font-semibold text-teal flex items-center justify-center gap-2 hover:bg-teal-light min-h-[44px]">
              <Upload className="w-4 h-4 shrink-0" />
              <span>{t.chooseFileBtn}</span>
              <input
                type="file"
                accept="image/*,audio/*,video/*,application/pdf,text/plain"
                className="hidden"
                onChange={(e) => void handleFilePicked(e, null, 'file_picker')}
              />
            </label>
          </section>

          {/* Incident Note */}
          <form
            onSubmit={(e) => void handleSaveNote(e)}
            className="rounded-card bg-white border border-teal/15 p-4 space-y-2.5"
          >
            <h2 className="text-sm font-semibold text-teal-dark flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-teal" />
              {t.addNoteTitle}
            </h2>
            <textarea
              rows={3}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder={t.notePlaceholder}
              maxLength={4000}
              className="w-full rounded-card border border-teal/20 p-3 text-sm outline-none focus:border-teal"
            />
            <button
              type="submit"
              disabled={!noteText.trim() || busy}
              className="w-full rounded-full bg-teal py-2.5 text-xs font-semibold text-white disabled:opacity-40 min-h-[42px]"
            >
              {t.saveNoteBtn}
            </button>
          </form>

          {actionStatus && (
            <div className="rounded-card bg-teal-light border border-teal/20 p-3 text-xs text-teal-dark flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal shrink-0" />
              <span>{actionStatus}</span>
            </div>
          )}
          {actionError && (
            <div className="rounded-card bg-danger/10 border border-danger/30 p-3 text-xs text-danger">
              {actionError}
            </div>
          )}

          {/* Decrypted Preview Modal / Inline */}
          {previewItem && (
            <div className="rounded-card bg-white border-2 border-teal p-4 space-y-2.5 fade-in">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-teal-dark truncate">
                  {previewItem.metadata.originalFilename}
                </p>
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                    previewItem.integrityOk
                      ? 'bg-teal-light text-teal-dark'
                      : 'bg-danger/15 text-danger'
                  }`}
                >
                  {previewItem.integrityOk ? t.integrityVerified : t.integrityMismatch}
                </span>
              </div>

              {previewItem.text !== null && (
                <pre className="whitespace-pre-wrap text-xs bg-cream p-3 rounded-card text-stone-700 max-h-48 overflow-y-auto">
                  {previewItem.text}
                </pre>
              )}
              {previewItem.url && previewItem.metadata.mimeType.startsWith('audio/') && (
                <audio controls src={previewItem.url} className="w-full" />
              )}
              {previewItem.url && previewItem.metadata.mimeType.startsWith('image/') && (
                <img
                  src={previewItem.url}
                  alt={previewItem.metadata.originalFilename}
                  className="w-full rounded-card max-h-64 object-contain bg-stone-50"
                />
              )}
              {previewItem.url && previewItem.metadata.mimeType.startsWith('video/') && (
                <video controls src={previewItem.url} className="w-full rounded-card max-h-64" />
              )}
              {previewItem.url &&
                !previewItem.metadata.mimeType.startsWith('audio/') &&
                !previewItem.metadata.mimeType.startsWith('image/') &&
                !previewItem.metadata.mimeType.startsWith('video/') && (
                  <p className="text-xs text-stone-500">
                    {t.documentDecryptedLabel} ({previewItem.metadata.mimeType})
                  </p>
                )}

              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="text-xs font-medium text-stone-500 underline"
              >
                {t.close}
              </button>
            </div>
          )}

          {/* Encrypted Vault List */}
          <div>
            <h2 className="text-base font-semibold text-teal-dark mb-2">
              {t.vaultItemsTitle} ({items.length})
            </h2>
            {items.length === 0 ? (
              <p className="text-sm text-stone-500">{t.emptyHere}</p>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-card bg-white border border-teal/15 p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-teal-dark truncate">
                          {item.metadata.originalFilename}
                        </p>
                        <p className="text-[11px] text-stone-500">
                          {item.kind.toUpperCase()} • {fmtBytes(item.metadata.sizeBytes)} •{' '}
                          {item.caseKey}
                        </p>
                        <p className="text-[10px] text-stone-400 font-mono truncate">
                          SHA-256: {item.metadata.sha256.slice(0, 20)}…
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item.id)}
                        aria-label={t.deleteEvidence}
                        className="p-2 text-danger hover:bg-danger/10 rounded-full"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void handlePreview(item)}
                        className="rounded-full bg-teal-light px-3 py-1.5 text-xs font-medium text-teal-dark flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {t.decryptPreview}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleExportDecrypted(item)}
                        title={t.exportWarning}
                        className="rounded-full bg-white border border-teal/25 px-3 py-1.5 text-xs font-medium text-teal flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {t.exportDecrypted}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleExportEncrypted(item)}
                        className="rounded-full bg-white border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 flex items-center gap-1"
                      >
                        <Lock className="w-3 h-3" />
                        {t.exportEncrypted}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="text-[11px] text-stone-500 leading-relaxed">{t.vaultDisclaimer}</p>
        </div>
      )}
    </ScreenShell>
  );
}

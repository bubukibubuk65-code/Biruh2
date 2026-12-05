import {
  decryptBytes,
  decryptJson,
  encryptBytes,
  encryptJson,
  isWebCryptoAvailable,
  sha256Hex,
  type EncryptedPayload,
} from './crypto.ts';

const DB_NAME = 'biruh_vault_v1';
const DB_VERSION = 1;
const STORE_EVIDENCE = 'evidence';
const STORE_META = 'vault_meta';
const STORE_CASES = 'local_cases';

export const MAX_EVIDENCE_FILE_BYTES = 50 * 1024 * 1024; // 50 MB per item

export const ALLOWED_EVIDENCE_MIME_PREFIXES = [
  'audio/',
  'image/',
  'video/',
  'text/plain',
  'application/pdf',
];

export type EvidenceKind = 'audio' | 'photo' | 'video' | 'screenshot' | 'document' | 'note';

export type CaseSyncStatus =
  | 'local_draft'
  | 'locally_saved'
  | 'submitted_remote'
  | 'received_authorized'
  | 'awaiting_confirmation';

export interface EvidenceMetadata {
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  durationSeconds?: number;
  captureMethod: 'microphone_recording' | 'camera_capture' | 'file_picker' | 'incident_note';
  capturedAt: string;
  sha256: string;
  note?: string;
  caseKey: string;
  kind: EvidenceKind;
}

export interface StoredEvidenceEnvelope {
  id: string;
  caseKey: string;
  kind: EvidenceKind;
  createdAt: string;
  encryptedMetadata: EncryptedPayload;
  encryptedData: EncryptedPayload;
}

export interface DecryptedEvidenceSummary {
  id: string;
  caseKey: string;
  kind: EvidenceKind;
  createdAt: string;
  metadata: EvidenceMetadata;
}

export interface LocalCaseRecord {
  caseKey: string;
  createdAt: string;
  updatedAt: string;
  status: CaseSyncStatus;
  consent: string;
  reportType?: string;
  when?: string;
  safe?: string;
  contactWho?: string;
  contactHow?: string;
  locationMode?: string;
  region?: string;
  city?: string;
  subcity?: string;
  gpsCoords?: { lat: number; lng: number } | null;
  notes?: string;
}

export interface StorageEstimateInfo {
  supported: boolean;
  usageBytes: number;
  quotaBytes: number;
  availableBytes: number;
}

export function isIndexedDBAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDBAvailable()) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_EVIDENCE)) {
        db.createObjectStore(STORE_EVIDENCE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_CASES)) {
        db.createObjectStore(STORE_CASES, { keyPath: 'caseKey' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open Evidence Vault database.'));
  });
}

function txRequest<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB request failed.'));
  });
}

export async function checkStorageEstimate(): Promise<StorageEstimateInfo> {
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) {
    return { supported: false, usageBytes: 0, quotaBytes: 0, availableBytes: 0 };
  }
  try {
    const est = await navigator.storage.estimate();
    const usage = est.usage ?? 0;
    const quota = est.quota ?? 0;
    return {
      supported: true,
      usageBytes: usage,
      quotaBytes: quota,
      availableBytes: Math.max(0, quota - usage),
    };
  } catch {
    return { supported: false, usageBytes: 0, quotaBytes: 0, availableBytes: 0 };
  }
}

export function validateEvidenceFile(file: { name: string; type: string; size: number }): {
  ok: boolean;
  reason?: string;
} {
  if (file.size <= 0) {
    return { ok: false, reason: 'File is empty (0 bytes).' };
  }
  if (file.size > MAX_EVIDENCE_FILE_BYTES) {
    return {
      ok: false,
      reason: `File exceeds the 50 MB local browser encryption limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    };
  }
  const mime = (file.type || '').toLowerCase();
  const allowed =
    mime === '' ||
    ALLOWED_EVIDENCE_MIME_PREFIXES.some((prefix) => mime.startsWith(prefix));
  if (!allowed) {
    return {
      ok: false,
      reason: `Unsupported file type (${mime}). Allowed: audio, images, video, text, PDF.`,
    };
  }
  return { ok: true };
}

export async function hasVaultInitialized(): Promise<boolean> {
  if (!isIndexedDBAvailable()) return false;
  const db = await openVaultDb();
  try {
    const tx = db.transaction(STORE_META, 'readonly');
    const row = await txRequest(tx.objectStore(STORE_META).get('sentinel'));
    return Boolean(row);
  } finally {
    db.close();
  }
}

export async function initializeVault(passphrase: string): Promise<void> {
  if (!isWebCryptoAvailable()) {
    throw new Error('Web Crypto encryption is unavailable in this browser.');
  }
  const sentinel = await encryptJson({ marker: 'BIRUH_VAULT_OK', createdAt: new Date().toISOString() }, passphrase);
  const db = await openVaultDb();
  try {
    const tx = db.transaction(STORE_META, 'readwrite');
    await txRequest(tx.objectStore(STORE_META).put({ key: 'sentinel', payload: sentinel }));
  } finally {
    db.close();
  }
}

export async function verifyVaultPassphrase(passphrase: string): Promise<boolean> {
  if (!isIndexedDBAvailable() || !isWebCryptoAvailable()) return false;
  const db = await openVaultDb();
  try {
    const tx = db.transaction(STORE_META, 'readonly');
    const row = (await txRequest(tx.objectStore(STORE_META).get('sentinel'))) as
      | { key: string; payload: EncryptedPayload }
      | undefined;
    if (!row) return false;
    try {
      const decoded = await decryptJson<{ marker: string }>(row.payload, passphrase);
      return decoded.marker === 'BIRUH_VAULT_OK';
    } catch {
      return false;
    }
  } finally {
    db.close();
  }
}

export async function saveEvidenceItem(
  params: {
    bytes: Uint8Array;
    originalFilename: string;
    mimeType: string;
    kind: EvidenceKind;
    captureMethod: EvidenceMetadata['captureMethod'];
    durationSeconds?: number;
    note?: string;
    caseKey?: string;
  },
  passphrase: string
): Promise<DecryptedEvidenceSummary> {
  if (!isWebCryptoAvailable() || !isIndexedDBAvailable()) {
    throw new Error('Encrypted offline storage requires Web Crypto and IndexedDB support.');
  }

  const check = validateEvidenceFile({
    name: params.originalFilename,
    type: params.mimeType,
    size: params.bytes.byteLength,
  });
  if (!check.ok) {
    throw new Error(check.reason || 'Invalid evidence file.');
  }

  const storage = await checkStorageEstimate();
  // Encrypted base64 payload adds ~35% overhead over raw bytes
  if (storage.supported && storage.availableBytes > 0 && params.bytes.byteLength * 1.5 > storage.availableBytes) {
    throw new Error('Insufficient browser storage space to safely encrypt and save this item.');
  }

  const initialized = await hasVaultInitialized();
  if (!initialized) {
    await initializeVault(passphrase);
  } else {
    const valid = await verifyVaultPassphrase(passphrase);
    if (!valid) {
      throw new Error('Incorrect vault passphrase.');
    }
  }

  const sha256 = await sha256Hex(params.bytes);
  const createdAt = new Date().toISOString();
  const caseKey = (params.caseKey || 'UNASSIGNED').trim() || 'UNASSIGNED';
  const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  const metadata: EvidenceMetadata = {
    originalFilename: params.originalFilename,
    mimeType: params.mimeType || 'application/octet-stream',
    sizeBytes: params.bytes.byteLength,
    durationSeconds: params.durationSeconds,
    captureMethod: params.captureMethod,
    capturedAt: createdAt,
    sha256,
    note: params.note?.trim() || undefined,
    caseKey,
    kind: params.kind,
  };

  const encryptedMetadata = await encryptJson(metadata, passphrase);
  const encryptedData = await encryptBytes(params.bytes, passphrase);

  const envelope: StoredEvidenceEnvelope = {
    id,
    caseKey,
    kind: params.kind,
    createdAt,
    encryptedMetadata,
    encryptedData,
  };

  const db = await openVaultDb();
  try {
    const tx = db.transaction(STORE_EVIDENCE, 'readwrite');
    await txRequest(tx.objectStore(STORE_EVIDENCE).put(envelope));
  } finally {
    db.close();
  }

  return {
    id,
    caseKey,
    kind: params.kind,
    createdAt,
    metadata,
  };
}

export async function listEvidenceItems(passphrase: string): Promise<DecryptedEvidenceSummary[]> {
  if (!isIndexedDBAvailable()) return [];
  const initialized = await hasVaultInitialized();
  if (!initialized) return [];
  const valid = await verifyVaultPassphrase(passphrase);
  if (!valid) {
    throw new Error('Incorrect vault passphrase.');
  }

  const db = await openVaultDb();
  try {
    const tx = db.transaction(STORE_EVIDENCE, 'readonly');
    const rows = (await txRequest(tx.objectStore(STORE_EVIDENCE).getAll())) as StoredEvidenceEnvelope[];
    const items: DecryptedEvidenceSummary[] = [];
    for (const row of rows) {
      const metadata = await decryptJson<EvidenceMetadata>(row.encryptedMetadata, passphrase);
      items.push({
        id: row.id,
        caseKey: metadata.caseKey || row.caseKey,
        kind: metadata.kind || row.kind,
        createdAt: row.createdAt,
        metadata,
      });
    }
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } finally {
    db.close();
  }
}

export async function countStoredEvidenceItems(): Promise<number> {
  if (!isIndexedDBAvailable()) return 0;
  try {
    const db = await openVaultDb();
    try {
      const tx = db.transaction(STORE_EVIDENCE, 'readonly');
      return await txRequest(tx.objectStore(STORE_EVIDENCE).count());
    } finally {
      db.close();
    }
  } catch {
    return 0;
  }
}

export async function loadEvidenceBlob(
  id: string,
  passphrase: string
): Promise<{ blob: Blob; metadata: EvidenceMetadata; integrityOk: boolean }> {
  const db = await openVaultDb();
  try {
    const tx = db.transaction(STORE_EVIDENCE, 'readonly');
    const row = (await txRequest(tx.objectStore(STORE_EVIDENCE).get(id))) as StoredEvidenceEnvelope | undefined;
    if (!row) {
      throw new Error('Evidence item not found.');
    }
    const metadata = await decryptJson<EvidenceMetadata>(row.encryptedMetadata, passphrase);
    const bytes = await decryptBytes(row.encryptedData, passphrase);
    const actualHash = await sha256Hex(bytes);
    const integrityOk = actualHash === metadata.sha256;
    const arrayBuf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const blob = new Blob([arrayBuf], { type: metadata.mimeType || 'application/octet-stream' });
    return { blob, metadata, integrityOk };
  } finally {
    db.close();
  }
}

export async function getEncryptedEvidenceEnvelope(id: string): Promise<StoredEvidenceEnvelope | null> {
  if (!isIndexedDBAvailable()) return null;
  const db = await openVaultDb();
  try {
    const tx = db.transaction(STORE_EVIDENCE, 'readonly');
    const row = (await txRequest(tx.objectStore(STORE_EVIDENCE).get(id))) as StoredEvidenceEnvelope | undefined;
    return row ?? null;
  } finally {
    db.close();
  }
}

export async function deleteEvidenceItem(id: string): Promise<void> {
  if (!isIndexedDBAvailable()) return;
  const db = await openVaultDb();
  try {
    const tx = db.transaction(STORE_EVIDENCE, 'readwrite');
    await txRequest(tx.objectStore(STORE_EVIDENCE).delete(id));
  } finally {
    db.close();
  }
}

export async function saveLocalCaseRecord(record: LocalCaseRecord): Promise<void> {
  if (!isIndexedDBAvailable()) {
    throw new Error('IndexedDB is unavailable on this browser.');
  }
  const db = await openVaultDb();
  try {
    const tx = db.transaction(STORE_CASES, 'readwrite');
    await txRequest(tx.objectStore(STORE_CASES).put(record));
  } finally {
    db.close();
  }
}

export async function listLocalCaseRecords(): Promise<LocalCaseRecord[]> {
  if (!isIndexedDBAvailable()) return [];
  try {
    const db = await openVaultDb();
    try {
      const tx = db.transaction(STORE_CASES, 'readonly');
      const rows = (await txRequest(tx.objectStore(STORE_CASES).getAll())) as LocalCaseRecord[];
      return rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    } finally {
      db.close();
    }
  } catch {
    return [];
  }
}

export async function findLocalCaseByKey(caseKey: string): Promise<LocalCaseRecord | null> {
  if (!isIndexedDBAvailable()) return null;
  const normalized = caseKey.trim().toUpperCase();
  if (!normalized) return null;
  try {
    const db = await openVaultDb();
    try {
      const tx = db.transaction(STORE_CASES, 'readonly');
      const row = (await txRequest(tx.objectStore(STORE_CASES).get(normalized))) as LocalCaseRecord | undefined;
      return row ?? null;
    } finally {
      db.close();
    }
  } catch {
    return null;
  }
}

export async function deleteLocalCaseRecord(caseKey: string): Promise<void> {
  if (!isIndexedDBAvailable()) return;
  const db = await openVaultDb();
  try {
    const tx = db.transaction(STORE_CASES, 'readwrite');
    await txRequest(tx.objectStore(STORE_CASES).delete(caseKey));
  } finally {
    db.close();
  }
}

export async function clearAllVaultData(): Promise<void> {
  if (!isIndexedDBAvailable()) return;
  const db = await openVaultDb();
  try {
    const tx = db.transaction([STORE_EVIDENCE, STORE_META, STORE_CASES], 'readwrite');
    await Promise.all([
      txRequest(tx.objectStore(STORE_EVIDENCE).clear()),
      txRequest(tx.objectStore(STORE_META).clear()),
      txRequest(tx.objectStore(STORE_CASES).clear()),
    ]);
  } finally {
    db.close();
  }
}

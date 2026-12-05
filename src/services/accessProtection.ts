import { hashPasscode, verifyPasscode, type PasscodeHashRecord } from './crypto.ts';

const DB_NAME = 'biruh_access_v1';
const DB_VERSION = 1;
const STORE_SETTINGS = 'settings';

export interface AccessConfig {
  pinHashRecord: PasscodeHashRecord | null;
  webAuthnCredentialId: string | null;
  updatedAt: string;
}

export interface WebAuthnSupportStatus {
  supported: boolean;
  platformAuthenticatorAvailable: boolean;
  reason?: string;
}

function openAccessDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open access store'));
  });
}

function txReq<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Access store operation failed'));
  });
}

export async function getAccessConfig(): Promise<AccessConfig> {
  const empty: AccessConfig = {
    pinHashRecord: null,
    webAuthnCredentialId: null,
    updatedAt: '',
  };
  if (typeof window === 'undefined' || !window.indexedDB) return empty;
  try {
    const db = await openAccessDb();
    try {
      const tx = db.transaction(STORE_SETTINGS, 'readonly');
      const row = (await txReq(tx.objectStore(STORE_SETTINGS).get('config'))) as
        | { key: string; value: AccessConfig }
        | undefined;
      return row?.value ?? empty;
    } finally {
      db.close();
    }
  } catch {
    return empty;
  }
}

async function saveAccessConfig(config: AccessConfig): Promise<void> {
  const db = await openAccessDb();
  try {
    const tx = db.transaction(STORE_SETTINGS, 'readwrite');
    await txReq(tx.objectStore(STORE_SETTINGS).put({ key: 'config', value: config }));
  } finally {
    db.close();
  }
}

export async function setCustomAccessPin(pin: string): Promise<void> {
  if (!/^\d{4,8}$/.test(pin)) {
    throw new Error('Access PIN must be 4 to 8 digits.');
  }
  const current = await getAccessConfig();
  const pinHashRecord = await hashPasscode(pin);
  await saveAccessConfig({
    ...current,
    pinHashRecord,
    updatedAt: new Date().toISOString(),
  });
}

export async function clearCustomAccessPin(): Promise<void> {
  const current = await getAccessConfig();
  await saveAccessConfig({
    ...current,
    pinHashRecord: null,
    updatedAt: new Date().toISOString(),
  });
}

export async function verifyCustomAccessPin(pin: string): Promise<boolean> {
  const current = await getAccessConfig();
  if (!current.pinHashRecord) return false;
  return verifyPasscode(pin, current.pinHashRecord);
}

export async function checkWebAuthnSupport(): Promise<WebAuthnSupportStatus> {
  if (typeof window === 'undefined' || !window.PublicKeyCredential) {
    return {
      supported: false,
      platformAuthenticatorAvailable: false,
      reason: 'WebAuthn is not supported in this browser.',
    };
  }
  if (!window.isSecureContext) {
    return {
      supported: false,
      platformAuthenticatorAvailable: false,
      reason: 'Device authentication requires HTTPS.',
    };
  }
  try {
    const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    return {
      supported: true,
      platformAuthenticatorAvailable: available,
      reason: available
        ? undefined
        : 'No platform fingerprint/face/screen-lock authenticator was detected on this device.',
    };
  } catch {
    return {
      supported: false,
      platformAuthenticatorAvailable: false,
      reason: 'Could not query device biometric capability.',
    };
  }
}

function bytesToB64Url(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64UrlToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/**
 * Registers a local WebAuthn platform credential purely as an optional device-unlock gate.
 * Raw biometrics never leave the device's OS authenticator.
 */
export async function registerLocalBiometricGate(): Promise<void> {
  const status = await checkWebAuthnSupport();
  if (!status.supported || !status.platformAuthenticatorAvailable) {
    throw new Error(status.reason || 'Platform biometric authenticator unavailable.');
  }
  const challenge = new Uint8Array(32);
  const userId = new Uint8Array(16);
  crypto.getRandomValues(challenge);
  crypto.getRandomValues(userId);

  const cred = (await navigator.credentials.create({
    publicKey: {
      challenge,
      rp: { name: 'BIRUH Local Access', id: window.location.hostname },
      user: {
        id: userId,
        name: 'biruh-local-user',
        displayName: 'BIRUH Local User',
      },
      pubKeyCredParams: [
        { type: 'public-key', alg: -7 },
        { type: 'public-key', alg: -257 },
      ],
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        userVerification: 'required',
        residentKey: 'preferred',
      },
      timeout: 60000,
    },
  })) as PublicKeyCredential | null;

  if (!cred) {
    throw new Error('Device credential registration was cancelled.');
  }

  const current = await getAccessConfig();
  await saveAccessConfig({
    ...current,
    webAuthnCredentialId: bytesToB64Url(new Uint8Array(cred.rawId)),
    updatedAt: new Date().toISOString(),
  });
}

export async function verifyLocalBiometricGate(): Promise<boolean> {
  const current = await getAccessConfig();
  if (!current.webAuthnCredentialId) return false;
  const challenge = new Uint8Array(32);
  crypto.getRandomValues(challenge);
  const rawId = b64UrlToBytes(current.webAuthnCredentialId);
  const assertion = await navigator.credentials.get({
    publicKey: {
      challenge,
      allowCredentials: [
        {
          type: 'public-key',
          id: rawId.buffer.slice(rawId.byteOffset, rawId.byteOffset + rawId.byteLength) as ArrayBuffer,
        },
      ],
      userVerification: 'required',
      timeout: 60000,
    },
  });
  return Boolean(assertion);
}

export async function removeLocalBiometricGate(): Promise<void> {
  const current = await getAccessConfig();
  await saveAccessConfig({
    ...current,
    webAuthnCredentialId: null,
    updatedAt: new Date().toISOString(),
  });
}

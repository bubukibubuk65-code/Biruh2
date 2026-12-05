import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  generateSecureCaseKey,
  encryptBytes,
  decryptBytes,
  sha256Hex,
  hashPasscode,
  verifyPasscode,
} from '../src/services/crypto.ts';
import { validateEvidenceFile } from '../src/services/evidenceVault.ts';
import { VERIFIED_SERVICES, UNVERIFIED_DEMO_SERVICES } from '../src/data/servicesDirectory.ts';
import { translations } from '../src/i18n/translations.js';
import {
  LANGUAGE_METADATA,
  buildReviewTemplate,
  getReviewProgress,
} from '../src/i18n/reviewFramework.ts';

// Provide window.crypto shim for Node test runner when running outside browser
if (typeof globalThis.window === 'undefined') {
  globalThis.window = { crypto: globalThis.crypto };
}

test('generateSecureCaseKey generates unambiguous 12-char XXXX-XXXX-XXXX keys', () => {
  const keys = new Set();
  for (let i = 0; i < 50; i++) {
    const k = generateSecureCaseKey();
    assert.match(k, /^[A-HJ-KM-NP-Z2-9]{4}-[A-HJ-KM-NP-Z2-9]{4}-[A-HJ-KM-NP-Z2-9]{4}$/);
    keys.add(k);
  }
  assert.equal(keys.size, 50);
});

test('AES-GCM encryptBytes and decryptBytes round-trip and reject wrong passphrase', async () => {
  const plain = new TextEncoder().encode('BIRUH encrypted test evidence payload');
  const expectedHash = await sha256Hex(plain);
  const encrypted = await encryptBytes(plain, 'strong-passphrase-1');

  assert.equal(encrypted.alg, 'AES-GCM');
  assert.equal(encrypted.kdf, 'PBKDF2-SHA256');
  assert.notEqual(encrypted.ciphertext, '');

  const decrypted = await decryptBytes(encrypted, 'strong-passphrase-1');
  assert.equal(new TextDecoder().decode(decrypted), 'BIRUH encrypted test evidence payload');
  assert.equal(await sha256Hex(decrypted), expectedHash);

  await assert.rejects(() => decryptBytes(encrypted, 'wrong-passphrase'));
});

test('PBKDF2 passcode hash and verifyPasscode work accurately', async () => {
  const rec = await hashPasscode('829104');
  assert.equal(await verifyPasscode('829104', rec), true);
  assert.equal(await verifyPasscode('000000', rec), false);
});

test('validateEvidenceFile enforces empty, size, and MIME constraints', () => {
  assert.equal(validateEvidenceFile({ name: 'a.webm', type: 'audio/webm', size: 1024 }).ok, true);
  assert.equal(validateEvidenceFile({ name: 'empty.txt', type: 'text/plain', size: 0 }).ok, false);
  assert.equal(
    validateEvidenceFile({ name: 'huge.mp4', type: 'video/mp4', size: 60 * 1024 * 1024 }).ok,
    false
  );
  assert.equal(
    validateEvidenceFile({ name: 'bad.exe', type: 'application/x-msdownload', size: 1024 }).ok,
    false
  );
});

test('VERIFIED_SERVICES contain only verified records with accurate numbers and safe URLs', () => {
  assert.ok(VERIFIED_SERVICES.length >= 6);
  for (const s of VERIFIED_SERVICES) {
    assert.equal(s.verificationStatus, 'verified');
    assert.ok(s.phone && s.phone.length >= 3, `Missing phone for ${s.id}`);
    assert.ok(s.verificationSource.length > 5);
    assert.ok(s.lastVerifiedDate.length >= 8);
    if (s.directionsUrl) {
      assert.ok(s.directionsUrl.startsWith('https://'));
    }
  }
  for (const d of UNVERIFIED_DEMO_SERVICES) {
    assert.equal(d.verificationStatus, 'unverified_demo');
  }
  const regionSet = new Set(VERIFIED_SERVICES.map((s) => s.regionCode));
  assert.ok(regionSet.has('national'));
  assert.ok(regionSet.has('regionAddis'));
  assert.ok(regionSet.has('regionAmhara'));
  assert.ok(regionSet.has('regionOromia'));
});

test('English and Amharic translations have key parity and Oromo/Tigrinya are marked pending_review', () => {
  const enKeys = Object.keys(translations.en);
  const amKeys = Object.keys(translations.am);
  for (const k of enKeys) {
    assert.ok(amKeys.includes(k), `Missing Amharic key: ${k}`);
    assert.ok(String(translations.am[k]).trim().length > 0, `Empty Amharic key: ${k}`);
  }
  assert.equal(translations.om.languageReviewStatus, 'pending_review');
  assert.equal(translations.ti.languageReviewStatus, 'pending_review');
});

test('Structured review framework covers all keys for om and ti without auto-publishing unverified text', () => {
  assert.equal(LANGUAGE_METADATA.om.status, 'pending_review');
  assert.equal(LANGUAGE_METADATA.ti.status, 'pending_review');
  assert.equal(LANGUAGE_METADATA.en.status, 'verified');
  assert.equal(LANGUAGE_METADATA.am.status, 'verified');

  for (const code of ['om', 'ti']) {
    const template = buildReviewTemplate(code);
    const progress = getReviewProgress(template);
    assert.equal(progress.total, Object.keys(translations.en).length);
    assert.equal(progress.approved, 0);
    assert.ok(template.some((e) => e.priority === 'emergency'));
    assert.ok(template.some((e) => e.priority === 'consent'));
  }
});

test('No hardcoded legacy secret PINs or fake Bruh branding remain in src/', () => {
  const decoy = fs.readFileSync(new URL('../src/screens/DecoyScreen.jsx', import.meta.url), 'utf8');
  assert.equal(decoy.includes("'1234'"), false);
  assert.equal(decoy.includes("'4321'"), false);
  const tr = fs.readFileSync(new URL('../src/i18n/translations.js', import.meta.url), 'utf8');
  assert.equal(tr.includes("appTitle: 'Bruh'"), false);
});

# BIRUH (ብሩህ) — Architecture, Security, Team Matrix & Deployment

## 1. Encryption, Privacy & Recovery Model

### Evidence Vault (`src/services/evidenceVault.ts`, `src/services/crypto.ts`)
- **Storage**: Browser `IndexedDB` (`biruh_vault_v1`).
- **Encryption**: Web Crypto API `AES-GCM` (256-bit) with a unique random 16-byte salt and 12-byte IV per encrypted payload.
- **Key Derivation**: `PBKDF2` with `SHA-256` and `210,000` iterations from the user's Vault Passphrase (minimum 6 characters). Both file bytes and metadata (original filename, MIME type, capture timestamp, notes, SHA-256 hash) are encrypted before writing to IndexedDB.
- **Integrity**: A `SHA-256` digest of the original bytes is recorded before encryption and re-verified on decryption.
- **Passphrase Handling**: The unlocked passphrase lives in React component memory only and is cleared immediately when the user clicks **Lock Vault** or **Quick Exit**.
- **Recovery Limitations**: Because no central key-escrow server is connected, **a forgotten Vault Passphrase cannot be recovered**. Locally encrypted evidence is permanently unreadable without the passphrase.
- **Honest Device Security Limits**: Local encryption protects stored browser data against casual inspection, **not** against a compromised OS, malicious browser extensions, or someone who unlocks the phone and knows the passphrase. Digital files saved locally do not automatically guarantee legal admissibility in court.

### Neutral Entry & Quick Exit
- No hardcoded PINs (`1234` / `4321`) exist in the codebase.
- Optional user-configured entry PIN is stored as a salted `PBKDF2-SHA256` hash in `biruh_access_v1`.
- Optional WebAuthn platform authentication (`PublicKeyCredential`) acts strictly as a local browser gate where supported by the device; raw biometrics never leave the device OS authenticator.
- **Quick Exit** returns to the neutral Number Puzzle and clears active React session memory (in-progress drafts and unlocked vault passphrase). It does **not** automatically delete encrypted items in IndexedDB and cannot erase browser history, screenshots, OS backups, or carrier call logs.

### Case Key & Report Lifecycle
- Case Keys are generated locally via `crypto.getRandomValues()` (`XXXX-XXXX-XXXX` format).
- QR codes contain **only** the random Case Key—never names, locations, or incident details.
- Case status explicitly separates `local_draft` and `locally_saved` from `submitted_remote`, `received_authorized`, and `awaiting_confirmation` (which require a connected institutional backend).

---

## 2. Offline PWA Behavior & External Dependencies

### Works Offline (after initial install/visit)
- Application shell and all screens (`vite-plugin-pwa` Workbox precache).
- Silence Breaker affirmations, check-ins, and boundary education.
- Learn cards and rule-based bilingual text assistant.
- Saved verified Ethiopian service directory (`src/data/servicesDirectory.ts`).
- Report drafting, local Case Key generation, QR rendering, and Encrypted Evidence Vault.

### Requires Connectivity or External Setup
- **Cellular Network**: Dialing `tel:7711`, `tel:991`, `tel:907`, or provider numbers.
- **Internet**: Opening Google Maps external `Directions` links, online browser `SpeechRecognition`, and future remote report submission / cross-device Case Key lookup.
- **Not Yet Configured (External Institutional Dependencies)**:
  - **Connected Reporting Backend (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)**: Needed for remote encrypted report submission, cross-device Case Key lookup, and authorized NGO/One-Stop Center intake confirmation. See `docs/supabase-schema.sql`.
  - **Moderated NeighbourSafe Backend**: Needed before enabling live bystander alerts (requires trained human moderation and abuse-prevention controls).
  - **Domain-Verified Translations**: `om` (Afaan Oromoo) and `ti` (Tigrinya) are structured with `languageReviewStatus: 'pending_review'` and fall back transparently to English until verified by the Domain & Content Lead.

---

## 3. Four-Person Team Responsibility Matrix

| Workstream / Task | Primary Owner | Supporting Member |
|---|---|---|
| React, TypeScript, Vite & Component Architecture | Member 1 (Frontend Lead) | Member 2 (UI/UX Designer) |
| Encrypted Evidence Vault, Web Crypto & PWA Offline Service Worker | Member 1 (Frontend Lead) | Member 4 (Domain & Content) |
| GitHub CI, Security Headers (`netlify.toml`) & Netlify Deployment | Member 1 (Frontend Lead) | Member 3 (Pitch Lead) |
| BIRUH Brand Identity, Calm Palette, Typography & Low-Literacy Flows | Member 2 (UI/UX Designer) | Member 1 (Frontend Lead) |
| Discreet Entry UX, Touch Targets & Accessibility Validation | Member 2 (UI/UX Designer) | Member 4 (Domain & Content) |
| Problem-Solution Storytelling, 3-Min Demo & Judge Q&A | Member 3 (Pitch Lead) | Member 1 (Frontend Lead) |
| Verified Ethiopian Hotlines, One-Stop Centers & Source Audits | Member 4 (Domain & Content) | Member 3 (Pitch Lead) |
| Amharic Verification & Afaan Oromoo / Tigrinya Translation Review | Member 4 (Domain & Content) | Member 2 (UI/UX Designer) |
| Consent Wording, NeighbourSafe Ethics & Silence Breaker Content | Member 4 (Domain & Content) | Member 2 (UI/UX Designer) |

---

## 4. Netlify Deployment Instructions

1. Connect the GitHub repository to Netlify.
2. Build settings are preconfigured in `netlify.toml`:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **SPA fallback**: `/* -> /index.html (200)`
   - **Security headers**: CSP, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, and `no-store` for `/sw.js`.
3. Optional future backend environment variables (Site settings -> Environment variables):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - Never add a Supabase `service_role` key to frontend environment variables.

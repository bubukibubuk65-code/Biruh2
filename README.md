# BIRUH (ብሩህ)

BIRUH (ብሩህ) is an offline-capable, privacy-conscious women's safety and gender-based violence (GBV) support Progressive Web App (PWA) designed for Ethiopia.

## Key Capabilities

- **Neutral Entry & User-Configured Access Protection**: Opens as a functional "Number Puzzle" screen. Long-pressing the title opens BIRUH (no hardcoded universal PINs). Users may optionally set their own personal PIN (PBKDF2-salted hash) and optional WebAuthn device biometric gate where supported.
- **Step-by-Step Reporting & Privacy-First Case Key**: Captures incident type, timing, immediate safety, contact preference, optional GPS/manual region, and explicit consent, with a final review screen before generating a cryptographically random `XXXX-XXXX-XXXX` Case Key and QR code (containing only the random key).
- **Real Evidence Capture & Encrypted Local Evidence Vault**: Supports user-authorized `MediaRecorder` audio capture (start, pause, resume, stop, preview), camera photos/videos, file/screenshot selection, and incident notes. Files and metadata are encrypted locally in IndexedDB using Web Crypto `AES-GCM` (256-bit) with `PBKDF2-SHA256` key derivation and `SHA-256` integrity hashing.
- **Verified Ethiopian Support Directory (`Find Help`)**: Lists verified national and Addis Ababa services (`7711`, `991`, `907`, Gandhi Memorial Hospital One-Stop Center, EWLA, AWSAD, St. Paul's Hospital) with direct `tel:` links, verified map links, hours, cost notes, sources, and verification dates. Unverified demonstration records are isolated behind an explicit warning toggle.
- **Silence Breaker & Voice-First Guided Assistant**: Offline emotional support affirmations, gentle check-ins, rights/boundaries education, and bilingual English/Amharic rule-based guidance with browser `SpeechSynthesis` and optional `SpeechRecognition`.
- **NeighbourSafe (Bystander Guidance & Local Draft)**: Abuse-prevention guidance and private local observation notes with strict anti-doxxing safeguards (no live public or police submission backend).
- **Offline-First PWA**: Installable Web App Manifest, service worker precaching the app shell (never caching sensitive routes), offline indicator, and zero external font/tracking dependencies.

## Run Locally

```bash
npm install
npm run dev
```

## Verification Commands

```bash
npm run build
npm run lint
npm run typecheck
```

## Documentation

See [`docs/PROJECT_DOCUMENTATION.md`](docs/PROJECT_DOCUMENTATION.md) for the security & encryption model, team responsibility matrix (Members 1–4), external integration dependencies, and Netlify deployment instructions.

# Project memory

## Product intent & audience

- "Bruh" (ብሩህ) — a confidential, front-end-only prototype for women in Ethiopia to report gender-based violence and find support.
- Disguised-app pattern: decoy "Number Puzzle" screen (fully working 15-puzzle) guards entry; long-press on its title (~1s, gold progress bar) opens a 4-digit PIN pad. PIN **1234** → real app; PIN **4321** → duress "safe mode" (all lists appear empty — no reports, no recordings; Report blocked with a calm in-app empty notice). Wrong PIN shows brief error and clears.
- Entry flow order: Decoy → PIN → Language screen → Access screen. Access screen: "Continue as guest" is the large default primary button; "Log in" is a mock phone-number + 4-digit PIN form.
- Multilingual support (Amharic, Afaan Oromoo, Tigrinya, English) is core, not cosmetic — all four languages now carry identical, duplicate-free key sets (162 keys each).
- Report flow: guided interview, one gentle question per screen (six report types → when → safe now [red, reminder to call 7711 / police 991] → safe contact + method → location [explicit gold consent GPS panel, manual region/city, or Skip] → consent). Choosing a consent option (Anonymous / Confidential / Share) finishes the report directly — no second tap needed.
- Completion screen: generated case key (`K7M2-Q4XP` format), QR code encoding that key, "Keep this safe" note; disappears on exit.
- Flow-wide: thin gold progress bar + "Step N of 6", Skip and Pause on every step; Pause shows calm overlay resuming to exact step. Manual location save shows a quiet "Area saved" confirmation.
- **My reports screen**: vertical timeline of one mock case (Submitted → Under review → Referred → Support scheduled → Closed) with "Simulate next step" demo button and a "nothing here is real" note; empty state in safe mode. Reached via "My reports" header link.
- **Find help screen**: eight fictional provider cards (police, health, legal aid, shelter, counselling) with name, type badge, distance, hours, what to bring, cost, Call and Directions buttons, type filter chips; uses mock GPS or manual area from report flow.
- **Record screen**: single tap anywhere → full black screen with tiny discreet timer; tap again to stop; mock encrypt/upload progress ending in "Encrypted and uploaded. Nothing saved on this phone." Never accesses microphone. Empty list in safe mode.
- **Learn screen**: mock AI chatbot with canned answers and disclaimer; urgent keywords ("hurt", "danger", "now") surface a red urgent card with 7711 and 991; mock voice-input button, read-aloud button (speech synthesis of last answer), four expandable educational cards.

## Brand personality & voice

- Supportive, discreet, plain-language; privacy reassurance is part of the voice (shield badge, consent prompts, "nothing stored" notes).
- Safety-critical info stays direct and actionable; red used sparingly for urgency.
- Footer note "Prototype. All data is fictional." on every screen after the puzzle, in all four languages.

## Visual design & UX direction

- Mobile-first; max width 420px centered on desktop (phone-frame feel).
- Colors: warm off-white bg #FAF7F2, deep teal primary #0F5C63, gold accent #D4A24C (long-press bar, progress bar, GPS consent panel); red reserved for emergency/urgent contexts.
- Rounded cards (16px), large text (min 16px), generous white space, soft fade transitions; one primary button per screen.
- Accessibility & touch: all interactive elements meet 44–48px minimum (language picker, Exit, privacy badge, filter chips, Call/Directions, chat input and icon buttons); small gray text darkened for contrast (placeholders, hints, distances); "No traces stored" badge larger/darker; Exit button border strengthened.
- Patterns: vertical status timeline; horizontal filter chips; tap-anywhere recording with full-black screen + corner timer; chat bubbles with expandable cards.

## Decisions, constraints & rationale

- React + Vite + Tailwind; no backend; all state in React memory — explicitly no localStorage/sessionStorage/cookies/IndexedDB (verified in audit; discretion is a safety requirement). Leaving the app clears all data.
- Safe mode applies consistently: Report blocked with calm notice, My reports and Record empty; Find help/Learn remain accessible.
- Exit button (top-right, after decoy) clears all state back to the decoy — verified working on all 10 screens. Other global elements: language switcher, "No traces stored" shield badge, bottom emergency bar "Need urgent help? Call 7711 (police 991)".
- QR code: small `qrcode` package (necessary exception to default no-extra-packages rule in `.bolt/prompt`).
- Mock login stores nothing; simple screen router in React state (no router library).
- Structure: `/components`, `/screens`, `/data/mockData.js`, `/i18n/translations.js`.
- Timers/intervals cleaned up on unmount (long-press unlock fixed previously; LearnScreen speech synthesis now also cancelled on unmount so it stops on Exit; DecoyScreen interval and RecordScreen upload interval verified cleaned).
- All providers fictional; recording and voice-input are mocks; read-aloud uses speech synthesis.
- Lucide icons; `@/` path alias (per `.bolt/prompt` global rules). README added with run instructions (`npm install`, `npm run dev`) and unlock/PIN details.

## Open questions & assumptions

- Full translations for Afaan Oromoo and Tigrinya pending (placeholders).
- Duress PIN behavior beyond blocking/emptying views not fully specified.
- Emergency numbers (7711, police 991) are user-specified; verify per region/language later.
- Mock login's post-login experience (what "logged in" changes) undefined.
- Case key: purely client-generated; whether real services can consume QR/keys is unresolved (prototype only).
- Chatbot keyword trigger list (hurt/danger/now) may need expansion for other languages.
- Whether provider data should ever come from a real source is unresolved (mock-only for now).
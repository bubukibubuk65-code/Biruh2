# BIRUH Translation Review Guide (Afaan Oromoo & Tigrinya)

## Policy
- **English (`en`)** and **Amharic (`am`)** are complete and verified.
- **Afaan Oromoo (`om`)** and **Tigrinya (`ti`)** are configured in a **structured review framework** (`src/i18n/reviewFramework.ts` and `src/components/TranslationReviewModal.tsx`).
- Unverified machine or placeholder translations are **never** published to end users as verified copy. Until **Member 4 (Domain & Content Lead)** reviews and approves every essential emergency, consent, and safety string, selecting `om` or `ti` displays a clear review-pending banner (with a direct `tel:7711` link, where Afaan Oromoo and Tigrigna phone support is available) and safely falls back to verified English text.

## How Member 4 Reviews & Publishes `om` and `ti`
1. Open BIRUH -> enter the app -> on **Choose your language**, tap **Domain Lead: Translation Review (om / ti)**.
2. Filter by priority (`emergency`, `consent`, `reporting`, `vault`, `support`, `education`) so life-safety and consent wording are reviewed first.
3. Enter the verified Afaan Oromoo or Tigrinya phrasing side-by-side against the English (`EN`) and Amharic (`AM`) references, then check **Mark this translation as verified & approved by Domain Lead**.
4. Tap **Export Review JSON** (`biruh-om-translation-review.json` or `biruh-ti-translation-review.json`).
5. Once all essential screens and emergency instructions are approved, merge the approved strings into `src/i18n/translations.js` and flip `status` for that language from `'pending_review'` to `'verified'` in `LANGUAGES` and `LANGUAGE_METADATA`.

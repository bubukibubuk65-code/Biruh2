import { translations, LANGUAGES } from './translations.js';

export type SupportedLangCode = 'en' | 'am' | 'om' | 'ti';
export type ReviewLangCode = 'om' | 'ti';
export type KeyPriority = 'emergency' | 'consent' | 'reporting' | 'vault' | 'support' | 'education';

export interface LanguageMetadata {
  code: SupportedLangCode;
  label: string;
  englishName: string;
  status: 'verified' | 'pending_review';
  speechLocale: string;
  fallbackCode: SupportedLangCode;
  reviewerOwner: string;
}

export interface TranslationReviewEntry {
  key: string;
  priority: KeyPriority;
  en: string;
  am: string;
  draftText: string;
  status: 'pending_domain_review' | 'approved';
  reviewerNotes?: string;
}

export const LANGUAGE_METADATA: Record<SupportedLangCode, LanguageMetadata> = {
  am: {
    code: 'am',
    label: 'አማርኛ',
    englishName: 'Amharic',
    status: 'verified',
    speechLocale: 'am-ET',
    fallbackCode: 'am',
    reviewerOwner: 'Member 4 – Domain & Content Lead',
  },
  en: {
    code: 'en',
    label: 'English',
    englishName: 'English',
    status: 'verified',
    speechLocale: 'en-US',
    fallbackCode: 'en',
    reviewerOwner: 'Member 4 – Domain & Content Lead',
  },
  om: {
    code: 'om',
    label: LANGUAGES.find((l) => l.code === 'om')?.label || 'Afaan Oromoo (Review pending)',
    englishName: 'Afaan Oromoo',
    status: 'pending_review',
    speechLocale: 'om-ET',
    fallbackCode: 'en',
    reviewerOwner: 'Member 4 – Domain & Content Lead',
  },
  ti: {
    code: 'ti',
    label: LANGUAGES.find((l) => l.code === 'ti')?.label || 'ትግርኛ (Review pending)',
    englishName: 'Tigrinya',
    status: 'pending_review',
    speechLocale: 'ti-ET',
    fallbackCode: 'en',
    reviewerOwner: 'Member 4 – Domain & Content Lead',
  },
};

export function classifyKeyPriority(key: string): KeyPriority {
  if (/urgent|safe|exit|call|991|907|7711|privacy/i.test(key)) return 'emergency';
  if (/consent|gps|location|review|disclaimer|warning/i.test(key)) return 'consent';
  if (/report|case|stage|status|when|contact/i.test(key)) return 'reporting';
  if (/vault|record|mic|evidence|encrypt|pin|biometric/i.test(key)) return 'vault';
  if (/findHelp|filter|hours|bring|cost|neighbour|silence/i.test(key)) return 'support';
  return 'education';
}

export function buildReviewTemplate(targetLang: ReviewLangCode): TranslationReviewEntry[] {
  const enDict = translations.en as Record<string, string>;
  const amDict = translations.am as Record<string, string>;
  const targetDict = (translations[targetLang] || {}) as Record<string, unknown>;
  const overrides =
    (targetDict.draftOverrides as Record<string, { text?: string; approved?: boolean; notes?: string }> | undefined) ||
    {};

  return Object.keys(enDict).map((key) => {
    const override = overrides[key];
    return {
      key,
      priority: classifyKeyPriority(key),
      en: enDict[key],
      am: amDict[key] || '',
      draftText: override?.text || '',
      status: override?.approved ? 'approved' : 'pending_domain_review',
      reviewerNotes: override?.notes,
    };
  });
}

export function getReviewProgress(entries: TranslationReviewEntry[]): {
  total: number;
  drafted: number;
  approved: number;
  pending: number;
} {
  const total = entries.length;
  const drafted = entries.filter((e) => e.draftText.trim().length > 0).length;
  const approved = entries.filter((e) => e.status === 'approved').length;
  return {
    total,
    drafted,
    approved,
    pending: total - approved,
  };
}

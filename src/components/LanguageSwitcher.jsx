import { LANGUAGES } from '@/i18n/translations';

export default function LanguageSwitcher({ lang, onChange, t }) {
  return (
    <select
      value={lang}
      onChange={(e) => onChange(e.target.value)}
      className="min-h-[40px] rounded-full bg-white border border-teal/30 px-4 py-2 text-base text-teal font-medium cursor-pointer hover:bg-teal-light transition-colors duration-200"
      aria-label={t.language}
    >
      {LANGUAGES.map((l) => (
        <option key={l.code} value={l.code}>
          {l.label}
        </option>
      ))}
    </select>
  );
}

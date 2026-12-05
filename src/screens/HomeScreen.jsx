import {
  FileWarning,
  HeartHandshake,
  Lock,
  BookOpen,
  Sparkles,
  Users,
  ShieldCheck,
} from 'lucide-react';
import ScreenShell from '@/components/ScreenShell';
import BottomBar from '@/components/BottomBar';
import PrivacyBadge from '@/components/PrivacyBadge';
import ExitButton from '@/components/ExitButton';
import PWAInstallButton from '@/components/PWAInstallButton';
import { homeCards } from '@/data/mockData';

const iconMap = {
  FileWarning,
  HeartHandshake,
  Lock,
  BookOpen,
  Sparkles,
  Users,
};

export default function HomeScreen({
  t,
  languageSwitcher,
  onExit,
  onNavigate,
  onOpenAccessSettings,
}) {
  return (
    <ScreenShell
      footer={t.footerNote}
      language={languageSwitcher}
      privacy={<PrivacyBadge t={t} />}
      topRight={<ExitButton onExit={onExit} t={t} />}
      bottom={<BottomBar t={t} />}
    >
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={onOpenAccessSettings}
          className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-teal min-h-[36px]"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-teal" />
          <span>{t.accessSettings}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('myReports')}
          className="text-sm font-medium text-teal underline underline-offset-4 decoration-teal/40 hover:decoration-teal transition-all duration-200 min-h-[36px]"
        >
          {t.myReports}
        </button>
      </div>

      {t.languageReviewStatus === 'pending_review' && (
        <div className="rounded-card bg-gold-light/80 border border-gold/40 p-3 text-xs text-teal-dark mb-4 leading-relaxed space-y-2">
          <p>{t.languageReviewNotice}</p>
          <a
            href="tel:7711"
            className="inline-block font-semibold text-teal underline"
          >
            {t.call7711LangNote}
          </a>
        </div>
      )}

      <div className="text-center mb-6 mt-3">
        <h1 className="text-3xl font-bold text-teal-dark font-ethiopic mb-3">
          {t.appTitle}
        </h1>
        <p className="text-sm text-stone-700 leading-relaxed max-w-[340px] mx-auto">
          {t.welcome}
        </p>
        <p className="text-xs text-stone-500 mt-2.5 max-w-[330px] mx-auto">{t.homeCalm}</p>
      </div>

      <div className="grid grid-cols-2 gap-3.5 mb-5">
        {homeCards.map((card) => {
          const Icon = iconMap[card.icon] || BookOpen;
          return (
            <button
              type="button"
              key={card.id}
              onClick={() => onNavigate(card.screen)}
              className="rounded-card bg-white border border-teal/15 p-4 min-h-[132px] flex flex-col items-start justify-between text-left hover:border-teal/40 hover:shadow-md active:scale-[0.98] transition-all duration-200"
            >
              <div className="w-10 h-10 rounded-full bg-teal-light flex items-center justify-center mb-2">
                <Icon className="w-5 h-5 text-teal" />
              </div>
              <div>
                <span className="block text-base font-semibold text-teal-dark leading-tight">
                  {t[card.id]}
                </span>
                <span className="block text-xs text-stone-500 mt-1 leading-snug">
                  {t[card.id + 'Desc']}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <PWAInstallButton
        installLabel={t.installApp}
        iosButtonLabel={t.installIosBtn}
        iosTitle={t.installIosTitle}
        iosSteps={t.installIosSteps}
        closeLabel={t.close}
      />
    </ScreenShell>
  );
}

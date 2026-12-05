import { useState } from 'react';
import { Sparkles, RefreshCw, Volume2, Heart, ArrowLeft, ArrowRight } from 'lucide-react';
import ScreenShell from '@/components/ScreenShell';
import BottomBar from '@/components/BottomBar';
import ExitButton from '@/components/ExitButton';
import { SILENCE_BREAKER_AFFIRMATIONS, SILENCE_BREAKER_TOPICS } from '@/data/mockData';

export default function SilenceBreakerScreen({
  t,
  lang,
  onNavigate,
  onBackHome,
  onExit,
  languageSwitcher,
}) {
  const [index, setIndex] = useState(0);
  const [checkInChoice, setCheckInChoice] = useState('');
  const isAm = lang === 'am';

  const current = SILENCE_BREAKER_AFFIRMATIONS[index % SILENCE_BREAKER_AFFIRMATIONS.length];
  const affirmationText = isAm ? current.am : current.en;

  const speak = (text) => {
    if (typeof speechSynthesis === 'undefined') return;
    speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = isAm ? 'am-ET' : 'en-US';
    speechSynthesis.speak(utter);
  };

  return (
    <ScreenShell
      footer={t.footerNote}
      language={languageSwitcher}
      topRight={<ExitButton onExit={onExit} t={t} />}
      bottom={<BottomBar t={t} />}
    >
      <button
        type="button"
        onClick={onBackHome}
        className="flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-teal mb-3 min-h-[36px]"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.back}
      </button>

      <h1 className="text-2xl font-bold text-teal-dark font-ethiopic mb-1">{t.silenceTitle}</h1>
      <p className="text-sm text-stone-600 mb-5 leading-relaxed">{t.silenceSubtitle}</p>

      {/* Affirmation card */}
      <div className="rounded-card bg-teal text-white p-6 shadow-sm mb-5">
        <div className="flex items-center justify-between mb-3">
          <Sparkles className="w-5 h-5 text-gold-light" />
          <button
            type="button"
            onClick={() => speak(affirmationText)}
            aria-label={t.readAloud}
            className="rounded-full bg-white/15 p-2 hover:bg-white/25"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
        <p className="text-lg font-medium leading-relaxed font-ethiopic mb-5">
          {affirmationText}
        </p>
        <button
          type="button"
          onClick={() => setIndex((i) => (i + 1) % SILENCE_BREAKER_AFFIRMATIONS.length)}
          className="rounded-full bg-white text-teal-dark px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-teal-light min-h-[38px]"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {t.nextAffirmation}
        </button>
      </div>

      {/* Gentle check-in */}
      <div className="rounded-card bg-white border border-teal/15 p-5 mb-5 space-y-3">
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-gold-dark shrink-0" />
          <h2 className="text-sm font-semibold text-teal-dark">{t.checkInPrompt}</h2>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setCheckInChoice('calm')}
            className="rounded-card border border-teal/15 bg-cream/60 px-4 py-3 text-left text-sm font-medium text-teal-dark hover:bg-teal-light min-h-[44px]"
          >
            {t.checkInCalm}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="rounded-card border border-teal/15 bg-cream/60 px-4 py-3 text-left text-sm font-medium text-teal-dark hover:bg-teal-light flex items-center justify-between min-h-[44px]"
          >
            <span>{t.checkInQuestions}</span>
            <ArrowRight className="w-4 h-4 text-teal" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('findHelp')}
            className="rounded-card border border-teal/15 bg-cream/60 px-4 py-3 text-left text-sm font-medium text-teal-dark hover:bg-teal-light flex items-center justify-between min-h-[44px]"
          >
            <span>{t.checkInSupport}</span>
            <ArrowRight className="w-4 h-4 text-teal" />
          </button>
        </div>

        {checkInChoice === 'calm' && (
          <p className="text-sm text-teal-dark bg-teal-light/60 rounded-card p-3 fade-in">
            {t.checkInCalmReply}
          </p>
        )}
      </div>

      {/* Positive rights, dignity & boundaries */}
      <h2 className="text-base font-semibold text-teal-dark mb-3">{t.silenceTopicsTitle}</h2>
      <div className="space-y-3">
        {SILENCE_BREAKER_TOPICS.map((topic) => (
          <div
            key={topic.id}
            className="rounded-card bg-white border border-teal/15 p-4 space-y-1.5"
          >
            <h3 className="text-sm font-semibold text-teal-dark">
              {isAm ? topic.titleAm : topic.titleEn}
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              {isAm ? topic.bodyAm : topic.bodyEn}
            </p>
          </div>
        ))}
      </div>
    </ScreenShell>
  );
}

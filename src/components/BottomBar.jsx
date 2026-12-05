import { PhoneCall } from 'lucide-react';

export default function BottomBar({ t }) {
  return (
    <div className="w-full bg-danger text-white text-xs sm:text-sm font-medium px-3.5 py-3 rounded-card flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
      <div className="flex items-center gap-1.5">
        <PhoneCall className="w-4 h-4 shrink-0" />
        <span>{t.emergencyBarLabel}</span>
      </div>
      <div className="flex items-center gap-2 font-bold">
        <a href="tel:7711" className="underline underline-offset-2 px-1.5 py-0.5 rounded bg-white/15">
          {t.gbvShortLabel}
        </a>
        <a href="tel:991" className="underline underline-offset-2 px-1.5 py-0.5 rounded bg-white/15">
          {t.policeShortLabel}
        </a>
        <a href="tel:907" className="underline underline-offset-2 px-1.5 py-0.5 rounded bg-white/15">
          {t.ambulanceShortLabel}
        </a>
      </div>
    </div>
  );
}

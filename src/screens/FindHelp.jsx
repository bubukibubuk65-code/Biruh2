import { useState } from 'react';
import {
  Phone,
  Navigation,
  Clock,
  FileText,
  Coins,
  MapPin,
  Building2,
  ShieldCheck,
  AlertTriangle,
  ArrowLeft,
  Info,
} from 'lucide-react';
import ScreenShell from '@/components/ScreenShell';
import BottomBar from '@/components/BottomBar';
import ExitButton from '@/components/ExitButton';
import { VERIFIED_SERVICES, UNVERIFIED_DEMO_SERVICES } from '@/data/servicesDirectory';
import { REGIONS } from '@/data/mockData';

const FILTERS = [
  'filterAll',
  'filterOneStop',
  'filterPolice',
  'filterHealth',
  'filterLegal',
  'filterShelter',
  'filterCounselling',
];

const FILTER_TYPE = {
  filterAll: null,
  filterOneStop: 'onestop',
  filterPolice: 'police',
  filterHealth: 'health',
  filterLegal: 'legal',
  filterShelter: 'shelter',
  filterCounselling: 'counselling',
};

function isSafeExternalUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function FindHelp({
  t,
  lang,
  location,
  onBackHome,
  onExit,
  languageSwitcher,
}) {
  const [filter, setFilter] = useState('filterAll');
  const [regionFilter, setRegionFilter] = useState(
    typeof location === 'string' && REGIONS.includes(location) ? location : 'all'
  );
  const [showDemo, setShowDemo] = useState(false);
  const [gpsCoords, setGpsCoords] = useState(
    location && typeof location === 'object' ? location : null
  );
  const [gpsStatus, setGpsStatus] = useState('idle');

  const isAm = lang === 'am';

  const visibleVerified = VERIFIED_SERVICES.filter((p) => {
    const targetType = FILTER_TYPE[filter];
    const matchesCategory =
      !targetType ||
      p.category === targetType ||
      (Array.isArray(p.secondaryCategories) && p.secondaryCategories.includes(targetType));

    const matchesRegion =
      regionFilter === 'all' ||
      p.regionCode === 'national' ||
      p.regionCode === regionFilter;

    return matchesCategory && matchesRegion;
  });

  const requestGpsOnce = () => {
    if (!navigator.geolocation) {
      setGpsStatus('failed');
      return;
    }
    setGpsStatus('working');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsCoords({
          lat: Math.round(pos.coords.latitude * 1000) / 1000,
          lng: Math.round(pos.coords.longitude * 1000) / 1000,
        });
        setGpsStatus('done');
      },
      (err) => {
        setGpsStatus(err && err.code === 1 ? 'denied' : 'failed');
      },
      { timeout: 8000 }
    );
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

      <h1 className="text-2xl font-bold text-teal-dark font-ethiopic mb-1">
        {t.findHelpTitle}
      </h1>
      <p className="text-sm text-stone-600 mb-3 leading-relaxed">{t.findHelpHint}</p>

      <div className="rounded-card bg-teal-light/60 border border-teal/15 p-3 mb-4 text-xs text-teal-dark flex items-start gap-2">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-teal" />
        <span>{t.offlineDirectoryNote}</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 mb-3">
        <select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          aria-label={t.changeArea}
          className="flex-1 rounded-card border border-teal/20 bg-white px-3 py-2.5 text-sm text-teal-dark min-h-[44px]"
        >
          <option value="all">{t.allRegions}</option>
          {REGIONS.map((r) => (
            <option key={r} value={r}>
              {t[r]}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={requestGpsOnce}
          className="rounded-card border border-teal/25 bg-white px-3.5 py-2.5 text-xs font-medium text-teal hover:bg-teal-light flex items-center justify-center gap-1.5 min-h-[44px]"
        >
          <MapPin className="w-4 h-4 shrink-0" />
          <span>{t.requestGpsBtn}</span>
        </button>
      </div>

      {gpsCoords && (
        <p className="text-xs text-teal mb-3">
          GPS: {gpsCoords.lat}°, {gpsCoords.lng}°
        </p>
      )}
      {gpsStatus === 'denied' && <p className="text-xs text-danger mb-3">{t.gpsDenied}</p>}
      {gpsStatus === 'failed' && <p className="text-xs text-danger mb-3">{t.gpsFailed}</p>}

      <div className="flex gap-2 overflow-x-auto pb-3 -mx-4 px-4 mb-2">
        {FILTERS.map((f) => (
          <button
            type="button"
            key={f}
            onClick={() => setFilter(f)}
            className={`shrink-0 min-h-[44px] rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
              filter === f
                ? 'bg-teal text-white'
                : 'bg-white text-teal border border-teal/20 hover:bg-teal-light'
            }`}
          >
            {t[f]}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4 mt-3">
        {visibleVerified.map((p) => (
          <ServiceCard key={p.id} p={p} t={t} isAm={isAm} />
        ))}
      </div>

      <div className="mt-8 pt-4 border-t border-stone-200">
        <button
          type="button"
          onClick={() => setShowDemo((s) => !s)}
          className="text-xs font-medium text-stone-500 underline hover:text-teal-dark"
        >
          {showDemo ? t.hideDemoRecords : t.showDemoRecords}
        </button>

        {showDemo && (
          <div className="mt-3 space-y-3 fade-in">
            <div className="rounded-card bg-danger/10 border border-danger/30 p-3 text-xs text-danger font-medium flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{t.demoWarningBanner}</span>
            </div>
            {UNVERIFIED_DEMO_SERVICES.map((p) => (
              <ServiceCard key={p.id} p={p} t={t} isAm={isAm} />
            ))}
          </div>
        )}
      </div>
    </ScreenShell>
  );
}

function ServiceCard({ p, t, isAm }) {
  const isVerified = p.verificationStatus === 'verified';
  const name = isAm ? p.nameAm : p.name;
  const location = isAm ? p.locationAm : p.location;
  const services = isAm ? p.servicesAm : p.services;
  const hours = isAm ? p.hoursAm : p.hours;
  const bring = isAm ? p.bringAm : p.bring;
  const cost = isAm ? p.costAm : p.cost;
  const directionsNote = isAm ? p.directionsNoteAm : p.directionsNote;
  const validDirections = isSafeExternalUrl(p.directionsUrl);

  return (
    <article
      className={`rounded-card bg-white border p-5 fade-in ${
        isVerified ? 'border-teal/15' : 'border-danger/40 bg-danger/5'
      }`}
    >
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-9 rounded-full bg-teal-light flex items-center justify-center shrink-0">
          <Building2 className="w-4 h-4 text-teal" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-teal-dark leading-snug">{name}</h2>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <span className="rounded-full bg-gold-light px-2.5 py-0.5 text-xs font-medium text-gold-dark">
              {t[p.typeKey] || p.category}
            </span>
            {isVerified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-light px-2.5 py-0.5 text-xs font-medium text-teal-dark">
                <ShieldCheck className="w-3.5 h-3.5" />
                {t.verifiedBadge}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-danger/15 px-2.5 py-0.5 text-xs font-semibold text-danger">
                <AlertTriangle className="w-3.5 h-3.5" />
                {t.unverifiedBadge}
              </span>
            )}
          </div>
        </div>
      </div>

      <dl className="text-sm text-stone-700 space-y-2 mb-4">
        <div className="flex items-start gap-2">
          <MapPin className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
          <span>{location}</span>
        </div>
        <div>
          <span className="font-medium text-teal-dark">{t.servicesLabel}:</span> {services}
        </div>
        <div className="flex items-start gap-2">
          <Clock className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
          <span>
            <span className="font-medium">{t.hours}:</span> {hours}
          </span>
        </div>
        <div className="flex items-start gap-2">
          <FileText className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
          <span>
            <span className="font-medium">{t.bring}:</span> {bring}
          </span>
        </div>
        <div className="flex items-start gap-2">
          <Coins className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
          <span>
            <span className="font-medium">{t.cost}:</span> {cost}
          </span>
        </div>
        <div className="text-xs text-stone-500 pt-1 border-t border-stone-100">
          <span className="font-medium">{t.sourceLabel}:</span> {p.verificationSource} (
          {p.lastVerifiedDate})
        </div>
      </dl>

      {isVerified && (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2.5">
            {p.phone && (
              <a
                href={`tel:${p.phone}`}
                className="flex-1 min-h-[44px] rounded-full bg-teal py-2.5 px-3 text-center text-sm font-semibold text-white hover:bg-teal-dark transition-colors duration-200 flex items-center justify-center gap-1.5"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>
                  {t.call}: {p.phone}
                </span>
              </a>
            )}
            {validDirections && (
              <a
                href={p.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] rounded-full bg-white border border-teal/30 py-2.5 px-3 text-center text-sm font-medium text-teal hover:bg-teal-light transition-colors duration-200 flex items-center justify-center gap-1.5"
              >
                <Navigation className="w-4 h-4 shrink-0" />
                <span>{t.directions}</span>
              </a>
            )}
          </div>
          {directionsNote && (
            <p className="text-xs text-stone-500 leading-relaxed">{directionsNote}</p>
          )}
        </div>
      )}
    </article>
  );
}

import { useState } from 'react';
import { translations } from '@/i18n/translations';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import DecoyScreen from '@/screens/DecoyScreen';
import LanguageScreen from '@/screens/LanguageScreen';
import AccessScreen from '@/screens/AccessScreen';
import HomeScreen from '@/screens/HomeScreen';
import ReportFlow from '@/screens/ReportFlow';
import ReportDone from '@/screens/ReportDone';
import ReportStatus from '@/screens/ReportStatus';
import FindHelp from '@/screens/FindHelp';
import RecordScreen from '@/screens/RecordScreen';
import LearnScreen from '@/screens/LearnScreen';
import SilenceBreakerScreen from '@/screens/SilenceBreakerScreen';
import NeighbourSafeScreen from '@/screens/NeighbourSafeScreen';

type LangCode = 'en' | 'am' | 'om' | 'ti';
type ScreenName =
  | 'decoy'
  | 'language'
  | 'access'
  | 'home'
  | 'report'
  | 'reportDone'
  | 'myReports'
  | 'findHelp'
  | 'record'
  | 'learn'
  | 'silenceBreaker'
  | 'neighbourSafe';

interface ReportDraft {
  reportType?: string;
  when?: string;
  safe?: string;
  contactWho?: string;
  contactHow?: string;
  locationMode?: string;
  region?: string;
  city?: string;
  subcity?: string;
  gpsCoords?: { lat: number; lng: number } | null;
  consent?: string;
}

interface CompletedReport extends ReportDraft {
  caseKey: string;
  createdAt: string;
  updatedAt: string;
  status: string;
}

export default function App() {
  const [screen, setScreen] = useState<ScreenName>('decoy');
  const [lang, setLang] = useState<LangCode>('en');
  const [reportDraft, setReportDraft] = useState<ReportDraft>({});
  const [completedReport, setCompletedReport] = useState<CompletedReport | null>(null);
  const [selectedCaseKey, setSelectedCaseKey] = useState<string>('');
  const [location, setLocation] = useState<{ lat: number; lng: number } | string | null>(null);
  // Vault passphrase exists ONLY in React memory while unlocked; cleared immediately on Quick Exit.
  const [vaultPassphrase, setVaultPassphrase] = useState<string>('');

  const t = translations[lang] ?? translations.en;

  // Quick Exit clears active in-memory session state and returns to the neutral puzzle.
  // Saved Encrypted Evidence Vault items in IndexedDB are NOT automatically deleted.
  const exitToDecoy = () => {
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    setScreen('decoy');
    setLang('en');
    setReportDraft({});
    setCompletedReport(null);
    setSelectedCaseKey('');
    setLocation(null);
    setVaultPassphrase('');
  };

  const handleEnterApp = () => {
    setScreen('language');
  };

  const handleGuest = () => {
    setScreen('home');
  };

  const handleOpenLocalCase = (localCase: CompletedReport) => {
    setCompletedReport(localCase);
    setSelectedCaseKey(localCase.caseKey);
    setScreen('myReports');
  };

  const handleReportComplete = (report: CompletedReport) => {
    setCompletedReport(report);
    setSelectedCaseKey(report.caseKey);
    if (report.gpsCoords) setLocation(report.gpsCoords);
    else if (report.region) setLocation(report.region);
    setReportDraft({});
    setScreen('reportDone');
  };

  const languageSwitcher = (
    <LanguageSwitcher lang={lang} onChange={(code: LangCode) => setLang(code)} t={t} />
  );

  let content = null;
  if (screen === 'decoy') {
    content = <DecoyScreen t={t} onEnterApp={handleEnterApp} />;
  } else if (screen === 'language') {
    content = (
      <LanguageScreen
        t={t}
        lang={lang}
        onLangChange={(code: LangCode) => setLang(code)}
        onContinue={() => setScreen('access')}
        onExit={exitToDecoy}
      />
    );
  } else if (screen === 'access') {
    content = (
      <AccessScreen
        t={t}
        onGuest={handleGuest}
        onOpenLocalCase={handleOpenLocalCase}
        onExit={exitToDecoy}
        languageSwitcher={languageSwitcher}
      />
    );
  } else if (screen === 'home') {
    content = (
      <HomeScreen
        t={t}
        languageSwitcher={languageSwitcher}
        onExit={exitToDecoy}
        onNavigate={(next: ScreenName) => setScreen(next)}
        onOpenAccessSettings={() => setScreen('access')}
      />
    );
  } else if (screen === 'report') {
    content = (
      <ReportFlow
        t={t}
        draft={reportDraft}
        setDraft={setReportDraft}
        onComplete={handleReportComplete}
        onBackHome={() => setScreen('home')}
        onExit={exitToDecoy}
        languageSwitcher={languageSwitcher}
      />
    );
  } else if (screen === 'reportDone' && completedReport) {
    content = (
      <ReportDone
        t={t}
        report={completedReport}
        onExit={exitToDecoy}
        languageSwitcher={languageSwitcher}
        onViewCases={() => setScreen('myReports')}
        onHome={() => setScreen('home')}
      />
    );
  } else if (screen === 'myReports') {
    content = (
      <ReportStatus
        t={t}
        sessionReport={completedReport}
        selectedCaseKey={selectedCaseKey}
        onBackHome={() => setScreen('home')}
        onExit={exitToDecoy}
        languageSwitcher={languageSwitcher}
      />
    );
  } else if (screen === 'findHelp') {
    content = (
      <FindHelp
        t={t}
        lang={lang}
        location={location}
        onBackHome={() => setScreen('home')}
        onExit={exitToDecoy}
        languageSwitcher={languageSwitcher}
      />
    );
  } else if (screen === 'record') {
    content = (
      <RecordScreen
        t={t}
        vaultPassphrase={vaultPassphrase}
        setVaultPassphrase={setVaultPassphrase}
        defaultCaseKey={completedReport?.caseKey || ''}
        onBackHome={() => setScreen('home')}
        onExit={exitToDecoy}
        languageSwitcher={languageSwitcher}
      />
    );
  } else if (screen === 'learn') {
    content = (
      <LearnScreen
        t={t}
        lang={lang}
        onNavigate={(next: ScreenName) => setScreen(next)}
        onBackHome={() => setScreen('home')}
        onExit={exitToDecoy}
        languageSwitcher={languageSwitcher}
      />
    );
  } else if (screen === 'silenceBreaker') {
    content = (
      <SilenceBreakerScreen
        t={t}
        lang={lang}
        onNavigate={(next: ScreenName) => setScreen(next)}
        onBackHome={() => setScreen('home')}
        onExit={exitToDecoy}
        languageSwitcher={languageSwitcher}
      />
    );
  } else if (screen === 'neighbourSafe') {
    content = (
      <NeighbourSafeScreen
        t={t}
        onNavigate={(next: ScreenName) => setScreen(next)}
        onBackHome={() => setScreen('home')}
        onExit={exitToDecoy}
        languageSwitcher={languageSwitcher}
      />
    );
  }

  return (
    <div className="min-h-screen bg-cream flex justify-center">
      <div className="w-full max-w-[430px] bg-cream min-h-screen relative">
        {content}
      </div>
    </div>
  );
}

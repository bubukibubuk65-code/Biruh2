import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, Printer, Download, FolderCheck, Home } from 'lucide-react';
import ScreenShell from '@/components/ScreenShell';
import BottomBar from '@/components/BottomBar';
import PrivacyBadge from '@/components/PrivacyBadge';
import ExitButton from '@/components/ExitButton';

export default function ReportDone({
  t,
  report,
  onExit,
  languageSwitcher,
  onViewCases,
  onHome,
}) {
  const caseKey = report?.caseKey || '';
  const isLocallySaved = report?.status === 'locally_saved';

  const downloadSummary = () => {
    if (!report) return;
    const exportPayload = {
      app: 'BIRUH',
      note: 'Local case summary generated on device. No server submission occurred.',
      caseKey: report.caseKey,
      status: report.status,
      consent: report.consent,
      reportType: report.reportType ?? null,
      when: report.when ?? null,
      safe: report.safe ?? null,
      contactWho: report.contactWho ?? null,
      contactHow: report.contactHow ?? null,
      region: report.region ?? null,
      city: report.city ?? null,
      subcity: report.subcity ?? null,
      gpsCoords: report.gpsCoords ?? null,
      createdAt: report.createdAt,
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `biruh-case-${caseKey}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <ScreenShell
      footer={t.footerNote}
      language={languageSwitcher}
      privacy={<PrivacyBadge t={t} />}
      topRight={<ExitButton onExit={onExit} t={t} />}
      bottom={<BottomBar t={t} />}
    >
      <div className="flex flex-col items-center text-center pt-4 fade-in">
        <CheckCircle2 className="w-12 h-12 text-teal mb-4" />
        <h1 className="text-2xl font-bold text-teal-dark font-ethiopic mb-5 leading-snug">
          {isLocallySaved ? t.doneTitle : t.doneTitleMemoryOnly}
        </h1>

        <div className="w-full max-w-[340px] rounded-card bg-white border border-teal/15 p-6 shadow-sm mb-4 print:border-black">
          <p className="text-sm font-medium text-stone-500 mb-1">{t.doneKey}</p>
          <p className="text-xl font-bold tracking-wider text-teal-dark mb-1 select-all">
            {caseKey}
          </p>
          <p className="text-xs text-teal font-medium mb-4">
            {report?.consent ? t[report.consent] : t.consentAnonymous} •{' '}
            {isLocallySaved ? t.stageLocallySaved : t.stageLocalDraft}
          </p>

          <div className="flex justify-center mb-4">
            <div className="rounded-card bg-white p-3 border border-teal/10">
              <QRCodeSVG value={caseKey} size={136} fgColor="#0F5C63" />
            </div>
          </div>

          <p className="text-sm text-teal-dark font-medium leading-relaxed">
            {t.doneQrNote}
          </p>
        </div>

        <p className="text-xs text-stone-600 leading-relaxed max-w-[330px] mb-5 bg-gold-light/70 border border-gold/30 rounded-card p-3">
          {t.doneContactNote}
        </p>

        <div className="w-full max-w-[340px] flex flex-col gap-2.5 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="w-full rounded-full bg-white border border-teal/30 py-3 text-sm font-semibold text-teal hover:bg-teal-light transition-colors duration-200 flex items-center justify-center gap-2 min-h-[44px]"
          >
            <Printer className="w-4 h-4" />
            {t.printCaseCard}
          </button>

          <button
            type="button"
            onClick={downloadSummary}
            className="w-full rounded-full bg-white border border-teal/30 py-3 text-sm font-semibold text-teal hover:bg-teal-light transition-colors duration-200 flex items-center justify-center gap-2 min-h-[44px]"
          >
            <Download className="w-4 h-4" />
            {t.exportCaseJson}
          </button>

          <button
            type="button"
            onClick={onViewCases}
            className="w-full rounded-full bg-teal-light border border-teal/20 py-3 text-sm font-semibold text-teal-dark hover:bg-teal/15 transition-colors duration-200 flex items-center justify-center gap-2 min-h-[44px]"
          >
            <FolderCheck className="w-4 h-4" />
            {t.viewCaseStatus}
          </button>

          <button
            type="button"
            onClick={onHome}
            className="w-full rounded-full bg-teal py-3.5 text-base font-semibold text-white hover:bg-teal-dark transition-colors duration-200 flex items-center justify-center gap-2 min-h-[48px]"
          >
            <Home className="w-4 h-4" />
            {t.returnHome}
          </button>
        </div>
      </div>
    </ScreenShell>
  );
}

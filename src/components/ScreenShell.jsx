import OfflineIndicator from '@/components/OfflineIndicator';

export default function ScreenShell({
  children,
  topRight,
  bottom,
  language,
  privacy,
  footer,
  offlineLabel,
}) {
  return (
    <div className="flex flex-col min-h-screen fade-in">
      <header className="flex items-center justify-between gap-2 px-4 pt-4 print:hidden">
        <div className="flex items-center gap-2">{privacy}</div>
        <div className="flex items-center gap-2">
          {language}
          {topRight}
        </div>
      </header>
      <OfflineIndicator
        label={
          offlineLabel ||
          'Offline mode: Educational guides, Silence Breaker, saved contacts, local drafts, and Evidence Vault work offline.'
        }
      />
      <main className="flex-1 px-4 py-5">{children}</main>
      {footer && (
        <p className="px-4 pb-3 text-center text-xs text-stone-500 print:hidden">{footer}</p>
      )}
      {bottom && <div className="px-4 pb-6 print:hidden">{bottom}</div>}
    </div>
  );
}

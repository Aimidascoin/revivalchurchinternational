import { useState, useEffect } from 'react';
import { Navbar, AppPage } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { ConnectPage } from './components/ConnectPage';
import { MembershipPage } from './components/MembershipPage';
import { WatchPage } from './components/WatchPage';
import { CarePage } from './components/CarePage';
import { CompassionPage } from './components/CompassionPage';
import { MinistriesPage } from './components/MinistriesPage';
import { CampusesPage } from './components/CampusesPage';
import { GivePage } from './components/GivePage';
import { ContactPage } from './components/ContactPage';
import { WhatsAppButton } from './components/WhatsAppButton';
import { GivingModal } from './components/GivingModal';
import { PrayerRequestModal } from './components/PrayerRequestModal';
import { PlanVisitModal } from './components/PlanVisitModal';
import { LiveStreamModal } from './components/LiveStreamModal';
import { DownloadModal } from './components/DownloadModal';
import { PaymentReturnNotice } from './components/PaymentReturnNotice';
import { StitchThankYouModal } from './components/StitchThankYouModal';
import { Footer } from './components/Footer';

export default function App() {
  const getPageFromHash = (): AppPage => {
    if (typeof window === 'undefined') return 'home';
    const hash = window.location.hash.toLowerCase().replace('#', '');
    // Herbert Mulondo Compassion Foundation standalone page
    if (hash.includes('compassion')) return 'compassion';
    if (hash.includes('connect')) return 'connect';
    if (hash.includes('membership')) return 'membership';
    // #watchlive / #live / #livestream open the RCI livestream page as an overlay
    if (hash.includes('live')) return 'home';
    if (hash.includes('watch') || hash.includes('sermons')) return 'watch';
    if (hash.includes('care') || hash.includes('prayer')) return 'care';
    if (hash.includes('ministr')) return 'ministries';
    if (hash.includes('campus') || hash.includes('location')) return 'campuses';
    if (hash.includes('give') || hash.includes('tithe') || hash.includes('vision')) return 'give';
    if (hash.includes('contact')) return 'contact';
    return 'home';
  };

  const [currentPage, setCurrentPage] = useState<AppPage>(getPageFromHash);

  const [isLiveOpen, setIsLiveOpen] = useState(false);
  const [isGiveOpen, setIsGiveOpen] = useState(false);
  const [giveIntent, setGiveIntent] = useState<{ fund?: string; amount?: string }>({});
  const [isVisitOpen, setIsVisitOpen] = useState(false);
  const [isPrayerOpen, setIsPrayerOpen] = useState(false);
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const selectedVisitCampus = 'Paarl Campus';

  // Open the secure giving flow. A fund/amount chosen in the live stream is
  // carried through; the stream stays open underneath while the visitor gives.
  const openGive = (intent?: { fund?: string; amount?: string }) => {
    setGiveIntent(intent ?? {});
    setIsGiveOpen(true);
  };

  // Sync hash changes (e.g. browser back/forward) and open the livestream
  // page for #watchlive / #live hashes — including a direct page load.
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash.includes('live')) {
        setIsLiveOpen(true);
        return;
      }
      setIsLiveOpen(false);
      setCurrentPage(getPageFromHash());
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const handleNavigate = (page: AppPage) => {
    setCurrentPage(page);
    window.location.hash = page === 'home' ? '' : page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Request Emergency Assistance: open the 24/7 prayer / emergency form on Care.
  const requestEmergency = () => {
    handleNavigate('care');
    window.setTimeout(() => {
      document.getElementById('prayer-altar')?.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  // Open the livestream page and reflect it in the URL (#watchlive).
  const openLive = () => {
    window.location.hash = 'watchlive';
    setIsLiveOpen(true);
  };

  // Close the livestream page and clear its hash so it can reopen cleanly.
  const closeLive = () => {
    setIsLiveOpen(false);
    if (window.location.hash.toLowerCase().includes('live')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full bg-slate-950 text-slate-100 flex flex-col selection:bg-blue-600 selection:text-white">
      {/* Top Navigation Bar with Multi-Page Routing */}
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenLive={openLive}
        onOpenGive={openGive}
        onOpenVisit={() => setIsVisitOpen(true)}
        onOpenPrayer={() => setIsPrayerOpen(true)}
        onOpenDownload={() => setIsDownloadOpen(true)}
      />

      {/* Main Content: Distinct page for each button with unique information */}
      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onOpenLive={openLive}
            onOpenVisit={() => setIsVisitOpen(true)}
            onOpenPrayer={() => setIsPrayerOpen(true)}
            onOpenGive={openGive}
          />
        )}

        {currentPage === 'connect' && (
          <ConnectPage
            onNavigateHome={() => handleNavigate('home')}
            onOpenVisit={() => setIsVisitOpen(true)}
            onOpenPrayer={() => handleNavigate('care')}
          />
        )}

        {currentPage === 'membership' && (
          <MembershipPage
            onNavigateHome={() => handleNavigate('home')}
            onOpenVisit={() => setIsVisitOpen(true)}
            onOpenPrayer={() => handleNavigate('care')}
          />
        )}

        {currentPage === 'watch' && (
          <WatchPage
            onNavigateHome={() => handleNavigate('home')}
            onOpenGive={() => handleNavigate('give')}
            onOpenPrayer={() => handleNavigate('care')}
          />
        )}

        {currentPage === 'care' && (
          <CarePage
            onNavigateHome={() => handleNavigate('home')}
          />
        )}

        {currentPage === 'compassion' && (
          <CompassionPage
            onNavigateHome={() => handleNavigate('home')}
            onOpenGive={() => setIsGiveOpen(true)}
            onRequestEmergency={requestEmergency}
          />
        )}

        {currentPage === 'ministries' && (
          <MinistriesPage
            onNavigateHome={() => handleNavigate('home')}
            onOpenVisit={() => setIsVisitOpen(true)}
            onOpenPrayer={() => handleNavigate('care')}
          />
        )}

        {currentPage === 'campuses' && (
          <CampusesPage
            onNavigateHome={() => handleNavigate('home')}
            onOpenLive={openLive}
          />
        )}

        {currentPage === 'give' && (
          <GivePage
            onNavigateHome={() => handleNavigate('home')}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage
            onNavigateHome={() => handleNavigate('home')}
          />
        )}
      </main>

      {/* Global Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenGive={openGive}
        onOpenPrayer={() => setIsPrayerOpen(true)}
        onOpenVisit={() => setIsVisitOpen(true)}
        onOpenDownload={() => setIsDownloadOpen(true)}
      />

      {/* RCI-branded receipt after returning from Yoco */}
      <PaymentReturnNotice
        onNavigateGive={() => handleNavigate('give')}
        onNavigateHome={() => handleNavigate('home')}
      />

      {/* Thank-you popup after a Stitch donation, then home page */}
      <StitchThankYouModal onNavigateHome={() => handleNavigate('home')} />

      {/* Interactive Global Modals */}
      <GivingModal
        isOpen={isGiveOpen}
        initialFund={giveIntent.fund}
        initialAmount={giveIntent.amount}
        onClose={() => setIsGiveOpen(false)}
      />

      <PrayerRequestModal
        isOpen={isPrayerOpen}
        onClose={() => setIsPrayerOpen(false)}
      />

      <PlanVisitModal
        isOpen={isVisitOpen}
        defaultCampus={selectedVisitCampus}
        onClose={() => setIsVisitOpen(false)}
      />

      <LiveStreamModal
        isOpen={isLiveOpen}
        onClose={closeLive}
        onOpenGive={openGive}
        onOpenPrayer={() => setIsPrayerOpen(true)}
      />

      <DownloadModal
        isOpen={isDownloadOpen}
        onClose={() => setIsDownloadOpen(false)}
      />

      <WhatsAppButton />
    </div>
  );
}

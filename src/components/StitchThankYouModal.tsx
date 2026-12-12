import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Heart } from 'lucide-react';

interface StitchThankYouModalProps {
  onNavigateHome: () => void;
}

/** Set by GivePage when the visitor opens the Stitch donation link. */
export const STITCH_DONATION_KEY = 'rci_stitch_donation_started_at';

/** Only thank the visitor if they were away long enough to have paid. */
const MIN_AWAY_MS = 8000;

/** Ignore a stale pending donation after two hours. */
const MAX_PENDING_MS = 2 * 60 * 60 * 1000;

/**
 * Stitch payment links do not redirect back to the merchant site, so the site
 * watches for the visitor returning to this tab after opening the Stitch link.
 * A `?donation=success` / `?stitch=success` return URL is also supported for
 * when Stitch is configured to redirect back.
 */
export const StitchThankYouModal: React.FC<StitchThankYouModalProps> = ({ onNavigateHome }) => {
  const [visible, setVisible] = useState(false);
  const navigateHomeRef = useRef(onNavigateHome);
  navigateHomeRef.current = onNavigateHome;

  useEffect(() => {
    const cleanUrl = () => {
      const url = new URL(window.location.href);
      url.searchParams.delete('donation');
      url.searchParams.delete('stitch');
      window.history.replaceState({}, '', url.toString());
    };

    const params = new URLSearchParams(window.location.search);
    if (params.get('donation') === 'success' || params.get('stitch') === 'success') {
      sessionStorage.removeItem(STITCH_DONATION_KEY);
      cleanUrl();
      navigateHomeRef.current();
      setVisible(true);
      return;
    }

    const startedAt = Number(sessionStorage.getItem(STITCH_DONATION_KEY) || 0);
    if (!startedAt) return;
    if (Date.now() - startedAt > MAX_PENDING_MS) {
      sessionStorage.removeItem(STITCH_DONATION_KEY);
      return;
    }

    const mountedAt = Date.now();
    const handleReturn = () => {
      if (document.visibilityState !== 'visible') return;
      // Ignore focus/visibility events fired by the initial page load itself.
      if (Date.now() - mountedAt < 1000) return;
      const elapsed = Date.now() - startedAt;
      // Still away too briefly to have paid — keep the pending flag for a later return.
      if (elapsed < MIN_AWAY_MS) return;
      sessionStorage.removeItem(STITCH_DONATION_KEY);
      navigateHomeRef.current();
      setVisible(true);
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) handleReturn();
    };

    document.addEventListener('visibilitychange', handleReturn);
    window.addEventListener('focus', handleReturn);
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      document.removeEventListener('visibilitychange', handleReturn);
      window.removeEventListener('focus', handleReturn);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md">
      <div className="w-full max-w-lg rounded-3xl border border-emerald-500/40 bg-slate-950 p-7 text-center shadow-2xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-900">
          <CheckCircle2 className="h-8 w-8 text-emerald-400" />
        </div>
        <div className="mt-4 flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
          <Heart className="h-3.5 w-3.5" />
          Herbert Mulondo Ministries
        </div>
        <h3 className="mt-2 text-2xl font-extrabold text-white">Thank You for Your Financial Giving</h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-300">
          Your generous gift has been received. May the Lord bless you abundantly, and may every
          seed you have sown return with a testimony.
        </p>
        <button
          type="button"
          onClick={() => setVisible(false)}
          className="mt-6 w-full rounded-xl bg-amber-400 px-5 py-3 text-xs font-black text-slate-950 transition-colors hover:bg-amber-300 cursor-pointer"
        >
          Return to Home Page
        </button>
      </div>
    </div>
  );
};

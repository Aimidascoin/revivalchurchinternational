import React from 'react';
import { useLiveStatus } from '../lib/liveStream';

interface LiveTickerProps {
  /** Tapping the ticker opens the live theater. */
  onOpenLive: () => void;
}

/** One half of the seamless loop: the phrase repeated enough to fill a wide screen. */
const phrases = Array.from({ length: 4 });

/**
 * "We are Live" ticker.
 *
 * Rendered only while the backend confirms the broadcast is on air, and only on
 * the home page. The track holds two identical halves and slides exactly one
 * half to the left, so the text runs right-to-left and loops without a jump.
 * Tapping anywhere on it opens the live stream.
 */
export const LiveTicker: React.FC<LiveTickerProps> = ({ onOpenLive }) => {
  const { isLive, loading } = useLiveStatus();

  if (loading || !isLive) return null;

  const half = (
    <div className="flex shrink-0 items-center gap-6 pr-6 sm:gap-10 sm:pr-10">
      {phrases.map((_, index) => (
        <span
          key={index}
          className="flex shrink-0 items-center gap-2.5 text-[11px] font-black uppercase tracking-[0.28em] text-emerald-200 sm:text-xs sm:tracking-[0.32em]"
        >
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_2px_rgba(16,185,129,0.75)]" />
          </span>
          We are Live
          <span className="text-emerald-400/60">•</span>
        </span>
      ))}
    </div>
  );

  return (
    <button
      type="button"
      onClick={onOpenLive}
      aria-label="We are live — open the live stream"
      className="group block w-full cursor-pointer overflow-hidden border-b border-emerald-500/40 bg-gradient-to-r from-emerald-950 via-emerald-900/70 to-emerald-950 py-2 text-left"
    >
      <div
        aria-hidden
        className="rci-ticker flex w-max items-center group-hover:[animation-play-state:paused]"
      >
        {half}
        {half}
      </div>
    </button>
  );
};

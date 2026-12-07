import React, { useRef, useState } from 'react';
import { Users, Volume2, VolumeX, Maximize } from 'lucide-react';
import { embedUrl, useLiveStatus } from '../lib/liveStream';
import { LiveIndicator } from './LiveIndicator';

/**
 * Thumbnail shown while no live stream is on: it stays up from the moment the
 * broadcast stops until another live stream goes live, then the stream returns.
 */
const offlineImg = 'images/offline_thumbnail.jpg';

interface LiveStreamPlayerProps {
  /** Extra classes applied to the 16:9 frame. */
  className?: string;
  /**
   * Fill the parent box instead of keeping a 16:9 aspect ratio. Used by the
   * live theater so the stream can grow to the full height of the screen.
   */
  fill?: boolean;
}

/**
 * RCI-branded live player.
 *
 * The broadcast is delivered through the church's private embed (branding
 * suppressed with modestbranding), so viewers only ever see the Revival Church
 * International experience: the flickering green LIVE light, the RCI plate and
 * our own viewer counter. While no live stream is on — before it starts, after
 * it stops, or when the status can't be confirmed — the frame shows the RCI
 * offline thumbnail and keeps showing it until another live stream goes live.
 *
 * Encoder/ingest settings stay in the backend (VITE_YOUTUBE_LIVE_ID /
 * YOUTUBE_STREAM_KEY) and are never rendered here.
 */
export const LiveStreamPlayer: React.FC<LiveStreamPlayerProps> = ({
  className = '',
  fill = false,
}) => {
  const status = useLiveStatus();
  const embed = embedUrl({ autoplay: true, muted: true });
  // Render YouTube's own player ONLY while a live stream is confirmed. When the
  // stream stops (or no broadcast is scheduled), we fall back to our own RCI
  // offline thumbnail instead of YouTube's offline state, and remount the
  // player automatically once another live stream goes live.
  const hasEmbed = embed !== null;
  const isLive = status.isLive && hasEmbed;
  const viewers = isLive ? status.viewers : null;

  // With controls=0 no YouTube chrome is rendered; we drive sound + fullscreen
  // ourselves via the IFrame API so viewers only ever see RCI controls.
  const frameRef = useRef<HTMLIFrameElement>(null);
  const frameBoxRef = useRef<HTMLDivElement>(null);
  const [muted, setMuted] = useState(true);
  const YT_ORIGIN = 'https://www.youtube-nocookie.com';

  const send = (func: string) => {
    frameRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func, args: [] }),
      YT_ORIGIN,
    );
  };

  const toggleMute = () => {
    setMuted((m) => {
      send(m ? 'unMute' : 'mute');
      return !m;
    });
  };

  const toggleFullscreen = () => {
    const el = frameBoxRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void el.requestFullscreen?.();
  };

  return (
    <div
      ref={frameBoxRef}
      className={`relative ${fill ? 'h-full w-full' : 'aspect-video w-full'} overflow-hidden bg-slate-950 ${className}`}
      data-live={isLive ? 'true' : 'false'}
    >
      {isLive ? (
        <>
          <iframe
            ref={frameRef}
            src={embed ?? undefined}
            title="Revival Church International live service"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0 pointer-events-none select-none"
          />

          {/* Brand curtain: greys out the edges where the embed paints its
              YouTube watermark/wordmark. The iframe itself never receives
              pointer events, so nothing can be hovered or clicked through to
              YouTube — viewers stay inside the RCI experience. */}
          <div aria-hidden className="pointer-events-none absolute inset-0 z-[4]">
            <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-slate-950/90 via-slate-950/55 to-transparent" />
            <div className="absolute right-0 top-0 h-14 w-52 bg-gradient-to-bl from-slate-950/90 via-slate-950/50 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent" />
          </div>

          {/* RCI broadcast chrome — drawn over the player, never blocking its controls */}
          <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2">
            <span className="rounded-md bg-blue-600 px-2 py-1 text-[10px] font-black tracking-widest text-white shadow-lg">
              RCI
            </span>
            <LiveIndicator label="LIVE" />
          </div>

          {viewers !== null && (
            <div className="pointer-events-none absolute right-3 top-3 z-10">
              <span className="inline-flex items-center gap-1.5 rounded border border-white/10 bg-slate-950/75 px-2.5 py-1 font-mono text-[11px] font-bold text-white backdrop-blur">
                <Users className="h-3 w-3 text-emerald-400" />
                {viewers.toLocaleString()} watching
              </span>
            </div>
          )}

          {/* RCI-branded control bar. The bar is opaque and spans the full
              width so it also covers the corner where the player paints its
              watermark (that watermark is drawn INSIDE the iframe, so it can
              only be hidden by covering it). YouTube's own controls stay hidden. */}
          <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-end gap-1.5 border-t border-white/10 bg-slate-950 px-3 py-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Turn sound on' : 'Mute'}
              title={muted ? 'Turn sound on' : 'Mute'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-950/80 px-2.5 py-1.5 text-[11px] font-bold text-white backdrop-blur transition hover:bg-slate-900"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {muted ? 'Sound' : 'Mute'}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="Fullscreen"
              title="Fullscreen"
              className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-slate-950/80 p-1.5 text-white backdrop-blur transition hover:bg-slate-900"
            >
              <Maximize className="h-3.5 w-3.5" />
            </button>
          </div>
        </>
      ) : (
        // No live stream: hold this RCI thumbnail until another broadcast goes live.
        <img
          src={offlineImg}
          alt="Revival Church International — no live stream right now"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
};

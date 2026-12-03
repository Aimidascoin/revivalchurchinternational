import React, { useRef, useState } from 'react';
import { Users, Volume2, VolumeX, Maximize } from 'lucide-react';
import { embedUrl, useLiveStatus } from '../lib/liveStream';
import { LiveIndicator } from './LiveIndicator';

/** Faded still shown while the stream is OFF (moved from the gallery folder). */
const offlineImg = 'images/offline_thumbnail.png';

interface LiveStreamPlayerProps {
  /** Extra classes applied to the 16:9 frame. */
  className?: string;
}

/**
 * RCI-branded live player.
 *
 * The broadcast is delivered through the church's private embed (branding
 * suppressed with modestbranding), so viewers only ever see the Revival Church
 * International experience: the flickering green LIVE light, the RCI plate and
 * our own viewer counter. While the stream is offline the frame simply reads
 * OFFLINE — that word disappears the moment the stream goes live.
 *
 * Encoder/ingest settings stay in the backend (VITE_YOUTUBE_LIVE_ID /
 * YOUTUBE_STREAM_KEY) and are never rendered here.
 */
export const LiveStreamPlayer: React.FC<LiveStreamPlayerProps> = ({ className = '' }) => {
  const status = useLiveStatus();
  const embed = embedUrl({ autoplay: true, muted: true });
  // Render YouTube's own player whenever we have a broadcast id. It shows a
  // scheduled countdown while waiting and auto-starts playing the moment the
  // stream goes live — it does not depend on our own fragile is-live probing.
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
      className={`relative aspect-video w-full overflow-hidden bg-slate-950 ${className}`}
      data-live={isLive ? 'true' : 'false'}
    >
      {hasEmbed ? (
        <>
          <iframe
            ref={frameRef}
            src={embed}
            title="Revival Church International live service"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />

          {/* RCI broadcast chrome — drawn over the player, never blocking its controls */}
          <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
            <span className="rounded-md bg-blue-600 px-2 py-1 text-[10px] font-black tracking-widest text-white shadow-lg">
              RCI
            </span>
            {isLive && <LiveIndicator label="LIVE" />}
          </div>

          {viewers !== null && (
            <div className="pointer-events-none absolute right-3 top-3">
              <span className="inline-flex items-center gap-1.5 rounded border border-white/10 bg-slate-950/75 px-2.5 py-1 font-mono text-[11px] font-bold text-white backdrop-blur">
                <Users className="h-3 w-3 text-emerald-400" />
                {viewers.toLocaleString()} watching
              </span>
            </div>
          )}

          {/* RCI-branded controls (YouTube controls are disabled) */}
          <div className="absolute right-3 bottom-3 z-10 flex items-center gap-1.5">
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
        <>
          <img
            src={offlineImg}
            alt="Revival Church International global gathering"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover brightness-[0.45] saturate-[0.85]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/50" />

          <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
            <span className="text-3xl font-black uppercase tracking-[0.4em] text-slate-400 drop-shadow sm:text-4xl">
              {status.loading ? '' : 'Offline'}
            </span>
          </div>
        </>
      )}
    </div>
  );
};

import React from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';

export interface BrandedVideoProps {
  videoId: string;
  /** Accessible name for the iframe. */
  title: string;
  /** Extra embed params (e.g. `start=13&`) placed first in the query string. */
  extraParams?: string;
  /** Tailwind aspect class — `aspect-video` (default) or `aspect-[9/16]` for Shorts. */
  aspectClass?: string;
  /**
   * Optional size cap (e.g. `max-w-[280px] mx-auto`). Smaller boxes keep the
   * embed pixel-sharp: Shorts top out at 360p (352x640), so a large box makes
   * YouTube upscale the video and it looks blurry.
   */
  widthClass?: string;
  /** Badge shown top-left instead of any YouTube branding. */
  brand?: string;
  /** Start playing immediately (muted). When false the viewer starts it with our Play button. */
  autoplay?: boolean;
}

/**
 * Video embed with ALL YouTube visibility stripped from the frontend:
 *
 * - the iframe is `pointer-events-none`, so no click, hover, right-click or
 *   drag ever reaches the player — a visitor can NEVER be sent to YouTube;
 * - `rel=0&controls=0&modestbranding=1&fs=0&iv_load_policy=3&disablekb=1`
 *   hide the control bar, logo, annotations, suggested videos and fullscreen;
 * - `loop=1&playlist=<id>` restarts forever so the end screen (which links to
 *   other videos) never appears — no "More videos" exists;
 * - an opaque bottom bar covers the corner where the player still paints its
 *   watermark (that watermark lives INSIDE the iframe, so it can only be
 *   hidden by covering it) and hosts the Foundation/RCI-branded controls.
 *
 * YouTube stays in the backend only: the player loads from youtube-nocookie
 * and is driven via postMessage. The viewer only sees the brand badge and the
 * branded Play/Pause + Sound/Mute buttons.
 */
const BrandedVideo: React.FC<BrandedVideoProps> = ({
  videoId,
  title,
  extraParams = '',
  aspectClass = 'aspect-video',
  widthClass = '',
  brand = 'Herbert Mulondo Compassion Foundation',
  autoplay = true,
}) => {
  const iframeRef = React.useRef<HTMLIFrameElement>(null);
  const [isMuted, setIsMuted] = React.useState(true);
  const [isPlaying, setIsPlaying] = React.useState(autoplay);

  const sendPlayerCommand = (func: string, args: unknown[] = []) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func, args }),
      '*',
    );
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  // hd=1: ask the player for the best rendition available (without it a small
  // autoplaying muted embed can settle on 144p/240p and look soft).
  const embedSrc = `https://www.youtube-nocookie.com/embed/${videoId}?${extraParams}rel=0&modestbranding=1&controls=0&iv_load_policy=3&fs=0&disablekb=1&playsinline=1&autoplay=${autoplay ? 1 : 0}&mute=1&hd=1&enablejsapi=1&loop=1&playlist=${videoId}&origin=${encodeURIComponent(origin)}`;

  return (
    <div className={`relative w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950 ${aspectClass} ${widthClass}`}>
      <iframe
        ref={iframeRef}
        src={embedSrc}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 h-full w-full border-0 pointer-events-none select-none"
      />
      {/* Viewers only see the brand — no YouTube icon/logo anywhere */}
      <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-emerald-600 px-2 py-1 text-[10px] font-black tracking-widest text-white shadow-lg">
        {brand}
      </span>
      {/* Opaque bottom bar — the player still paints its watermark in the
          bottom-right corner even with modestbranding=1, and it lives INSIDE
          the iframe, so it can only be hidden by covering it. The solid bar
          masks the whole strip; the branded controls sit right-aligned in it. */}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-2 border-t border-slate-800 bg-slate-950 px-3 py-2">
        <button
          type="button"
          onClick={() => {
            sendPlayerCommand(isPlaying ? 'pauseVideo' : 'playVideo');
            setIsPlaying(!isPlaying);
          }}
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
          className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-emerald-600 border border-slate-700 hover:border-emerald-500 px-3 py-1.5 text-[11px] font-bold text-white transition-all cursor-pointer"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          onClick={() => {
            sendPlayerCommand(isMuted ? 'unMute' : 'mute');
            setIsMuted(!isMuted);
          }}
          aria-label={isMuted ? 'Turn sound on' : 'Mute video'}
          className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-emerald-600 border border-slate-700 hover:border-emerald-500 px-3 py-1.5 text-[11px] font-bold text-white transition-all cursor-pointer"
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          {isMuted ? 'Sound On' : 'Mute'}
        </button>
      </div>
    </div>
  );
};

export default BrandedVideo;

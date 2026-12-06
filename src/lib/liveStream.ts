import { useEffect, useState } from 'react';
import { LIVE_STREAM } from '../data/churchData';

export interface LiveStreamConfig {
  youtubeId: string;
  rtmpIngestUrl: string;
  streamKeyEnv: string;
  schedule: string;
}

export interface LiveStatus {
  /** True when a broadcast for the configured video id is currently live. */
  isLive: boolean;
  /** Concurrent viewers reported by YouTube, or null when unavailable. */
  viewers: number | null;
  title: string | null;
  /** ISO timestamp the broadcast actually started, or null. */
  startedAt: string | null;
  /** True when a status could not be read (no API key, blocked, quota). */
  degraded: boolean;
}

const envId = (import.meta.env.VITE_YOUTUBE_LIVE_ID as string | undefined)?.trim();
const envKey = (import.meta.env.VITE_YOUTUBE_API_KEY as string | undefined)?.trim();
const apiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim()?.replace(/\/$/, '');

/** Min gap between browser-side "is it really offline?" re-checks. */
const OFFLINE_RECHECK_MS = 120_000;
let lastOfflineProbeAt = 0;

/**
 * Pinned broadcast id. A committed id in LIVE_STREAM.youtubeId (this app's
 * current stream, e.g. S1mreK-1zHo) takes precedence so a stale repo var can
 * never shadow it; VITE_YOUTUBE_LIVE_ID is the fallback when nothing is
 * committed. The pin is the OFFLINE fallback: while no broadcast is confirmed
 * live it is always the id embedded. When the backend confirms a live
 * broadcast under a different id, live discovery wins and that id is embedded
 * instead (each OBS broadcast gets a fresh YouTube id the pin can't know).
 */
const pinnedId = (LIVE_STREAM.youtubeId.trim() || (envId && envId.length > 0 ? envId : '')).trim();

/** Resolved at runtime: pinned id, else backend discovery, else empty. */
let resolvedVideoId = pinnedId;

/** Runtime stream config: repo variables win over the committed defaults. */
export const liveStream: LiveStreamConfig = {
  ...LIVE_STREAM,
  youtubeId: resolvedVideoId,
};

export const hasLiveVideo = resolvedVideoId.length > 0;

export const embedUrl = (options: { autoplay?: boolean; muted?: boolean } = {}) => {
  if (!resolvedVideoId) return null;
  // Hide all YouTube chrome so viewers only see RCI branding:
  //   controls=0       no control bar / no YouTube logo button / no title bar
  //   modestbranding=1 reduce any residual YouTube branding (harmless where ignored)
  //   rel=0            no end-screen suggested videos
  //   iv_load_policy=3 no in-video annotations/cards
  //   fs=0             no YouTube fullscreen button (we render our own RCI fullscreen)
  //   disablekb=1      no keyboard hints. enablejsapi=1 lets us drive sound
  //                    via postMessage without exposing YouTube's controls.
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    controls: '0',
    iv_load_policy: '3',
    fs: '0',
    disablekb: '1',
    enablejsapi: '1',
  });
  if (options.autoplay) params.set('autoplay', '1');
  if (options.muted) params.set('mute', '1');
  if (typeof window !== 'undefined') params.set('origin', window.location.origin);
  return `https://www.youtube-nocookie.com/embed/${resolvedVideoId}?${params.toString()}`;
};

/**
 * Reads live status from the YouTube Data API v3 when an API key is configured,
 * otherwise falls back to YouTube's public InnerTube endpoint (no key required).
 * Returns a degraded result instead of throwing so the page always renders.
 */
export const fetchLiveStatus = async (): Promise<LiveStatus> => {
  // Prefer backend discovery so a newly started broadcast is picked up without
  // having to redeploy a new VITE_YOUTUBE_LIVE_ID.
  if (apiUrl) {
    try {
      const response = await fetch(`${apiUrl}/youtube/live`, {
        headers: { Accept: 'application/json' },
      });
      if (response.ok) {
        const payload = (await response.json()) as {
          ok?: boolean;
          data?: {
            videoId?: string;
            isLive?: boolean;
            title?: string | null;
            viewers?: number | null;
            degraded?: boolean;
          };
        };
        const data = payload?.data;
        if (data?.videoId) {
          // Live discovery beats the pin: when the backend confirms a broadcast
          // is on air and names it, THAT id is the current stream and gets
          // embedded (each broadcast gets a new id the pin can't know). While
          // offline the pin stays authoritative and discovery never overrides it.
          if (data.isLive === true) resolvedVideoId = data.videoId;
          else if (!pinnedId) resolvedVideoId = data.videoId;
          const backendStatus: LiveStatus = {
            isLive: data.isLive === true,
            viewers: typeof data.viewers === 'number' ? data.viewers : null,
            title: typeof data.title === 'string' ? data.title : null,
            startedAt: null,
            degraded: data.degraded === true,
          };
          if (backendStatus.isLive) return backendStatus;

          // The server's IP receives stripped responses from YouTube, so an
          // "offline" verdict is re-checked from the visitor's own browser,
          // where the IFrame API reports the real isLive flag (a scheduled or
          // ended broadcast still reads false here, so a positive is trusted).
          // The probe targets resolvedVideoId — the id that would actually be
          // embedded — never data.videoId, which may be a stale event from the
          // channel page and can't tell us whether the real stream is on air.
          // The re-check is throttled: confirming "offline" costs a hidden
          // player, and the shared poll runs every 45s.
          const probeId = resolvedVideoId || data.videoId;
          const now = Date.now();
          if (probeId && now - lastOfflineProbeAt >= OFFLINE_RECHECK_MS) {
            lastOfflineProbeAt = now;
            const browserStatus = await fetchIframeStatus(probeId);
            if (browserStatus?.isLive) {
              return {
                isLive: true,
                viewers: browserStatus.viewers,
                title: browserStatus.title ?? backendStatus.title,
                startedAt: null,
                degraded: false,
              };
            }
          }
          return backendStatus;
        }
      }
    } catch {
      /* fall through to the legacy probe */
    }
  }

  // Degraded: status could not be read, so live is NOT claimed. isLive is only
  // ever true on positive confirmation from YouTube; anything unknown falls
  // back to the offline thumbnail rather than hiding it behind a maybe-off
  // player. `degraded` still records that the status itself was unreadable.
  const fallback: LiveStatus = {
    isLive: false,
    viewers: null,
    title: null,
    startedAt: null,
    degraded: true,
  };

  if (!resolvedVideoId) return { ...fallback, isLive: false };

  if (envKey) {
    try {
      const url = new URL('https://www.googleapis.com/youtube/v3/videos');
      url.searchParams.set('part', 'snippet,stream,liveStreamingDetails');
      url.searchParams.set('id', resolvedVideoId);
      url.searchParams.set('key', envKey);

      const response = await fetch(url.toString());
      if (response.ok) {
        const payload = (await response.json()) as {
          items?: Array<{
            snippet?: { title?: string; liveBroadcastContent?: string };
            liveStreamingDetails?: {
              actualStartTime?: string;
              concurrentViewers?: string;
            };
          }>;
        };

        const item = payload.items?.[0];
        if (!item) return { ...fallback, isLive: false };

        const content = item.snippet?.liveBroadcastContent;
        const startedAt = item.liveStreamingDetails?.actualStartTime ?? null;
        const isLive = content === 'live' || (startedAt !== null && content !== 'upcoming');
        const viewers = Number(item.liveStreamingDetails?.concurrentViewers ?? Number.NaN);

        return {
          isLive,
          viewers: Number.isFinite(viewers) ? viewers : null,
          title: item.snippet?.title ?? null,
          startedAt,
          degraded: false,
        };
      }
    } catch {
      /* fall through to the keyless probe */
    }
  }

  // Browser-safe probe via the official IFrame API (no CORS problems).
  const iframe = await fetchIframeStatus(resolvedVideoId);
  if (iframe) return iframe;

  const keyless = await fetchInnerTubeStatus(resolvedVideoId);
  return keyless ?? fallback;
};

interface InnerTubeResponse {
  playabilityStatus?: { status?: string };
  videoDetails?: { title?: string; isLive?: boolean };
  microformat?: {
    playerMicroformatRenderer?: {
      liveBroadcastDetails?: {
        startTimestamp?: string;
        concurrentViewers?: string;
        isLiveNow?: boolean;
      };
    };
  };
}

/**
 * Keyless live detection via YouTube's own web player endpoint (the same one
 * youtube.com uses). Works when no Google Cloud API key is configured.
 * Returns null when blocked (CORS/network) so callers can degrade gracefully.
 */
const fetchInnerTubeStatus = async (videoId: string): Promise<LiveStatus | null> => {
  try {
    const response = await fetch(
      'https://www.youtube.com/youtubei/v1/player?prettyPrint=false',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          context: { client: { clientName: 'WEB', clientVersion: '2.20250101.01.00' } },
          videoId,
        }),
      },
    );
    if (!response.ok) return null;

    const payload = (await response.json()) as InnerTubeResponse;
    if (!payload.playabilityStatus?.status) return null;

    const details = payload.microformat?.playerMicroformatRenderer?.liveBroadcastDetails;
    const isLive =
      payload.videoDetails?.isLive === true || details?.isLiveNow === true;
    const viewers = Number(details?.concurrentViewers ?? Number.NaN);

    return {
      isLive,
      viewers: Number.isFinite(viewers) ? viewers : null,
      title: payload.videoDetails?.title ?? null,
      startedAt: details?.startTimestamp ?? null,
      degraded: false,
    };
  } catch {
    return null;
  }
};

/**
 * Browser-safe live detection. YouTube's youtubei/v1/player endpoint has no
 * CORS headers, so a direct fetch always fails in the browser. The official
 * IFrame API talks to the player over postMessage and exposes the same
 * `isLive` flag via getVideoData(), so we probe with a tiny hidden player.
 */
type YTPlayerLike = {
  getVideoData?: () => Record<string, unknown>;
  destroy?: () => void;
};
type YTNamespace = {
  Player: new (target: HTMLElement, options: Record<string, unknown>) => YTPlayerLike;
};
type WindowWithYT = Window & {
  YT?: YTNamespace;
  onYouTubeIframeAPIReady?: () => void;
};

let ytApiPromise: Promise<YTNamespace> | null = null;

const loadYouTubeIframeApi = (): Promise<YTNamespace> => {
  const w = window as WindowWithYT;
  if (w.YT?.Player) return Promise.resolve(w.YT);
  if (!ytApiPromise) {
    ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
      const previous = w.onYouTubeIframeAPIReady;
      w.onYouTubeIframeAPIReady = () => {
        previous?.();
        if (w.YT?.Player) resolve(w.YT);
        else reject(new Error('YouTube IFrame API unavailable'));
      };
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => reject(new Error('YouTube IFrame API blocked'));
      document.head.appendChild(script);
      window.setTimeout(() => reject(new Error('YouTube IFrame API timeout')), 12_000);
    }).catch((error: unknown) => {
      ytApiPromise = null;
      throw error;
    });
  }
  return ytApiPromise;
};

const fetchIframeStatus = async (videoId: string): Promise<LiveStatus | null> => {
  if (typeof window === 'undefined') return null;
  try {
    const YT = await loadYouTubeIframeApi();
    return await new Promise<LiveStatus | null>((resolve) => {
      let settled = false;
      let player: YTPlayerLike | null = null;
      let host: HTMLDivElement | null = null;
      let timer: number | null = null;

      const finish = (value: LiveStatus | null) => {
        if (settled) return;
        settled = true;
        if (timer !== null) window.clearTimeout(timer);
        try {
          player?.destroy?.();
        } catch {
          /* ignore a half-initialised player */
        }
        host?.remove();
        resolve(value);
      };

      const read = (target: YTPlayerLike) => {
        const data = target.getVideoData?.() ?? {};
        const viewersRaw = data.viewerCount;
        finish({
          isLive: data.isLive === true && data.errorCode == null,
          viewers: typeof viewersRaw === 'number' ? viewersRaw : null,
          title: typeof data.title === 'string' ? data.title : null,
          startedAt: null,
          degraded: false,
        });
      };

      host = document.createElement('div');
      host.setAttribute('aria-hidden', 'true');
      host.style.cssText =
        'position:absolute;left:-10000px;top:-10000px;width:1px;height:1px;opacity:0;pointer-events:none;';
      document.body.appendChild(host);

      player = new YT.Player(host, {
        videoId,
        playerVars: {
          autoplay: 0,
          mute: 1,
          controls: 0,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (event: { target: YTPlayerLike }) => read(event.target),
          onError: () =>
            finish({ isLive: false, viewers: null, title: null, startedAt: null, degraded: false }),
        },
      });

      timer = window.setTimeout(() => finish(null), 10_000);
    });
  } catch {
    return null;
  }
};

/** Local-time helper used for the "service starts in" countdown. */
export const formatCountdown = (target: Date, now: Date = new Date()): string => {
  const delta = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(delta / 86_400_000);
  const hours = Math.floor((delta % 86_400_000) / 3_600_000);
  const minutes = Math.floor((delta % 3_600_000) / 60_000);
  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
};

/** Next upcoming Sunday 09:30 or Wednesday 19:00 local time. */
export const nextServiceDate = (now: Date = new Date()): Date => {
  const candidates: Date[] = [];
  for (let offset = 0; offset < 8; offset += 1) {
    const day = new Date(now);
    day.setDate(now.getDate() + offset);
    day.setSeconds(0, 0);
    if (day.getDay() === 0) {
      day.setHours(9, 30, 0, 0);
      if (day.getTime() > now.getTime()) candidates.push(new Date(day));
      day.setHours(19, 0, 0, 0);
      if (day.getTime() > now.getTime()) candidates.push(new Date(day));
    }
    if (day.getDay() === 3) {
      day.setHours(19, 0, 0, 0);
      if (day.getTime() > now.getTime()) candidates.push(new Date(day));
    }
  }
  candidates.sort((a, b) => a.getTime() - b.getTime());
  return candidates[0] ?? now;
};

const POLL_MS = 45_000;

export interface LiveSnapshot extends LiveStatus {
  loading: boolean;
}

// Shared store: every indicator subscribes to one polling loop instead of
// firing its own YouTube request.
let snapshot: LiveSnapshot = {
  // Start offline, then let the first probe decide. Prevents a false green
  // LIVE flash while the broadcast is still scheduled.
  isLive: false,
  viewers: null,
  title: null,
  startedAt: null,
  degraded: true,
  loading: true,
};
const listeners = new Set<(next: LiveSnapshot) => void>();
let pollTimer: number | null = null;
let tickTimer: number | null = null;

const publish = () => {
  const current = snapshot;
  listeners.forEach((listener) => listener(current));
};

const refresh = async () => {
  const result = await fetchLiveStatus();
  snapshot = { ...result, loading: false };
  publish();
};

const startSharedPolling = () => {
  if (pollTimer !== null) return;
  void refresh();
  pollTimer = window.setInterval(() => void refresh(), POLL_MS);
  // Re-render every 30s so countdowns keep ticking without new data.
  tickTimer = window.setInterval(() => {
    snapshot = { ...snapshot };
    publish();
  }, 30_000);
};

const stopSharedPolling = () => {
  if (listeners.size > 0) return;
  if (pollTimer !== null) window.clearInterval(pollTimer);
  if (tickTimer !== null) window.clearInterval(tickTimer);
  pollTimer = null;
  tickTimer = null;
};

/** Subscribes to the shared live status (YouTube live, viewers, countdown). */
export const useLiveStatus = (): LiveSnapshot => {
  const [value, setValue] = useState<LiveSnapshot>(snapshot);

  useEffect(() => {
    const listener = (next: LiveSnapshot) => setValue(next);
    listeners.add(listener);
    if (listeners.size === 1) startSharedPolling();
    else setValue(snapshot);

    return () => {
      listeners.delete(listener);
      stopSharedPolling();
    };
  }, []);

  return value;
};

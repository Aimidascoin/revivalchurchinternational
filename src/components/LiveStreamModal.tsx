import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Heart,
  Sparkles,
  Maximize,
  Minimize,
  X,
  MessageCircle,
  HeartHandshake,
  ShieldCheck,
  Landmark,
  Copy,
  Check,
} from 'lucide-react';

import { api, errorMessage, type LiveChatMessage } from '../lib/api';
import { LiveStreamPlayer } from './LiveStreamPlayer';
import { useLiveStatus } from '../lib/liveStream';
import { useContent } from '../context/ContentContext';

interface LiveStreamModalProps {
  isOpen: boolean;
  onClose: () => void;
  /**
   * Opens the secure giving flow as an overlay, WITHOUT closing the stream.
   * A fund/amount chosen in the Give tab is carried into the giving form.
   */
  onOpenGive: (intent?: { fund?: string; amount?: string }) => void;
  onOpenPrayer: () => void;
}

const givingFunds = ['TITHE', 'OFFERING', 'SEED', 'PARTNER'];
const givingAmounts = ['100', '250', '500', '1000', '2500', '5000'];

/**
 * Live theater — the full-screen watch experience.
 *
 * The stream fills the screen, and every part of the service is one tap away:
 * the fellowship chat, giving (tithe / offering / seed / partnership), the
 * Amen counter and a direct line to the prayer altar. Giving opens the secure
 * form on top of the player, so the broadcast keeps playing while you give.
 */
export const LiveStreamModal: React.FC<LiveStreamModalProps> = ({
  isOpen,
  onClose,
  onOpenGive,
  onOpenPrayer,
}) => {
  const liveStatus = useLiveStatus();
  const { content } = useContent();
  const [activeTab, setActiveTab] = useState<'chat' | 'give'>('chat');
  const [chatInput, setChatInput] = useState('');
  const [chatError, setChatError] = useState('');
  const [chatOnline, setChatOnline] = useState<boolean | null>(null);
  const [amens, setAmens] = useState(0);
  const [messages, setMessages] = useState<LiveChatMessage[]>([]);
  const [giveFund, setGiveFund] = useState(givingFunds[0]);
  const [giveAmount, setGiveAmount] = useState('500');
  const [copied, setCopied] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const lastChatIdRef = useRef<string | undefined>(undefined);
  const knownChatIdsRef = useRef<Set<string>>(new Set());

  const bank = content.bankingDetails;

  const applyIncomingMessages = (incoming: LiveChatMessage[]) => {
    const fresh = incoming.filter((message) => !knownChatIdsRef.current.has(message.id));
    if (fresh.length === 0) return;
    fresh.forEach((message) => knownChatIdsRef.current.add(message.id));
    lastChatIdRef.current = fresh[fresh.length - 1]?.id;
    setMessages((previous) => [...previous, ...fresh]);
  };

  // Only poll while the modal is open so we never hit the API in the background.
  useEffect(() => {
    if (!isOpen) return undefined;
    let cancelled = false;

    const loadStats = async () => {
      try {
        const result = await api.liveStats();
        if (!cancelled) setAmens(result.data?.amens ?? 0);
      } catch {
        /* stats are decorative; ignore */
      }
    };

    const loadChat = async () => {
      const after = lastChatIdRef.current;
      try {
        const result = await api.liveChat(after);
        if (cancelled) return;
        setChatOnline(true);
        setChatError('');
        applyIncomingMessages(result.data ?? []);
      } catch (cause) {
        if (cancelled) return;
        setChatOnline(false);
        if (after === undefined) setChatError(errorMessage(cause));
      }
    };

    void loadStats();
    void loadChat();
    const poll = window.setInterval(() => {
      void loadChat();
      void loadStats();
    }, 15_000);

    return () => {
      cancelled = true;
      window.clearInterval(poll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Track native fullscreen so the header button reflects the real state.
  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Escape closes the theater (unless a fullscreen/full-screen overlay is open).
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.fullscreenElement) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleFullscreen = () => {
    const el = rootRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen?.();
    else void el.requestFullscreen?.();
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;

    const optimistic: LiveChatMessage = {
      id: `local-${Date.now()}`,
      sender: 'You',
      location: 'Online Viewer',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((previous) => [...previous, optimistic]);
    setChatInput('');
    setChatError('');

    try {
      const result = await api.postLiveChat({ sender: 'You', text, location: 'Online Viewer' });
      if (result.data) {
        knownChatIdsRef.current.add(result.data.id);
        setMessages((previous) =>
          previous.map((message) => (message.id === optimistic.id ? (result.data as LiveChatMessage) : message)),
        );
      }
      setChatOnline(true);
    } catch (cause) {
      setChatOnline(false);
      setChatError(errorMessage(cause));
    }
  };

  const handleAmen = async () => {
    setAmens((value) => value + 1);
    try {
      const result = await api.reactAmen();
      if (typeof result.data?.amens === 'number') setAmens(result.data.amens);
    } catch {
      /* keep the optimistic count */
    }
  };

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(''), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  const startGiving = () => onOpenGive({ fund: giveFund, amount: giveAmount });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md sm:p-3 lg:p-4">
      <div
        ref={rootRef}
        className="mx-auto flex h-full w-full max-w-[1800px] flex-col overflow-hidden border border-slate-800 bg-slate-950 text-slate-100 shadow-2xl sm:rounded-3xl"
      >
        {/* Stream Top Bar — only the stream state is stated here. */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/70 px-3 py-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                liveStatus.isLive ? 'animate-pulse bg-red-500 shadow-[0_0_10px_2px_rgba(239,68,68,0.6)]' : 'bg-slate-500'
              }`}
            />
            <h3
              className={`truncate text-sm font-black uppercase tracking-[0.18em] sm:text-base ${
                liveStatus.isLive ? 'text-red-400' : 'text-slate-400'
              }`}
            >
              {liveStatus.isLive ? 'LIVE STREAM LIVE' : 'LIVE STREAM OFF'}
            </h3>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => onOpenGive({ fund: giveFund, amount: giveAmount })}
              className="hidden items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300 transition hover:bg-amber-500/25 sm:flex"
            >
              <HeartHandshake className="h-3.5 w-3.5" />
              <span>Give</span>
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit full screen' : 'Full screen'}
              title={isFullscreen ? 'Exit full screen' : 'Full screen'}
              className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close live stream"
              className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Stage: video + interactive sidebar */}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Video column */}
          <div className="flex shrink-0 flex-col lg:min-h-0 lg:flex-1">
            <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-black lg:aspect-auto lg:min-h-0 lg:flex-1">
              <LiveStreamPlayer fill className="h-full w-full" />
            </div>

            {/* Service action bar */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/95 p-2.5 sm:p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {chatOnline === false ? 'Chat reconnecting' : 'Fellowship chat connected'}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={handleAmen}
                  className="flex items-center gap-1 rounded-lg bg-red-600/80 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-red-500 active:scale-105 sm:px-3"
                >
                  <Heart className="h-3.5 w-3.5 fill-white" />
                  <span>Amen ({amens.toLocaleString()})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('give')}
                  className="flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/20 px-2.5 py-1.5 text-xs font-bold text-amber-300 transition hover:bg-amber-500/30 sm:px-3"
                >
                  <HeartHandshake className="h-3.5 w-3.5" />
                  <span>Give</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenPrayer}
                  className="flex items-center gap-1 rounded-lg border border-blue-500/40 bg-blue-600/20 px-2.5 py-1.5 text-xs font-bold text-blue-300 transition hover:bg-blue-600/30 sm:px-3"
                >
                  <Sparkles className="h-3.5 w-3.5 text-blue-300" />
                  <span>Prayer</span>
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar: Chat + Giving */}
          <div className="flex min-h-0 flex-1 flex-col border-t border-slate-800 bg-slate-900 lg:w-[380px] lg:flex-none lg:border-l lg:border-t-0 xl:w-[420px]">
            <div className="flex shrink-0 items-stretch border-b border-slate-800 bg-slate-950 text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`flex flex-1 items-center justify-center gap-1.5 py-3 transition ${
                  activeTab === 'chat'
                    ? 'border-b-2 border-blue-500 bg-slate-900/50 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Live Chat</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('give')}
                className={`flex flex-1 items-center justify-center gap-1.5 py-3 transition ${
                  activeTab === 'give'
                    ? 'border-b-2 border-amber-500 bg-slate-900/50 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>Give</span>
              </button>
            </div>

            {activeTab === 'chat' ? (
              <div className="flex min-h-0 flex-1 flex-col justify-between overflow-hidden">
                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 text-xs">
                  {messages.length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/50 p-4 text-center text-[11px] leading-relaxed text-slate-500">
                      {chatOnline === false
                        ? 'Live chat needs the RCI server. Messages you send now stay on this device.'
                        : 'The altar is quiet. Be the first to share an Amen, a greeting or a testimony.'}
                    </div>
                  )}
                  {messages.map((m) => (
                    <div key={m.id} className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-2.5">
                      <div className="mb-1 flex items-center justify-between">
                        <span className="font-bold text-blue-400">{m.sender}</span>
                        <div className="flex items-center gap-1 text-[10px] text-slate-500">
                          <span>{m.location}</span>
                          <span>·</span>
                          <span>{m.timestamp}</span>
                        </div>
                      </div>
                      <p className="leading-relaxed text-slate-200">{m.text}</p>
                    </div>
                  ))}
                  <div ref={chatBottomRef} />
                </div>

                <form onSubmit={handleSendChat} className="flex shrink-0 gap-2 border-t border-slate-800 bg-slate-950 p-3">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type an encouraging word..."
                    className="flex-1 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="flex items-center justify-center rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-500"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
                {chatError && (
                  <p className="shrink-0 bg-slate-950 px-3 pb-2 text-[11px] text-amber-400">{chatError}</p>
                )}
              </div>
            ) : (
              <div className="min-h-0 flex-1 overflow-y-auto p-4">
                <div className="space-y-4">
                  <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/50 via-slate-900 to-slate-950 p-4">
                    <div className="flex items-center gap-2 text-amber-300">
                      <HeartHandshake className="h-4 w-4" />
                      <h4 className="text-sm font-extrabold text-white">Give While You Watch</h4>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                      &ldquo;Honour the Lord with your substance&rdquo; — Proverbs 3:9. Your tithe, offering and
                      seed keep the Gospel going out to the nations.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Give As
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {givingFunds.map((fund) => (
                        <button
                          key={fund}
                          type="button"
                          onClick={() => setGiveFund(fund)}
                          className={`rounded-xl border py-2 text-[11px] font-black transition ${
                            giveFund === fund
                              ? 'border-amber-400 bg-amber-500/15 text-white'
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                          }`}
                        >
                          {fund}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Amount (ZAR)
                    </label>
                    <div className="mb-2 grid grid-cols-3 gap-2">
                      {givingAmounts.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setGiveAmount(preset)}
                          className={`rounded-xl border py-2 text-[11px] font-bold transition ${
                            giveAmount === preset
                              ? 'border-blue-500 bg-blue-600/30 text-white'
                              : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                          }`}
                        >
                          R{preset}
                        </button>
                      ))}
                    </div>
                    <input
                      type="number"
                      min="1"
                      value={giveAmount}
                      onChange={(e) => setGiveAmount(e.target.value)}
                      aria-label="Custom giving amount"
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={startGiving}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-xs font-black uppercase tracking-wide text-slate-950 transition hover:bg-amber-400"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Give R{giveAmount || '0'} securely
                  </button>
                  <p className="text-center text-[10px] leading-relaxed text-slate-500">
                    Card payments open in a secure checkout on top of the stream — the service keeps playing.
                    RCI never sees or stores card details.
                  </p>

                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                    <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <Landmark className="h-3.5 w-3.5" />
                      <span>Bank EFT</span>
                    </div>
                    <div className="space-y-1 font-mono text-[11px] text-slate-300">
                      <p className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">Bank</span>
                        <span className="truncate">{bank.bankName}</span>
                      </p>
                      <p className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">Account</span>
                        <button
                          type="button"
                          onClick={() => copy(bank.accountNumber, 'account')}
                          className="flex items-center gap-1 text-slate-200 hover:text-white"
                          title="Copy account number"
                        >
                          <span>{bank.accountNumber}</span>
                          {copied === 'account' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                        </button>
                      </p>
                      <p className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">Branch</span>
                        <span>{bank.branchCode}</span>
                      </p>
                    </div>
                    <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                      Use your name as the reference, then send your proof to the church office.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

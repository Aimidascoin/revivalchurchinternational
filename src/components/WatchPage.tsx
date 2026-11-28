import React, { useEffect } from 'react';
import { ArrowLeft, Play } from 'lucide-react';

interface WatchPageProps {
  onNavigateHome: () => void;
  onOpenGive: () => void;
  onOpenPrayer: () => void;
}

const YOUTUBE_CHANNEL = 'https://www.youtube.com/@HerbertMulondo';

export const WatchPage: React.FC<WatchPageProps> = ({ onNavigateHome }) => {
  useEffect(() => {
    window.location.replace(YOUTUBE_CHANNEL);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-600 mx-auto">
          <Play className="h-8 w-8 text-white fill-white" />
        </div>
        <h1 className="text-2xl font-black text-white">Taking you to our YouTube channel…</h1>
        <p className="text-sm text-slate-400">
          All video sermons and live broadcasts are now available directly on the Revival Church International YouTube channel.
        </p>
        <a
          href={YOUTUBE_CHANNEL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white hover:bg-red-500"
        >
          Open YouTube Channel
        </a>
        <button
          onClick={onNavigateHome}
          className="block mx-auto text-xs font-bold text-slate-400 hover:text-white"
        >
          <ArrowLeft className="inline h-3.5 w-3.5 mr-1" />
          Return to Home
        </button>
      </div>
    </div>
  );
};
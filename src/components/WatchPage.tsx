import React from 'react';
import { ArrowLeft } from 'lucide-react';
import BrandedVideo from './BrandedVideo';
import { VIDEO_TESTIMONIES } from '../data/churchData';

interface WatchPageProps {
  onNavigateHome: () => void;
  /** Open the giving flow. */
  onOpenGive: () => void;
  /** Open the prayer request flow. */
  onOpenPrayer: () => void;
}

/**
 * Watch page — video testimonies served from THIS site.
 *
 * Nothing here links out: every video plays through the shared BrandedVideo
 * player (youtube-nocookie embed in the backend, RCI-branded controls in the
 * frontend). The visitor is never sent to YouTube, and no YouTube link,
 * logo or label is shown anywhere on this page.
 */
export const WatchPage: React.FC<WatchPageProps> = ({ onNavigateHome }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Top Breadcrumb Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <button
              onClick={onNavigateHome}
              className="hover:text-white flex items-center gap-1 text-blue-400 font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Main Church Website</span>
            </button>
            <span>/</span>
            <span className="text-slate-200 font-medium">Watch & Sermons</span>
          </div>

          <button
            onClick={onNavigateHome}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
        </div>

        {/* Video testimonies — in-site branded players */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl space-y-5">
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            Video Testimonies
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {VIDEO_TESTIMONIES.map((video) => (
              <div
                key={video.id}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 shadow-md"
              >
                <BrandedVideo
                  videoId={video.youtubeId}
                  title={video.title}
                  brand="Revival Church International"
                  autoplay={false}
                />
                <div className="px-4 py-3 text-sm font-bold text-white">
                  {video.title}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

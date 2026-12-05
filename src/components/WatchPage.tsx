import React from 'react';
import { ArrowLeft, Calendar, Clock, BookOpen, Play, Radio } from 'lucide-react';
import BrandedVideo from './BrandedVideo';
import { SERMONS, VIDEO_TESTIMONIES } from '../data/churchData';

interface WatchPageProps {
  onNavigateHome: () => void;
  /** Open the giving flow. */
  onOpenGive: () => void;
  /** Open the prayer request flow. */
  onOpenPrayer: () => void;
  /** Open the in-site RCI livestream overlay (YouTube stays in the backend). */
  onOpenLive: () => void;
}

/**
 * Watch page — sermons and video testimonies served from THIS site.
 *
 * Nothing here links out: every video plays through the shared BrandedVideo
 * player (youtube-nocookie embed in the backend, RCI-branded controls in the
 * frontend). The visitor is never sent to YouTube, and no YouTube link,
 * logo or label is shown anywhere on this page.
 */
export const WatchPage: React.FC<WatchPageProps> = ({ onNavigateHome, onOpenLive }) => {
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

        {/* Intro + in-site live CTA */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-950 to-red-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl space-y-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-bold rounded-full">
            <Radio className="w-3.5 h-3.5" />
            Watch & Sermons
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white">
            Sermons, Testimonies & Live Services
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Watch every service, sermon and testimony right here on the Revival Church International
            site — nothing ever takes you anywhere else. Our live broadcast streams straight into
            this page with the RCI player.
          </p>
          <button
            onClick={onOpenLive}
            className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-red-600/20 cursor-pointer inline-flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-white" />
            Watch Live Service
          </button>
        </section>

        {/* Video testimonies — in-site branded players */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl space-y-5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            Video Testimonies
          </h2>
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

        {/* Sermon library */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl space-y-5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            Sermon Library
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SERMONS.map((sermon) => (
              <article
                key={sermon.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-3 hover:border-indigo-500/40 transition-colors"
              >
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider">
                  <span className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/30 text-indigo-300">
                    {sermon.category}
                  </span>
                  <span className="text-slate-400">{sermon.series}</span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                  {sermon.title}
                </h3>
                <p className="text-xs text-blue-300 font-semibold">
                  {sermon.speaker}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {sermon.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {sermon.duration}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    {sermon.scripture}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {sermon.description}
                </p>
                {sermon.keyPoints.length > 0 && (
                  <ul className="space-y-1.5 pt-1">
                    {sermon.keyPoints.map((point) => (
                      <li key={point} className="flex items-start gap-2 text-xs text-slate-400">
                        <span className="mt-1 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

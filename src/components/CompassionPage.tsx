import React from 'react';
import { ArrowLeft, HeartHandshake } from 'lucide-react';

interface CompassionPageProps {
  onNavigateHome: () => void;
  /** Open the giving flow (e.g. Donate to Food Bank). */
  onOpenGive: () => void;
  /** Jump to the 24/7 prayer / emergency assistance form on the Care page. */
  onRequestEmergency: () => void;
}

/**
 * Herbert Mulondo Compassion Foundation — standalone page.
 *
 * Contains ONLY Foundation content: nothing from the Care page's pastoral
 * prayer altar or pastoral-ministry sections appears here.
 */
export const CompassionPage: React.FC<CompassionPageProps> = ({
  onNavigateHome,
  onOpenGive,
  onRequestEmergency,
}) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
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
            <span className="text-slate-200 font-medium">Herbert Mulondo Compassion Foundation</span>
          </div>

          <button
            onClick={onNavigateHome}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
        </div>

        {/* Foundation */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold rounded-full">
              <HeartHandshake className="w-3.5 h-3.5" />
              Herbert Mulondo Compassion Foundation
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white">
              Extending Christ’s Hands to the Needy &amp; Vulnerable
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Herbert Mulondo Compassion Foundation operates community food pantries, emergency clothing drives, and school supply distribution across the Western Cape. Every month, different families receive nutritious food parcels.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onOpenGive}
                className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-amber-400/20 cursor-pointer"
              >
                Donate to Food Bank
              </button>
              <button
                onClick={onRequestEmergency}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs sm:text-sm border border-slate-700 cursor-pointer"
              >
                Request Emergency Assistance
              </button>
            </div>
          </div>

          {/* Featured video — YouTube chrome hidden; viewers only see the Foundation */}
          <div className="pt-6 space-y-3">
            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
              Herbert Mulondo Compassion Foundation
            </h3>
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
              <iframe
                src="https://www.youtube-nocookie.com/embed/J5lz2M1Cksk?start=13&rel=0&modestbranding=1&controls=0&iv_load_policy=3&fs=0&disablekb=1&playsinline=1&autoplay=1&mute=1&enablejsapi=1"
                title="Herbert Mulondo Compassion Foundation"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute inset-0 h-full w-full border-0 pointer-events-none"
              />
              {/* Viewers only see Herbert Mulondo Compassion Foundation — no YouTube icon/branding */}
              <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-emerald-600 px-2 py-1 text-[10px] font-black tracking-widest text-white shadow-lg">
                Herbert Mulondo Compassion Foundation
              </span>
            </div>
          </div>

          {/* Some of our Community Projects — original HD photos, served unmodified */}
          <div className="pt-6 space-y-4">
            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
              Some of our Community Projects
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {[
                '20221225_144825.jpg',
                '20221225_144903.jpg',
                '20221225_144948.jpg',
                '20221225_144613.jpg',
                '20221225_145033.jpg',
                '20221225_145052.jpg',
                '20221225_145058.jpg',
              ].map((file) => (
                <img
                  key={file}
                  src={`images/community-projects/${file}`}
                  alt="Herbert Mulondo Compassion Foundation community project"
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover rounded-xl border border-slate-800 hover:border-emerald-500/50 transition-colors"
                />
              ))}
            </div>
          </div>
        </section>

        {/* Elderly Blanket Project — separate option */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="space-y-4">
            <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-bold rounded-full">
              Elderly Care
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Elderly Blanket Project
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 pt-2">
              {[
                'blanket-01.jpg', 'blanket-02.jpg', 'blanket-03.jpg', 'blanket-04.jpg',
                'blanket-05.jpg', 'blanket-06.jpg', 'blanket-07.jpg', 'blanket-08.jpg',
                'blanket-09.jpg', 'blanket-10.jpg', 'blanket-11.jpg',
              ].map((file) => (
                <img
                  key={file}
                  src={`images/elderly-blanket/${file}`}
                  alt="Elderly Blanket Project"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover rounded-xl border border-slate-800 hover:border-blue-500/50 transition-colors"
                />
              ))}
            </div>
          </div>
        </section>

        {/* Bovlei Primary School Wellington Project — separate option */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-950 to-amber-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="space-y-4">
            <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold rounded-full">
              Wellington
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Bovlei Primary School Wellington Project
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 pt-2">
              {[
                'bovlei-01.jpg', 'bovlei-02.jpg', 'bovlei-03.jpg', 'bovlei-04.jpg',
                'bovlei-05.jpg', 'bovlei-06.jpg', 'bovlei-07.jpg', 'bovlei-08.jpg',
              ].map((file) => (
                <img
                  key={file}
                  src={`images/bovlei-primary/${file}`}
                  alt="Bovlei Primary School Wellington Project"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover rounded-xl border border-slate-800 hover:border-amber-500/50 transition-colors"
                />
              ))}
            </div>
          </div>
        </section>

        {/* Klapmuts Community Project — separate option */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="space-y-4">
            <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold rounded-full">
              Klapmuts
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Klapmuts Community Project
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 pt-2">
              {[
                'klapmuts-community-project.jpg',
                'klapmuts-primary-1.jpg',
                'klapmuts-primary-2.jpg',
              ].map((file) => (
                <img
                  key={file}
                  src={`images/klapmuts/${file}`}
                  alt="Klapmuts Community Project"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover rounded-xl border border-slate-800 hover:border-emerald-500/50 transition-colors"
                />
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

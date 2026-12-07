import React, { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, HeartHandshake, X } from 'lucide-react';
import BrandedVideo from './BrandedVideo';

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
  // Jump to a section WITHOUT touching the URL hash — the app router sends any
  // unknown hash back to the home page, so anchor links are not safe here.
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Click-to-enlarge photo viewer: clicking any photo on this page opens it
  // full-screen, with previous/next stepping through every photo on the page.
  const [lightbox, setLightbox] = useState<{ items: { src: string; alt: string }[]; index: number } | null>(null);

  const openLightbox = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    // Only real content photos — never the viewer's own image or any icon.
    if (target.tagName !== 'IMG' || target.closest('[data-lightbox]')) return;
    const images = Array.from(event.currentTarget.querySelectorAll('img')).filter(
      (img) => !img.closest('[data-lightbox]'),
    );
    const index = images.indexOf(target as HTMLImageElement);
    if (index === -1) return;
    setLightbox({
      items: images.map((img) => ({ src: img.src, alt: img.alt })),
      index,
    });
  };

  // Keyboard navigation + background scroll lock while the viewer is open.
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(null);
      else if (event.key === 'ArrowRight') {
        setLightbox((state) => (state ? { ...state, index: (state.index + 1) % state.items.length } : state));
      } else if (event.key === 'ArrowLeft') {
        setLightbox((state) =>
          state ? { ...state, index: (state.index - 1 + state.items.length) % state.items.length } : state,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [lightbox]);

  return (
    <div
      onClick={openLightbox}
      className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 sm:px-6 lg:px-8 [&_img]:cursor-zoom-in"
    >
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

        {/* Section jump-nav — buttons, not anchor links (unknown hashes route home) */}
        <nav
          aria-label="Foundation sections"
          className="flex flex-wrap gap-2 -mt-4"
        >
          {[
            { id: 'foundation', label: 'Foundation' },
            { id: 'community-projects', label: 'Community Projects' },
            { id: 'christmas-phase-one', label: 'Christmas Phase One' },
            { id: 'paarl-elderly-blanket', label: 'Paarl Elderly Blanket' },
            { id: 'paarl-food-parcel', label: 'Paarl Food Parcels' },
            { id: 'meaty-bones-phase-one', label: 'Meaty Bones Phase One' },
            { id: 'meaty-bones-phase-two', label: 'Meaty Bones Phase Two' },
            { id: 'meaty-bones-phase-three', label: 'Meaty Bones Phase Three' },
            { id: 'meaty-bones-phase-four', label: 'Meaty Bones Phase Four' },
            { id: 'bovlei-primary', label: 'Bovlei Primary School' },
            { id: 'groenheuwel-primary', label: 'Groenheuwel Primary' },
            { id: 'groenheuwel-phase-two', label: 'Groenheuwel Phase Two' },
            { id: 'klapmuts', label: 'Klapmuts Community Project' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-emerald-950 border border-slate-700 hover:border-emerald-500/60 text-[11px] sm:text-xs font-bold text-slate-300 hover:text-emerald-200 transition-all cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Foundation */}
        <section id="foundation" className="scroll-mt-28 bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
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
            <BrandedVideo
              videoId="J5lz2M1Cksk"
              title="Herbert Mulondo Compassion Foundation"
              extraParams="start=13&"
            />
          </div>

          {/* Some of our Community Projects — HD photos, compressed for fast loading */}
          <div id="community-projects" className="pt-6 space-y-4 scroll-mt-28">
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

        {/* Paarl Centre for the Elderly Blanket Project — separate option */}
        <section id="paarl-elderly-blanket" className="scroll-mt-28 bg-gradient-to-br from-slate-900 via-slate-950 to-teal-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="space-y-4">
            <span className="px-3 py-1 bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-bold rounded-full">
              Paarl · Elderly Care
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Paarl Centre for the Elderly Blanket Project
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 pt-2">
              {Array.from({ length: 4 }, (_, i) => `paarl-blanket-${String(i + 1).padStart(2, '0')}.jpg`).map((file) => (
                <img
                  key={file}
                  src={`images/paarl-elderly-blanket/${file}`}
                  alt="Paarl Centre for the Elderly Blanket Project"
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover rounded-xl border border-slate-800 hover:border-teal-500/50 transition-colors"
                />
              ))}
            </div>
          </div>
        </section>

        {/* Paarl Centre for the Elderly Food Parcel Project — separate option */}
        <section id="paarl-food-parcel" className="scroll-mt-28 bg-gradient-to-br from-slate-900 via-slate-950 to-rose-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="space-y-4">
            <span className="px-3 py-1 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold rounded-full">
              Paarl · Food Parcels
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Paarl Centre for the Elderly Food Parcel Project
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 pt-2">
              {Array.from({ length: 11 }, (_, i) => `paarl-food-${String(i + 1).padStart(2, '0')}.jpg`).map((file) => (
                <img
                  key={file}
                  src={`images/paarl-food-parcel/${file}`}
                  alt="Paarl Centre for the Elderly Food Parcel Project"
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover rounded-xl border border-slate-800 hover:border-rose-500/50 transition-colors"
                />
              ))}
            </div>
          </div>
        </section>

        {/* Meaty Bones Phase One Project — separate option */}
        <section id="meaty-bones-phase-one" className="scroll-mt-28 bg-gradient-to-br from-slate-900 via-slate-950 to-orange-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="space-y-4">
            <span className="px-3 py-1 bg-orange-500/10 border border-orange-500/30 text-orange-300 text-xs font-bold rounded-full">
              Meaty Bones · Phase One
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Meaty Bones Phase One Project
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 pt-2">
              {Array.from({ length: 8 }, (_, i) => `meaty-bones-p1-${String(i + 1).padStart(2, '0')}.jpg`).map((file) => (
                <img
                  key={file}
                  src={`images/meaty-bones-phase-one/${file}`}
                  alt="Meaty Bones Phase One Project"
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover rounded-xl border border-slate-800 hover:border-orange-500/50 transition-colors"
                />
              ))}
            </div>
          </div>
        </section>

        {/* Meaty Bones Phase Two Project — separate option */}
        <section id="meaty-bones-phase-two" className="scroll-mt-28 bg-gradient-to-br from-slate-900 via-slate-950 to-red-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="space-y-4">
            <span className="px-3 py-1 bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-bold rounded-full">
              Meaty Bones · Phase Two
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Meaty Bones Phase Two Project
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 pt-2">
              {Array.from({ length: 9 }, (_, i) => `meaty-bones-p2-${String(i + 1).padStart(2, '0')}.jpg`).map((file) => (
                <img
                  key={file}
                  src={`images/meaty-bones-phase-two/${file}`}
                  alt="Meaty Bones Phase Two Project"
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover rounded-xl border border-slate-800 hover:border-red-500/50 transition-colors"
                />
              ))}
            </div>
          </div>
        </section>

        {/* Meaty Bones Phase Three Project — separate option */}
        <section id="meaty-bones-phase-three" className="scroll-mt-28 bg-gradient-to-br from-slate-900 via-slate-950 to-fuchsia-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="space-y-4">
            <span className="px-3 py-1 bg-fuchsia-500/10 border border-fuchsia-500/30 text-fuchsia-300 text-xs font-bold rounded-full">
              Meaty Bones · Phase Three
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Meaty Bones Phase Three Project
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 pt-2">
              {Array.from({ length: 11 }, (_, i) => `meaty-bones-p3-${String(i + 1).padStart(2, '0')}.jpg`).map((file) => (
                <img
                  key={file}
                  src={`images/meaty-bones-phase-three/${file}`}
                  alt="Meaty Bones Phase Three Project"
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover rounded-xl border border-slate-800 hover:border-fuchsia-500/50 transition-colors"
                />
              ))}
            </div>
          </div>
        </section>

        {/* Meaty Bones Phase Four Project — separate option */}
        <section id="meaty-bones-phase-four" className="scroll-mt-28 bg-gradient-to-br from-slate-900 via-slate-950 to-teal-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="space-y-4">
            <span className="px-3 py-1 bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-bold rounded-full">
              Meaty Bones · Phase Four
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Meaty Bones Phase Four Project
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 pt-2">
              {Array.from({ length: 8 }, (_, i) => `meaty-bones-p4-${String(i + 1).padStart(2, '0')}.jpg`).map((file) => (
                <img
                  key={file}
                  src={`images/meaty-bones-phase-four/${file}`}
                  alt="Meaty Bones Phase Four Project"
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover rounded-xl border border-slate-800 hover:border-teal-500/50 transition-colors"
                />
              ))}
            </div>

            {/* Project video — this clip's best rendition on YouTube is 360p
                (638x360), so it is capped near its native width: any larger box
                would upscale it and look soft. hd=1 picks the best rendition. */}
            <div className="space-y-3 pt-2">
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                Project Video
              </h3>
              <BrandedVideo
                videoId="cLDNcUnyTwk"
                title="Herbert Mulondo Compassion Foundation — Meaty Bones Phase Four Project video"
                widthClass="max-w-[640px] mx-auto"
              />
            </div>
          </div>
        </section>

        {/* Bovlei Primary School Wellington Project — separate option */}
        <section id="bovlei-primary" className="scroll-mt-28 bg-gradient-to-br from-slate-900 via-slate-950 to-amber-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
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

            {/* YouTube Shorts — same hidden-branding treatment as the Foundation video */}
            <div className="space-y-3 pt-2">
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                Project Videos
              </h3>
              {/* Smaller boxes keep them sharp: these Shorts are max 360p (352x640)
                  on YouTube, so a big frame upscales them and they look blurry. */}
              <div className="grid grid-cols-1 sm:grid-cols-2 justify-items-center gap-3 sm:gap-4">
                <BrandedVideo
                  videoId="-cg3vxYrWxY"
                  title="Bovlei Primary School Wellington Project video 1"
                  aspectClass="aspect-[9/16]"
                  widthClass="max-w-[280px]"
                />
                <BrandedVideo
                  videoId="Xaxd47UXFTQ"
                  title="Bovlei Primary School Wellington Project video 2"
                  aspectClass="aspect-[9/16]"
                  widthClass="max-w-[280px]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Groenheuwel Primary School Phase One Project — separate option */}
        <section id="groenheuwel-primary" className="scroll-mt-28 bg-gradient-to-br from-slate-900 via-slate-950 to-sky-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="space-y-4">
            <span className="px-3 py-1 bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-bold rounded-full">
              Groenheuwel
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Groenheuwel Primary School Phase One Project
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 pt-2">
              {Array.from({ length: 9 }, (_, i) => `groenheuwel-${String(i + 1).padStart(2, '0')}.jpg`).map((file) => (
                <img
                  key={file}
                  src={`images/groenheuwel-primary/${file}`}
                  alt="Groenheuwel Primary School Phase One Project"
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover rounded-xl border border-slate-800 hover:border-sky-500/50 transition-colors"
                />
              ))}
            </div>

            {/* YouTube Shorts — same hidden-branding treatment as the Foundation video */}
            <div className="space-y-3 pt-2">
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                Project Videos
              </h3>
              {/* Smaller boxes = sharper picture: this Short tops out at 360p
                  (352x640), so a smaller frame avoids upscaling blur. */}
              <div className="grid grid-cols-1 sm:grid-cols-2 justify-items-center gap-3 sm:gap-4">
                <BrandedVideo
                  videoId="D61zfYja5hs"
                  title="Groenheuwel Primary School Phase One Project video 1"
                  aspectClass="aspect-[9/16]"
                  widthClass="max-w-[280px]"
                />
                <BrandedVideo
                  videoId="_Y7RpJeKUQs"
                  title="Groenheuwel Primary School Phase One Project video 2"
                  aspectClass="aspect-[9/16]"
                  widthClass="max-w-[280px]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Groenheuwel Primary School Phase Two Project — separate option */}
        <section id="groenheuwel-phase-two" className="scroll-mt-28 bg-gradient-to-br from-slate-900 via-slate-950 to-violet-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="space-y-4">
            <span className="px-3 py-1 bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-bold rounded-full">
              Groenheuwel · Phase Two
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Groenheuwel Primary School Phase Two Project
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 pt-2">
              {Array.from({ length: 14 }, (_, i) => `groenheuwel-phase2-${String(i + 1).padStart(2, '0')}.jpg`).map((file) => (
                <img
                  key={file}
                  src={`images/groenheuwel-phase-two/${file}`}
                  alt="Groenheuwel Primary School Phase Two Project"
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover rounded-xl border border-slate-800 hover:border-violet-500/50 transition-colors"
                />
              ))}
            </div>
          </div>
        </section>

        {/* Klapmuts Community Project — separate option */}
        <section id="klapmuts" className="scroll-mt-28 bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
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

        {/* Christmas Phase One Community Project — separate option */}
        <section id="christmas-phase-one" className="scroll-mt-28 bg-gradient-to-br from-slate-900 via-slate-950 to-rose-950 border border-slate-800 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="space-y-4">
            <span className="px-3 py-1 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold rounded-full">
              Community Outreach
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Christmas Phase One Community Project
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 pt-2">
              {Array.from({ length: 16 }, (_, i) => `christmas-${String(i + 1).padStart(2, '0')}.jpg`).map((file) => (
                <img
                  key={file}
                  src={`images/christmas-phase-one/${file}`}
                  alt="Christmas Phase One Community Project"
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover rounded-xl border border-slate-800 hover:border-rose-500/50 transition-colors"
                />
              ))}
            </div>
            {/* Elderly Blanket Project images moved to bottom of Community Outreach */}
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-bold rounded-full">
                  Elderly Care
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  Elderly Blanket Project
                </h3>
              </div>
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
                    className="w-full aspect-[4/3] object-cover rounded-xl border border-slate-800 hover:border-rose-500/50 transition-colors"
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Photo viewer — click any photo to enlarge it full-screen */}
      {lightbox && (
        <div
          data-lightbox
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 backdrop-blur-sm p-4 animate-in fade-in duration-200"
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            aria-label="Close photo viewer"
            className="absolute top-4 right-4 p-2 rounded-lg bg-slate-900/80 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <img
            src={lightbox.items[lightbox.index].src}
            alt={lightbox.items[lightbox.index].alt}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[80vh] max-w-full object-contain rounded-xl border border-slate-800 shadow-2xl"
          />

          <div className="mt-4 flex items-center gap-3 text-xs text-slate-400">
            <span>{lightbox.items[lightbox.index].alt}</span>
            <span aria-hidden="true">·</span>
            <span>
              {lightbox.index + 1} / {lightbox.items.length}
            </span>
          </div>

          {lightbox.items.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={(event) => {
                  event.stopPropagation();
                  setLightbox((state) =>
                    state ? { ...state, index: (state.index - 1 + state.items.length) % state.items.length } : state,
                  );
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-900/80 border border-slate-700 text-slate-200 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={(event) => {
                  event.stopPropagation();
                  setLightbox((state) =>
                    state ? { ...state, index: (state.index + 1) % state.items.length } : state,
                  );
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-slate-900/80 border border-slate-700 text-slate-200 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

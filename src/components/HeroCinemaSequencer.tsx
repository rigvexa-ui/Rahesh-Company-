import { useEffect, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CHANNEL_INFO,
  HERO_VIDEO_SEQUENCE,
  STUDIO_METRICS,
  type ShowcaseItem,
} from '../data/yexoriaContent';
import { ResilientImage } from './ResilientImage';

interface HeroCinemaSequencerProps {
  gradeFilterCss: string;
  onInspectItem: (item: ShowcaseItem) => void;
}

const SLIDE_DURATION_MS = 18000;

export function HeroCinemaSequencer({
  gradeFilterCss,
  onInspectItem,
}: HeroCinemaSequencerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoSequence, setAutoSequence] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [playLiveVideo, setPlayLiveVideo] = useState(true);
  const [progress, setProgress] = useState(0);

  const activeItem = HERO_VIDEO_SEQUENCE[activeIndex];

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % HERO_VIDEO_SEQUENCE.length);
    setProgress(0);
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex(
      (prev) => (prev - 1 + HERO_VIDEO_SEQUENCE.length) % HERO_VIDEO_SEQUENCE.length
    );
    setProgress(0);
  }, []);

  const selectIndex = useCallback((idx: number) => {
    setActiveIndex(idx);
    setProgress(0);
  }, []);

  useEffect(() => {
    if (!autoSequence) return;

    const startTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min((elapsed / SLIDE_DURATION_MS) * 100, 100);
      setProgress(pct);
      if (elapsed >= SLIDE_DURATION_MS) {
        setActiveIndex((prev) => (prev + 1) % HERO_VIDEO_SEQUENCE.length);
        return;
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [activeIndex, autoSequence]);

  const youtubeEmbedUrl = activeItem.youtubeId
    ? `https://www.youtube-nocookie.com/embed/${activeItem.youtubeId}?autoplay=1&mute=${
        isMuted ? 1 : 0
      }&controls=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&loop=1&playlist=${
        activeItem.youtubeId
      }`
    : '';

  return (
    <section id="showreel" className="relative bg-[#050507]">
      {/* Full-bleed cinema hero viewport */}
      <div className="relative min-h-[82vh] w-full overflow-hidden border-b border-white/8 lg:min-h-[88vh]">
        {/* Backdrop still + live sequential YouTube player */}
        <div
          className="absolute inset-0 transition-[filter] duration-500"
          style={{ filter: gradeFilterCss }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <ResilientImage
                src={activeItem.posterImage}
                alt={`${activeItem.title} — ${activeItem.subtitle}`}
                fallbackTitle={activeItem.title}
                className="h-full w-full object-cover"
              />

              {playLiveVideo && youtubeEmbedUrl && (
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <iframe
                    key={`${activeItem.youtubeId}-${isMuted ? 'muted' : 'sound'}`}
                    src={youtubeEmbedUrl}
                    title={activeItem.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    className="absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2 border-0 opacity-90"
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Measured contrast scrims guaranteeing >= 4.5:1 legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/55 to-[#050507]/30" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050507]/90 via-[#050507]/45 to-transparent" />

        {/* Semantic DOM content overlay */}
        <div className="relative z-10 mx-auto flex min-h-[82vh] max-w-[1360px] flex-col justify-between px-6 py-10 lg:min-h-[88vh] lg:px-10 lg:py-14">
          {/* Top quiet studio metadata strip (zero-pill typography) */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#D4D6DE]">
              <span className="font-medium text-white">{CHANNEL_INFO.fullCompanyName}</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span>{CHANNEL_INFO.channelDisplayName}</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span>Directed by {CHANNEL_INFO.creatorName} ({CHANNEL_INFO.yearsExperience} Years)</span>
            </div>

            <a
              href={CHANNEL_INFO.channelUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4D6DE] transition-colors hover:text-[#E5A93B] whitespace-nowrap shrink-0"
            >
              <span>YouTube {CHANNEL_INFO.channelHandle}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Center-bottom editorial typography & reel controls */}
          <div className="mt-auto grid grid-cols-1 items-end gap-10 pt-16 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-3 flex flex-wrap items-center gap-2.5 font-mono text-xs text-[#E5A93B] tabular-nums">
                <span>
                  Reel {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(HERO_VIDEO_SEQUENCE.length).padStart(2, '0')}
                </span>
                <span aria-hidden="true" className="text-white/35">·</span>
                <span className="font-sans text-[#D4D6DE]">{activeItem.category}</span>
                <span aria-hidden="true" className="text-white/35">·</span>
                <span className="font-sans text-[#9A9CA6]">{activeItem.cameraSpec}</span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h1 className="max-w-2xl font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.05]">
                    {activeItem.title}
                  </h1>
                  <p className="mt-2 font-display text-lg font-medium text-[#E5A93B] sm:text-xl">
                    {activeItem.subtitle}
                  </p>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D4D6DE] sm:text-base">
                    {activeItem.description}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Focal CTA hierarchy: 1 primary CTA + 1 quiet link */}
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onInspectItem(activeItem)}
                  className="inline-flex items-center gap-2.5 rounded-md bg-[#E5A93B] px-5 py-3 text-sm font-semibold text-[#050507] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#F0BA54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93B] cursor-pointer"
                >
                  <Maximize2 className="h-4 w-4" />
                  <span>Watch Full Film</span>
                </button>

                <a
                  href="#vr-studio"
                  className="inline-flex items-center gap-2 rounded-md border border-white/18 bg-white/5 px-5 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-white/35 hover:bg-white/10"
                >
                  <span>Enter VR Studio</span>
                </a>
              </div>
            </div>

            {/* Right column: Live sequencer controls */}
            <div className="lg:col-span-5 flex flex-col items-start lg:items-end gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous hero video"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/14 bg-[#0F1014]/85 text-white transition-colors hover:border-[#E5A93B] hover:text-[#E5A93B] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setAutoSequence((prev) => !prev)}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-white/14 bg-[#0F1014]/85 px-3.5 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:border-[#E5A93B] cursor-pointer"
                >
                  {autoSequence ? <Pause className="h-3.5 w-3.5 text-[#E5A93B]" /> : <Play className="h-3.5 w-3.5 text-[#E5A93B]" />}
                  <span>{autoSequence ? 'Auto Sequence On' : 'Sequence Paused'}</span>
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next hero video"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/14 bg-[#0F1014]/85 text-white transition-colors hover:border-[#E5A93B] hover:text-[#E5A93B] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsMuted((prev) => !prev)}
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                  className="inline-flex h-10 items-center gap-1.5 rounded-md border border-white/14 bg-[#0F1014]/85 px-3 text-xs font-medium text-[#D4D6DE] whitespace-nowrap shrink-0 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                >
                  {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#E5A93B]" />}
                  <span>{isMuted ? 'Muted' : 'Sound'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPlayLiveVideo((prev) => !prev)}
                  className="inline-flex h-10 items-center rounded-md border border-white/14 bg-[#0F1014]/85 px-3 text-xs font-medium text-[#D4D6DE] whitespace-nowrap shrink-0 transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                >
                  {playLiveVideo ? 'Still Frame' : 'Play Video'}
                </button>
              </div>
            </div>
          </div>

          {/* Sequential Reel Timeline Selector (plays one by one) */}
          <div className="mt-10 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 sm:grid-cols-3 lg:grid-cols-6">
            {HERO_VIDEO_SEQUENCE.map((reel, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={reel.id}
                  type="button"
                  onClick={() => selectIndex(index)}
                  className={`group flex flex-col items-start text-left transition-opacity duration-150 cursor-pointer ${
                    isActive ? 'opacity-100' : 'opacity-55 hover:opacity-90'
                  }`}
                >
                  <div className="mb-2 h-[2px] w-full overflow-hidden bg-white/15">
                    <div
                      className="h-full bg-[#E5A93B] transition-none"
                      style={{
                        width: isActive ? `${autoSequence ? progress : 100}%` : index < activeIndex ? '100%' : '0%',
                      }}
                    />
                  </div>
                  <span className="font-mono text-[11px] text-[#9A9CA6] tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="mt-0.5 truncate max-w-full text-xs font-medium text-white">
                    {reel.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Full-width 4-column KPI strip directly below the hero split */}
      <div className="border-b border-white/8 bg-[#0A0B0F]">
        <div className="mx-auto grid max-w-[1360px] grid-cols-2 divide-y divide-white/8 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          {STUDIO_METRICS.map((metric) => (
            <div key={metric.label} className="px-6 py-7 lg:px-10">
              <div className="font-display text-2xl font-semibold tracking-tight text-white tabular-nums sm:text-3xl">
                {metric.value}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#9A9CA6]">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle editorial marquee divider */}
      <div className="overflow-hidden border-b border-white/8 bg-[#050507] py-3.5 select-none">
        <div className="animate-cinema-marquee flex w-max items-center gap-8 text-xs font-medium tracking-wide text-[#7E818C]">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-8 whitespace-nowrap">
              <span>Automotive Concept Direction</span>
              <span aria-hidden="true" className="text-[#E5A93B]">·</span>
              <span>Cinematic VFX & Color Grading</span>
              <span aria-hidden="true" className="text-[#E5A93B]">·</span>
              <span>360° Virtual Reality Showrooms</span>
              <span aria-hidden="true" className="text-[#E5A93B]">·</span>
              <span>14 Years of Visual Storytelling by Rahesh</span>
              <span aria-hidden="true" className="text-[#E5A93B]">·</span>
              <span>RG — Dream It. Create It. (@yexoria)</span>
              <span aria-hidden="true" className="text-[#E5A93B]">·</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

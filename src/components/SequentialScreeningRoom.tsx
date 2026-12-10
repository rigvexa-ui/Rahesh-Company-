import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Maximize2,
  Pause,
  Play,
} from 'lucide-react';
import {
  CHANNEL_INFO,
  SEQUENTIAL_ARCHIVE,
  type ShowcaseItem,
} from '../data/yexoriaContent';
import { ResilientImage } from './ResilientImage';

interface SequentialScreeningRoomProps {
  gradeFilterCss: string;
  onInspectItem: (item: ShowcaseItem) => void;
}

type FilterMode = 'all' | 'video' | 'image';

const IMAGE_HOLD_MS = 7500;
const VIDEO_HOLD_MS = 16000;

export function SequentialScreeningRoom({
  gradeFilterCss,
  onInspectItem,
}: SequentialScreeningRoomProps) {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoSequencing, setIsAutoSequencing] = useState(true);
  const [embedVideoActive, setEmbedVideoActive] = useState(true);
  const [progress, setProgress] = useState(0);

  const items = useMemo(() => {
    if (filterMode === 'all') return SEQUENTIAL_ARCHIVE;
    return SEQUENTIAL_ARCHIVE.filter((item) => item.mediaType === filterMode);
  }, [filterMode]);

  const safeIndex = activeIndex % items.length;
  const activeItem = items[safeIndex];

  const handleFilterChange = (mode: FilterMode) => {
    setFilterMode(mode);
    setActiveIndex(0);
    setProgress(0);
  };

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % items.length);
    setProgress(0);
  }, [items.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
    setProgress(0);
  }, [items.length]);

  useEffect(() => {
    if (!isAutoSequencing || items.length <= 1) return;

    const holdMs = activeItem.mediaType === 'video' ? VIDEO_HOLD_MS : IMAGE_HOLD_MS;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min((elapsed / holdMs) * 100, 100);
      setProgress(pct);
      if (elapsed >= holdMs) {
        setActiveIndex((prev) => (prev + 1) % items.length);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [safeIndex, isAutoSequencing, items.length, activeItem.mediaType]);

  const activeYoutubeSrc =
    activeItem.mediaType === 'video' && activeItem.youtubeId
      ? `https://www.youtube-nocookie.com/embed/${activeItem.youtubeId}?autoplay=1&mute=1&rel=0&modestbranding=1&playsinline=1`
      : '';

  return (
    <section id="archive" className="border-b border-white/8 bg-[#050507] py-20 lg:py-28">
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        {/* Section header & interactive filter tabs */}
        <div className="flex flex-col justify-between gap-6 pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium text-[#E5A93B]">
              01. Sequential Screening Room
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Concept Reels & Stills, Frame by Frame
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#9A9CA6] sm:text-base">
              Curated directly from {CHANNEL_INFO.channelHandle} ({CHANNEL_INFO.channelDisplayName}).
              Watch original vehicle films and high-resolution studio keyframes unfold one by one,
              or select any plate from the filmstrip below.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter sequential media"
            className="inline-flex items-center gap-1 self-start rounded-lg border border-white/10 bg-[#0F1014] p-1 lg:self-auto"
          >
            {(
              [
                { id: 'all', label: `All (${SEQUENTIAL_ARCHIVE.length})` },
                {
                  id: 'video',
                  label: `Videos (${SEQUENTIAL_ARCHIVE.filter((i) => i.mediaType === 'video').length})`,
                },
                {
                  id: 'image',
                  label: `Stills (${SEQUENTIAL_ARCHIVE.filter((i) => i.mediaType === 'image').length})`,
                },
              ] as const
            ).map((tab) => {
              const selected = filterMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleFilterChange(tab.id)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    selected
                      ? 'bg-[#E5A93B] text-[#050507]'
                      : 'text-[#A1A3AD] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 16:9 Sequential Cinema Stage */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0F1014]">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Media Viewport */}
            <div className="relative aspect-video w-full overflow-hidden bg-black lg:col-span-8 lg:aspect-auto lg:min-h-[460px]">
              <div
                className="h-full w-full transition-[filter] duration-500"
                style={{ filter: gradeFilterCss }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeItem.id}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="relative h-full w-full"
                  >
                    <ResilientImage
                      src={activeItem.posterImage}
                      alt={activeItem.title}
                      fallbackTitle={activeItem.title}
                      className="h-full w-full object-cover"
                    />

                    {activeItem.mediaType === 'video' &&
                      embedVideoActive &&
                      activeYoutubeSrc && (
                        <iframe
                          key={activeItem.youtubeId}
                          src={activeYoutubeSrc}
                          title={activeItem.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="absolute inset-0 h-full w-full border-0"
                        />
                      )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Subtle bottom progress bar */}
              <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[3px] bg-white/10">
                <div
                  className="h-full bg-[#E5A93B]"
                  style={{ width: `${isAutoSequencing ? progress : 100}%` }}
                />
              </div>
            </div>

            {/* Right editorial plate info & playback controls */}
            <div className="flex flex-col justify-between p-6 lg:col-span-4 lg:p-8 border-t border-white/8 lg:border-l lg:border-t-0">
              <div>
                <div className="flex items-center justify-between gap-4 font-mono text-xs text-[#9A9CA6] tabular-nums">
                  <span className="text-[#E5A93B]">
                    {String(safeIndex + 1).padStart(2, '0')} /{' '}
                    {String(items.length).padStart(2, '0')}
                  </span>
                  <span>{activeItem.mediaType === 'video' ? 'YouTube Film' : 'Concept Still'}</span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight text-white">
                  {activeItem.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#E5A93B]">
                  {activeItem.subtitle}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#9A9CA6]">
                  <span>{activeItem.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeItem.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeItem.durationOrSpec}</span>
                  {activeItem.views && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{activeItem.views}</span>
                    </>
                  )}
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[#C4C6D0]">
                  {activeItem.description}
                </p>

                <div className="mt-6 border-t border-white/8 pt-4 font-mono text-xs text-[#888B96]">
                  {activeItem.cameraSpec}
                </div>
              </div>

              <div className="mt-8 space-y-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous archive item"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/12 bg-[#161820] text-white transition-colors hover:border-[#E5A93B] hover:text-[#E5A93B] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAutoSequencing((prev) => !prev)}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md border border-white/12 bg-[#161820] px-4 text-xs font-medium text-white whitespace-nowrap transition-colors hover:border-[#E5A93B] cursor-pointer"
                  >
                    {isAutoSequencing ? (
                      <Pause className="h-3.5 w-3.5 text-[#E5A93B]" />
                    ) : (
                      <Play className="h-3.5 w-3.5 text-[#E5A93B]" />
                    )}
                    <span>{isAutoSequencing ? 'Pause Sequence' : 'Resume Sequence'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next archive item"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/12 bg-[#161820] text-white transition-colors hover:border-[#E5A93B] hover:text-[#E5A93B] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectItem(activeItem)}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-[#E5A93B] px-4 text-xs font-semibold text-[#050507] whitespace-nowrap transition-colors hover:bg-[#F0BA54] cursor-pointer"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Open Cinema Lightbox</span>
                  </button>

                  {activeItem.mediaType === 'video' && (
                    <button
                      type="button"
                      onClick={() => setEmbedVideoActive((prev) => !prev)}
                      className="inline-flex h-10 items-center justify-center rounded-md border border-white/12 px-3 text-xs font-medium text-[#D4D6DE] whitespace-nowrap transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                    >
                      {embedVideoActive ? 'Show Still' : 'Play Embed'}
                    </button>
                  )}
                </div>

                {activeItem.youtubeId && (
                  <a
                    href={`https://www.youtube.com/watch?v=${activeItem.youtubeId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 pt-1 text-xs font-medium text-[#9A9CA6] transition-colors hover:text-[#E5A93B]"
                  >
                    <span>Watch directly on YouTube</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Filmstrip Queue — click any video or still to jump */}
        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-medium text-[#9A9CA6]">
              Sequence Queue · Select any plate to play immediately
            </span>
            <a
              href={CHANNEL_INFO.channelUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-medium text-[#E5A93B] hover:underline"
            >
              Visit {CHANNEL_INFO.channelHandle} Channel
            </a>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setProgress(0);
                  }}
                  className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-[#E5A93B] bg-[#15171F]'
                      : 'border-white/8 bg-[#0D0E13] hover:border-white/25'
                  }`}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-black">
                    <ResilientImage
                      src={item.posterImage}
                      alt={item.title}
                      fallbackTitle={item.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      style={{ filter: gradeFilterCss }}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-medium text-white">
                      <span className="font-mono tabular-nums text-[#E5A93B]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#E6E7EC]">
                        {item.mediaType === 'video' ? (
                          <Film className="h-3 w-3 text-[#E5A93B]" />
                        ) : (
                          <ImageIcon className="h-3 w-3 text-[#E5A93B]" />
                        )}
                        {item.mediaType === 'video' ? 'Video' : 'Still'}
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    <h4 className="truncate font-display text-sm font-semibold text-white">
                      {item.title}
                    </h4>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-[#8E919D]">
                      <span className="truncate">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{item.durationOrSpec}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

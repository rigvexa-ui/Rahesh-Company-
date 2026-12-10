import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import type { ShowcaseItem } from '../data/yexoriaContent';
import { ResilientImage } from './ResilientImage';

interface MediaLightboxProps {
  item: ShowcaseItem | null;
  gradeFilterCss: string;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}

export function MediaLightbox({
  item,
  gradeFilterCss,
  onClose,
  onNext,
  onPrev,
}: MediaLightboxProps) {
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose, onNext, onPrev]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050507]/95 p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0D0E13]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-white/8 px-6 py-4">
          <div className="min-w-0">
            <h3 className="truncate font-display text-lg font-semibold text-white">
              {item.title}
            </h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#9A9CA6]">
              <span>{item.subtitle}</span>
              <span aria-hidden="true">·</span>
              <span>{item.cameraSpec}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous item"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/12 text-white transition-colors hover:border-[#E5A93B] hover:text-[#E5A93B] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next item"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/12 text-white transition-colors hover:border-[#E5A93B] hover:text-[#E5A93B] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close viewer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-[#E5A93B] hover:text-[#050507] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Media area */}
        <div className="relative aspect-video w-full bg-black">
          {item.mediaType === 'video' && item.youtubeId ? (
            <iframe
              key={item.youtubeId}
              src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
              title={item.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              className="h-full w-full border-0"
            />
          ) : (
            <ResilientImage
              src={item.posterImage}
              alt={item.title}
              fallbackTitle={item.title}
              className="h-full w-full object-contain"
              style={{ filter: gradeFilterCss }}
            />
          )}
        </div>

        {/* Caption footer */}
        <div className="flex flex-col justify-between gap-4 border-t border-white/8 px-6 py-4 sm:flex-row sm:items-center">
          <p className="max-w-3xl text-sm text-[#C4C6D0]">{item.description}</p>
          {item.youtubeId && (
            <a
              href={`https://www.youtube.com/watch?v=${item.youtubeId}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5A93B] whitespace-nowrap shrink-0 hover:underline"
            >
              <span>Open on YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

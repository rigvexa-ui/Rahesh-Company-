import { useCallback, useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import {
  CHANNEL_INFO,
  SEQUENTIAL_ARCHIVE,
  VFX_GRADES,
  type ShowcaseItem,
  type VfxSettings,
} from './data/yexoriaContent';
import { Header } from './components/Header';
import { VfxCanvasOverlay } from './components/VfxCanvasOverlay';
import { HeroCinemaSequencer } from './components/HeroCinemaSequencer';
import { SequentialScreeningRoom } from './components/SequentialScreeningRoom';
import { VfxControlLab } from './components/VfxControlLab';
import { VrConceptShowroom } from './components/VrConceptShowroom';
import { DirectorProfileSection } from './components/DirectorProfileSection';
import { MediaLightbox } from './components/MediaLightbox';
import { ProjectInquiryModal } from './components/ProjectInquiryModal';

export default function App() {
  const [vfx, setVfx] = useState<VfxSettings>({
    gradeId: 'cinema-amber',
    filmGrain: true,
    anamorphicFlare: true,
    cinemaScope: false,
    ambientParticles: true,
    particleMode: 'embers',
  });

  const [lightboxItem, setLightboxItem] = useState<ShowcaseItem | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const gradeFilterCss = useMemo(() => {
    const preset = VFX_GRADES.find((g) => g.id === vfx.gradeId);
    return preset ? preset.filterCss : 'none';
  }, [vfx.gradeId]);

  const handleLightboxStep = useCallback(
    (direction: 1 | -1) => {
      if (!lightboxItem) return;
      const currentIdx = SEQUENTIAL_ARCHIVE.findIndex((i) => i.id === lightboxItem.id);
      const baseIdx = currentIdx === -1 ? 0 : currentIdx;
      const nextIdx =
        (baseIdx + direction + SEQUENTIAL_ARCHIVE.length) % SEQUENTIAL_ARCHIVE.length;
      setLightboxItem(SEQUENTIAL_ARCHIVE[nextIdx]);
    },
    [lightboxItem]
  );

  return (
    <div className="min-h-screen bg-[#050507] text-[#F4F4F6]">
      {/* Live website-wide cinematic VFX layer */}
      <VfxCanvasOverlay vfx={vfx} />

      {/* Strict 3-zone Top Navigation Bar */}
      <Header onOpenInquiry={() => setInquiryOpen(true)} />

      <main>
        {/* Full-bleed auto-sequencing YouTube video hero playing @yexoria reels one by one */}
        <HeroCinemaSequencer
          gradeFilterCss={gradeFilterCss}
          onInspectItem={setLightboxItem}
        />

        {/* Sequential one-by-one video & concept still screening room */}
        <SequentialScreeningRoom
          gradeFilterCss={gradeFilterCss}
          onInspectItem={setLightboxItem}
        />

        {/* Interactive VFX Lab with live LUTs, optical layers, and Before/After wipe */}
        <VfxControlLab vfx={vfx} onChangeVfx={setVfx} />

        {/* Interactive Three.js 360° & Stereoscopic VR Concept Pavilion */}
        <VrConceptShowroom />

        {/* Rahesh — 14 Years Industry Monograph */}
        <DirectorProfileSection
          gradeFilterCss={gradeFilterCss}
          onOpenInquiry={() => setInquiryOpen(true)}
        />
      </main>

      {/* Quiet, clean studio footer */}
      <footer className="bg-[#050507] py-12">
        <div className="mx-auto flex max-w-[1360px] flex-col justify-between gap-6 px-6 sm:flex-row sm:items-center lg:px-10">
          <div>
            <div className="font-display text-base font-semibold text-white">
              {CHANNEL_INFO.fullCompanyName}
            </div>
            <p className="mt-1 text-xs text-[#8E919D]">
              Directed by {CHANNEL_INFO.creatorName} · 14 Years in Cinema, VFX & Virtual Reality ·{' '}
              {CHANNEL_INFO.channelDisplayName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#9A9CA6]">
            <a href="#showreel" className="hover:text-white transition-colors">
              Showreel
            </a>
            <a href="#archive" className="hover:text-white transition-colors">
              Archive
            </a>
            <a href="#vfx-lab" className="hover:text-white transition-colors">
              VFX Lab
            </a>
            <a href="#vr-studio" className="hover:text-white transition-colors">
              VR Studio
            </a>
            <a
              href={CHANNEL_INFO.channelUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#E5A93B] hover:underline"
            >
              <span>YouTube {CHANNEL_INFO.channelHandle}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>

      {/* Fullscreen Cinema Lightbox */}
      <MediaLightbox
        item={lightboxItem}
        gradeFilterCss={gradeFilterCss}
        onClose={() => setLightboxItem(null)}
        onNext={() => handleLightboxStep(1)}
        onPrev={() => handleLightboxStep(-1)}
      />

      {/* Project Inquiry Modal */}
      <ProjectInquiryModal open={inquiryOpen} onClose={() => setInquiryOpen(false)} />
    </div>
  );
}

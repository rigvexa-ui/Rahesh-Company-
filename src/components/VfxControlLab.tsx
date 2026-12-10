import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import {
  GENERATED_STILLS,
  VFX_GRADES,
  type VfxGradePreset,
  type VfxSettings,
} from '../data/yexoriaContent';
import { ResilientImage } from './ResilientImage';

interface VfxControlLabProps {
  vfx: VfxSettings;
  onChangeVfx: (next: VfxSettings) => void;
}

export function VfxControlLab({ vfx, onChangeVfx }: VfxControlLabProps) {
  const [splitPercent, setSplitPercent] = useState(54);

  const activeGrade: VfxGradePreset =
    VFX_GRADES.find((g) => g.id === vfx.gradeId) || VFX_GRADES[0];

  const toggleFlag = (
    key: 'filmGrain' | 'anamorphicFlare' | 'cinemaScope' | 'ambientParticles'
  ) => {
    onChangeVfx({ ...vfx, [key]: !vfx[key] });
  };

  return (
    <section id="vfx-lab" className="border-b border-white/8 bg-[#0A0B0F] py-20 lg:py-28">
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
          {/* Left column: Real-time VFX controls */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-xs font-medium text-[#E5A93B]">
                02. Interactive Post-Production & VFX Lab
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Real-Time Cinema Grading & Optical VFX
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#9A9CA6] sm:text-base">
                Every control below modifies the live look of the entire website—adjusting film
                color LUTs, 35mm grain, anamorphic lens streaks, CinemaScope framing, and real-time
                canvas atmosphere.
              </p>
            </div>

            {/* Color LUT selector */}
            <div>
              <div className="mb-3 flex items-center justify-between text-xs text-[#9A9CA6]">
                <span className="font-medium text-white">Color Grading LUT</span>
                <span>{activeGrade.label}</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {VFX_GRADES.map((grade) => {
                  const selected = vfx.gradeId === grade.id;
                  return (
                    <button
                      key={grade.id}
                      type="button"
                      onClick={() => onChangeVfx({ ...vfx, gradeId: grade.id })}
                      className={`rounded-lg border px-3.5 py-3 text-left transition-colors duration-150 cursor-pointer ${
                        selected
                          ? 'border-[#E5A93B] bg-[#191713] text-white'
                          : 'border-white/10 bg-[#0F1014] text-[#A1A3AD] hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <div className="text-xs font-semibold text-white whitespace-nowrap truncate">
                        {grade.label}
                      </div>
                      <div className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#8E919D]">
                        {grade.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optical VFX layer toggles */}
            <div>
              <div className="mb-3 text-xs font-medium text-white">
                Optical & Framing Layers
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    { key: 'filmGrain', label: '35mm Film Grain' },
                    { key: 'anamorphicFlare', label: 'Anamorphic Streak' },
                    { key: 'cinemaScope', label: '2.39:1 Letterbox' },
                    { key: 'ambientParticles', label: 'Atmosphere Canvas' },
                  ] as const
                ).map((opt) => {
                  const enabled = vfx[opt.key];
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      aria-pressed={enabled}
                      onClick={() => toggleFlag(opt.key)}
                      className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        enabled
                          ? 'border-[#E5A93B] bg-[#191713] text-white'
                          : 'border-white/10 bg-[#0F1014] text-[#9A9CA6] hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      <span
                        className={`ml-2 font-mono text-[11px] ${
                          enabled ? 'text-[#E5A93B]' : 'text-[#6D707B]'
                        }`}
                      >
                        {enabled ? 'On' : 'Off'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Particle engine mode selector */}
            <div>
              <div className="mb-3 text-xs font-medium text-white">
                Atmospheric Particle Simulation
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'embers', label: 'Cinema Embers' },
                    { id: 'wind-tunnel', label: 'Aero Wind' },
                    { id: 'dust-motes', label: 'Studio Dust' },
                  ] as const
                ).map((mode) => {
                  const selected = vfx.particleMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() =>
                        onChangeVfx({
                          ...vfx,
                          ambientParticles: true,
                          particleMode: mode.id,
                        })
                      }
                      className={`rounded-md border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                        selected && vfx.ambientParticles
                          ? 'border-[#E5A93B] bg-[#E5A93B] text-[#050507]'
                          : 'border-white/10 bg-[#0F1014] text-[#A1A3AD] hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right column: Interactive Before / After VFX Wipe Comparator */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#050507]">
              <div className="flex items-center justify-between border-b border-white/8 px-5 py-3.5 text-xs">
                <div className="flex items-center gap-2 text-[#D4D6DE]">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#E5A93B]" />
                  <span>Before / After VFX Breakdown</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] text-[#9A9CA6] tabular-nums">
                  <span>Raw Plate</span>
                  <span aria-hidden="true">/</span>
                  <span className="text-[#E5A93B]">{activeGrade.label}</span>
                </div>
              </div>

              <div className="relative aspect-video w-full select-none overflow-hidden bg-black">
                {/* Base: Raw Uncorrected Plate */}
                <ResilientImage
                  src={GENERATED_STILLS.maserati}
                  alt="Raw studio render plate before color grade"
                  fallbackTitle="Raw Render Plate"
                  className="h-full w-full object-cover"
                />

                {/* Clipped Overlay: Active VFX Graded Plate */}
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 0 0 ${splitPercent}%)` }}
                >
                  <ResilientImage
                    src={GENERATED_STILLS.maserati}
                    alt="Graded studio render with active VFX pipeline"
                    fallbackTitle="Graded VFX Plate"
                    className="h-full w-full object-cover"
                    style={{ filter: activeGrade.filterCss }}
                  />
                  {vfx.filmGrain && (
                    <div className="vfx-film-grain pointer-events-none absolute inset-0 opacity-30" />
                  )}
                  {vfx.anamorphicFlare && (
                    <div className="vfx-anamorphic-streak pointer-events-none absolute left-0 right-0 top-[44%] h-[3px] opacity-90" />
                  )}
                </div>

                {/* Wipe line */}
                <div
                  className="pointer-events-none absolute bottom-0 top-0 w-px bg-[#E5A93B]"
                  style={{ left: `${splitPercent}%` }}
                >
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E5A93B] bg-[#050507] px-2.5 py-1 font-mono text-[10px] font-medium text-[#E5A93B] tabular-nums">
                    {splitPercent}%
                  </div>
                </div>

                {/* Bottom edge labels */}
                <div className="pointer-events-none absolute bottom-3 left-4 text-xs font-medium text-white drop-shadow">
                  Raw Render
                </div>
                <div className="pointer-events-none absolute bottom-3 right-4 text-xs font-medium text-[#E5A93B] drop-shadow">
                  Final VFX Grade
                </div>
              </div>

              {/* Accessible slider control */}
              <div className="flex items-center gap-4 border-t border-white/8 bg-[#0F1014] px-5 py-4">
                <label
                  htmlFor="vfx-wipe-slider"
                  className="text-xs font-medium text-[#9A9CA6] whitespace-nowrap"
                >
                  Comparison Wipe
                </label>
                <input
                  id="vfx-wipe-slider"
                  type="range"
                  min={5}
                  max={95}
                  value={splitPercent}
                  onChange={(e) => setSplitPercent(Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer accent-[#E5A93B]"
                />
                <span className="w-10 text-right font-mono text-xs text-white tabular-nums">
                  {splitPercent}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

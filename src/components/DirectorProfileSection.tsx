import { ArrowUpRight } from 'lucide-react';
import { CHANNEL_INFO, RAHESH_TIMELINE } from '../data/yexoriaContent';
import { ResilientImage } from './ResilientImage';

interface DirectorProfileSectionProps {
  gradeFilterCss: string;
  onOpenInquiry: () => void;
}

export function DirectorProfileSection({
  gradeFilterCss,
  onOpenInquiry,
}: DirectorProfileSectionProps) {
  return (
    <section id="director" className="border-b border-white/8 bg-[#0A0B0F] py-20 lg:py-28">
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
          {/* Left column: Bespoke documentary director portrait */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[460px] overflow-hidden rounded-2xl border border-white/10 bg-[#050507]">
              <ResilientImage
                src={CHANNEL_INFO.directorPortrait}
                alt="Rahesh — Founder and Creative Director of Rahesh Creations Company"
                fallbackTitle="Rahesh — Creative Director"
                className="h-full w-full object-cover object-top"
                style={{ filter: gradeFilterCss }}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507]/85 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <div className="font-display text-xl font-semibold text-white">
                  {CHANNEL_INFO.creatorName}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#D4D6DE]">
                  <span>Founder & Creative Director</span>
                  <span aria-hidden="true">·</span>
                  <span>14 Years in Film, VFX & Concept Design</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: 14-year career narrative & milestones */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-medium text-[#E5A93B]">
                04. About the Creator
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                14 Years Turning Imagination into Motion
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#C4C6D0] sm:text-base">
                With fourteen years across visual effects supervision, automotive visualization,
                and real-time 3D direction, <strong className="font-semibold text-white">Rahesh</strong>{' '}
                founded <strong className="font-semibold text-white">{CHANNEL_INFO.fullCompanyName}</strong>{' '}
                to bridge industrial design with theatrical cinema. Through the studio&apos;s
                flagship showcase channel{' '}
                <a
                  href={CHANNEL_INFO.channelUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#E5A93B] hover:underline"
                >
                  {CHANNEL_INFO.channelHandle} ({CHANNEL_INFO.channelDisplayName})
                </a>
                , every vehicle concept evolves from an initial spark into exterior surfacing,
                lighting choreography, VFX finishing, and interactive VR immersion.
              </p>

              {/* Editorial career timeline */}
              <div className="mt-10 divide-y divide-white/8 border-t border-white/8">
                {RAHESH_TIMELINE.map((step) => (
                  <div
                    key={step.period}
                    className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:gap-6"
                  >
                    <div className="font-mono text-xs font-medium text-[#E5A93B] tabular-nums sm:col-span-3 sm:pt-0.5">
                      {step.period}
                    </div>
                    <div className="sm:col-span-9">
                      <h3 className="font-display text-base font-semibold text-white">
                        {step.role}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#9A9CA6]">
                        {step.summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom studio actions */}
            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-white/8 pt-7">
              <button
                type="button"
                onClick={onOpenInquiry}
                className="inline-flex items-center justify-center rounded-md bg-[#E5A93B] px-5 py-3 text-sm font-semibold text-[#050507] whitespace-nowrap transition-colors hover:bg-[#F0BA54] cursor-pointer"
              >
                Commission a Concept or VFX Film
              </button>

              <a
                href={CHANNEL_INFO.channelUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-[#D4D6DE] transition-colors hover:text-[#E5A93B]"
              >
                <span>Subscribe to {CHANNEL_INFO.channelHandle}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

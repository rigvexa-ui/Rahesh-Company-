import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { CHANNEL_INFO } from '../data/yexoriaContent';

interface HeaderProps {
  onOpenInquiry: () => void;
}

const NAV_LINKS = [
  { label: 'Showreel', href: '#showreel' },
  { label: 'Archive', href: '#archive' },
  { label: 'VFX Lab', href: '#vfx-lab' },
  { label: 'VR Studio', href: '#vr-studio' },
  { label: 'Rahesh', href: '#director' },
];

export function Header({ onOpenInquiry }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#050507]/90">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#showreel"
          className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93B]"
        >
          {CHANNEL_INFO.companyName}
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A1A3AD]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-white after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[#E5A93B] after:transition-transform after:duration-200 hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93B]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenInquiry}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#E5A93B] px-4 py-2 text-xs font-semibold text-[#050507] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#F0BA54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93B] cursor-pointer"
          >
            Start Project
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/10 text-white md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/8 bg-[#0A0B0F] px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-sm font-medium text-[#D4D6DE] hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenInquiry();
              }}
              className="mt-2 w-full rounded-md bg-[#E5A93B] px-4 py-2.5 text-sm font-semibold text-[#050507] cursor-pointer"
            >
              Start Project
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}

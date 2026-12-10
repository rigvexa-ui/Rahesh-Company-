import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { CHANNEL_INFO } from '../data/yexoriaContent';

interface ProjectInquiryModalProps {
  open: boolean;
  onClose: () => void;
}

const SERVICES = [
  'Automotive Concept Film',
  'Cinematic VFX & Color Grading',
  '360° VR Concept Showroom',
  'Full Brand Direction',
];

export function ProjectInquiryModal({ open, onClose }: ProjectInquiryModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(SERVICES[0]);
  const [brief, setBrief] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !brief.trim()) return;
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    setBrief('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Start a project with Rahesh Creations Company"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050507]/90 p-4"
      onClick={handleResetAndClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border border-white/12 bg-[#0F1014] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-semibold text-white">
              Start a Project
            </h3>
            <p className="mt-1 text-xs text-[#9A9CA6]">
              Direct creative brief for {CHANNEL_INFO.creatorName} · {CHANNEL_INFO.fullCompanyName}
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close project form"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/12 text-[#D4D6DE] transition-colors hover:border-white/30 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-8 py-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#E5A93B]" />
            <h4 className="mt-4 font-display text-xl font-semibold text-white">
              Production Brief Received
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[#9A9CA6]">
              Thank you, {name}. Your {service.toLowerCase()} inquiry has been logged for{' '}
              {CHANNEL_INFO.creatorName} at {CHANNEL_INFO.fullCompanyName}.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-6 rounded-md bg-[#E5A93B] px-5 py-2.5 text-xs font-semibold text-[#050507] transition-colors hover:bg-[#F0BA54] cursor-pointer"
            >
              Return to Studio
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="inquiry-name" className="block text-xs font-medium text-[#D4D6DE]">
                Your Name
              </label>
              <input
                id="inquiry-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#050507] px-3.5 py-2.5 text-sm text-white placeholder:text-[#5B5E69] focus:border-[#E5A93B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="inquiry-email" className="block text-xs font-medium text-[#D4D6DE]">
                Work Email
              </label>
              <input
                id="inquiry-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@studio.com"
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#050507] px-3.5 py-2.5 text-sm text-white placeholder:text-[#5B5E69] focus:border-[#E5A93B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="inquiry-service" className="block text-xs font-medium text-[#D4D6DE]">
                Production Discipline
              </label>
              <select
                id="inquiry-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#050507] px-3.5 py-2.5 text-sm text-white focus:border-[#E5A93B] focus:outline-none"
              >
                {SERVICES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="inquiry-brief" className="block text-xs font-medium text-[#D4D6DE]">
                Project Vision & Timeline
              </label>
              <textarea
                id="inquiry-brief"
                required
                rows={3}
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="Describe the concept vehicle, VFX film, or VR showcase you want to create..."
                className="mt-1.5 w-full resize-none rounded-lg border border-white/12 bg-[#050507] px-3.5 py-2.5 text-sm text-white placeholder:text-[#5B5E69] focus:border-[#E5A93B] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="rounded-md border border-white/12 px-4 py-2.5 text-xs font-medium text-[#D4D6DE] transition-colors hover:border-white/30 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-[#E5A93B] px-5 py-2.5 text-xs font-semibold text-[#050507] transition-colors hover:bg-[#F0BA54] cursor-pointer"
              >
                Send Project Brief
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

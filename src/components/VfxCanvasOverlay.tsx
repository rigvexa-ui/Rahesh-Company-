import { useEffect, useRef } from 'react';
import type { VfxSettings } from '../data/yexoriaContent';

interface VfxCanvasOverlayProps {
  vfx: VfxSettings;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  length: number;
}

export function VfxCanvasOverlay({ vfx }: VfxCanvasOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!vfx.ambientParticles) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = vfx.particleMode === 'wind-tunnel' ? 42 : 55;
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx:
        vfx.particleMode === 'wind-tunnel'
          ? 2.8 + Math.random() * 4.2
          : (Math.random() - 0.5) * 0.45,
      vy:
        vfx.particleMode === 'embers'
          ? -(0.35 + Math.random() * 0.85)
          : vfx.particleMode === 'wind-tunnel'
            ? (Math.random() - 0.5) * 0.2
            : (Math.random() - 0.5) * 0.25,
      size: vfx.particleMode === 'wind-tunnel' ? 1.1 : 1.2 + Math.random() * 2.1,
      alpha: 0.12 + Math.random() * 0.32,
      length: 45 + Math.random() * 110,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x > width + 140) p.x = -140;
        if (p.x < -140) p.x = width + 140;
        if (p.y < -20) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.y > height + 20) p.y = -20;

        if (vfx.particleMode === 'wind-tunnel') {
          const grad = ctx.createLinearGradient(p.x - p.length, p.y, p.x, p.y);
          grad.addColorStop(0, 'rgba(229, 169, 59, 0)');
          grad.addColorStop(0.7, `rgba(229, 169, 59, ${p.alpha * 0.7})`);
          grad.addColorStop(1, `rgba(255, 244, 214, ${p.alpha})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.x - p.length, p.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        } else if (vfx.particleMode === 'embers') {
          ctx.fillStyle = `rgba(229, 169, 59, ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(232, 236, 245, ${p.alpha * 0.65})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [vfx.ambientParticles, vfx.particleMode]);

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      {vfx.ambientParticles && (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-80" />
      )}

      {vfx.filmGrain && (
        <div className="vfx-film-grain absolute inset-0 opacity-20" />
      )}

      {vfx.anamorphicFlare && (
        <div className="vfx-anamorphic-streak absolute left-0 right-0 top-[24%] h-[2px] opacity-65" />
      )}

      {/* 2.39:1 CinemaScope letterbox bars using compositor-only transforms */}
      <div
        className={`absolute left-0 right-0 top-0 h-8 bg-black transition-transform duration-300 ease-out ${
          vfx.cinemaScope ? 'translate-y-0' : '-translate-y-full'
        }`}
      />
      <div
        className={`absolute bottom-0 left-0 right-0 h-8 bg-black transition-transform duration-300 ease-out ${
          vfx.cinemaScope ? 'translate-y-0' : 'translate-y-full'
        }`}
      />
    </div>
  );
}

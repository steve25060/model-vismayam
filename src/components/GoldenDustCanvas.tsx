import { useEffect, useRef } from 'react';

interface Mote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

export function GoldenDustCanvas({ variant = 'hero' }: { variant?: 'hero' | 'ambient' }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isAmbient = variant === 'ambient';
    let rafId = 0;
    let width = canvas.offsetWidth;
    let height = canvas.offsetHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, width >= 768 ? 2 : 1.5);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const moteCount = isAmbient ? (width >= 768 ? 22 : 11) : width >= 768 ? 38 : 20;
    const motes: Mote[] = Array.from({ length: moteCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: isAmbient ? 1.0 + Math.random() * 1.8 : 1.1 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.24,
      vy: -0.14 - Math.random() * 0.3,
      alpha: isAmbient ? 0.14 + Math.random() * 0.24 : 0.22 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    }));

    const onResize = () => {
      if (!canvas) return;
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      dpr = Math.min(window.devicePixelRatio || 1, width >= 768 ? 2 : 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let isInView = true;

    const render = (time: number) => {
      rafId = 0;
      if (document.hidden || !isInView) return;

      ctx.clearRect(0, 0, width, height);
      for (const m of motes) {
        m.x += m.vx + Math.sin(time * 0.001 + m.phase) * 0.12;
        m.y += m.vy;
        if (m.y < -8) {
          m.y = height + 8;
          m.x = Math.random() * width;
        }
        if (m.x < -8) m.x = width + 8;
        if (m.x > width + 8) m.x = -8;

        const twinkle = 0.65 + 0.35 * Math.sin(time * 0.002 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(182, 129, 53, ${m.alpha * twinkle})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    const syncPlayback = () => {
      if (!document.hidden && isInView) {
        if (!rafId) rafId = window.requestAnimationFrame(render);
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const visObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
        syncPlayback();
      },
      { threshold: 0.02 },
    );
    visObserver.observe(canvas);
    document.addEventListener('visibilitychange', syncPlayback);

    syncPlayback();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      visObserver.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      window.removeEventListener('resize', onResize);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={
        variant === 'ambient'
          ? 'pointer-events-none fixed inset-0 z-[1] h-full w-full'
          : 'pointer-events-none absolute inset-0 h-full w-full'
      }
    />
  );
}

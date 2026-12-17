import { useEffect, useRef } from 'react';

interface LeafParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  swayAmp: number;
  swayFreq: number;
  tiltPhase: number;
  tiltSpeed: number;
  phase: number;
  alpha: number;
  shape: 0 | 1 | 2;
  fill: string;
  stroke: string;
}

const LEAF_PALETTE = [
  { fill: 'rgba(104, 62, 14, 0.84)', stroke: 'rgba(48, 28, 6, 0.62)' },  // Roasted Antique Bronze
  { fill: 'rgba(128, 46, 20, 0.82)', stroke: 'rgba(66, 20, 8, 0.62)' },  // Terracotta Copper
  { fill: 'rgba(48, 82, 44, 0.82)', stroke: 'rgba(22, 42, 20, 0.60)' },   // Deep Botanical Sage
  { fill: 'rgba(30, 36, 72, 0.80)', stroke: 'rgba(18, 22, 48, 0.62)' },   // Imperial Navy
  { fill: 'rgba(38, 78, 84, 0.78)', stroke: 'rgba(18, 42, 46, 0.58)' },   // Slate Peacock Leaf
] as const;

function drawBotanicalLeaf(ctx: CanvasRenderingContext2D, leaf: LeafParticle) {
  const s = leaf.size;
  const flutterScale = 0.45 + 0.55 * Math.abs(Math.cos(leaf.tiltPhase));

  ctx.save();
  ctx.translate(leaf.x, leaf.y);
  ctx.rotate(leaf.rotation);
  ctx.scale(1, flutterScale);
  ctx.globalAlpha = leaf.alpha;

  ctx.beginPath();
  if (leaf.shape === 0) {
    // Classic almond vine leaf matching side borders
    ctx.moveTo(-s, 0);
    ctx.quadraticCurveTo(-s * 0.15, -s * 0.62, s, 0);
    ctx.quadraticCurveTo(-s * 0.15, s * 0.62, -s, 0);
  } else if (leaf.shape === 1) {
    // Slender willow leaf
    ctx.moveTo(-s * 1.15, 0);
    ctx.bezierCurveTo(-s * 0.4, -s * 0.44, s * 0.45, -s * 0.38, s * 1.15, 0);
    ctx.bezierCurveTo(s * 0.45, s * 0.38, -s * 0.4, s * 0.44, -s * 1.15, 0);
  } else {
    // Asymmetric curved autumn leaf
    ctx.moveTo(-s * 0.95, s * 0.08);
    ctx.bezierCurveTo(-s * 0.3, -s * 0.68, s * 0.55, -s * 0.48, s, -s * 0.05);
    ctx.bezierCurveTo(s * 0.48, s * 0.52, -s * 0.25, s * 0.56, -s * 0.95, s * 0.08);
  }
  ctx.closePath();

  ctx.fillStyle = leaf.fill;
  ctx.fill();
  ctx.lineWidth = 0.85;
  ctx.strokeStyle = leaf.stroke;
  ctx.stroke();

  // Delicate ink midrib vein + stem
  ctx.beginPath();
  ctx.moveTo(-s * 1.22, 0);
  ctx.quadraticCurveTo(0, -s * 0.05, s * 0.86, 0);
  ctx.lineWidth = 0.7;
  ctx.strokeStyle = leaf.stroke;
  ctx.stroke();

  ctx.restore();
}

export function FallingLeavesCanvas({ variant = 'hero' }: { variant?: 'hero' | 'ambient' }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMq.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isAmbient = variant === 'ambient';
    let width = canvas.offsetWidth;
    let height = canvas.offsetHeight;
    let dpr = width < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const spawnLeaf = (randomY: boolean): LeafParticle => {
      const palette = LEAF_PALETTE[Math.floor(Math.random() * LEAF_PALETTE.length)];
      // Ambient keeps ~60% of leaves in outer gutters while still drifting visibly across the canvas
      const edgeBias = Math.random();
      const edgeThreshold = isAmbient ? 0.3 : 0.25;
      const edgeWidth = isAmbient ? 0.24 : 0.26;
      let startX = Math.random() * width;
      if (edgeBias < edgeThreshold) {
        startX = Math.random() * (width * edgeWidth);
      } else if (edgeBias < edgeThreshold * 2) {
        startX = width * (1 - edgeWidth + Math.random() * edgeWidth);
      }

      return {
        x: startX,
        y: randomY ? Math.random() * height : -18 - Math.random() * 60,
        vx: (Math.random() - 0.5) * (isAmbient ? 12 : 14),
        vy: isAmbient ? 22 + Math.random() * 20 : 24 + Math.random() * 26,
        size: isAmbient ? 6.2 + Math.random() * 5.2 : 6.8 + Math.random() * 5.5,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.9,
        swayAmp: isAmbient ? 12 + Math.random() * 16 : 14 + Math.random() * 20,
        swayFreq: 0.75 + Math.random() * 0.8,
        tiltPhase: Math.random() * Math.PI * 2,
        tiltSpeed: 1.1 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        alpha: isAmbient ? 0.48 + Math.random() * 0.28 : 0.58 + Math.random() * 0.3,
        shape: (Math.floor(Math.random() * 3) as 0 | 1 | 2),
        fill: palette?.fill ?? '#A97835',
        stroke: palette?.stroke ?? '#6E4C1E',
      };
    };

    const count = isAmbient ? (width >= 768 ? 38 : 20) : width >= 768 ? 48 : 24;
    const leaves: LeafParticle[] = Array.from({ length: count }, () => spawnLeaf(true));

    let rectLeft = 0;
    let rectTop = 0;
    const updateCachedRect = () => {
      if (isAmbient || !canvas) return;
      const r = canvas.getBoundingClientRect();
      rectLeft = r.left;
      rectTop = r.top;
    };
    updateCachedRect();

    const onResize = () => {
      if (!canvas) return;
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      dpr = width < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      updateCachedRect();
    };
    window.addEventListener('resize', onResize, { passive: true });
    if (!isAmbient) {
      window.addEventListener('scroll', updateCachedRect, { passive: true });
    }

    let isInView = true;

    // Interactive Wind Field: pointer movement or mobile touch gently swirls nearby leaves
    const windPoint = { x: -9999, y: -9999, vx: 0, vy: 0, energy: 0 };
    let prevPx = 0;
    let prevPy = 0;
    let hasPrev = false;

    const onPointerMove = (e: PointerEvent) => {
      if (!hasPrev) {
        prevPx = e.clientX;
        prevPy = e.clientY;
        hasPrev = true;
        return;
      }
      const dx = e.clientX - prevPx;
      const dy = e.clientY - prevPy;
      prevPx = e.clientX;
      prevPy = e.clientY;
      windPoint.x = e.clientX;
      windPoint.y = e.clientY;
      windPoint.vx = Math.max(-24, Math.min(24, dx * 1.4));
      windPoint.vy = Math.max(-24, Math.min(24, dy * 1.4));
      windPoint.energy = 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      windPoint.x = e.clientX;
      windPoint.y = e.clientY;
      windPoint.vx = 0;
      windPoint.vy = -14;
      windPoint.energy = 1.4;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      rafId = 0;
      if (document.hidden || !isInView) return;

      if (isAmbient && now - lastTime < 32) {
        rafId = window.requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      if (windPoint.energy > 0) {
        windPoint.energy = Math.max(0, windPoint.energy - dt * 2.2);
      }

      ctx.clearRect(0, 0, width, height);
      const t = now * 0.001;

      for (let i = 0; i < leaves.length; i += 1) {
        const leaf = leaves[i];
        if (!leaf) continue;
        const wind = Math.sin(t * leaf.swayFreq + leaf.phase) * leaf.swayAmp;

        let gustX = 0;
        let gustY = 0;
        if (windPoint.energy > 0.04) {
          const localPx = isAmbient ? windPoint.x : windPoint.x - rectLeft;
          const localPy = isAmbient ? windPoint.y : windPoint.y - rectTop;
          const dx = leaf.x - localPx;
          const dy = leaf.y - localPy;
          const distSq = dx * dx + dy * dy;
          if (distSq < 18000 && distSq > 4) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / 134) * windPoint.energy;
            gustX = ((dx / dist) * 145 + windPoint.vx * 3.5) * force;
            gustY = ((dy / dist) * 105 + windPoint.vy * 3.5) * force;
            leaf.vr += (dx > 0 ? 0.6 : -0.6) * force * dt;
          }
        }

        leaf.x += (leaf.vx + wind + gustX) * dt;
        leaf.y += (leaf.vy + gustY) * dt;
        leaf.rotation += leaf.vr * dt;
        leaf.tiltPhase += leaf.tiltSpeed * dt;

        if (leaf.y > height + 28) {
          leaves[i] = spawnLeaf(false);
        } else if (leaf.x < -30) {
          leaf.x = width + 20;
        } else if (leaf.x > width + 30) {
          leaf.x = -20;
        }

        drawBotanicalLeaf(ctx, leaf);
      }

      rafId = window.requestAnimationFrame(frame);
    };

    const syncPlayback = () => {
      if (!document.hidden && isInView) {
        if (!rafId) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(frame);
        }
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const visObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
        if (isInView) updateCachedRect();
        syncPlayback();
      },
      { threshold: 0.02 },
    );
    visObserver.observe(canvas);
    const onReducedChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        ctx.clearRect(0, 0, width, height);
      } else {
        syncPlayback();
      }
    };
    document.addEventListener('visibilitychange', syncPlayback);
    reducedMq.addEventListener('change', onReducedChange);

    syncPlayback();
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      visObserver.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      reducedMq.removeEventListener('change', onReducedChange);
      window.removeEventListener('resize', onResize);
      if (!isAmbient) window.removeEventListener('scroll', updateCachedRect);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={
        variant === 'ambient'
          ? 'pointer-events-none fixed inset-0 z-[1] h-full w-full'
          : 'pointer-events-none absolute inset-0 z-[5] h-full w-full'
      }
    />
  );
}

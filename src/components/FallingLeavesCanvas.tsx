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
  { fill: 'rgba(182, 129, 53, 0.72)', stroke: 'rgba(72, 54, 32, 0.42)' }, // Antique Gold
  { fill: 'rgba(75, 106, 68, 0.68)', stroke: 'rgba(42, 60, 38, 0.42)' },  // Botanical Sage
  { fill: 'rgba(158, 71, 38, 0.62)', stroke: 'rgba(78, 36, 20, 0.40)' },  // Terracotta Leaf
  { fill: 'rgba(202, 154, 78, 0.72)', stroke: 'rgba(92, 68, 36, 0.38)' }, // Ochre Gold
  { fill: 'rgba(138, 90, 30, 0.65)', stroke: 'rgba(64, 42, 18, 0.40)' },  // Bronze Leaf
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

export function FallingLeavesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.offsetWidth;
    let height = canvas.offsetHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, width >= 768 ? 2 : 1.5);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const spawnLeaf = (randomY: boolean): LeafParticle => {
      const palette = LEAF_PALETTE[Math.floor(Math.random() * LEAF_PALETTE.length)];
      // Bias ~55% near left/right botanical vine edges, ~45% drifting across the entire canvas
      const edgeBias = Math.random();
      let startX = Math.random() * width;
      if (edgeBias < 0.28) {
        startX = Math.random() * (width * 0.24);
      } else if (edgeBias < 0.56) {
        startX = width * (0.76 + Math.random() * 0.24);
      }

      return {
        x: startX,
        y: randomY ? Math.random() * height : -18 - Math.random() * 60,
        vx: (Math.random() - 0.5) * 14,
        vy: 24 + Math.random() * 26, // calm 24-50 px/s continuous downward drift
        size: 6.5 + Math.random() * 5.5,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.9,
        swayAmp: 14 + Math.random() * 20,
        swayFreq: 0.75 + Math.random() * 0.8,
        tiltPhase: Math.random() * Math.PI * 2,
        tiltSpeed: 1.1 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.45 + Math.random() * 0.35,
        shape: (Math.floor(Math.random() * 3) as 0 | 1 | 2),
        fill: palette.fill,
        stroke: palette.stroke,
      };
    };

    const count = width >= 768 ? 28 : 14;
    const leaves: LeafParticle[] = Array.from({ length: count }, () => spawnLeaf(true));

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
    const visObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    visObserver.observe(canvas);

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!document.hidden && isInView) {
        ctx.clearRect(0, 0, width, height);
        const t = now * 0.001;

        for (let i = 0; i < leaves.length; i += 1) {
          const leaf = leaves[i];
          const wind = Math.sin(t * leaf.swayFreq + leaf.phase) * leaf.swayAmp;
          leaf.x += (leaf.vx + wind) * dt;
          leaf.y += leaf.vy * dt;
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
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      visObserver.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
    />
  );
}

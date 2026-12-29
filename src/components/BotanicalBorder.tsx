import { useEffect, useId, useRef, useState } from 'react';

interface BotanicalBorderProps {
  variant?: 'hero' | 'ambient';
}

interface CornerConfig {
  id: 'tl' | 'tr' | 'bl' | 'br';
  posClass: string;
  flipTransform: string;
  washA: string;
  washB: string;
}

const CORNER_SIZE = 108;
const STEM_OFFSET = 14;
const STRIP_THICKNESS = 32;

const CORNERS: CornerConfig[] = [
  {
    id: 'tl',
    posClass: 'left-0 top-0',
    flipTransform: 'none',
    washA: '#B85D3B',
    washB: '#D6A04B',
  },
  {
    id: 'tr',
    posClass: 'right-0 top-0',
    flipTransform: 'scale(-1, 1)',
    washA: '#2C3B70',
    washB: '#C89242',
  },
  {
    id: 'bl',
    posClass: 'bottom-0 left-0',
    flipTransform: 'scale(1, -1)',
    washA: '#4B6A44',
    washB: '#C9953B',
  },
  {
    id: 'br',
    posClass: 'bottom-0 right-0',
    flipTransform: 'scale(-1, -1)',
    washA: '#9E4726',
    washB: '#3B4A8B',
  },
];

function CornerSprig({
  uid,
  corner,
  heroMode,
}: {
  uid: string;
  corner: CornerConfig;
  heroMode: boolean;
}) {
  const gradId = `${uid}-wash-${corner.id}`;
  const gradBId = `${uid}-washb-${corner.id}`;

  return (
    <svg
      width={CORNER_SIZE}
      height={CORNER_SIZE}
      viewBox="0 0 108 108"
      fill="none"
      aria-hidden="true"
      style={{ transform: corner.flipTransform }}
      className={`pointer-events-none absolute ${corner.posClass} h-[108px] w-[108px] overflow-visible`}
    >
      <defs>
        <radialGradient id={gradId} cx="18%" cy="18%" r="68%">
          <stop offset="0%" stopColor={corner.washA} stopOpacity={heroMode ? '0.3' : '0.2'} />
          <stop offset="55%" stopColor={corner.washB} stopOpacity={heroMode ? '0.15' : '0.09'} />
          <stop offset="100%" stopColor={corner.washB} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={gradBId} cx="42%" cy="12%" r="45%">
          <stop offset="0%" stopColor={corner.washB} stopOpacity={heroMode ? '0.2' : '0.12'} />
          <stop offset="100%" stopColor={corner.washB} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft Corner Watercolor Washes */}
      <circle cx="24" cy="24" r="56" fill={`url(#${gradId})`} />
      <ellipse cx="52" cy="18" rx="38" ry="18" fill={`url(#${gradBId})`} />

      <g stroke="#2C1D11" strokeLinecap="round" strokeLinejoin="round">
        {/* Corner vine stems exiting cleanly at exact (108, 14) and (14, 108) */}
        <path
          d="M 14 48 C 18 24, 34 15, 62 14.5 C 82 14, 96 14, 108 14"
          strokeWidth="1.15"
          strokeOpacity="0.82"
        />
        <path
          d="M 48 14 C 24 18, 15 34, 14.5 62 C 14 82, 14 96, 14 108"
          strokeWidth="1.15"
          strokeOpacity="0.82"
        />
        <path d="M 19 36 C 29 35, 35 29, 36 19" strokeWidth="0.95" strokeOpacity="0.62" />

        {/* Horizontal Corner Leaves */}
        <path
          d="M 52 14 C 57 7, 67 7, 70 13.5 C 64 17.5, 57 17.5, 52 14 Z"
          fill="#6F8C60"
          fillOpacity="0.48"
          strokeWidth="1"
        />
        <path
          d="M 78 14 C 83 21, 93 20.5, 96 14 C 90 10.5, 83 10.5, 78 14 Z"
          fill="#D6A04B"
          fillOpacity="0.44"
          strokeWidth="1"
        />

        {/* Vertical Corner Leaves */}
        <path
          d="M 14 52 C 7 57, 7 67, 13.5 70 C 17.5 64, 17.5 57, 14 52 Z"
          fill="#6F8C60"
          fillOpacity="0.48"
          strokeWidth="1"
        />
        <path
          d="M 14 78 C 21 83, 20.5 93, 14 96 C 10.5 90, 10.5 83, 14 78 Z"
          fill="#B85D3B"
          fillOpacity="0.34"
          strokeWidth="1"
        />

        {/* Corner Wildflower Rosette */}
        <g transform="translate(23, 23)" strokeWidth="0.95">
          <path d="M 0 -8 C 2.8 -4, 2.8 -2, 0 0 C -2.8 -2, -2.8 -4, 0 -8 Z" fill="#E8B968" fillOpacity="0.6" />
          <path d="M 8 0 C 4 2.8, 2 2.8, 0 0 C 2 -2.8, 4 -2.8, 8 0 Z" fill="#E8B968" fillOpacity="0.6" />
          <path d="M 0 8 C -2.8 4, -2.8 2, 0 0 C 2.8 2, 2.8 4, 0 8 Z" fill="#E8B968" fillOpacity="0.6" />
          <path d="M -8 0 C -4 -2.8, -2 -2.8, 0 0 C -2 2.8, -4 2.8, -8 0 Z" fill="#E8B968" fillOpacity="0.6" />
          <circle cx="0" cy="0" r="2.1" fill="#9E4726" fillOpacity="0.76" />
        </g>

        {/* Celestial Crescent Moon & Sparkle Stars */}
        <path
          d="M 37 29 A 5.5 5.5 0 1 0 44 36 A 4.2 4.2 0 1 1 37 29 Z"
          fill="#D6A04B"
          fillOpacity="0.78"
          strokeWidth="0.85"
        />
        <path
          d="M 48 22 L 49.4 25 L 52.4 26.4 L 49.4 27.8 L 48 30.8 L 46.6 27.8 L 43.6 26.4 L 46.6 25 Z"
          fill="#D6A04B"
          fillOpacity="0.82"
          strokeWidth="0.7"
        />
        <path
          d="M 26.4 43.6 L 27.5 46.2 L 30.1 47.3 L 27.5 48.4 L 26.4 51 L 25.3 48.4 L 22.7 47.3 L 25.3 46.2 Z"
          fill="#D6A04B"
          fillOpacity="0.76"
          strokeWidth="0.7"
        />
        <circle cx="66" cy="24" r="1.15" fill="#2C1D11" fillOpacity="0.58" />
        <circle cx="24" cy="66" r="1.15" fill="#2C1D11" fillOpacity="0.58" />
        <circle cx="35" cy="39" r="1" fill="#9E4726" fillOpacity="0.7" />
      </g>
    </svg>
  );
}

function ContinuousHorizontalVines({
  uid,
  edge,
  span,
  heroMode,
}: {
  uid: string;
  edge: 'top' | 'bottom';
  span: number;
  heroMode: boolean;
}) {
  if (span <= 8) return null;

  const washId = `${uid}-hwash-${edge}`;
  const count = Math.max(1, Math.round(span / 128));
  const seg = span / count;

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${span} ${STRIP_THICKNESS}`}
      preserveAspectRatio="none"
      className={`pointer-events-none absolute left-[108px] right-[108px] h-[32px] w-[calc(100%-216px)] ${
        edge === 'top' ? 'top-0' : 'bottom-0 scale-y-[-1]'
      } ${heroMode ? 'opacity-90' : 'opacity-50 sm:opacity-65'}`}
    >
      <defs>
        <linearGradient id={washId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B85D3B" stopOpacity={heroMode ? '0.14' : '0.09'} />
          <stop offset="55%" stopColor="#D6A04B" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#D6A04B" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={span} height={STRIP_THICKNESS} fill={`url(#${washId})`} />

      <g stroke="#2C1D11" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.05">
        {Array.from({ length: count }, (_, idx) => {
          const x0 = idx * seg;
          const xMid = x0 + seg * 0.5;
          const xEnd = x0 + seg;
          const l1 = x0 + seg * 0.2;
          const l2 = x0 + seg * 0.5;
          const l3 = x0 + seg * 0.8;
          const starX = x0 + seg * 0.65;

          return (
            <g key={idx}>
              {/* Seamless wave segment starting & ending cleanly on y=14 */}
              <path
                d={`M ${x0} ${STEM_OFFSET} Q ${x0 + seg * 0.25} ${STEM_OFFSET + 4} ${xMid} ${STEM_OFFSET} T ${xEnd} ${STEM_OFFSET}`}
                fill="none"
                strokeOpacity="0.78"
              />
              {/* Whole unclipped alternating leaves */}
              <path
                d={`M ${l1 - 9} ${STEM_OFFSET + 1} C ${l1 - 3} ${STEM_OFFSET - 6}, ${l1 + 7} ${STEM_OFFSET - 5}, ${l1 + 10} ${STEM_OFFSET + 1} C ${l1 + 4} ${STEM_OFFSET + 5}, ${l1 - 3} ${STEM_OFFSET + 5}, ${l1 - 9} ${STEM_OFFSET + 1} Z`}
                fill="#6F8C60"
                fillOpacity="0.46"
              />
              <path
                d={`M ${l2 - 9} ${STEM_OFFSET} C ${l2 - 3} ${STEM_OFFSET + 7}, ${l2 + 7} ${STEM_OFFSET + 7}, ${l2 + 10} ${STEM_OFFSET} C ${l2 + 4} ${STEM_OFFSET - 4}, ${l2 - 3} ${STEM_OFFSET - 4}, ${l2 - 9} ${STEM_OFFSET} Z`}
                fill={idx % 2 === 0 ? '#D6A04B' : '#B85D3B'}
                fillOpacity={idx % 2 === 0 ? '0.44' : '0.34'}
              />
              <path
                d={`M ${l3 - 9} ${STEM_OFFSET - 1} C ${l3 - 3} ${STEM_OFFSET - 7}, ${l3 + 7} ${STEM_OFFSET - 6}, ${l3 + 10} ${STEM_OFFSET} C ${l3 + 4} ${STEM_OFFSET + 4}, ${l3 - 3} ${STEM_OFFSET + 4}, ${l3 - 9} ${STEM_OFFSET - 1} Z`}
                fill="#6F8C60"
                fillOpacity="0.46"
              />
              {/* 4-point celestial star & accent dots */}
              <path
                d={`M ${starX} 18 L ${starX + 1.6} 21 L ${starX + 4.8} 22.4 L ${starX + 1.6} 23.8 L ${starX} 26.8 L ${starX - 1.6} 23.8 L ${starX - 4.8} 22.4 L ${starX - 1.6} 21 Z`}
                fill="#D6A04B"
                fillOpacity="0.82"
                strokeWidth="0.72"
              />
              <circle cx={x0 + seg * 0.35} cy={23} r="1.15" fill="#9E4726" fillOpacity="0.7" />
              <circle cx={x0 + seg * 0.92} cy={22} r="1.1" fill="#2C1D11" fillOpacity="0.52" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function ContinuousVerticalVines({
  uid,
  side,
  span,
  heroMode,
}: {
  uid: string;
  side: 'left' | 'right';
  span: number;
  heroMode: boolean;
}) {
  if (span <= 8) return null;

  const washId = `${uid}-vwash-${side}`;
  const count = Math.max(1, Math.round(span / 128));
  const seg = span / count;

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${STRIP_THICKNESS} ${span}`}
      preserveAspectRatio="none"
      style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}
      className={`pointer-events-none absolute bottom-[108px] top-[108px] h-[calc(100%-216px)] w-[32px] ${
        side === 'left' ? 'left-0' : 'right-0'
      } ${heroMode ? 'opacity-90' : 'opacity-45 sm:opacity-65'}`}
    >
      <defs>
        <linearGradient id={washId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={side === 'left' ? '#9E4726' : '#1E2448'} stopOpacity={heroMode ? '0.16' : '0.1'} />
          <stop offset="55%" stopColor="#D6A04B" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#D6A04B" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={STRIP_THICKNESS} height={span} fill={`url(#${washId})`} />

      <g stroke="#2C1D11" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.05">
        {Array.from({ length: count }, (_, idx) => {
          const y0 = idx * seg;
          const yMid = y0 + seg * 0.5;
          const yEnd = y0 + seg;
          const l1 = y0 + seg * 0.2;
          const l2 = y0 + seg * 0.5;
          const l3 = y0 + seg * 0.8;
          const starY = y0 + seg * 0.65;

          return (
            <g key={idx}>
              {/* Seamless vertical wave segment starting & ending cleanly on x=14 */}
              <path
                d={`M ${STEM_OFFSET} ${y0} Q ${STEM_OFFSET + 4} ${y0 + seg * 0.25} ${STEM_OFFSET} ${yMid} T ${STEM_OFFSET} ${yEnd}`}
                fill="none"
                strokeOpacity="0.78"
              />
              {/* Whole unclipped alternating leaves */}
              <path
                d={`M ${STEM_OFFSET + 1} ${l1 - 9} C ${STEM_OFFSET - 6} ${l1 - 3}, ${STEM_OFFSET - 5} ${l1 + 7}, ${STEM_OFFSET + 1} ${l1 + 10} C ${STEM_OFFSET + 5} ${l1 + 4}, ${STEM_OFFSET + 5} ${l1 - 3}, ${STEM_OFFSET + 1} ${l1 - 9} Z`}
                fill="#6F8C60"
                fillOpacity="0.46"
              />
              <path
                d={`M ${STEM_OFFSET} ${l2 - 9} C ${STEM_OFFSET + 7} ${l2 - 3}, ${STEM_OFFSET + 7} ${l2 + 7}, ${STEM_OFFSET} ${l2 + 10} C ${STEM_OFFSET - 4} ${l2 + 4}, ${STEM_OFFSET - 4} ${l2 - 3}, ${STEM_OFFSET} ${l2 - 9} Z`}
                fill={idx % 2 === 0 ? '#B85D3B' : '#D6A04B'}
                fillOpacity={idx % 2 === 0 ? '0.36' : '0.44'}
              />
              <path
                d={`M ${STEM_OFFSET - 1} ${l3 - 9} C ${STEM_OFFSET - 7} ${l3 - 3}, ${STEM_OFFSET - 6} ${l3 + 7}, ${STEM_OFFSET} ${l3 + 10} C ${STEM_OFFSET + 4} ${l3 + 4}, ${STEM_OFFSET + 4} ${l3 - 3}, ${STEM_OFFSET - 1} ${l3 - 9} Z`}
                fill="#6F8C60"
                fillOpacity="0.46"
              />
              {/* 4-point celestial star & accent dots */}
              <path
                d={`M 22.4 ${starY - 4.8} L 23.8 ${starY - 1.6} L 26.8 ${starY} L 23.8 ${starY + 1.6} L 22.4 ${starY + 4.8} L 21 ${starY + 1.6} L 18 ${starY} L 21 ${starY - 1.6} Z`}
                fill="#D6A04B"
                fillOpacity="0.82"
                strokeWidth="0.72"
              />
              <circle cx={23} cy={y0 + seg * 0.35} r="1.15" fill="#2C1D11" fillOpacity="0.54" />
              <circle cx={22} cy={y0 + seg * 0.92} r="1.1" fill="#9E4726" fillOpacity="0.7" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/**
 * Full 4-sided hand-drawn botanical ink & watercolor stationery frame matching
 * the Model Vismayam poster border: seamless joined vine edges on all 4 sides,
 * floral & celestial corner clusters, watercolor washes, and double hairline rules.
 */
export function BotanicalBorder({ variant = 'hero' }: BotanicalBorderProps) {
  const uid = useId().replace(/:/g, '');
  const heroMode = variant === 'hero';
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 380, h: 720 });

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    const update = () => {
      const nextW = Math.round(el.clientWidth);
      const nextH = Math.round(el.clientHeight);
      if (nextW > 0 && nextH > 0) {
        setSize((prev) => (prev.w === nextW && prev.h === nextH ? prev : { w: nextW, h: nextH }));
      }
    };

    update();
    if (typeof ResizeObserver === 'undefined') return;

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const hSpan = Math.max(0, size.w - CORNER_SIZE * 2);
  const vSpan = Math.max(0, size.h - CORNER_SIZE * 2);

  return (
    <div
      ref={frameRef}
      data-hero-vines={heroMode ? '' : undefined}
      aria-hidden="true"
      className={
        heroMode
          ? 'pointer-events-none absolute inset-1 z-10 overflow-hidden sm:inset-2.5'
          : 'pointer-events-none fixed inset-2 top-[68px] z-[2] hidden overflow-hidden min-[1440px]:block'
      }
    >
      {/* Continuous Fine Double Stationery Perimeter Rules */}
      <div
        className={`absolute inset-1.5 rounded-xl border border-[#4A3219]/35 sm:inset-2 ${
          heroMode ? 'opacity-90' : 'opacity-50'
        }`}
      />
      <div
        className={`absolute inset-3 rounded-lg border border-[#8A5A1E]/25 sm:inset-3.5 ${
          heroMode ? 'opacity-80' : 'opacity-40'
        }`}
      />

      {/* Full Continuous 4-Edge Seamless Botanical Vine Strips */}
      <ContinuousHorizontalVines uid={uid} edge="top" span={hSpan} heroMode={heroMode} />
      <ContinuousHorizontalVines uid={uid} edge="bottom" span={hSpan} heroMode={heroMode} />
      <ContinuousVerticalVines uid={uid} side="left" span={vSpan} heroMode={heroMode} />
      <ContinuousVerticalVines uid={uid} side="right" span={vSpan} heroMode={heroMode} />

      {/* 4 Symmetrical Botanical & Celestial Watercolor Corners */}
      {CORNERS.map((corner) => (
        <CornerSprig key={corner.id} uid={uid} corner={corner} heroMode={heroMode} />
      ))}
    </div>
  );
}

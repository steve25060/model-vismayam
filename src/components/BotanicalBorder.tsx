import { useId } from 'react';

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
  const sizeClass = heroMode
    ? 'h-24 w-24 sm:h-36 sm:w-36 lg:h-44 lg:w-44'
    : 'h-20 w-20 sm:h-28 sm:w-28 lg:h-36 lg:w-36';

  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
      style={{ transform: corner.flipTransform }}
      className={`pointer-events-none absolute ${corner.posClass} ${sizeClass} overflow-visible`}
    >
      <defs>
        <radialGradient id={gradId} cx="18%" cy="18%" r="68%">
          <stop offset="0%" stopColor={corner.washA} stopOpacity={heroMode ? '0.32' : '0.22'} />
          <stop offset="55%" stopColor={corner.washB} stopOpacity={heroMode ? '0.16' : '0.1'} />
          <stop offset="100%" stopColor={corner.washB} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={gradBId} cx="42%" cy="12%" r="45%">
          <stop offset="0%" stopColor={corner.washB} stopOpacity={heroMode ? '0.22' : '0.14'} />
          <stop offset="100%" stopColor={corner.washB} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft Corner Watercolor Washes */}
      <circle cx="44" cy="44" r="110" fill={`url(#${gradId})`} />
      <ellipse cx="96" cy="30" rx="70" ry="34" fill={`url(#${gradBId})`} />

      <g stroke="#2C1D11" strokeLinecap="round" strokeLinejoin="round">
        {/* Corner Vine Stems seamlessly connecting into top/bottom & side repeating stems at x=220/y=220 */}
        <path
          d="M 16 74 C 28 38, 60 20, 114 18 C 158 16, 190 16, 220 14"
          strokeWidth="1.25"
          strokeOpacity="0.84"
        />
        <path
          d="M 74 16 C 38 28, 20 60, 18 114 C 16 158, 16 190, 14 220"
          strokeWidth="1.25"
          strokeOpacity="0.84"
        />
        <path d="M 24 56 C 42 54, 56 42, 58 24" strokeWidth="1" strokeOpacity="0.65" />

        {/* Horizontal Corner Leaves */}
        <path d="M 86 20 C 92 9, 106 9, 110 17 C 102 22, 92 22, 86 20 Z" fill="#6F8C60" fillOpacity="0.48" strokeWidth="1" />
        <path d="M 122 18 C 129 27, 142 26, 145 18 C 137 13, 127 14, 122 18 Z" fill="#6F8C60" fillOpacity="0.45" strokeWidth="1" />
        <path d="M 156 17 C 163 8, 176 9, 179 16 C 171 21, 161 21, 156 17 Z" fill="#D6A04B" fillOpacity="0.44" strokeWidth="1" />
        <path d="M 188 15 C 195 23, 206 22, 209 15 C 202 11, 194 11, 188 15 Z" fill="#6F8C60" fillOpacity="0.42" strokeWidth="1" />

        {/* Vertical Corner Leaves */}
        <path d="M 20 86 C 9 92, 9 106, 17 110 C 22 102, 22 92, 20 86 Z" fill="#6F8C60" fillOpacity="0.48" strokeWidth="1" />
        <path d="M 18 122 C 27 129, 26 142, 18 145 C 13 137, 14 127, 18 122 Z" fill="#B85D3B" fillOpacity="0.34" strokeWidth="1" />
        <path d="M 17 156 C 8 163, 9 176, 16 179 C 21 171, 21 161, 17 156 Z" fill="#6F8C60" fillOpacity="0.45" strokeWidth="1" />
        <path d="M 15 188 C 23 195, 22 206, 15 209 C 11 202, 11 194, 15 188 Z" fill="#D6A04B" fillOpacity="0.42" strokeWidth="1" />

        {/* Corner Wildflower Rosette */}
        <g transform="translate(34, 34)" strokeWidth="1">
          <path d="M 0 -12 C 4 -6, 4 -3, 0 0 C -4 -3, -4 -6, 0 -12 Z" fill="#E8B968" fillOpacity="0.58" />
          <path d="M 12 0 C 6 4, 3 4, 0 0 C 3 -4, 6 -4, 12 0 Z" fill="#E8B968" fillOpacity="0.58" />
          <path d="M 0 12 C -4 6, -4 3, 0 0 C 4 3, 4 6, 0 12 Z" fill="#E8B968" fillOpacity="0.58" />
          <path d="M -12 0 C -6 -4, -3 -4, 0 0 C -3 4, -6 4, -12 0 Z" fill="#E8B968" fillOpacity="0.58" />
          <circle cx="0" cy="0" r="2.8" fill="#9E4726" fillOpacity="0.72" />
        </g>

        {/* Celestial Crescent Moon & Sparkle Stars */}
        <path
          d="M 56 44 A 8.5 8.5 0 1 0 67 55 A 6.5 6.5 0 1 1 56 44 Z"
          fill="#D6A04B"
          fillOpacity="0.78"
          strokeWidth="0.9"
        />
        <path d="M 72 34 L 74 38.5 L 78.5 40.5 L 74 42.5 L 72 47 L 70 42.5 L 65.5 40.5 L 70 38.5 Z" fill="#D6A04B" fillOpacity="0.82" strokeWidth="0.75" />
        <path d="M 40 70 L 41.5 73.5 L 45 75 L 41.5 76.5 L 40 80 L 38.5 76.5 L 35 75 L 38.5 73.5 Z" fill="#D6A04B" fillOpacity="0.75" strokeWidth="0.75" />
        <circle cx="92" cy="34" r="1.4" fill="#2C1D11" fillOpacity="0.6" />
        <circle cx="34" cy="92" r="1.4" fill="#2C1D11" fillOpacity="0.6" />
        <circle cx="52" cy="59" r="1.2" fill="#9E4726" fillOpacity="0.7" />
      </g>
    </svg>
  );
}

function ContinuousHorizontalVines({
  uid,
  edge,
  heroMode,
}: {
  uid: string;
  edge: 'top' | 'bottom';
  heroMode: boolean;
}) {
  const patId = `${uid}-hvine-${edge}`;
  const washId = `${uid}-hwash-${edge}`;

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute left-[76px] right-[76px] sm:left-[126px] sm:right-[126px] lg:left-[156px] lg:right-[156px] ${
        edge === 'top' ? 'top-0' : 'bottom-0 rotate-180'
      } h-6 w-[calc(100%-152px)] sm:h-8 sm:w-[calc(100%-252px)] lg:h-9 lg:w-[calc(100%-312px)] ${
        heroMode ? 'opacity-90' : 'opacity-50 sm:opacity-65'
      }`}
    >
      <defs>
        <linearGradient id={washId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B85D3B" stopOpacity={heroMode ? '0.14' : '0.09'} />
          <stop offset="55%" stopColor="#D6A04B" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#D6A04B" stopOpacity="0" />
        </linearGradient>
        <pattern id={patId} width="150" height="32" patternUnits="userSpaceOnUse">
          <g stroke="#2C1D11" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.05">
            {/* Undulating continuous horizontal vine stem */}
            <path
              d="M 0 12 Q 37.5 18 75 12 T 150 12"
              fill="none"
              strokeOpacity="0.72"
            />
            {/* Alternating botanical leaves */}
            <path d="M 18 14 C 24 6, 36 7, 39 14 C 32 18, 24 18, 18 14 Z" fill="#6F8C60" fillOpacity="0.45" />
            <path d="M 52 13 C 58 21, 70 21, 73 13 C 66 9, 58 9, 52 13 Z" fill="#D6A04B" fillOpacity="0.42" />
            <path d="M 96 11 C 102 4, 114 5, 117 12 C 110 15, 102 15, 96 11 Z" fill="#6F8C60" fillOpacity="0.45" />
            <path d="M 124 14 C 130 22, 141 21, 144 14 C 137 10, 129 10, 124 14 Z" fill="#B85D3B" fillOpacity="0.32" />
            {/* Small celestial star & blossoms */}
            <path
              d="M 84 15 L 85.8 18.5 L 89.5 20 L 85.8 21.5 L 84 25 L 82.2 21.5 L 78.5 20 L 82.2 18.5 Z"
              fill="#D6A04B"
              fillOpacity="0.82"
              strokeWidth="0.75"
            />
            <circle cx="44" cy="22" r="1.2" fill="#9E4726" fillOpacity="0.7" />
            <circle cx="118" cy="21" r="1.2" fill="#2C1D11" fillOpacity="0.55" />
            <circle cx="6" cy="20" r="1" fill="#2C1D11" fillOpacity="0.45" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${washId})`} />
      <rect width="100%" height="100%" fill={`url(#${patId})`} />
    </svg>
  );
}

function ContinuousVerticalVines({
  uid,
  side,
  heroMode,
}: {
  uid: string;
  side: 'left' | 'right';
  heroMode: boolean;
}) {
  const patId = `${uid}-vvine-${side}`;
  const washId = `${uid}-vwash-${side}`;

  return (
    <svg
      aria-hidden="true"
      style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}
      className={`pointer-events-none absolute bottom-[76px] top-[76px] sm:bottom-[126px] sm:top-[126px] lg:bottom-[156px] lg:top-[156px] ${
        side === 'left' ? 'left-0' : 'right-0'
      } h-[calc(100%-152px)] w-6 sm:h-[calc(100%-252px)] sm:w-8 lg:h-[calc(100%-312px)] lg:w-9 ${
        heroMode ? 'opacity-90' : 'opacity-45 sm:opacity-65'
      }`}
    >
      <defs>
        <linearGradient id={washId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={side === 'left' ? '#9E4726' : '#1E2448'} stopOpacity={heroMode ? '0.16' : '0.1'} />
          <stop offset="55%" stopColor="#D6A04B" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#D6A04B" stopOpacity="0" />
        </linearGradient>
        <pattern id={patId} width="32" height="150" patternUnits="userSpaceOnUse">
          <g stroke="#2C1D11" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.05">
            {/* Continuous vertical meandering vine stem */}
            <path
              d="M 12 0 Q 18 37.5 12 75 T 12 150"
              fill="none"
              strokeOpacity="0.72"
            />
            {/* Alternating botanical leaves & wildflower bud */}
            <path d="M 14 18 C 6 24, 7 36, 14 39 C 18 32, 18 24, 14 18 Z" fill="#6F8C60" fillOpacity="0.46" />
            <path d="M 13 52 C 21 58, 21 70, 13 73 C 9 66, 9 58, 13 52 Z" fill="#B85D3B" fillOpacity="0.34" />
            <path d="M 11 96 C 4 102, 5 114, 12 117 C 15 110, 15 102, 11 96 Z" fill="#6F8C60" fillOpacity="0.46" />
            <path d="M 14 124 C 22 130, 21 141, 14 144 C 10 137, 10 129, 14 124 Z" fill="#D6A04B" fillOpacity="0.44" />
            {/* 4-point celestial star & crescent sparkle dots */}
            <path
              d="M 20 84 L 21.8 87.5 L 25.5 89 L 21.8 90.5 L 20 94 L 18.2 90.5 L 14.5 89 L 18.2 87.5 Z"
              fill="#D6A04B"
              fillOpacity="0.82"
              strokeWidth="0.75"
            />
            <circle cx="22" cy="44" r="1.2" fill="#2C1D11" fillOpacity="0.55" />
            <circle cx="21" cy="118" r="1.2" fill="#9E4726" fillOpacity="0.7" />
            <circle cx="20" cy="6" r="1" fill="#2C1D11" fillOpacity="0.45" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${washId})`} />
      <rect width="100%" height="100%" fill={`url(#${patId})`} />
    </svg>
  );
}

/**
 * Full 4-sided hand-drawn botanical ink & watercolor stationery frame matching
 * the Model Vismayam poster border: seamless tiling vine edges on all 4 sides,
 * floral & celestial corner clusters, watercolor washes, and double hairline rules.
 */
export function BotanicalBorder({ variant = 'hero' }: BotanicalBorderProps) {
  const uid = useId().replace(/:/g, '');
  const heroMode = variant === 'hero';

  return (
    <div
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

      {/* Full Continuous 4-Edge Repeating Botanical Vine Strips */}
      <ContinuousHorizontalVines uid={uid} edge="top" heroMode={heroMode} />
      <ContinuousHorizontalVines uid={uid} edge="bottom" heroMode={heroMode} />
      <ContinuousVerticalVines uid={uid} side="left" heroMode={heroMode} />
      <ContinuousVerticalVines uid={uid} side="right" heroMode={heroMode} />

      {/* 4 Symmetrical Botanical & Celestial Watercolor Corners */}
      {CORNERS.map((corner) => (
        <CornerSprig key={corner.id} uid={uid} corner={corner} heroMode={heroMode} />
      ))}
    </div>
  );
}

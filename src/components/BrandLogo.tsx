import { useId } from 'react';

interface BrandLogoProps {
  className?: string;
  decorative?: boolean;
}

/**
 * Bespoke Heraldic & Celestial Valay Crest Logo for Model Vismayam 2027.
 * Pure vector geometry uniting the Model (M) pillars, Vismayam (V) spear,
 * terracotta wonder star, and orbital Valay bezel.
 */
export function BrandLogo({ className = 'h-9 w-9', decorative = true }: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const ringGradId = `${uid}-valay-ring`;
  const sealGradId = `${uid}-seal-bg`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      aria-hidden={decorative || undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'Model Vismayam 2027 — Vismayam वलय emblem'}
      className={className}
    >
      <defs>
        <linearGradient id={ringGradId} x1="12%" y1="10%" x2="88%" y2="90%">
          <stop offset="0%" stopColor="#E6BA65" />
          <stop offset="50%" stopColor="#B68135" />
          <stop offset="100%" stopColor="#8A5A1E" />
        </linearGradient>
        <radialGradient id={sealGradId} cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#FFFDF8" />
          <stop offset="100%" stopColor="#F4E9D4" />
        </radialGradient>
      </defs>

      {/* Outer Valay Orbital Halo */}
      <circle cx="64" cy="64" r="56" fill="#FBF6EC" />
      <circle
        cx="64"
        cy="64"
        r="53"
        fill="none"
        stroke={`url(#${ringGradId})`}
        strokeWidth="4.4"
      />
      <circle
        cx="64"
        cy="64"
        r="45.5"
        fill="none"
        stroke="#8A5A1E"
        strokeWidth="1.6"
        strokeDasharray="2.5 5.5"
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* 4 Diagonal Gold Orbital Nodes */}
      <circle cx="26.5" cy="26.5" r="2.6" fill="#D6A04B" />
      <circle cx="101.5" cy="26.5" r="2.6" fill="#D6A04B" />
      <circle cx="26.5" cy="101.5" r="2.6" fill="#D6A04B" />
      <circle cx="101.5" cy="101.5" r="2.6" fill="#D6A04B" />

      {/* 4 Cardinal Heritage Diamonds (Terracotta N/S & Sage E/W) */}
      <path d="M64 6.5 L67.8 11 L64 15.5 L60.2 11 Z" fill="#9E4726" />
      <path d="M64 112.5 L67.8 117 L64 121.5 L60.2 117 Z" fill="#9E4726" />
      <path d="M6.5 64 L11 60.2 L15.5 64 L11 67.8 Z" fill="#4B6A44" />
      <path d="M112.5 64 L117 60.2 L121.5 64 L117 67.8 Z" fill="#4B6A44" />

      {/* Inner Imperial Navy Medallion Seal */}
      <circle
        cx="64"
        cy="64"
        r="39"
        fill={`url(#${sealGradId})`}
        stroke="#1E2448"
        strokeWidth="3"
      />
      <circle
        cx="64"
        cy="64"
        r="34.5"
        fill="none"
        stroke="#D6A04B"
        strokeWidth="1"
        opacity="0.55"
      />

      {/* Gold M-Pillar Brackets (Honoring Model College Heritage) */}
      <path
        d="M40 46 L40 77 M88 46 L88 77"
        stroke={`url(#${ringGradId})`}
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <circle cx="40" cy="82.5" r="2.1" fill="#8A5A1E" />
      <circle cx="88" cy="82.5" r="2.1" fill="#8A5A1E" />

      {/* Sculpted Imperial Navy V (Vismayam Core Monogram) */}
      <path
        d="M36.5 44 L50.5 44 L64 74.5 L77.5 44 L91.5 44 L89.5 47.5 L85.5 47.5 L66.6 87.6 C65.5 89.8 62.5 89.8 61.4 87.6 L42.5 47.5 L38.5 47.5 Z"
        fill="#1E2448"
      />

      {/* Terracotta 4-Point Vismayam Star Keystone */}
      <path
        d="M64 33 L66.6 39.2 L72.8 41.8 L66.6 44.4 L64 50.6 L61.4 44.4 L55.2 41.8 L61.4 39.2 Z"
        fill="#9E4726"
      />

      {/* Gold Crescent Cradle Accent at Base */}
      <path
        d="M48 89.5 Q64 96.5 80 89.5"
        fill="none"
        stroke={`url(#${ringGradId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface VismayamWordmarkProps {
  className?: string;
}

/**
 * Official two-tone poster lettering for "MODEL VISMAYAM 2027":
 * Antique gold-bronze for MODEL, the V crest initial, and 2027;
 * Imperial navy for ISMAYAM.
 */
export function VismayamWordmark({ className = '' }: VismayamWordmarkProps) {
  return (
    <span className={className} aria-label="MODEL VISMAYAM 2027">
      <span className="text-gold-text">MODEL</span>{' '}
      <span className="text-navy">
        <span className="text-gold-text">V</span>ISMAYAM
      </span>{' '}
      <span className="text-gold-text">2027</span>
    </span>
  );
}

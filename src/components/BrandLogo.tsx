interface BrandLogoProps {
  className?: string;
  decorative?: boolean;
}

/**
 * Official Model Vismayam 2027 circular MV emblem.
 * Uses a clean transparent cutout with a subtle antique-gold ring so the
 * cyan & magenta crest harmonizes on warm parchment navbar & footer surfaces.
 */
export function BrandLogo({ className = 'h-9 w-9', decorative = true }: BrandLogoProps) {
  const baseUrl = import.meta.env.BASE_URL || '/';

  return (
    <img
      src={`${baseUrl}vismayam-logo.png`}
      alt={decorative ? '' : 'Model Vismayam 2027 Official Logo'}
      aria-hidden={decorative || undefined}
      width={192}
      height={192}
      decoding="async"
      className={`rounded-full object-cover ring-[1.5px] ring-gold/75 shadow-sm ${className}`}
    />
  );
}

interface VismayamWordmarkProps {
  className?: string;
}

/**
 * Official two-tone poster lettering for "MODEL VISMAYAM 2027":
 * Antique gold-bronze for MODEL and 2027; Imperial navy for VISMAYAM.
 */
export function VismayamWordmark({ className = '' }: VismayamWordmarkProps) {
  return (
    <span className={className} aria-label="MODEL VISMAYAM 2027">
      <span className="text-gold-text">MODEL</span>{' '}
      <span className="text-navy">VISMAYAM</span>{' '}
      <span className="text-gold-text">2027</span>
    </span>
  );
}

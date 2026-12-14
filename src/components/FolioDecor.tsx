export const IMPERIAL_FOLIO_BACKGROUND =
  'radial-gradient(ellipse 80% 60% at 15% 15%, rgba(242, 201, 107, 0.34), transparent 62%), radial-gradient(ellipse 75% 65% at 88% 85%, rgba(158, 71, 38, 0.16), transparent 65%), linear-gradient(145deg, #ECCF95 0%, #E2BE7E 55%, #D9B16E 100%)';

const STAR_CORNERS = ['left-3.5 top-3.5', 'right-3.5 top-3.5'] as const;

export function FolioCornerSparks() {
  return (
    <>
      {STAR_CORNERS.map((pos) => (
        <svg
          key={pos}
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className={`pointer-events-none absolute ${pos} h-4 w-4 text-gold-text/55`}
        >
          <path d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10Z" fill="currentColor" />
        </svg>
      ))}
    </>
  );
}

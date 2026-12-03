import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Users } from 'lucide-react';
import { getEventsByCommittee } from '../data/festData';
import type { Committee } from '../types/fest';

interface Committees3DShowcaseProps {
  committees: Committee[];
  eyebrow: string;
  heading: string;
  description: string;
  ctaLabel?: string;
  ctaTo?: string;
  headingLevel?: 'h1' | 'h2';
}

interface MarbledTexture {
  backdrop: string;
  glow: string;
  veinA: string;
  veinB: string;
}

// Cohesive Vismayam वलय watercolor/ebru palettes harmonizing Parchment, Gold, Navy, Terracotta & Sage
const PARCHMENT_PIGMENT_PALETTES: [string, string, string][] = [
  ['#2B3875', '#C88D32', '#2E6F73'], // Imperial Sapphire, Burnished Gold & Peacock Teal
  ['#A64B2A', '#D99B38', '#6B3458'], // Terracotta Vermilion, Marigold & Royal Plum
  ['#4B6A44', '#C68D36', '#2D5F70'], // Botanical Sage, Antique Brass & River Indigo
  ['#C88D32', '#9E4726', '#233063'], // Temple Gold, Terracotta & Midnight Ink
  ['#3B4F8C', '#D18238', '#4B6A44'], // Ultramarine, Amber Ochre & Moss Green
  ['#8F363B', '#C9953B', '#2E6570'], // Crimson Kumkum, Gold Leaf & Slate Teal
];

function getCommitteeArtworkStyle(committee: Committee, idx: number): MarbledTexture {
  const accent = committee.accentHex || '#B68135';
  const [pA, pB, pC] = PARCHMENT_PIGMENT_PALETTES[idx % PARCHMENT_PIGMENT_PALETTES.length];
  const angle = 24 + ((idx * 43) % 140);
  const pos1 = `${12 + ((idx * 29) % 24)}% ${14 + ((idx * 17) % 26)}%`;
  const pos2 = `${88 - ((idx * 23) % 26)}% ${22 + ((idx * 19) % 44)}%`;
  const pos3 = `${46 + ((idx * 13) % 36)}% ${86 - ((idx * 17) % 22)}%`;
  const pos4 = `${18 + ((idx * 11) % 30)}% ${84 - ((idx * 21) % 28)}%`;

  return {
    backdrop: [
      `radial-gradient(ellipse 68% 58% at ${pos1}, ${pA}88 0%, transparent 64%)`,
      `radial-gradient(ellipse 64% 56% at ${pos2}, ${pB}96 0%, transparent 66%)`,
      `radial-gradient(circle at ${pos3}, ${accent}82 0%, ${pC}66 44%, transparent 74%)`,
      `radial-gradient(ellipse 56% 48% at ${pos4}, ${pC}72 0%, transparent 66%)`,
      `conic-gradient(from ${angle}deg at 50% 48%, #F6EAD2 0deg, ${pB}58 68deg, #EFE0C1 148deg, ${pA}54 228deg, ${pC}48 302deg, #F6EAD2 360deg)`,
      '#FBF5E8',
    ].join(', '),
    glow: `${pB}58`,
    veinA: pA,
    veinB: pB,
  };
}

function CommitteeMarbledLayers({ art, index }: { art: MarbledTexture; index: number }) {
  const shift = (index % 4) * 18;
  return (
    <>
      {/* Rich Ebru / watercolor marbled ribbons & mineral veins matching Vismayam वलय craft */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 380"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
      >
        <defs>
          <linearGradient id={`mv-ink-${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={art.veinA} stopOpacity="0.62" />
            <stop offset="50%" stopColor={art.veinB} stopOpacity="0.72" />
            <stop offset="100%" stopColor={art.veinA} stopOpacity="0.58" />
          </linearGradient>
          <linearGradient id={`mv-wash-${index}`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={art.veinB} stopOpacity="0.22" />
            <stop offset="100%" stopColor={art.veinA} stopOpacity="0.16" />
          </linearGradient>
        </defs>
        <path
          d={`M-40 ${64 + shift} C 110 ${10 + shift}, 235 ${215 - shift}, 360 ${102 + shift} S 530 ${26 + shift}, 640 ${136 - shift} L 640 0 L -40 0 Z`}
          fill={`url(#mv-wash-${index})`}
        />
        <path
          d={`M-40 ${88 + shift} C 110 ${22 + shift}, 215 ${198 - shift}, 345 ${112 + shift} S 520 ${34 + shift}, 640 ${146 - shift}`}
          fill="none"
          stroke={`url(#mv-ink-${index})`}
          strokeWidth="2.8"
        />
        <path
          d={`M-20 ${264 - shift} C 132 ${182 + shift}, 260 ${324 - shift}, 402 ${212 + shift} S 544 ${280 - shift}, 640 ${192 + shift}`}
          fill="none"
          stroke={art.veinB}
          strokeWidth="2"
          strokeOpacity="0.52"
        />
        <path
          d={`M42 ${340 - shift} Q ${214 + shift} ${92 + shift}, 580 ${46 + shift}`}
          fill="none"
          stroke={art.veinA}
          strokeWidth="1.4"
          strokeDasharray="4 6"
          strokeOpacity="0.42"
        />
        <circle cx={88 + shift * 2} cy={76 + shift} r="3" fill="#B68135" fillOpacity="0.75" />
        <circle cx={492 - shift * 2} cy={92 + shift} r="3.4" fill={art.veinA} fillOpacity="0.62" />
        <circle cx={382 + shift} cy={296 - shift} r="2.6" fill="#9E4726" fillOpacity="0.62" />
      </svg>

      {/* Luminous Ivory Parchment center wash keeping >=10:1 navy ink readability while rims radiate marbled watercolor */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 76% 62% at 50% 48%, rgba(255, 253, 248, 0.90) 0%, rgba(251, 246, 236, 0.62) 58%, rgba(244, 233, 212, 0.08) 100%)',
        }}
        className="pointer-events-none absolute inset-0"
      />
    </>
  );
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function Committees3DShowcase({
  committees,
  eyebrow,
  heading,
  description,
  ctaLabel,
  ctaTo,
  headingLevel = 'h2',
}: Committees3DShowcaseProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const smoothVirtRef = useRef<number | null>(null);
  const committeesRef = useRef(committees);
  const committeesKey = useMemo(() => committees.map((c) => c.id).join('|'), [committees]);

  useEffect(() => {
    committeesRef.current = committees;
  }, [committees]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const eventCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of committees) {
      counts[c.id] = getEventsByCommittee(c.id).length;
    }
    return counts;
  }, [committees]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const scrollToCard = useCallback(
    (idx: number) => {
      const clampedIdx = clamp(idx, 0, Math.max(0, committees.length - 1));
      if (!trackRef.current || !stageRef.current) return;

      const trackRect = trackRef.current.getBoundingClientRect();
      const trackTopPage = trackRect.top + window.scrollY;
      const stageH = stageRef.current.offsetHeight;
      const maxScrollDist = Math.max(1, trackRef.current.offsetHeight - stageH);
      const navOffset = window.innerWidth >= 768 ? 64 : 60;
      const ratio = committees.length > 1 ? clampedIdx / (committees.length - 1) : 0;

      window.scrollTo({
        top: trackTopPage - navOffset + ratio * maxScrollDist,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [committees.length, reducedMotion],
  );

  // Unified Sticky Scroll-Driven 3D Spatial Gallery across Mobile Touch & Desktop Pointer
  useEffect(() => {
    const list = committeesRef.current;
    if (reducedMotion || list.length === 0) return;

    let rafId = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPx = 0;
    let smoothPy = 0;
    let lastReportedIdx = -1;

    const isFine = window.matchMedia('(pointer: fine)').matches;
    const onPointerMove = (e: PointerEvent) => {
      if (!isFine) return;
      pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const tick = () => {
      const items = committeesRef.current;
      const trackEl = trackRef.current;
      const stageEl = stageRef.current;
      if (!trackEl || !stageEl || items.length === 0) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isCompactLandscape = vh <= 500 && vw < 1024;
      const navOffset = vw >= 768 ? 64 : 60;

      // Measure scroll progress along track container
      const trackRect = trackEl.getBoundingClientRect();
      const scrollable = Math.max(1, trackEl.offsetHeight - stageEl.offsetHeight);
      const progress = isCompactLandscape
        ? 0
        : clamp((navOffset - trackRect.top) / scrollable, 0, 1);

      const rawVirt = progress * Math.max(0, items.length - 1);
      // Gentle monotonic dwell bias so each card lingers cleanly centered without sticky auto-scroll
      const targetVirt = rawVirt - (0.24 / (2 * Math.PI)) * Math.sin(rawVirt * 2 * Math.PI);
      const prevVirt = smoothVirtRef.current === null ? targetVirt : smoothVirtRef.current;
      // Responsive crisp follow factor so thumb momentum stops cleanly with zero drift
      const lerpFactor = vw < 1024 ? 0.36 : 0.22;
      const nextVirt =
        Math.abs(targetVirt - prevVirt) < 0.002
          ? targetVirt
          : prevVirt + (targetVirt - prevVirt) * lerpFactor;
      smoothVirtRef.current = nextVirt;

      smoothPx += (pointerX - smoothPx) * 0.1;
      smoothPy += (pointerY - smoothPy) * 0.1;

      const rounded = Math.round(nextVirt);
      if (rounded !== lastReportedIdx) {
        lastReportedIdx = rounded;
        setActiveIndex(rounded);
      }

      const stageW = stageEl.clientWidth || vw;
      const isMobile = vw < 640;
      const isTablet = vw >= 640 && vw < 1024;

      // Spread balances clear center focus with peeking angled sibling cards on both mobile and desktop
      const spreadX = isMobile
        ? Math.max(222, stageW * 0.65)
        : isTablet
          ? Math.min(410, stageW * 0.48)
          : Math.min(520, stageW * 0.38);

      const maxTy = isMobile ? 16 : 36;
      const ptrX = isFine ? smoothPx : 0;
      const ptrY = isFine ? smoothPy : 0;

      for (let i = 0; i < items.length; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const d = i - nextVirt;
        const absD = Math.abs(d);

        if (absD > 2.45) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          el.style.transform = 'translate3d(-50%, -50%, 0) scale(0.6)';
          continue;
        }

        const dir = i % 2 === 0 ? 1 : -1;
        const staggerFade = Math.min(1, absD * 1.15);
        const tx = d * spreadX + ptrX * (12 - absD * 4);
        const ty =
          (dir * Math.min(maxTy, Math.pow(absD, 0.9) * maxTy) - d * (isMobile ? 4 : 9)) *
            staggerFade +
          ptrY * (9 - absD * 3);

        let scale = 1.0;
        let opacity = 1;
        let brightness = 1;
        let rotY = -d * (isMobile ? 23 : 22) + ptrX * 4.5;
        const rotX = clamp(-ptrY * 3.5, -9, 9);
        const rotZ = d * (isMobile ? 1.8 : 2.1);

        if (d < 0) {
          scale = (isMobile ? 1.0 : 1.02) + Math.abs(d) * (isMobile ? 0.04 : 0.08);
          brightness = clamp(1 - Math.abs(d) * 0.16, 0.72, 1);
          opacity = absD <= 1.15 ? 1 : clamp(1 - (absD - 1.15) * 1.15, 0, 1);
          rotY = clamp((isMobile ? 25 : 24) * Math.abs(d), -32, 32) + ptrX * 4;
        } else {
          scale = clamp((isMobile ? 1.0 : 1.02) - d * (isMobile ? 0.14 : 0.16), 0.66, 1.03);
          brightness = clamp(1 - d * 0.11, 0.74, 1);
          opacity = absD <= 1.75 ? 1 : clamp(1 - (absD - 1.75) * 1.25, 0, 1);
        }

        rotY = clamp(rotY, -34, 34);

        el.style.zIndex = String(Math.round(100 - absD * 22));
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = `brightness(${brightness.toFixed(2)})`;
        el.style.pointerEvents = absD < 1.8 ? 'auto' : 'none';
        el.style.transform = `translate3d(calc(-50% + ${tx.toFixed(1)}px), calc(-50% + ${ty.toFixed(1)}px), 0) perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [committeesKey, reducedMotion]);

  const HeadingTag = headingLevel;
  const CardHeadingTag = headingLevel === 'h1' ? 'h2' : 'h3';
  const currentCommittee = committees[activeIndex] ?? committees[0];

  if (reducedMotion) {
    return (
      <section
        data-chapter="six-realms"
        className="relative overflow-x-clip border-t border-parchment-hairline bg-parchment py-14 text-navy lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-parchment-elevated px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {eyebrow}
              </span>
              <HeadingTag className="mt-3 font-display text-2xl font-bold text-navy sm:text-4xl">
                {heading}
              </HeadingTag>
              <p className="mt-1.5 max-w-prose text-sm text-navy/80">{description}</p>
            </div>
            {ctaLabel && ctaTo && (
              <Link
                to={ctaTo}
                className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-xl border border-gold/50 bg-parchment-elevated px-4 py-2 text-sm font-semibold text-navy hover:border-gold"
              >
                {ctaLabel}
                <ArrowRight className="h-4 w-4 text-gold-text" aria-hidden="true" />
              </Link>
            )}
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {committees.map((c, idx) => {
              const art = getCommitteeArtworkStyle(c, idx);
              const count = eventCounts[c.id] ?? 0;
              return (
                <Link
                  key={c.id}
                  to={`/committees/${c.slug}`}
                  style={{ background: art.backdrop }}
                  className="group relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-3xl border border-gold/45 p-6 shadow-parchment hover:border-gold"
                >
                  <CommitteeMarbledLayers art={art} index={idx} />
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase tracking-widest text-gold-text">
                      Realm {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                        c.status === 'live'
                          ? 'bg-sage-soft text-sage'
                          : 'bg-terracotta-soft text-terracotta'
                      }`}
                    >
                      {c.status === 'live' ? 'Live' : 'Coming Soon'}
                    </span>
                  </div>
                  <div className="relative z-10 my-4">
                    <CardHeadingTag className="font-display text-2xl font-extrabold text-navy">
                      {c.name}
                    </CardHeadingTag>
                    <p className="mt-1 text-xs font-semibold text-terracotta">{c.department}</p>
                  </div>
                  <div className="relative z-10 flex items-center justify-between border-t border-gold/25 pt-3 text-xs font-semibold text-navy">
                    <span>{count > 0 ? `${count} Competitions` : 'Lineup Updating'}</span>
                    <ArrowRight className="h-4 w-4 text-gold-text" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // Balanced vertical scroll travel across both Mobile & Laptop so scrubbing feels responsive without marathon scroll
  const trackHeight = `${Math.min(340, Math.max(195, committees.length * (committees.length > 8 ? 23 : 32)))}svh`;

  return (
    <section
      data-chapter="six-realms"
      className="relative overflow-x-clip border-t border-parchment-hairline bg-parchment text-navy"
    >
      {/* Unified Sticky Scroll-Driven 3D Gallery Track (active across BOTH Mobile & Desktop) */}
      <div
        ref={trackRef}
        style={{ '--track-h': trackHeight } as CSSProperties}
        className="[@media(min-height:501px)]:h-[var(--track-h)]"
      >
        <div
          ref={stageRef}
          className="relative flex min-h-[430px] flex-col justify-between overflow-hidden px-3 py-4 sm:px-6 sm:py-6 [@media(min-height:501px)]:sticky [@media(min-height:501px)]:top-[60px] md:[@media(min-height:501px)]:top-[64px] [@media(min-height:501px)]:h-[calc(100svh-60px)] md:[@media(min-height:501px)]:h-[calc(100svh-64px)]"
        >
          {/* Ambient Parchment Gold Mandala Halo & Watercolor Aura behind centered card */}
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(600px circle at 50% 54%, ${currentCommittee?.accentHex ?? '#B68135'}22, rgba(223, 207, 175, 0.22) 45%, transparent 72%)`,
            }}
            className="pointer-events-none absolute inset-0 transition-colors duration-500"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[53%] h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/20 sm:h-[420px] sm:w-[420px] lg:h-[520px] lg:w-[520px]"
          />

          {/* Top Bar */}
          <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-col justify-between gap-2.5 sm:flex-row sm:items-end sm:gap-4">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-parchment-elevated px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-text sm:text-xs">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {eyebrow}
              </span>
              <HeadingTag className="mt-2 font-display text-2xl font-bold leading-tight text-navy sm:text-3xl xl:text-4xl">
                {heading}
              </HeadingTag>
              <p className="mt-1 hidden max-w-prose text-sm text-navy/80 min-[360px]:line-clamp-2 sm:block">
                {description}
              </p>
            </div>

            {ctaLabel && ctaTo && (
              <Link
                to={ctaTo}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start rounded-xl border border-gold/55 bg-parchment-elevated px-3.5 py-2 text-xs font-semibold text-navy shadow-sm transition-all hover:-translate-y-0.5 hover:border-gold sm:self-auto sm:px-4 sm:text-sm"
              >
                {ctaLabel}
                <ArrowRight className="h-4 w-4 text-gold-text" aria-hidden="true" />
              </Link>
            )}
          </div>

          {/* Unified Floating 3D Perspective Watercolor Marbled Cards Arena (Mobile + Laptop) */}
          <div className="relative z-10 min-h-[275px] w-full flex-1 sm:min-h-[320px]">
            {committees.map((c, idx) => {
              const art = getCommitteeArtworkStyle(c, idx);
              const count = eventCounts[c.id] ?? 0;
              const isFront = idx === activeIndex;
              return (
                <Link
                  key={c.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  to={`/committees/${c.slug}`}
                  onClick={(e) => {
                    if (Math.abs(idx - activeIndex) >= 1) {
                      e.preventDefault();
                      scrollToCard(idx);
                    }
                  }}
                  style={{
                    background: art.backdrop,
                    boxShadow: isFront
                      ? `0 24px 58px -14px rgba(27, 33, 69, 0.24), 0 0 36px -8px ${art.glow}`
                      : '0 14px 36px -14px rgba(27, 33, 69, 0.18)',
                  }}
                  className={`group absolute left-1/2 top-1/2 flex h-[270px] w-[82vw] max-w-[308px] flex-col justify-between overflow-hidden rounded-3xl border p-5 transition-[border-color,box-shadow] duration-300 will-change-transform min-[375px]:h-[285px] sm:h-[310px] sm:w-[415px] sm:max-w-none sm:p-6 lg:h-[330px] lg:w-[505px] lg:p-7 xl:h-[342px] xl:w-[530px] ${
                    isFront
                      ? 'border-gold/75 ring-1 ring-gold/25'
                      : 'border-gold/35 hover:border-gold/70'
                  }`}
                >
                  <CommitteeMarbledLayers art={art} index={idx} />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-gold-text tabular-nums sm:text-xs">
                      Realm {String(idx + 1).padStart(2, '0')} / {String(committees.length).padStart(2, '0')}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                        c.status === 'live'
                          ? 'bg-sage-soft text-sage'
                          : 'bg-terracotta-soft text-terracotta'
                      }`}
                    >
                      {c.status === 'live' && (
                        <span className="h-1.5 w-1.5 rounded-full bg-sage motion-safe:animate-pulse" />
                      )}
                      {c.status === 'live' ? 'Live' : 'Coming Soon'}
                    </span>
                  </div>

                  <div className="relative z-10 my-auto py-2 text-center sm:py-3">
                    <CardHeadingTag className="font-display text-2xl font-extrabold tracking-wide text-navy transition-transform duration-300 group-hover:scale-[1.03] sm:text-3xl xl:text-4xl">
                      {c.name}
                    </CardHeadingTag>
                    <p className="mt-1 font-script text-base italic font-semibold text-terracotta sm:mt-1.5 sm:text-xl">
                      {c.tagline}
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-2 border-t border-gold/25 pt-3 text-xs sm:gap-3 sm:pt-4">
                    <div className="min-w-0">
                      <span className="block truncate font-semibold text-navy/85">
                        {c.department}
                      </span>
                      <span className="mt-0.5 inline-flex items-center gap-1 font-medium text-gold-text tabular-nums">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        {count > 0 ? `${count} Competitions` : 'Lineup Updating'}
                      </span>
                    </div>
                    <span className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full bg-navy px-3.5 py-1.5 font-semibold text-parchment-elevated shadow-sm transition-transform group-hover:translate-x-0.5 sm:px-4">
                      Explore
                      <ArrowRight className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Bottom Spatial Stepper & Controls (Responsive for Mobile & Desktop) */}
          <div className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between gap-2 sm:gap-4">
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => scrollToCard(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Previous committee"
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-gold/45 bg-parchment-elevated text-navy shadow-sm transition-colors hover:border-gold disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToCard(activeIndex + 1)}
                disabled={activeIndex >= committees.length - 1}
                aria-label="Next committee"
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-gold/45 bg-parchment-elevated text-navy shadow-sm transition-colors hover:border-gold disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="ml-1 truncate font-mono text-xs font-semibold text-gold-text tabular-nums sm:ml-2">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(committees.length).padStart(2, '0')} · {currentCommittee?.shortName}
              </span>
            </div>

            <div
              className="hidden flex-wrap items-center gap-1 sm:flex"
              role="group"
              aria-label="Jump to committee"
            >
              {committees.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => scrollToCard(idx)}
                  aria-label={`Focus ${c.name}`}
                  aria-pressed={activeIndex === idx}
                  className="inline-flex min-h-[44px] min-w-[26px] items-center justify-center px-0.5"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      activeIndex === idx ? 'w-7 bg-navy' : 'w-2 bg-gold/40 hover:bg-gold'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

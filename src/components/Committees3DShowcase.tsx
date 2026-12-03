import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Sparkles, Users } from 'lucide-react';
import { getEventsByCommittee } from '../data/festData';
import { renderMultilingualText } from '../lib/textFormat';
import type { Committee, FestEvent } from '../types/fest';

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

interface SnakeMilestone {
  y: number;
  len: number;
}

interface SnakeGeometry {
  d: string;
  totalLen: number;
  milestones: SnakeMilestone[];
  nodeLens: number[];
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
      `radial-gradient(ellipse 68% 58% at ${pos1}, ${pA}70 0%, transparent 64%)`,
      `radial-gradient(ellipse 64% 56% at ${pos2}, ${pB}7a 0%, transparent 66%)`,
      `radial-gradient(circle at ${pos3}, ${accent}68 0%, ${pC}52 44%, transparent 74%)`,
      `radial-gradient(ellipse 56% 48% at ${pos4}, ${pC}5c 0%, transparent 66%)`,
      `conic-gradient(from ${angle}deg at 50% 48%, #FBF5E8 0deg, ${pB}3f 68deg, #F4E8CF 148deg, ${pA}3f 228deg, ${pC}3a 302deg, #FBF5E8 360deg)`,
      '#FBF6EC',
    ].join(', '),
    glow: `${pB}52`,
    veinA: pA,
    veinB: pB,
  };
}

function CommitteeMarbledLayers({
  art,
  index,
  uid,
}: {
  art: MarbledTexture;
  index: number;
  uid: string;
}) {
  const shift = (index % 4) * 18;
  const inkId = `${uid}-ink-${index}`;
  const washId = `${uid}-wash-${index}`;

  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 600 380"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-85"
      >
        <defs>
          <linearGradient id={inkId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={art.veinA} stopOpacity="0.48" />
            <stop offset="50%" stopColor={art.veinB} stopOpacity="0.56" />
            <stop offset="100%" stopColor={art.veinA} stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id={washId} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={art.veinB} stopOpacity="0.18" />
            <stop offset="100%" stopColor={art.veinA} stopOpacity="0.12" />
          </linearGradient>
        </defs>
        <path
          d={`M-40 ${64 + shift} C 110 ${10 + shift}, 235 ${215 - shift}, 360 ${102 + shift} S 530 ${26 + shift}, 640 ${136 - shift} L 640 0 L -40 0 Z`}
          fill={`url(#${washId})`}
        />
        <path
          d={`M-40 ${88 + shift} C 110 ${22 + shift}, 215 ${198 - shift}, 345 ${112 + shift} S 520 ${34 + shift}, 640 ${146 - shift}`}
          fill="none"
          stroke={`url(#${inkId})`}
          strokeWidth="2.4"
        />
        <path
          d={`M-20 ${264 - shift} C 132 ${182 + shift}, 260 ${324 - shift}, 402 ${212 + shift} S 544 ${280 - shift}, 640 ${192 + shift}`}
          fill="none"
          stroke={art.veinB}
          strokeWidth="1.8"
          strokeOpacity="0.42"
        />
      </svg>

      {/* Luminous Ivory Parchment wash preserving >= 10:1 navy ink readability */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 84% 72% at 50% 48%, rgba(255, 253, 248, 0.94) 0%, rgba(251, 246, 236, 0.78) 62%, rgba(244, 233, 212, 0.18) 100%)',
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
  const uid = useId().replace(/:/g, '');
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const guidePathRef = useRef<SVGPathElement | null>(null);
  const glowPathRef = useRef<SVGPathElement | null>(null);
  const activePathRef = useRef<SVGPathElement | null>(null);
  const headRef = useRef<SVGGElement | null>(null);
  const geometryRef = useRef<SnakeGeometry | null>(null);

  const [reachedIdx, setReachedIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const eventsByCommittee = useMemo(() => {
    const map: Record<string, FestEvent[]> = {};
    for (const c of committees) {
      map[c.id] = getEventsByCommittee(c.id);
    }
    return map;
  }, [committees]);

  const committeesKey = useMemo(() => committees.map((c) => c.id).join('|'), [committees]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Measure live serpentine anchor coordinates & drive scroll-drawn SVG snake path + glowing orb
  useEffect(() => {
    const canvasEl = canvasRef.current;
    const guideEl = guidePathRef.current;
    const glowEl = glowPathRef.current;
    const activeEl = activePathRef.current;
    const headEl = headRef.current;
    if (!canvasEl || !guideEl || !glowEl || !activeEl || committees.length === 0) return;

    const svgNS = 'http://www.w3.org/2000/svg';
    const probePath = document.createElementNS(svgNS, 'path');

    const measureLength = (d: string): number => {
      probePath.setAttribute('d', d);
      try {
        return probePath.getTotalLength();
      } catch {
        return 0;
      }
    };

    const updateStrokeAtScroll = () => {
      const geo = geometryRef.current;
      if (!geo || geo.totalLen <= 0) return;

      if (reducedMotion) {
        activeEl.style.strokeDasharray = `${geo.totalLen}`;
        activeEl.style.strokeDashoffset = '0';
        glowEl.style.strokeDasharray = `${geo.totalLen}`;
        glowEl.style.strokeDashoffset = '0';
        if (headEl) headEl.style.opacity = '0';
        setReachedIdx(committees.length - 1);
        return;
      }

      const trackRect = canvasEl.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const focusY = vh * 0.62 - trackRect.top;
      const { milestones, totalLen, nodeLens } = geo;

      let drawLen = 0;
      if (milestones.length >= 2) {
        if (focusY <= milestones[0].y) {
          drawLen = 0;
        } else if (focusY >= milestones[milestones.length - 1].y) {
          drawLen = totalLen;
        } else {
          for (let i = 0; i < milestones.length - 1; i += 1) {
            const a = milestones[i];
            const b = milestones[i + 1];
            if (focusY >= a.y && focusY <= b.y) {
              const span = Math.max(1, b.y - a.y);
              const t = clamp((focusY - a.y) / span, 0, 1);
              drawLen = a.len + (b.len - a.len) * t;
              break;
            }
          }
        }
      }

      const dashOffset = Math.max(0, totalLen - drawLen);
      activeEl.style.strokeDasharray = `${totalLen}`;
      activeEl.style.strokeDashoffset = `${dashOffset}`;
      glowEl.style.strokeDasharray = `${totalLen}`;
      glowEl.style.strokeDashoffset = `${dashOffset}`;

      if (headEl) {
        try {
          const pt = activeEl.getPointAtLength(clamp(drawLen, 0, totalLen));
          headEl.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
          headEl.style.opacity = drawLen > 4 && drawLen < totalLen - 2 ? '1' : '0';
        } catch {
          headEl.style.opacity = '0';
        }
      }

      let highest = 0;
      for (let i = 0; i < nodeLens.length; i += 1) {
        if (drawLen >= nodeLens[i] - 32) {
          highest = i;
        }
      }
      setReachedIdx((prev) => (prev === highest ? prev : highest));
    };

    const buildGeometry = () => {
      const trackRect = canvasEl.getBoundingClientRect();
      if (trackRect.width <= 0 || trackRect.height <= 0) return;

      const pts: { cx: number; cy: number; top: number; bottom: number }[] = [];
      for (let i = 0; i < committees.length; i += 1) {
        const dotEl = dotRefs.current[i];
        const cardEl = cardRefs.current[i];
        if (!dotEl || !cardEl) continue;
        const dRect = dotEl.getBoundingClientRect();
        const cRect = cardEl.getBoundingClientRect();
        pts.push({
          cx: dRect.left + dRect.width / 2 - trackRect.left,
          cy: dRect.top + dRect.height / 2 - trackRect.top,
          top: cRect.top - trackRect.top,
          bottom: cRect.bottom - trackRect.top,
        });
      }

      if (pts.length === 0) return;

      const leadInY = Math.max(4, pts[0].top - 22);
      const leadOutY = Math.min(trackRect.height - 4, pts[pts.length - 1].bottom + 24);

      let prefixD = `M ${pts[0].cx.toFixed(1)} ${leadInY.toFixed(1)} L ${pts[0].cx.toFixed(1)} ${pts[0].cy.toFixed(1)}`;
      const nodeLens: number[] = [measureLength(prefixD)];
      const milestones: SnakeMilestone[] = [
        { y: leadInY, len: 0 },
        { y: pts[0].cy, len: nodeLens[0] },
      ];

      for (let i = 0; i < pts.length - 1; i += 1) {
        const cur = pts[i];
        const next = pts[i + 1];
        const gapY = (cur.bottom + next.top) / 2;
        const dx = next.cx - cur.cx;
        const sign = dx >= 0 ? 1 : -1;
        const dy1 = Math.max(2, gapY - cur.cy);
        const dy2 = Math.max(2, next.cy - gapY);
        const r = Math.min(28, Math.abs(dx) * 0.25, dy1 * 0.45, dy2 * 0.45);

        const seg1End = gapY - r;
        const seg2X = cur.cx + sign * r;
        const seg3X = next.cx - sign * r;
        const seg4Start = gapY + r;

        prefixD +=
          ` L ${cur.cx.toFixed(1)} ${seg1End.toFixed(1)}` +
          ` Q ${cur.cx.toFixed(1)} ${gapY.toFixed(1)}, ${seg2X.toFixed(1)} ${gapY.toFixed(1)}` +
          ` L ${seg3X.toFixed(1)} ${gapY.toFixed(1)}` +
          ` Q ${next.cx.toFixed(1)} ${gapY.toFixed(1)}, ${next.cx.toFixed(1)} ${seg4Start.toFixed(1)}` +
          ` L ${next.cx.toFixed(1)} ${next.cy.toFixed(1)}`;

        const lenAtNode = measureLength(prefixD);
        nodeLens.push(lenAtNode);
        milestones.push({ y: next.cy, len: lenAtNode });
      }

      const finalD = `${prefixD} L ${pts[pts.length - 1].cx.toFixed(1)} ${leadOutY.toFixed(1)}`;
      const totalLen = measureLength(finalD);
      milestones.push({ y: leadOutY, len: totalLen });

      guideEl.setAttribute('d', finalD);
      glowEl.setAttribute('d', finalD);
      activeEl.setAttribute('d', finalD);

      geometryRef.current = { d: finalD, totalLen, milestones, nodeLens };
      updateStrokeAtScroll();
    };

    let rafId = 0;
    const scheduleScrollUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateStrokeAtScroll();
      });
    };

    const ro = new ResizeObserver(() => {
      buildGeometry();
    });
    ro.observe(canvasEl);
    for (const el of cardRefs.current) {
      if (el) ro.observe(el);
    }

    buildGeometry();
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => buildGeometry()).catch(() => {});
    }

    window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
    window.addEventListener('resize', buildGeometry, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', scheduleScrollUpdate);
      window.removeEventListener('resize', buildGeometry);
    };
  }, [committees.length, committeesKey, reducedMotion]);

  const HeadingTag = headingLevel;
  const CardHeadingTag = headingLevel === 'h1' ? 'h2' : 'h3';
  const activeCommittee = committees[reachedIdx] ?? committees[0];

  return (
    <section
      data-chapter="six-realms"
      className="relative overflow-x-clip border-t border-parchment-hairline bg-parchment py-12 text-navy sm:py-16 lg:py-20"
    >
      {/* Subtle Ambient Parchment Gold Glow */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 75% 45% at 50% 15%, rgba(214, 160, 75, 0.14), transparent 70%)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Section Header */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-end sm:px-6">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-parchment-elevated px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {eyebrow}
          </span>
          <HeadingTag className="mt-2 font-display text-2xl font-bold leading-tight text-navy sm:text-3xl xl:text-4xl">
            {heading}
          </HeadingTag>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-navy/80">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
          {activeCommittee && (
            <span className="inline-flex min-h-[44px] items-center rounded-xl border border-gold/35 bg-parchment-elevated px-3.5 py-2 font-mono text-xs font-semibold text-gold-text tabular-nums">
              Trail {String(reachedIdx + 1).padStart(2, '0')} / {String(committees.length).padStart(2, '0')} ·{' '}
              {renderMultilingualText(activeCommittee.shortName)}
            </span>
          )}
          {ctaLabel && ctaTo && (
            <Link
              to={ctaTo}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-parchment-elevated shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-navy-hover sm:text-sm"
            >
              {ctaLabel}
              <ArrowRight className="h-4 w-4 text-gold-soft" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Scroll-Drawn Serpentine Snake Matrix */}
      <div className="relative z-10 mx-auto mt-10 max-w-6xl px-3 sm:mt-14 sm:px-6">
        <div ref={canvasRef} className="relative space-y-12 py-4 sm:space-y-14 lg:space-y-16">
          {/* Continuous Measured S-Curve SVG Snake Spine */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id={`snake-grad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#B68135" />
                <stop offset="35%" stopColor="#9E4726" />
                <stop offset="70%" stopColor="#1E2448" />
                <stop offset="100%" stopColor="#B68135" />
              </linearGradient>
            </defs>

            {/* Full upcoming dotted blueprint snake guide */}
            <path
              ref={guidePathRef}
              fill="none"
              stroke="rgba(182, 129, 53, 0.34)"
              strokeWidth="2.5"
              strokeDasharray="6 8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Soft luminous aura along drawn segment */}
            <path
              ref={glowPathRef}
              fill="none"
              stroke="rgba(214, 160, 75, 0.24)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Crisp gradient snake path scrubbed by vertical scroll */}
            <path
              ref={activePathRef}
              fill="none"
              stroke={`url(#snake-grad-${uid})`}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Traveling Valay Bead gliding along the drawn tip */}
            <g ref={headRef} style={{ opacity: 0 }}>
              <circle r="12" fill="rgba(214, 160, 75, 0.34)" />
              <circle r="6" fill="#1E2448" stroke="#F4C46A" strokeWidth="2.2" />
              <circle r="2" fill="#FFFDF8" />
            </g>
          </svg>

          {committees.map((c, idx) => {
            const isLeft = idx % 2 === 0;
            const isReached = idx <= reachedIdx;
            const committeeEvents = eventsByCommittee[c.id] ?? [];
            const art = getCommitteeArtworkStyle(c, idx);

            return (
              <div key={c.id} className="relative flex min-w-0 items-center">
                {/* Rail Medallion Anchor + Horizontal Spur connecting card to snake line */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-1/2 z-10 h-[2px] -translate-y-1/2 transition-colors duration-500 ${
                    isLeft
                      ? 'left-[18px] w-[22px] md:left-[26px] md:w-[30px]'
                      : 'right-[18px] w-[22px] md:right-[26px] md:w-[30px]'
                  } ${isReached ? 'bg-gold' : 'bg-gold/30'}`}
                />

                <span
                  ref={(el) => {
                    dotRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-1/2 z-20 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border-2 font-mono text-xs font-extrabold tabular-nums transition-all duration-500 sm:h-10 sm:w-10 ${
                    isLeft
                      ? 'left-[18px] -translate-x-1/2 md:left-[26px]'
                      : 'right-[18px] translate-x-1/2 md:right-[26px]'
                  } ${
                    isReached
                      ? 'scale-105 border-gold-soft bg-navy text-gold-soft shadow-[0_0_0_5px_rgba(214,160,75,0.22)]'
                      : 'border-gold/55 bg-parchment-elevated text-navy/75 shadow-sm'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>

                {/* Serpentine Committee Card & Connected Events */}
                <article
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  style={{
                    background: art.backdrop,
                    boxShadow: isReached
                      ? `0 22px 48px -14px rgba(27, 33, 69, 0.2), 0 0 28px -8px ${art.glow}`
                      : '0 10px 28px -12px rgba(27, 33, 69, 0.12)',
                  }}
                  className={`relative z-20 min-w-0 overflow-hidden rounded-3xl border p-5 transition-all duration-500 sm:p-6 ${
                    isLeft
                      ? 'ml-10 mr-0 w-[calc(100%-2.5rem)] md:ml-14 md:mr-auto md:w-[56%] lg:w-[54%]'
                      : 'ml-0 mr-10 w-[calc(100%-2.5rem)] md:ml-auto md:mr-14 md:w-[56%] lg:w-[54%]'
                  } ${
                    isReached
                      ? 'border-gold/75 ring-1 ring-gold/25'
                      : 'border-gold/35 opacity-95'
                  }`}
                >
                  <CommitteeMarbledLayers art={art} index={idx} uid={uid} />

                  <div className="relative z-10">
                    {/* Top Metadata Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-gold-text tabular-nums">
                        Realm {String(idx + 1).padStart(2, '0')} · {c.department}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${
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

                    {/* Committee Heading & Narrative */}
                    <Link
                      to={`/committees/${c.slug}`}
                      className="group mt-2 inline-flex min-h-[44px] flex-col justify-center py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      <CardHeadingTag className="font-display text-xl font-extrabold text-navy transition-colors group-hover:text-gold-text sm:text-2xl lg:text-3xl">
                        {renderMultilingualText(c.name)}
                      </CardHeadingTag>
                    </Link>
                    <p className="mt-1 font-script text-base italic font-semibold text-terracotta sm:text-lg">
                      {renderMultilingualText(c.tagline)}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-navy/85">{c.description}</p>

                    {/* Connected Competitions Spine inside this Committee Node */}
                    <div className="mt-4 rounded-2xl border border-gold/30 bg-parchment-elevated/90 p-3.5 backdrop-blur-xs">
                      <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-gold-text">
                        {committeeEvents.length > 0
                          ? `Connected Competitions (${committeeEvents.length})`
                          : 'Upcoming 2027 Lineup'}
                      </p>

                      {committeeEvents.length > 0 ? (
                        <ul className="mt-2 space-y-1.5 border-l-2 border-gold/45 pl-3">
                          {committeeEvents.map((evt) => (
                            <li key={evt.id} className="relative">
                              <span
                                aria-hidden="true"
                                className="absolute -left-[17px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border border-gold bg-navy"
                              />
                              <Link
                                to={`/events/${evt.slug}`}
                                className="group/evt flex min-h-[44px] items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-sm font-semibold text-navy transition-colors hover:bg-parchment-subtle"
                              >
                                <span className="min-w-0 truncate group-hover/evt:text-gold-text">
                                  {renderMultilingualText(evt.title)}
                                </span>
                                <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-medium text-navy/80 tabular-nums">
                                  <Calendar className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                                  {evt.day}
                                  <ArrowRight
                                    className="h-3.5 w-3.5 text-gold-text transition-transform group-hover/evt:translate-x-0.5"
                                    aria-hidden="true"
                                  />
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1.5 text-xs text-navy/80">
                          Street theatre, civic challenges &amp; 2027 registrations opening soon on the committee micro-site.
                        </p>
                      )}
                    </div>

                    {/* Card Footer */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gold/25 pt-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-navy/85 tabular-nums">
                        <Users className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                        {committeeEvents.length > 0
                          ? `Lead: ${c.leadName}`
                          : `Desk: ${c.leadName}`}
                      </span>
                      <Link
                        to={`/committees/${c.slug}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-navy px-4 py-2 font-semibold text-parchment-elevated shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-navy-hover"
                      >
                        Explore Realm
                        <ArrowRight className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>

        {/* Bottom Trail Conclusion CTA */}
        {ctaLabel && ctaTo && (
          <div className="mt-8 flex justify-center">
            <Link
              to={ctaTo}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-gold bg-parchment-elevated px-6 py-3 text-sm font-bold text-navy shadow-parchment transition-all hover:-translate-y-0.5 hover:border-gold-text hover:bg-parchment-subtle"
            >
              {ctaLabel}
              <ArrowRight className="h-4 w-4 text-gold-text" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, Calendar, Sparkles } from 'lucide-react';
import { FolioCornerSparks, IMPERIAL_FOLIO_BACKGROUND } from './FolioDecor';
import { getCommitteeBackdrop } from '../data/committeeVisuals';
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
  transparentBg?: boolean;
  storyMode?: boolean;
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
  cardBounds: { top: number; bottom: number }[];
  pathLookup: { x: number; y: number }[];
  isCompact: boolean;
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
  transparentBg = true,
  storyMode = false,
}: Committees3DShowcaseProps) {
  const uid = useId().replace(/:/g, '');
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const guidePathRef = useRef<SVGPathElement | null>(null);
  const activePathRef = useRef<SVGPathElement | null>(null);
  const headRef = useRef<SVGGElement | null>(null);
  const headRingRef = useRef<SVGGElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const geometryRef = useRef<SnakeGeometry | null>(null);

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
    const activeEl = activePathRef.current;
    const headEl = headRef.current;
    const headRingEl = headRingRef.current;
    if (!canvasEl || !guideEl || !activeEl || committees.length === 0) return;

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

    const setDomStage = (
      firstVis: number,
      lastVis: number,
      spotlightIdx: number,
      highest: number,
      allIn = false,
    ) => {
      for (let i = 0; i < committees.length; i += 1) {
        const rowEl = rowRefs.current[i];
        if (!rowEl) continue;
        const nextStage = allIn
          ? 'in'
          : firstVis !== -1 && i >= firstVis && i <= lastVis
            ? 'in'
            : firstVis !== -1 && i < firstVis
              ? 'above'
              : 'below';
        const nextSpot = !allIn && nextStage === 'in' && i === spotlightIdx ? 'true' : 'false';
        const nextReached = allIn || i <= highest ? 'true' : 'false';
        if (rowEl.dataset.stage !== nextStage) rowEl.dataset.stage = nextStage;
        if (rowEl.dataset.spot !== nextSpot) rowEl.dataset.spot = nextSpot;
        if (rowEl.dataset.reached !== nextReached) rowEl.dataset.reached = nextReached;
      }
    };

    const updateStrokeAtScroll = () => {
      const geo = geometryRef.current;
      if (!geo || geo.totalLen <= 0) return;

      if (reducedMotion) {
        activeEl.style.strokeDashoffset = '0';
        if (headEl) headEl.style.opacity = '0';
        if (headerRef.current) headerRef.current.dataset.in = 'true';
        setDomStage(0, Math.max(0, committees.length - 1), 0, Math.max(0, committees.length - 1), true);
        return;
      }

      const vh = window.innerHeight || 800;
      if (headerRef.current) {
        const hRect = headerRef.current.getBoundingClientRect();
        const nextIn = hRect.bottom > -vh * 0.05 && hRect.top < vh * 0.96 ? 'true' : 'false';
        if (headerRef.current.dataset.in !== nextIn) headerRef.current.dataset.in = nextIn;
      }

      const trackRect = canvasEl.getBoundingClientRect();
      const focusY = vh * 0.62 - trackRect.top;
      const { milestones, totalLen, nodeLens, cardBounds, pathLookup, isCompact } = geo;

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
      activeEl.style.strokeDashoffset = `${dashOffset}`;

      if (headEl) {
        if (pathLookup.length > 1) {
          const ratio = clamp(drawLen / totalLen, 0, 1);
          const fIdx = ratio * (pathLookup.length - 1);
          const i0 = Math.floor(fIdx);
          const i1 = Math.min(pathLookup.length - 1, i0 + 1);
          const frac = fIdx - i0;
          const bx = pathLookup[i0].x + (pathLookup[i1].x - pathLookup[i0].x) * frac;
          const by = pathLookup[i0].y + (pathLookup[i1].y - pathLookup[i0].y) * frac;
          const spinDeg = (drawLen * 0.45) % 360;
          headEl.setAttribute(
            'transform',
            `translate(${bx.toFixed(1)}, ${by.toFixed(1)})${isCompact ? ' scale(0.58)' : ''}`,
          );
          headRingEl?.setAttribute('transform', `rotate(${spinDeg.toFixed(1)})`);
          headEl.style.opacity = '1';
        } else {
          headEl.style.opacity = '0';
        }
      }

      let highest = 0;
      for (let i = 0; i < nodeLens.length; i += 1) {
        if (drawLen >= nodeLens[i] - 32) {
          highest = i;
        }
      }

      // Compute Canva story viewport visibility band & spotlight card from cached bounds (0 forced reflows, 0 React re-renders)
      let firstVis = -1;
      let lastVis = -1;
      let spotlightIdx = highest;
      let minCenterDist = Number.POSITIVE_INFINITY;
      const viewTargetY = vh * 0.52;

      for (let i = 0; i < cardBounds.length; i += 1) {
        const b = cardBounds[i];
        const vTop = trackRect.top + b.top;
        const vBottom = trackRect.top + b.bottom;
        if (vBottom > vh * 0.03 && vTop < vh * 0.94) {
          if (firstVis === -1) firstVis = i;
          lastVis = i;
          const midY = (vTop + vBottom) / 2;
          const dist = Math.abs(midY - viewTargetY);
          if (dist < minCenterDist) {
            minCenterDist = dist;
            spotlightIdx = i;
          }
        }
      }

      setDomStage(firstVis, lastVis, spotlightIdx, highest, false);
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
      activeEl.setAttribute('d', finalD);
      activeEl.style.strokeDasharray = `${totalLen}`;

      const samples = storyMode ? 420 : 240;
      const pathLookup: { x: number; y: number }[] = [];
      for (let s = 0; s <= samples; s += 1) {
        try {
          const pt = activeEl.getPointAtLength((totalLen * s) / samples);
          pathLookup.push({ x: pt.x, y: pt.y });
        } catch {
          break;
        }
      }

      geometryRef.current = {
        d: finalD,
        totalLen,
        milestones,
        nodeLens,
        cardBounds: pts.map(({ top, bottom }) => ({ top, bottom })),
        pathLookup,
        isCompact: (window.innerWidth || 1024) < 640,
      };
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

    let disposed = false;
    let resizeRafId = 0;
    const scheduleGeometry = () => {
      if (disposed || resizeRafId) return;
      resizeRafId = window.requestAnimationFrame(() => {
        resizeRafId = 0;
        if (!disposed) buildGeometry();
      });
    };

    const ro = new ResizeObserver(scheduleGeometry);
    ro.observe(canvasEl);
    for (const el of cardRefs.current) {
      if (el) ro.observe(el);
    }

    buildGeometry();
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => scheduleGeometry()).catch(() => {});
    }

    window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
    window.addEventListener('resize', scheduleGeometry, { passive: true });

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeRafId) window.cancelAnimationFrame(resizeRafId);
      ro.disconnect();
      window.removeEventListener('scroll', scheduleScrollUpdate);
      window.removeEventListener('resize', scheduleGeometry);
    };
  }, [committees, committeesKey, reducedMotion, storyMode]);

  const HeadingTag = headingLevel;
  const CardHeadingTag = headingLevel === 'h1' ? 'h2' : 'h3';

  const skipToNextSection = () => {
    const next = sectionRef.current?.nextElementSibling as HTMLElement | null;
    if (!next) return;
    next.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    if (!next.hasAttribute('tabindex')) next.setAttribute('tabindex', '-1');
    next.focus({ preventScroll: true });
  };

  return (
    <section
      ref={sectionRef}
      data-chapter="six-realms"
      data-story-mode={storyMode ? 'true' : 'false'}
      className={`relative z-10 overflow-x-clip border-t border-parchment-hairline/70 py-12 text-navy sm:py-16 lg:py-20 ${
        transparentBg
          ? 'bg-gradient-to-b from-[#C4995E]/35 via-[#D0A76E]/18 to-transparent'
          : 'bg-transparent'
      }`}
    >

      {/* Section Header in Imperial-Gold Folio Box */}
      <div
        ref={headerRef}
        data-in="true"
        className="realm-header relative z-20 mx-auto w-full max-w-6xl px-4 sm:px-6"
      >
        <div
          style={{ background: IMPERIAL_FOLIO_BACKGROUND }}
          className="relative flex flex-col justify-between gap-5 overflow-hidden rounded-3xl border border-gold/65 px-5 pb-6 pt-10 shadow-medallion sm:flex-row sm:items-end sm:px-8 sm:pb-8 sm:pt-10"
        >
          <FolioCornerSparks />

          <div className="relative z-10 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-parchment-elevated px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {eyebrow}
            </span>
            <HeadingTag className="mt-3 font-display text-2xl font-bold leading-tight text-navy sm:text-3xl xl:text-4xl">
              {heading}
            </HeadingTag>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy/85">
              {description}
            </p>
          </div>

          {ctaLabel && ctaTo && (
            <div className="relative z-10 flex flex-wrap items-center gap-2.5 sm:justify-end">
              <Link
                to={ctaTo}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-parchment-elevated shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-navy-hover sm:text-sm"
              >
                {ctaLabel}
                <ArrowRight className="h-4 w-4 text-gold-soft" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Story Mode Sticky Skip Action */}
      {storyMode && committees.length > 0 && (
        <div className="pointer-events-none sticky top-[74px] z-40 mx-auto mt-6 flex max-w-6xl justify-end px-3 sm:px-6">
          <button
            type="button"
            onClick={skipToNextSection}
            className="pointer-events-auto inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-gold/55 bg-parchment-elevated/95 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-navy shadow-parchment backdrop-blur-sm transition-colors hover:border-gold hover:bg-parchment-subtle"
          >
            Skip to Schedule
            <ArrowDown className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
          </button>
        </div>
      )}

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

            {/* Crisp gradient snake path scrubbed by vertical scroll */}
            <path
              ref={activePathRef}
              fill="none"
              stroke={`url(#snake-grad-${uid})`}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Dedicated z-30 overlay keeps the continuously spinning Valay ring visible above trail & node badges */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 !mt-0 h-full w-full overflow-visible"
          >
            <defs>
              <radialGradient id={`valay-core-${uid}`} cx="42%" cy="38%" r="65%">
                <stop offset="0%" stopColor="#FCE9A6" />
                <stop offset="60%" stopColor="#F2C96B" />
                <stop offset="100%" stopColor="#D9A443" />
              </radialGradient>
              <clipPath id={`valay-ring-clip-${uid}`}>
                <circle cx="0" cy="0" r="32" />
              </clipPath>
            </defs>
            <g ref={headRef} style={{ opacity: 0 }}>
              <circle r="34" fill="rgba(244, 196, 106, 0.34)" />
              <g ref={headRingRef} clipPath={`url(#valay-ring-clip-${uid})`}>
                <image
                  href={`${import.meta.env.BASE_URL}art/valay-outer-ring.webp`}
                  x="-32"
                  y="-32"
                  width="64"
                  height="64"
                  preserveAspectRatio="xMidYMid meet"
                  className={reducedMotion ? undefined : 'valay-ring-spin'}
                />
              </g>
              <circle
                r="18"
                fill={`url(#valay-core-${uid})`}
                stroke="#8A5A1E"
                strokeWidth="1.2"
              />
              <text
                x="0"
                y="0.5"
                textAnchor="middle"
                dominantBaseline="central"
                fill="#1E2448"
                fontSize="13"
                fontWeight="700"
                style={{
                  fontFamily: '"Noto Serif Devanagari", serif',
                  letterSpacing: 'normal',
                }}
              >
                वलय
              </text>
            </g>
          </svg>

          {committees.map((c, idx) => {
            const isLeft = idx % 2 === 0;
            const committeeEvents = eventsByCommittee[c.id] ?? [];

            return (
              <div
                key={c.id}
                id={`realm-${c.slug}`}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                data-side={isLeft ? 'left' : 'right'}
                data-stage={idx < 2 || reducedMotion ? 'in' : 'below'}
                data-spot={idx === 0 && !reducedMotion ? 'true' : 'false'}
                data-reached={idx === 0 || reducedMotion ? 'true' : 'false'}
                className={`realm-row relative flex min-w-0 scroll-mt-28 items-center ${
                  storyMode ? 'lg:min-h-[76svh]' : ''
                }`}
              >
                {/* Rail Medallion Anchor + Horizontal Spur connecting card to snake line */}
                <span
                  aria-hidden="true"
                  className={`realm-spur pointer-events-none absolute top-1/2 z-10 h-[2px] -translate-y-1/2 ${
                    isLeft
                      ? 'left-[18px] w-[22px] md:left-[26px] md:w-[30px]'
                      : 'right-[18px] w-[22px] md:right-[26px] md:w-[30px]'
                  }`}
                />

                <span
                  ref={(el) => {
                    dotRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  className={`realm-dot pointer-events-none absolute top-1/2 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border-2 font-mono text-xs font-bold tabular-nums sm:h-10 sm:w-10 ${
                    isLeft
                      ? 'left-[18px] md:left-[26px]'
                      : 'right-[18px] md:right-[26px]'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>

                {/* Non-transforming outer slot preserves exact SVG snake anchor geometry */}
                <div
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className={`relative z-20 min-w-0 ${
                    isLeft
                      ? 'ml-10 mr-0 w-[calc(100%-2.5rem)] md:ml-14 md:mr-auto md:w-[56%] lg:w-[54%]'
                      : 'ml-0 mr-10 w-[calc(100%-2.5rem)] md:ml-auto md:mr-14 md:w-[56%] lg:w-[54%]'
                  }`}
                >
                  {/* Serpentine Committee Card with GPU-composited Pan + Fade-In/Fade-Away & Spotlight */}
                  <article
                    style={{ background: getCommitteeBackdrop(c.id) }}
                    className="realm-card relative flex flex-col overflow-hidden rounded-3xl border border-gold/45 shadow-sm transform-gpu"
                  >
                    {/* Edge-to-Edge Exact 16:9 Committee Banner (Zero Crop across Mobile, Tablet & Desktop) */}
                    {c.bannerUrl && (
                      <Link
                        to={`/committees/${c.slug}`}
                        aria-label={`Open ${c.name} forum page`}
                        className="group/banner relative block aspect-video w-full shrink-0 overflow-hidden border-b border-gold/45 bg-navy/10"
                      >
                        <img
                          src={`${import.meta.env.BASE_URL}${c.bannerUrl}`}
                          alt={`${c.name} official forum banner`}
                          width={1280}
                          height={720}
                          loading="lazy"
                          decoding="async"
                          className="block h-full w-full object-cover object-center transition-transform duration-300 motion-safe:group-hover/banner:scale-[1.03]"
                        />
                      </Link>
                    )}

                    <div
                      className={`relative z-10 min-w-0 ${
                        c.bannerUrl
                          ? 'flex flex-col justify-between px-3 py-2.5 sm:p-4 lg:p-5'
                          : 'p-3.5 sm:p-5'
                      }`}
                    >
                      {/* Title & Tagline */}
                      <div style={{ transitionDelay: '45ms' }} className="realm-stagger min-w-0 shrink-0">
                        {c.bannerUrl ? (
                          <div className="flex min-w-0 items-center justify-between gap-2 sm:flex-wrap sm:items-baseline sm:gap-x-3 sm:gap-y-0.5">
                            <div className="min-w-0 flex-1 sm:contents">
                              <Link
                                to={`/committees/${c.slug}`}
                                className="group inline-flex min-w-0 max-w-full items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                              >
                                <CardHeadingTag className="truncate font-display text-sm font-extrabold leading-tight text-navy transition-colors group-hover:text-gold-text sm:whitespace-normal sm:text-xl lg:text-2xl">
                                  {renderMultilingualText(c.name)}
                                </CardHeadingTag>
                              </Link>
                              <p className="min-w-0 truncate font-script text-[11px] italic font-medium leading-tight text-terracotta sm:whitespace-normal sm:text-sm lg:text-base">
                                {renderMultilingualText(c.tagline)}
                              </p>
                            </div>
                            <Link
                              to={`/committees/${c.slug}`}
                              className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-lg bg-navy px-3 py-2 text-xs font-semibold text-parchment-elevated shadow-sm hover:bg-navy-hover sm:hidden"
                            >
                              Explore
                              <ArrowRight className="h-3 w-3 text-gold-soft" aria-hidden="true" />
                            </Link>
                          </div>
                        ) : (
                          <>
                            <Link
                              to={`/committees/${c.slug}`}
                              className="group inline-flex min-h-[44px] flex-col justify-center py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                            >
                              <CardHeadingTag className="font-display text-xl font-extrabold text-navy transition-colors group-hover:text-gold-text sm:text-2xl lg:text-3xl">
                                {renderMultilingualText(c.name)}
                              </CardHeadingTag>
                            </Link>
                            <p className="mt-1 font-script text-base italic font-medium text-terracotta sm:text-lg">
                              {renderMultilingualText(c.tagline)}
                            </p>
                          </>
                        )}
                      </div>

                      {/* Connected Competitions Spine inside this Committee Node (Staggered Cascade) */}
                      <div
                        className={
                          c.bannerUrl
                            ? 'mt-1 min-h-0 min-w-0 rounded-xl border border-gold/35 bg-parchment-elevated/90 px-2 py-1 sm:mt-2 sm:rounded-2xl sm:px-3 sm:py-2'
                            : 'mt-2.5 rounded-2xl border border-gold/35 bg-parchment-elevated/90 p-2.5 sm:p-3'
                        }
                      >
                        <p
                          className={`font-mono font-bold uppercase text-gold-text ${
                            c.bannerUrl
                              ? 'text-[9px] leading-tight tracking-[0.07em] sm:text-[11px] sm:tracking-[0.1em]'
                              : 'text-[11px] tracking-[0.1em]'
                          }`}
                        >
                          {committeeEvents.length > 0
                            ? `Connected Competitions (${committeeEvents.length})`
                            : 'Upcoming 2027 Lineup'}
                        </p>

                        {committeeEvents.length > 0 ? (
                          <ul
                            className={
                              c.bannerUrl
                                ? 'mt-0.5 space-y-0.5 border-l-2 border-gold/45 pl-2 sm:mt-1.5 sm:pl-3'
                                : 'mt-1.5 space-y-0.5 border-l-2 border-gold/45 pl-3'
                            }
                          >
                            {committeeEvents.map((evt, eIdx) => (
                              <li
                                key={evt.id}
                                style={
                                  {
                                    '--row-d': `${Math.min(eIdx, 5) * 40 + 70}ms`,
                                  } as React.CSSProperties
                                }
                                className="realm-event-item relative min-w-0"
                              >
                                <span
                                  aria-hidden="true"
                                  className={`absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border border-gold bg-navy ${
                                    c.bannerUrl ? '-left-[13px] sm:-left-[17px]' : '-left-[17px]'
                                  }`}
                                />
                                <Link
                                  to={`/events/${evt.slug}`}
                                  className={
                                    c.bannerUrl
                                      ? 'group/evt flex min-h-[44px] min-w-0 items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold leading-tight text-navy transition-colors hover:bg-parchment-subtle sm:gap-2 sm:rounded-xl sm:px-2.5 sm:text-sm'
                                      : 'group/evt flex min-h-[44px] items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-sm font-semibold text-navy transition-colors hover:bg-parchment-subtle'
                                  }
                                >
                                  <span
                                    className={
                                      c.bannerUrl
                                        ? 'min-w-0 flex-1 truncate leading-snug group-hover/evt:text-gold-text sm:whitespace-normal'
                                        : 'min-w-0 leading-snug group-hover/evt:text-gold-text'
                                    }
                                  >
                                    {renderMultilingualText(evt.title)}
                                  </span>
                                  <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-medium text-navy/80 tabular-nums sm:gap-1.5 sm:text-xs">
                                    <Calendar className="h-3 w-3 text-gold-text sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                                    {evt.day ?? (evt.roundsCount ? `${evt.roundsCount} Round${evt.roundsCount > 1 ? 's' : ''}` : 'TBA')}
                                    <ArrowRight
                                      className="h-3 w-3 text-gold-text transition-transform group-hover/evt:translate-x-0.5 sm:h-3.5 sm:w-3.5"
                                      aria-hidden="true"
                                    />
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-1.5 text-xs text-navy/80">
                            2027 event lineup, rules &amp; registrations updating shortly on this committee page.
                          </p>
                        )}
                      </div>

                      {/* Card Footer */}
                      <div
                        style={{ transitionDelay: '100ms' }}
                        className={`realm-stagger min-w-0 shrink-0 flex-wrap items-center justify-end gap-3 border-t border-gold/25 text-xs ${
                          c.bannerUrl ? 'hidden sm:mt-2 sm:flex sm:pt-2' : 'mt-2.5 flex pt-2.5'
                        }`}
                      >
                        <Link
                          to={`/committees/${c.slug}`}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-parchment-elevated shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-navy-hover" 
                        >
                          Explore Realm
                          <ArrowRight className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </div>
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

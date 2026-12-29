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
  headerIllustration?: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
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
  eventDots: { el: HTMLSpanElement; y: number }[];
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
  headerIllustration,
}: Committees3DShowcaseProps) {
  const uid = useId().replace(/:/g, '');
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const eventDotRefs = useRef<Map<string, HTMLSpanElement>>(new Map());
  const guidePathRef = useRef<SVGPathElement | null>(null);
  const activePathRef = useRef<SVGPathElement | null>(null);
  const headRef = useRef<HTMLDivElement | null>(null);
  const headRingRef = useRef<HTMLDivElement | null>(null);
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
      trackAboveViewport = false,
    ) => {
      for (let i = 0; i < committees.length; i += 1) {
        const rowEl = rowRefs.current[i];
        if (!rowEl) continue;
        const nextStage = allIn
          ? 'in'
          : firstVis !== -1 && i >= firstVis && i <= lastVis
            ? 'in'
            : (firstVis !== -1 && i < firstVis) || (firstVis === -1 && trackAboveViewport)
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
        for (const item of geo.eventDots) {
          if (item.el.dataset.lit !== 'true') item.el.dataset.lit = 'true';
        }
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
      const { milestones, totalLen, nodeLens, cardBounds, eventDots, pathLookup, isCompact } = geo;

      let drawLen = 0;
      const firstMs = milestones[0];
      const lastMs = milestones[milestones.length - 1];
      if (firstMs && lastMs && milestones.length >= 2) {
        if (focusY <= firstMs.y) {
          drawLen = 0;
        } else if (focusY >= lastMs.y) {
          drawLen = totalLen;
        } else {
          for (let i = 0; i < milestones.length - 1; i += 1) {
            const a = milestones[i];
            const b = milestones[i + 1];
            if (a && b && focusY >= a.y && focusY <= b.y) {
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

      let headY = Number.NEGATIVE_INFINITY;
      if (pathLookup.length > 1) {
        const ratio = clamp(drawLen / totalLen, 0, 1);
        const fIdx = ratio * (pathLookup.length - 1);
        const i0 = Math.floor(fIdx);
        const i1 = Math.min(pathLookup.length - 1, i0 + 1);
        const frac = fIdx - i0;
        const p0 = pathLookup[i0];
        const p1 = pathLookup[i1];
        if (p0 && p1) {
          const bx = p0.x + (p1.x - p0.x) * frac;
          const by = p0.y + (p1.y - p0.y) * frac;
          headY = drawLen > 0 ? by : Number.NEGATIVE_INFINITY;
          if (headEl) {
            const spinDeg = (drawLen * 0.45) % 360;
            headEl.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0) translate(-50%, -50%)${isCompact ? ' scale(0.58)' : ''}`;
            if (headRingEl) {
              headRingEl.style.transform = `rotate(${spinDeg.toFixed(1)}deg)`;
            }
            headEl.style.opacity = '1';
          }
        }
      } else if (headEl) {
        headEl.style.opacity = '0';
      }

      for (let i = 0; i < eventDots.length; i += 1) {
        const item = eventDots[i];
        if (!item) continue;
        const nextLit = headY >= item.y ? 'true' : 'false';
        if (item.el.dataset.lit !== nextLit) {
          item.el.dataset.lit = nextLit;
        }
      }

      let highest = 0;
      for (let i = 0; i < nodeLens.length; i += 1) {
        const nl = nodeLens[i];
        if (nl !== undefined && drawLen >= nl - 32) {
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
        if (!b) continue;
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

      setDomStage(firstVis, lastVis, spotlightIdx, highest, false, trackRect.bottom <= vh * 0.03);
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

      const firstPt = pts[0];
      const lastPt = pts[pts.length - 1];
      if (!firstPt || !lastPt) return;

      const leadInY = Math.max(4, firstPt.top - 22);
      const leadOutY = Math.min(trackRect.height - 4, lastPt.bottom + 24);

      let prefixD = `M ${firstPt.cx.toFixed(1)} ${leadInY.toFixed(1)} L ${firstPt.cx.toFixed(1)} ${firstPt.cy.toFixed(1)}`;
      const initialLen = measureLength(prefixD);
      const nodeLens: number[] = [initialLen];
      const milestones: SnakeMilestone[] = [
        { y: leadInY, len: 0 },
        { y: firstPt.cy, len: initialLen },
      ];

      for (let i = 0; i < pts.length - 1; i += 1) {
        const cur = pts[i];
        const next = pts[i + 1];
        if (!cur || !next) continue;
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

      const finalD = `${prefixD} L ${lastPt.cx.toFixed(1)} ${leadOutY.toFixed(1)}`;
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

      const eventDots: { el: HTMLSpanElement; y: number }[] = [];
      eventDotRefs.current.forEach((el) => {
        const r = el.getBoundingClientRect();
        eventDots.push({
          el,
          y: r.top + r.height / 2 - trackRect.top,
        });
      });

      geometryRef.current = {
        d: finalD,
        totalLen,
        milestones,
        nodeLens,
        cardBounds: pts.map(({ top, bottom }) => ({ top, bottom })),
        eventDots,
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
    let resizeDebounceId = 0;
    const scheduleGeometry = () => {
      if (disposed) return;
      if (resizeDebounceId) window.clearTimeout(resizeDebounceId);
      resizeDebounceId = window.setTimeout(() => {
        resizeDebounceId = 0;
        if (disposed || resizeRafId) return;
        resizeRafId = window.requestAnimationFrame(() => {
          resizeRafId = 0;
          if (!disposed) buildGeometry();
        });
      }, 120);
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
      if (resizeDebounceId) window.clearTimeout(resizeDebounceId);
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
          className="relative flex flex-col gap-5 overflow-hidden rounded-3xl border border-gold/65 px-5 pb-6 pt-10 shadow-medallion sm:px-8 sm:pb-8 sm:pt-10"
        >
          <FolioCornerSparks />

          <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="min-w-0">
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

            {ctaLabel && ctaTo && !headerIllustration && (
              <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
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

          {headerIllustration && (
            <div className="relative z-10 overflow-hidden rounded-2xl border border-gold/50 bg-parchment-elevated/85 p-1.5 shadow-sm sm:p-2">
              <img
                src={headerIllustration.src}
                alt={headerIllustration.alt}
                width={headerIllustration.width}
                height={headerIllustration.height}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full rounded-xl object-contain"
              />
            </div>
          )}

          {ctaLabel && ctaTo && headerIllustration && (
            <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
              <Link
                to={ctaTo}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-xs font-semibold text-parchment-elevated shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-navy-hover sm:text-sm"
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

          {/* GPU-composited HTML Valay orb (avoids repainting a full-section SVG on every scroll frame) */}
          <div
            ref={headRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute left-0 top-0 z-30 !mt-0 flex h-[68px] w-[68px] items-center justify-center rounded-full bg-[#F4C46A]/35 will-change-transform"
          >
            <div
              ref={headRingRef}
              className="absolute inset-[2px] overflow-hidden rounded-full will-change-transform"
            >
              <img
                src={`${import.meta.env.BASE_URL}art/valay-outer-ring.webp`}
                alt=""
                width={64}
                height={64}
                decoding="async"
                className={`h-full w-full rounded-full object-contain ${reducedMotion ? '' : 'valay-ring-spin'}`}
              />
            </div>
            <span
              className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#8A5A1E] font-bold text-[#1E2448]"
              style={{
                background: 'radial-gradient(circle at 42% 38%, #FCE9A6 0%, #F2C96B 60%, #D9A443 100%)',
                fontFamily: '"Noto Serif Devanagari", serif',
                fontSize: '13px',
                lineHeight: 1,
                letterSpacing: 'normal',
              }}
            >
              वलय
            </span>
          </div>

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
                    className="realm-card relative flex flex-col overflow-hidden rounded-3xl border-[1.5px] border-[#9A6E30]/80 shadow-[0_14px_32px_-10px_rgba(28,34,68,0.24)] transform-gpu"
                  >
                    {/* Edge-to-Edge Exact 16:9 Committee Banner (Zero Crop across Mobile, Tablet & Desktop) */}
                    {c.bannerUrl && (
                      <div className="shrink-0 p-2 pb-0 sm:p-2.5 sm:pb-0">
                        <Link
                          to={`/committees/${c.slug}/`}
                          aria-label={`Open ${c.name} forum page`}
                          className="group/banner relative block w-full overflow-hidden rounded-xl border border-gold/45 bg-[#FBF3E2] p-0.5 shadow-sm"
                        >
                          <img
                            src={`${import.meta.env.BASE_URL}${c.bannerUrl}`}
                            alt={`${c.name} official forum banner`}
                            width={1280}
                            height={720}
                            loading="lazy"
                            decoding="async"
                            className="block h-auto w-full rounded-[10px]"
                          />
                        </Link>
                      </div>
                    )}

                    <div className="relative z-10 flex min-w-0 flex-col justify-between px-3 py-2.5 sm:p-4 lg:p-5">
                      {/* Title & Tagline (Unified layout for both photo and non-photo committees) */}
                      <div style={{ transitionDelay: '45ms' }} className="realm-stagger min-w-0 shrink-0">
                        <div className="flex min-w-0 items-start justify-between gap-2 sm:flex-wrap sm:items-baseline sm:gap-x-3 sm:gap-y-0.5">
                          <div className="min-w-0 flex-1 sm:contents">
                            <Link
                              to={`/committees/${c.slug}/`}
                              className="group inline-flex min-w-0 max-w-full items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                            >
                              <CardHeadingTag className="whitespace-normal break-words font-display text-sm font-extrabold leading-tight text-navy transition-colors group-hover:text-gold-text sm:text-xl lg:text-2xl">
                                {renderMultilingualText(c.name)}
                              </CardHeadingTag>
                            </Link>
                            {c.tagline && (
                              <p className="mt-0.5 min-w-0 whitespace-normal break-words font-script text-[11px] italic font-medium leading-tight text-terracotta sm:mt-0 sm:text-sm lg:text-base">
                                {renderMultilingualText(c.tagline)}
                              </p>
                            )}
                          </div>
                          <Link
                            to={`/committees/${c.slug}/`}
                            className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-lg bg-navy px-3 py-2 text-xs font-semibold text-parchment-elevated shadow-sm hover:bg-navy-hover sm:hidden"
                          >
                            Explore
                            <ArrowRight className="h-3 w-3 text-gold-soft" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>

                      {/* Connected Competitions Spine inside this Committee Node (Staggered Cascade) */}
                      <div className="mt-1.5 min-h-0 min-w-0 rounded-xl border border-[#B68135]/50 bg-[#ECDAB4]/90 px-2 py-1.5 sm:mt-2 sm:rounded-2xl sm:px-3 sm:py-2">
                        <p className="font-mono text-[9px] font-bold uppercase leading-tight tracking-[0.07em] text-gold-text sm:text-[11px] sm:tracking-[0.1em]">
                          {committeeEvents.length > 0
                            ? `Connected Competitions (${committeeEvents.length})`
                            : 'Upcoming 2027 Lineup'}
                        </p>

                        {committeeEvents.length > 0 ? (
                          <ul className="mt-0.5 space-y-0.5 border-l-2 border-gold/45 pl-2 sm:mt-1.5 sm:pl-3">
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
                                  ref={(el) => {
                                    const key = `${c.id}:${evt.id}`;
                                    if (el) eventDotRefs.current.set(key, el);
                                    else eventDotRefs.current.delete(key);
                                  }}
                                  data-lit={reducedMotion ? 'true' : 'false'}
                                  aria-hidden="true"
                                  className="realm-event-dot absolute -left-[13px] top-4 h-2 w-2 rounded-full border border-gold bg-navy sm:-left-[17px] sm:top-1/2 sm:-translate-y-1/2"
                                />
                                <Link
                                  to={`/events/${evt.slug}/`}
                                  className="group/evt flex min-h-[44px] min-w-0 items-start justify-between gap-2 rounded-lg px-2 py-2 text-xs font-semibold leading-snug text-navy transition-colors hover:bg-parchment-subtle sm:items-center sm:rounded-xl sm:px-2.5 sm:py-1.5 sm:text-sm"
                                >
                                  <span className="min-w-0 flex-1 whitespace-normal break-words leading-snug group-hover/evt:text-gold-text">
                                    {renderMultilingualText(evt.title)}
                                  </span>
                                  <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-medium text-navy/80 tabular-nums sm:mt-0 sm:gap-1.5 sm:text-xs">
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
                            2027 event lineup, rules &amp; registrations will be updated shortly on this committee page.
                          </p>
                        )}
                      </div>

                      {/* Card Footer */}
                      <div
                        style={{ transitionDelay: '100ms' }}
                        className="realm-stagger hidden min-w-0 shrink-0 flex-wrap items-center justify-end gap-3 border-t border-gold/25 text-xs sm:mt-2 sm:flex sm:pt-2"
                      >
                        <Link
                          to={`/committees/${c.slug}/`}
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

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function easeOutQuad(t: number): number {
  return 1 - (1 - t) * (1 - t);
}

/**
 * Lightweight, zero-GSAP mobile/tablet (< 1024px) scroll & reveal controller.
 * Two-stage mobile portal transition:
 *   - First scroll (~0% -> 50%): bottom action buttons fade out while top header stays visible.
 *   - Second scroll (~50% -> 100%): top college header fades out, leaving only the
 *     spinning, zooming Valay portal inside the steady botanical frame right into About Us.
 */
export function initMobileHomeTimeline(root: HTMLElement): () => void {
  const portalEl = root.querySelector<HTMLElement>('[data-chapter="portal"]');
  const portalTrack = root.querySelector<HTMLElement>('[data-portal-track]') || portalEl;
  const heroTitle = root.querySelector<HTMLElement>('[data-hero-title]');
  const valayRing = root.querySelector<HTMLElement>('[data-valay-ring]');
  const valayGroove = root.querySelector<HTMLElement>('[data-valay-groove]');
  const valayCore = root.querySelector<HTMLElement>('[data-valay-core]');
  const heroActions = root.querySelector<HTMLElement>('[data-hero-actions]');
  const scrollCue = root.querySelector<HTMLElement>('[data-scroll-cue]');
  const realmEl = root.querySelector<HTMLElement>('[data-chapter="realm"]');
  const campusStrip = root.querySelector<HTMLElement>('[data-campus-strip]');
  const revealEls = Array.from(root.querySelectorAll<HTMLElement>('[data-mobile-reveal]'));

  const animatedScrollEls = [
    heroTitle,
    valayRing,
    valayGroove,
    valayCore,
    heroActions,
    scrollCue,
    campusStrip,
  ].filter((el): el is HTMLElement => el !== null);

  let rafId = 0;

  const updateScrollEffects = () => {
    rafId = 0;
    const vh = window.innerHeight || 800;

    if (portalEl && portalTrack) {
      const rect = portalTrack.getBoundingClientRect();
      const isTallMobile = vh > 500;
      const startTop = 64;
      const scrolled = Math.max(0, startTop - rect.top);

      // Sticky pin travel (~70svh = ~2 mobile thumb scrolls)
      const stickyTravel = isTallMobile
        ? Math.max(1, rect.height - (vh - startTop))
        : Math.max(1, rect.height * 0.55);
      const stickyProgress = clamp01(scrolled / stickyTravel);

      // Full runway until About Us reaches the top below the navbar
      const fullTravel = Math.max(1, rect.height * 0.92);
      const portalProgress = clamp01(scrolled / fullTravel);

      // Stage 1 (first scroll): bottom Explore -> Schedule buttons fade out cleanly
      if (heroActions) {
        const p = easeOutQuad(clamp01((stickyProgress - 0.04) / 0.44));
        heroActions.style.transform = `translate3d(0, ${(14 * p).toFixed(2)}px, 0)`;
        heroActions.style.opacity = String(Number((1 - p).toFixed(3)));
        heroActions.style.pointerEvents = p > 0.85 ? 'none' : '';
      }

      // Stage 2 (second scroll): top Keraleeya Samajam -> Fest header fades out cleanly
      if (heroTitle) {
        const p = easeOutQuad(clamp01((stickyProgress - 0.46) / 0.48));
        heroTitle.style.transform = `translate3d(0, ${(-22 * p).toFixed(2)}px, 0)`;
        heroTitle.style.opacity = String(Number((1 - p).toFixed(3)));
      }

      if (valayRing) {
        const scaleTarget = isTallMobile ? 1.28 : 1.14;
        const deg = 240 * portalProgress;
        const scale = 1 + (scaleTarget - 1) * portalProgress;
        valayRing.style.transformOrigin = '50% 50%';
        valayRing.style.transform = `translate3d(0, 0, 0) rotate(${deg.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      }

      if (valayGroove) {
        const scaleTarget = isTallMobile ? 1.22 : 1.1;
        const scale = 1 + (scaleTarget - 1) * portalProgress;
        valayGroove.style.transformOrigin = '50% 50%';
        valayGroove.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`;
      }

      if (valayCore) {
        const scaleTarget = isTallMobile ? 1.15 : 1.06;
        const scale = 1 + (scaleTarget - 1) * portalProgress;
        valayCore.style.transformOrigin = '50% 50%';
        valayCore.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`;
      }

      if (scrollCue) {
        const p = easeOutQuad(clamp01(stickyProgress / 0.25));
        scrollCue.style.transform = `translate3d(0, ${(6 * p).toFixed(2)}px, 0)`;
        scrollCue.style.opacity = String(Number((1 - p).toFixed(3)));
      }
    }

    if (realmEl && campusStrip) {
      const r = realmEl.getBoundingClientRect();
      const total = Math.max(1, vh + r.height);
      const progress = clamp01((vh - r.top) / total);
      const y = 14 - 24 * progress;
      campusStrip.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
    }
  };

  const scheduleUpdate = () => {
    if (rafId !== 0) return;
    rafId = window.requestAnimationFrame(updateScrollEffects);
  };

  updateScrollEffects();
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });

  let io: IntersectionObserver | undefined;
  if (revealEls.length > 0) {
    const stateMap = new WeakMap<HTMLElement, 'in' | 'out'>();

    const setElState = (el: HTMLElement, next: 'in' | 'out', immediate = false) => {
      if (stateMap.get(el) === next) return;
      stateMap.set(el, next);
      el.style.transition = immediate
        ? 'none'
        : next === 'in'
          ? 'opacity 360ms cubic-bezier(0.22, 1, 0.36, 1), transform 360ms cubic-bezier(0.22, 1, 0.36, 1)'
          : 'opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 280ms cubic-bezier(0.22, 1, 0.36, 1)';
      if (next === 'in') {
        el.style.opacity = '1';
        el.style.transform = 'translate3d(0, 0, 0) scale(1)';
      } else {
        el.style.opacity = '0.12';
        el.style.transform = 'translate3d(0, 18px, 0) scale(0.97)';
      }
    };

    const vh = window.innerHeight || 800;
    const initialStates = revealEls.map((el) => {
      const r = el.getBoundingClientRect();
      return { el, inView: r.bottom > -vh * 0.08 && r.top < vh * 1.06 };
    });
    initialStates.forEach(({ el, inView }) => {
      setElState(el, inView ? 'in' : 'out', true);
    });

    io = new IntersectionObserver(
      (entries) => {
        const currentVh = window.innerHeight || 800;
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          const r = entry.boundingClientRect;
          const inView = entry.isIntersecting || (r.bottom > 0 && r.top < currentVh);
          setElState(el, inView ? 'in' : 'out');
        });
      },
      { rootMargin: '8% 0px -6% 0px', threshold: 0.02 },
    );

    revealEls.forEach((el) => io?.observe(el));
  }

  return () => {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    window.removeEventListener('scroll', scheduleUpdate);
    window.removeEventListener('resize', scheduleUpdate);
    io?.disconnect();

    animatedScrollEls.forEach((el) => {
      el.style.transform = '';
      el.style.transformOrigin = '';
      el.style.opacity = '';
      el.style.pointerEvents = '';
    });

    revealEls.forEach((el) => {
      el.style.transition = '';
      el.style.opacity = '';
      el.style.transform = '';
    });
  };
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/**
 * Lightweight, zero-GSAP mobile/tablet (< 1024px) scroll & reveal controller.
 * Fades the top college header ([data-hero-title]) and bottom action buttons
 * ([data-hero-actions]) linearly in parallel across the two-scroll sticky phase:
 *   - First scroll (~50%): both reach ~50% opacity together.
 *   - Second scroll (~100%): both reach 0% opacity together while the full-opacity
 *     Valay portal spins and zooms smoothly into About Us.
 */
export function initMobileHomeTimeline(root: HTMLElement): () => void {
  const portalEl = root.querySelector<HTMLElement>('[data-chapter="portal"]');
  const portalTrack = root.querySelector<HTMLElement>('[data-portal-track]') || portalEl;
  const heroTitle = root.querySelector<HTMLElement>('[data-hero-title]');
  const valayRing = root.querySelector<HTMLElement>('[data-valay-ring]');
  const valayGroove = root.querySelector<HTMLElement>('[data-valay-groove]');
  const valayCore = root.querySelector<HTMLElement>('[data-valay-core]');
  const heroActions = root.querySelector<HTMLElement>('[data-hero-actions]');
  const realmEl = root.querySelector<HTMLElement>('[data-chapter="realm"]');
  const campusStrip = root.querySelector<HTMLElement>('[data-campus-strip]');
  const revealEls = Array.from(root.querySelectorAll<HTMLElement>('[data-mobile-reveal]'));

  const animatedScrollEls = [
    heroTitle,
    valayRing,
    valayGroove,
    valayCore,
    heroActions,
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

      // Linear parallel fade: ~50% visible on 1st scroll, 0% visible on 2nd scroll
      const fadeP = clamp01(stickyProgress / 0.95);
      const syncedOpacity = String(Number((1 - fadeP).toFixed(3)));

      if (heroTitle) {
        heroTitle.style.transform = `translate3d(0, ${(-20 * fadeP).toFixed(2)}px, 0)`;
        heroTitle.style.opacity = syncedOpacity;
      }

      if (heroActions) {
        heroActions.style.transform = `translate3d(0, ${(14 * fadeP).toFixed(2)}px, 0)`;
        heroActions.style.opacity = syncedOpacity;
        heroActions.style.pointerEvents = fadeP > 0.85 ? 'none' : '';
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

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function easeOutQuad(t: number): number {
  return 1 - (1 - t) * (1 - t);
}

function easeInQuad(t: number): number {
  return t * t;
}

/**
 * Lightweight, zero-GSAP mobile/tablet (< 1024px) scroll & reveal controller.
 * Preserves the sticky portal dive, campus parallax, and reveal transitions
 * without downloading the 44 KB gzipped gsap-vendor chunk on phones.
 */
export function initMobileHomeTimeline(root: HTMLElement): () => void {
  const portalEl = root.querySelector<HTMLElement>('[data-chapter="portal"]');
  const portalTrack = root.querySelector<HTMLElement>('[data-portal-track]') || portalEl;
  const heroTitle = root.querySelector<HTMLElement>('[data-hero-title]');
  const valayRing = root.querySelector<HTMLElement>('[data-valay-ring]');
  const valayCore = root.querySelector<HTMLElement>('[data-valay-core]');
  const heroVines = root.querySelector<HTMLElement>('[data-hero-vines]');
  const heroActions = root.querySelector<HTMLElement>('[data-hero-actions]');
  const scrollCue = root.querySelector<HTMLElement>('[data-scroll-cue]');
  const realmEl = root.querySelector<HTMLElement>('[data-chapter="realm"]');
  const campusStrip = root.querySelector<HTMLElement>('[data-campus-strip]');
  const revealEls = Array.from(root.querySelectorAll<HTMLElement>('[data-mobile-reveal]'));
  const canvaRiseEls = Array.from(root.querySelectorAll<HTMLElement>('[data-canva-rise]'));

  const animatedScrollEls = [
    heroTitle,
    valayRing,
    valayCore,
    heroVines,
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
      const travel = isTallMobile
        ? Math.max(1, rect.height - (vh - startTop))
        : Math.max(1, rect.height + startTop);
      const progress = clamp01((startTop - rect.top) / travel);

      if (heroTitle) {
        const p = easeOutQuad(clamp01(progress / 0.42));
        heroTitle.style.transform = `translate3d(0, ${(-36 * p).toFixed(2)}px, 0)`;
        heroTitle.style.opacity = String(Number((1 - p).toFixed(3)));
      }

      if (valayRing) {
        const scaleTarget = isTallMobile ? 1.35 : 1.12;
        const deg = 165 * progress;
        const scale = 1 + (scaleTarget - 1) * progress;
        valayRing.style.transformOrigin = '50% 50%';
        valayRing.style.transform = `translate3d(0, 0, 0) rotate(${deg.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      }

      if (valayCore) {
        const p = easeInQuad(clamp01(progress / 0.9));
        const scaleTarget = isTallMobile ? 1.14 : 1.04;
        const opacityTarget = isTallMobile ? 0.08 : 0.75;
        const scale = 1 + (scaleTarget - 1) * p;
        const opacity = 1 - (1 - opacityTarget) * p;
        valayCore.style.transformOrigin = '50% 50%';
        valayCore.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`;
        valayCore.style.opacity = String(Number(opacity.toFixed(3)));
      }

      if (heroVines) {
        const opacityTarget = isTallMobile ? 0.4 : 0.65;
        const scale = 1 + 0.06 * progress;
        const opacity = 1 - (1 - opacityTarget) * progress;
        heroVines.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`;
        heroVines.style.opacity = String(Number(opacity.toFixed(3)));
      }

      if (heroActions) {
        const yTarget = isTallMobile ? 42 : 12;
        heroActions.style.transform = `translate3d(0, ${(yTarget * progress).toFixed(2)}px, 0)`;
      }

      if (scrollCue) {
        const p = easeOutQuad(clamp01(progress / 0.28));
        scrollCue.style.transform = `translate3d(0, ${(8 * p).toFixed(2)}px, 0)`;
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

  let riseIo: IntersectionObserver | undefined;
  if (canvaRiseEls.length > 0) {
    const revealedSet = new WeakSet<HTMLElement>();

    const revealRiseEl = (el: HTMLElement, delayMs: number, immediate = false) => {
      if (revealedSet.has(el)) return;
      revealedSet.add(el);
      if (immediate) {
        el.style.transition = 'none';
        el.style.transitionDelay = '0ms';
      } else {
        el.style.transition =
          'opacity 560ms cubic-bezier(0.22, 1, 0.36, 1), transform 560ms cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transitionDelay = `${delayMs}ms`;
      }
      el.style.opacity = '1';
      el.style.transform = 'translate3d(0, 0, 0) scale(1)';
    };

    const vh = window.innerHeight || 800;
    canvaRiseEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.92) {
        revealRiseEl(el, 0, true);
      } else {
        el.style.transition = 'none';
        el.style.opacity = '0';
        el.style.transform = 'translate3d(0, 28px, 0) scale(0.985)';
      }
    });

    riseIo = new IntersectionObserver(
      (entries) => {
        const currentVh = window.innerHeight || 800;
        let batchIndex = 0;
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          if (revealedSet.has(el)) return;
          if (entry.isIntersecting || entry.boundingClientRect.top < currentVh * 0.92) {
            revealRiseEl(el, batchIndex * 70);
            batchIndex += 1;
            riseIo?.unobserve(el);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
    );

    canvaRiseEls.forEach((el) => {
      if (!revealedSet.has(el)) {
        riseIo?.observe(el);
      }
    });
  }

  return () => {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    window.removeEventListener('scroll', scheduleUpdate);
    window.removeEventListener('resize', scheduleUpdate);
    io?.disconnect();
    riseIo?.disconnect();

    animatedScrollEls.forEach((el) => {
      el.style.transform = '';
      el.style.transformOrigin = '';
      el.style.opacity = '';
    });

    revealEls.forEach((el) => {
      el.style.transition = '';
      el.style.opacity = '';
      el.style.transform = '';
    });

    canvaRiseEls.forEach((el) => {
      el.style.transition = '';
      el.style.transitionDelay = '';
      el.style.opacity = '';
      el.style.transform = '';
    });
  };
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function easeOutQuad(t: number): number {
  return 1 - (1 - t) * (1 - t);
}

/**
 * Lightweight, zero-GSAP mobile/tablet (< 1024px) scroll & reveal controller.
 * Keeps the hero section scrolling naturally with zero sticky-dive distortion
 * or address-bar height jumps, while preserving the scroll-cue fade, campus
 * parallax, and IntersectionObserver section reveals.
 */
export function initMobileHomeTimeline(root: HTMLElement): () => void {
  const scrollCue = root.querySelector<HTMLElement>('[data-scroll-cue]');
  const realmEl = root.querySelector<HTMLElement>('[data-chapter="realm"]');
  const campusStrip = root.querySelector<HTMLElement>('[data-campus-strip]');
  const revealEls = Array.from(root.querySelectorAll<HTMLElement>('[data-mobile-reveal]'));

  const animatedScrollEls = [scrollCue, campusStrip].filter(
    (el): el is HTMLElement => el !== null,
  );

  let rafId = 0;

  const updateScrollEffects = () => {
    rafId = 0;
    const vh = window.innerHeight || 800;

    if (scrollCue) {
      const p = easeOutQuad(clamp01(window.scrollY / 120));
      scrollCue.style.transform = `translate3d(0, ${(6 * p).toFixed(2)}px, 0)`;
      scrollCue.style.opacity = String(Number((1 - p).toFixed(3)));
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
    });

    revealEls.forEach((el) => {
      el.style.transition = '';
      el.style.opacity = '';
      el.style.transform = '';
    });
  };
}

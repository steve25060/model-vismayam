import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export function initHomeTimeline(root: HTMLElement): () => void {
  const ctx = gsap.context(() => {
    const mm = gsap.matchMedia();

    // Desktop/Laptop (>= 1024px): Pinned 3D awakening portal + parallax + spotlight depth
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const portalEl = root.querySelector<HTMLElement>('[data-chapter="portal"]');
      let detachPortalPointer: (() => void) | undefined;

      if (portalEl) {
        const portal3d = portalEl.querySelector<HTMLElement>('[data-portal-3d]');
        const portalCore = portalEl.querySelector<HTMLElement>('[data-valay-core]');

        if (portal3d && window.matchMedia('(pointer: fine)').matches) {
          gsap.set(portal3d, { transformPerspective: 1000 });
          const rotX = gsap.quickTo(portal3d, 'rotationX', { duration: 0.45, ease: 'power3.out' });
          const rotY = gsap.quickTo(portal3d, 'rotationY', { duration: 0.45, ease: 'power3.out' });
          const coreX = portalCore
            ? gsap.quickTo(portalCore, 'x', { duration: 0.45, ease: 'power3.out' })
            : null;
          const coreY = portalCore
            ? gsap.quickTo(portalCore, 'y', { duration: 0.45, ease: 'power3.out' })
            : null;

          let cachedRect = portalEl.getBoundingClientRect();
          const refreshRect = () => {
            cachedRect = portalEl.getBoundingClientRect();
          };

          const onMove = (e: PointerEvent) => {
            const nx = ((e.clientX - cachedRect.left) / Math.max(1, cachedRect.width) - 0.5) * 2;
            const ny = ((e.clientY - cachedRect.top) / Math.max(1, cachedRect.height) - 0.5) * 2;
            rotY(nx * 7);
            rotX(-ny * 6);
            coreX?.(nx * 10);
            coreY?.(ny * 8);
          };

          const onLeave = () => {
            rotX(0);
            rotY(0);
            coreX?.(0);
            coreY?.(0);
          };

          portalEl.addEventListener('pointerenter', refreshRect, { passive: true });
          portalEl.addEventListener('pointermove', onMove, { passive: true });
          portalEl.addEventListener('pointerleave', onLeave, { passive: true });
          window.addEventListener('resize', refreshRect, { passive: true });
          detachPortalPointer = () => {
            portalEl.removeEventListener('pointerenter', refreshRect);
            portalEl.removeEventListener('pointermove', onMove);
            portalEl.removeEventListener('pointerleave', onLeave);
            window.removeEventListener('resize', refreshRect);
          };
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: portalEl,
            start: 'top 68px',
            end: '+=85%',
            pin: true,
            scrub: 0.35,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: 2,
          },
        });

        tl.to(
          '[data-hero-vines]',
          {
            scale: 1.08,
            opacity: 0.35,
            ease: 'none',
            duration: 1,
          },
          0,
        )
          .to(
            '[data-valay-ring]',
            {
              rotate: 180,
              scale: 1.28,
              force3D: true,
              transformOrigin: '50% 50%',
              ease: 'none',
              duration: 1,
            },
            0,
          )
          .to(
            '[data-valay-core]',
            {
              scale: 1.14,
              opacity: 0.15,
              force3D: true,
              ease: 'power1.in',
              duration: 1,
            },
            0,
          )
          .to(
            '[data-hero-title]',
            {
              y: -48,
              opacity: 0,
              ease: 'power1.out',
              duration: 0.65,
            },
            0,
          )
          .to(
            '[data-hero-actions]',
            {
              y: 40,
              opacity: 0.15,
              force3D: true,
              ease: 'power1.out',
              duration: 0.85,
            },
            0,
          )
          .to(
            '[data-scroll-cue]',
            {
              opacity: 0,
              y: 8,
              force3D: true,
              ease: 'power1.out',
              duration: 0.3,
            },
            0,
          );
      }

      const realmEl = root.querySelector<HTMLElement>('[data-chapter="realm"]');
      if (realmEl) {
        const riseItems = realmEl.querySelectorAll<HTMLElement>('[data-canva-rise]');
        riseItems.forEach((item, index) => {
          gsap.fromTo(
            item,
            { y: 26, opacity: 0, scale: 0.985 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.58,
              delay: index < 3 ? index * 0.06 : 0,
              force3D: true,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: item,
                start: 'top 88%',
                toggleActions: 'play none none none',
              },
            },
          );
        });

        gsap.fromTo(
          '[data-campus-strip]',
          { opacity: 0.2, scale: 0.97 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.55,
            force3D: true,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '[data-campus-strip]',
              start: 'top 90%',
              end: 'bottom 10%',
              toggleActions: 'play none none none',
            },
          },
        );

        gsap.fromTo(
          '[data-campus-strip]',
          { y: 20 },
          {
            y: -14,
            force3D: true,
            ease: 'none',
            scrollTrigger: {
              trigger: realmEl,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.75,
            },
          },
        );
      }

      const countdownDeck = root.querySelector<HTMLElement>('[data-countdown-deck]');
      if (countdownDeck) {
        gsap.fromTo(
          countdownDeck,
          { opacity: 0, scale: 0.96, y: 24 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.54,
            force3D: true,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: countdownDeck,
              start: 'top 88%',
              end: 'bottom 10%',
              toggleActions: 'play none none none',
            },
          },
        );
      }

      root.querySelectorAll<HTMLElement>('[data-reveal-block]:not([data-countdown-deck])').forEach((block) => {
        gsap.fromTo(
          block,
          { opacity: 0, y: 22, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.52,
            force3D: true,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: block,
              start: 'top 90%',
              end: 'bottom 6%',
              toggleActions: 'play none none none',
            },
          },
        );
      });

      return () => {
        detachPortalPointer?.();
      };
    });

  }, root);

  const onLoadRefresh = () => ScrollTrigger.refresh();
  window.addEventListener('load', onLoadRefresh, { once: true });
  const timerId = window.setTimeout(() => ScrollTrigger.refresh(), 350);

  return () => {
    window.clearTimeout(timerId);
    window.removeEventListener('load', onLoadRefresh);
    ctx.revert();
  };
}

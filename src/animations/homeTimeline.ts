import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export function initHomeTimeline(root: HTMLElement): () => void {
  const ctx = gsap.context(() => {
    const mm = gsap.matchMedia();

    // Desktop (>= 1024px with fine mouse pointer): Pinned 3D awakening portal + parallax + spotlight depth
    mm.add('(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const portalEl = root.querySelector<HTMLElement>('[data-chapter="portal"]');
      let detachPortalPointer: (() => void) | undefined;

      if (portalEl) {
        const portal3d = portalEl.querySelector<HTMLElement>('[data-portal-3d]');
        const portalCore = portalEl.querySelector<HTMLElement>('[data-valay-core]');

        if (portal3d) {
          gsap.set(portal3d, { transformPerspective: 1000 });
          const rotX = gsap.quickTo(portal3d, 'rotationX', { duration: 0.45, ease: 'power3.out' });
          const rotY = gsap.quickTo(portal3d, 'rotationY', { duration: 0.45, ease: 'power3.out' });
          const coreX = portalCore
            ? gsap.quickTo(portalCore, 'x', { duration: 0.45, ease: 'power3.out' })
            : null;
          const coreY = portalCore
            ? gsap.quickTo(portalCore, 'y', { duration: 0.45, ease: 'power3.out' })
            : null;

          const onMove = (e: PointerEvent) => {
            const rect = portalEl.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
            const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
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

          portalEl.addEventListener('pointermove', onMove, { passive: true });
          portalEl.addEventListener('pointerleave', onLeave, { passive: true });
          detachPortalPointer = () => {
            portalEl.removeEventListener('pointermove', onMove);
            portalEl.removeEventListener('pointerleave', onLeave);
          };
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: portalEl,
            start: 'top 64px',
            end: '+=125%',
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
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
              scale: 1.7,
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
          );
      }

      const realmEl = root.querySelector<HTMLElement>('[data-chapter="realm"]');
      if (realmEl) {
        gsap.fromTo(
          '[data-wipe-band]',
          { x: -36, opacity: 0.85 },
          {
            x: 36,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: realmEl,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          },
        );

        gsap.fromTo(
          '[data-campus-strip]',
          { y: 28, scale: 0.96 },
          {
            y: -18,
            scale: 1.02,
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-campus-strip]',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          },
        );

        gsap.fromTo(
          '[data-realm-copy]',
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: realmEl,
              start: 'top 78%',
              once: true,
            },
          },
        );
      }

      const spotlightCards = root.querySelectorAll<HTMLElement>('[data-spotlight-card]');
      if (spotlightCards.length > 0) {
        gsap.fromTo(
          spotlightCards,
          { y: 24, scale: 0.97 },
          {
            y: 0,
            scale: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '[data-chapter="spotlight"]',
              start: 'top 82%',
              once: true,
            },
          },
        );
      }

      root.querySelectorAll<HTMLElement>('[data-reveal-block]').forEach((block) => {
        gsap.fromTo(
          block,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: block,
              start: 'top 86%',
              once: true,
            },
          },
        );
      });

      return () => {
        detachPortalPointer?.();
      };
    });

    // Mobile & Touch Tablets (< 1024px): Dramatic sticky portal expansion + scrubbed parallax + leak-proof reveals
    mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
      const portalEl = root.querySelector<HTMLElement>('[data-chapter="portal"]');
      const portalTrack = root.querySelector<HTMLElement>('[data-portal-track]') || portalEl;
      if (portalEl && portalTrack) {
        const isTallMobile = window.innerHeight > 500;
        const portalTl = gsap.timeline({
          scrollTrigger: {
            trigger: portalTrack,
            start: 'top 59px',
            end: isTallMobile ? 'bottom 88%' : 'bottom top',
            scrub: 0.25,
            invalidateOnRefresh: true,
          },
        });

        portalTl
          .to(
            '[data-hero-title]',
            {
              y: -44,
              opacity: 0,
              ease: 'power2.out',
              duration: 0.36,
            },
            0,
          )
          .to(
            '[data-valay-ring]',
            {
              rotate: 180,
              scale: isTallMobile ? 1.95 : 1.18,
              transformOrigin: '50% 50%',
              ease: 'none',
              duration: 1,
            },
            0,
          )
          .to(
            '[data-valay-core]',
            {
              scale: isTallMobile ? 1.28 : 1.05,
              opacity: isTallMobile ? 0 : 0.75,
              transformOrigin: '50% 50%',
              ease: 'power2.in',
              duration: 0.9,
            },
            0,
          )
          .to(
            '[data-hero-vines]',
            {
              scale: 1.1,
              opacity: isTallMobile ? 0.35 : 0.65,
              ease: 'none',
              duration: 1,
            },
            0,
          );
      }

      const realmEl = root.querySelector<HTMLElement>('[data-chapter="realm"]');
      if (realmEl) {
        gsap.fromTo(
          '[data-wipe-band]',
          { x: -18 },
          {
            x: 18,
            ease: 'none',
            scrollTrigger: {
              trigger: realmEl,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.35,
            },
          },
        );

        gsap.fromTo(
          '[data-campus-strip]',
          { y: 14, scale: 0.96 },
          {
            y: -10,
            scale: 1.02,
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-campus-strip]',
              start: 'top 95%',
              end: 'center center',
              scrub: 0.4,
            },
          },
        );
      }

      const revealEls = Array.from(root.querySelectorAll<HTMLElement>('[data-mobile-reveal]'));
      if (revealEls.length > 0) {
        const revealedSet = new WeakSet<HTMLElement>();
        const revealEl = (el: HTMLElement) => {
          if (revealedSet.has(el)) return;
          revealedSet.add(el);
          gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 0.28,
            ease: 'power2.out',
            overwrite: true,
          });
        };

        revealEls.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 1.05) {
            revealedSet.add(el);
            gsap.set(el, { opacity: 1, y: 0 });
          } else {
            gsap.set(el, { opacity: 0, y: 14 });
          }
        });

        const sweepReveals = () => {
          const cutoff = window.innerHeight * 1.06;
          revealEls.forEach((el) => {
            if (!revealedSet.has(el) && el.getBoundingClientRect().top <= cutoff) {
              revealEl(el);
            }
          });
        };

        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                revealEl(entry.target as HTMLElement);
              }
            });
            sweepReveals();
          },
          { rootMargin: '120px 0px 80px 0px', threshold: 0.01 },
        );

        revealEls.forEach((el) => {
          if (!revealedSet.has(el)) io.observe(el);
        });

        window.addEventListener('scroll', sweepReveals, { passive: true });
        return () => {
          io.disconnect();
          window.removeEventListener('scroll', sweepReveals);
        };
      }
      return undefined;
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

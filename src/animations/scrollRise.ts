/**
 * Site-wide, zero-dependency scroll-triggered rise-and-fade controller.
 *
 * Animates every `[data-canva-rise]` element plus key section headers across
 * Homepage, Committees & Realms, Fest Countdown & Planner, Schedule Timeline,
 * Campus Directions, and subpages—identically on mobile and desktop.
 *
 * Handles lazily mounted Suspense routes via a lightweight MutationObserver,
 * respects `prefers-reduced-motion`, and locks each element at opacity: 1
 * once revealed.
 */
const RISE_SELECTOR = [
  '[data-canva-rise]',
  // Committees & Realms (Homepage & /committees)
  '[data-chapter="six-realms"] .realm-header .min-w-0 > *',
  '[data-chapter="six-realms"] .realm-header .flex-wrap',
  // Fest Countdown & Planner (Homepage)
  '[data-countdown-deck] .lg\\:col-span-7 > *',
  // Schedule Timeline header & status bar (Homepage & /schedule)
  '#schedule > div:first-child > *',
  '#schedule > div:nth-child(2)',
  // Campus Directions & Contacts (Homepage)
  '[data-chapter="footer-realm"] > div > div:first-child > div:first-child > *',
  '[data-chapter="footer-realm"] > div > div:first-child > div:last-child',
  '[data-chapter="footer-realm"] > div > div:nth-child(2)',
  // Subpage headers (Events, Rules, FAQ, Contact, Gallery)
  'main#main-content > div.border-b h1',
  'main#main-content > div.border-b > p',
  'main#main-content > div.border-b > span',
  'main#main-content > div.border-b > div > p',
  'main#main-content > div.border-b > div > span',
  'main#main-content > div.border-b > div > div:first-child > *',
  // Subpage section headers
  'section[aria-labelledby="official-photos-heading"] > div:first-child > div:first-child > *',
  'section[aria-labelledby="core-council-heading"] > div:first-child > *',
].join(', ');

export function initScrollRise(root: ParentNode = document): () => void {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const observedSet = new WeakSet<HTMLElement>();
  const revealedSet = new WeakSet<HTMLElement>();
  const managedEls = new Set<HTMLElement>();
  const rafIds = new Set<number>();

  const revealEl = (el: HTMLElement, delayMs: number, immediate = false) => {
    if (revealedSet.has(el)) return;
    revealedSet.add(el);
    if (immediate || prefersReduced) {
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

  let io: IntersectionObserver | undefined;
  if (!prefersReduced && typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      (entries) => {
        const currentVh = window.innerHeight || 800;
        let batchIndex = 0;
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          if (revealedSet.has(el)) return;
          if (entry.isIntersecting || entry.boundingClientRect.top < currentVh * 0.92) {
            revealEl(el, Math.min(batchIndex, 4) * 70);
            batchIndex += 1;
            io?.unobserve(el);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
    );
  }

  const registerElements = (els: HTMLElement[]) => {
    if (els.length === 0) return;
    const vh = window.innerHeight || 800;
    const inViewBatch: HTMLElement[] = [];

    els.forEach((el) => {
      if (observedSet.has(el)) return;
      observedSet.add(el);
      managedEls.add(el);

      if (prefersReduced || !io) {
        revealEl(el, 0, true);
        return;
      }

      const r = el.getBoundingClientRect();
      // Already scrolled past above viewport (e.g. back navigation) -> instant
      if (r.bottom <= 0) {
        revealEl(el, 0, true);
        return;
      }

      // Prime initial hidden state
      el.style.transition = 'none';
      el.style.opacity = '0';
      el.style.transform = 'translate3d(0, 26px, 0) scale(0.985)';

      if (r.top < vh * 0.94) {
        inViewBatch.push(el);
      } else {
        io?.observe(el);
      }
    });

    if (inViewBatch.length > 0) {
      const outerId = window.requestAnimationFrame(() => {
        rafIds.delete(outerId);
        const innerId = window.requestAnimationFrame(() => {
          rafIds.delete(innerId);
          inViewBatch.forEach((el, idx) => {
            revealEl(el, Math.min(idx, 4) * 65);
          });
        });
        rafIds.add(innerId);
      });
      rafIds.add(outerId);
    }
  };

  const scan = (container: ParentNode) => {
    const found = Array.from(container.querySelectorAll<HTMLElement>(RISE_SELECTOR));
    registerElements(found);
  };

  scan(root);

  let mo: MutationObserver | undefined;
  let scanScheduled = false;
  if (typeof MutationObserver !== 'undefined') {
    const targetNode =
      root instanceof Document ? root.body : root instanceof HTMLElement ? root : null;
    if (targetNode) {
      mo = new MutationObserver(() => {
        if (scanScheduled) return;
        scanScheduled = true;
        const id = window.requestAnimationFrame(() => {
          rafIds.delete(id);
          scanScheduled = false;
          scan(root);
        });
        rafIds.add(id);
      });
      mo.observe(targetNode, { childList: true, subtree: true });
    }
  }

  return () => {
    rafIds.forEach((id) => window.cancelAnimationFrame(id));
    rafIds.clear();
    io?.disconnect();
    mo?.disconnect();
    managedEls.forEach((el) => {
      el.style.transition = '';
      el.style.transitionDelay = '';
      el.style.opacity = '';
      el.style.transform = '';
    });
    managedEls.clear();
  };
}

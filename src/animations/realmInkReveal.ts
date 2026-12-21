function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function easeOutCubic(t: number): number {
  const inv = 1 - t;
  return 1 - inv * inv * inv;
}

function rangeProgress(progress: number, start: number, end: number): number {
  return easeOutCubic(clamp01((progress - start) / Math.max(0.0001, end - start)));
}

/**
 * Scroll-scrubbed editorial reveal for the "A Legacy of Wonder Since 1989" card.
 * Smoothly glides the badge, heading, celestial divider, and action buttons into
 * view while progressively illuminating every word in both paragraphs as the user
 * scrolls on mobile or desktop. Zero external dependencies.
 */
export function initRealmInkReveal(root: HTMLElement): () => void {
  const realmCopy = root.querySelector<HTMLElement>('[data-realm-copy]');
  if (!realmCopy) return () => {};

  const badge = realmCopy.querySelector<HTMLElement>('[data-realm-badge]');
  const heading = realmCopy.querySelector<HTMLElement>('[data-realm-heading]');
  const ruleLines = Array.from(realmCopy.querySelectorAll<HTMLElement>('[data-ink-rule-line]'));
  const ruleSpark = realmCopy.querySelector<HTMLElement>('[data-ink-spark]');
  const paragraphs = Array.from(realmCopy.querySelectorAll<HTMLElement>('[data-ink-paragraph]'));
  const actions = realmCopy.querySelector<HTMLElement>('[data-realm-actions]');
  const words = Array.from(realmCopy.querySelectorAll<HTMLElement>('[data-ink-word]'));

  const resetEls: HTMLElement[] = [
    ...(badge ? [badge] : []),
    ...(heading ? [heading] : []),
    ...ruleLines,
    ...(ruleSpark ? [ruleSpark] : []),
    ...paragraphs,
    ...(actions ? [actions] : []),
    ...words,
  ];

  let rafId = 0;

  const update = () => {
    rafId = 0;
    const vh = window.innerHeight || 800;
    const rect = realmCopy.getBoundingClientRect();

    const startTop = vh * 0.9;
    const endTop = vh * 0.14;
    const progress = clamp01((startTop - rect.top) / Math.max(1, startTop - endTop));

    if (badge) {
      const p = rangeProgress(progress, 0.0, 0.18);
      badge.style.opacity = p.toFixed(3);
      badge.style.transform = `translate3d(0, ${(16 * (1 - p)).toFixed(2)}px, 0) scale(${(0.95 + 0.05 * p).toFixed(4)})`;
    }

    if (heading) {
      const p = rangeProgress(progress, 0.05, 0.25);
      heading.style.opacity = p.toFixed(3);
      heading.style.transform = `translate3d(0, ${(22 * (1 - p)).toFixed(2)}px, 0)`;
    }

    if (ruleLines.length > 0) {
      const p = rangeProgress(progress, 0.12, 0.3);
      ruleLines.forEach((line) => {
        line.style.transform = `scaleX(${p.toFixed(4)})`;
        line.style.opacity = p.toFixed(3);
      });
    }

    if (ruleSpark) {
      const p = rangeProgress(progress, 0.14, 0.32);
      ruleSpark.style.opacity = p.toFixed(3);
      ruleSpark.style.transform = `scale(${(0.4 + 0.6 * p).toFixed(4)}) rotate(${((1 - p) * -45).toFixed(2)}deg)`;
    }

    const p1 = paragraphs[0];
    if (p1) {
      const p = rangeProgress(progress, 0.14, 0.34);
      p1.style.transform = `translate3d(0, ${(12 * (1 - p)).toFixed(2)}px, 0)`;
    }

    const p2 = paragraphs[1];
    if (p2) {
      const p = rangeProgress(progress, 0.46, 0.66);
      p2.style.transform = `translate3d(0, ${(12 * (1 - p)).toFixed(2)}px, 0)`;
    }

    if (words.length > 0) {
      const scrubStart = 0.16;
      const scrubEnd = 0.9;
      const span = scrubEnd - scrubStart;
      const wordWindow = 0.09;
      const count = Math.max(1, words.length - 1);

      words.forEach((word, index) => {
        const wStart = scrubStart + (index / count) * (span - wordWindow);
        const t = clamp01((progress - wStart) / wordWindow);
        const opacity = 0.2 + 0.8 * t;
        word.style.opacity = opacity.toFixed(3);
      });
    }

    if (actions) {
      const p = rangeProgress(progress, 0.78, 0.98);
      actions.style.opacity = p.toFixed(3);
      actions.style.transform = `translate3d(0, ${(18 * (1 - p)).toFixed(2)}px, 0)`;
    }
  };

  const scheduleUpdate = () => {
    if (rafId !== 0) return;
    rafId = window.requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });

  return () => {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    window.removeEventListener('scroll', scheduleUpdate);
    window.removeEventListener('resize', scheduleUpdate);

    resetEls.forEach((el) => {
      el.style.opacity = '';
      el.style.transform = '';
    });
  };
}

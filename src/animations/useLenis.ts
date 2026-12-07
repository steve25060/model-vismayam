import { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Keeps native OS / trackpad scroll responsiveness at 1:1 zero latency
 * while syncing GSAP ScrollTrigger on window scroll events.
 */
export function useLenis(active = true) {
  useEffect(() => {
    if (!active) return;
    const onScroll = () => ScrollTrigger.update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [active]);
}

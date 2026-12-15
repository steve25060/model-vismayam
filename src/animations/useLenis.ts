/**
 * Native OS / touch scroll runs at 1:1 zero latency and GSAP ScrollTrigger
 * already manages its own scroll/RAF synchronization internally.
 */
export function useLenis(_active = true) {
  // Intentionally a no-op to avoid redundant synchronous ScrollTrigger.update() calls on every scroll tick
}

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';

export function ScrollProgressBar() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothScaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: prefersReduced ? scrollYProgress : smoothScaleX }}
      className="h-[2.5px] w-full origin-left bg-gradient-to-r from-gold via-navy to-terracotta transform-gpu"
    />
  );
}

interface PageRevealProps {
  children: ReactNode;
  className?: string;
}

export function PageReveal({ children, className = '' }: PageRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0.7 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerRevealProps {
  children: ReactNode;
  index?: number;
  immediate?: boolean;
  className?: string;
}

export function StaggerReveal({
  children,
  index = 0,
  immediate = false,
  className = '',
}: StaggerRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(immediate);

  useEffect(() => {
    const el = ref.current;
    if (!el || revealed || immediate) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const id = window.requestAnimationFrame(() => setRevealed(true));
      return () => window.cancelAnimationFrame(id);
    }

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight * 0.94)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
    };
  }, [revealed, immediate]);

  const isRevealed = immediate || revealed;
  const delayMs = immediate ? 0 : Math.min(index % 3, 2) * 65;

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: isRevealed ? `${delayMs}ms` : '0ms',
      }}
      className={`transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:transform-none ${
        isRevealed ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-6 scale-[0.985] opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

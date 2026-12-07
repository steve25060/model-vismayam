import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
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
    if (!el || revealed) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const id = window.requestAnimationFrame(() => setRevealed(true));
      return () => window.cancelAnimationFrame(id);
    }

    const revealIfReady = () => {
      const rect = el.getBoundingClientRect();
      // Reveal when entering viewport OR already passed above during a fast swipe
      if (rect.top <= window.innerHeight * 1.05) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    const rafId = window.requestAnimationFrame(() => {
      revealIfReady();
    });

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting || revealIfReady()) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { rootMargin: '100px 0px 80px 0px', threshold: 0.01 },
    );
    io.observe(el);

    const onScroll = () => {
      if (revealIfReady()) {
        window.removeEventListener('scroll', onScroll);
        io.disconnect();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, [revealed]);

  const isRevealed = immediate || revealed;
  const delayMs = immediate ? 0 : Math.min(index % 3, 2) * 24;

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: isRevealed ? `${delayMs}ms` : '0ms',
      }}
      className={`transition-[opacity,transform] duration-150 ease-out ${
        isRevealed ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

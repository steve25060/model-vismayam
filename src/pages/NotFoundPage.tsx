import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Compass } from 'lucide-react';
import { PageReveal } from '../components/MotionPrimitives';

export function NotFoundPage() {
  return (
    <PageReveal className="flex flex-1 flex-col">
      <main id="main-content" tabIndex={-1} className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <motion.div
          aria-hidden="true"
          animate={{ rotate: [0, 12, -10, 0] }}
          transition={{ duration: 7, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
          className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-gold bg-parchment-elevated shadow-parchment"
        >
          <Compass className="h-9 w-9 text-gold-text" aria-hidden="true" />
        </motion.div>
        <p className="mt-5 font-display text-xs font-bold uppercase tracking-[0.2em] text-terracotta">
          404 · Uncharted Realm
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-navy">
          This Portal Leads Elsewhere
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-navy/80">
          The page you requested does not exist inside Model Vismayam 2027. Return to our live events directory or main portal.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/events/"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated transition-transform hover:-translate-y-0.5 hover:bg-navy-hover"
          >
            Browse All Events
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-gold bg-parchment-elevated px-5 py-2.5 text-sm font-semibold text-navy transition-transform hover:-translate-y-0.5 hover:bg-parchment-subtle"
          >
            Back to Portal
          </Link>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-semibold text-gold-text">
          <Link to="/committees/" className="inline-flex min-h-[36px] items-center hover:text-navy hover:underline">
            Committees
          </Link>
          <span aria-hidden="true">·</span>
          <Link to="/schedule/" className="inline-flex min-h-[36px] items-center hover:text-navy hover:underline">
            Schedule
          </Link>
          <span aria-hidden="true">·</span>
          <Link to="/rules/" className="inline-flex min-h-[36px] items-center hover:text-navy hover:underline">
            Rules
          </Link>
          <span aria-hidden="true">·</span>
          <Link to="/contact/" className="inline-flex min-h-[36px] items-center hover:text-navy hover:underline">
            Contact
          </Link>
        </div>
      </main>
    </PageReveal>
  );
}

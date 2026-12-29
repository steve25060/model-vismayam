import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { PageReveal } from '../components/MotionPrimitives';
import { ADMIN_CREDIT } from '../config/admin';

export function AdminPage() {
  const [revealed, setRevealed] = useState(false);

  return (
    <PageReveal>
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex min-h-[70vh] max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center"
      >
        <section className="w-full rounded-3xl border border-gold/55 bg-parchment-card p-8 shadow-parchment sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/50 bg-parchment-subtle text-navy shadow-sm">
            {revealed ? (
              <ShieldCheck className="h-7 w-7 text-sage" aria-hidden="true" />
            ) : (
              <Lock className="h-7 w-7 text-gold-text" aria-hidden="true" />
            )}
          </div>

          <h1 className="mt-5 font-display text-2xl font-extrabold tracking-wide text-navy sm:text-3xl">
            Admin Portal
          </h1>

          {!revealed ? (
            <>
              <p className="mt-2 text-sm text-navy/80">
                Authorized access for Model Vismayam 2027 administration.
              </p>
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-bold text-parchment-elevated shadow-sm transition-all hover:-translate-y-0.5 hover:bg-navy-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <Lock className="h-4 w-4 text-gold-soft" aria-hidden="true" />
                Click here to login
              </button>
            </>
          ) : (
            <div
              role="status"
              aria-live="polite"
              className="mt-6 rounded-2xl border border-gold/50 bg-parchment-elevated px-5 py-5 shadow-sm"
            >
              <p className="font-display text-base font-bold leading-relaxed text-navy sm:text-lg">
                {ADMIN_CREDIT}
              </p>
            </div>
          )}

          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-gold-text transition-colors hover:text-navy"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Model Vismayam 2027
            </Link>
          </div>
        </section>
      </main>
    </PageReveal>
  );
}

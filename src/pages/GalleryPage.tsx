import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  History,
  Mail,
  Phone,
  X,
  ZoomIn,
} from 'lucide-react';
import { PageReveal } from '../components/MotionPrimitives';
import { OFFICIAL_BRANDING } from '../lib/branding';

import {
  ARCHIVE_CATEGORIES,
  GALLERY_BASE,
  OFFICIAL_ARCHIVE_PHOTOS,
  type GalleryCategory,
} from '../data/galleryPhotos';

export function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<GalleryCategory, number> = {
      All: OFFICIAL_ARCHIVE_PHOTOS.length,
      'Campus & Honours': 0,
      Inauguration: 0,
      'Stage & Cultural': 0,
      'Mystery & Strategy': 0,
      'Desks & Podium': 0,
    };
    for (const p of OFFICIAL_ARCHIVE_PHOTOS) {
      counts[p.category] += 1;
    }
    return counts;
  }, []);

  const filteredPhotos = useMemo(() => {
    if (selectedCategory === 'All') return OFFICIAL_ARCHIVE_PHOTOS;
    return OFFICIAL_ARCHIVE_PHOTOS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const activePhoto =
    lightboxIndex !== null && filteredPhotos[lightboxIndex] ? filteredPhotos[lightboxIndex] : null;
  const isLightboxOpen = lightboxIndex !== null;

  const openLightbox = (idx: number, trigger: HTMLButtonElement) => {
    lastTriggerRef.current = trigger;
    setLightboxIndex(idx);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  useEffect(() => {
    if (!isLightboxOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Mark sibling landmark regions inert while modal lightbox is open
    const inertTargets: HTMLElement[] = [];
    const headerEl = document.querySelector<HTMLElement>('header');
    const footerEl = document.querySelector<HTMLElement>('footer');
    for (const el of [headerEl, footerEl]) {
      if (el && !el.inert) {
        el.inert = true;
        inertTargets.push(el);
      }
    }

    const focusRafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length,
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredPhotos.length) % filteredPhotos.length,
        );
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        const insideDialog = active instanceof Node && dialogRef.current.contains(active);
        if (!insideDialog) {
          e.preventDefault();
          (e.shiftKey ? last : first)?.focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusRafId);
      document.body.style.overflow = prevOverflow;
      for (const el of inertTargets) {
        el.inert = false;
      }
      window.removeEventListener('keydown', onKeyDown);
      if (lastTriggerRef.current?.isConnected) {
        lastTriggerRef.current.focus();
      }
    };
  }, [isLightboxOpen, filteredPhotos.length]);

  const handleCategoryChange = (cat: GalleryCategory) => {
    setSelectedCategory(cat);
    setLightboxIndex(null);
  };

  return (
    <PageReveal>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        {/* Hero Header + Official Institution Crest */}
        <div className="border-b border-parchment-hairline pb-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-parchment-elevated px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-text">
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                Official Archive · Album #252
              </span>
              <h1 className="mt-3 font-display text-3xl font-bold text-navy sm:text-4xl">
                A Legacy of Wonder Since 1989
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-navy/85">
                Authentic campus photography, inauguration rituals, stage showcases, and victory podium moments from{' '}
                <strong>{OFFICIAL_BRANDING.trustAndCollege}</strong> — leading up to{' '}
                <strong className="font-devanagari-clean text-terracotta">
                  Vismayam {OFFICIAL_BRANDING.themeDevanagari} 2027
                </strong>
                .
              </p>
            </div>

            {/* Official College Crest Card from model-college.edu.in */}
            <div className="flex flex-col gap-3 rounded-2xl border border-gold/45 bg-parchment-elevated p-4 shadow-parchment sm:max-w-sm">
              <div className="flex items-center justify-center rounded-xl border border-gold/30 bg-parchment-card px-3 py-2">
                <img
                  src={`${GALLERY_BASE}/model-college-emblem.webp`}
                  alt="Keraleeya Samajam Dombivli's Model College (Empowered Autonomous) Official Emblem"
                  width={527}
                  height={120}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="h-11 w-auto object-contain"
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-navy/85">
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-navy">
                  <Phone className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                  {OFFICIAL_BRANDING.collegePortal.phonePrimary}
                </span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <Mail className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                  {OFFICIAL_BRANDING.collegePortal.email}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={OFFICIAL_BRANDING.collegePortal.galleryAlbumUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-navy px-3.5 py-2 text-xs font-semibold text-parchment-elevated hover:bg-navy-hover"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-gold-soft" aria-hidden="true" />
                  Official Album #252
                </a>
                <a
                  href={OFFICIAL_BRANDING.collegePortal.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-gold bg-parchment px-3.5 py-2 text-xs font-semibold text-navy hover:bg-parchment-subtle"
                >
                  College Portal
                  <ExternalLink className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Curated Past-Edition Photos from Official Website */}
        <section aria-labelledby="official-photos-heading" className="mt-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-gold-text">
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                model-college.edu.in · {OFFICIAL_ARCHIVE_PHOTOS.length} Curated Frames
              </span>
              <h2 id="official-photos-heading" className="mt-1.5 font-display text-2xl font-bold text-navy sm:text-3xl">
                Official Edition Highlights
              </h2>
            </div>

            <span aria-live="polite" className="font-mono text-xs font-semibold text-navy/75 tabular-nums">
              Showing {filteredPhotos.length} of {OFFICIAL_ARCHIVE_PHOTOS.length} photos · Click any frame to enlarge
            </span>
          </div>

          {/* Instant Category Filters (zero fade washout) */}
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Gallery category filter">
            {ARCHIVE_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleCategoryChange(cat)}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    active
                      ? 'border-navy bg-navy text-parchment-elevated shadow-sm'
                      : 'border-gold/45 bg-parchment-elevated text-navy hover:bg-parchment-subtle'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] tabular-nums ${
                      active ? 'bg-gold/25 text-gold-soft' : 'bg-parchment-sand text-gold-text'
                    }`}
                  >
                    {categoryCounts[cat]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Masonry Grid preserving exact native aspect ratios with zero cropped heads */}
          <div className="mt-6 columns-1 gap-5 sm:columns-2 lg:columns-3">
            {filteredPhotos.map((photo, idx) => (
              <figure
                key={photo.id}
                className="mb-5 break-inside-avoid overflow-hidden rounded-2xl border border-parchment-hairline bg-parchment-card shadow-parchment transition-colors hover:border-gold"
              >
                <button
                  type="button"
                  onClick={(e) => openLightbox(idx, e.currentTarget)}
                  aria-label={`Open full view of ${photo.title}`}
                  className="group relative block w-full overflow-hidden bg-parchment-sand text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <img
                    src={photo.src}
                    alt={`${photo.title} — ${photo.caption}`}
                    width={photo.width}
                    height={photo.height}
                    loading={idx < 3 ? 'eager' : 'lazy'}
                    fetchPriority={idx < 3 ? 'high' : 'auto'}
                    decoding="async"
                    className="h-auto w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="pointer-events-none absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-navy/85 text-parchment-elevated opacity-90 shadow-sm transition-opacity group-hover:opacity-100">
                    <ZoomIn className="h-4 w-4 text-gold-soft" aria-hidden="true" />
                  </span>
                </button>
                <figcaption className="p-4">
                  <span className="inline-flex rounded-full border border-gold/40 bg-parchment-sand px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-gold-text">
                    {photo.category}
                  </span>
                  <h3 className="mt-2 font-display text-base font-bold text-navy">{photo.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-navy/80">{photo.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Accessible Photo Lightbox */}
        <AnimatePresence>
          {activePhoto && lightboxIndex !== null && (
            <motion.div
              key="gallery-lightbox"
              role="dialog"
              aria-modal="true"
              aria-label={activePhoto.title}
              onClick={closeLightbox}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-navy-ink/95 p-4 backdrop-blur-sm"
            >
              <motion.div
                ref={dialogRef}
                onClick={(e) => e.stopPropagation()}
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-gold/40 bg-navy p-4 text-parchment-elevated shadow-2xl sm:p-6"
              >
              <div className="flex items-center justify-between gap-3 pb-3">
                <div className="min-w-0">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-gold-soft tabular-nums">
                    {activePhoto.category} · {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                    {String(filteredPhotos.length).padStart(2, '0')}
                  </span>
                  <h3 className="font-display text-lg font-bold leading-snug text-white sm:text-xl">
                    {activePhoto.title}
                  </h3>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close photo preview"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl bg-navy-ink/75 p-2">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img
                    key={activePhoto.id}
                    src={activePhoto.src}
                    alt={`${activePhoto.title} — ${activePhoto.caption}`}
                    width={activePhoto.width}
                    height={activePhoto.height}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className="max-h-[65vh] w-auto rounded-xl object-contain"
                  />
                </AnimatePresence>
              </div>

              <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <p className="text-sm leading-relaxed text-parchment-elevated/90">{activePhoto.caption}</p>
                  <p className="mt-1 hidden font-mono text-[11px] text-gold-soft/80 sm:block">
                    Use ← / → arrows to navigate · Esc to close
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredPhotos.length) % filteredPhotos.length,
                      )
                    }
                    aria-label="Previous photo"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % filteredPhotos.length)}
                    aria-label="Next photo"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </PageReveal>
  );
}

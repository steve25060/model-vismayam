import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Camera,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  History,
  Mail,
  Phone,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react';
import { PageReveal } from '../components/MotionPrimitives';
import { committees, events } from '../data/festData';
import { OFFICIAL_BRANDING } from '../lib/branding';

const ART_BASE = `${import.meta.env.BASE_URL}art`;
const GALLERY_BASE = `${import.meta.env.BASE_URL}gallery`;

type GalleryCategory =
  | 'All'
  | 'Campus & Honours'
  | 'Inauguration'
  | 'Stage & Cultural'
  | 'Mystery & Strategy'
  | 'Desks & Podium';

interface ArchivePhoto {
  id: string;
  src: string;
  width: number;
  height: number;
  category: Exclude<GalleryCategory, 'All'>;
  title: string;
  caption: string;
}

interface HeritageMilestone {
  era: string;
  title: string;
  detail: string;
}

const ARCHIVE_CATEGORIES: GalleryCategory[] = [
  'All',
  'Campus & Honours',
  'Inauguration',
  'Stage & Cultural',
  'Mystery & Strategy',
  'Desks & Podium',
];

const OFFICIAL_ARCHIVE_PHOTOS: ArchivePhoto[] = [
  {
    id: 'ph_1472',
    src: `${GALLERY_BASE}/ph_1472.webp`,
    width: 393,
    height: 700,
    category: 'Campus & Honours',
    title: 'Festival Flagship Banner on Campus Facade',
    caption: "Model College's Dombivli East campus exterior draped with the vertical Model Vismayam banner welcoming contingents.",
  },
  {
    id: 'ph_1478',
    src: `${GALLERY_BASE}/ph_1478.webp`,
    width: 700,
    height: 700,
    category: 'Campus & Honours',
    title: 'Festival Courtyard & Welcome Boulevard',
    caption: 'Visiting college teams arriving through the fest standee corridor across the campus quadrangle.',
  },
  {
    id: 'ph_1427',
    src: `${GALLERY_BASE}/ph_1427.webp`,
    width: 700,
    height: 700,
    category: 'Campus & Honours',
    title: 'Best College Rolling Trophy Celebration',
    caption: 'Students and faculty leadership raising the Best College championship trophy together.',
  },
  {
    id: 'ph_1428',
    src: `${GALLERY_BASE}/ph_1428.webp`,
    width: 700,
    height: 700,
    category: 'Campus & Honours',
    title: 'Institutional Honour Felicitation',
    caption: 'Faculty coordinators and student representatives honoured during the Best College recognition ceremony.',
  },
  {
    id: 'ph_1483',
    src: `${GALLERY_BASE}/ph_1483.webp`,
    width: 700,
    height: 700,
    category: 'Inauguration',
    title: 'Ceremonial Samai Lamp Lighting',
    caption: 'Management dignitaries and Principal inaugurating the festival with traditional brass lamp lighting.',
  },
  {
    id: 'ph_1484',
    src: `${GALLERY_BASE}/ph_1484.webp`,
    width: 393,
    height: 700,
    category: 'Inauguration',
    title: 'Theme Scroll & Peacock Display',
    caption: 'The illuminated Model Vismayam theme scroll showcased in the auditorium foyer on opening morning.',
  },
  {
    id: 'ph_1479',
    src: `${GALLERY_BASE}/ph_1479.webp`,
    width: 700,
    height: 700,
    category: 'Inauguration',
    title: 'Opening Ceremony Assembly',
    caption: 'Faculty members, guests, and organizing leads gathered around the ceremonial diya for the fest invocation.',
  },
  {
    id: 'ph_1487',
    src: `${GALLERY_BASE}/ph_1487.webp`,
    width: 393,
    height: 700,
    category: 'Inauguration',
    title: 'Keynote Address at Keraleeya Samajam Lectern',
    caption: 'Opening keynote delivered before the campus trophy showcase celebrating decades of student excellence.',
  },
  {
    id: 'ph_1490',
    src: `${GALLERY_BASE}/ph_1490.webp`,
    width: 393,
    height: 700,
    category: 'Inauguration',
    title: 'Inaugural Welcome Invocation',
    caption: 'Host coordinators welcoming visiting contingents and judges inside the main auditorium.',
  },
  {
    id: 'ph_1466',
    src: `${GALLERY_BASE}/ph_1466.webp`,
    width: 700,
    height: 700,
    category: 'Stage & Cultural',
    title: 'Swarveda Singing Competition Finals',
    caption: 'Vocalists commanding the main auditorium stage beneath the Swarveda spotlight banner.',
  },
  {
    id: 'ph_1468',
    src: `${GALLERY_BASE}/ph_1468.webp`,
    width: 700,
    height: 700,
    category: 'Stage & Cultural',
    title: 'Full House in the Main Auditorium',
    caption: 'Packed auditorium tiers cheering on inter-collegiate finalists during the singing round.',
  },
  {
    id: 'ph_1445',
    src: `${GALLERY_BASE}/ph_1445.webp`,
    width: 700,
    height: 700,
    category: 'Stage & Cultural',
    title: 'Contingent Stage Celebration',
    caption: 'Organizing crew and performers celebrating right after wrapping a high-energy stage showcase.',
  },
  {
    id: 'ph_1434',
    src: `${GALLERY_BASE}/ph_1434.webp`,
    width: 700,
    height: 700,
    category: 'Stage & Cultural',
    title: 'Cultural Committee · Aaranya Alta Showcase',
    caption: 'Illustrated greenboard welcome for the Cultural Committee Mehndi competition.',
  },
  {
    id: 'ph_1436',
    src: `${GALLERY_BASE}/ph_1436.webp`,
    width: 700,
    height: 700,
    category: 'Stage & Cultural',
    title: 'Day 2 Stage & Contingent Ensemble',
    caption: 'Participants and student volunteers posing on stage with custom Model College craft letters.',
  },
  {
    id: 'ph_1437',
    src: `${GALLERY_BASE}/ph_1437.webp`,
    width: 700,
    height: 700,
    category: 'Stage & Cultural',
    title: 'Judges Panel & Stage Briefing',
    caption: 'Finalists presenting before the jury panel in the main auditorium.',
  },
  {
    id: 'ph_1432',
    src: `${GALLERY_BASE}/ph_1432.webp`,
    width: 700,
    height: 700,
    category: 'Mystery & Strategy',
    title: 'Maha Yatra Finals Board Arena',
    caption: 'Contestants advancing across the life-sized custom Maha Yatra strategy board floor.',
  },
  {
    id: 'ph_1449',
    src: `${GALLERY_BASE}/ph_1449.webp`,
    width: 700,
    height: 700,
    category: 'Mystery & Strategy',
    title: 'Drishyyam Investigation Chamber',
    caption: 'UV-lit mystery room draped in caution tape and visual case files for detectives.',
  },
  {
    id: 'ph_1456',
    src: `${GALLERY_BASE}/ph_1456.webp`,
    width: 393,
    height: 700,
    category: 'Mystery & Strategy',
    title: 'Drishyyam Hand-Painted Poster Art',
    caption: 'Student-illustrated mystery emblem guiding participants to the forensic clue room.',
  },
  {
    id: 'ph_1463',
    src: `${GALLERY_BASE}/ph_1463.webp`,
    width: 393,
    height: 700,
    category: 'Mystery & Strategy',
    title: 'Escape the Room Threshold',
    caption: 'Timed puzzle-room entryway set up for student teams to crack codes against the clock.',
  },
  {
    id: 'ph_1452',
    src: `${GALLERY_BASE}/ph_1452.webp`,
    width: 393,
    height: 700,
    category: 'Mystery & Strategy',
    title: 'Giant Tactical Relay Grid',
    caption: 'Day 2 strategic cone-and-dice floor challenge coordinated inside the indoor arena.',
  },
  {
    id: 'ph_1453',
    src: `${GALLERY_BASE}/ph_1453.webp`,
    width: 393,
    height: 700,
    category: 'Mystery & Strategy',
    title: 'Modular Craft Tower Installation',
    caption: 'Vertical paper-and-origami craft installation built across campus display corridors.',
  },
  {
    id: 'ph_1509',
    src: `${GALLERY_BASE}/ph_1509.webp`,
    width: 466,
    height: 700,
    category: 'Desks & Podium',
    title: 'Central Registration Canopy Desks',
    caption: 'Committee registration volunteers assisting early-morning inter-collegiate contingents.',
  },
  {
    id: 'ph_1505',
    src: `${GALLERY_BASE}/ph_1505.webp`,
    width: 466,
    height: 700,
    category: 'Desks & Podium',
    title: 'Contingent Check-In & Banding',
    caption: 'Verifying IDs, event passes, and reporting slots at the campus reception tables.',
  },
  {
    id: 'ph_1493',
    src: `${GALLERY_BASE}/ph_1493.webp`,
    width: 700,
    height: 700,
    category: 'Desks & Podium',
    title: 'Top Three Winners on the Victory Podium',
    caption: 'Champions taking the 1st, 2nd, and 3rd podium positions beneath the official Model Vismayam backdrop.',
  },
  {
    id: 'ph_1500',
    src: `${GALLERY_BASE}/ph_1500.webp`,
    width: 700,
    height: 700,
    category: 'Desks & Podium',
    title: 'Podium Certificate Felicitation',
    caption: 'Winners displaying merit certificates on the valedictory awards stage.',
  },
  {
    id: 'ph_1501',
    src: `${GALLERY_BASE}/ph_1501.webp`,
    width: 689,
    height: 700,
    category: 'Desks & Podium',
    title: 'Faculty Honouring Podium Champion',
    caption: 'Faculty mentor presenting the championship citation beneath the Keraleeya Samajam Model College banner.',
  },
];

const HERITAGE_MILESTONES: HeritageMilestone[] = [
  {
    era: 'Est. 1989',
    title: "Keraleeya Samajam (Regd.) Dombivli's Model College Founded",
    detail:
      'Founded in 1989 in Dombivli East with the motto "From Darkness to Light", nurturing multi-faculty student forums across Commerce, Science, IT, Arts, and civic extension.',
  },
  {
    era: 'Academic Distinction',
    title: "Empowered Autonomous & NAAC Grade 'A'",
    detail:
      "Permanently affiliated to the University of Mumbai, recognized under UGC 2(f) & 12(B), granted Empowered Autonomous status, and Re-Accredited with Grade 'A' by NAAC.",
  },
  {
    era: '2024–25 Honour',
    title: "Awarded 'Best College (Urban Category)' by University of Mumbai",
    detail:
      'Honoured across the University of Mumbai for institutional excellence, student governance, sports honours, and vibrant inter-collegiate culture.',
  },
  {
    era: '2027 Edition',
    title: 'Vismayam वलय — The World Beyond Imagination',
    detail: `${committees.length} student-led committees unite across performing arts, Marathi literature, logic relays, law, eco-trails, design craft, and pop culture.`,
  },
];

const SHOWCASE_PLATES = [
  {
    src: `${ART_BASE}/committees-campus.webp`,
    title: '2027 Campus Courtyard Panorama',
    caption:
      'Custom watercolor tableau illustrating Model Vismayam committee realms across the MIDC Phase II campus quad.',
    width: 1376,
    height: 768,
  },
  {
    src: `${import.meta.env.BASE_URL}og-cover.jpg`,
    title: 'Model Vismayam 2027 Official Crest & Key Art',
    caption:
      'Vismayam वलय official festival identity combining imperial navy, burnished bronze-gold, terracotta, and illuminated parchment.',
    width: 1200,
    height: 630,
  },
];

const RECAP_2027_VAULTS = [
  {
    slot: 'Stage & Performing Arts',
    highlights: 'Nrityaverse X Duet Dhamaka · Vocal Vista · Manch Maya · Reporters Perspective',
  },
  {
    slot: 'Craft, Commerce & Pop Arena',
    highlights: 'Wings & Wonders · Clay Carnival · बोलका ब्रांड (Bolka Brand) · ADVENGERS · Meme-onomics · Multiverse Mania · PROJECT ANIME',
  },
  {
    slot: 'Logic, Mind, Law & Eco Trails',
    highlights: 'Dimag Ka Dangal · Bhool Bhulaiyaa 4.0 · MIND SPARK · Drishyyam · The Justice League · Chakravyuh',
  },
  {
    slot: 'Valedictory & Closing Honours',
    highlights: 'Auditorium prize distribution, rolling trophies & official 2027 photo album drop',
  },
];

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
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  };

  useEffect(() => {
    if (!isLightboxOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        window.requestAnimationFrame(() => {
          lastTriggerRef.current?.focus();
        });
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
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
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
              <div className="flex items-center justify-between gap-3 rounded-xl border border-gold/30 bg-parchment-card px-3 py-2">
                <img
                  src={`${GALLERY_BASE}/model-college-emblem.png`}
                  alt="Keraleeya Samajam Dombivli's Model College (Empowered Autonomous) Official Emblem"
                  width={527}
                  height={120}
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

        {/* 2027 Key Artwork & Campus Panorama */}
        <section
          aria-label="2027 festival artwork and campus showcase"
          className="mt-12 border-t border-parchment-hairline pt-10"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-gold-text">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              2027 Visual Identity
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-navy sm:text-3xl">
              Vismayam वलय Illustrated Plates
            </h2>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {SHOWCASE_PLATES.map((plate) => (
              <figure
                key={plate.title}
                className="overflow-hidden rounded-3xl border border-parchment-hairline bg-parchment-card p-4 shadow-parchment sm:p-5"
              >
                <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-gold/30 bg-parchment-sand">
                  <img
                    src={plate.src}
                    alt={plate.title}
                    width={plate.width}
                    height={plate.height}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="mt-4">
                  <h3 className="font-display text-lg font-bold text-navy">{plate.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-navy/80">{plate.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Heritage Milestones Timeline */}
        <section className="mt-12 border-t border-parchment-hairline pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-gold-text">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                Institutional Journey
              </span>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-navy sm:text-3xl">
                Milestones Behind Model Vismayam
              </h2>
            </div>
            <Link
              to="/committees"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold bg-parchment-elevated px-4 py-2 text-xs font-semibold text-navy hover:bg-parchment-subtle"
            >
              Explore All {committees.length} Committees
              <ArrowRight className="h-4 w-4 text-gold-text" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {HERITAGE_MILESTONES.map((item) => (
              <article
                key={item.era}
                className="rounded-2xl border border-parchment-hairline bg-parchment-card p-5 shadow-parchment"
              >
                <span className="inline-flex rounded-full border border-gold/45 bg-parchment-sand px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-gold-text">
                  {item.era}
                </span>
                <h3 className="mt-3 font-display text-lg font-bold text-navy">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-navy/85">{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 2027 Fest Recap Vault */}
        <section className="mt-12 rounded-3xl border border-gold/45 bg-parchment-card p-6 shadow-parchment sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-terracotta/30 bg-terracotta-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-terracotta">
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                2027 Edition Recap Vault
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold text-navy sm:text-3xl">
                2027 Photo Vault &amp; Stage Highlights
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-navy/80">
                Curated stage reels, winner portraits, and campus candids from all {events.length}+ 2027 competitions will publish here right after the festival concludes.
              </p>
            </div>

            <a
              href={OFFICIAL_BRANDING.socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-xs font-semibold text-parchment-elevated hover:bg-navy-hover"
            >
              <ExternalLink className="h-4 w-4 text-gold-soft" aria-hidden="true" />
              Follow {OFFICIAL_BRANDING.socials.handle}
            </a>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {RECAP_2027_VAULTS.map((vault) => (
              <div
                key={vault.slot}
                className="flex flex-col justify-between rounded-2xl border border-parchment-hairline bg-parchment-elevated/90 p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-gold-text">
                      2027 Album Slot
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-parchment-sand px-2.5 py-0.5 text-[11px] font-semibold text-navy/80">
                      <Sparkles className="h-3 w-3 text-gold-text" aria-hidden="true" />
                      Opening Post-Fest
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-navy">{vault.slot}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-navy/80">{vault.highlights}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-parchment-hairline pt-5">
            <Link
              to="/events"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-parchment-elevated hover:bg-navy-hover"
            >
              Browse 2027 Competitions
              <ArrowRight className="h-4 w-4 text-gold-soft" aria-hidden="true" />
            </Link>
            <Link
              to="/faq"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold bg-parchment px-5 py-2.5 text-sm font-semibold text-navy hover:bg-parchment-subtle"
            >
              Read Participant FAQs
            </Link>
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
                  <h3 className="truncate font-display text-lg font-bold text-white sm:text-xl">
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

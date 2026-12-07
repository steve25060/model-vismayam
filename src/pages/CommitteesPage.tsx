import { Committees3DShowcase } from '../components/Committees3DShowcase';
import { PageReveal } from '../components/MotionPrimitives';
import { committees } from '../data/festData';

export function CommitteesPage() {
  return (
    <PageReveal>
      <main id="main-content" tabIndex={-1} className="w-full">
        {/* Interactive Scroll-Drawn Serpentine Snake Showcase across all 14 Committees */}
        <Committees3DShowcase
          committees={committees}
          eyebrow={`${committees.length} Departments & Student Forums`}
          heading="Committees & Realms"
          description={`Scroll along the golden snake trail connecting all ${committees.length} committees and their competitions, or jump to any dedicated micro-site.`}
          headingLevel="h1"
        />
      </main>
    </PageReveal>
  );
}

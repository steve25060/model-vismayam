import { PageReveal } from '../components/MotionPrimitives';
import { ScheduleTimeline } from '../components/ScheduleTimeline';

export function SchedulePage() {
  return (
    <PageReveal>
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <ScheduleTimeline />
      </main>
    </PageReveal>
  );
}

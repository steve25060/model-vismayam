import type { FestEvent } from '../types/fest';

export interface ClashPair {
  a: FestEvent;
  b: FestEvent;
  overlapMinutes: number;
}

export function hasScheduledSlot(
  event: Pick<FestEvent, 'day' | 'startTime' | 'endTime'>,
): event is { day: 'Day 1' | 'Day 2'; startTime: string; endTime: string } {
  return Boolean(event.day && event.startTime && event.endTime);
}

export function toMinutes(hhmm: string): number {
  const [hours, minutes] = hhmm.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function formatTime12h(hhmm?: string): string {
  if (!hhmm || !hhmm.includes(':')) return 'TBA';
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const displayHour = h % 12 === 0 ? 12 : h % 12;
  return `${displayHour}:${mStr} ${period}`;
}

export function formatEventDate(day?: 'Day 1' | 'Day 2'): string {
  if (day === 'Day 1') return '22 Jan 2027';
  if (day === 'Day 2') return '23 Jan 2027';
  return 'Dates TBA';
}

export function formatEventSlot(event: Pick<FestEvent, 'day' | 'startTime' | 'endTime'>): string {
  if (event.day && event.startTime) {
    return `${formatEventDate(event.day)} · ${formatTime12h(event.startTime)}`;
  }
  if (event.day) {
    return `${formatEventDate(event.day)} · Time TBA`;
  }
  return 'Schedule TBA';
}

export function eventsOverlap(a: FestEvent, b: FestEvent): boolean {
  if (a.id === b.id || !hasScheduledSlot(a) || !hasScheduledSlot(b) || a.day !== b.day) {
    return false;
  }
  return toMinutes(a.startTime) < toMinutes(b.endTime) && toMinutes(b.startTime) < toMinutes(a.endTime);
}

export function findScheduleClashes(savedEvents: FestEvent[]): ClashPair[] {
  const clashes: ClashPair[] = [];

  for (let i = 0; i < savedEvents.length; i += 1) {
    for (let j = i + 1; j < savedEvents.length; j += 1) {
      const a = savedEvents[i];
      const b = savedEvents[j];
      if (eventsOverlap(a, b)) {
        const overlapStart = Math.max(toMinutes(a.startTime!), toMinutes(b.startTime!));
        const overlapEnd = Math.min(toMinutes(a.endTime!), toMinutes(b.endTime!));
        clashes.push({
          a,
          b,
          overlapMinutes: Math.max(0, overlapEnd - overlapStart),
        });
      }
    }
  }

  return clashes;
}

export function toTelHref(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '').replace(/^0+/, '');
  if (!digits) return '';
  // Strip +91/91 country code on 12-digit numbers, or an accidental 0251 STD prefix before a 10-digit Indian mobile
  let localDigits = digits;
  if (localDigits.length === 12 && localDigits.startsWith('91')) {
    localDigits = localDigits.slice(2);
  } else if (localDigits.length === 13 && localDigits.startsWith('251') && /^[6-9]\d{9}$/.test(localDigits.slice(3))) {
    localDigits = localDigits.slice(3);
  }
  return `tel:+91${localDigits}`;
}

export function getClashingEventIds(savedEvents: FestEvent[]): Set<string> {
  const ids = new Set<string>();
  for (const pair of findScheduleClashes(savedEvents)) {
    ids.add(pair.a.id);
    ids.add(pair.b.id);
  }
  return ids;
}

import committeesJson from './committees.json';
import eventsJson from './events.json';
import type { Committee, FestEvent } from '../types/fest';

const COMMITTEE_SORT_KEYS: Record<string, string> = {
  accounting: 'Accounting Forum',
  economics: 'Economic Forum',
  marathi: 'Marathi Vangmay Mandal',
  'mind-labs': 'Mind Labs',
};

function getDaySortRank(day: FestEvent['day']): number {
  if (day === 'Day 1') return 1;
  if (day === 'Day 2') return 2;
  return 3;
}

export const committees: Committee[] = [...(committeesJson as Committee[])].sort((a, b) => {
  const keyA = COMMITTEE_SORT_KEYS[a.id] ?? a.name;
  const keyB = COMMITTEE_SORT_KEYS[b.id] ?? b.name;
  return keyA.localeCompare(keyB, 'en', { sensitivity: 'base' });
});
export const events = eventsJson as FestEvent[];

const eventsByCommitteeMap = new Map<string, FestEvent[]>();
for (const evt of events) {
  const list = eventsByCommitteeMap.get(evt.committeeId) ?? [];
  list.push(evt);
  eventsByCommitteeMap.set(evt.committeeId, list);
}
for (const list of eventsByCommitteeMap.values()) {
  list.sort((a, b) => getDaySortRank(a.day) - getDaySortRank(b.day));
}

export function getCommitteeById(id: string): Committee | undefined {
  return committees.find((c) => c.id === id);
}

export function getCommitteeBySlug(slug: string): Committee | undefined {
  return committees.find((c) => c.slug === slug);
}

export function getEventsByCommittee(committeeId: string): FestEvent[] {
  return eventsByCommitteeMap.get(committeeId) ?? [];
}

export function getEventBySlug(slug: string): FestEvent | undefined {
  return events.find((e) => e.slug === slug);
}

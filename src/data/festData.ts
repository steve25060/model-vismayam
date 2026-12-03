import committeesJson from './committees.json';
import eventsJson from './events.json';
import type { Committee, FestEvent } from '../types/fest';

const COMMITTEE_SORT_KEYS: Record<string, string> = {
  marathi: 'Marathi Vangmay Mandal',
};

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

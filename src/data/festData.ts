import committeesJson from './committees.json';
import eventsJson from './events.json';
import type { Committee, FestEvent } from '../types/fest';

export const committees = committeesJson as Committee[];
export const events = eventsJson as FestEvent[];

export const featuredRealms: Committee[] = committees
  .filter((c) => c.featuredRealm)
  .sort((a, b) => (a.realmOrder ?? 99) - (b.realmOrder ?? 99));

export const flagshipEvents: FestEvent[] = events.filter((e) => e.isFlagship);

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

export function getFeaturedRealms(): Committee[] {
  return featuredRealms;
}

export function getFlagshipEvents(): FestEvent[] {
  return flagshipEvents;
}

import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { events } from '../data/festData';
import type { FestEvent } from '../types/fest';
import { findScheduleClashes, getClashingEventIds } from '../utils/clashChecker';

const STORAGE_KEY = 'vismayam_2027_saved_schedule';
const EMPTY_IDS: string[] = [];
const VALID_EVENT_IDS = new Set(events.map((e) => e.id));

function readSavedIds(): string[] {
  if (typeof window === 'undefined') return EMPTY_IDS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_IDS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_IDS;
    return parsed.filter((item): item is string => typeof item === 'string' && VALID_EVENT_IDS.has(item));
  } catch {
    return EMPTY_IDS;
  }
}

let currentIds: string[] = readSavedIds();
const listeners = new Set<() => void>();
let storageBound = false;

function arraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function commitSavedIds(next: string[]) {
  if (!arraysEqual(currentIds, next)) {
    currentIds = next;
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentIds));
    } catch {
      // Ignore storage quota or private-browsing write errors gracefully
    }
  }
  notifyListeners();
}

function bindStorageSync() {
  if (storageBound || typeof window === 'undefined') return;
  storageBound = true;
  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      const next = readSavedIds();
      if (!arraysEqual(currentIds, next)) {
        currentIds = next;
        notifyListeners();
      }
    }
  });
}

function subscribe(listener: () => void): () => void {
  bindStorageSync();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): string[] {
  return currentIds;
}

function getServerSnapshot(): string[] {
  return EMPTY_IDS;
}

export function useSavedSchedule() {
  const savedIds = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleEvent = useCallback((eventId: string) => {
    const exists = currentIds.includes(eventId);
    const next = exists ? currentIds.filter((id) => id !== eventId) : [...currentIds, eventId];
    commitSavedIds(next);
  }, []);

  const clearSchedule = useCallback(() => {
    commitSavedIds(EMPTY_IDS);
  }, []);

  const restoreSchedule = useCallback((ids: string[]) => {
    const clean = ids.filter((id) => VALID_EVENT_IDS.has(id));
    commitSavedIds(clean);
  }, []);

  const isSaved = useCallback((eventId: string) => savedIds.includes(eventId), [savedIds]);

  const savedEvents: FestEvent[] = useMemo(() => {
    const idSet = new Set(savedIds);
    return events.filter((e) => idSet.has(e.id));
  }, [savedIds]);

  const clashes = useMemo(() => findScheduleClashes(savedEvents), [savedEvents]);
  const clashingIds = useMemo(() => getClashingEventIds(savedEvents), [savedEvents]);
  const totalFee = useMemo(
    () => savedEvents.reduce((sum, evt) => sum + (evt.fee ?? 0), 0),
    [savedEvents],
  );
  const hasTbaFee = useMemo(() => savedEvents.some((evt) => evt.fee === null), [savedEvents]);

  return {
    savedIds,
    savedEvents,
    clashes,
    clashingIds,
    totalFee,
    hasTbaFee,
    isSaved,
    toggleEvent,
    clearSchedule,
    restoreSchedule,
  };
}

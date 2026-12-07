import { useCallback, useEffect, useMemo, useState } from 'react';
import { events } from '../data/festData';
import type { FestEvent } from '../types/fest';
import { findScheduleClashes, getClashingEventIds } from '../utils/clashChecker';

const STORAGE_KEY = 'vismayam_2027_saved_schedule';
const SYNC_EVENT = 'vismayam-schedule-updated';

function readSavedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(events.map((e) => e.id));
    return parsed.filter((item): item is string => typeof item === 'string' && validIds.has(item));
  } catch {
    return [];
  }
}

function writeSavedIds(ids: string[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: ids }));
  } catch {
    // Ignore storage quota or private-browsing write errors gracefully
  }
}

export function useSavedSchedule() {
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    typeof window !== 'undefined' ? readSavedIds() : [],
  );

  useEffect(() => {
    const onCustomSync = (event: Event) => {
      const custom = event as CustomEvent<string[]>;
      if (Array.isArray(custom.detail)) {
        setSavedIds(custom.detail);
      } else {
        setSavedIds(readSavedIds());
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setSavedIds(readSavedIds());
      }
    };
    window.addEventListener(SYNC_EVENT, onCustomSync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT, onCustomSync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const toggleEvent = useCallback((eventId: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(eventId);
      const next = exists ? prev.filter((id) => id !== eventId) : [...prev, eventId];
      writeSavedIds(next);
      return next;
    });
  }, []);

  const clearSchedule = useCallback(() => {
    writeSavedIds([]);
    setSavedIds([]);
  }, []);

  const restoreSchedule = useCallback((ids: string[]) => {
    const clean = ids.filter((id) => events.some((e) => e.id === id));
    writeSavedIds(clean);
    setSavedIds(clean);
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

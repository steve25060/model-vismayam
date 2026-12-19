const RELOAD_COOLDOWN_MS = 15_000;
const RELOAD_TS_KEY = 'vismayam_chunk_reload_ts';

const CHUNK_ERROR_RE =
  /failed to fetch dynamically imported module|importing a module script failed|error loading dynamically imported module|unable to preload css|loading chunk .* failed|loading css chunk .* failed/i;

let hasTriggeredReload = false;

export function isChunkLoadError(error: unknown): boolean {
  if (error instanceof Error) {
    if (error.name === 'ChunkLoadError') return true;
    return CHUNK_ERROR_RE.test(error.message);
  }
  if (typeof error === 'string') {
    return CHUNK_ERROR_RE.test(error);
  }
  return false;
}

export function safeReloadWithCooldown(): boolean {
  if (hasTriggeredReload) return false;
  const now = Date.now();
  try {
    const raw = window.sessionStorage.getItem(RELOAD_TS_KEY);
    const lastReload = raw ? Number(raw) : 0;
    if (
      Number.isFinite(lastReload) &&
      lastReload > 0 &&
      now >= lastReload &&
      now - lastReload < RELOAD_COOLDOWN_MS
    ) {
      return false;
    }
    window.sessionStorage.setItem(RELOAD_TS_KEY, String(now));
  } catch {
    // Fail safe when sessionStorage is blocked to prevent infinite reload loops
    return false;
  }
  hasTriggeredReload = true;
  window.location.reload();
  return true;
}

export function resetReloadGuard(): void {
  hasTriggeredReload = false;
}

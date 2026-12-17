/**
 * Shared URL validation and safe clipboard helpers.
 */

const INSTAGRAM_HANDLE_RE = /^@?([a-zA-Z0-9._]{1,30})$/;

export function toSafeHttpsUrl(
  raw: string | undefined | null,
  allowedHosts?: readonly string[],
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    if (allowedHosts && allowedHosts.length > 0) {
      const host = parsed.hostname.toLowerCase();
      const allowed = allowedHosts.some(
        (h) => host === h.toLowerCase() || host.endsWith(`.${h.toLowerCase()}`),
      );
      if (!allowed) return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function toSafeInstagramUrl(
  handle: string | undefined | null,
  fallbackUrl: string,
): string {
  if (!handle) return fallbackUrl;
  const match = INSTAGRAM_HANDLE_RE.exec(handle.trim());
  if (!match || !match[1]) return fallbackUrl;
  return `https://www.instagram.com/${encodeURIComponent(match[1])}/`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea fallback
  }

  const temp = document.createElement('textarea');
  try {
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.setAttribute('aria-hidden', 'true');
    temp.tabIndex = -1;
    temp.style.position = 'fixed';
    temp.style.top = '0';
    temp.style.left = '-9999px';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    temp.remove();
  }
}

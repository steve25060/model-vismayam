import type { ReactNode } from 'react';

const DEVANAGARI_RUN_RE = /([\u0900-\u097F][\u0900-\u097F\s\u0964\u0965—\-!]*)/g;

/**
 * Splits mixed Latin/Devanagari strings cleanly so Devanagari glyphs always render
 * with Noto Serif Devanagari, explicit lang attribute, and natural ligature spacing.
 */
export function renderMultilingualText(text: string): ReactNode {
  if (!/[\u0900-\u097F]/.test(text)) {
    return text;
  }

  return text.split(DEVANAGARI_RUN_RE).map((part, idx) => {
    if (!part) return null;
    if (/[\u0900-\u097F]/.test(part)) {
      return (
        <span key={idx} lang="mr" className="font-devanagari-clean">
          {part}
        </span>
      );
    }
    return part;
  });
}

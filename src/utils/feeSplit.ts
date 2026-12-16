import type { FestEvent } from '../types/fest';

export interface FeeSplitInfo {
  kind: 'none' | 'fixed' | 'flexible';
  fixedSize?: number;
  options?: number[];
  defaultSize?: number;
}

export function getFeeSplitInfo(
  event: Pick<FestEvent, 'format' | 'teamSize' | 'fee'>,
): FeeSplitInfo {
  if (event.fee === null || event.fee <= 0) {
    return { kind: 'none' };
  }

  const sizeText = event.teamSize.trim();
  const rangeMatch = /(\d+)\s*(?:-|–|to)\s*(\d+)/i.exec(sizeText);
  if (rangeMatch) {
    const min = Number(rangeMatch[1]);
    const max = Number(rangeMatch[2]);
    if (Number.isFinite(min) && Number.isFinite(max) && min >= 1 && max > min && max <= 10) {
      const options: number[] = [];
      for (let n = min; n <= max; n += 1) options.push(n);
      return { kind: 'flexible', options, defaultSize: Math.max(2, min) };
    }
  }

  const fixedMatch = /(\d+)\s*(?:members?|participants?|players?)/i.exec(sizeText);
  if (fixedMatch) {
    const size = Number(fixedMatch[1]);
    if (Number.isFinite(size) && size >= 2) {
      return { kind: 'fixed', fixedSize: size };
    }
  }

  if (/\bduo\b/i.test(sizeText) && /\bsolo\b/i.test(sizeText)) {
    return { kind: 'flexible', options: [1, 2], defaultSize: 2 };
  }

  if (event.format === 'Team' || /\bteam\b/i.test(sizeText)) {
    return { kind: 'flexible', options: [2, 3, 4], defaultSize: 2 };
  }

  return { kind: 'none' };
}

export function formatPerPersonFee(fee: number, size: number): string {
  if (!Number.isFinite(size) || size <= 1) return `₹${fee} / person`;
  if (fee % size === 0) {
    return `₹${fee / size} / person`;
  }
  return `~₹${Math.ceil(fee / size)} / person`;
}

import { OFFICIAL_BRANDING } from '../lib/branding';
import type { FestEvent } from '../types/fest';
import { formatEventSlot, formatTime12h, toTelHref } from './clashChecker';
import { formatPerPersonFee, getFeeSplitInfo } from './feeSplit';

const SITE_BASE_URL = OFFICIAL_BRANDING.socials.website.replace(/\/+$/, '');

function extractWhatsAppDigits(phone: string): string {
  const telHref = toTelHref(phone);
  if (!telHref) return '';
  return telHref.replace(/^tel:\+?/, '');
}

export function toWhatsAppCoordinatorHref(
  phone: string,
  coordinatorName: string,
  eventTitle: string,
): string {
  const digits = extractWhatsAppDigits(phone);
  if (!digits) return '';
  const safeName = coordinatorName.trim() || 'Coordinator';
  const message = `Hi ${safeName}, I have a query about "${eventTitle}" at Model Vismayam 2027 (Model College, Dombivli).`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function toSquadPitchWhatsAppHref(
  event: FestEvent,
  committeeName?: string,
  shareUrl?: string,
  selectedSquadSize?: number,
): string {
  const url = shareUrl || `${SITE_BASE_URL}/events/${event.slug}`;
  const slot = formatEventSlot(event);
  const feeBase = event.feeLabel ?? (event.fee !== null ? `₹${event.fee}` : 'Fee TBA');

  let splitNote = '';
  if (event.fee !== null && event.fee > 0) {
    const split = getFeeSplitInfo(event);
    if (split.kind === 'fixed' && split.fixedSize) {
      splitNote = ` (${formatPerPersonFee(event.fee, split.fixedSize)})`;
    } else if (split.kind === 'flexible') {
      const size = selectedSquadSize ?? split.defaultSize ?? 2;
      if (size > 1) {
        splitNote = ` (${formatPerPersonFee(event.fee, size)} for ${size})`;
      }
    }
  }

  const lines = [
    '✨ *Model Vismayam 2027 — वलय*',
    `🎯 *${event.title}*${committeeName ? ` (${committeeName})` : ''}`,
    `🗓️ ${slot}`,
    `👥 ${event.teamSize} · Entry: ${feeBase}${splitNote}`,
    '',
    `Who's joining with me? Check rules & register here 👇`,
    url,
  ];

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function toSavedScheduleWhatsAppHref(
  savedEvents: FestEvent[],
  totalFee: number,
  hasTbaFee: boolean,
): string {
  const day1 = savedEvents.filter((e) => e.day === 'Day 1');
  const day2 = savedEvents.filter((e) => e.day === 'Day 2');
  const other = savedEvents.filter((e) => !e.day);

  const formatLine = (evt: FestEvent) => {
    const time = evt.startTime ? formatTime12h(evt.startTime) : 'Time TBA';
    const fee = evt.feeLabel ?? (evt.fee !== null ? `₹${evt.fee}` : 'Fee TBA');
    return `• ${time} — ${evt.title} (${fee})`;
  };

  const lines: string[] = ['🗓️ *My Model Vismayam 2027 Lineup*'];

  if (day1.length > 0) {
    lines.push('', '*Day 1 · 22 Jan 2027*');
    day1.forEach((e) => lines.push(formatLine(e)));
  }
  if (day2.length > 0) {
    lines.push('', '*Day 2 · 23 Jan 2027*');
    day2.forEach((e) => lines.push(formatLine(e)));
  }
  if (other.length > 0) {
    lines.push('', '*Schedule TBA*');
    other.forEach((e) => lines.push(formatLine(e)));
  }

  const feeSummary =
    totalFee > 0
      ? `₹${totalFee}${hasTbaFee ? ' (+ TBA fees)' : ''}`
      : hasTbaFee
        ? 'Fees TBA'
        : '₹0';

  lines.push(
    '',
    `Total: ${savedEvents.length} event${savedEvents.length === 1 ? '' : 's'} · ${feeSummary} (collected on event day)`,
    `Plan yours clash-free 👉 ${SITE_BASE_URL}/schedule`,
  );

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function toQuizResultWhatsAppHref(
  matches: FestEvent[],
  vibeLabel: string,
): string {
  const lines = [
    '🧭 *My वलय Realm Quiz Matches — Model Vismayam 2027*',
    `Vibe: ${vibeLabel}`,
    '',
    ...matches.map(
      (evt, idx) =>
        `${idx + 1}. *${evt.title}* (${formatEventSlot(evt)}) — ${SITE_BASE_URL}/events/${evt.slug}`,
    ),
    '',
    `Find your realm in 15 secs 👉 ${SITE_BASE_URL}/events`,
  ];

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

import { OFFICIAL_BRANDING } from '../lib/branding';
import type { FestEvent } from '../types/fest';
import { hasScheduledSlot } from './clashChecker';

const DAY_DATES: Record<'Day 1' | 'Day 2', string> = {
  'Day 1': '20270122',
  'Day 2': '20270123',
};

const utf8Encoder = new TextEncoder();

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/**
 * RFC 5545 Section 3.1: Content lines MUST NOT be longer than 75 octets
 * (excluding CRLF). Multi-byte UTF-8 sequences must never be split mid-codepoint.
 */
function foldIcsLine(line: string): string {
  if (utf8Encoder.encode(line).length <= 75) return line;
  const chunks: string[] = [];
  let current = '';
  let currentBytes = 0;
  let limit = 75;

  for (const char of line) {
    const charBytes = utf8Encoder.encode(char).length;
    if (currentBytes + charBytes > limit && current.length > 0) {
      chunks.push(current);
      current = ` ${char}`;
      currentBytes = 1 + charBytes;
      limit = 75;
    } else {
      current += char;
      currentBytes += charBytes;
    }
  }
  if (current.length > 0) chunks.push(current);
  return chunks.join('\r\n');
}

function formatCoordinatorPhone(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;
  const digits = cleaned.replace(/[^\d]/g, '').replace(/^0+/, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2)}`;
  }
  return `+91 ${cleaned}`;
}

function toIcsDateTime(day: 'Day 1' | 'Day 2', hhmm: string): string {
  const [h = '00', m = '00'] = hhmm.split(':');
  return `${DAY_DATES[day]}T${h.padStart(2, '0')}${m.padStart(2, '0')}00`;
}

export function buildIcsCalendar(events: FestEvent[]): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//KSD Model College//Model Vismayam 2027//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Model Vismayam 2027 — My Schedule',
    'X-WR-TIMEZONE:Asia/Kolkata',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Kolkata',
    'X-LIC-LOCATION:Asia/Kolkata',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:+0530',
    'TZOFFSETTO:+0530',
    'TZNAME:IST',
    'DTSTART:19700101T000000',
    'END:STANDARD',
    'END:VTIMEZONE',
  ];

  for (const evt of events) {
    if (!hasScheduledSlot(evt)) continue;
    const dtStart = toIcsDateTime(evt.day, evt.startTime);
    const dtEnd = toIcsDateTime(evt.day, evt.endTime);
    const feeText = evt.feeLabel ?? (evt.fee !== null ? `₹${evt.fee}` : 'Fee TBA');
    const phones = evt.coordinatorPhone
      .split(',')
      .map(formatCoordinatorPhone)
      .filter(Boolean)
      .join(', ');
    const description = [
      evt.subtitle || evt.description,
      `Format: ${evt.format} (${evt.teamSize}) · Entry Fee: ${feeText}`,
      `Coordinator: ${evt.coordinatorName}${phones ? ` (${phones})` : ''}`,
      `Details: ${OFFICIAL_BRANDING.socials.website}/events/${evt.slug}`,
    ].join('\n');

    lines.push(
      'BEGIN:VEVENT',
      `UID:${evt.id}@vismayam2027.model-college.edu.in`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=Asia/Kolkata:${dtStart}`,
      `DTEND;TZID=Asia/Kolkata:${dtEnd}`,
      `SUMMARY:${escapeIcsText(`${evt.title} — Model Vismayam 2027`)}`,
      `LOCATION:${escapeIcsText("KSD's Model College (Empowered Autonomous), MIDC Phase II, Dombivli East")}`,
      `DESCRIPTION:${escapeIcsText(description)}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
    );
  }

  lines.push('END:VCALENDAR');
  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
}

export function downloadScheduleIcs(events: FestEvent[], filename = 'model-vismayam-2027-schedule.ics'): void {
  const scheduled = events.filter(hasScheduledSlot);
  if (scheduled.length === 0) return;
  const content = buildIcsCalendar(scheduled);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 10_000);
}

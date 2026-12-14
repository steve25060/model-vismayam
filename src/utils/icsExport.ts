import { OFFICIAL_BRANDING } from '../lib/branding';
import type { FestEvent } from '../types/fest';
import { hasScheduledSlot } from './clashChecker';

const DAY_DATES: Record<'Day 1' | 'Day 2', string> = {
  'Day 1': '20270122',
  'Day 2': '20270123',
};

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function toIcsDateTime(day: 'Day 1' | 'Day 2', hhmm: string): string {
  const [h, m] = hhmm.split(':');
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
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => `+91 ${p}`)
      .join(', ');
    const description = [
      evt.subtitle || evt.description,
      `Format: ${evt.format} (${evt.teamSize}) · Entry Fee: ${feeText}`,
      `Coordinator: ${evt.coordinatorName}${phones ? ` (${phones})` : ''}`,
      `Details: ${OFFICIAL_BRANDING.socials.website}/events/${evt.slug}`,
    ].join('\n');

    lines.push(
      'BEGIN:VEVENT',
      `UID:${evt.id}-${evt.slug}@vismayam2027.model-college.edu.in`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=Asia/Kolkata:${dtStart}`,
      `DTEND;TZID=Asia/Kolkata:${dtEnd}`,
      `SUMMARY:${escapeIcsText(`${evt.title} — Model Vismayam 2027`)}`,
      `LOCATION:${escapeIcsText(`${evt.venue ?? 'KSD Model College Campus'}, KSD's Model College, Dombivli East`)}`,
      `DESCRIPTION:${escapeIcsText(description)}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
    );
  }

  lines.push('END:VCALENDAR');
  return `${lines.join('\r\n')}\r\n`;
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
  URL.revokeObjectURL(url);
}

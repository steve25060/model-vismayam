/**
 * Google Sheet CSV -> validated JSON ingestion pipeline for Model Vismayam 2027.
 *
 * Usage:
 *   SHEET_CSV_URL="https://docs.google.com/spreadsheets/d/<ID>/export?format=csv" npx tsx scripts/sync-sheet.ts
 *   npx tsx scripts/sync-sheet.ts --file ./path/to/events.csv
 *
 * Validates:
 *   - Unique event `id` and `slug`
 *   - `day` is strictly "Day 1" or "Day 2"
 *   - `startTime` and `endTime` match 24h `^\d{2}:\d{2}$` and startTime < endTime
 *   - `format` is strictly "Solo" or "Team"
 *   - `registrationUrl` and `whatsappUrl` start with `https://`
 *   - `rules` column split by `|`
 */

import fs from 'node:fs';
import path from 'node:path';
import type { FestEvent } from '../src/types/fest';

const TIME_RE = /^\d{2}:\d{2}$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function parseCsv(raw: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    const next = raw[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i += 1;
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell.length > 0)) rows.push(row);
  }

  if (rows.length < 2) {
    throw new Error('CSV must include a header row and at least one event row.');
  }

  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cells) => {
    const record: Record<string, string> = {};
    headers.forEach((header, idx) => {
      record[header] = (cells[idx] ?? '').trim();
    });
    return record;
  });
}

function validateAndMap(records: Record<string, string>[]): FestEvent[] {
  const seenSlugs = new Set<string>();
  const seenIds = new Set<string>();
  const events: FestEvent[] = [];

  records.forEach((row, index) => {
    const lineNo = index + 2;
    const id = row.id || `evt-${String(index + 1).padStart(2, '0')}`;
    const slug = row.slug;

    if (!slug || !SLUG_RE.test(slug)) {
      throw new Error(`Row ${lineNo}: Invalid or missing slug "${slug}"`);
    }
    if (seenSlugs.has(slug)) {
      throw new Error(`Row ${lineNo}: Duplicate slug "${slug}"`);
    }
    if (seenIds.has(id)) {
      throw new Error(`Row ${lineNo}: Duplicate id "${id}"`);
    }
    seenSlugs.add(slug);
    seenIds.add(id);

    if (row.day !== 'Day 1' && row.day !== 'Day 2') {
      throw new Error(`Row ${lineNo} (${slug}): day must be "Day 1" or "Day 2", got "${row.day}"`);
    }
    if (!TIME_RE.test(row.startTime) || !TIME_RE.test(row.endTime)) {
      throw new Error(
        `Row ${lineNo} (${slug}): startTime/endTime must match HH:MM (got ${row.startTime} - ${row.endTime})`,
      );
    }
    if (toMinutes(row.startTime) >= toMinutes(row.endTime)) {
      throw new Error(
        `Row ${lineNo} (${slug}): startTime (${row.startTime}) must be earlier than endTime (${row.endTime})`,
      );
    }
    if (row.format !== 'Solo' && row.format !== 'Team') {
      throw new Error(`Row ${lineNo} (${slug}): format must be "Solo" or "Team", got "${row.format}"`);
    }
    if (!row.registrationUrl.startsWith('https://')) {
      throw new Error(`Row ${lineNo} (${slug}): registrationUrl must start with https://`);
    }
    if (!row.whatsappUrl.startsWith('https://')) {
      throw new Error(`Row ${lineNo} (${slug}): whatsappUrl must start with https://`);
    }

    const fee = Number(row.fee);
    if (!Number.isFinite(fee) || fee < 0) {
      throw new Error(`Row ${lineNo} (${slug}): fee must be a valid non-negative number`);
    }

    const rules = row.rules
      .split('|')
      .map((item) => item.trim())
      .filter(Boolean);

    const preSub = row.preSub.toLowerCase() === 'true' || row.preSub === '1' || row.preSub.toLowerCase() === 'yes';

    const event: FestEvent = {
      id,
      slug,
      title: row.title,
      committeeId: row.committeeId,
      day: row.day,
      startTime: row.startTime,
      endTime: row.endTime,
      venue: row.venue,
      format: row.format,
      teamSize: row.teamSize || row.format,
      fee,
      prizePool: row.prizePool || undefined,
      preSub,
      preSubDeadline: row.preSubDeadline || undefined,
      description: row.description,
      rules,
      registrationUrl: row.registrationUrl,
      whatsappUrl: row.whatsappUrl,
      coordinatorName: row.coordinatorName,
      coordinatorPhone: row.coordinatorPhone,
      posterUrl: row.posterUrl || undefined,
      subtitle: row.subtitle || undefined,
      isFlagship: row.isFlagship?.toLowerCase() === 'true',
      onSpotEntry: row.onSpotEntry?.toLowerCase() === 'true',
    };

    events.push(event);
  });

  return events;
}

async function main() {
  const fileFlagIdx = process.argv.indexOf('--file');
  let rawCsv = '';

  if (fileFlagIdx !== -1 && process.argv[fileFlagIdx + 1]) {
    const filePath = path.resolve(process.cwd(), process.argv[fileFlagIdx + 1]);
    rawCsv = fs.readFileSync(filePath, 'utf8');
    console.log(`Reading CSV from local file: ${filePath}`);
  } else if (process.env.SHEET_CSV_URL) {
    const url = process.env.SHEET_CSV_URL;
    if (!url.startsWith('https://')) {
      throw new Error('SHEET_CSV_URL must start with https://');
    }
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch Sheet CSV (${response.status} ${response.statusText})`);
    }
    rawCsv = await response.text();
    console.log(`Fetched CSV from Google Sheets (${rawCsv.length} bytes)`);
  } else {
    // Validate the existing src/data/events.json when invoked with no external CSV source
    const jsonPath = path.resolve(process.cwd(), 'src/data/events.json');
    const existing = JSON.parse(fs.readFileSync(jsonPath, 'utf8')) as FestEvent[];
    const seenSlugs = new Set<string>();
    const seenIds = new Set<string>();
    for (const evt of existing) {
      if (seenIds.has(evt.id)) throw new Error(`Duplicate id in events.json: ${evt.id}`);
      if (seenSlugs.has(evt.slug)) throw new Error(`Duplicate slug in events.json: ${evt.slug}`);
      seenIds.add(evt.id);
      seenSlugs.add(evt.slug);
      if (evt.startTime && !TIME_RE.test(evt.startTime)) {
        throw new Error(`Invalid startTime format on ${evt.slug}: ${evt.startTime}`);
      }
      if (evt.endTime && !TIME_RE.test(evt.endTime)) {
        throw new Error(`Invalid endTime format on ${evt.slug}: ${evt.endTime}`);
      }
      if (evt.registrationUrl && !evt.registrationUrl.startsWith('https://')) {
        throw new Error(`Invalid HTTPS registrationUrl on ${evt.slug}`);
      }
      if (evt.whatsappUrl && !evt.whatsappUrl.startsWith('https://')) {
        throw new Error(`Invalid HTTPS whatsappUrl on ${evt.slug}`);
      }
    }
    console.log(`Validated ${existing.length} events in src/data/events.json (pass SHEET_CSV_URL or --file to sync from CSV).`);
    return;
  }

  const parsed = parseCsv(rawCsv);
  const validated = validateAndMap(parsed);
  const outPath = path.resolve(process.cwd(), 'src/data/events.json');
  fs.writeFileSync(outPath, `${JSON.stringify(validated, null, 2)}\n`, 'utf8');
  console.log(`Synced and validated ${validated.length} events -> ${outPath}`);
}

main().catch((err) => {
  console.error('sync-sheet failed:', err);
  process.exit(1);
});

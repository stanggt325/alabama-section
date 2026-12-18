import { FIELDS } from '../../src/lib/slot-application.js';

export function centralTime(iso) {
  return new Date(iso).toLocaleString('en-US', {
    timeZone: 'America/Chicago', year: 'numeric', month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  });
}

export function escHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** Spreadsheet header + rows for every application, newest last. */
export function exportTable(rows) {
  const headers = ['#', 'Submitted (Central)', 'Nationals year', ...FIELDS.map((f) => f.label)];
  const widths = [6, 22, 10, 24, 14, 28, 16, 16, 10, 50, 50, 12, 40, 12, 30, 50, 50];
  const body = rows.map((r) => [r.id, centralTime(r.submitted_at), r.slot_year, ...FIELDS.map((f) => r[f.col] ?? '')]);
  return { headers, rows: body, widths };
}

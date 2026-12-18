// GET /api/slots/export?exp=…&sig=… — every application as an .xlsx download.
// Only a link signed with EXPORT_SIGNING_KEY (sent in the notification email) opens it.
import { buildXlsx } from '../../_lib/xlsx.js';
import { verifyExportLink } from '../../_lib/sign.js';
import { exportTable } from '../../_lib/format.js';

const PRIVATE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };

function page(status, title, text) {
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<body style="font-family:system-ui,sans-serif;max-width:36rem;margin:4rem auto;padding:0 1rem;color:#141416">
<h1 style="font-size:1.4rem">${title}</h1><p>${text}</p><p><a href="/nationals-slots/">Nationals slots</a></p></body>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...PRIVATE } });
}

export async function onRequestGet({ request, env }) {
  if (!env.EXPORT_SIGNING_KEY || !env.DB) return page(503, 'Not available', 'The application download is not set up on this site.');
  const url = new URL(request.url);
  const check = await verifyExportLink(url.searchParams, env.EXPORT_SIGNING_KEY);
  if (check === 'expired') {
    return page(410, 'This download link has expired', 'Each new application email carries a fresh link. If none has come in lately, ask the webmaster for a new one.');
  }
  if (check !== 'ok') return page(403, 'Link not valid', 'This download link is not valid. Use the link from the most recent application email.');

  const { results } = await env.DB.prepare('SELECT * FROM slot_applications ORDER BY id').all();
  const table = exportTable(results || []);
  const file = buildXlsx({ sheetName: 'Applications', ...table });
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(file, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="alabama-nationals-slot-applications-${stamp}.xlsx"`,
      ...PRIVATE,
    },
  });
}

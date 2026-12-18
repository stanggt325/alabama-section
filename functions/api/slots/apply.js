// POST /api/slots/apply — store one Nationals slot application and email the coordinator.
//
// Bindings (Pages project settings; preview and production differ):
//   DB                 D1: alabama-section-slots-dev (previews) / alabama-section-slots (main)
//   MAILER             service binding to the alabama-section-mailer Worker
//   NOTIFY_TO          who gets the coordinator email (with the spreadsheet link); comma-separated.
//                      Previews: webmaster + coordinator (to preview the format); main: coordinator.
//                      Each must be a verified destination address in Email Routing.
// The applicant also gets a copy of their answers, without the spreadsheet link.
//   TURNSTILE_SECRET   Cloudflare Turnstile secret (spam check)
//   EXPORT_SIGNING_KEY signs the spreadsheet link; also salts the IP hash
import { FIELDS, SLOT_YEAR, validateApplication } from '../../../src/lib/slot-application.js';
import { exportLink, ipHash } from '../../_lib/sign.js';
import { centralTime, escHtml } from '../../_lib/format.js';

const MAX_PER_IP_PER_HOUR = 5;

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});

async function turnstileOk(token, ip, secret) {
  if (!token) return false;
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const out = await r.json().catch(() => ({}));
  return out.success === true;
}

export async function onRequestPost({ request, env, waitUntil }) {
  if (!env.DB || !env.TURNSTILE_SECRET || !env.EXPORT_SIGNING_KEY) {
    return json(503, { ok: false, message: 'Online applications are not set up yet. Please email the Section Coordinator.' });
  }
  let form;
  try { form = await request.formData(); } catch { return json(400, { ok: false, message: 'Could not read the form.' }); }

  // Honeypot: a field people never see (hidden, no autofill name). Bots fill every field.
  // Refuse rather than fake success, so a real person who somehow trips it knows to retry.
  if (String(form.get('hpt_leave_blank') || '').trim()) {
    return json(400, { ok: false, message: 'The spam check did not pass. Reload the page and try again.' });
  }

  const ip = request.headers.get('CF-Connecting-IP') || '';
  if (!(await turnstileOk(form.get('cf-turnstile-response'), ip, env.TURNSTILE_SECRET))) {
    return json(400, { ok: false, message: 'The spam check did not pass. Reload the page and try again.' });
  }

  const v = validateApplication(form);
  if (!v.ok) return json(422, { ok: false, message: 'Please fix the highlighted fields.', errors: v.errors });
  const d = v.data;

  const hash = await ipHash(ip, env.EXPORT_SIGNING_KEY);
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM slot_applications WHERE ip_hash = ? AND submitted_at > ?')
    .bind(hash, hourAgo).first('n');
  if (recent >= MAX_PER_IP_PER_HOUR) {
    return json(429, { ok: false, message: 'Too many applications from this connection. Please try again later.' });
  }

  const submittedAt = new Date().toISOString();
  const cols = FIELDS.map((f) => f.col);
  const insert = await env.DB.prepare(
    `INSERT INTO slot_applications (submitted_at, slot_year, ${cols.join(', ')}, ip_hash) VALUES (?, ?, ${cols.map(() => '?').join(', ')}, ?)`,
  ).bind(submittedAt, SLOT_YEAR, ...cols.map((c) => d[c]), hash).run();
  const id = insert.meta.last_row_id;

  // Coordinator email goes out after responding, so a slow send never fails the submission.
  waitUntil(notify(env, new URL(request.url).origin, id, submittedAt, d).catch((e) => console.error('notify failed', e)));

  // The applicant's copy is awaited (with a time limit) so the page can say whether it went.
  // On Cloudflare's free Workers plan this only reaches verified addresses, so it can fail;
  // the page then offers a printable copy instead.
  const copySent = await Promise.race([
    applicantCopy(env, id, submittedAt, d).then(() => true, (e) => { console.error('applicant copy failed', e); return false; }),
    new Promise((r) => setTimeout(() => r(false), 8000)),
  ]);

  return json(200, { ok: true, id, copySent });
}

const recipients = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);

async function sendMail(env, payload) {
  const res = await env.MAILER.fetch('https://mailer/send', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
  const out = await res.json().catch(() => ({}));
  if (!out.ok) throw new Error(`mailer: ${out.code || ''} ${out.error || res.status}`);
}

function answersHtml(d) {
  return FIELDS.map((f) => `<tr><th align="left" valign="top" style="padding:6px 12px 6px 0;color:#4a4a52;font-weight:600;white-space:nowrap">${escHtml(f.label)}</th><td style="padding:6px 0;white-space:pre-wrap">${escHtml(d[f.col] || '(blank)')}</td></tr>`).join('');
}

/** Copy of the application for the applicant. No spreadsheet link. */
async function applicantCopy(env, id, submittedAt, d) {
  if (!env.MAILER) throw new Error('MAILER missing');
  const when = centralTime(submittedAt);
  const contact = env.CONTACT_EMAIL || 'coordinator@alabamauspsa.org';
  const subject = `Your ${SLOT_YEAR} Nationals slot application (Alabama Section)`;
  const text = `Thanks for applying for a ${SLOT_YEAR} USPSA Nationals slot through the Alabama Section. This is a copy of the application we received on ${when}.

${FIELDS.map((f) => `${f.label}:\n${d[f.col] || '(blank)'}`).join('\n\n')}

Section Champions are offered slots first; any left over are awarded at large by majority vote of the Member Club Presidents (Bylaws Art. 11.A).
To change anything, email the Section Coordinator at ${contact}.`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#141416;max-width:640px">
<p style="margin:0 0 4px;color:#9b1c1c;font-weight:700;text-transform:uppercase;letter-spacing:.05em">USPSA Alabama Section</p>
<h2 style="margin:0 0 4px;font-size:20px">Your ${SLOT_YEAR} Nationals slot application</h2>
<p style="margin:0 0 16px;color:#6f6f7a">Received ${escHtml(when)}. This is your copy.</p>
<table cellspacing="0" cellpadding="0" style="border-collapse:collapse;width:100%">${answersHtml(d)}</table>
<p style="margin:24px 0 8px">Section Champions are offered slots first; any left over are awarded at large by majority vote of the Member Club Presidents (Bylaws Art. 11.A).</p>
<p style="margin:0;color:#6f6f7a;font-size:12px">To change anything, email the Section Coordinator at <a href="mailto:${escHtml(contact)}">${escHtml(contact)}</a>.</p>
</div>`;
  await sendMail(env, { kind: 'applicant', to: d.email, replyTo: contact, subject, text, html });
}

async function notify(env, origin, id, submittedAt, d) {
  const to = recipients(env.NOTIFY_TO);
  if (!env.MAILER || !to.length) { console.error('MAILER or NOTIFY_TO missing'); return; }
  const total = await env.DB.prepare('SELECT COUNT(*) AS n FROM slot_applications').first('n');
  const link = await exportLink(origin, env.EXPORT_SIGNING_KEY);
  const until = link.expires.toLocaleDateString('en-US', { timeZone: 'America/Chicago', month: 'long', day: 'numeric', year: 'numeric' });
  const when = centralTime(submittedAt);
  const oneLine = (s) => s.replace(/\s+/g, ' ').trim();

  const subject = oneLine(`${SLOT_YEAR} Nationals slot application: ${d.name} (${d.division}, ${d.classification})`).slice(0, 180);
  const textFields = FIELDS.map((f) => `${f.label}:\n${d[f.col] || '(blank)'}`).join('\n\n');
  const text = `New ${SLOT_YEAR} Nationals slot application #${id}, received ${when}.

${textFields}

Download all ${total} application${total === 1 ? '' : 's'} as a spreadsheet:
${link.url}
(This link works until ${until}. Each new application email carries a fresh one. Don't forward it: anyone with the link can download every applicant's details.)

Reply to this email to answer the applicant directly.
Sent by the application form on ${origin}.`;

  const rows = answersHtml(d);
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#141416;max-width:640px">
<p style="margin:0 0 4px;color:#9b1c1c;font-weight:700;text-transform:uppercase;letter-spacing:.05em">USPSA Alabama Section</p>
<h2 style="margin:0 0 4px;font-size:20px">${SLOT_YEAR} Nationals slot application #${id}</h2>
<p style="margin:0 0 16px;color:#6f6f7a">Received ${escHtml(when)}</p>
<table cellspacing="0" cellpadding="0" style="border-collapse:collapse;width:100%">${rows}</table>
<p style="margin:24px 0 8px"><a href="${escHtml(link.url)}" style="display:inline-block;background:#9b1c1c;color:#fff;text-decoration:none;padding:10px 16px;border-radius:6px;font-weight:600">Download all ${total} application${total === 1 ? '' : 's'} (Excel)</a></p>
<p style="margin:0;color:#6f6f7a;font-size:12px">This link works until ${until}. Each new application email carries a fresh one. Please don't forward it: anyone with the link can download every applicant's details. Reply to this email to answer the applicant directly.</p>
</div>`;

  await sendMail(env, { kind: 'coordinator', to, replyTo: d.email, subject, text, html });
  await env.DB.prepare('UPDATE slot_applications SET email_sent = 1 WHERE id = ?').bind(id).run();
}

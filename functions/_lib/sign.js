// HMAC-signed, expiring links for the applicant spreadsheet.
// The link carries ?exp=<unix seconds>&sig=<hex HMAC-SHA256(EXPORT_SIGNING_KEY, "slots-export:" + exp)>.
// Nobody can mint or extend one without the secret, and an old link dies on its own.
// Rotating EXPORT_SIGNING_KEY in the Pages project kills every link already sent.

const enc = new TextEncoder();

async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const EXPORT_LINK_DAYS = 30;

export async function exportLink(origin, secret, now = Date.now()) {
  const exp = Math.floor(now / 1000) + EXPORT_LINK_DAYS * 86400;
  const sig = await hmacHex(secret, `slots-export:${exp}`);
  return { url: `${origin}/api/slots/export?exp=${exp}&sig=${sig}`, expires: new Date(exp * 1000) };
}

export async function verifyExportLink(params, secret, now = Date.now()) {
  const exp = Number(params.get('exp'));
  const sig = String(params.get('sig') || '');
  if (!Number.isInteger(exp) || !/^[0-9a-f]{64}$/.test(sig)) return 'bad';
  if (exp * 1000 < now) return 'expired';
  return safeEqual(await hmacHex(secret, `slots-export:${exp}`), sig) ? 'ok' : 'bad';
}

/** Salted hash of the client IP, kept only to rate-limit repeat submissions. */
export async function ipHash(ip, secret) {
  return (await hmacHex(secret, `ip:${ip || 'unknown'}`)).slice(0, 32);
}

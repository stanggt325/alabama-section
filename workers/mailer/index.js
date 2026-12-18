// alabama-section-mailer
//
// Tiny private Worker that sends the site's emails for each Nationals slot
// application: the coordinator notice (kind "coordinator", binding EMAIL, pinned to
// an allowlist because it carries the spreadsheet link) and the applicant's copy
// (kind "applicant", binding APPLICANT_EMAIL, any address). Pages Functions can't
// hold a send_email binding, so the site calls this Worker through a service binding named MAILER. It has
// no public URL (workers.dev subdomain off, no routes), so only the site can reach it.
//
// On the Workers Free plan Cloudflare sends only to *verified destination addresses*
// in the account, so applicant copies fail (E_RECIPIENT_PLAN_RESTRICTED) unless the
// account is on Workers Paid with alabamauspsa.org onboarded as a sending domain.
// The binding is also pinned to an allowlist of recipients; to notify someone new,
// verify their address under Email Routing > Destination addresses, then add it to
// allowed_destination_addresses on this Worker's EMAIL binding.
//
// Deployed by hand through the Cloudflare API (it is not built by Pages).
export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 });
    const msg = await request.json();
    const binding = msg.kind === 'applicant' ? env.APPLICANT_EMAIL : env.EMAIL;
    if (!binding) return Response.json({ ok: false, code: 'NO_BINDING', error: `no binding for ${msg.kind}` }, { status: 500 });
    if (msg.kind === 'applicant' && (typeof msg.to !== 'string' || msg.to.includes(','))) {
      return Response.json({ ok: false, code: 'BAD_TO', error: 'applicant copy goes to one address' }, { status: 400 });
    }
    try {
      const res = await binding.send({
        from: { email: env.FROM_ADDRESS, name: env.FROM_NAME || 'USPSA Alabama Section' },
        to: msg.to,
        replyTo: msg.replyTo || undefined,
        subject: msg.subject,
        text: msg.text,
        html: msg.html,
      });
      return Response.json({ ok: true, messageId: res?.messageId });
    } catch (err) {
      console.error('send failed', err?.code, err?.message);
      return Response.json({ ok: false, code: err?.code || null, error: String(err?.message || err) }, { status: 502 });
    }
  },
};

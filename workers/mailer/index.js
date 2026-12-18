// alabama-section-mailer
//
// Tiny private Worker that sends the site's notification emails (today: one per
// Nationals slot application). Pages Functions can't hold a send_email binding,
// so the site calls this Worker through a service binding named MAILER. It has
// no public URL (workers.dev subdomain off, no routes), so only the site can reach it.
//
// alabamauspsa.org uses Email Routing only (not Email Sending), so Cloudflare
// lets this Worker send only to *verified destination addresses* in the account.
// The binding is also pinned to an allowlist of recipients; to notify someone new,
// verify their address under Email Routing > Destination addresses, then add it to
// allowed_destination_addresses on this Worker's EMAIL binding.
//
// Deployed by hand through the Cloudflare API (it is not built by Pages).
export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 });
    const msg = await request.json();
    try {
      const res = await env.EMAIL.send({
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

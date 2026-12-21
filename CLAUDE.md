# USPSA Alabama Section website

**This is not a Phoenix Gauge Studios project.** `~/CLAUDE.md` loads studio doctrine into
every project under the home directory; almost none of it applies here. This file overrides
it for this repo.

Personal GitHub (`stanggt325`), personal Cloudflare account, volunteer work for the USPSA
Alabama Section. Jeremy is the Section Webmaster; Rodney Hawkins is the Section Coordinator.

## What does not apply

- No release lanes (Dev / Alpha / Production), no `npm run bump`, no build serials, no
  version discipline. This is a static website: push to `main`, Cloudflare Pages deploys.
- No EAS, no app stores, no IAP, no ads, no RevenueCat, no store release notes.
- No PGS monetization doctrine, player archetypes, or category strategy.
- Nothing here belongs in a PGS repo, the PGS org, or pgs-intel.

## What does carry over

- **Dependency caution.** `.npmrc` sets `ignore-scripts=true`. Install new packages with
  `npm install --before=<14 days ago>` so a freshly published (possibly compromised)
  version is never pulled.
- **US spelling** in all public-facing copy.
- Light on em-dashes in prose.

## Accounts

`gh` holds two logins. Run `gh auth status` first; this repo needs `stanggt325`
(`gh auth switch` to change). Pushing as `jeremy-phoenix-gauge` fails with a 403.

## Stack

Astro 7, static output, no adapter. Content is markdown under `src/content/` validated by
`src/content.config.ts`; a bad category or missing date fails the build rather than
publishing a broken page. `src/data/site.ts` holds officers, championship history, and
links. Deploys from `main` via Cloudflare Pages (`npm run build` → `dist`).

`wrangler.jsonc` exists only so that a Workers-style deploy does not auto-install
`@astrojs/cloudflare`, which does not build against Astro 7. Pages ignores it. Do not
delete it.

### Nationals slot application (the site's only server code)

`/nationals-slots/apply/` posts to Pages Functions in `functions/api/slots/`:
`apply.js` checks Turnstile and a honeypot, rate-limits by hashed IP, writes to D1, then
emails the notification through the `alabama-section-mailer` Worker (source in
`workers/mailer/`, deployed by hand; Pages Functions can't hold a `send_email` binding).
`export.js` serves every application as `.xlsx`, only behind an HMAC-signed link that
expires after 30 days (`functions/_lib/sign.js`). Fields live in
`src/lib/slot-application.js`; table in `db/schema.sql`. Besides the bylaws' sample
application, the form asks residency, good standing, champion vs at-large, and volunteer
hours, because Art. 3.B and 11 require them (Jeremy, Dec 18, 2026). `DIVISIONS` is the current
cycle's match only (2027 Lo-Cap: Single Stack, Revolver, Limited 10, Production; Jeremy, Dec 20).

Bindings are set on the Pages project, not in a config file, and differ per environment:
previews (dev) use D1 `alabama-section-slots-dev` and email `NOTIFY_TO` = Jeremy and Rodney
(comma-separated; Rodney added Dec 18, 2026 so he can see the format);
production uses `alabama-section-slots` and emails Rodney's verified Gmail directly
(the domain only has Email Routing, so sends must go to verified destination addresses,
not to coordinator@). When the coordinator changes: verify the new address, add it to the
mailer's `allowed_destination_addresses`, and update production `NOTIFY_TO`.

The 2027 cycle (Lo-Cap Nationals, 5 slots, window Dec 21, 2026 to Jan 15, 2027, notice by Jan 22, codes until Feb 6 (whole timeline moved a week on Dec 21; the PractiScore notice has the old dates), nonresidents
need a Match Director endorsement) comes from Rodney's Dec 18, 2026 PractiScore notice and lives
in `SLOT_MATCH`/`SLOT_WINDOW` in `src/lib/slot-application.js`; update both each cycle. Production
refuses applications outside the window; previews set `IGNORE_WINDOW=1` so dev stays testable.

Applicants get no email copy: on the Workers Free plan Cloudflare only sends to verified
addresses, and Jeremy chose a printable copy on the confirmation page over Workers Paid
(Dec 18, 2026).

## House rules for this site

- **Alabama Section content only.** Notices and the Calendar carry Section business:
  elections, meetings, bylaws, Nationals slots, the State Championship, club changes. Other
  Sections' matches, Area 6, and national news belong on uspsa.org, not here.
- **Unknowns get a blue "Coming soon" pill** (`src/components/Soon.astro`), never a bare
  TODO, dash, or invented placeholder. Source-level TODOs stay in code comments.
- **Accuracy over polish on governance pages.** Statements about bylaws, elections, slots,
  and money cite the article or policy section they come from. When the Section's bylaws
  conflict with USPSA policy, say so plainly rather than papering over it.
- The Section mark is the Census Bureau's Alabama outline (public domain). Crimson `#9b1c1c`
  and gold `#c9a84c` carry over from the State Championship brand.

## Context worth reading

- `docs/SECTION_RESPONSIBILITIES.md` — what a USPSA Section is actually obligated to do,
  with citations. Every page maps to something in it.
- `docs/LAUNCH_CHECKLIST.md` — what is still missing before the site is announced, by owner.

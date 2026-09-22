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

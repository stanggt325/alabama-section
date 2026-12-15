# Launch checklist

What has to be true before alabamauspsa.org is announced to the clubs as the Section's
site. Ordered by who it's blocked on. Every item below is a "Coming soon" pill on the
live site today; when the data lands, the pill goes away.

Scope rule while filling these in: **Alabama Section items only.** No Area 6, other
Sections, or USPSA national news in Notices or the Calendar. Those live on uspsa.org.

## Blocked on Jeremy

- [ ] **Domain.** Register alabamauspsa.org (it does not resolve yet), add it under the
      Pages project → Custom domains. `site` in `astro.config.mjs` is already set.
- [x] **Section email (interim).** Rodney's Gmail is live as `SITE.email` (his request,
      Dec 14 2026). A coordinator@ forward is still optional. Original item: decide the mailbox (e.g. `coordinator@alabamauspsa.org` via
      Cloudflare Email Routing → Rodney's inbox), then set `SITE.email` and the officer
      emails in `src/data/site.ts`. Contact page shows a pill until this exists.
- [ ] **Move the 2026 match book** under `/championship/2026/` and redirect
      alstateuspsa.com. Not a launch blocker; the Championship page links to
      alstateuspsa.com in the meantime.

## Blocked on Rodney (Section Coordinator)

- [x] **Executive Committee names.** From Bylaws Art. 12 (Sep 8, 2026), in the
      `representative` field of each `src/content/clubs/*.md`. Names only; their
      emails are not published without Jeremy's OK.
- [x] **His term dates and the next election date.** Apr 1, 2026 - Mar 31, 2028; next
      election by Mar 31, 2028. `SC_TERM` in `src/data/site.ts`.
- [ ] **Signed current bylaws.** The Sep 8, 2026 revision (unsigned Word copy) is now
      the current text at `/governance/bylaws/text/` (`src/docs/bylaws-2026-09-08.md`).
      Still needed: a signed copy and confirmation that USPSA has it on file.
- [ ] **2027 Nationals slot application window.** The method is now on
      `/nationals-slots/` from Bylaws Art. 11 (champions first, then at-large by
      application and club-president vote) and the application form is posted. Still
      needed: window, deadline, and how to submit, as a `nationals-slots` Notice.
- [ ] **2027 Executive Committee meeting date/time.** Virtual, within one month of the
      Championship (Art. 6). Shown as Coming soon on `/governance/meetings/`; add an
      event under `src/content/events/` once the date is set.
- [ ] **2026 financial accounting** (opening balance, income, expenses, closing) for
      `/governance/finances/`. Policy §5.3 requires it annually to the clubs.
- [x] **2025 and 2024 Championship results links**, and the 2025 host. `CHAMPIONSHIP_HISTORY`
      in `src/data/site.ts`.

## Blocked on the clubs (collect via Rodney or directly)

For each of the nine clubs, in `src/content/clubs/<club>.md`:

- [ ] `schedule` — match cadence ("2nd Saturday monthly, 9am")
- [ ] `address` + `mapUrl` — range address and a Google Maps link
- [ ] `practiscore` — the club's PractiScore club page URL
- [ ] `contact` — match director or club president name (public-facing, so ask first)

| Club | ID | Status |
|---|---|---|
| Brocks Gap Practical Shooters | AL16 | pending |
| Central Alabama Sport Shooters | AL02 | pending |
| Dothan Practical Shooters | AL18 | pending |
| East Alabama Gun Club | AL17 | pending |
| Last Resort Guns | AL20 | pending |
| Mobile Pistol Shooters Assn | AL03 | pending |
| Practical Shooters of Central Alabama | AL10 | pending |
| Rocket City Practical Shooters | AL13 | pending |
| Talladega Practical Shooters | AL05 | pending |

Also confirm with Rodney that these nine are the current membership; USPSA's Area 6
listing is the source and it lags club changes.

## Nice to have before launch, not blocking

- [ ] A Section logo or the USPSA Alabama Section mark, if one exists, for the header
      and favicon (currently a plain "AL" tile).
- [ ] A first real Notice from Rodney (introduction, what the site is for, the slot
      process change). Replaces the "new website" notice as the pinned item. Drafted
      Dec 15, 2026; waiting on Rodney's OK.
- [x] Art. 11 slots by lot: fixed in the Sep 8, 2026 revision (application + vote).
- [ ] Bylaws amendment adding a notice period for meetings and amendments.

## Definition of "live"

All of **Blocked on Jeremy** done, all of **Blocked on Rodney** except the 2026
accounting done, and at least `schedule` + `practiscore` filled for every club. At that
point no page shows a "Coming soon" pill in a place a shooter would need an answer, and
the site can be announced to the clubs and submitted to USPSA as the Section's URL.

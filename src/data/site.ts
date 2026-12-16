// Site-wide facts. Edit here, not in the pages.

export const SITE = {
  name: 'USPSA Alabama Section',
  shortName: 'Alabama Section',
  tagline: 'The local link to USPSA for Alabama clubs and shooters.',
  area: 'Area 6',
  // Section Coordinator contact. Role address, forwarded by Cloudflare Email Routing to the
  // current coordinator's inbox (set up Dec 15, 2026). Change the forward, not this, when
  // the coordinator changes.
  email: 'coordinator@alabamauspsa.org',
  webmaster: 'webmaster@alabamauspsa.org',
};

// Section officers. The bylaws define only the Section Coordinator (Art. 4.A);
// Webmaster is an appointed, non-voting role. The Executive Committee (club
// representatives, Art. 4.B) is listed separately from club data.
export const OFFICERS = [
  { role: 'Section Coordinator', name: 'Rodney Hawkins', club: '', email: SITE.email, term: 'Apr 1, 2026 - Mar 31, 2028' },
  { role: 'Webmaster', name: 'Jeremy Hughes', club: '', email: 'webmaster@alabamauspsa.org', term: 'Appointed' },
];

// Current Section Coordinator term. Bylaws Art. 7.D (rev. Sep 8, 2026): two-year term,
// fiscal year 1 Apr - 31 Mar, election every even year before 31 March.
export const SC_TERM = {
  start: 'April 1, 2026',
  end: 'March 31, 2028',
  nextElection: 'by March 31, 2028',
};

export const AREA_DIRECTOR = {
  name: 'Billy Herrington',
  title: 'USPSA Area 6 Director',
  url: 'https://uspsa.org/area6',
};

export type ChampionshipYear = {
  year: number;
  host: string;
  location: string;
  dates: string;
  results: string;
  matchbook?: string;
  registration?: string; // PractiScore registration page, shown until results exist
  sponsor?: string;
  venue?: string;
  logo?: string; // path under /public; shown on the featured card when set
  logoAlt?: string;
};

// Section Championship history. Older links point at the Wayback Machine because
// the previous section site is gone. Newer ones are PractiScore.
export const CHAMPIONSHIP_HISTORY: ChampionshipYear[] = [
  // 2027 facts from the championship site (alstateuspsa.com), read Dec 15, 2026.
  // Logo is the 2027 site's match-logo.webp (from Jeremy, Dec 15, 2026).
  { year: 2027, host: 'Talladega Practical Shooters', location: 'Talladega, AL', venue: 'CMP Talladega Marksmanship Park', dates: 'Apr 29 - May 2, 2027', results: '', registration: 'https://practiscore.com/2027-uspsa-alabama-state-championship-at-cmp/register', matchbook: 'https://alstateuspsa.com', logo: '/img/2027-match-logo.webp', logoAlt: '2027 USPSA Alabama State Championship: Forged in Fire logo' },
  // 2026 dates and results from Jeremy, Dec 15, 2026. alstateuspsa.com now shows 2027, so no match book link.
  { year: 2026, host: 'Talladega Practical Shooters', location: 'Talladega, AL', dates: 'Jun 11-14, 2026', results: 'https://practiscore.com/results/all/4a4b9bba-2fc4-41da-b517-4839308006a1' },
  { year: 2025, host: 'Rocket City Practical Shooters', location: 'Woodville, AL', dates: 'Apr 11-12, 2025', results: 'https://practiscore.com/results/all/bd334202-fa34-4b78-ab14-e0db09341e78' },
  { year: 2024, host: 'Rocket City Practical Shooters', location: 'Woodville, AL', dates: 'May 16-18, 2024', results: 'https://practiscore.com/results/all/945287d3-07bb-4012-a2b0-d0ebb37b6d1e' },
  { year: 2023, host: '', location: '', dates: '', results: 'https://practiscore.com/results/new/219458' },
  { year: 2022, host: '', location: '', dates: '', results: 'https://practiscore.com/results/new/161405' },
  { year: 2019, host: '', location: '', dates: '', results: 'https://practiscore.com/results/new/76329' },
  { year: 2018, host: '', location: '', dates: '', results: 'https://practiscore.com/results/new/52368' },
  { year: 2017, host: '', location: '', dates: '', results: 'https://practiscore.com/results/new/32687' },
  { year: 2016, host: '', location: '', dates: '', results: 'https://practiscore.com/results/new/17225' },
  { year: 2015, host: '', location: '', dates: '', results: 'https://web.archive.org/web/2016/https://www.uspsa.org/uspsa-display-match-results-detail.php?indx=13904' },
  { year: 2014, host: '', location: '', dates: '', results: 'https://web.archive.org/web/20150513221430/http://uspsaalabamasection.org/scores/AL2014Results.html' },
  { year: 2013, host: '', location: '', dates: '', results: 'https://web.archive.org/web/20131207034537/http://uspsaalabamasection.org/scores/AL2013Results.html' },
  { year: 2012, host: '', location: '', dates: '', results: 'https://web.archive.org/web/20131207034349/http://uspsaalabamasection.org/scores/AL2012Results.html' },
  { year: 2011, host: '', location: '', dates: '', results: 'https://web.archive.org/web/20131207032823/http://uspsaalabamasection.org/scores/AL2011Results.html' },
  { year: 2010, host: '', location: '', dates: '', results: 'https://web.archive.org/web/20131207033410/http://uspsaalabamasection.org/scores/AL2010Results.html' },
];

// Bylaws versions. The current revision (Sep 8, 2026) came from the Section Coordinator
// as an unsigned Word file on Dec 14, 2026. It is published as web text at
// /governance/bylaws/text/ rather than as a file, because the file lists the Executive
// Committee's personal email addresses. TODO: signed copy; USPSA filing confirmation.
export const BYLAWS = {
  current: { label: 'Alabama Section Bylaws (rev. September 8, 2026)', file: '/governance/bylaws/text/' },
  history: [
    { label: '2019 revision', file: '/docs/alabama-section-bylaws-2019.pdf' },
    { label: '2017 revision (archive.org)', file: 'https://web.archive.org/web/20180831071808/http://uspsaalabamasection.org/docs/alabamasectionbylaws20170418.pdf' },
    { label: '2015 revision (archive.org)', file: 'https://web.archive.org/web/20160324075705/http://uspsaalabamasection.org/docs/al_section_bylaws_20150101.pdf' },
    { label: '2013 revision (archive.org)', file: 'https://web.archive.org/web/20131207034027/http://uspsaalabamasection.org/docs/al_section_bylaws_20130201.pdf' },
  ],
};

export const USPSA_LINKS = [
  { label: 'USPSA.org', url: 'https://uspsa.org' },
  { label: 'USPSA Area 6', url: 'https://uspsa.org/area6' },
  { label: 'USPSA Bylaws', url: 'https://uspsa.org/documents/bylaws/Current.pdf' },
  { label: 'Section Operations & Governance Policy', url: 'https://s3.uspsa.io/bylaws/OCT2025/USPSA%20-%20Section%20Operations%20And%20Governance%20Policy.pdf' },
  { label: 'Nationals Slot Policy', url: 'https://uspsa.org/policies/Nationals-Policies' },
  { label: 'USPSA Rulebooks', url: 'https://uspsa.org/rules' },
  { label: 'NROI (Range Officer Institute)', url: 'https://uspsa.org/nroi' },
  { label: 'PractiScore', url: 'https://practiscore.com' },
];

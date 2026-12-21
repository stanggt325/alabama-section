// Nationals slot application: the fields, in bylaws order, shared by the form page
// (src/pages/nationals-slots/apply.astro) and the Pages Functions that store and
// export submissions (functions/api/slots/*). Plain JS so both sides can import it.
//
// Source: "Alabama Section Nationals Slot Application", last two pages of the Section
// bylaws (revised Sep 8, 2026), required by Art. 11.A. Wording below is the bylaws'.

/** Nationals year the current applications are for. Bump each cycle. */
export const SLOT_YEAR = 2027;

/**
 * This cycle's match and application window, from the Section's notice sent through
 * PractiScore on Dec 18, 2026 (Rodney Hawkins, Section Coordinator). Times are Central.
 * The server refuses applications outside the window on production; previews ignore it
 * (IGNORE_WINDOW=1) so the form can be tested any time.
 */
// Spelled as on USPSA's own major-match list ("2027 USPSA Lo-Cap Nationals"), checked Dec 21, 2026.
export const SLOT_MATCH = { name: 'Lo-Cap Nationals', place: 'Mesa, AZ', dates: 'April 16-18, 2027', slots: 5 };
export const SLOT_WINDOW = {
  opens: '2026-12-21T00:00:00-06:00',
  closes: '2027-01-15T23:59:59-06:00', // Jan 8 in the notice; Jeremy moved it a week, Dec 21, 2026
  opensText: 'Monday, December 21, 2026',
  closesText: 'Friday, January 15, 2027',
  notifyBy: 'January 22, 2027', // Jan 15 in the notice; Jeremy shifted the timeline a week, Dec 21, 2026
  preRegUntil: 'February 6, 2027', // Jan 30 in the notice; Rodney moved it a week for the holidays (told Jeremy by text, Dec 21, 2026)
};
/** 'before' | 'open' | 'closed' for a given time (ms since epoch). */
export function windowState(now = Date.now()) {
  if (now < Date.parse(SLOT_WINDOW.opens)) return 'before';
  if (now > Date.parse(SLOT_WINDOW.closes)) return 'closed';
  return 'open';
}

/** Turnstile site key (public by design). Widget "Alabama Section Nationals slot application". */
export const TURNSTILE_SITEKEY = '0x4AAAAAAG2PAEmibh4SFh3J';

/** Divisions at this cycle's match. 2027 Lo-Cap Nationals: Jeremy, Dec 20, 2026. */
export const DIVISIONS = ['Single Stack', 'Revolver', 'Limited 10', 'Production'];

export const CLASSIFICATIONS = ['GM', 'M', 'A', 'B', 'C', 'D', 'U'];

export const YES_NO = ['Yes', 'No'];

export const APPLYING_AS = ['Section Champion', 'At-large'];

/**
 * Every field the form collects, in the order the email and spreadsheet show them.
 * `col` is the D1 column, `label` the spreadsheet header, `width` its column width.
 * `max` caps length (Excel holds 32,767 characters a cell; we stay far below that).
 * Fields marked "Art." were added from the bylaws text on Jeremy's word (Dec 18, 2026);
 * the rest are the bylaws' sample application as written.
 */
export const FIELDS = [
  { col: 'name',               label: 'Name',                 max: 120,  width: 24 },
  { col: 'uspsa_number',       label: 'USPSA number',         max: 20,   width: 14 },
  { col: 'email',              label: 'Email',                max: 200,  width: 28 },
  { col: 'phone',              label: 'Phone',                max: 40,   width: 16 },
  // Art. 3.B: Section members are USPSA members in good standing who live in Alabama.
  { col: 'al_resident',        label: 'Alabama resident',     max: 3,    width: 10, options: YES_NO },
  // Art. 11.C: a nonmember may get an unclaimed slot if a regular at Section matches.
  { col: 'section_matches',    label: 'Section matches attended regularly (non-residents)', max: 2000, width: 36, requiredIf: ['al_resident', 'No'] },
  // Section notice, Dec 18, 2026: nonresidents need their Match Director's endorsement.
  { col: 'md_endorsement',     label: "Endorsing Match Director, club and email (non-residents)", max: 300, width: 32, requiredIf: ['al_resident', 'No'] },
  { col: 'uspsa_good_standing', label: 'USPSA member in good standing', max: 3, width: 12, options: YES_NO },
  // Art. 11.A-B: champions first; champions apply only when slots run short.
  { col: 'applying_as',        label: 'Applying as',          max: 20,   width: 16, options: APPLYING_AS },
  { col: 'champion_title',     label: 'Section Champion title (division, year)', max: 200, width: 24, requiredIf: ['applying_as', 'Section Champion'] },
  { col: 'division',           label: 'Division',             max: 40,   width: 16, options: DIVISIONS },
  { col: 'classification',     label: 'Classification',       max: 4,    width: 10, options: CLASSIFICATIONS },
  { col: 'local_matches',      label: 'Local match performance', max: 6000, width: 50 },
  { col: 'major_matches',      label: 'Major match performance', max: 6000, width: 50 },
  { col: 'world_shoot',        label: 'Intends to attend World Shoot or another international match', max: 3, width: 14, options: YES_NO },
  { col: 'world_shoot_events', label: 'Qualifying events and scores', max: 4000, width: 40, requiredIf: ['world_shoot', 'Yes'] },
  { col: 'prior_slot',         label: 'Prior at-large slot from the Section', max: 3, width: 12, options: YES_NO },
  { col: 'prior_slot_detail',  label: 'Most recent at-large slot', max: 1000, width: 30, requiredIf: ['prior_slot', 'Yes'] },
  // Art. 11.A asks for volunteer hours, which the sample application leaves out.
  { col: 'volunteer_hours',    label: 'Volunteer hours (previous calendar year)', max: 6, width: 12, numeric: true },
  { col: 'volunteering',       label: 'Volunteering',         max: 6000, width: 50 },
  { col: 'additional_info',    label: 'Additional information', max: 6000, width: 50 },
];

/** Strip control characters that break XML/email headers; keep tabs and newlines. */
function clean(v) {
  return String(v ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFFFE\uFFFF]/g, '')
    .trim();
}

/**
 * Validate a submission (FormData or plain object).
 * Returns { ok: true, data } or { ok: false, errors: { col: message } }.
 */
export function validateApplication(input) {
  const get = (k) => (typeof input.get === 'function' ? input.get(k) : input[k]);
  const data = {};
  const errors = {};
  for (const f of FIELDS) data[f.col] = clean(get(f.col));

  for (const f of FIELDS) {
    const v = data[f.col];
    const required = f.requiredIf ? data[f.requiredIf[0]] === f.requiredIf[1] : true;
    if (!f.requiredIf || required) {
      if (required && !v) { errors[f.col] = 'Required.'; continue; }
    } else {
      // Conditional field whose condition is not met: drop whatever was typed.
      data[f.col] = '';
      continue;
    }
    if (v.length > f.max) errors[f.col] = `Keep this under ${f.max.toLocaleString('en-US')} characters.`;
    if (f.options && !f.options.includes(v)) errors[f.col] = 'Pick one of the listed options.';
    if (f.numeric && !/^\d{1,4}(\.\d)?$/.test(v)) errors[f.col] = 'Enter a number of hours, like 40.';
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Enter a valid email address.';
  const num = data.uspsa_number.replace(/[\s-]/g, '');
  if (num && !(/^[A-Za-z0-9]{2,12}$/.test(num) && /\d/.test(num))) {
    errors.uspsa_number = 'Enter your USPSA number, like A123456, TY12345, or L1234.';
  }
  if (data.phone && (data.phone.replace(/\D/g, '').length < 10)) errors.phone = 'Enter a phone number with area code.';
  if (data.uspsa_number) data.uspsa_number = data.uspsa_number.replace(/[\s-]/g, '').toUpperCase();

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

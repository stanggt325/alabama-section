// Nationals slot application: the fields, in bylaws order, shared by the form page
// (src/pages/nationals-slots/apply.astro) and the Pages Functions that store and
// export submissions (functions/api/slots/*). Plain JS so both sides can import it.
//
// Source: "Alabama Section Nationals Slot Application", last two pages of the Section
// bylaws (revised Sep 8, 2026), required by Art. 11.A. Wording below is the bylaws'.

/** Nationals year the current applications are for. Bump each cycle. */
export const SLOT_YEAR = 2027;

/** Turnstile site key (public by design). Widget "Alabama Section Nationals slot application". */
export const TURNSTILE_SITEKEY = '0x4AAAAAAG2PAEmibh4SFh3J';

export const DIVISIONS = [
  'Open', 'Carry Optics', 'Limited', 'Limited Optics',
  'Production', 'PCC', 'Single Stack', 'Revolver',
];

export const CLASSIFICATIONS = ['GM', 'M', 'A', 'B', 'C', 'D', 'U'];

export const YES_NO = ['Yes', 'No'];

/**
 * Every field the form collects. `col` is the D1 column, `label` the spreadsheet header.
 * `max` caps length (Excel holds 32,767 characters a cell; we stay far below that).
 */
export const FIELDS = [
  { col: 'name',               label: 'Name',                 max: 120 },
  { col: 'uspsa_number',       label: 'USPSA number',         max: 20 },
  { col: 'email',              label: 'Email',                max: 200 },
  { col: 'phone',              label: 'Phone',                max: 40 },
  { col: 'division',           label: 'Division',             max: 40,   options: DIVISIONS },
  { col: 'classification',     label: 'Classification',       max: 4,    options: CLASSIFICATIONS },
  { col: 'local_matches',      label: 'Local match performance', max: 6000 },
  { col: 'major_matches',      label: 'Major match performance', max: 6000 },
  { col: 'world_shoot',        label: 'Intends to attend World Shoot', max: 3, options: YES_NO },
  { col: 'world_shoot_events', label: 'World Shoot qualifying events and scores', max: 4000, requiredIf: ['world_shoot', 'Yes'] },
  { col: 'prior_slot',         label: 'Prior at-large slot from the Section', max: 3, options: YES_NO },
  { col: 'prior_slot_detail',  label: 'Most recent at-large slot', max: 1000, requiredIf: ['prior_slot', 'Yes'] },
  { col: 'volunteering',       label: 'Volunteering',         max: 6000 },
  { col: 'additional_info',    label: 'Additional information', max: 6000 },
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

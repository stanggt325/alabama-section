-- Nationals slot applications (Bylaws Art. 11.A). One row per submission.
-- Two databases share this schema: alabama-section-slots (production, main)
-- and alabama-section-slots-dev (every preview branch, including dev).
CREATE TABLE IF NOT EXISTS slot_applications (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  submitted_at        TEXT    NOT NULL,              -- ISO 8601 UTC
  slot_year           INTEGER NOT NULL,              -- Nationals year applied for
  name                TEXT    NOT NULL,
  uspsa_number        TEXT    NOT NULL,
  email               TEXT    NOT NULL,
  phone               TEXT    NOT NULL,
  division            TEXT    NOT NULL,
  classification      TEXT    NOT NULL,
  local_matches       TEXT    NOT NULL,
  major_matches       TEXT    NOT NULL,
  world_shoot         TEXT    NOT NULL,              -- 'Yes' | 'No'
  world_shoot_events  TEXT    NOT NULL DEFAULT '',
  prior_slot          TEXT    NOT NULL,              -- 'Yes' | 'No'
  prior_slot_detail   TEXT    NOT NULL DEFAULT '',
  volunteering        TEXT    NOT NULL,
  additional_info     TEXT    NOT NULL,
  ip_hash             TEXT    NOT NULL DEFAULT '',   -- salted hash, for rate limiting only
  email_sent          INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_slot_apps_ip_time ON slot_applications (ip_hash, submitted_at);

-- Dec 18, 2026: questions added from the bylaws text (Art. 3.B, 11.A-C).
-- Run once on each database; new columns default to '' for rows already stored.
ALTER TABLE slot_applications ADD COLUMN al_resident         TEXT NOT NULL DEFAULT '';
ALTER TABLE slot_applications ADD COLUMN section_matches     TEXT NOT NULL DEFAULT '';
ALTER TABLE slot_applications ADD COLUMN uspsa_good_standing TEXT NOT NULL DEFAULT '';
ALTER TABLE slot_applications ADD COLUMN applying_as         TEXT NOT NULL DEFAULT '';
ALTER TABLE slot_applications ADD COLUMN champion_title      TEXT NOT NULL DEFAULT '';
ALTER TABLE slot_applications ADD COLUMN volunteer_hours     TEXT NOT NULL DEFAULT '';

-- Dec 19, 2026: Section notice (Dec 18) requires a Match Director endorsement for nonresidents.
ALTER TABLE slot_applications ADD COLUMN md_endorsement TEXT NOT NULL DEFAULT '';

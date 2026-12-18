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

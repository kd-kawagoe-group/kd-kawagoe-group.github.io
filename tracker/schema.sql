CREATE TABLE IF NOT EXISTS visits (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  ts       INTEGER NOT NULL,
  ip       TEXT,
  country  TEXT,
  region   TEXT,
  city     TEXT,
  path     TEXT,
  title    TEXT,
  referrer TEXT,
  ua       TEXT
);
CREATE INDEX IF NOT EXISTS idx_visits_ts ON visits (ts);
CREATE INDEX IF NOT EXISTS idx_visits_ip ON visits (ip);

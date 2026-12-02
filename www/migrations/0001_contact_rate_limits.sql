CREATE TABLE IF NOT EXISTS contact_rate_limits (
  bucket TEXT PRIMARY KEY NOT NULL,
  hits INTEGER NOT NULL CHECK (hits > 0),
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS contact_rate_limits_expiry ON contact_rate_limits(expires_at);

CREATE TABLE rooms (
  id TEXT PRIMARY KEY,
  host TEXT NOT NULL UNIQUE,
  guest TEXT,
  book INTEGER NOT NULL,
  starts INTEGER,
  a INTEGER NOT NULL DEFAULT 0,
  b INTEGER NOT NULL DEFAULT 0,
  winner TEXT,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX rooms_expiry ON rooms(expires);

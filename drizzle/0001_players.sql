CREATE TABLE players (
  id TEXT PRIMARY KEY NOT NULL DEFAULT (lower(hex(randomblob(16)))),
  identity TEXT NOT NULL UNIQUE,
  progress TEXT NOT NULL DEFAULT '{}',
  revision INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE player_sessions (
  digest TEXT PRIMARY KEY NOT NULL,
  player TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
CREATE INDEX sessions_expiry ON player_sessions(expires);
CREATE INDEX sessions_owner ON player_sessions(player);
CREATE TABLE login_codes (
  identity TEXT PRIMARY KEY NOT NULL,
  challenge TEXT NOT NULL UNIQUE,
  proof TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires INTEGER NOT NULL
);
CREATE INDEX codes_expiry ON login_codes(expires);
CREATE TABLE mail_limits (
  bucket TEXT PRIMARY KEY NOT NULL,
  hits INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX limits_expiry ON mail_limits(expires);

ALTER TABLE rooms ADD COLUMN host_player TEXT;
ALTER TABLE rooms ADD COLUMN guest_player TEXT;
CREATE INDEX host_rooms ON rooms(host_player, expires);
CREATE INDEX guest_rooms ON rooms(guest_player, expires);

-- Private snapshots survive room cleanup. No room secrets or opponent identifiers.
CREATE TABLE duel_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  book INTEGER NOT NULL,
  won INTEGER NOT NULL,
  mine INTEGER NOT NULL,
  theirs INTEGER NOT NULL,
  ended INTEGER NOT NULL
);
CREATE INDEX results_by_player ON duel_results(player, id DESC);
CREATE TRIGGER record_result AFTER UPDATE OF winner ON rooms
WHEN OLD.winner IS NULL AND NEW.winner IS NOT NULL AND NEW.guest IS NOT NULL
BEGIN
  INSERT INTO duel_results (player, book, won, mine, theirs, ended)
    SELECT NEW.host_player, NEW.book, NEW.winner='a', NEW.a, NEW.b, unixepoch()*1000
      WHERE NEW.host_player IS NOT NULL
    UNION ALL
    SELECT NEW.guest_player, NEW.book, NEW.winner='b', NEW.b, NEW.a, unixepoch()*1000
      WHERE NEW.guest_player IS NOT NULL;
END;

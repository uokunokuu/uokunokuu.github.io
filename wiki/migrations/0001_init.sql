CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  name_key TEXT NOT NULL UNIQUE,
  token_hash TEXT NOT NULL UNIQUE,
  is_admin INTEGER NOT NULL DEFAULT 0,
  blocked INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE TABLE revisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  article_id TEXT NOT NULL,
  title TEXT NOT NULL,
  ai TEXT NOT NULL,
  mark TEXT NOT NULL,
  body TEXT NOT NULL,
  user_id INTEGER NOT NULL REFERENCES users(id),
  created_at INTEGER NOT NULL
);
CREATE INDEX revisions_article ON revisions(article_id, id);
CREATE INDEX revisions_user ON revisions(user_id, created_at);
CREATE TABLE reports (
  id INTEGER PRIMARY KEY,
  article_id TEXT NOT NULL,
  user_id INTEGER NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE VIEW articles AS
  SELECT r.*, u.name AS editor FROM revisions r JOIN users u ON u.id = r.user_id
  WHERE r.id = (SELECT MAX(id) FROM revisions WHERE article_id = r.article_id);

CREATE TABLE IF NOT EXISTS media_blob (
  id text PRIMARY KEY REFERENCES media(id) ON DELETE CASCADE,
  original bytea NOT NULL,
  preview bytea
);
CREATE TABLE IF NOT EXISTS media_part (
  owner text NOT NULL REFERENCES person(id),
  upload_key text NOT NULL,
  part int NOT NULL,
  bytes bytea NOT NULL,
  PRIMARY KEY (owner, upload_key, part)
);
ALTER TABLE media_blob ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_part ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE media_blob, media_part FROM PUBLIC;

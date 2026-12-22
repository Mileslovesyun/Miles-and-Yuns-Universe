CREATE TABLE IF NOT EXISTS person (
 id text PRIMARY KEY CHECK (id IN ('miles','yun')),
 name text NOT NULL,
 password_hash text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS device (
 id text PRIMARY KEY,
 person text NOT NULL REFERENCES person(id),
 label text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 revoked_at timestamptz
);
CREATE TABLE IF NOT EXISTS session (
 digest text PRIMARY KEY,
 device_id text NOT NULL REFERENCES device(id),
 person text NOT NULL REFERENCES person(id),
 expires_at timestamptz NOT NULL,
 revoked_at timestamptz
);
CREATE INDEX IF NOT EXISTS session_owner_idx ON session(person, expires_at);
CREATE TABLE IF NOT EXISTS chat_counter (id int PRIMARY KEY CHECK (id=1), seq bigint NOT NULL);
INSERT INTO chat_counter(id,seq) VALUES(1,0) ON CONFLICT DO NOTHING;
CREATE TABLE IF NOT EXISTS message (
 seq bigint PRIMARY KEY, id text UNIQUE NOT NULL, client_id text NOT NULL,
 sender text NOT NULL REFERENCES person(id), kind text NOT NULL,
 body text NOT NULL DEFAULT '', reply_to bigint REFERENCES message(seq),
 media_id text, created_at timestamptz NOT NULL DEFAULT now(), edited_at timestamptz,
 deleted_at timestamptz, UNIQUE(sender,client_id)
);
CREATE INDEX IF NOT EXISTS message_search_idx ON message USING gin (to_tsvector('simple', body));
CREATE TABLE IF NOT EXISTS read_state (
 person text PRIMARY KEY REFERENCES person(id), seq bigint NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reaction (
 seq bigint NOT NULL REFERENCES message(seq), person text NOT NULL REFERENCES person(id),
 emoji text NOT NULL, PRIMARY KEY(seq,person,emoji)
);
CREATE TABLE IF NOT EXISTS pin (
 seq bigint PRIMARY KEY REFERENCES message(seq), by_person text NOT NULL REFERENCES person(id)
);
CREATE TABLE IF NOT EXISTS bookmark (
 seq bigint NOT NULL REFERENCES message(seq), person text NOT NULL REFERENCES person(id),
 hidden boolean NOT NULL DEFAULT false, PRIMARY KEY(seq,person)
);
CREATE TABLE IF NOT EXISTS media (
 id text PRIMARY KEY, owner text NOT NULL REFERENCES person(id),
 name text NOT NULL, mime text NOT NULL, bytes int NOT NULL, digest text NOT NULL,
 thumbnail boolean NOT NULL DEFAULT false, upload_key text, created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE media ADD COLUMN IF NOT EXISTS upload_key text;
CREATE UNIQUE INDEX IF NOT EXISTS media_upload_key_idx ON media(owner,upload_key) WHERE upload_key IS NOT NULL;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='message_media_fk') THEN
  ALTER TABLE message ADD CONSTRAINT message_media_fk FOREIGN KEY(media_id) REFERENCES media(id) ON DELETE RESTRICT;
 END IF;
END $$;
CREATE TABLE IF NOT EXISTS album (
 id text PRIMARY KEY, owner text NOT NULL REFERENCES person(id),
 title text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS memory (
 id text PRIMARY KEY, author text NOT NULL REFERENCES person(id),
 album_id text REFERENCES album(id), media_id text REFERENCES media(id),
 source_seq bigint REFERENCES message(seq), title text NOT NULL,
 description text NOT NULL DEFAULT '', place text NOT NULL DEFAULT '',
 day date NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS memory_day_idx ON memory(day DESC,id DESC);
CREATE TABLE IF NOT EXISTS alert_outbox (
 id text PRIMARY KEY, person text NOT NULL REFERENCES person(id),
 kind text NOT NULL, ref text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);

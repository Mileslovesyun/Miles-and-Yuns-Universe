CREATE TABLE IF NOT EXISTS frame (
 host text PRIMARY KEY,
 memory_id text REFERENCES memory(id) ON DELETE SET NULL,
 revision int NOT NULL DEFAULT 0,
 updated_by text REFERENCES person(id),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS diary (
 id text PRIMARY KEY,
 author text NOT NULL REFERENCES person(id),
 audience text NOT NULL CHECK (audience IN ('private','shared')),
 title text NOT NULL,
 body text NOT NULL,
 day date NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS letter (
 id text PRIMARY KEY,
 author text NOT NULL REFERENCES person(id),
 recipient text NOT NULL REFERENCES person(id),
 title text NOT NULL,
 body text NOT NULL,
 sealed_at timestamptz NOT NULL DEFAULT now(),
 opened_at timestamptz
);
CREATE TABLE IF NOT EXISTS capsule (
 id text PRIMARY KEY,
 author text NOT NULL REFERENCES person(id),
 title text NOT NULL,
 body text NOT NULL,
 open_at timestamptz NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);

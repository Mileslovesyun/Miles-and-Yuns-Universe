CREATE TABLE IF NOT EXISTS profile_photo (
  person text PRIMARY KEY REFERENCES person(id),
  media_id text NOT NULL REFERENCES media(id),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS push_subscription (
  id text PRIMARY KEY,
  person text NOT NULL REFERENCES person(id),
  device_id text NOT NULL REFERENCES device(id),
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE profile_photo ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscription ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE profile_photo, push_subscription FROM PUBLIC;

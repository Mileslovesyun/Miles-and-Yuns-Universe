CREATE TABLE IF NOT EXISTS character_asset (
  id text PRIMARY KEY,
  mime text NOT NULL,
  bytes bytea NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS world_seat (
  person text PRIMARY KEY REFERENCES person(id),
  device_id text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS world_share (
  id text PRIMARY KEY,
  from_person text NOT NULL REFERENCES person(id),
  to_person text NOT NULL REFERENCES person(id),
  anchor_id text NOT NULL,
  status text NOT NULL CHECK (status IN ('invited', 'active')),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS world_pose (
  person text PRIMARY KEY REFERENCES person(id),
  x double precision NOT NULL,
  y double precision NOT NULL,
  z double precision NOT NULL,
  yaw double precision NOT NULL,
  moving boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE character_asset ENABLE ROW LEVEL SECURITY;
ALTER TABLE world_seat ENABLE ROW LEVEL SECURITY;
ALTER TABLE world_share ENABLE ROW LEVEL SECURITY;
ALTER TABLE world_pose ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE character_asset, world_seat, world_share, world_pose FROM PUBLIC;

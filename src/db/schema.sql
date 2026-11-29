-- Idempotent: runs on every server start. Replace with real migrations once
-- the schema needs to change in place.

CREATE TABLE IF NOT EXISTS players (
  id              uuid PRIMARY KEY,
  created_at      timestamptz NOT NULL DEFAULT now(),
  -- Set by the billing webhook; null or past means not a supporter.
  supporter_until timestamptz
);

-- One row per question a player has answered in a given mode on a given day.
CREATE TABLE IF NOT EXISTS submissions (
  player_id   uuid NOT NULL REFERENCES players(id),
  fandom      text NOT NULL,
  question_id text NOT NULL,
  mode        text NOT NULL CHECK (mode IN ('daily', 'practice')),
  day         date NOT NULL,
  guess       text NOT NULL,
  answer_id   text,                      -- null = miss
  share       double precision,          -- rarity at the moment of answering
  points      integer NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (player_id, fandom, question_id, mode, day)
);

-- How often each answer has been given in daily play. Drives rarity.
CREATE TABLE IF NOT EXISTS answer_counts (
  fandom      text NOT NULL,
  question_id text NOT NULL,
  answer_id   text NOT NULL,
  count       integer NOT NULL DEFAULT 0,
  PRIMARY KEY (fandom, question_id, answer_id)
);

-- Extra practice questions earned (e.g. by a rewarded ad) on a given day.
CREATE TABLE IF NOT EXISTS practice_grants (
  player_id uuid NOT NULL REFERENCES players(id),
  day       date NOT NULL,
  extra     integer NOT NULL DEFAULT 0,
  PRIMARY KEY (player_id, day)
);

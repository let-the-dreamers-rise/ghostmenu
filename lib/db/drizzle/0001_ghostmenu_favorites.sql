-- Additive migration: add `favorited` flag to recommendations so users
-- can save picks and revisit them from a separate Saved list.
-- Safe to run against an existing database; defaults to false so all
-- pre-existing rows remain unsaved.

ALTER TABLE "recommendations"
  ADD COLUMN IF NOT EXISTS "favorited" boolean NOT NULL DEFAULT false;

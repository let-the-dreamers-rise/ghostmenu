-- Additive migration: add `owner_id` column to recommendations so that
-- each visitor only sees their own picks on /history. Owner ids are
-- anonymous device tokens set by the API server in a long-lived cookie.
-- Nullable so any pre-existing rows remain valid (they are simply
-- unowned and won't show up in any visitor's history).

ALTER TABLE "recommendations"
  ADD COLUMN IF NOT EXISTS "owner_id" text;

CREATE INDEX IF NOT EXISTS "recommendations_owner_id_idx"
  ON "recommendations" ("owner_id");

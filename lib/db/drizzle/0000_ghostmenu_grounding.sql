-- Additive migration for GhostMenu launch.
-- Extends the existing `recommendations` table only — does NOT touch
-- conversations/messages and does NOT recreate any pre-existing data.
-- Safe to run against an existing database.

ALTER TABLE "recommendations"
  ADD COLUMN IF NOT EXISTS "restaurant_name" text;

ALTER TABLE "recommendations"
  ADD COLUMN IF NOT EXISTS "location" text;

ALTER TABLE "recommendations"
  ADD COLUMN IF NOT EXISTS "local_sources" jsonb NOT NULL DEFAULT '[]'::jsonb;

-- Ensure created_at is timestamptz on existing deployments.
ALTER TABLE "recommendations"
  ALTER COLUMN "created_at" TYPE timestamp with time zone
  USING "created_at" AT TIME ZONE 'UTC';

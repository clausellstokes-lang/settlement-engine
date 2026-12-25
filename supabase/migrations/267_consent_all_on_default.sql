-- -----------------------------------------------------------------------------
-- 267_consent_all_on_default.sql
--
-- A NEW ACCOUNT STARTS WITH ALL THREE SWITCHES ON (consent model v4, the server half). Joins after 266.
--
-- WRITTEN 2026-12-25, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- THE RULING
--   The owner's word of 2026-12-25: "Product analytics", "Forge research" and "Market research" are on for a person with an account until that person
--   turns them off. It takes the place of 197's ruling (research and market start off). `ai_prose` is reserved, gates nothing, and stays false.
--
-- -- WHAT THIS DOES
--   It sets the DEFAULT of public.profiles.telemetry_consent. A profile is made by handle_new_user, which names no consent, so a new account takes this
--   default. `market` is named here for the first time: until now an absent `market` counted as off, and it still does.
--
-- -- WHAT THIS DOES NOT DO
--   NO EXISTING ROW IS REWRITTEN, and none may be. An account opened before this file was told "It is off until you turn it on" of research and market,
--   and keeps that: its row says research false and names no market, and the server's clamp (supabase/functions/ingest-events) reads both as off. A row
--   with a `v` stamp holds what its person chose, and stands as it is. 197 could rewrite rows because it went toward less; this goes toward more, and
--   turning a switch on for a person who was told it was off is the harm that 124 and 197 both refused.
--   No row carries a `v` because of this file: the stamp is the mark of a person's own choice, and a default is nobody's.
--   Without an account there is no row and no switch, and so no research: the clamp answers "product" and no market for a signed-out visitor.
--
-- PROVENANCE OF THE COLUMN: 036 makes it (research off), 124 sets the default on, 194 brings the writer, the `v` stamp and the history of changes, 197
-- sets the default off and turns off the rows nobody had chosen. This is the fifth and last toucher.
--
-- RE-RUNNABLE: a plain SET DEFAULT.
--
-- @rollback: `alter table public.profiles alter column telemetry_consent set default '{"essential": true, "research": false, "ai_prose": false}'::jsonb;`
--   restores 197's default for new rows. The rows made meanwhile keep all three on: those people read "on until you turn it off" when they signed up. Set
--   the pages' words, src/lib/consent.js and the Privacy policy back in the same act.
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

alter table public.profiles
  alter column telemetry_consent
  set default '{"essential": true, "research": true, "ai_prose": false, "market": true}'::jsonb;

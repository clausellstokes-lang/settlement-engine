-- ════════════════════════════════════════════════════════════════════════════
-- 204 BACKFILL (OPTIONAL; THE OWNER's HAND; NOT A MIGRATION) — stored snapshots at rest
-- ════════════════════════════════════════════════════════════════════════════
-- Migration 204 already cures the READ: get_gallery_dossier returns every stored
-- `$veil.snapshot` through public._gallery_public_member_overrides, so a row stored before
-- the cure is served clean without this file. This file rewrites such rows AT REST, so the
-- table itself no longer holds a whole ledger, a stale second home, or a DM-wide copy under a
-- switch that is off. Run it ONLY after 204 is applied, as the owner (the helpers are not
-- executable by anon or authenticated).
--
-- ⚠ IT MOVES `updated_at` on every row it rewrites (the table's own set_updated_at_settlements
-- trigger): the gallery's "recently updated" order and each rewritten tile's date move with it.
-- Idempotent: a second run rewrites 0 rows. No other column moves.
--
-- STEP 1, BEFORE (read only; keep the two numbers):
--   snapshots_to_rewrite: public rows whose stored overrides differ from their public read.
--   public_dm_wide_snapshots: public rows, the switch off, whose stored snapshot carries a
--     top-level key the public projection removes (a copy frozen with the switch on).
select
  count(*) filter (where gallery_member_overrides is distinct from
    public._gallery_public_member_overrides(gallery_member_overrides, gallery_share_dm)) as snapshots_to_rewrite,
  count(*) filter (where gallery_share_dm is not true
    and jsonb_typeof(gallery_member_overrides #> '{$veil,snapshot}') = 'object'
    and exists (select 1 from jsonb_object_keys(gallery_member_overrides #> '{$veil,snapshot}') k
      where not (public._gallery_sanitize_public_json(gallery_member_overrides #> '{$veil,snapshot}') ? k))) as public_dm_wide_snapshots
from public.settlements
where is_public = true;

-- STEP 2, THE REWRITE:
update public.settlements
set gallery_member_overrides = public._gallery_public_member_overrides(gallery_member_overrides, gallery_share_dm)
where is_public = true
  and gallery_share_dm is not true
  and jsonb_typeof(gallery_member_overrides #> '{$veil,snapshot}') = 'object'
  and gallery_member_overrides is distinct from
    public._gallery_public_member_overrides(gallery_member_overrides, gallery_share_dm);

-- STEP 3, AFTER: run STEP 1 again; both numbers are 0.

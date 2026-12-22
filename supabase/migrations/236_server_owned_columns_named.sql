-- ----------------------------------------------------------------------------
-- 236_server_owned_columns_named.sql
--
-- THE SERVER'S OWN COLUMNS, SEVEN MORE NAMED (the twenty-fifth chair's order of 2026-12-22). Joins after 235.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 235.
--
-- -- WHAT THIS DOES
--   1. _guard_server_owned_columns(): 212's body with added lines alone. For settlements it also names public_slug,
--      unlisted_slug, parked_unlisted_slug and published_at; for saved_maps, public_slug, unlisted_slug and published_at. Each
--      is written by the server's own functions (publishing, stopping, a private link given, changed and ended); a new row
--      carries none. For settlements, gallery_updated_at, which the page writes itself, is held between 2000-01-01 and now: a
--      later value is written as now, an earlier one as 2000-01-01, and a row without one keeps none.
--   2. A stored date ahead of today comes back to today, once: gallery_updated_at and published_at of settlements, published_at
--      of saved_maps. The tables' triggers are off for it, so no other column moves.
--
-- -- WHAT THIS DOES NOT DO
--   No table, column, row rule, grant or default is touched; no address is changed; no date that is not ahead of today moves.
--
-- @rollback: restate _guard_server_owned_columns from 212. The dates brought to today stay.
-- ----------------------------------------------------------------------------

-- -- 1. the guard: 212's body, its added lines marked 236 ---------------------------------------------------
create or replace function public._guard_server_owned_columns()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_defaults jsonb;
  v_new jsonb := to_jsonb(new);
  v_old jsonb;
  v_col text;
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  v_defaults := case tg_table_name
    when 'settlements' then jsonb_build_object(
      'moderation_banned_at', null, 'moderation_banned_by', null, 'moderation_ban_reason', null,
      'admin_deleted_at', null, 'is_featured', false, 'featured_order', null, 'is_curated', false,
      'curated_order', null, 'view_count', 0, 'retention_expires_at', null, 'inactive_reason', null,
      'inactive_since', null, 'reactivated_free_at', null,
      -- 236: the addresses and the day of sharing
      'public_slug', null, 'unlisted_slug', null, 'parked_unlisted_slug', null, 'published_at', null)
    when 'saved_maps' then jsonb_build_object(
      'moderation_banned_at', null, 'moderation_banned_by', null, 'moderation_ban_reason', null,
      'admin_deleted_at', null, 'is_featured', false, 'featured_order', null, 'view_count', 0,
      'import_count', 0, 'retention_expires_at', null, 'inactive_reason', null, 'inactive_since', null,
      -- 236: the addresses and the day of sharing
      'public_slug', null, 'unlisted_slug', null, 'published_at', null)
  end;
  if v_defaults is null then
    return new;
  end if;
  if tg_op = 'UPDATE' then
    v_old := to_jsonb(old);
  end if;
  for v_col in select jsonb_object_keys(v_defaults) loop
    if tg_op = 'UPDATE' and (v_new -> v_col) is distinct from (v_old -> v_col) then
      raise exception '%.% is written by the server alone', tg_table_name, v_col using errcode = '42501';
    elsif tg_op = 'INSERT' and (v_new -> v_col) is distinct from (v_defaults -> v_col) then
      raise exception '%.% is written by the server alone (a new row carries its default)', tg_table_name, v_col
        using errcode = '42501';
    end if;
  end loop;
  -- 236: the page writes this date itself, so it is held between 2000 and now, not refused; a row without one keeps none
  if tg_table_name = 'settlements' then
    if new.gallery_updated_at is not null then
      new.gallery_updated_at := greatest(least(new.gallery_updated_at, now()), timestamptz '2000-01-01 00:00:00+00');
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public._guard_server_owned_columns() from public, anon, authenticated;

comment on function public._guard_server_owned_columns() is
  '212 part D, 236: refuses, for anon and authenticated, a change to the columns of settlements and saved_maps that the server owns (bans, soft-deletes, curation, counters, retention, the addresses and the day of sharing); a new row carries their defaults; holds settlements.gallery_updated_at between 2000-01-01 and now. SECURITY INVOKER, so a SECURITY DEFINER writer (running as its owner) passes.';

-- -- 2. a stored date ahead of today comes back to today, once ----------------------------------------------
alter table public.settlements disable trigger user;
update public.settlements
   set gallery_updated_at = case when gallery_updated_at > now() then now() else gallery_updated_at end,
       published_at = case when published_at > now() then now() else published_at end
 where gallery_updated_at > now() or published_at > now();
alter table public.settlements enable trigger user;

alter table public.saved_maps disable trigger user;
update public.saved_maps set published_at = now() where published_at > now();
alter table public.saved_maps enable trigger user;

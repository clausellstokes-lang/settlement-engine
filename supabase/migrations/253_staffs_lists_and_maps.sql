-- ----------------------------------------------------------------------------
-- 253_staffs_lists_and_maps.sql
--
-- STAFF'S LISTS AND MAPS (the twenty-fifth chair's order of 2026-12-22). Joins after 252.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 252.
--
-- Each part is headed by its point of the order. Every function is its last body on the chain, its own lines marked 253, its
-- signature, search path and grants as they stood, but for the grants of points 8 and 11.
--
--   1. a map staff took down is shared by no way, and one set private keeps no link.
--
-- @rollback: restate each function from the file named at its part; point 1: drop trigger trg_saved_map_takedown_guard on
--   public.saved_maps, drop function public._saved_map_takedown_guard(); point 8: grant select on both tables to authenticated;
--   point 10: create the two triggers without their conditions (001, 002); point 11: grant execute to anon and authenticated again.
-- ----------------------------------------------------------------------------

-- -- 1. a map staff took down is shared by no way, and one set private keeps no link ---------------------------------
-- As 222 has it for a settlement: at the take-down the private link ends with the listing, and while the map stays taken down no write
-- lists it or gives it a link. A restore lifts the refusal; to share again is the maker's own act.
create or replace function public._saved_map_takedown_guard()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.admin_deleted_at is not null then
    if tg_op = 'UPDATE' and old.admin_deleted_at is null then
      new.is_public := false;
      new.unlisted_slug := null;
      new.visibility := 'public';
    end if;
    if new.is_public or new.unlisted_slug is not null then
      raise exception 'This map was taken down and cannot be shared' using errcode = 'check_violation';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public._saved_map_takedown_guard() from public, anon, authenticated;

-- once, the maps taken down before this file; the table's triggers off, so no date of theirs moves
alter table public.saved_maps disable trigger user;
update public.saved_maps set is_public = false, unlisted_slug = null, visibility = 'public'
 where admin_deleted_at is not null and (is_public or unlisted_slug is not null);
alter table public.saved_maps enable trigger user;

drop trigger if exists trg_saved_map_takedown_guard on public.saved_maps;
create trigger trg_saved_map_takedown_guard
  before insert or update on public.saved_maps
  for each row execute function public._saved_map_takedown_guard();

-- staff's set private (171's body)
create or replace function public.admin_remove_gallery_map(
  p_actor  uuid,
  p_id     uuid,
  p_reason text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  before_pub boolean;
begin
  if not public.has_role(p_actor, array['admin', 'developer']) then
    raise exception 'not authorized';
  end if;
  if p_id is null then raise exception 'map id is required'; end if;

  select is_public into before_pub from public.saved_maps where id = p_id;
  if not found then raise exception 'map not found'; end if;

  update public.saved_maps
    set is_public = false, is_featured = false, featured_order = null,
        unlisted_slug = null, visibility = 'public' -- 253: its private link ends with the listing; its maker may share it anew
    where id = p_id;

  perform public.write_audit(
    p_action          => 'remove_gallery_map',
    p_target_user_id  => null,
    p_target_type     => 'saved_map',
    p_target_id       => p_id::text,
    p_reason          => nullif(btrim(coalesce(p_reason, '')), ''),
    p_before          => jsonb_build_object('is_public', before_pub),
    p_after           => jsonb_build_object('is_public', false),
    p_was_destructive => true,
    p_was_reversible  => true,
    p_user_notified   => false,
    p_actor_id        => p_actor
  );

  return jsonb_build_object('is_public', false);
end;
$$;

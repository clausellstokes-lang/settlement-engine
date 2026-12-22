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
--   2. a map its plan no longer covers begins no share and changes none (148's and 168's bodies).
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

-- -- 2. a map its plan no longer covers begins no share and changes none (148's and 168's bodies) --------------------
create or replace function public.publish_map(
  target_id           uuid,
  p_kind              text    default 'map',
  p_description       text    default null,
  p_tags              text[]  default null,
  p_importable        boolean default null,
  p_image_url         text    default null,
  p_image_alt         text    default null,
  p_share_world       boolean default null,
  p_world_sections    jsonb   default null,
  p_world_snapshot    jsonb   default null,
  p_realm_arc_summary text    default null,
  p_facets            jsonb   default null
) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  existing_slug text;
  new_slug      text;
  v_kind        text := case when p_kind = 'map_with_campaign' then 'map_with_campaign' else 'map' end;
  v_map         jsonb;
  v_unowned     int;
  -- 088: unpack the gallery facets from p_facets so a re-share that omits a facet
  -- preserves the prior column value (coalesce(..., current) in the UPDATE below).
  v_f_member_band      text    := nullif(p_facets->>'memberBand', '');
  v_f_dominant_culture text    := nullif(p_facets->>'dominantCulture', '');
  v_f_tier_spread      text    := nullif(p_facets->>'tierSpread', '');
  v_f_at_war           boolean := case when p_facets ? 'atWar' then (p_facets->>'atWar')::boolean else null end;
  -- 149: the phase-2 facets (147 columns). Digits-only + clamp for aliveness and
  -- the canonical age-band vocabulary for worldAge, so a malformed bag degrades
  -- to null (preserve-on-omit) instead of aborting the publish; the 147 CHECKs
  -- remain the DB backstop.
  v_f_aliveness        integer := case
    when p_facets ? 'aliveness' and p_facets->>'aliveness' ~ '^[0-9]+$'
    then least(greatest((p_facets->>'aliveness')::integer, 0), 100)
    else null
  end;
  v_f_world_age        text    := case
    when p_facets->>'worldAge' in ('this-week', 'this-month', 'this-season', 'this-year', 'years-past')
    then p_facets->>'worldAge'
    else null
  end;
begin
  -- Account-status gates (059, restored by 073): a banned / disabled / soft-deleted
  -- account may not publish.
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;

  select map_data into v_map from public.saved_maps where id = target_id and user_id = auth.uid() and access_state = 'active'; -- 253
  if not found then raise exception 'Not found or not owned by caller'; end if;

  -- map_with_campaign member-ownership IDOR guard (046): every member settlement
  -- must be owned by the caller.
  if v_kind = 'map_with_campaign' then
    select count(*) into v_unowned
      from jsonb_array_elements_text(coalesce(v_map->'campaign'->'settlementIds', v_map->'settlementIds', '[]'::jsonb)) as sid
      where not exists (select 1 from public.settlements s where s.id::text = sid and s.user_id = auth.uid());
    if v_unowned > 0 then
      raise exception 'Cannot share a campaign containing settlements you do not own';
    end if;
  end if;

  -- 088 DEFENSE-IN-DEPTH: a client-supplied world snapshot is no longer trusted
  -- verbatim. When present it MUST be a versioned (schemaVersion = 1) object that
  -- carries NO HARD-DENY / covert key at any depth — otherwise reject the publish
  -- rather than store a snapshot get_gallery_map would later serve to anon. (Null =
  -- no shared-world panel, which is fine; the opt-in gate handles projection.)
  if p_world_snapshot is not null then
    if jsonb_typeof(p_world_snapshot) <> 'object'
       or (p_world_snapshot->>'schemaVersion') is distinct from '1' then
      raise exception 'World snapshot is malformed or has an unsupported schemaVersion (expected 1)';
    end if;
    if not public._gallery_world_snapshot_is_safe(p_world_snapshot) then
      raise exception 'World snapshot contains a forbidden private key and cannot be shared';
    end if;
  end if;
  -- The world-sections array gets the same depth scan (it is the second stored,
  -- anon-served artifact). schemaVersion is snapshot-only, so sections is scanned
  -- for forbidden keys but not version-gated.
  if p_world_sections is not null and not public._gallery_world_snapshot_is_safe(p_world_sections) then
    raise exception 'World sections contain a forbidden private key and cannot be shared';
  end if;

  select public_slug into existing_slug from public.saved_maps where id = target_id;
  if existing_slug is null then
    loop
      new_slug := public._make_public_slug();
      begin
        update public.saved_maps
          set is_public = true, public_slug = new_slug, published_at = now(),
              share_kind = v_kind, gallery_share_campaign = (v_kind = 'map_with_campaign'),
              -- 088: widened to an 8000-char sanitized-HTML budget (client sanitizes).
              gallery_description = left(coalesce(p_description, ''), 8000), gallery_tags = p_tags,
              gallery_importable = coalesce(p_importable, gallery_importable),
              -- 088 new columns — coalesce(..., current) preserves a prior choice
              -- on a re-share that omits the field.
              gallery_image_url          = coalesce(p_image_url, gallery_image_url),
              gallery_image_alt          = coalesce(p_image_alt, gallery_image_alt),
              gallery_share_world        = coalesce(p_share_world, gallery_share_world, false),
              gallery_world_sections     = coalesce(p_world_sections, gallery_world_sections, '[]'::jsonb),
              gallery_world_snapshot     = coalesce(p_world_snapshot, gallery_world_snapshot),
              gallery_realm_arc_summary  = coalesce(p_realm_arc_summary, gallery_realm_arc_summary),
              gallery_facet_member_band     = coalesce(v_f_member_band, gallery_facet_member_band),
              gallery_facet_at_war          = coalesce(v_f_at_war, gallery_facet_at_war),
              gallery_facet_dominant_culture = coalesce(v_f_dominant_culture, gallery_facet_dominant_culture),
              gallery_facet_tier_spread     = coalesce(v_f_tier_spread, gallery_facet_tier_spread),
              -- 149: the phase-2 facets (147) — same preserve-on-omit.
              gallery_facet_aliveness       = coalesce(v_f_aliveness, gallery_facet_aliveness),
              gallery_facet_world_age       = coalesce(v_f_world_age, gallery_facet_world_age)
          where id = target_id;
        existing_slug := new_slug;
        exit;
      exception when unique_violation then /* retry */
      end;
    end loop;
  else
    update public.saved_maps
      set is_public = true, published_at = now(), share_kind = v_kind,
          gallery_share_campaign = (v_kind = 'map_with_campaign'),
          gallery_description = left(coalesce(p_description, ''), 8000), gallery_tags = p_tags,
          gallery_importable = coalesce(p_importable, gallery_importable),
          gallery_image_url          = coalesce(p_image_url, gallery_image_url),
          gallery_image_alt          = coalesce(p_image_alt, gallery_image_alt),
          gallery_share_world        = coalesce(p_share_world, gallery_share_world, false),
          gallery_world_sections     = coalesce(p_world_sections, gallery_world_sections, '[]'::jsonb),
          gallery_world_snapshot     = coalesce(p_world_snapshot, gallery_world_snapshot),
          gallery_realm_arc_summary  = coalesce(p_realm_arc_summary, gallery_realm_arc_summary),
          gallery_facet_member_band     = coalesce(v_f_member_band, gallery_facet_member_band),
          gallery_facet_at_war          = coalesce(v_f_at_war, gallery_facet_at_war),
          gallery_facet_dominant_culture = coalesce(v_f_dominant_culture, gallery_facet_dominant_culture),
          gallery_facet_tier_spread     = coalesce(v_f_tier_spread, gallery_facet_tier_spread),
          -- 149: the phase-2 facets (147) — same preserve-on-omit.
          gallery_facet_aliveness       = coalesce(v_f_aliveness, gallery_facet_aliveness),
          gallery_facet_world_age       = coalesce(v_f_world_age, gallery_facet_world_age)
      where id = target_id;
  end if;
  return existing_slug;
end $$;

create or replace function public.share_map_unlisted(target_id uuid)
returns text
language plpgsql security definer set search_path = public, pg_temp
as $$
declare new_slug text; owns boolean;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then raise exception 'account is not active'; end if;
  select true into owns from public.saved_maps where id = target_id and user_id = auth.uid() and access_state = 'active'; -- 253
  if owns is null then raise exception 'Not found or not owned by caller'; end if;

  loop
    new_slug := public._make_unlisted_slug();
    begin
      update public.saved_maps
        set visibility = 'unlisted', is_public = false, is_featured = false,
            unlisted_slug = new_slug, published_at = coalesce(published_at, now())
        where id = target_id and user_id = auth.uid();
      exit;
    exception when unique_violation then
    end;
  end loop;
  return new_slug;
end;
$$;

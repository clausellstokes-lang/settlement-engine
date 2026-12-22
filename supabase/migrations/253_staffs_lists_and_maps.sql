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
--   3. what a shared map sends (225's, 045's, 232's and 168's bodies).
--   13. a revoked share ends every link (053's body).
--   20. a ticket with no owner is nobody's own (060's body).
--   12. a hide is served only where its card is served (225's body).
--   4. a map no reader can open is not judged again for what it stored (091's body).
--   5. one account does not fill the report lists (059's, 022's and 173's bodies).
--   6. a name in the report lists, to a length.
--   7. the title a notice and a picked list tell is the one the page prints (237's and 168's bodies).
--   8. what a reporter and an author read of their own rows, by columns.
--   9. a comment has one date (237's bodies).
--   10. a visit moves the count and no date.
--   11. three reads no page calls answer no client.
--   14. a hide names a comment that is there (169's body).
--   15. a settlement staff removed is picked no longer (053's body).
--   16. support is a role (017's body).
--   17. a broadcast's sign-in may stand a little ahead (194's body).
--   18. settled tickets stand last (077's body).
--   19. a ticket is kept whatever its related settlement reads (194's body).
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

-- -- 3. what a shared map sends (225's, 045's, 232's and 168's bodies) -----------------------------------------------
create or replace function public.get_gallery_map(p_slug text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  row      public.saved_maps;
  v_camp   jsonb;
  v_members jsonb;
begin
  select * into row from public.saved_maps where public_slug = p_slug and is_public = true;
  if not found then return null; end if;
  update public.saved_maps set view_count = view_count + 1 where id = row.id;

  if row.share_kind = 'map_with_campaign' and row.gallery_share_campaign then
    v_camp := coalesce(row.map_data->'campaign', row.map_data);
    -- Member dossiers: public-safe via the SAME sanitizers as the settlement
    -- gallery. settlementIds that aren't cloud rows (local-only) simply drop out.
    -- 088: also project each member's public_slug so the client can cross-link a
    -- member to its public gallery dossier (null when that member isn't published).
    select jsonb_agg(jsonb_build_object(
      'old_id',      s.id::text,
      'name',        s.name,
      'tier',        s.tier,
      'public_slug', case when s.is_public then s.public_slug else null end,
      -- 217 (17; SERVER-VEIL 21, C17): the share's hides read and applied as the page reads them
      -- (18; SERVER-VEIL 24, D2): at the addresses the page reads them by
      -- 225 (E1 card by card): a closed card is sent by its name alone, as on every read
      -- (5) (EDIT MODE 16) the gone houses laid for the cut alone, which takes them off
      'settlement',  (select public._closed_cards_cut(public._gallery_veil_fields(p.j, s.data, public._gallery_veil_drawn(s.gallery_member_overrides, s.data, p.j, null), false) || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s))
                        from (select public._gallery_sanitize_public_json(s.data) as j offset 0) as p),
      'chronicle',   case when not (state is not null
     and coalesce(state->>'phase', '') <> 'canon'
     and coalesce(state->>'canonizedAt', '') = ''
     and coalesce(state->'worldState'->>'canonizedAt', '') = '')
                     -- 225 (EDIT MODE 13): the chronicle drops each line naming a house the cut removes, by the page's own rule
                     then public._closed_chronicle_cut(public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', s.data), s.data, public._closed_cards(s)) else '[]'::jsonb end
    )) into v_members
    from public.settlements s
    cross join lateral (select s.campaign_state as state) as member_state
    where s.id::text in (
      select jsonb_array_elements_text(coalesce(v_camp->'settlementIds', '[]'::jsonb))
    )
      -- CRITICAL (IDOR guard, 046): the owner may only ever expose their OWN
      -- settlements. settlementIds is owner-controlled free-form jsonb and this
      -- fn is SECURITY DEFINER (bypasses settlements RLS), so without this an
      -- owner could list another user's settlement UUIDs and leak their dossiers.
      and s.user_id = row.user_id
      and s.access_state = 'active'
      and s.moderation_banned_at is null and s.admin_deleted_at is null; -- 253

    return jsonb_build_object(
      'slug', row.public_slug, 'name', row.name, 'kind', row.share_kind,
      'description', row.gallery_description, 'tags', to_jsonb(row.gallery_tags),
      -- 088: cover image + realm-arc summary projected for the detail header.
      'imageUrl', row.gallery_image_url, 'imageAlt', row.gallery_image_alt,
      'realmArcSummary', row.gallery_realm_arc_summary,
      -- ALLOWLIST the mapState fields the importer actually consumes (backdrop +
      -- placements + the sharer's published annotations). layers/viewport (which
      -- include GM display filters) are deliberately dropped; worldState /
      -- regionalGraph are siblings under v_camp and NEVER included.
      'mapState', (
        select jsonb_strip_nulls(jsonb_build_object(
          'fmgSnapshot',    case when jsonb_typeof(ms->'fmgSnapshot') <> 'null' then to_jsonb(true) end, -- 253: that there is one, never the file
          'seed',           ms->'seed',
          'customBackdrop', ms->'customBackdrop',
          -- 253: the places of the members this read serves, and no other
          'placements',     case when jsonb_typeof(ms->'placements') = 'object' then (
                              select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) from jsonb_each(ms->'placements') as e
                               where (e.value ->> 'settlementId') in (select x.v ->> 'old_id' from jsonb_array_elements(coalesce(v_members, '[]'::jsonb)) as x(v))) end,
          'labels',         case when row.gallery_importable then ms->'labels' end, -- 253: with the import alone
          'markers',        case when row.gallery_importable then ms->'markers' end,
          'forests',        case when row.gallery_importable then ms->'forests' end
        )) from (select v_camp->'mapState' as ms) x
      ),
      -- 088: the shared-world panel is the STORED, pre-sanitized publish-time
      -- artifact (gallery_world_snapshot / _sections): projected ONLY on the
      -- owner's gallery_share_world opt-in, and NEVER a live read of
      -- v_camp->'worldState' / 'regionalGraph' (those stay un-projected, per 046).
      'world', case when row.gallery_share_world then jsonb_strip_nulls(jsonb_build_object(
        'snapshot', row.gallery_world_snapshot,
        'sections', coalesce(row.gallery_world_sections, '[]'::jsonb)
      )) else null end,
      'members', coalesce(v_members, '[]'::jsonb)
    );
  end if;

  -- Default / kind='map' = blank-canvas backdrop only (Phase 1). 088: still carry
  -- the cover image + rich description so a plain map share has a header too.
  return jsonb_build_object(
    'slug', row.public_slug, 'name', row.name, 'kind', row.share_kind,
    'description', row.gallery_description, 'tags', to_jsonb(row.gallery_tags),
    'imageUrl', row.gallery_image_url, 'imageAlt', row.gallery_image_alt,
    'realmArcSummary', null, -- 253: the realm's, and this share is the map alone
    'backdrop', public._gallery_map_backdrop(row.map_data)
  );
end $$;

-- ── 9c. L5: a locked town begins no share and changes no way of sharing; a share can always be ended ──────────────
-- 222's and 209's bodies, each changed by the test of the town's access alone; the three that end a share take none.
create or replace function public.publish_settlement(target_id uuid)
returns text                                          -- the slug
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  existing_slug text;
  new_slug      text;
  state         jsonb;
  taken         text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  -- Trust-boundary gate (059): a banned/disabled/soft-deleted account cannot
  -- publish, even with a still-valid JWT.
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;

  -- Owner check: the row must belong to the calling user.
  select public_slug, campaign_state into existing_slug, state
    from public.settlements
    where id = target_id and user_id = auth.uid() and access_state = 'active';
  if not found then
    raise exception 'Not found or not owned by caller';
  end if;

  -- Canon gate (018, restored by 105): a settlement with a campaign lifecycle
  -- may only be shared once canonized. Mirrors the client's isCampaignCanonized:
  -- NULL campaign_state = no lifecycle = publishable.
  if state is not null
     and coalesce(state->>'phase', '') <> 'canon'
     and coalesce(state->>'canonizedAt', '') = ''
     and coalesce(state->'worldState'->>'canonizedAt', '') = ''
  then
    raise exception 'Only canonized settlements can be shared publicly';
  end if;

  -- 222: one way at a time. A players' link is parked (it opens the public page), never ended.
  if existing_slug is null then
    -- Mint a fresh slug; retry on the (vanishingly rare) collision.
    loop
      new_slug := public._make_public_slug();
      begin
        update public.settlements
          set is_public = true,
              public_slug = new_slug,
              published_at = now(),
              parked_unlisted_slug = coalesce(unlisted_slug, parked_unlisted_slug),
              unlisted_slug = null,
              visibility = 'public'
          where id = target_id;
        existing_slug := new_slug;
        exit;
      exception when unique_violation then
        -- 222: only a taken public slug is cured by a new one; any other collision is raised, never looped on
        get stacked diagnostics taken = constraint_name;
        if taken is distinct from 'settlements_public_slug_unique' then raise; end if;
      end;
    end loop;
  else
    -- Re-publish (was unshared, now sharing again): keep the existing
    -- slug so old links continue to resolve.
    update public.settlements
      set is_public = true,
          published_at = now(),
          parked_unlisted_slug = coalesce(unlisted_slug, parked_unlisted_slug),
          unlisted_slug = null,
          visibility = 'public'
      where id = target_id;
  end if;

  return existing_slug;
end;
$$;

create or replace function public._gallery_map_backdrop(p_map_data jsonb)
returns jsonb language sql immutable set search_path = pg_temp as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'fmgSnapshot',    case when jsonb_typeof(ms->'fmgSnapshot') <> 'null' then to_jsonb(true) end, -- 253: that there is one, never the file
    'seed',           ms->'seed',
    'customBackdrop',  ms->'customBackdrop'
  ))
  from (select coalesce(p_map_data->'campaign'->'mapState', p_map_data->'mapState', '{}'::jsonb) as ms) s;
$$;

create or replace function public.list_gallery_maps(
  p_page         int   default 0,
  p_page_size    int   default 24,
  p_sort_key     text  default 'newest',
  p_search_query text  default '',
  p_filters      jsonb default '{}'::jsonb
) returns table(
  slug text, name text, kind text, description text, tags text[],
  backdrop_kind text, thumb_url text, published_at timestamptz,
  view_count int, import_count int, member_count int, importable boolean,
  author_name text, image_url text, image_alt text,
  at_war boolean, world_age text, aliveness int
) language sql security definer set search_path = public, pg_temp as $$
  with base as (
    select
      m.public_slug,
      left(m.name, 480) as name,
      m.share_kind,
      left(m.gallery_description, 8000) as gallery_description,
      case when m.gallery_tags is null then null
           else coalesce((select array_agg(left(u.tag, 64) order by u.n)
                            from unnest(m.gallery_tags) with ordinality as u(tag, n) where u.n <= 20), '{}'::text[]) end as gallery_tags,
      -- 083: an FMG map with no customBackdrop still gets a tile image when it
      -- carries a galleryThumb (the render-inert share snapshot). Both share the
      -- { imageUrl, w, h } shape, so the projection is identical. We resolve the
      -- mapState envelope inline (campaign-wrapped OR bare) — the same coalesce
      -- _gallery_map_backdrop uses — to keep the thumb fallback confined to the
      -- LIST/tile projection and OUT of get_gallery_map's import path.
      case when (ms->'customBackdrop'->>'imageUrl') is not null
             or (ms->'galleryThumb'->>'imageUrl') is not null
           then 'image' else 'fmg' end as backdrop_kind,
      left(coalesce(
        ms->'customBackdrop'->>'imageUrl',
        ms->'galleryThumb'->>'imageUrl'
      ), 1000) as thumb_url,
      m.published_at,
      m.view_count,
      m.import_count,
      coalesce(m.gallery_importable, false) as importable,
      -- author resolved live by owner id (076).
      ap.external_name as author_name,
      -- 088: the owner's cover image (separate from the auto thumb_url) so a tile
      -- can show a curated cover.
      case when char_length(m.gallery_image_url) <= 1000 then m.gallery_image_url end as image_url,
      left(m.gallery_image_alt, 220) as image_alt,
      -- 149: the campaign-card facets (088/147 columns). at_war coalesces false
      -- (a boolean posture); world_age/aliveness stay NULL when never stamped
      -- (unknown, not "fresh"/"dead").
      coalesce(m.gallery_facet_at_war, false) as at_war,
      m.gallery_facet_world_age as world_age,
      m.gallery_facet_aliveness as aliveness,
      case
        when m.share_kind = 'map_with_campaign' and m.gallery_share_campaign then
          (select count(*)::int
             from public.settlements s
            where s.id::text in (
                  select jsonb_array_elements_text(
                    case when jsonb_typeof(m.map_data->'campaign'->'settlementIds') = 'array'
                         then m.map_data->'campaign'->'settlementIds'
                         else '[]'::jsonb end))
              and s.user_id = m.user_id
              and s.access_state = 'active'
              and s.moderation_banned_at is null and s.admin_deleted_at is null) -- 253
        else 0
      end as member_count
    from public.saved_maps m
    left join public.profiles ap on ap.id = m.user_id
    -- 083: resolve the mapState envelope ONCE per row for the backdrop fallback.
    cross join lateral (
      select coalesce(m.map_data->'campaign'->'mapState', m.map_data->'mapState', '{}'::jsonb) as ms
    ) mss
    where m.is_public = true and m.public_slug is not null
  )
  select
    public_slug, name, share_kind, gallery_description, gallery_tags,
    backdrop_kind, thumb_url, published_at, view_count, import_count,
    member_count, importable, author_name, image_url, image_alt,
    at_war, world_age, aliveness
  from base
  where
    (coalesce(p_search_query, '') = ''
       or name ilike '%' || p_search_query || '%'
       or coalesce(gallery_description, '') ilike '%' || p_search_query || '%'
       or exists (select 1 from unnest(coalesce(gallery_tags, '{}')) t where t ilike '%' || p_search_query || '%'))
    and (p_filters->'kind' is null or jsonb_array_length(p_filters->'kind') = 0
         or share_kind in (select jsonb_array_elements_text(p_filters->'kind')))
    and (p_filters->'backdrop' is null or jsonb_array_length(p_filters->'backdrop') = 0
         or backdrop_kind in (select jsonb_array_elements_text(p_filters->'backdrop')))
    and (p_filters->'tags' is null or jsonb_array_length(p_filters->'tags') = 0
         or exists (select 1 from unnest(coalesce(gallery_tags, '{}')) t
                    where lower(t) in (select lower(jsonb_array_elements_text(p_filters->'tags')))))
    and (coalesce((p_filters->>'hasSettlements')::boolean, false) = false or member_count > 0)
    and (coalesce((p_filters->>'importable')::boolean, false) = false or importable = true)
  order by
    case when p_sort_key = 'most_viewed'   then view_count   end desc nulls last,
    case when p_sort_key = 'most_imported' then import_count end desc nulls last,
    published_at desc,
    -- 090: TOTAL, deterministic tiebreaker. public_slug is unique (045 partial
    -- unique index) and non-null (the WHERE above), so tied rows page stably.
    public_slug desc
  limit greatest(1, least(coalesce(p_page_size, 24), 60))
  offset greatest(0, coalesce(p_page, 0)) * greatest(1, least(coalesce(p_page_size, 24), 60));
$$;

create or replace function public.get_unlisted_map(p_slug text)
returns jsonb
language sql stable security definer set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'id', m.id,
    'name', m.name,
    'slug', m.unlisted_slug,
    'unlisted', true,
    'share_kind', m.share_kind,
    'description', m.gallery_description,
    'tags', m.gallery_tags,
    'image_url', m.gallery_image_url,
    -- 253: the realm's own, and a share of the map alone sends none
    'world_snapshot', case when m.share_kind = 'map_with_campaign' and m.gallery_share_world then m.gallery_world_snapshot else null end,
    'world_sections', case when m.share_kind = 'map_with_campaign' and m.gallery_share_world then m.gallery_world_sections else null end,
    'realm_arc_summary', case when m.share_kind = 'map_with_campaign' and m.gallery_share_world then m.gallery_realm_arc_summary else null end
  )
  from public.saved_maps m
  where m.unlisted_slug = p_slug and m.visibility = 'unlisted'
  limit 1;
$$;

-- -- 13. a revoked share ends every link (053's body) ----------------------------------------------------------------
create or replace function public.admin_revoke_share_link(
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
  had_slug boolean;
begin
  if not public.has_role(p_actor, array['admin', 'developer']) then
    raise exception 'not authorized';
  end if;
  if p_id is null then raise exception 'settlement id is required'; end if;

  select (coalesce(public_slug, unlisted_slug, parked_unlisted_slug) is not null) into had_slug -- 253
    from public.settlements where id = p_id;
  if not found then raise exception 'settlement not found'; end if;

  update public.settlements
    set public_slug = null, unlisted_slug = null, parked_unlisted_slug = null, visibility = 'public', -- 253: every link of it
        is_public = false, is_curated = false, curated_order = null, is_featured = false, featured_order = null
    where id = p_id;

  perform public.write_audit(
    p_action          => 'revoke_share_link',
    p_target_user_id  => null,
    p_target_type     => 'settlement',
    p_target_id       => p_id::text,
    p_reason          => nullif(btrim(coalesce(p_reason, '')), ''),
    p_before          => jsonb_build_object('had_slug', had_slug),
    p_after           => jsonb_build_object('had_slug', false),
    p_was_destructive => true,
    p_was_reversible  => true,
    p_user_notified   => false,
    p_actor_id        => p_actor
  );

  return jsonb_build_object('revoked', true);
end;
$$;

-- -- 20. a ticket with no owner is nobody's own (060's body) ---------------------------------------------------------
create or replace function public.post_ticket_reply(
  p_actor uuid, p_id uuid, p_body text, p_visibility text default 'user'
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_owner   uuid;
  v_status  text;
  v_role    text;
  v_is_agent boolean;
  v_is_owner boolean;
  v_kind    text;
  v_vis     text;
  v_body    text;
  v_event   uuid;
begin
  if p_actor is null then raise exception 'an actor is required'; end if;
  v_body := nullif(btrim(coalesce(p_body, '')), '');
  if v_body is null then raise exception 'a reply body is required'; end if;
  if p_id is null then raise exception 'a ticket id is required'; end if;

  select user_id, status into v_owner, v_status
    from public.support_messages where id = p_id;
  if not found then raise exception 'ticket not found'; end if;

  v_is_agent := public.has_role(p_actor, array['support', 'admin', 'developer']);
  v_is_owner := coalesce(p_actor = v_owner, false); -- 253: a ticket with no owner is nobody's own
  if not v_is_agent and not v_is_owner then
    raise exception 'not authorized';
  end if;
  -- Trust-boundary gate (060): a banned/disabled/soft-deleted actor may not post a
  -- reply, even via a direct service_role RPC call that bypasses the account-actions
  -- edge gate. UNCONDITIONAL on p_actor — applies to BOTH owner and agent actors (a
  -- disabled staff account is equally cut off). Mirrors the 057/059 backstop.
  if not public.account_is_active(p_actor) then
    raise exception 'account is not active' using errcode = 'check_violation';
  end if;

  v_role := (select role from public.profiles where id = p_actor);

  -- Resolve visibility: an owner can only ever post user-visible replies; an
  -- internal note is agent-only. The CHECK constraint backstops this.
  if p_visibility = 'internal' then
    if not v_is_agent then
      raise exception 'not authorized: only agents post internal notes';
    end if;
    v_kind := 'internal_note';
    v_vis  := 'internal';
  else
    v_kind := 'user_reply';
    v_vis  := 'user';
  end if;

  insert into public.support_ticket_events (
    ticket_id, author_id, author_role, kind, visibility, body
  ) values (p_id, p_actor, v_role, v_kind, v_vis, v_body)
  returning id into v_event;

  -- An owner's user-reply on a resolved/closed ticket reopens it.
  if v_is_owner and v_vis = 'user' and v_status in ('resolved', 'closed') then
    update public.support_messages set status = 'reopened' where id = p_id;
  end if;

  -- Internal notes are NOT audited as material (they're append-only and
  -- elevated-read-only already); user/agent replies are not a privileged
  -- mutation. Status-affecting changes (reopen) are reflected in the row.
  return jsonb_build_object('id', v_event, 'kind', v_kind, 'visibility', v_vis);
end;
$$;

-- -- 12. a hide is served only where its card is served (225's body) -------------------------------------------------
create or replace function public._closed_addresses_cut(ov jsonb, closed text[], served jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  held text[] := '{}';
  kind text;
  p text[];
  lst jsonb;
  i integer;
begin
  if jsonb_typeof(ov) is distinct from 'object' then
    return ov;
  end if;
  -- (F) every person's entry, closed or not, whose key names no person the read sends (in the served record or the served
  -- frozen page, by the person's own id or by their name) leaves: a key is a name or an id, and it names that person
  ov := ov - array(
    select e.key from jsonb_object_keys(ov) as e(key)
     where left(e.key, 1) <> '$'
       and not exists (
         select 1
           from (values (served), (ov #> '{$veil,snapshot}')) as r(j)
          cross join lateral (
            select v from jsonb_array_elements(case when jsonb_typeof(r.j -> 'npcs') = 'array' then r.j -> 'npcs' else '[]'::jsonb end) as v
            union all
            select m.v from jsonb_array_elements(case when jsonb_typeof(r.j #> '{powerStructure,factions}') = 'array' then r.j #> '{powerStructure,factions}' else '[]'::jsonb end
                                                 || case when jsonb_typeof(r.j -> 'factions') = 'array' then r.j -> 'factions' else '[]'::jsonb end) as f(v)
             cross join lateral jsonb_array_elements(case when jsonb_typeof(f.v -> 'members') = 'array' then f.v -> 'members' else '[]'::jsonb end) as m(v)) as h(c)
          where jsonb_typeof(h.c) = 'object'
            and e.key in (public._gallery_veil_card_id('npc', h.c), public._gallery_veil_card_id('npc', h.c - 'id'))));
  -- 253: A HIDE IS SERVED ONLY WHERE ITS CARD IS SERVED: a hide of a card, or of a card's field, whose card neither the served record
  -- nor a served frozen page holds leaves; every other hide stands
  if jsonb_typeof(ov #> '{$veil,deltas}') = 'array' then
    held := array(select distinct c.kind || ':' || public._gallery_veil_card_id(c.kind, c.card)
                    from (select * from public._gallery_veil_cards(served) union all select * from public._gallery_veil_cards(ov #> '{$veil,snapshot}')) as c);
    ov := jsonb_set(ov, '{$veil,deltas}', (
      select coalesce(jsonb_agg(d.v order by d.n), '[]'::jsonb)
        from jsonb_array_elements(ov #> '{$veil,deltas}') with ordinality as d(v, n)
       cross join lateral (select case when jsonb_typeof(d.v) = 'object' and jsonb_typeof(d.v -> 'address') = 'string'
                                       then coalesce(regexp_match(d.v ->> 'address', '^card:([^:]+):(.+)$'),
                                                     regexp_match(d.v ->> 'address', '^field:([^:]+):(.+):([^:]+)$')) end as m) as a
       where a.m is null or a.m[1] not in ('npc', 'institution', 'faction', 'event', 'tension', 'conflict', 'relationship')
          or (a.m[1] || ':' || a.m[2]) = any(held)));
    held := '{}';
  end if;
  if cardinality(closed) = 0 then
    return ov;
  end if;
  for kind, p in
    select h.kind, h.path from (
      select 'npc' as kind, array['npcs'] as path
      union all select 'npc', array['powerStructure', 'factions', (f.ord - 1)::text, 'members']
        from jsonb_array_elements(case when jsonb_typeof(served #> '{powerStructure,factions}') = 'array' then served #> '{powerStructure,factions}' else '[]'::jsonb end) with ordinality as f(v, ord)
      union all select 'npc', array['factions', (f.ord - 1)::text, 'members']
        from jsonb_array_elements(case when jsonb_typeof(served -> 'factions') = 'array' then served -> 'factions' else '[]'::jsonb end) with ordinality as f(v, ord)
      union all select 'institution', array['institutions']
      union all select 'institution', array['defenseProfile', 'institutions', b.key]
        from jsonb_object_keys(case when jsonb_typeof(served #> '{defenseProfile,institutions}') = 'object' then served #> '{defenseProfile,institutions}' else '{}'::jsonb end) as b(key)
      union all select 'faction', array['powerStructure', 'factions']
      union all select 'faction', array['factions']
      union all select 'event', array['history', 'historicalEvents']
      union all select 'event', array['history', 'eventsTimeline']
      union all select 'tension', array['history', 'currentTensions']
      union all select 'conflict', array['conflicts']
      union all select 'conflict', array['powerStructure', 'conflicts']
      union all select 'relationship', array['relationships']) as h
  loop
    lst := served #> p;
    continue when jsonb_typeof(lst) is distinct from 'array';
    for i in 0 .. jsonb_array_length(lst) - 1 loop
      continue when jsonb_typeof(lst -> i) is distinct from 'object';
      held := held || (kind || ':' || coalesce(public._gallery_veil_card_id(kind, lst -> i), ''));
    end loop;
  end loop;
  -- (D.3) a person's entry keyed by a closed person the served record does not hold
  ov := ov - array(select e.key from jsonb_object_keys(ov) as e(key)
                    where e.key <> '$veil' and ('npc:' || e.key) = any(closed) and not ('npc:' || e.key) = any(held));
  if jsonb_typeof(ov #> '{$veil,deltas}') is distinct from 'array' then
    return ov;
  end if;
  return jsonb_set(ov, '{$veil,deltas}', (
    select coalesce(jsonb_agg(d.v order by d.n), '[]'::jsonb)
      from jsonb_array_elements(ov #> '{$veil,deltas}') with ordinality as d(v, n)
     cross join lateral (
       select split_part(d.v ->> 'address', ':', 2) as kind,
              case when (d.v ->> 'address') like 'card:%'
                   then substr(d.v ->> 'address', char_length('card:' || split_part(d.v ->> 'address', ':', 2) || ':') + 1)
                   when (d.v ->> 'address') like 'field:%'
                   then regexp_replace(substr(d.v ->> 'address', char_length('field:' || split_part(d.v ->> 'address', ':', 2) || ':') + 1), ':[^:]*$', '')
              end as id) as a
     where not (jsonb_typeof(d.v) = 'object' and jsonb_typeof(d.v -> 'address') = 'string' and a.id is not null
                and (a.kind || ':' || a.id) = any(closed) and not (a.kind || ':' || a.id) = any(held))));
end;
$$;

-- -- 4. a map no reader can open is not judged again for what it stored (091's body) ---------------------------------
create or replace function public._saved_maps_world_snapshot_guard()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  -- 253: what is stored stands unjudged in a write that leaves it as it is on a map shared by no way (a take-down, a ban, a save)
  if tg_op = 'UPDATE' and new.is_public is not true and new.unlisted_slug is null
     and new.gallery_world_snapshot is not distinct from old.gallery_world_snapshot
     and new.gallery_world_sections is not distinct from old.gallery_world_sections then
    return new;
  end if;
  -- The stored snapshot the gallery serves to anon: it MUST be a versioned object
  -- carrying no private key at any depth. Mirrors the publish_map (089) check so
  -- the DIRECT owner-RLS edit path can never store what publish_map rejects.
  if new.gallery_world_snapshot is not null then
    if jsonb_typeof(new.gallery_world_snapshot) <> 'object'
       or (new.gallery_world_snapshot->>'schemaVersion') is distinct from '1' then
      raise exception 'World snapshot is malformed or has an unsupported schemaVersion (expected 1)';
    end if;
    if not public._gallery_world_snapshot_is_safe(new.gallery_world_snapshot) then
      raise exception 'World snapshot contains a forbidden private key and cannot be stored';
    end if;
  end if;

  -- The world-sections array is the second anon-served artifact, so it gets the
  -- same depth scan. schemaVersion is snapshot-only, so sections is scanned for
  -- forbidden keys but never version-gated (matching publish_map).
  if new.gallery_world_sections is not null
     and not public._gallery_world_snapshot_is_safe(new.gallery_world_sections) then
    raise exception 'World sections contain a forbidden private key and cannot be stored';
  end if;

  return new;
end;
$$;

-- -- 5. one account does not fill the report lists (059's, 022's and 173's bodies) -----------------------------------
create or replace function public.report_gallery_dossier(
  target_settlement_id uuid,
  report_reason text default 'other',
  report_body text default ''
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  report_id uuid;
  clean_reason text := left(trim(coalesce(report_reason, 'other')), 80);
  clean_body text := left(trim(coalesce(report_body, '')), 2000);
begin
  if auth.uid() is null then
    raise exception 'Sign in to report a dossier';
  end if;
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;
  -- 253: at most 30 reports an hour, as a comment's and a map's (125)
  if public._consume_action_rate_limit(auth.uid(), 'gallery_dossier_report', 3600) > 30 then
    raise exception 'You are reporting too quickly. Please slow down and try again shortly.';
  end if;

  if clean_reason = '' then
    clean_reason := 'other';
  end if;

  perform 1 from public.settlements
    where id = target_settlement_id and is_public = true;
  if not found then
    raise exception 'Settlement is not public';
  end if;

  insert into public.gallery_reports(settlement_id, user_id, reason, body, status)
    values (target_settlement_id, auth.uid(), clean_reason, clean_body, 'open')
    on conflict (settlement_id, user_id)
    do update set
      reason = excluded.reason,
      body = excluded.body,
      status = 'open',
      -- 253: an open report keeps its date
      updated_at = case when gallery_reports.status = 'open' then gallery_reports.updated_at else now() end
    returning id into report_id;

  return report_id;
end;
$$;

create or replace function public.list_gallery_reports(
  report_status text default 'open',
  limit_count integer default 50
)
returns table (
  report_id uuid,
  settlement_id uuid,
  public_slug text,
  settlement_name text,
  tier text,
  gallery_image_url text,
  is_public boolean,
  report_reason text,
  report_body text,
  status text,
  report_created_at timestamptz,
  report_updated_at timestamptz,
  resolved_at timestamptz,
  resolution_note text,
  reporter_label text,
  report_count integer
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    r.id as report_id,
    s.id as settlement_id,
    s.public_slug,
    left(s.name, 480) as settlement_name, -- 253: a name, a tier and a picture's address to a length
    left(s.tier, 64) as tier,
    case when char_length(s.gallery_image_url) <= 1000 then s.gallery_image_url end as gallery_image_url,
    s.is_public,
    r.reason as report_reason,
    r.body as report_body,
    r.status,
    r.created_at as report_created_at,
    r.updated_at as report_updated_at,
    r.resolved_at,
    r.resolution_note,
    case
      when r.user_id = s.user_id then 'Creator'
      else 'Gallery reader'
    end as reporter_label,
    count(*) over (partition by r.settlement_id)::integer as report_count
  from public.gallery_reports r
  join public.settlements s on s.id = r.settlement_id
  where public.current_user_is_privileged()
    and (
      coalesce(report_status, 'open') = 'all'
      or r.status = coalesce(report_status, 'open')
    )
  order by
    case when r.status = 'open' then 0 else 1 end,
    row_number() over (partition by r.user_id, r.status order by r.created_at, r.id), -- 253: each reporter's first before anyone's second
    r.updated_at desc,
    r.created_at desc
  limit greatest(1, least(limit_count, 100));
$$;

create or replace function public.list_open_report_targets()
returns table (
  kind text,
  target_id uuid,
  label text,
  is_public boolean,
  report_count integer,
  reasons text[],
  latest_at timestamptz
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  -- 253: 173's list, a target placed by the earliest place it holds in one of its reporters' own lines, each reporter's first open
  -- report before anyone's second
  with one as (
    select 'settlement'::text as kind, r.settlement_id as target_id, r.id, r.user_id, r.reason, r.created_at from public.gallery_reports r where r.status = 'open'
    union all
    select 'map', mr.map_id, mr.id, mr.user_id, mr.reason, mr.created_at from public.gallery_map_reports mr where mr.status = 'open'
    union all
    select 'comment', cr.comment_id, cr.id, cr.user_id, cr.reason, cr.created_at from public.gallery_comment_reports cr where cr.status = 'open'
  ), nth as (
    select one.*, row_number() over (partition by one.user_id order by one.created_at, one.id) as n
      from one where public.current_user_is_privileged()
  ), g as (
    select nth.kind, nth.target_id, min(nth.n) as n, count(*)::integer as c, array_agg(distinct nth.reason) as reasons, max(nth.created_at) as latest
      from nth group by 1, 2
  )
  select case when g.kind = 'map' and m.share_kind = 'map_with_campaign' then 'campaign' else g.kind end,
         g.target_id,
         case g.kind when 'settlement' then left(s.name, 480) when 'map' then left(m.name, 480) else left(c.body, 140) end,
         case g.kind when 'settlement' then s.is_public when 'map' then m.is_public else (cs.is_public and c.hidden_at is null) end,
         g.c, g.reasons, g.latest
    from g
    left join public.settlements s on g.kind = 'settlement' and s.id = g.target_id
    left join public.saved_maps m on g.kind = 'map' and m.id = g.target_id
    left join public.gallery_comments c on g.kind = 'comment' and c.id = g.target_id
    left join public.settlements cs on cs.id = c.settlement_id
   order by g.n, g.latest desc;
$$;

-- -- 6. a name in the report lists, to a length ----------------------------------------------------------------------
-- the lengths stand in the two lists above, under 5

-- -- 7. the title a notice and a picked list tell is the one the page prints (237's and 168's bodies) ----------------
create or replace function public.list_my_gallery_comment_notices(p_limit integer default 50)
returns table (
  id uuid,
  kind text,
  created_at timestamptz,
  read_at timestamptz,
  settlement_name text,
  settlement_slug text,
  author_label text,
  excerpt text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    n.id,
    n.kind,
    n.created_at,
    n.read_at,
    left(coalesce(s.gallery_tile ->> 'title', s.name), 480) as settlement_name,
    s.public_slug as settlement_slug,
    coalesce(ap.external_name, case when c.user_id = s.user_id then 'Creator' else 'A DM' end) as author_label,
    left(c.body, 140) as excerpt
  from public.gallery_comment_notices n
  join public.gallery_comments c on c.id = n.comment_id
  join public.settlements s on s.id = c.settlement_id
  left join public.profiles ap on ap.id = c.user_id
  where n.recipient_id = auth.uid()
    and c.deleted_at is null
    and c.hidden_at is null
    and s.is_public = true
    and c.id in (select st.id from public._gallery_comments_standing(array(select x.comment_id from public.gallery_comment_notices x where x.recipient_id = auth.uid())) as st(id)) -- 237
  order by n.created_at desc, n.id desc
  limit greatest(1, least(coalesce(p_limit, 50), 100));
$$;

create or replace function public.list_featured_dossiers()
returns table (id uuid, public_slug text, name text, tier text, published_at timestamptz, view_count integer, featured_order integer)
language sql stable security definer set search_path = public, pg_temp
as $$
  select id, public_slug, left(coalesce(gallery_tile ->> 'title', name), 480), left(tier, 64), -- 253: the title the page prints
         published_at, view_count, featured_order
    from public.settlements
    where is_public = true and is_featured = true
    order by featured_order nulls last, published_at desc;
$$;

-- -- 8. what a reporter and an author read of their own rows, by columns ---------------------------------------------
revoke select on public.gallery_reports from anon, authenticated;
grant select (id, settlement_id, user_id, reason, body, status, created_at, updated_at) on public.gallery_reports to authenticated;
revoke select on public.gallery_comments from anon, authenticated;
grant select (id, settlement_id, user_id, body, created_at, updated_at, deleted_at, reply_to_id, thread_id, pinned_at) on public.gallery_comments to authenticated;

-- -- 9. a comment has one date (237's bodies) ------------------------------------------------------------------------
create or replace function public.list_gallery_comments(
  target_settlement_id uuid,
  p_order text,
  p_after_likes integer default null,
  p_after_created_at timestamptz default null,
  p_after_id uuid default null
)
returns table (
  id uuid,
  body text,
  created_at timestamptz,
  updated_at timestamptz,
  can_delete boolean,
  author_label text,
  moderated boolean,
  reply_to_id uuid,
  thread_id uuid,
  is_maker boolean,
  is_pinned boolean,
  like_count integer,
  reply_count integer,
  answering_label text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_first boolean;
begin
  if p_order is null or p_order not in ('top', 'newest') then
    raise exception 'Unknown order';
  end if;
  if p_order = 'top' then
    if not ((p_after_likes is null and p_after_created_at is null and p_after_id is null)
         or (p_after_likes is not null and p_after_created_at is not null and p_after_id is not null)) then
      raise exception 'Incomplete cursor';
    end if;
  elsif (p_after_created_at is null) <> (p_after_id is null) then
    raise exception 'Incomplete cursor';
  end if;
  v_first := p_after_id is null;

  return query
  with tops as (
    select
      c.id,
      c.created_at,
      (c.pinned_at is not null and c.hidden_at is null) as pinned,
      -- A tombstone carries no likes (218's read gives it none).
      case when c.hidden_at is not null then 0
           else (select count(*)::integer from public.gallery_comment_votes v where v.comment_id = c.id) end as likes
    from public.gallery_comments c
    join public.settlements s on s.id = c.settlement_id
    where c.settlement_id = target_settlement_id
      and c.reply_to_id is null
      and c.deleted_at is null          -- author-deleted stays hidden (no tombstone)
      and s.is_public = true
  ),
  stream as (
    select t.id, t.likes,
           row_number() over (
             order by case when p_order = 'top' then t.likes else 0 end desc, t.created_at desc, t.id desc
           ) as rnk
    from tops t
    where not t.pinned
      and (v_first
           or (p_order = 'top' and (t.likes, t.created_at, t.id) < (p_after_likes, p_after_created_at, p_after_id))
           or (p_order = 'newest' and (t.created_at, t.id) < (p_after_created_at, p_after_id)))
  ),
  page as (
    select t.id, t.likes, 0::bigint as rnk from tops t where t.pinned and v_first
    union all
    select st.id, st.likes, st.rnk from stream st where st.rnk <= 20
  ),
  -- A pinned REPLY heads the first page on its own (its thread, wherever it falls, keeps it in place too).
  pinned_reply as (
    select c.id
    from public.gallery_comments c
    join public.settlements s on s.id = c.settlement_id
    where v_first
      and c.settlement_id = target_settlement_id
      and c.reply_to_id is not null
      and c.pinned_at is not null
      and c.hidden_at is null
      and c.deleted_at is null
      and s.is_public = true
      and public._gallery_comment_shown(c.id)
  ),
  -- Each page comment's replies that stand (G3: none under a comment its author removed), oldest first.
  thread as (
    select r.id, r.thread_id,
           row_number() over (partition by r.thread_id order by r.created_at, r.id) as rn,
           count(*) over (partition by r.thread_id) as total
    from public.gallery_comments r
    join page p on p.id = r.thread_id
    where r.deleted_at is null
      and r.id in (select st.id from public._gallery_comments_standing(array(select x.id from public.gallery_comments x join page px on px.id = x.thread_id)) as st(id)) -- 237
  ),
  picked as (
    select p.id, p.rnk, 0 as part, p.likes,
           coalesce((select max(th.total) from thread th where th.thread_id = p.id), 0)::integer as replies
    from page p
    union all
    select th.id, p.rnk, 1 as part, null::integer, null::integer
    from thread th
    join page p on p.id = th.thread_id
    where th.rn <= 20
    union all
    select pr.id, 0::bigint, -1 as part, null::integer, null::integer
    from pinned_reply pr
  )
  select
    c.id,
    -- A moderation-removed comment NEVER sends its body to the client.
    case when c.hidden_at is not null then null else c.body end,
    c.created_at,
    c.created_at, -- 253: a comment has one date
    -- A tombstone is nobody's to delete; a live comment stays owner-deletable.
    case when c.hidden_at is not null then false else (auth.uid() = c.user_id) end,
    -- No author identity leaks from a tombstone.
    case
      when c.hidden_at is not null then null
      else coalesce(ap.external_name, case when c.user_id = s.user_id then 'Creator' else 'A DM' end)
    end,
    (c.hidden_at is not null),
    c.reply_to_id,
    c.thread_id,
    -- The maker's own live comment (231: whatever 195's switch says); never a tombstone's.
    (c.hidden_at is null and c.user_id = s.user_id),
    -- Shown pinned only at the page's head and only while live: the pinned top comment, or the pinned reply's head row (its
    -- place in its thread is not marked again).
    (pk.part = -1 or (pk.part = 0 and c.pinned_at is not null and c.hidden_at is null)),
    case when pk.part = 0 then pk.likes
         when c.hidden_at is not null then 0
         else (select count(*)::integer from public.gallery_comment_votes v where v.comment_id = c.id) end,
    pk.replies,
    -- The pinned reply's head: the name of the one it answers as the page shows it ("A DM" where the page shows no name: a
    -- tombstone shows none).
    case when pk.part = -1 then
      case when a.hidden_at is not null then 'A DM'
           else coalesce(aap.external_name, case when a.user_id = s.user_id then 'Creator' else 'A DM' end) end
    end
  from picked pk
  join public.gallery_comments c on c.id = pk.id
  join public.settlements s on s.id = c.settlement_id
  left join public.profiles ap on ap.id = c.user_id
  left join public.gallery_comments a on a.id = c.reply_to_id
  left join public.profiles aap on aap.id = a.user_id
  order by pk.rnk, pk.part, c.created_at, c.id;
end;
$$;

create or replace function public.list_gallery_comment_replies(
  target_comment_id uuid,
  p_after_created_at timestamptz default null,
  p_after_id uuid default null
)
returns table (
  id uuid,
  body text,
  created_at timestamptz,
  updated_at timestamptz,
  can_delete boolean,
  author_label text,
  moderated boolean,
  reply_to_id uuid,
  thread_id uuid,
  is_maker boolean,
  is_pinned boolean,
  like_count integer,
  reply_count integer,
  answering_label text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
  if (p_after_created_at is null) <> (p_after_id is null) then
    raise exception 'Incomplete cursor';
  end if;

  return query
  select
    c.id,
    case when c.hidden_at is not null then null else c.body end,
    c.created_at,
    c.created_at, -- 253: a comment has one date
    case when c.hidden_at is not null then false else (auth.uid() = c.user_id) end,
    case
      when c.hidden_at is not null then null
      else coalesce(ap.external_name, case when c.user_id = s.user_id then 'Creator' else 'A DM' end)
    end,
    (c.hidden_at is not null),
    c.reply_to_id,
    c.thread_id,
    (c.hidden_at is null and c.user_id = s.user_id),
    false,
    case when c.hidden_at is not null then 0
         else (select count(*)::integer from public.gallery_comment_votes v where v.comment_id = c.id) end,
    null::integer,
    null::text
  from public.gallery_comments c
  join public.gallery_comments top on top.id = c.thread_id
  join public.settlements s on s.id = c.settlement_id
  left join public.profiles ap on ap.id = c.user_id
  where c.thread_id = target_comment_id
    and top.reply_to_id is null
    and top.deleted_at is null
    and s.is_public = true
    and c.deleted_at is null
    and c.id in (select st.id from public._gallery_comments_standing(array(select x.id from public.gallery_comments x where x.thread_id = target_comment_id)) as st(id)) -- 237
    and (p_after_id is null or (c.created_at, c.id) > (p_after_created_at, p_after_id))
  order by c.created_at, c.id
  limit 20;
end;
$$;

-- -- 10. a visit moves the count and no date -------------------------------------------------------------------------
drop trigger if exists set_updated_at_settlements on public.settlements;
create trigger set_updated_at_settlements
  before update on public.settlements
  for each row when (new.view_count is not distinct from old.view_count)
  execute function public.update_updated_at();
drop trigger if exists set_updated_at_saved_maps on public.saved_maps;
create trigger set_updated_at_saved_maps
  before update on public.saved_maps
  for each row when (new.view_count is not distinct from old.view_count and new.import_count is not distinct from old.import_count)
  execute function public.update_updated_at();

-- -- 11. three reads no page calls answer no client ------------------------------------------------------------------
revoke execute on function public.list_curated_dossiers() from public, anon, authenticated;
revoke execute on function public.list_founder_seats_public() from public, anon, authenticated;
revoke execute on function public.get_private_link_target(text) from public, anon, authenticated;

-- -- 14. a hide names a comment that is there (169's body) -----------------------------------------------------------
create or replace function public.set_gallery_comment_hidden(
  target_comment_id uuid,
  hide boolean,
  hidden_reason_text text default null,
  moderator_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if hide then
    update public.gallery_comments
      set hidden_at = now(),
          hidden_by = moderator_id,
          hidden_reason = left(trim(coalesce(hidden_reason_text, '')), 200),
          updated_at = now()
      where id = target_comment_id;
  else
    update public.gallery_comments
      set hidden_at = null,
          hidden_by = null,
          hidden_reason = null,
          updated_at = now()
      where id = target_comment_id;
  end if;
  if not found then
    raise exception 'comment not found'; -- 253
  end if;
end;
$$;

-- -- 15. a settlement staff removed is picked no longer (053's body) -------------------------------------------------
create or replace function public.admin_remove_gallery_item(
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
  if p_id is null then raise exception 'settlement id is required'; end if;

  select is_public into before_pub from public.settlements where id = p_id;
  if not found then raise exception 'settlement not found'; end if;

  -- Remove from the public gallery: unpublish + un-curate. The row + content
  -- survive; the owner can re-share. Reversible.
  update public.settlements
    set is_public = false, is_curated = false, curated_order = null, is_featured = false, featured_order = null -- 253
    where id = p_id;

  perform public.write_audit(
    p_action          => 'remove_gallery_item',
    p_target_user_id  => null,
    p_target_type     => 'settlement',
    p_target_id       => p_id::text,
    p_reason          => nullif(btrim(coalesce(p_reason, '')), ''),
    p_before          => jsonb_build_object('is_public', before_pub),
    p_after           => jsonb_build_object('is_public', false),
    p_was_destructive => true,            -- removes from gallery, but reversible
    p_was_reversible  => true,
    p_user_notified   => false,
    p_actor_id        => p_actor
  );

  return jsonb_build_object('is_public', false);
end;
$$;

-- -- 16. support is a role (017's body) ------------------------------------------------------------------------------
create or replace function public.service_update_profile_metadata(
  actor_user uuid,
  target_user uuid,
  profile_patch jsonb,
  reason text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  before_row jsonb;
  after_row jsonb;
  patch_keys text[];
  bad_keys text[];
  new_role text;
  new_tier text;
begin
  perform public._assert_service_admin_actor(actor_user);

  if target_user is null then
    raise exception 'target_user is required';
  end if;
  if profile_patch is null or jsonb_typeof(profile_patch) <> 'object' then
    raise exception 'profile_patch must be a JSON object';
  end if;

  select array_agg(key order by key) into patch_keys
  from jsonb_object_keys(profile_patch) as keys(key);

  select array_agg(key order by key) into bad_keys
  from jsonb_object_keys(profile_patch) as keys(key)
  where key not in ('role', 'tier', 'display_name', 'is_founder');

  if bad_keys is not null then
    raise exception 'unsupported profile metadata keys: %', array_to_string(bad_keys, ', ');
  end if;

  if profile_patch ? 'role' then
    new_role := profile_patch->>'role';
    if new_role not in ('user', 'support', 'developer', 'admin') then -- 253: 050's own list
      raise exception 'invalid role: %', new_role;
    end if;
  end if;

  if profile_patch ? 'tier' then
    new_tier := profile_patch->>'tier';
    if new_tier not in ('free', 'premium') then
      raise exception 'invalid tier: %', new_tier;
    end if;
  end if;

  if profile_patch ? 'is_founder'
     and jsonb_typeof(profile_patch->'is_founder') <> 'boolean' then
    raise exception 'is_founder must be boolean';
  end if;

  select to_jsonb(p.*) into before_row
  from public.profiles p
  where p.id = target_user;

  if before_row is null then
    raise exception 'target profile not found';
  end if;

  update public.profiles
    set role = case when profile_patch ? 'role' then new_role else role end,
        tier = case when profile_patch ? 'tier' then new_tier else tier end,
        display_name = case
          when profile_patch ? 'display_name' then nullif(btrim(profile_patch->>'display_name'), '')
          else display_name
        end,
        is_founder = case
          when profile_patch ? 'is_founder' then (profile_patch->>'is_founder')::boolean
          else is_founder
        end,
        updated_at = now()
    where id = target_user;

  select to_jsonb(p.*) into after_row
  from public.profiles p
  where p.id = target_user;

  insert into public.admin_actions
    (actor_id, target_id, action, before_value, after_value, reason)
  values
    (
      actor_user,
      target_user,
      'update_user_metadata',
      before_row,
      jsonb_build_object('patch', profile_patch, 'profile', after_row, 'keys', coalesce(patch_keys, array[]::text[])),
      reason
    );

  return jsonb_build_object('before', before_row, 'after', after_row);
end;
$$;

-- -- 17. a broadcast's sign-in may stand a little ahead (194's body) -------------------------------------------------
create or replace function public.queue_operator_broadcast(
  p_actor uuid,
  p_class text,
  p_subject text,
  p_body text,
  p_template text,
  p_audience text,
  p_two_key_amr_age_s integer
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role text;
  v_id uuid;
  v_job uuid;
  v_now timestamptz := now();
  v_send_after timestamptz := v_now + interval '5 minutes';
  v_count integer;
  v_subject text := nullif(btrim(coalesce(p_subject, '')), '');
  v_body text := nullif(btrim(coalesce(p_body, '')), '');
  v_template text := coalesce(nullif(btrim(p_template), ''), 'custom_service');
  v_template_class text;
begin
  select role into v_role from public.profiles where id = p_actor;
  if v_role not in ('admin', 'developer') then raise exception 'not authorized'; end if;
  if not public.account_is_active(p_actor) then raise exception 'operator account is not active'; end if;
  if p_audience is distinct from 'all' then raise exception 'broadcast audience must be all'; end if;
  if p_two_key_amr_age_s is null or p_two_key_amr_age_s not between -60 and 300 then -- 253: two clocks may differ by a minute
    raise exception 'fresh password verification is required';
  end if;
  if p_class not in ('service', 'announcement') then raise exception 'invalid message class'; end if;
  if v_subject is null or length(v_subject) > 160 then raise exception 'invalid subject'; end if;
  if v_body is null or length(v_body) > 10000 then raise exception 'invalid body'; end if;
  v_template_class := public.operator_message_class_for_template(v_template);
  if v_template_class is null then
    raise exception 'unknown operator message template: %', v_template using errcode = '22023';
  end if;
  if v_template_class is distinct from p_class then
    raise exception 'operator message template % requires class %, not %',
      v_template, v_template_class, p_class using errcode = '22023';
  end if;

  select count(*)::integer into v_count
    from public.profiles p
   where p.created_at <= v_now and p.deleted_at is null;
  insert into public.operator_messages (
    kind, message_class, sender_role, sender_user_id, subject, body, template_key,
    audience, status, audience_snapshot_at, audience_count, created_at, send_after
  ) values (
    'broadcast', p_class, v_role, p_actor, v_subject, v_body, v_template,
    'all', 'queued', v_now, v_count, v_now, v_send_after
  ) returning id into v_id;
  insert into public.operator_message_delivery_jobs (
    message_id, audience_snapshot_at, next_attempt_at
  ) values (v_id, v_now, v_send_after)
  returning id into v_job;
  perform public.write_audit(
    p_action => 'queue_operator_broadcast', p_target_type => 'operator_message',
    p_target_id => v_id::text,
    p_after => jsonb_build_object(
      'class', p_class, 'template', v_template, 'audience', 'all',
      'audience_count', v_count, 'job_id', v_job, 'send_after', v_send_after
    ),
    p_user_notified => false, p_actor_id => p_actor
  );
  return jsonb_build_object(
    'message_id', v_id, 'job_id', v_job, 'status', 'queued',
    'send_after', v_send_after, 'audience_count', v_count
  );
end;
$$;

-- -- 18. settled tickets stand last (077's body) ---------------------------------------------------------------------
create or replace function public.list_ticket_pool(p_status text default null, p_limit int default 100)
returns table (
  id uuid,
  ticket_number text,
  user_id uuid,
  email_masked text,
  account_number text,
  subject text,
  status text,
  category text,
  priority text,
  assignee uuid,
  linked_faq text,
  created_at timestamptz,
  updated_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.current_user_is_support_or_higher() then
    raise exception 'not authorized';
  end if;

  return query
    select sm.id, sm.ticket_number, sm.user_id,
           public.mask_email(sm.email) as email_masked,
           pr.account_number,
           sm.subject, sm.status, sm.category, sm.priority,
           sm.assignee, sm.linked_faq, sm.created_at, sm.updated_at
      from public.support_messages sm
      left join public.profiles pr on pr.id = sm.user_id
     where p_status is null or sm.status = p_status
     order by
       (sm.status in ('resolved', 'closed')), -- 253
       case sm.priority when 'urgent' then 0 when 'high' then 1
         when 'normal' then 2 else 3 end,
       sm.updated_at desc
     limit greatest(1, least(coalesce(p_limit, 100), 500));
end;
$$;

-- -- 19. a ticket is kept whatever its related settlement reads (194's body) -----------------------------------------
create or replace function public.create_ticket(
  p_actor uuid,
  p_subject text,
  p_message text,
  p_email text,
  p_category text default 'general',
  p_priority text default 'normal',
  p_links jsonb default '{}'::jsonb,
  p_metadata jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
  v_number text;
  v_subject text := nullif(btrim(coalesce(p_subject, '')), '');
  v_message text := nullif(btrim(coalesce(p_message, '')), '');
  v_cat text := coalesce(nullif(btrim(p_category), ''), 'general');
  v_pri text := coalesce(nullif(btrim(p_priority), ''), 'normal');
  v_link_text text;
  v_meta_text text;
  v_operator_message uuid;
  v_related text := nullif(btrim(p_links->>'settlement_id'), ''); -- 253
  v_settlement uuid;
begin
  if p_actor is null then raise exception 'an actor is required'; end if;
  if not public.account_is_active(p_actor) then
    raise exception 'account is not active' using errcode = 'check_violation';
  end if;
  if v_subject is null then raise exception 'a subject is required'; end if;
  if v_message is null then raise exception 'a message is required'; end if;
  v_link_text := nullif(p_links ->> 'operator_message_id', '');
  v_meta_text := nullif(p_metadata ->> 'operator_message_id', '');
  if v_link_text is not null and v_meta_text is not null
     and v_link_text is distinct from v_meta_text then
    raise exception 'operator message links disagree' using errcode = '22023';
  end if;
  begin
    v_operator_message := coalesce(v_link_text, v_meta_text)::uuid;
  exception when invalid_text_representation then
    raise exception 'operator message link is not a uuid' using errcode = '22023';
  end;
  if v_operator_message is not null and not exists (
    select 1
      from public.operator_message_receipts r
      join public.operator_messages m on m.id = r.message_id
     where r.message_id = v_operator_message
       and r.user_id = p_actor
       and m.kind = 'direct'
  ) then
    raise exception 'operator message is not a direct message visible to this account';
  end if;

  -- 253: only a settlement's true id is linked; any other word is kept beside the ticket, in its metadata
  if v_related ~* '^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$' then
    v_settlement := v_related::uuid;
  end if;

  insert into public.support_messages (
    user_id, email, subject, message, status, category, priority,
    settlement_id, campaign_id, map_id, payment_ref, pdf_ref,
    generation_ref, gallery_ref, metadata, operator_message_id
  ) values (
    p_actor, coalesce(nullif(btrim(p_email), ''), 'unknown'),
    v_subject, v_message, 'new', v_cat, v_pri,
    v_settlement,
    nullif(p_links->>'campaign_id', '')::uuid,
    nullif(p_links->>'map_id', '')::uuid,
    nullif(p_links->>'payment_ref', ''), nullif(p_links->>'pdf_ref', ''),
    nullif(p_links->>'generation_ref', ''), nullif(p_links->>'gallery_ref', ''),
    (coalesce(p_metadata, '{}'::jsonb) - 'operator_message_id')
      || case when v_related is not null and v_settlement is null then jsonb_build_object('related_settlement', left(v_related, 200)) else '{}'::jsonb end,
    v_operator_message
  ) returning id, ticket_number into v_id, v_number;
  return jsonb_build_object(
    'id', v_id, 'ticket_number', v_number, 'status', 'new',
    'operator_message_id', v_operator_message
  );
end;
$$;

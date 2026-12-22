-- ────────────────────────────────────────────────────────────────────────────
-- 232_register_classes_made_true.sql
--
-- THE REGISTER'S CLASSES MADE TRUE (the twenty-fifth chair's order of 2026-12-21). Joins after 231.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 231.
--
-- ── WHAT THIS DOES
--   Functions no signed-out page calls are closed to signed-out callers; one owner test reads a missing caller as a
--   stranger; three stored values are read within their type; the public lists read a long value once and never grow it.
--     1. list_ticket_thread(uuid): 055's body, its owner test alone restated, under the search path the chain gives it now;
--        execute for authenticated, as 055 grants it.
--     2. has_role(uuid, text[]) and profile_has_premium_access(uuid): execute for no client role.
--     3. account_is_active(uuid): execute for authenticated (the row rules of settlements, saved_maps and profiles call it).
--     4. _gallery_mask_text(text, text[]): 217's body; the phrase is written once, at the end.
--     5. _gallery_public_tile_rows(): 225's body; the population is read where it is one to nine digits; a label of more than
--        200 characters is left out whole; the names the labels hold are read once; the name, the size word, the picture's text
--        and the tags are served to a length; a longer description or picture's address is left out whole. Its grants as 225
--        leaves them.
--     6. list_gallery_dossiers(...): 147's body, the age term read of a finite time alone and at most 30, under
--        `public, pg_temp` (094's convention); its grants as 147 leaves them.
--     7. list_gallery_maps(...): 148's body; the member list is read where it is a list; the name, the description, the picture's
--        text, the backdrop's address and the tags are served to a length; a longer cover's address is left out whole. Its grant
--        as 148 leaves it.
--
-- ── THE LENGTHS (none below what the site's own fields let a maker write)
--   The tile's name 480 (settlements_gallery_title_length, 146; GALLERY_TITLE_LIMIT 120); the picture's text 500 (gallery.js
--   writes 220); 20 tags of 64 (TAG_COUNT_LIMIT 12, TAG_LENGTH_LIMIT 40); the size word 64; a description of at most 100,000
--   characters (gallery.js reads 64,000) and a picture's address of at most 1,000 (gallery.js), a longer one left out whole. A
--   map: the name 480 and the tags, as a tile's; the description 8,000 (publish_map's own, 148); the picture's text 220
--   (gallery.js); the backdrop's address 1,000 (gallery.js, an image's address); the cover's address as a tile's picture's.
--
-- ── WHAT THIS DOES NOT DO
--   No table, column, row, row rule, trigger or default is touched, and no stored value. The bodies of has_role,
--   profile_has_premium_access and account_is_active stand. Every signature, return shape and order key stands. The server's own
--   grants stand.
--
-- @rollback: grant execute on function public.has_role(uuid, text[]) to anon, authenticated; grant execute on function
--   public.account_is_active(uuid) to anon; grant execute on function public.profile_has_premium_access(uuid) to public, anon,
--   authenticated; grant execute on function public.list_ticket_thread(uuid) to anon; and restate list_ticket_thread from 055,
--   _gallery_mask_text from 217, _gallery_public_tile_rows from 225, list_gallery_dossiers from 147 and list_gallery_maps from
--   148. No data moves either way.
-- ────────────────────────────────────────────────────────────────────────────

-- ── 1. list_ticket_thread: 055's body, the owner test restated ─────────────────
create or replace function public.list_ticket_thread(p_id uuid)
returns table (
  id uuid,
  author_role text,
  kind text,
  visibility text,
  body text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_owner uuid;
  v_agent boolean;
begin
  if p_id is null then raise exception 'a ticket id is required'; end if;
  v_agent := public.current_user_is_support_or_higher();
  select sm.user_id into v_owner from public.support_messages sm where sm.id = p_id;
  if v_owner is null then
    -- ticket missing or (for a non-agent) not theirs → empty
    if not v_agent then return; end if;
  end if;
  if not v_agent and v_owner is distinct from auth.uid() then
    return; -- not the owner, not an agent → nothing
  end if;

  return query
    select e.id, e.author_role, e.kind, e.visibility, e.body, e.created_at
      from public.support_ticket_events e
     where e.ticket_id = p_id
       -- the OWNER never sees an internal note; an agent sees everything.
       and (v_agent or e.visibility = 'user')
     order by e.created_at asc;
end;
$$;
revoke all on function public.list_ticket_thread(uuid) from public, anon;
grant execute on function public.list_ticket_thread(uuid) to authenticated;

-- ── 2. has_role and profile_has_premium_access: no client role ─────────────────
-- Only functions that run with their owner's rights call has_role; no rule, view, default or page reads either.
revoke all on function public.has_role(uuid, text[]) from public, anon, authenticated;
revoke all on function public.profile_has_premium_access(uuid) from public, anon, authenticated;

-- ── 3. account_is_active: a signed-in caller alone ─────────────────────────────
revoke all on function public.account_is_active(uuid) from public, anon;
grant execute on function public.account_is_active(uuid) to authenticated;

-- ── 4. the text mask: 217's body, one mark while it searches ───────────────────
create or replace function public._gallery_mask_text(t text, names text[])
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  nm text;
  needle text;
  hay text;
  out_t text;
  out_h text;
  pos integer;
  n integer;
  mark constant text := chr(65535);
  size integer;
begin
  if t is null or coalesce(array_length(names, 1), 0) = 0 then
    return t;
  end if;
  t := replace(t, mark, '');
  size := char_length(t);
  -- the text folded once; it stays the fold of the text as each name is masked (the mark is its own fold)
  hay := public._gallery_fold_case(t);
  for nm in select u.n from unnest(names) as u(n)
             where u.n is not null and u.n <> '' and char_length(u.n) <= size
             order by char_length(u.n) desc, u.n collate "C" loop
    needle := public._gallery_fold_case(replace(nm, mark, ''));
    continue when needle = '';
    pos := strpos(hay, needle);
    continue when pos = 0;
    n := char_length(needle);
    out_t := '';
    out_h := '';
    while pos > 0 loop
      out_t := out_t || left(t, pos - 1) || mark;
      out_h := out_h || left(hay, pos - 1) || mark;
      t := substr(t, pos + n);
      hay := substr(hay, pos + n);
      pos := strpos(hay, needle);
    end loop;
    t := out_t || t;
    hay := out_h || hay;
  end loop;
  return replace(t, mark, 'an unseen interest');
end;
$$;
revoke execute on function public._gallery_mask_text(text, text[]) from public, anon, authenticated;

-- ── 5. the tiles: 225's body, its values read within their type and length ─────
create or replace function public._gallery_public_tile_rows()
returns table (
  id uuid,
  public_slug text,
  name text,
  tier text,
  published_at timestamptz,
  updated_at timestamptz,
  view_count integer,
  is_curated boolean,
  gallery_description text,
  gallery_image_url text,
  gallery_image_alt text,
  gallery_tags text[],
  population integer,
  terrain text,
  government_type text,
  magic_level text,
  stability text,
  primary_resource text,
  threat_level text,
  culture text,
  prosperity text,
  primary_deity text,
  at_war boolean,
  net_votes integer,
  comment_count integer,
  owner_id uuid,
  importable boolean,
  aliveness integer,
  reactions jsonb
)
-- SERVER-VEIL 6 (L): it runs with its caller's rights and carries no SET clause, so the planner inlines this body into the
-- reader's own query: a reader that reads one row (the dossier) computes and masks that row alone, and a reader that keeps a
-- page computes the rows its own plan keeps. Every name it reads is schema-qualified or built in; no client role executes it
-- (the revoke below): it runs only inside the gallery's readers that run with their owner's rights, as their owner, as before.
language sql
stable
as $$
  select
    s0.id as id, -- 225 (3b): the row's own id, which a reader's join reaches by its index
    s.public_slug,
    -- 148: the sharer's display title (147), falling back to the settlement
    -- name: the ONE fallback chokepoint for every gallery surface.
    left(coalesce(nullif(btrim(s.gallery_title), ''), s.name), 480) as name,
    left(s.tier, 64) as tier,
    s.published_at,
    coalesce(s.gallery_updated_at, s.updated_at, s.published_at) as updated_at,
    s.view_count,
    s.is_curated,
    case when char_length(s.gallery_description) <= 100000 then s.gallery_description end as gallery_description,
    case when char_length(s.gallery_image_url) <= 1000 then s.gallery_image_url end as gallery_image_url,
    left(s.gallery_image_alt, 500) as gallery_image_alt,
    case when s.gallery_tags is null then null
         else coalesce((select array_agg(left(u.tag, 64) order by u.n)
                          from unnest(s.gallery_tags) with ordinality as u(tag, n) where u.n <= 20), '{}'::pg_catalog.text[]) end as gallery_tags,
    case
      when (s.data->>'population') ~ '^[0-9]{1,9}$' then (s.data->>'population')::integer
      else null
    end as population,
    case when cardinality(hn.names) = 0 then lab.terrain else public._gallery_mask_text(lab.terrain, hn.names) end as terrain,
    case when cardinality(hn.names) = 0 then lab.government_type else public._gallery_mask_text(lab.government_type, hn.names) end as government_type,
    case when cardinality(hn.names) = 0 then lab.magic_level else public._gallery_mask_text(lab.magic_level, hn.names) end as magic_level,
    case when cardinality(hn.names) = 0 then lab.stability else public._gallery_mask_text(lab.stability, hn.names) end as stability,
    case when cardinality(hn.names) = 0 then lab.primary_resource else public._gallery_mask_text(lab.primary_resource, hn.names) end as primary_resource,
    case when cardinality(hn.names) = 0 then lab.threat_level else public._gallery_mask_text(lab.threat_level, hn.names) end as threat_level,
    case when cardinality(hn.names) = 0 then lab.culture else public._gallery_mask_text(lab.culture, hn.names) end as culture,
    case when cardinality(hn.names) = 0 then lab.prosperity else public._gallery_mask_text(lab.prosperity, hn.names) end as prosperity,
    case when cardinality(hn.names) = 0 then lab.primary_deity else public._gallery_mask_text(lab.primary_deity, hn.names) end as primary_deity,
    coalesce(s.gallery_facet_at_war, false) as at_war,
    coalesce(v.vote_count, 0)::integer as net_votes,
    coalesce(c.comment_count, 0)::integer as comment_count,
    s.user_id as owner_id,
    coalesce(s.gallery_importable, false) as importable,
    -- 148: the publish-time aliveness snapshot (147). RAW + nullable: null is
    -- "never stamped" (pre-phase-2 share / no owning campaign), which sorts
    -- nulls-last under most_alive instead of masquerading as a zero score.
    s.gallery_facet_aliveness as aliveness,
    -- 148: per-key reaction counts (146), '{}' when none: the card digest
    -- rides the tile row instead of N+1 state RPCs.
    coalesce(rx.reactions, '{}'::jsonb) as reactions
  from public.settlements s0
  cross join lateral public._shared_row(s0, false) s -- the tiles read no hide
  -- the columns cut from the record, as 147 cuts them
  cross join lateral (
      select
        coalesce(
          nullif(s.data #>> '{config,terrainType}', ''),
          nullif(s.data #>> '{config,terrainOverride}', ''),
          nullif(s.data #>> '{geography,terrain}', ''),
          nullif(s.data->>'terrain', '')
        ) as terrain,
        coalesce(
          nullif(s.data #>> '{powerStructure,government}', ''),
          nullif(s.data #>> '{powerStructure,governingName}', ''),
          nullif(s.data #>> '{powerStructure,governmentType}', ''),
          nullif(s.data #>> '{government,type}', ''),
          nullif(s.data->>'governmentType', '')
        ) as government_type,
        coalesce(
          nullif(s.data #>> '{config,magicLevel}', ''),
          nullif(s.data->>'magicLevel', '')
        ) as magic_level,
        coalesce(
          nullif(s.data #>> '{powerStructure,stability}', ''),
          nullif(s.data #>> '{viability,stability}', ''),
          nullif(s.data #>> '{systemState,stability}', ''),
          nullif(s.data->>'stability', '')
        ) as stability,
        coalesce(
          nullif(s.data #>> '{config,nearbyResources,0}', ''),
          nullif(s.data #>> '{nearbyResources,0}', '')
        ) as primary_resource,
        coalesce(
          nullif(s.data #>> '{threatProfile,level}', ''),
          nullif(s.data #>> '{defense,threatLevel}', ''),
          nullif(s.data->>'threatLevel', '')
        ) as threat_level,
        coalesce(
          nullif(s.gallery_facet_culture, ''),
          nullif(s.data #>> '{config,culture}', '')
        ) as culture,
        coalesce(
          nullif(s.gallery_facet_prosperity, ''),
          nullif(s.data #>> '{economicState,prosperity}', '')
        ) as prosperity,
        coalesce(
          nullif(s.gallery_facet_deity, ''),
          nullif(s.data #>> '{config,primaryDeitySnapshot,name}', '')
        ) as primary_deity
  ) as col
  -- 232: a label of at most 200 characters is read; a longer one is left out whole
  cross join lateral (
      select
        case when char_length(col.terrain) <= 200 then col.terrain end as terrain,
        case when char_length(col.government_type) <= 200 then col.government_type end as government_type,
        case when char_length(col.magic_level) <= 200 then col.magic_level end as magic_level,
        case when char_length(col.stability) <= 200 then col.stability end as stability,
        case when char_length(col.primary_resource) <= 200 then col.primary_resource end as primary_resource,
        case when char_length(col.threat_level) <= 200 then col.threat_level end as threat_level,
        case when char_length(col.culture) <= 200 then col.culture end as culture,
        case when char_length(col.prosperity) <= 200 then col.prosperity end as prosperity,
        case when char_length(col.primary_deity) <= 200 then col.primary_deity end as primary_deity
  ) as lab
  -- 217 (SERVER-VEIL 3, B1): the record's hidden powers' names, read once per row by the one helper the record's and the
  -- log's masks read (each hidden row's name by _gallery_power_name). SERVER-VEIL 6 (L): a record none of whose powers is
  -- stamped hidden (the helper's own test, as a containment) has no names and pays for no helper and no mask; `offset 0`
  -- keeps the names one evaluation per row.
  cross join lateral (
      select case when (s.data -> 'powerStructure' -> 'factions') @> '[{"hidden": true}]'::pg_catalog.jsonb
                  -- 232: the names these labels hold, each folded once
                  then (select coalesce(array_agg(x.nm), '{}'::pg_catalog.text[])
                          from (select public._gallery_fold_case(concat_ws(chr(10), lab.terrain, lab.government_type, lab.magic_level, lab.stability,
                                                                               lab.primary_resource, lab.threat_level, lab.culture, lab.prosperity, lab.primary_deity)) as hay offset 0) as h
                         cross join lateral unnest(public._gallery_hidden_power_names(s.data)) as x(nm)
                         where char_length(x.nm) <= 200 and strpos(h.hay, public._gallery_fold_case(x.nm)) > 0)
                  else '{}'::pg_catalog.text[] end as names
      offset 0
  ) as hn
  left join (
    select settlement_id, count(*)::integer as vote_count
    from public.gallery_votes
    group by settlement_id
  ) v on v.settlement_id = s.id
  left join (
    select settlement_id, count(*)::integer as comment_count
    from public.gallery_comments
    where deleted_at is null
    group by settlement_id
  ) c on c.settlement_id = s.id
  left join (
    select settlement_id, jsonb_object_agg(reaction_key, cnt) as reactions
    from (
      select settlement_id, reaction_key, count(*)::integer as cnt
      from public.gallery_reactions
      group by settlement_id, reaction_key
    ) rk
    group by settlement_id
  ) rx on rx.settlement_id = s.id
  where s.is_public = true
    and s0.shared_copy is not null; -- 225: nothing is listed before the first press
$$;
revoke execute on function public._gallery_public_tile_rows() from public, anon, authenticated;

-- ── 6. the Gallery's list: 147's body, the age term read within its type ───────
create or replace function public.list_gallery_dossiers(
  page_number integer default 0,
  page_size integer default 24,
  sort_key text default 'relevant',
  search_query text default '',
  filters jsonb default '{}'::jsonb,
  exclude_curated boolean default true
)
returns table (
  id uuid,
  public_slug text,
  name text,
  tier text,
  published_at timestamptz,
  updated_at timestamptz,
  view_count integer,
  is_curated boolean,
  gallery_description text,
  gallery_image_url text,
  gallery_image_alt text,
  gallery_tags text[],
  population integer,
  terrain text,
  government_type text,
  magic_level text,
  stability text,
  primary_resource text,
  threat_level text,
  culture text,
  prosperity text,
  primary_deity text,
  at_war boolean,
  net_votes integer,
  comment_count integer,
  importable boolean,
  author_name text,
  aliveness integer,
  reactions jsonb,
  total_count bigint
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with filtered as (
    select r.*,
      (
        case when r.is_curated then 40 else 0 end
        + least(r.net_votes * 6, 120)
        + least(r.comment_count * 4, 80)
        + least(floor(sqrt(greatest(r.view_count, 0)))::integer, 60)
        + case when r.gallery_image_url is not null and r.gallery_image_url <> '' then 8 else 0 end
        + case when isfinite(coalesce(r.updated_at, r.published_at, now()))
               then least(30, greatest(0, 30 - floor(extract(epoch from (now() - coalesce(r.updated_at, r.published_at, now()))) / 86400 / 7)::integer))
               else 0 end
        -- 148: the aliveness term — a MILD liveness nudge (at most +10 beside
        -- votes' 120): a lived-in world edges out an identical fresh one, and
        -- an un-stamped row (null) simply takes no nudge.
        + least(floor(coalesce(r.aliveness, 0) / 10.0)::integer, 10)
      ) as relevance_score
    from public._gallery_public_tile_rows() r
    where (not exclude_curated or r.is_curated = false)
      and (
        coalesce(search_query, '') = ''
        or r.name ilike '%' || search_query || '%'
        or coalesce(r.gallery_description, '') ilike '%' || search_query || '%'
        or exists (
          select 1 from unnest(coalesce(r.gallery_tags, '{}')) tag
          where tag ilike '%' || search_query || '%'
        )
      )
      and (
        not (filters ? 'tier')
        or jsonb_array_length(filters->'tier') = 0
        or r.tier in (select jsonb_array_elements_text(filters->'tier'))
      )
      and (
        not (filters ? 'terrain')
        or jsonb_array_length(filters->'terrain') = 0
        or r.terrain in (select jsonb_array_elements_text(filters->'terrain'))
      )
      and (
        not (filters ? 'magicLevel')
        or jsonb_array_length(filters->'magicLevel') = 0
        or r.magic_level in (select jsonb_array_elements_text(filters->'magicLevel'))
      )
      and (
        not (filters ? 'culture')
        or jsonb_array_length(filters->'culture') = 0
        or r.culture in (select jsonb_array_elements_text(filters->'culture'))
      )
      and (
        not (filters ? 'prosperity')
        or jsonb_array_length(filters->'prosperity') = 0
        or r.prosperity in (select jsonb_array_elements_text(filters->'prosperity'))
      )
      and (
        coalesce((filters->>'hasDeity')::boolean, false) = false
        or coalesce(r.primary_deity, '') <> ''
      )
      and (
        coalesce((filters->>'atWar')::boolean, false) = false
        or r.at_war = true
      )
      and (
        not (filters ? 'populationMin')
        or r.population is null
        or r.population >= (filters->>'populationMin')::integer
      )
      and (
        not (filters ? 'populationMax')
        or r.population is null
        or r.population <= (filters->>'populationMax')::integer
      )
      and (
        coalesce((filters->>'importable')::boolean, false) = false
        or r.importable = true
      )
      and (
        coalesce((filters->>'hasImage')::boolean, false) = false
        or coalesce(r.gallery_image_url, '') <> ''
      )
      and (
        coalesce((filters->>'hasComments')::boolean, false) = false
        or r.comment_count > 0
      )
      and (
        coalesce((filters->>'curatedOnly')::boolean, false) = false
        or r.is_curated = true
      )
  ),
  counted as (
    select *, count(*) over () as total_count from filtered
  )
  select
    c.id, c.public_slug, c.name, c.tier, c.published_at, c.updated_at, c.view_count,
    c.is_curated, c.gallery_description, c.gallery_image_url, c.gallery_image_alt,
    c.gallery_tags, c.population, c.terrain, c.government_type, c.magic_level,
    c.stability, c.primary_resource, c.threat_level, c.culture, c.prosperity,
    c.primary_deity, c.at_war, c.net_votes, c.comment_count, c.importable,
    ap.external_name as author_name,
    c.aliveness,
    c.reactions,
    c.total_count
  from counted c
  left join public.profiles ap on ap.id = c.owner_id
  order by
    case when sort_key = 'top_voted' then c.net_votes end desc nulls last,
    case when sort_key = 'most_viewed' then c.view_count end desc nulls last,
    case when sort_key = 'most_commented' then c.comment_count end desc nulls last,
    case when sort_key = 'newest' then c.published_at end desc nulls last,
    case when sort_key = 'recently_updated' then c.updated_at end desc nulls last,
    case when sort_key = 'population_desc' then c.population end desc nulls last,
    case when sort_key = 'population_asc' then c.population end asc nulls last,
    case when sort_key = 'name_asc' then c.name end asc nulls last,
    -- 148: 'most alive' — the aliveness snapshot, un-stamped rows last (they
    -- fall through to the relevance tiebreak below, not to a fake zero).
    case when sort_key = 'most_alive' then c.aliveness end desc nulls last,
    c.relevance_score desc,
    c.published_at desc
  limit greatest(1, least(page_size, 60))
  offset greatest(0, page_number) * greatest(1, least(page_size, 60));
$$;
revoke execute on function public.list_gallery_dossiers(integer, integer, text, text, jsonb, boolean) from public;
grant execute on function public.list_gallery_dossiers(integer, integer, text, text, jsonb, boolean) to authenticated, anon;

-- ── 7. the maps' list: 148's body, its values read within their type and length 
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
              and s.access_state = 'active')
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
grant execute on function public.list_gallery_maps(int, int, text, text, jsonb) to anon, authenticated;

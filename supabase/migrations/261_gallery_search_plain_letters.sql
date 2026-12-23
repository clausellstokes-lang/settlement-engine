-- -----------------------------------------------------------------------------
-- 261_gallery_search_plain_letters.sql
--
-- THE GALLERY'S TWO SEARCHES READ NAMES BY THEIR PLAIN LETTERS. Joins after 260.
--
-- WRITTEN 2026-12-22, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   A search of the shared settlements and of the shared maps compares the name, the Summary and the tags by 258's fold (_gallery_fold_case) on
--   both sides, so that plain letters find a name with its marks, and marks find a plain one. The searched words are read to 100 characters
--   (the page's field takes as many) and folded once a search.
--   A text of Basic Latin alone is its own fold but for its capitals, so it is compared as before, and only a text with other letters is folded.
--
-- -- WHAT THIS DOES NOT DO
--   Nothing else in either function changes: the filters, the order, the pages and the count are as they were, and what is served keeps its
--   marks. No table, column, index or stored row is touched, and no reader's grant; no function is new.
--
-- @rollback: re-run 232's list_gallery_dossiers and 253's list_gallery_maps.
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. the shared settlements (232's body, the lines marked 261) ------------------------------------------------------------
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
        -- 148: the aliveness term: a MILD liveness nudge (at most +10 beside
        -- votes' 120): a lived-in world edges out an identical fresh one, and
        -- an un-stamped row (null) simply takes no nudge.
        + least(floor(coalesce(r.aliveness, 0) / 10.0)::integer, 10)
      ) as relevance_score
    from public._gallery_public_tile_rows() r
    cross join (select '%' || public._gallery_fold_case(left(search_query, 100)) || '%' as words offset 0) as looked -- 261: the search's own words, to 100 characters, folded once
    where (not exclude_curated or r.is_curated = false)
      and (
        coalesce(search_query, '') = ''
        or (r.name ilike looked.words or octet_length(r.name) > char_length(r.name) and public._gallery_fold_case(r.name) like looked.words) -- 261
        or (coalesce(r.gallery_description, '') ilike looked.words or octet_length(coalesce(r.gallery_description, '')) > char_length(coalesce(r.gallery_description, '')) and public._gallery_fold_case(coalesce(r.gallery_description, '')) like looked.words) -- 261
        or exists (
          select 1 from unnest(coalesce(r.gallery_tags, '{}')) tag
          where (tag ilike looked.words or octet_length(tag) > char_length(tag) and public._gallery_fold_case(tag) like looked.words) -- 261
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
    -- 148: 'most alive': the aliveness snapshot, un-stamped rows last (they
    -- fall through to the relevance tiebreak below, not to a fake zero).
    case when sort_key = 'most_alive' then c.aliveness end desc nulls last,
    c.relevance_score desc,
    c.published_at desc
  limit greatest(1, least(page_size, 60))
  offset greatest(0, page_number) * greatest(1, least(page_size, 60));
$$;

-- -- 2. the shared maps (253's body, the lines marked 261) --------------------------------------------------------------------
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
      -- mapState envelope inline (campaign-wrapped OR bare): the same coalesce
      -- _gallery_map_backdrop uses: to keep the thumb fallback confined to the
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
  cross join (select '%' || public._gallery_fold_case(left(p_search_query, 100)) || '%' as words offset 0) as looked -- 261: the search's own words, to 100 characters, folded once
  where
    (coalesce(p_search_query, '') = ''
       or (name ilike looked.words or octet_length(name) > char_length(name) and public._gallery_fold_case(name) like looked.words) -- 261
       or (coalesce(gallery_description, '') ilike looked.words or octet_length(coalesce(gallery_description, '')) > char_length(coalesce(gallery_description, '')) and public._gallery_fold_case(coalesce(gallery_description, '')) like looked.words) -- 261
       or exists (select 1 from unnest(coalesce(gallery_tags, '{}')) t where (t ilike looked.words or octet_length(t) > char_length(t) and public._gallery_fold_case(t) like looked.words))) -- 261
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

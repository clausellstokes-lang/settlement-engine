-- -----------------------------------------------------------------------------
-- 269_gallery_search_ideas.sql
--
-- THE GALLERY'S SEARCH ALSO FINDS BY ANOTHER WORD AND BY WHAT BELONGS TO IT, THE BEST ANSWER FIRST. Joins after 266 (267 and 268 are
-- other lanes' numbers; nothing here reads them).
--
-- WRITTEN 2026-12-25, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   The page sends with the typed words those the site's own table gives for them, inside `filters`: `words` (another word for the same
--   thing) and `related` (what only belongs to it). At most twelve together are read, each to 40 characters, as plain text: no sign in them
--   is a pattern. A name, a tag, a size, a terrain or a description that holds one of them answers. The typed words are matched as 261
--   matches them, and stand first.
--   Under the order "relevant" the match decides before the votes: a typed word in the name, in a tag, in the description; then the other
--   words. Of a longer question one word by itself answers only in a name or a tag; in a description two of the words must stand, or it is only related. Of the
--   settlements that are only related at most five are listed, after the rest, in every order.
--
-- -- WHAT THIS DOES NOT DO
--   With no typed word the function answers as 261's, row for row; with a page that sends no such words it finds what 261 finds. The other
--   filters, the other orders, the pages and what is served are as they were. The shared maps' list is not touched. No table, column, index
--   or stored row is touched, and no reader's grant; no function is new.
--
-- @rollback: re-run 261's list_gallery_dossiers.
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- the shared settlements (261's body, the lines marked 269) ----------------------------------------------------------------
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
  with more as materialized (
    -- 269: THE WORDS THE SITE'S TABLE GAVE FOR WHAT WAS TYPED, read as plain text: `words`, another word for the same thing, then `related`,
    -- what only belongs to it; twelve together, 40 characters each, in the order they were sent. Without a typed word there are none.
    select w.n, w.only_related, w.word in ('thorp', 'hamlet', 'village', 'town', 'city', 'metropolis') as is_size,
      case when char_length(w.word) < 4 then ' ' || w.word || ' ' else ' ' || w.word end as look, -- a short word whole, a longer one from a word's beginning
      ' ' || w.word || 's ' as look_many,
      -- whether the word is one of those typed, and not another word for them: with two of them the question is a longer one
      not w.only_related and strpos(' ' || regexp_replace(public._gallery_fold_case(left(search_query, 100)), '[^[:alnum:]'']+', ' ', 'g') || ' ',
        case when char_length(w.word) < 4 then ' ' || w.word || ' ' else ' ' || w.word end) > 0 as is_typed
    from (
      select x.only_related, row_number() over (order by x.only_related, x.at) as n,
        btrim(regexp_replace(public._gallery_fold_case(left(x.said, 40)), '[^[:alnum:]'']+', ' ', 'g')) as word
      from (
        select a.said, a.at, false as only_related
        from jsonb_array_elements_text(case when jsonb_typeof(filters->'words') = 'array' then filters->'words' else '[]'::jsonb end) with ordinality as a(said, at)
        where a.at <= 12
        union all
        select a.said, a.at, true
        from jsonb_array_elements_text(case when jsonb_typeof(filters->'related') = 'array' then filters->'related' else '[]'::jsonb end) with ordinality as a(said, at)
        where a.at <= 12
      ) x
      where coalesce(search_query, '') <> '' and x.said is not null
    ) w
    where w.n <= 12 and char_length(w.word) > 1
  ),
  filtered as (
    select r.*, found.typed_at, found.by_words, found.by_related, -- 269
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
    -- 269: what a row's texts are read as beside the words of the table: small plain letters, every sign a space; nothing where there are none
    cross join lateral (
      select
        case when has.any_more then ' ' || regexp_replace(public._gallery_fold_case(r.name), '[^[:alnum:]'']+', ' ', 'g') || ' ' end as name_read,
        case when has.any_more then ' ' || regexp_replace(public._gallery_fold_case(regexp_replace(coalesce(r.gallery_description, ''), '<[^>]*>', ' ', 'g')), '[^[:alnum:]'']+', ' ', 'g') || ' ' end as said_read,
        -- a size and a terrain count like a tag; a trade route stands among the tags alone
        case when has.any_more then ' ' || regexp_replace(public._gallery_fold_case(concat_ws(' | ', array_to_string(coalesce(r.gallery_tags, '{}'), ' | '), r.tier, r.terrain)), '[^[:alnum:]'']+', ' ', 'g') || ' ' end as tags_read
      from (select exists (select 1 from more) as any_more) has
      offset 0 -- read once a row, and not again for every word
    ) as reading
    -- 269: HOW THE ROW ANSWERS. The typed words, by 261's rule: 3 in the name, 2 in a tag, 1 in the description, 0 in none; then what the
    -- other words count for, a name or a tag twice a description, the first sent the most
    cross join lateral (
      select
        case
          when coalesce(search_query, '') = '' then 0
          when (r.name ilike looked.words or octet_length(r.name) > char_length(r.name) and public._gallery_fold_case(r.name) like looked.words) then 3
          when exists (
            select 1 from unnest(coalesce(r.gallery_tags, '{}')) tag
            where (tag ilike looked.words or octet_length(tag) > char_length(tag) and public._gallery_fold_case(tag) like looked.words)
          ) then 2
          when (coalesce(r.gallery_description, '') ilike looked.words or octet_length(coalesce(r.gallery_description, '')) > char_length(coalesce(r.gallery_description, '')) and public._gallery_fold_case(coalesce(r.gallery_description, '')) like looked.words) then 1
          else 0
        end as typed_at,
        case when told.enough then told.words else 0 end as by_words,
        -- one related word in a long text is a chance: a name or a tag must hold one and the description another, or the description three
        case when told.points >= 3 or told.words > 0 then told.related + case when told.enough then 0 else told.words end else 0 end as by_related
      from (
       select
        coalesce(sum((1 - (hit.n - 1) * 0.05) * hit.held) filter (where not hit.only_related), 0) as words,
        coalesce(sum((1 - (hit.n - 1) * 0.05) * hit.held) filter (where hit.only_related), 0) as related,
        coalesce(sum(hit.held) filter (where hit.only_related), 0) as points,
        -- one word of a longer question in a long text only belongs to it: a name or a tag must hold it, or the description a second
        count(*) filter (where hit.is_typed) < 2 or count(*) filter (where not hit.only_related and hit.held = 2) > 0
          or count(*) filter (where not hit.only_related and hit.held > 0) > 1 as enough
       from (
        select m.only_related, m.is_typed, m.n, case
          when strpos(reading.name_read, m.look) > 0 or strpos(reading.name_read, m.look_many) > 0
            or strpos(reading.tags_read, m.look) > 0 or strpos(reading.tags_read, m.look_many) > 0 then 2
          when not m.is_size and (strpos(reading.said_read, m.look) > 0 or strpos(reading.said_read, m.look_many) > 0) then 1
          else 0 end as held
        from more m
       ) hit
      ) told
    ) as found
    where (not exclude_curated or r.is_curated = false)
      and (coalesce(search_query, '') = '' or found.typed_at > 0 or found.by_words > 0 or found.by_related > 0) -- 269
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
  ranked as (
    -- 269: of the rows that are only related, the five that answer best, and those only beside three answers or fewer
    select *, row_number() over (partition by (typed_at = 0 and by_words = 0) order by by_related desc, relevance_score desc, published_at desc, id) as related_n,
      count(*) filter (where typed_at > 0 or by_words > 0) over () as answers
    from filtered
  ),
  counted as (
    select *, count(*) over () as total_count from ranked
    where coalesce(search_query, '') = '' or typed_at > 0 or by_words > 0 or (related_n <= 5 and answers <= 3)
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
    -- 269: what is only related stands after the rest in every order; under "relevant" the match decides before the votes
    (coalesce(search_query, '') <> '' and c.typed_at = 0 and c.by_words = 0),
    case when sort_key = 'relevant' then c.typed_at end desc nulls last,
    case when sort_key = 'relevant' then c.by_words + c.by_related * 0.5 end desc nulls last,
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

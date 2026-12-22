-- ────────────────────────────────────────────────────────────────────────────
-- 234_gallery_lists_read_a_tile.sql
--
-- THE GALLERY'S LISTS READ A SMALL TILE (the twenty-fifth chair's order of 2026-12-22). Joins after 233.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 233.
--
-- ── WHAT THIS DOES
--   Every public list of settlements reads one small stored value a row, and never the shared copy.
--     1. settlements.gallery_tile, jsonb: the Sharing fields a card shows (title, summary, description, picture, its text, tags), the
--        population and the nine labels. A row that is not listed in the Gallery, or has no shared copy, has none.
--     2. _gallery_served_record(settlements): the record get_gallery_dossier serves of a row (233), by the same steps.
--     3. _gallery_tile_of(settlements): the tile of a row: its Sharing fields from the shared copy, its population and labels from
--        the served record, each within the bounds of 232, a hidden power's name masked in a label as 217 masks it.
--     4. _gallery_tile_kept(), a trigger on settlements after the guard that takes the copy: the tile is written in the same write
--        as every change of the copy, of the hides or of the listing, and in no other. It runs as its owner. THE COST: about one
--        read of the settlement's page, once a press and once a hide, on a listed settlement; a save or a visit works out nothing.
--     5. _dossier_edits_guard(): 225's body; a client's write of the tile is refused as its write of the copy is.
--     6. _gallery_public_tile_rows(): 232's body, its fields read from the tile: list_gallery_dossiers, list_gallery_by_maker_name,
--        list_gallery_from_maker, list_gallery_more_by_creator, list_my_gallery_dossiers and the page's own label columns
--        (get_gallery_dossier) read it. Its grants as 232 leaves them.
--     7. get_gallery_summaries(text[]): 225's body, read from the tile. Its grants as 225 leaves them.
--     8. The settlements shared before this file take their tile once, with the table's triggers off, so no date of theirs moves.
--        THE COST: about one read of its page for each listed settlement, once.
--   A label is what the page serves: a name the share holds back is on no tile. The culture, the prosperity and the deity are the
--   served record's, as they stood at the last "Update shared page", as every other label is.
--
-- ── WHAT THIS DOES NOT DO
--   No row rule and no other column is touched; no signature, return shape or order key changes.
--
-- ── FOR A LATER FILE
--   A file that changes what the page serves (get_gallery_dossier or a step of it) changes _gallery_served_record with it and
--   writes the tiles again, as 8 does.
--
-- @rollback: restate _gallery_public_tile_rows from 232, get_gallery_summaries and _dossier_edits_guard from 225; drop trigger
--   trg_gallery_tile_kept on public.settlements; drop function public._gallery_tile_kept(), public._gallery_tile_of(public.settlements),
--   public._gallery_served_record(public.settlements); alter table public.settlements drop column gallery_tile. No other data moves.
-- ────────────────────────────────────────────────────────────────────────────

-- ── 1. the column ──────────────────────────────────────────────────────────────
alter table public.settlements add column if not exists gallery_tile jsonb;
comment on column public.settlements.gallery_tile is
  '234: the small tile the Gallery''s lists read, worked out from the shared copy and the hides by _gallery_tile_of; written by the server alone (_gallery_tile_kept).';

-- ── 2. the record the page serves: get_gallery_dossier's own steps (233), for one row ─────────────────────────
create or replace function public._gallery_served_record(s0 public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select fin.data
  from public._shared_row(s0) s
  cross join lateral (
    select case
      when s.gallery_share_narrated
        and s.ai_data is not null
        and jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object'
      -- 217 (12): a narrated copy taken before the hide is read with the stored town's hidden powers marked
      then case when s.gallery_share_dm then s.ai_data -> 'aiSettlement'
                else public._gallery_unseen_powers(s.ai_data -> 'aiSettlement', s.data) end
      else s.data
    end as j
    -- 217 (15): the share is not Reveal DM and an entry of the maker's carries a reveal
    , (s.gallery_share_dm is not true and jsonb_typeof(s.gallery_member_overrides) = 'object'
       and exists (select 1 from jsonb_each(s.gallery_member_overrides) as e(k, v)
                    where jsonb_typeof(e.v) = 'object' and e.v -> 'revealDm' is not null
                      and e.v -> 'revealDm' <> 'false'::jsonb)) as reveals
  ) base
  -- 217 (11): the served record and the served overrides, each read once (the record as 216 serves it)
  cross join lateral (
    select public._gallery_apply_member_overrides(
             case when s.gallery_share_dm then public._gallery_dm_full_json(base.j) else public._gallery_sanitize_public_json(base.j) end,
             -- 217 (15): a revealed person's source masked (not under Reveal DM, and only where an entry carries a reveal)
             case when base.reveals then public._gallery_dm_full_unseen(base.j) else public._gallery_dm_full_json(base.j) end,
             s.gallery_member_overrides, s.gallery_share_dm, s.gallery_importable, false
           ) as data,
           -- 217 (12): a share's frozen copy is read with the town's hidden powers marked (not under Reveal DM)
           case when base.reveals and jsonb_typeof(s.gallery_member_overrides #> '{$veil,snapshot}') = 'object'
                -- 217 (15): 204's public read of the frozen copy, its revealed person's source masked
                then (select jsonb_set(m.o, '{$veil,snapshot}', public._gallery_apply_member_overrides(
                               public._gallery_sanitize_public_json(m.o #> '{$veil,snapshot}'),
                               public._gallery_dm_full_unseen(m.o #> '{$veil,snapshot}'),
                               m.o, false, false, false))
                        from (select jsonb_set(s.gallery_member_overrides, '{$veil,snapshot}',
                                       public._gallery_unseen_powers(s.gallery_member_overrides #> '{$veil,snapshot}', base.j)) as o
                               offset 0) as m) -- a fence: the marked copy read once
                else public._gallery_public_member_overrides(
             case when s.gallery_share_dm is not true and jsonb_typeof(s.gallery_member_overrides #> '{$veil,snapshot}') = 'object'
                  then jsonb_set(s.gallery_member_overrides, '{$veil,snapshot}',
                         public._gallery_unseen_powers(s.gallery_member_overrides #> '{$veil,snapshot}', base.j))
                  else s.gallery_member_overrides end,
             s.gallery_share_dm) end as ov
    -- 217 (L, SERVER-VEIL 16): a fence, so the served record is computed once per read though two columns read it
    offset 0
  ) srv
  -- 217 (18; SERVER-VEIL 24, D2): the maker's hides at the addresses the page reads them by, read once
  cross join lateral (
    select public._gallery_veil_drawn(s.gallery_member_overrides, case when s.gallery_share_dm then null else base.j end,
             srv.data, srv.ov #> '{$veil,snapshot}') as o
    offset 0
  ) hides
  -- 217 (17; SERVER-VEIL 21, C17): a field the maker hid leaves the served record and a share's frozen copy, on every card
  -- kind, as the page withholds it
  cross join lateral (
    -- 225: what the copy's hides or the hides as they stand now hide is not sent (protective changes act at once)
    -- 225 (S2 (b)): a secret served by its own eye while the switch says Yes
    select public._shared_veil_now(public._secrets_by_eye(public._gallery_veil_fields(srv.data, base.j, hides.o, false), base.j, s, false), base.j,
             case when s.gallery_share_dm then null else base.j end, s) as data,
           case when jsonb_typeof(srv.ov #> '{$veil,snapshot}') = 'object'
                -- a frozen copy is read by its own keys, never by a list's position
                then jsonb_set(srv.ov, '{$veil,snapshot}', public._shared_veil_frozen(
                       public._gallery_veil_fields(srv.ov #> '{$veil,snapshot}', null, hides.o, true),
                       case when s.gallery_share_dm then null else base.j end, srv.data, s)) -- 225: the copy's own hides once more
                else srv.ov end as ov
    offset 0
  ) fin;
$$;
revoke all on function public._gallery_served_record(public.settlements) from public, anon, authenticated;

-- ── 3. the tile of a row ───────────────────────────────────────────────────────
create or replace function public._gallery_tile_of(s public.settlements)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  copy jsonb := s.shared_copy;
  served jsonb;
begin
  if copy is null then
    return null;
  end if;
  begin
    served := public._gallery_served_record(s);
  exception when others then
    served := null; -- a record the page cannot serve gives no label; the write that asked stands
  end;
  return (
    select jsonb_strip_nulls(jsonb_build_object(
      'title', left(nullif(btrim(copy ->> 'gallery_title'), ''), 480),
      'summary', copy ->> 'gallery_summary',
      'description', case when char_length(copy ->> 'gallery_description') <= 100000 then copy ->> 'gallery_description' end,
      'image_url', case when char_length(copy ->> 'gallery_image_url') <= 1000 then copy ->> 'gallery_image_url' end,
      'image_alt', left(copy ->> 'gallery_image_alt', 500),
      'tags', case when jsonb_typeof(copy -> 'gallery_tags') = 'array'
                   then coalesce((select jsonb_agg(left(u.tag, 64) order by u.n)
                                    from jsonb_array_elements_text(copy -> 'gallery_tags') with ordinality as u(tag, n) where u.n <= 20), '[]'::jsonb) end,
      'population', case when (r.j ->> 'population') ~ '^[0-9]{1,9}$' then (r.j ->> 'population')::integer end,
      'terrain', case when cardinality(hn.names) = 0 then lab.terrain else public._gallery_mask_text(lab.terrain, hn.names) end,
      'government_type', case when cardinality(hn.names) = 0 then lab.government_type else public._gallery_mask_text(lab.government_type, hn.names) end,
      'magic_level', case when cardinality(hn.names) = 0 then lab.magic_level else public._gallery_mask_text(lab.magic_level, hn.names) end,
      'stability', case when cardinality(hn.names) = 0 then lab.stability else public._gallery_mask_text(lab.stability, hn.names) end,
      'primary_resource', case when cardinality(hn.names) = 0 then lab.primary_resource else public._gallery_mask_text(lab.primary_resource, hn.names) end,
      'threat_level', case when cardinality(hn.names) = 0 then lab.threat_level else public._gallery_mask_text(lab.threat_level, hn.names) end,
      'culture', case when cardinality(hn.names) = 0 then lab.culture else public._gallery_mask_text(lab.culture, hn.names) end,
      'prosperity', case when cardinality(hn.names) = 0 then lab.prosperity else public._gallery_mask_text(lab.prosperity, hn.names) end,
      'primary_deity', case when cardinality(hn.names) = 0 then lab.primary_deity else public._gallery_mask_text(lab.primary_deity, hn.names) end))
    from (select served as j offset 0) as r
    -- the labels, cut from the served record as 147 cuts them
    cross join lateral (
      select
        coalesce(
          nullif(r.j #>> '{config,terrainType}', ''),
          nullif(r.j #>> '{config,terrainOverride}', ''),
          nullif(r.j #>> '{geography,terrain}', ''),
          nullif(r.j->>'terrain', '')
        ) as terrain,
        coalesce(
          nullif(r.j #>> '{powerStructure,government}', ''),
          nullif(r.j #>> '{powerStructure,governingName}', ''),
          nullif(r.j #>> '{powerStructure,governmentType}', ''),
          nullif(r.j #>> '{government,type}', ''),
          nullif(r.j->>'governmentType', '')
        ) as government_type,
        coalesce(
          nullif(r.j #>> '{config,magicLevel}', ''),
          nullif(r.j->>'magicLevel', '')
        ) as magic_level,
        coalesce(
          nullif(r.j #>> '{powerStructure,stability}', ''),
          nullif(r.j #>> '{viability,stability}', ''),
          nullif(r.j #>> '{systemState,stability}', ''),
          nullif(r.j->>'stability', '')
        ) as stability,
        coalesce(
          nullif(r.j #>> '{config,nearbyResources,0}', ''),
          nullif(r.j #>> '{nearbyResources,0}', '')
        ) as primary_resource,
        coalesce(
          nullif(r.j #>> '{threatProfile,level}', ''),
          nullif(r.j #>> '{defense,threatLevel}', ''),
          nullif(r.j->>'threatLevel', '')
        ) as threat_level,
        nullif(r.j #>> '{config,culture}', '') as culture,
        nullif(r.j #>> '{economicState,prosperity}', '') as prosperity,
        nullif(r.j #>> '{config,primaryDeitySnapshot,name}', '') as primary_deity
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
    -- 217: a hidden power's name is masked in a label. Under Hide all secrets the served record is masked already; at No it holds
    -- the maker's own words, and the names are read from the copy's record
    cross join lateral (
      select case when copy -> 'gallery_share_dm' = 'true'::jsonb and (copy #> '{data,powerStructure,factions}') @> '[{"hidden": true}]'::jsonb
                  then (select coalesce(array_agg(x.nm), '{}'::text[]) from unnest(public._gallery_hidden_power_names(copy -> 'data')) as x(nm)
                         where char_length(x.nm) <= 200)
                  else '{}'::text[] end as names
      offset 0
    ) as hn);
end;
$$;
revoke all on function public._gallery_tile_of(public.settlements) from public, anon, authenticated;

-- ── 4. the tile written with what it is made from; named to run after trg_dossier_edits_guard, which takes the copy ──
create or replace function public._gallery_tile_kept()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.shared_copy is null or new.is_public is not true then
    new.gallery_tile := null; -- no list shows it
  elsif tg_op = 'INSERT' or new.gallery_tile is null or new.shared_at is distinct from old.shared_at
     or new.gallery_member_overrides is distinct from old.gallery_member_overrides -- a hide acts at once on the served record
     or new.shared_copy is distinct from old.shared_copy then
    new.gallery_tile := public._gallery_tile_of(new);
  end if;
  return new;
end;
$$;
revoke all on function public._gallery_tile_kept() from public, anon, authenticated;

drop trigger if exists trg_gallery_tile_kept on public.settlements;
create trigger trg_gallery_tile_kept
  before insert or update on public.settlements
  for each row execute function public._gallery_tile_kept();

-- ── 5. no client writes it: 225's guard, its first refusal widened ─────────────
create or replace function public._dossier_edits_guard()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if current_user in ('anon', 'authenticated')
     and (tg_op = 'INSERT' and (new.shared_copy is not null or new.shared_at is not null or new.gallery_tile is not null) -- 234: the tile too
          or tg_op = 'UPDATE' and (new.shared_copy is distinct from old.shared_copy or new.shared_at is distinct from old.shared_at
                                   or new.gallery_tile is distinct from old.gallery_tile)) then
    -- (EDIT MODE 14, THE CENSUS) the words of 212's refusal too: these columns are written by the server alone
    raise exception 'The shared copy is written by Update shared page alone (settlements.shared_copy and shared_at are written by the server alone)'
      using errcode = '42501';
  end if;
  -- (the chair's ruling S4 of 19:47 UTC) the edits are written by save_dossier_part alone
  if current_user in ('anon', 'authenticated')
     and (tg_op = 'INSERT' and coalesce(new.dossier_edits, '[]'::jsonb) <> '[]'::jsonb
          or tg_op = 'UPDATE' and new.dossier_edits is distinct from old.dossier_edits) then
    raise exception 'The edits are written by the save of a part alone (settlements.dossier_edits is written by the server alone)' using errcode = '42501';
  end if;
  -- a share that begins is a press: a row that comes to be shared (with no copy, or not shared before this write) takes a
  -- fresh copy in the same write, on every path
  if (new.is_public or new.unlisted_slug is not null)
     and (new.shared_copy is null
          or tg_op = 'UPDATE' and not coalesce(old.is_public, false) and old.unlisted_slug is null) then
    new.shared_copy := jsonb_build_object(
      'data', new.data,
      'ai_data', new.ai_data,
      'gallery_share_narrated', coalesce(new.gallery_share_narrated, false),
      'gallery_share_dm', coalesce(new.gallery_share_dm, false),
      'gallery_member_overrides', coalesce(new.gallery_member_overrides, '{}'::jsonb),
      'campaign_state', case when new.campaign_state ? 'eventLog'
                             then jsonb_build_object('eventLog', new.campaign_state -> 'eventLog') end,
      'dossier_edits', coalesce(new.dossier_edits, '[]'::jsonb),
      -- the Sharing fields (Y-7 point 6): readers see them as they stood at the press
      'gallery_title', new.gallery_title,
      'gallery_summary', new.gallery_summary,
      'gallery_description', new.gallery_description,
      'gallery_image_url', new.gallery_image_url,
      'gallery_image_alt', new.gallery_image_alt,
      'gallery_tags', to_jsonb(new.gallery_tags),
      -- (B1, EDIT MODE 10) the positive mark of a copy taken under the new rules: only a press or a share that begins writes it
      'pressed', true);
    new.shared_at := now();
  end if;
  return new;
end;
$$;
revoke all on function public._dossier_edits_guard() from public, anon, authenticated;

-- ── 6. the rows the lists read: 232's body, its fields from the tile ───────────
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
-- reader's own query: a reader that reads one row (the dossier) reads that row alone, and a reader that keeps a
-- page reads the rows its own plan keeps. Every name it reads is schema-qualified or built in; no client role executes it
-- (the revoke below): it runs only inside the gallery's readers that run with their owner's rights, as their owner, as before.
language sql
stable
as $$
  select
    s.id as id,
    s.public_slug,
    -- 148: the sharer's display title (147), falling back to the settlement
    -- name: the ONE fallback chokepoint for every gallery surface.
    left(coalesce(t.title, s.name), 480) as name,
    left(s.tier, 64) as tier,
    s.published_at,
    coalesce(s.gallery_updated_at, s.updated_at, s.published_at) as updated_at,
    s.view_count,
    s.is_curated,
    t.description as gallery_description,
    t.image_url as gallery_image_url,
    t.image_alt as gallery_image_alt,
    t.tags as gallery_tags,
    t.population,
    t.terrain,
    t.government_type,
    t.magic_level,
    t.stability,
    t.primary_resource,
    t.threat_level,
    t.culture,
    t.prosperity,
    t.primary_deity,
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
  from public.settlements s
  -- 234: the Sharing fields, the population and the labels, worked out when the tile was written (_gallery_tile_of)
  cross join lateral pg_catalog.jsonb_to_record(s.gallery_tile) as t(
    title text, description text, image_url text, image_alt text, tags text[], population integer, terrain text, government_type text,
    magic_level text, stability text, primary_resource text, threat_level text, culture text, prosperity text, primary_deity text)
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
    and s.gallery_tile is not null; -- 225: nothing is listed before the first press
$$;
revoke execute on function public._gallery_public_tile_rows() from public, anon, authenticated;

-- ── 7. the summaries: 225's body, from the tile ────────────────────────────────
create or replace function public.get_gallery_summaries(p_slugs text[])
returns table (public_slug text, gallery_summary text)
language sql stable security definer set search_path = public, pg_temp
as $$
  select s.public_slug, s.gallery_tile ->> 'summary' -- 234: read from the tile
    from public.settlements s
   where s.public_slug = any (p_slugs[1:200])
     and s.is_public = true
     and s.gallery_tile is not null; -- 225: the summary as it stood at the press
$$;

-- ── 8. the settlements shared before this file: their tile, once; no trigger runs and no other column moves ──
alter table public.settlements disable trigger user;
update public.settlements s set gallery_tile = public._gallery_tile_of(s) where s.is_public and s.shared_copy is not null;
alter table public.settlements enable trigger user;

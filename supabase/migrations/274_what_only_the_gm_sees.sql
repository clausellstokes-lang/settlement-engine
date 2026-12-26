-- -----------------------------------------------------------------------------
-- 274_what_only_the_gm_sees.sql
--
-- WHAT ONLY THE GM SEES (the owner's order of 2026-12-26). A reader learns what a stranger could see, or be told by anybody in the street; what
-- weighs, rates, ties and foretells is the GM's alone. Joins after 273.
--
-- WRITTEN 2026-12-26, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   The twin of src/domain/display/gmOnly.js. A shared copy is BUILT for its reader from one table (_gm_only_kept, letter for letter the module's
--   KEPT): a key the table does not name is not sent. The words a page chose by a value it is no longer sent were drawn at the save
--   (publicProse.reader); they take the place of the maker's desks before any other rule (_gm_only_worded) and are laid where a page reads them after
--   every other rule (_gm_only_cut), before the maker's own words are placed. A power whose text the maker rewrote keeps the text theirs replaces.
--   WHO: the private link and a shared map's settlement always; the Gallery, its import and its tile while the maker keeps the secrets hidden.
--   THE STAMP: a copy that was not pressed under the new rules (225, 'pressed') is served as it was, until its maker updates it.
--
--   Two functions stand under a second name, and what is new is laid round each, whichever file wrote the body last (as 254, 259 and 271 do):
--   public._reader_faced_row(settlements, boolean) and public._own_words_placed(jsonb, settlements, text[], text). Every road runs both.
--
-- -- WHAT THIS DOES NOT DO
--   No table, column or grant moves, and no stored settlement. The tiles alone are written again, as 234 asks of a file that changes what a page serves.
--
-- -- THE BLIND ORDER: before or after the page. The page cuts a record itself, by the same table, and takes one that is cut already as it comes.
--
-- @rollback: drop function public._own_words_placed(jsonb, public.settlements, text[], text), public._reader_faced_row(public.settlements, boolean);
--   alter function public._own_words_placed_uncut(jsonb, public.settlements, text[], text) rename to _own_words_placed;
--   alter function public._reader_faced_row_uncut(public.settlements, boolean) rename to _reader_faced_row;
--   drop function public._gm_only_road(public.settlements, text), public._gm_only_cut(jsonb, jsonb), public._gm_only_worded(jsonb), public._gm_only_shape(jsonb, jsonb),
--   public._gm_only_line(text), public._gm_only_kept(); alter table public.settlements disable trigger user;
--   update public.settlements s set gallery_tile = public._gallery_tile_of(s) where s.is_public and s.shared_copy is not null;
--   alter table public.settlements enable trigger user.
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. the table: `true` keeps what stands there whole; an object keeps the keys it names, of a list each entry by itself; '*' is every key -----------
create or replace function public._gm_only_kept()
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select '{"id":true,"name":true,"tier":true,"population":true,"generatorVersion":true,"schemaVersion":true,"simulationVersion":true,"arrivalScene":true,
"settlementReason":true,"thesis":true,"dailyLife":true,"stress":{"type":true,"label":true,"colour":true,"summary":true},"config":{"tier":true,
"settType":true,"tradeRouteAccess":true,"culture":true,"cultureProfileKey":true,"magicLevel":true,"nearbyResources":true,"_densityLawVersion":true,
"_livingContentLawVersion":true,"_seatLawVersion":true,"_fortuneLawVersion":true,"_troubleLawVersion":true,"terrainType":true,"terrainOverride":true,
"customName":true,"primaryDeitySnapshot":true,"cultDeitySnapshots":true,"primaryDeityRef":true,"faithProfile":true},
"availableServices":{"*":{"name":true,"storedName":true,"desc":true,"institution":true,"derived":true,"custom":true,"source":true,"isCustom":true,
"_userEdits":true}},"institutions":{"id":true,"name":true,"category":true,"desc":true,"source":true,"isCustom":true,"custom":true,
"customDefinitionId":true,"customDefinitionCategory":true,"catalogId":true,"status":true,"tags":true,"tier":true,"title":true,"magicLicense":true,
"exclusiveGroup":true,"_worldPulseInactive":true,"_userEdits":true,"_authored":true},"npcs":{"id":true,"name":true,"role":true,"title":true,
"category":true,"secret":true,"whereabouts":true,"replacedNpc":true,"ousted":true,"_userEdits":true,"_authored":true,"personality":{"dominant":true,
"ideal":true,"ideals":true},"presentation":{"disposition":true,"behaviour":true},"institution":{"kind":true,"key":true,"name":true,"family":true,
"title":true,"veiled":true},"memberships":{"power":true,"rank":true,"title":true,"veiled":true}},"economicState":{"prosperity":true,
"economicComplexity":true,"tradeAccess":true,"safetyProfile":{"safetyLabel":true}},"defenseProfile":{"institutions":{"walls":{"id":true,"name":true,
"category":true,"desc":true,"source":true,"isCustom":true,"custom":true,"customDefinitionId":true,"customDefinitionCategory":true,"catalogId":true,
"status":true,"tags":true,"tier":true,"title":true,"magicLicense":true,"exclusiveGroup":true,"_worldPulseInactive":true,"_userEdits":true,
"_authored":true},"garrison":{"id":true,"name":true,"category":true,"desc":true,"source":true,"isCustom":true,"custom":true,"customDefinitionId":true,
"customDefinitionCategory":true,"catalogId":true,"status":true,"tags":true,"tier":true,"title":true,"magicLicense":true,"exclusiveGroup":true,
"_worldPulseInactive":true,"_userEdits":true,"_authored":true},"militia":{"id":true,"name":true,"category":true,"desc":true,"source":true,
"isCustom":true,"custom":true,"customDefinitionId":true,"customDefinitionCategory":true,"catalogId":true,"status":true,"tags":true,"tier":true,
"title":true,"magicLicense":true,"exclusiveGroup":true,"_worldPulseInactive":true,"_userEdits":true,"_authored":true},"watch":{"id":true,"name":true,
"category":true,"desc":true,"source":true,"isCustom":true,"custom":true,"customDefinitionId":true,"customDefinitionCategory":true,"catalogId":true,
"status":true,"tags":true,"tier":true,"title":true,"magicLicense":true,"exclusiveGroup":true,"_worldPulseInactive":true,"_userEdits":true,
"_authored":true}}},"resourceAnalysis":{"terrain":true,"economicStrengths":true},"powerStructure":{"governingName":true,"government":true,
"factions":{"id":true,"faction":true,"name":true,"category":true,"kind":true,"desc":true,"isGoverning":true,"hidden":true,"own":true,
"_userEdits":true,"_authored":true},"seat":{"v":true,"from":true,"kind":true,"sex":true,"way":true,"box":true,"name":true,"title":true,"desc":true,
"first":true,"vacant":true,"verdicts":true,"crisis":{"government":{"name":true,"title":true,"desc":true}}}},"history":{"age":true,"founding":true,
"historicalCharacter":true,"historicalEvents":{"id":true,"name":true,"type":true,"templateType":true,"yearsAgo":true,"description":true,
"_userEdits":true,"_authored":true},"eventsTimeline":{"year":true,"yearsAgo":true,"name":true,"type":true},"currentTensions":{"id":true,"name":true,
"type":true,"description":true,"factions":true,"_userEdits":true,"_authored":true}},"neighbourNetwork":{"id":true,"neighbourId":true,"name":true,
"neighbourName":true,"neighbourTier":true,"tier":true,"relationshipType":true,"type":true,"sharedHistory":true,"cause":true,"diplomaticStatus":true,
"tensions":true,"opportunities":true,"tradeGoods":true,"description":true,"summary":true},"neighborRelationship":{"id":true,"neighbourId":true,
"name":true,"neighbourName":true,"neighbourTier":true,"tier":true,"relationshipType":true,"type":true,"sharedHistory":true,"cause":true,
"diplomaticStatus":true,"tensions":true,"opportunities":true,"tradeGoods":true,"description":true,"summary":true},"publicProse":{"v":true,"law":true,
"for":true,"cut":true,"blocks":true,"ownWords":true},"goneInstitutions":true}'::jsonb;
$$;
revoke all on function public._gm_only_kept() from public, anon, authenticated;

create or replace function public._gm_only_shape(j jsonb, kept jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  if kept = 'true'::jsonb then return j; end if;
  if jsonb_typeof(j) = 'array' then
    return (select coalesce(jsonb_agg(public._gm_only_shape(x.v, kept) order by x.n), '[]'::jsonb) from jsonb_array_elements(j) with ordinality as x(v, n));
  elsif jsonb_typeof(j) = 'object' then
    return (select coalesce(jsonb_object_agg(e.key, public._gm_only_shape(e.value, coalesce(kept -> e.key, kept -> '*'))), '{}'::jsonb)
              from jsonb_each(j) as e where coalesce(kept -> e.key, kept -> '*') is not null);
  end if;
  return j;
end;
$$;
revoke all on function public._gm_only_shape(jsonb, jsonb) from public, anon, authenticated;

-- how a government decides, without what a crisis adds to it and without whose voice weighs most (governmentLineForReader)
create or replace function public._gm_only_line(line text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select regexp_replace(regexp_replace(line, '\s*(?:Both sides of the faith are pressing the government[^.]*\. It has not done so yet\.|The government says it has the revolt under control[^.]*\.)|(?:, and|;) the richest? guilds? (?:have|has) the most say(?=\.)|; the richer the guild, the more say it has(?=\.)', '', 'g'), '^\s+|\s+$', '', 'g');
$$;
revoke all on function public._gm_only_line(text) from public, anon, authenticated;

-- -- 2. the words drawn for a reader at the save, in the place of the maker's desks (withReadersWords); a record that wears them already is as it is
create or replace function public._gm_only_worded(rec jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(rec) is distinct from 'object' or (rec #> '{publicProse,for}') = '"reader"'::jsonb then rec
              else rec || jsonb_build_object('publicProse', (case when jsonb_typeof(rec -> 'publicProse') = 'object' then (rec -> 'publicProse') - 'blocks' - 'reader' else '{}'::jsonb end)
                     || jsonb_build_object('for', 'reader', 'blocks', case when jsonb_typeof(rec #> '{publicProse,reader}') = 'object' then rec #> '{publicProse,reader}' else '{}'::jsonb end)) end;
$$;
revoke all on function public._gm_only_worded(jsonb) from public, anon, authenticated;

-- -- 3. the record a reader is sent (readersCopy). `edits`: the maker's own words, laid after this; a power they rewrote keeps the text theirs stands for
create or replace function public._gm_only_cut(rec jsonb, edits jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out jsonb;
  blocks jsonb;
  told jsonb;
  now_said jsonb;
  p text[];
begin
  if jsonb_typeof(rec) is distinct from 'object' then return rec; end if;
  out := public._gallery_bare_user_edits(public._gm_only_shape(rec, public._gm_only_kept()), true); -- a field that went takes its entry in the ledger of edits with it
  if (rec #> '{publicProse,cut}') = 'true'::jsonb then return out; end if; -- laid already
  blocks := case when jsonb_typeof(out #> '{publicProse,blocks}') = 'object' then out #> '{publicProse,blocks}' else '{}'::jsonb end;
  -- the stored lines a page prints otherwise because of what a reader is not sent
  now_said := (select coalesce(jsonb_object_agg(l.v ->> 'was', l.v -> 'now' order by l.n), '{}'::jsonb)
                 from jsonb_array_elements(case when jsonb_typeof(blocks -> 'reader:lines') = 'array' then blocks -> 'reader:lines' else '[]'::jsonb end) with ordinality as l(v, n)
                where jsonb_typeof(l.v -> 'was') = 'string' and jsonb_typeof(l.v -> 'now') = 'string');
  if now_said <> '{}'::jsonb and jsonb_typeof(out -> 'availableServices') = 'object' then
    out := jsonb_set(out, '{availableServices}', (select coalesce(jsonb_object_agg(k.key, case when jsonb_typeof(k.value) = 'array' then (
        select coalesce(jsonb_agg(case when jsonb_typeof(r.v) = 'object' and jsonb_typeof(r.v -> 'desc') = 'string' and now_said ? (r.v ->> 'desc') then r.v || jsonb_build_object('desc', now_said -> (r.v ->> 'desc')) else r.v end order by r.n), '[]'::jsonb)
          from jsonb_array_elements(k.value) with ordinality as r(v, n)) else k.value end), '{}'::jsonb) from jsonb_each(out -> 'availableServices') as k));
  end if;
  if now_said <> '{}'::jsonb and jsonb_typeof(out #> '{history,currentTensions}') = 'array' then
    out := jsonb_set(out, '{history,currentTensions}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(r.v) = 'object' and jsonb_typeof(r.v -> 'description') = 'string' and now_said ? (r.v ->> 'description') then r.v || jsonb_build_object('description', now_said -> (r.v ->> 'description')) else r.v end order by r.n), '[]'::jsonb)
        from jsonb_array_elements(out #> '{history,currentTensions}') with ordinality as r(v, n)));
  end if;
  -- what lies around, without what is worked out
  out := out #- '{config,nearbyResources}';
  if jsonb_typeof(out -> 'config') = 'object' and jsonb_typeof(blocks #> '{reader:grounds,around}') = 'array' then
    out := jsonb_set(out, '{config,nearbyResources}', (select coalesce(jsonb_agg(x.v order by x.n), '[]'::jsonb) from jsonb_array_elements(blocks #> '{reader:grounds,around}') with ordinality as x(v, n) where jsonb_typeof(x.v) = 'string'));
  end if;
  foreach p slice 1 in array array[array['powerStructure', 'seat', 'desc', ''], array['powerStructure', 'seat', 'crisis', 'government']] loop
    p := case when p[4] = '' then p[1:3] else p || 'desc'::text end;
    if jsonb_typeof(out #> p) = 'string' then out := jsonb_set(out, p, to_jsonb(public._gm_only_line(out #>> p))); end if;
  end loop;
  -- the arrival scene as a page prints it
  if jsonb_typeof(out -> 'arrivalScene') = 'string' and jsonb_typeof(blocks -> 'reader:scene') = 'string' then
    out := jsonb_set(out, '{arrivalScene}', blocks -> 'reader:scene');
  end if;
  -- each power's text as it was drawn for a reader; none drawn, none sent
  if jsonb_typeof(out #> '{powerStructure,factions}') = 'array' then
    told := (select coalesce(jsonb_object_agg(l.v ->> 'faction', l.v -> 'desc' order by l.n), '{}'::jsonb)
               from jsonb_array_elements(case when jsonb_typeof(blocks -> 'reader:powers') = 'array' then blocks -> 'reader:powers' else '[]'::jsonb end) with ordinality as l(v, n)
              where jsonb_typeof(l.v) = 'object' and jsonb_typeof(l.v -> 'faction') = 'string');
    out := jsonb_set(out, '{powerStructure,factions}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(r.v) = 'object' and r.v ? 'desc'
                                      and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(edits) = 'array' then edits else '[]'::jsonb end) as e(v)
                                                       where (e.v ->> 'part') = 'card:faction:' || public._gallery_veil_card_id('faction', r.v) and (e.v #>> '{field,0}') = 'desc')
                                     then r.v || jsonb_build_object('desc', case when jsonb_typeof(told -> (r.v ->> 'faction')) = 'string' then told -> (r.v ->> 'faction') else '""'::jsonb end)
                                     else r.v end order by r.n), '[]'::jsonb)
        from jsonb_array_elements(out #> '{powerStructure,factions}') with ordinality as r(v, n)));
  end if;
  return out || jsonb_build_object('publicProse', case when jsonb_typeof(out -> 'publicProse') = 'object' then out -> 'publicProse' else '{}'::jsonb end
           || jsonb_build_object('for', 'reader', 'cut', true, 'blocks', blocks - 'reader:lines' - 'reader:scene' - 'reader:powers'));
end;
$$;
revoke all on function public._gm_only_cut(jsonb, jsonb) from public, anon, authenticated;

-- -- 4. whom a road serves. `road`: 'page', 'import', 'link' or 'map', as _own_words_placed is told it -------------------------------------------
create or replace function public._gm_only_road(s public.settlements, road text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select road = 'map' or coalesce((s.shared_copy -> 'pressed') = 'true'::jsonb, false) and (road = 'link' or s.gallery_share_dm is not true);
$$;
revoke all on function public._gm_only_road(public.settlements, text) from public, anon, authenticated;

do $do$
begin
  if to_regprocedure('public._reader_faced_row_uncut(public.settlements, boolean)') is null then
    alter function public._reader_faced_row(public.settlements, boolean) rename to _reader_faced_row_uncut;
  end if;
  if to_regprocedure('public._own_words_placed_uncut(jsonb, public.settlements, text[], text)') is null then
    alter function public._own_words_placed(jsonb, public.settlements, text[], text) rename to _own_words_placed_uncut;
  end if;
end;
$do$;

-- the row on the reader's face, its words the reader's; `always`: the private link or a shared map. A row with no copy laid over it is a shared map's
-- (a tile's row is laid with its copy after this, and comes here again)
create or replace function public._reader_faced_row(s public.settlements, always boolean)
returns public.settlements
language plpgsql
stable
set search_path = public, pg_temp
as $$
begin
  s := public._reader_faced_row_uncut(s, always);
  if public._gm_only_road(s, case when not always then 'page' when (s.shared_copy -> '$laid') = 'true'::jsonb then 'link' else 'map' end) then
    s.data := public._gm_only_worded(s.data);
    if jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object' then
      s.ai_data := jsonb_set(s.ai_data, '{aiSettlement}', public._gm_only_worded(s.ai_data -> 'aiSettlement'));
    end if;
  end if;
  return s;
end;
$$;
revoke all on function public._reader_faced_row(public.settlements, boolean) from public, anon, authenticated;

-- the last step of every road: the copy is built for its reader, and the maker's own words are laid over what is left
create or replace function public._own_words_placed(served jsonb, s public.settlements, closed text[], road text)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select public._own_words_placed_uncut(case when public._gm_only_road(s, road) then public._gm_only_cut(served, s.dossier_edits) else served end, s, closed, road);
$$;
revoke all on function public._own_words_placed(jsonb, public.settlements, text[], text) from public, anon, authenticated;

-- -- 5. the tiles, written again from what the page serves now; no trigger runs and no other column moves -----------------------------------------
alter table public.settlements disable trigger user;
update public.settlements s set gallery_tile = public._gallery_tile_of(s) where s.is_public and s.shared_copy is not null;
alter table public.settlements enable trigger user;

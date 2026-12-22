-- -----------------------------------------------------------------------------
-- 259_new_words_and_single_eyes.sql
--
-- THE SERVER'S HALF OF THE QUILLS: the maker's words for every text of the one table, and the eye of a single text. Joins after 258.
--
-- WRITTEN 2026-12-22, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   1. ONE TABLE (public._edit_parts) names every text a maker may write anew: its address, its homes in the record, its fields, the mark
--      an item with no id is known by, and its eye. The write, the reads, the eye's door and the cut all read it: the next text is one row.
--      It is the page's own table (src/domain/editKit/partFields.js and its kinds/), row for row.
--   2. New beside 225's seven: the line at the head, the pressure line, the recent conflict, the guard and the public order; a power's
--      description; a quarrel, whose words stand in both of its homes; the hooks of an event, a tension and a quarrel; a tie between two
--      powers, a crime pattern, an income source and a hook, each an item of a list found by its mark, where exactly one answers.
--   3. AN ADDRESS OUTSIDE THE TABLE IS REFUSED at the write. A part of the table whose thing has left the record is kept, as before.
--   4. THE MAKER'S WORDS ARE LAID as 248 lays them, on every road, a shared map's settlements among them. Where they cannot be laid, the
--      forged words they stand for are not sent either; and a line that repeats a text the maker wrote anew or took out goes with it.
--   5. THE EYE OF A SINGLE TEXT: the door takes the table's own eyes, exactly those. A closed one leaves the text, and every line that
--      repeats it, out of every road at once, the prose stamped at an older save included; it opens with "Update shared page". None starts closed.
--   6. WHERE A WRITE RENAMES A POWER, the maker's words under its old address, and under the address of a quarrel, a tie or an item that
--      bears its name, move with it in the same write, where exactly one answers; else they stay, and are laid nowhere.
--
-- -- WHAT THIS DOES NOT DO
--   No table, column or stored row is touched, and no reader's grant. An entry a row already holds is not judged again (242). No text here
--   is held back to start with. A copy with no mark of 248 is served as it was.
--
-- @rollback: drop trigger trg_dossier_edits_moved on public.settlements; drop function public._dossier_edits_moved(),
--   public._own_words_moved(jsonb, jsonb, jsonb), public._own_words_renamed(jsonb, jsonb), public._closed_cards_cut(jsonb, text[], boolean),
--   public._closed_addresses_cut(jsonb, text[], jsonb), public._reader_faced_row(public.settlements, boolean); alter function
--   public._closed_addresses_cut_as_laid(jsonb, text[], jsonb) rename to _closed_addresses_cut; alter function public._closed_cards_cut_as_laid(jsonb, text[], boolean) rename to
--   _closed_cards_cut; alter function public._reader_faced_row_as_laid(public.settlements, boolean) rename to _reader_faced_row; re-run 225's
--   _edit_part_at, _edit_part_fields and _edit_field_path, 248's _own_words_cards, _own_words_placed and _dossier_edits_check, and 254's
--   _eye_press and get_gallery_map; then drop function public._closed_texts_cut(jsonb, jsonb, text[]), public._edit_marks(jsonb, text[], boolean),
--   public._edit_marks_moved(jsonb, jsonb),
--   public._text_repeats_cut(jsonb, text[], jsonb, jsonb, jsonb), public._text_repeats(jsonb, text[], text[]),
--   public._stamped_texts_cut(jsonb, jsonb, boolean), public._edit_part_places(jsonb, text[]), public._edit_item_words(jsonb, text), public._edit_part_key(text), public._edit_parts().
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. THE ONE TABLE. A key is a single part's whole address, a card's kind or an item's list. `homes`: where it stands in the record.
-- `fields`: its texts, a list's by the line. `mark`: the key whose words mark an item ('' where the item is a string, its one field `line`).
-- `eye`: the eye of a single text; `whole`: that eye takes the whole list. `alone`: fields whose same words elsewhere are another's own.
-- `twins`: a field's other keys in the same card, which take its words where they hold any. In the prose stamped at a save: `copies`, the places that
-- hold the text again; `drawn`, a line drawn because the text stands; `account`, the paragraph that told it, before its stamp said so (`conflict`).
create or replace function public._edit_parts()
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select '{
    "part:history.founding":   {"homes": [["history", "founding"]], "fields": ["reason", "foundedBy", "initialChallenge", "overcoming", "stressNote"], "eye": "block:history.founding"},
    "part:history.character":  {"homes": [["history"]], "fields": ["historicalCharacter"], "eye": "block:history.character"},
    "part:overview.arrival":   {"homes": [[]], "fields": ["arrivalScene"], "eye": "block:overview.arrival"},
    "part:overview.origin":    {"homes": [[]], "fields": ["settlementReason"], "eye": "block:overview.origin"},
    "part:overview.pressure":  {"homes": [[]], "fields": ["pressureSentence"], "eye": "block:overview.pressure"},
    "part:power.conflict":     {"homes": [["powerStructure"]], "fields": ["recentConflict"], "eye": "block:power.conflict", "account": "power:governance", "drawn": [["power:desk", "stabilityLens"]]},
    "part:defense.guard":      {"homes": [["economicState", "safetyProfile"]], "fields": ["guardEffectivenessDesc"], "eye": "block:defense.guard", "copies": [["defense:posture", "posture", "field"], ["defense:posture", "terrain", "field"], ["defense:posture", "prize", "field"]]},
    "part:defense.order":      {"homes": [["economicState", "safetyProfile"]], "fields": ["safetyDesc"], "eye": "block:defense.order", "copies": [["defense:state", "publicOrder", "field"], ["defense:state", "firstSurvey", "field"]]},
    "card:event":              {"homes": [["history", "historicalEvents"]], "fields": ["name", "description", "lastingEffects", "plotHooks"], "alone": ["name"]},
    "card:tension":            {"homes": [["history", "currentTensions"]], "fields": ["description", "plotHooks"]},
    "card:npc":                {"homes": [["npcs"]], "fields": ["activeConstraint"], "alone": ["activeConstraint"]},
    "card:relationship":       {"homes": [["relationships"]], "fields": ["description", "tension"]},
    "card:faction":            {"homes": [["powerStructure", "factions"]], "fields": ["desc"], "alone": ["desc"], "twins": {"desc": ["description"]}},
    "card:conflict":           {"homes": [["conflicts"], ["powerStructure", "conflicts"]], "fields": ["issue", "stakes", "plotHooks"], "alone": ["issue", "stakes"]},
    "item:powerStructure.factionRelationships":    {"homes": [["powerStructure", "factionRelationships"]], "mark": "pair", "fields": ["narrative"], "eye": "block:power.ties", "whole": true},
    "item:economicState.safetyProfile.crimeTypes": {"homes": [["economicState", "safetyProfile", "crimeTypes"]], "mark": "type", "fields": ["desc"], "alone": ["desc"]},
    "item:economicState.incomeSources":            {"homes": [["economicState", "incomeSources"]], "mark": "source", "fields": ["desc"], "alone": ["desc"]},
    "item:economicViability.plotHooks":            {"homes": [["economicViability", "plotHooks"]], "mark": "hook", "fields": ["hook"]},
    "item:economicState.safetyProfile.plotHooks":  {"homes": [["economicState", "safetyProfile", "plotHooks"]], "mark": "", "fields": ["line"]}
  }'::jsonb;
$$;
revoke all on function public._edit_parts() from public, anon, authenticated;

-- An address's key in the table; null for an address of no card, item or part.
create or replace function public._edit_part_key(part text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when part ~ '^card:[a-z]+:.' then 'card:' || split_part(part, ':', 2)
              when part ~ '^item:[^:]+:[0-9a-f]{8}$' then left(part, -9)
              when part like 'part:%' then part end;
$$;
revoke all on function public._edit_part_key(text) from public, anon, authenticated;

-- The words an item is marked by, as the record keeps them: a string item itself; a list's words joined by one upright line.
create or replace function public._edit_item_words(item jsonb, mark text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when mark = '' then case when jsonb_typeof(item) = 'string' then item #>> '{}' end
              when jsonb_typeof(item) is distinct from 'object' then null
              when jsonb_typeof(item -> mark) = 'string' then item ->> mark
              when jsonb_typeof(item -> mark) = 'array' then (select string_agg(x.v, '|' order by x.n) from jsonb_array_elements_text(item -> mark) with ordinality as x(v, n)) end;
$$;
revoke all on function public._edit_item_words(jsonb, text) from public, anon, authenticated;

-- The stamped prose of a record without the places a row of the table names: where the eye is closed, and where the maker's words stand.
create or replace function public._stamped_texts_cut(j jsonb, r jsonb, eye boolean)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  blocks constant text[] := array['publicProse', 'blocks'];
  a text[] := blocks || (r ->> 'account');
  p jsonb;
begin
  if jsonb_typeof(j #> blocks) is distinct from 'object' then return j; end if;
  for p in select x.v from jsonb_array_elements(coalesce(r -> 'copies', '[]'::jsonb) || case when eye then coalesce(r -> 'drawn', '[]'::jsonb) else '[]'::jsonb end) as x(v) loop
    j := j #- (blocks || array(select jsonb_array_elements_text(p)));
  end loop;
  if r ? 'account' and jsonb_typeof(j #> a) = 'object' then
    if not (j #> a) ? 'conflict' then
      j := j #- a; -- a stamp that does not say which of its sentences is the text: the page has no account until the next save
    elsif eye then
      j := jsonb_set(j, a || 'conflict'::text, 'false'::jsonb); -- the account stands, as one that holds no such sentence
    end if;
  end if;
  return j;
end;
$$;
revoke all on function public._stamped_texts_cut(jsonb, jsonb, boolean) from public, anon, authenticated;

-- Every card and item of a record under the table's `keys`, each by its address, with every place that answers to it: [home, place in it].
create or replace function public._edit_part_places(rec jsonb, keys text[])
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_object_agg(g.a, g.p), '{}'::jsonb)
    from (select x.a, jsonb_agg(jsonb_build_array(x.h, x.n) order by x.h, x.n) as p
            from (select k.k || ':' || case when k.k like 'card:%' then public._gallery_veil_card_id(substr(k.k, 6), c.v)
                                            else public._edit_item_mark(nullif(public._edit_item_words(c.v, t.r ->> 'mark'), '')) end as a, h.n - 1 as h, c.n - 1 as n
                    from unnest(keys) as k(k)
                   cross join lateral (select public._edit_parts() -> k.k as r offset 0) as t
                   cross join lateral jsonb_array_elements(t.r -> 'homes') with ordinality as h(v, n)
                   cross join lateral (select rec #> array(select jsonb_array_elements_text(h.v)) as l offset 0) as l
                   cross join lateral jsonb_array_elements(case when jsonb_typeof(l.l) = 'array' then l.l else '[]'::jsonb end) with ordinality as c(v, n)
                   where k.k !~ '^part:' and case when k.k like 'card:%' then jsonb_typeof(c.v) = 'object' else btrim(coalesce(public._edit_item_words(c.v, t.r ->> 'mark'), '')) <> '' end) as x
           where x.a is not null group by x.a) as g;
$$;
revoke all on function public._edit_part_places(jsonb, text[]) from public, anon, authenticated;

-- -- 2. 225's three questions, asked of the table ----------------------------------------------------------------------------
-- A part's path in the record: a single part's home; a card or an item found only where exactly one answers in each home that holds it.
create or replace function public._edit_part_at(rec jsonb, part text)
returns text[]
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  k text := public._edit_part_key(part);
  r jsonb := public._edit_parts() -> k;
  home text[];
  at jsonb;
begin
  if jsonb_typeof(rec) is distinct from 'object' or r is null then
    return null;
  end if;
  if part like 'part:%' then
    home := array(select jsonb_array_elements_text(r #> '{homes,0}'));
    return case when jsonb_typeof(rec #> home) = 'object' then home end;
  end if;
  at := public._edit_part_places(rec, array[k]) -> part;
  if at is null or exists (select 1 from jsonb_array_elements(at) as x(v) group by x.v -> 0 having count(*) > 1) then
    return null;
  end if;
  return array(select jsonb_array_elements_text(r #> array['homes', at #>> '{0,0}'])) || (at #>> '{0,1}');
end;
$$;
revoke all on function public._edit_part_at(jsonb, text) from public, anon, authenticated;

create or replace function public._edit_part_fields(part text)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when f.l is not null then array(select jsonb_array_elements_text(f.l)) end
    from (select public._edit_parts() -> public._edit_part_key(part) -> 'fields' as l offset 0) as f;
$$;
revoke all on function public._edit_part_fields(text) from public, anon, authenticated;

create or replace function public._edit_field_path(rec jsonb, part text, field jsonb)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when p.at is not null and jsonb_typeof(field) = 'array' and jsonb_array_length(field) >= 1
                   and (field ->> 0) = any(coalesce(public._edit_part_fields(part), '{}'::text[]))
                   and jsonb_typeof(rec #> (p.at || f.keys)) = 'string' and btrim(rec #>> (p.at || f.keys)) <> ''
              then p.at || f.keys end
    from (select public._edit_part_at(rec, part) as at offset 0) as p
   cross join lateral (select case when jsonb_typeof(rec #> p.at) = 'string' and field = '["line"]'::jsonb then '{}'::text[] -- 259: a string item is its own line
                                   else array(select x #>> '{}' from jsonb_array_elements(case when jsonb_typeof(field) = 'array' then field else '[]'::jsonb end) as x) end
                              as keys) as f;
$$;
revoke all on function public._edit_field_path(jsonb, text, jsonb) from public, anon, authenticated;

-- -- 3. A LINE THAT REPEATS A TEXT ------------------------------------------------------------------------------------------
-- Every string of `j` that holds one of `texts` (each of twelve signs or more): its path, and what is left of it (null: nothing).
create or replace function public._text_repeats(j jsonb, texts text[], at text[] default '{}')
returns table (p text[], rest text)
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  s text;
  t text;
  hit text[];
begin
  if j is null or cardinality(texts) = 0 or jsonb_typeof(j) not in ('string', 'object', 'array') then return; end if;
  s := j::text;
  hit := array(select x from unnest(texts) as x where position(substr(to_jsonb(x)::text, 2, char_length(to_jsonb(x)::text) - 2) in s) > 0);
  if cardinality(hit) = 0 then return; end if;
  if jsonb_typeof(j) = 'string' then
    s := j #>> '{}';
    for t in select x from unnest(hit) as x order by char_length(x) desc, x loop
      s := replace(replace(replace(s, ' ' || t, ''), t || ' ', ''), t, '');
    end loop;
    p := at;
    rest := nullif(btrim(s), '');
    return next;
  elsif jsonb_typeof(j) = 'object' then
    return query select r.p, r.rest from jsonb_each(j) as e cross join lateral public._text_repeats(e.value, hit, at || e.key) as r;
  else
    return query select r.p, r.rest from jsonb_array_elements(j) with ordinality as e(v, n) cross join lateral public._text_repeats(e.v, hit, at || (e.n - 1)::text) as r;
  end if;
end;
$$;
revoke all on function public._text_repeats(jsonb, text[], text[]) from public, anon, authenticated;

-- A record without the strings at `gone` (paths) and without the lines that repeat `texts`, but for those at `kept`. The prominent tie's
-- lines leave together, as the page takes them; a line of its own leaves whole; a paragraph of the stamped prose loses the sentence alone. A
-- hook's line that stands in another place takes the same words there (`hooks`: each forged line beside the maker's).
create or replace function public._text_repeats_cut(j jsonb, texts text[], kept jsonb, gone jsonb, hooks jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  r record;
  g jsonb;
  floors constant text[] := array['pair', 'source', 'eventName', 'governingName', 'government', 'npc1', 'npc2', 'label', 'institution', 'key']
    || array(select distinct f.v from jsonb_each(public._gallery_veil_kinds()) as k cross join lateral jsonb_array_elements_text(k.value -> 'floor') as f(v));
begin
  texts := array(select distinct x from unnest(texts) as x where char_length(btrim(x)) >= 12);
  if cardinality(texts) > 0 then
    for r in select x.p, x.rest from public._text_repeats(j, texts) as x 
              where not exists (select 1 from jsonb_array_elements(kept) as h(v) where h.v = to_jsonb(x.p))
                -- a name, a kind or a figure's word is no line that repeats a text (the cards' own floors, 217)
                and not coalesce((select u.k from unnest(x.p) with ordinality as u(k, n) where u.k !~ '^[0-9]+$' order by u.n desc limit 1) = any(floors), false) loop
      if r.p && array['plotHooks'] and hooks ? (j #>> r.p) then
        j := jsonb_set(j, r.p, hooks -> (j #>> r.p));
      elsif r.p[1] = 'prominentRelationship' then
        gone := gone || '[["prominentRelationship", "phrasing"], ["prominentRelationship", "full"], ["prominentRelationship", "tension"]]'::jsonb;
      elsif r.rest is null or r.p[1] <> 'publicProse' then
        gone := gone || jsonb_build_array(to_jsonb(r.p));
      else
        j := jsonb_set(j, r.p, to_jsonb(r.rest));
      end if;
    end loop;
  end if;
  -- the last line of a list first, so no line before it moves; each path once
  for g in select d.v from (select distinct x.v from jsonb_array_elements(gone) as x(v)) as d
            order by case when d.v ->> -1 ~ '^[0-9]+$' then (d.v ->> -1)::integer else -1 end desc loop
    j := j #- array(select jsonb_array_elements_text(g));
  end loop;
  return j;
end;
$$;
revoke all on function public._text_repeats_cut(jsonb, text[], jsonb, jsonb, jsonb) from public, anon, authenticated;

-- -- 4. THE WORDS IN PLACE (248's body, asked of the table; the lines marked 259 are new). `road`: 'page', 'link', 'import' or 'map' (a shared
-- map's member; plain words, as the import's) ----------------------------------------------------------------------------------
create or replace function public._own_words_placed(served jsonb, s public.settlements, closed text[], road text)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  parts jsonb := public._edit_parts();
  plainly boolean := road in ('import', 'map');
  keys text[]; -- the table's rows the edits name
  tops text[]; -- the record's own keys those rows stand under
  recs jsonb;
  src jsonb; -- the copy's forged record, those keys alone
  w jsonb; -- the served record, the same keys alone
  splaces jsonb;
  wplaces jsonb;
  powers text[] := '{}';
  hidden text[] := '{}';
  shown text[] := '{}';
  e jsonb;
  r jsonb;
  part text;
  kind text;
  k text;
  key text;
  line text;
  home text[];
  h integer;
  rat text[];
  wat text[];
  rp text[];
  sp text[];
  lst jsonb;
  was jsonb;
  one integer;
  t text;
  olds text[]; -- the forged words an entry stands for, and as the mask writes them
  laid boolean;
  said text[] := '{}'; -- the forged words the maker's stand for, wherever they are repeated
  stamped text[] := '{}'; -- the rows whose stamped copies go
  hooks jsonb := '{}'::jsonb; -- a hook's forged line beside the maker's
  twin text;
  names jsonb := '{}'::jsonb; -- an event's forged name: its id and the name it is served by
  kept jsonb := '[]'::jsonb;
  gone jsonb := '[]'::jsonb;
begin
  -- 259: a shared map's member is read as its row stands, with no copy laid over it
  if jsonb_typeof(served) is distinct from 'object' or road <> 'map' and ((s.shared_copy -> 'own_words') is distinct from 'true'::jsonb
     or (s.shared_copy -> '$laid') is distinct from 'true'::jsonb) or jsonb_typeof(s.dossier_edits) is distinct from 'array'
     or jsonb_array_length(s.dossier_edits) = 0 then
    return served;
  end if;
  keys := array(select distinct x.k from (select public._edit_part_key(v ->> 'part') as k from jsonb_array_elements(s.dossier_edits) as v) as x where parts ? x.k);
  if cardinality(keys) = 0 then return served; end if;
  -- the names forged prose is masked of on this read
  recs := jsonb_build_array(s.data, case when s.gallery_share_narrated then s.ai_data -> 'aiSettlement' end);
  if road in ('link', 'map') or s.gallery_share_dm is not true then
    select public._gallery_door_spelt_names(coalesce(array_agg(distinct n.x), '{}'::text[])) into powers
      from jsonb_array_elements(recs) as r(j) cross join lateral unnest(public._gallery_hidden_power_names(r.j)) as n(x);
  end if;
  -- the forms forged prose is withheld by, of each house held back whole, those removed from the settlement with them (225's line rule)
  select coalesce(array_agg(distinct f.t), '{}'::text[]) into hidden
    from (select i.v from jsonb_array_elements(recs) as r(j)
           cross join lateral jsonb_array_elements(case when jsonb_typeof(r.j -> 'institutions') = 'array' then r.j -> 'institutions' else '[]'::jsonb end) as i(v)
          union all select g.v from jsonb_array_elements(public._gone_houses(s)) as g(v)) as h(v)
   cross join lateral (select coalesce(public._gallery_veil_card_id('institution', h.v), '') as id offset 0) as x
   cross join lateral unnest(public._page_house_forms(h.v)) as f(t)
   where jsonb_typeof(h.v) = 'object' and ('whole:institution:' || x.id) = any(closed) and ('institution:' || x.id) = any(closed);
  if cardinality(hidden) > 0 then
    select coalesce(array_agg(distinct f.t), '{}'::text[]) into shown
      from jsonb_array_elements(case when jsonb_typeof(served -> 'institutions') = 'array' then served -> 'institutions' else '[]'::jsonb end) as i(v)
     cross join lateral unnest(public._page_house_forms(i.v)) as f(t)
     where jsonb_typeof(i.v) = 'object';
    -- a shown house's own form, by any sign, is the shown house's; its longer name keeps its place
    hidden := array(select x from unnest(hidden) as x where public._own_words_signs(x) <> all (array(select public._own_words_signs(y) from unnest(shown) as y)));
    shown := array(select y from unnest(shown) as y where exists (select 1 from unnest(hidden) as x
                     where char_length(y) > char_length(x) and position(public._gallery_fold_case(public._own_words_signs(x)) in public._gallery_fold_case(public._own_words_signs(y))) > 0));
  end if;
  tops := array(select distinct x.t from unnest(keys) as u(k) cross join lateral jsonb_array_elements(parts -> u.k -> 'homes') as o(v)
                 cross join lateral (select o.v ->> 0 as t where jsonb_array_length(o.v) > 0
                                     union all select f.v from jsonb_array_elements_text(parts -> u.k -> 'fields') as f(v) where jsonb_array_length(o.v) = 0) as x);
  src := (select coalesce(jsonb_object_agg(x.t, s.data -> x.t), '{}'::jsonb) from unnest(tops) as x(t) where s.data ? x.t);
  w := (select coalesce(jsonb_object_agg(x.t, served -> x.t), '{}'::jsonb) from unnest(tops) as x(t) where served ? x.t);
  splaces := public._edit_part_places(src, keys);
  wplaces := public._edit_part_places(w, keys);
  for e in select x.v from jsonb_array_elements(s.dossier_edits) with ordinality as x(v, n) order by x.n loop
    part := e ->> 'part';
    k := public._edit_part_key(part);
    r := parts -> k;
    key := e -> 'field' ->> 0;
    line := e -> 'field' ->> 1;
    continue when r is null or not coalesce((r -> 'fields') ? key, false) or jsonb_array_length(e -> 'field') > 2;
    kind := case when k like 'card:%' then substr(k, 6) end;
    -- the thing replaced, as the copy holds it, in each of its homes
    for h in 0 .. jsonb_array_length(r -> 'homes') - 1 loop
      home := array(select jsonb_array_elements_text(r #> array['homes', h::text]));
      if k like 'part:%' then
        rat := array['']; -- the home itself
        wat := array[''];
      else
        rat := array(select x.v ->> 1 from jsonb_array_elements(splaces -> part) as x(v) where (x.v -> 0) = to_jsonb(h));
        wat := array(select x.v ->> 1 from jsonb_array_elements(wplaces -> part) as x(v) where (x.v -> 0) = to_jsonb(h));
      end if;
      olds := '{}';
      foreach t in array rat loop
        rp := home || case when t = '' then '{}'::text[] else array[t] end;
        was := src #> (rp || case when jsonb_typeof(src #> rp) = 'string' then '{}'::text[] else array[key] end || case when line is null then '{}'::text[] else array[line] end);
        if jsonb_typeof(was) = 'string' and btrim(was #>> '{}') <> '' then olds := olds || (was #>> '{}'); end if;
      end loop;
      continue when cardinality(olds) = 0;
      stamped := stamped || k;
      -- where the read serves it: by its address; by the address its masked words give it; by the forged words, where one card holds them
      if cardinality(rat) = 1 and rat[1] <> '' then
        rp := home || rat[1];
        if cardinality(wat) = 0 and cardinality(powers) > 0 then
          was := public._gallery_mask_strings(src #> rp, powers);
          t := k || ':' || case when kind is null then public._edit_item_mark(public._edit_item_words(was, r ->> 'mark')) else public._gallery_veil_card_id(kind, was) end;
          wat := array(select x.v ->> 1 from jsonb_array_elements(wplaces -> t) as x(v) where (x.v -> 0) = to_jsonb(h));
        end if;
        if cardinality(wat) = 0 and kind is not null and key <> 'name' and line is null
           and (select count(*) from jsonb_array_elements(src #> home) as y(v) where jsonb_typeof(y.v) = 'object' and y.v -> key = src #> (rp || key)) = 1 then
          wat := array(select (x.n - 1)::text from jsonb_array_elements(case when jsonb_typeof(w #> home) = 'array' then w #> home else '[]'::jsonb end) with ordinality as x(v, n)
                        where jsonb_typeof(x.v) = 'object' and x.v -> key = src #> (rp || key));
        end if;
      end if;
      if cardinality(powers) > 0 then olds := olds || array(select public._gallery_mask_text(x, powers) from unnest(olds) as x); end if;
      laid := false;
      if cardinality(rat) = 1 and cardinality(wat) = 1 then
        rp := home || case when rat[1] = '' then '{}'::text[] else array[rat[1]] end;
        sp := home || case when wat[1] = '' then '{}'::text[] else array[wat[1]] end;
        if jsonb_typeof(src #> rp) = 'object' then
          rp := rp || key;
          sp := sp || key;
        end if;
        laid := true;
        if line is not null then
          -- a line of a list: at its own place where the list is served whole, else where the one line of the same words stands
          was := src #> rp;
          lst := w #> sp;
          rp := rp || line;
          one := null;
          if jsonb_typeof(lst) = 'array' and jsonb_typeof(was) = 'array' then
            if jsonb_array_length(lst) = jsonb_array_length(was) then
              one := line::integer;
            else
              select case when count(*) = 1 then min(x.n) - 1 end into one
                from jsonb_array_elements(lst) with ordinality as x(v, n)
               where x.v = src #> rp and (select count(*) from jsonb_array_elements(was) as y(v) where y.v = src #> rp) = 1;
            end if;
          end if;
          laid := one is not null;
          sp := sp || one::text;
        end if;
        laid := coalesce(laid and jsonb_typeof(w #> sp) = 'string' and btrim(w #>> sp) <> '', false);
      end if;
      -- the forged words that repeat these elsewhere follow them; the words served here are another's nowhere
      if not coalesce((r -> 'alone') ? key, false) then
        said := said || olds || case when laid then array[w #>> sp] else '{}'::text[] end;
      end if;
      if not laid then
        -- 259: nothing can be laid for sure, so the forged words these stand for are not sent in their place
        if k like 'part:%' then
          continue;
        end if;
        for lst in select jsonb_build_array(x.n - 1) || case when jsonb_typeof(x.v) = 'object' then jsonb_build_array(key) else '[]'::jsonb end
                          || case when y.n is null then '[]'::jsonb else jsonb_build_array(y.n - 1) end
                     from jsonb_array_elements(case when jsonb_typeof(w #> home) = 'array' then w #> home else '[]'::jsonb end) with ordinality as x(v, n)
                    left join lateral jsonb_array_elements(case when line is not null and jsonb_typeof(x.v -> key) = 'array' then x.v -> key else '[]'::jsonb end) with ordinality as y(v, n) on true
                    where (cardinality(rat) > 1 or cardinality(wat) = 0 or (x.n - 1)::text = any(wat))
                      and case when jsonb_typeof(x.v) = 'string' then x.v when line is null then x.v -> key else y.v end = any(array(select to_jsonb(o) from unnest(olds) as o)) loop
          sp := home || array(select jsonb_array_elements_text(lst));
          if key = 'name' then w := jsonb_set(w, sp, '"Event"'); else gone := gone || jsonb_build_array(to_jsonb(sp)); end if;
          for twin in select jsonb_array_elements_text(r -> 'twins' -> key) loop
            gone := gone || jsonb_build_array(to_jsonb(sp[1 : cardinality(sp) - 1] || twin));
          end loop;
        end loop;
        continue;
      end if;
      t := public._own_words_served(e ->> 'html', powers, hidden, shown, plainly);
      if kind = 'event' and key = 'name' or kind = 'conflict' and key = 'issue' then
        lst := w #> sp[1 : cardinality(sp) - 1];
        -- an event the record keys by its name, and a quarrel by its issue (259), keep the id their forged words gave them
        if not coalesce(jsonb_typeof(lst -> 'id') = 'string' and (lst ->> 'id') <> '', false) then
          w := jsonb_set(w, sp[1 : cardinality(sp) - 1] || 'id'::text, to_jsonb(public._gallery_veil_card_id(kind, lst)));
        end if;
        if key = 'name' then
          names := names || (select jsonb_object_agg(o, jsonb_build_object('id', public._gallery_veil_card_id('event', lst), 'name', coalesce(nullif(public._own_words_text(t), ''), 'Event')))
                               from unnest(olds || (w #>> sp)) as o);
          -- a card sent by its name alone, whose name is withheld, is sent by its kind's word
          if t is null and not exists (select 1 from jsonb_object_keys(lst) as o(x) where o.x not in ('id', 'name', 'title', 'label')) then
            w := jsonb_set(w, sp, '"Event"');
            continue;
          end if;
        end if;
      end if;
      -- 259: the sentence a quarrel is told by is made of its issue and its stakes
      if kind = 'conflict' and key in ('issue', 'stakes') then
        gone := gone || jsonb_build_array(to_jsonb(sp[1 : cardinality(sp) - 1] || 'desc'::text));
      end if;
      if t is null or (t = '' and plainly) then
        gone := gone || jsonb_build_array(to_jsonb(sp));
        w := jsonb_set(w, sp, '""');
      else
        kept := kept || jsonb_build_array(to_jsonb(sp));
        was := to_jsonb(case when plainly then t
          else chr(57344 + case when e ->> 'font' = 'nunito' then 12 else 0 end + case e ->> 'size' when 'small' then 0 when 'large' then 8 else 4 end
                         + case e ->> 'ink' when 'sepia' then 1 when 'red' then 2 when 'slate' then 3 else 0 end) || t end);
        if t <> '' and sp && array['plotHooks'] then
          hooks := hooks || (select jsonb_object_agg(o, was) from unnest(olds || (w #>> sp)) as o);
        end if;
        w := jsonb_set(w, sp, was);
      end if;
      -- 259: a field's other keys in the same card go the same way
      for twin in select jsonb_array_elements_text(r -> 'twins' -> key) loop
        rp := sp[1 : cardinality(sp) - 1] || twin;
        if jsonb_typeof(w #> rp) = 'string' then
          if t is null or (t = '' and plainly) then gone := gone || jsonb_build_array(to_jsonb(rp)); else w := jsonb_set(w, rp, w #> sp); end if;
        end if;
      end loop;
    end loop;
  end loop;
  served := served || w;
  for r in select parts -> x.k from (select distinct u.k from unnest(stamped) as u(k)) as x loop
    served := public._stamped_texts_cut(served, r, false);
  end loop;
  -- 259: the timeline's row of an event its maker renamed, and what is remembered of it, by the name the maker wrote
  if names <> '{}'::jsonb then
    if jsonb_typeof(served #> '{history,eventsTimeline}') = 'array' then
      served := jsonb_set(served, '{history,eventsTimeline}', (
        select coalesce(jsonb_agg(case when jsonb_typeof(x.v) = 'object' and jsonb_typeof(x.v -> 'name') = 'string' and names ? (x.v ->> 'name')
                                       then jsonb_build_object('id', names -> (x.v ->> 'name') -> 'id') || x.v || jsonb_build_object('name', names -> (x.v ->> 'name') -> 'name') else x.v end order by x.n), '[]'::jsonb)
          from jsonb_array_elements(served #> '{history,eventsTimeline}') with ordinality as x(v, n)));
    end if;
    if jsonb_typeof(served #> '{history,legacyAnnotations}') = 'array' then
      served := jsonb_set(served, '{history,legacyAnnotations}', (
        select coalesce(jsonb_agg(case when jsonb_typeof(x.v) = 'object' and jsonb_typeof(x.v -> 'eventName') = 'string' and names ? (x.v ->> 'eventName')
                                       then x.v || jsonb_build_object('eventName', names -> (x.v ->> 'eventName') -> 'name') else x.v end order by x.n), '[]'::jsonb)
          from jsonb_array_elements(served #> '{history,legacyAnnotations}') with ordinality as x(v, n)));
    end if;
  end if;
  return public._text_repeats_cut(served, said, kept, gone, hooks);
end;
$$;
revoke all on function public._own_words_placed(jsonb, public.settlements, text[], text) from public, anon, authenticated;
drop function if exists public._own_words_cards(jsonb); -- the table's places answer for it

-- -- 5. THE EYE OF A SINGLE TEXT ----------------------------------------------------------------------------------------------
-- A record without each single text whose eye is closed: the text at its home, and every line that repeats it. `was`: the record before any cut.
create or replace function public._closed_texts_cut(j jsonb, was jsonb, closed text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  r jsonb;
  home text[];
  k text;
  texts text[] := '{}';
  gone jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(j) is distinct from 'object' or not exists (select 1 from unnest(closed) as x where x like 'block:%') then
    return j;
  end if;
  for r in select x.value from jsonb_each(public._edit_parts()) as x where (x.value ->> 'eye') = any(closed) loop
    home := array(select jsonb_array_elements_text(r #> '{homes,0}'));
    j := public._stamped_texts_cut(j, r, true);
    if (r -> 'whole') = 'true'::jsonb then
      gone := gone || jsonb_build_array(to_jsonb(home));
      texts := texts || array(select x.v ->> f.v from jsonb_array_elements(case when jsonb_typeof(was #> home) = 'array' then was #> home else '[]'::jsonb end) as x(v)
                               cross join lateral jsonb_array_elements_text(r -> 'fields') as f(v) where jsonb_typeof(x.v -> f.v) = 'string');
      continue;
    end if;
    for k in select jsonb_array_elements_text(r -> 'fields') loop
      gone := gone || jsonb_build_array(to_jsonb(home || k));
      texts := texts || case jsonb_typeof(was #> (home || k)) when 'string' then array[was #>> (home || k)]
                             when 'array' then array(select x.v #>> '{}' from jsonb_array_elements(was #> (home || k)) as x(v) where jsonb_typeof(x.v) = 'string') else '{}'::text[] end;
    end loop;
  end loop;
  if gone = '[]'::jsonb then return j; end if;
  return public._text_repeats_cut(j, texts, '[]'::jsonb, gone);
end;
$$;
revoke all on function public._closed_texts_cut(jsonb, jsonb, text[]) from public, anon, authenticated;

-- An item's address on the reader's face (254): with `lay`, each item of the table's lists under `keys` carries its own mark; without it, the
-- marks are read off a record that carries them, each beside the mark the item answers to there, and the record comes back without them.
create or replace function public._edit_marks(rec jsonb, keys text[], lay boolean)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  k text;
  home text[];
  mark text;
  moved jsonb := '{}'::jsonb;
begin
  foreach k in array keys loop
    home := array(select jsonb_array_elements_text(public._edit_parts() -> k #> '{homes,0}'));
    mark := public._edit_parts() -> k ->> 'mark';
    continue when mark = '' or jsonb_typeof(rec #> home) is distinct from 'array';
    if not lay then
      moved := moved || (select coalesce(jsonb_object_agg(x.v ->> '$mark', public._edit_item_mark(public._edit_item_words(x.v, mark))), '{}'::jsonb)
                           from jsonb_array_elements(rec #> home) as x(v) where jsonb_typeof(x.v) = 'object' and x.v ? '$mark');
    end if;
    rec := jsonb_set(rec, home, (select coalesce(jsonb_agg(case when jsonb_typeof(x.v) is distinct from 'object' then x.v
                                                                when lay then x.v || jsonb_build_object('$mark', public._edit_item_mark(public._edit_item_words(x.v, mark)))
                                                                else x.v - '$mark' end order by x.n), '[]'::jsonb) from jsonb_array_elements(rec #> home) with ordinality as x(v, n)));
  end loop;
  return case when lay then rec else jsonb_build_object('record', rec, 'moved', moved) end;
end;
$$;
revoke all on function public._edit_marks(jsonb, text[], boolean) from public, anon, authenticated;

-- Three functions stand under a second name, their bodies as they are, and what is new is laid round each (as 254 lays the face).
do $do$
declare
  f record;
begin
  for f in select * from (values
      ('_closed_cards_cut', 'jsonb, text[], boolean', '_closed_cards_cut_as_laid'),
      ('_closed_addresses_cut', 'jsonb, text[], jsonb', '_closed_addresses_cut_as_laid'),
      ('_reader_faced_row', 'public.settlements, boolean', '_reader_faced_row_as_laid')) as v(name, args, laid) loop
    if to_regprocedure('public.' || f.laid || '(' || f.args || ')') is null then
      execute format('alter function public.%I(%s) rename to %I', f.name, f.args, f.laid);
    end if;
  end loop;
end;
$do$;

-- the cut every road runs, and after it the single texts
create or replace function public._closed_cards_cut(served jsonb, closed text[], placed boolean)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select public._closed_texts_cut(public._closed_cards_cut_as_laid(served, closed, placed), served, closed);
$$;
revoke all on function public._closed_cards_cut(jsonb, text[], boolean) from public, anon, authenticated;

-- the hides beside a record (253's body): a closed eye closes on every road
create or replace function public._closed_addresses_cut(ov jsonb, closed text[], served jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select public._closed_addresses_cut_as_laid(case when jsonb_typeof(ov #> '{$veil,deltas}') = 'array'
           then jsonb_set(ov, '{$veil,deltas}', (select coalesce(jsonb_agg(d.v order by d.n), '[]'::jsonb) from jsonb_array_elements(ov #> '{$veil,deltas}') with ordinality as d(v, n)
                                                  where not exists (select 1 from jsonb_each(public._edit_parts()) as p where p.value -> 'eye' = d.v -> 'address')))
           else ov end, closed, served);
$$;
revoke all on function public._closed_addresses_cut(jsonb, text[], jsonb) from public, anon, authenticated;

-- the row on the reader's face, and the maker's words for an item at the mark the face gives it
create or replace function public._reader_faced_row(s public.settlements, always boolean)
returns public.settlements
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  keys text[];
  was jsonb;
  copy_was jsonb := s.shared_copy -> 'data';
  now_was jsonb := s.shared_copy -> '$now_data';
  m jsonb;
  c jsonb;
begin
  keys := array(select distinct x.k from (select public._edit_part_key(v ->> 'part') as k
                                            from jsonb_array_elements(case when jsonb_typeof(s.dossier_edits) = 'array' then s.dossier_edits else '[]'::jsonb end
                                                                      || case when jsonb_typeof(s.shared_copy -> 'dossier_edits') = 'array' then s.shared_copy -> 'dossier_edits' else '[]'::jsonb end) as e(v)) as x
                 where x.k like 'item:%' and public._edit_parts() ? x.k);
  if not always and coalesce(s.gallery_share_dm, false) then
    return public._reader_faced_row_as_laid(s, always);
  end if;
  if cardinality(keys) = 0 then
    return public._reader_faced_row_as_laid(s, always);
  end if;
  if jsonb_typeof(s.data) is distinct from 'object' then return public._reader_faced_row_as_laid(s, always); end if;
  s.data := public._edit_marks(s.data, keys, true);
  if jsonb_typeof(copy_was) = 'object' then s.shared_copy := jsonb_set(s.shared_copy, '{data}', public._edit_marks(copy_was, keys, true)); end if;
  if jsonb_typeof(now_was) = 'object' then s.shared_copy := jsonb_set(s.shared_copy, array['$now_data'], public._edit_marks(now_was, keys, true)); end if;
  s := public._reader_faced_row_as_laid(s, always);
  m := public._edit_marks(s.data, keys, false);
  s.data := m -> 'record';
  if jsonb_typeof(s.dossier_edits) = 'array' then s.dossier_edits := public._edit_marks_moved(s.dossier_edits, m -> 'moved'); end if;
  if jsonb_typeof(copy_was) = 'object' then
    c := public._edit_marks(s.shared_copy -> 'data', keys, false);
    s.shared_copy := jsonb_set(s.shared_copy, '{data}', c -> 'record');
    if jsonb_typeof(s.shared_copy -> 'dossier_edits') = 'array' then
      s.shared_copy := jsonb_set(s.shared_copy, '{dossier_edits}', public._edit_marks_moved(s.shared_copy -> 'dossier_edits', c -> 'moved'));
    end if;
  end if;
  if jsonb_typeof(now_was) = 'object' then
    s.shared_copy := jsonb_set(s.shared_copy, array['$now_data'], public._edit_marks(s.shared_copy -> '$now_data', keys, false) -> 'record');
  end if;
  return s;
end;
$$;
revoke all on function public._reader_faced_row(public.settlements, boolean) from public, anon, authenticated;

-- Each entry for an item at the mark `moved` names for its own.
create or replace function public._edit_marks_moved(edits jsonb, moved jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_agg(case when (x.v ->> 'part') like 'item:%' and moved ? right(x.v ->> 'part', 8)
                                 then jsonb_set(x.v, '{part}', to_jsonb(left(x.v ->> 'part', -8) || (moved ->> right(x.v ->> 'part', 8)))) else x.v end order by x.n), '[]'::jsonb)
    from jsonb_array_elements(edits) with ordinality as x(v, n);
$$;
revoke all on function public._edit_marks_moved(jsonb, jsonb) from public, anon, authenticated;

-- the eye's press: 254's body, one line more
create or replace function public._eye_press(target_id uuid, addresses text[], closed boolean)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r public.settlements;
  out jsonb;
  a text;
  k text;
  i text;
  held text[];
  copy_held text[];
  copy_rec jsonb;
  more text[] := '{}'::text[];
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then raise exception 'account is not active'; end if;
  if closed is null or addresses is null or cardinality(addresses) < 1 or cardinality(addresses) > 64
     or array_ndims(addresses) <> 1 or array_position(addresses, null) is not null then
    raise exception 'An eye is a card''s address or a secret''s, closed or open' using errcode = '22023';
  end if;
  foreach a in array addresses loop
    -- (P2) a power's field (its description, goals, quarrels or members) is taken as a card's is
    if not (a ~ '^card:[^:]+:.+$' and public._veil_address_ok(a) or a ~ '^field:npc:.+:secret$' and public._veil_address_ok(a)
            or a ~ '^field:faction:.+:(description|goals|conflicts|members)$' and public._veil_address_ok(a)
            or a ~ '^field:government:seat:(description|why)$' -- 254: the government's two fields
            or exists (select 1 from jsonb_each(public._edit_parts()) as x where (x.value ->> 'eye') = a)) then -- 259: the eye of a single text, the table's own alone
      raise exception 'An eye is a card''s address or a secret''s, closed or open' using errcode = '22023';
    end if;
  end loop;
  select s.* into r from public.settlements s
   where s.id = target_id and s.user_id = auth.uid() and s.admin_deleted_at is null
     and s.access_state = 'active' -- a locked town is read-only until it is active again (102)
     for update;
  if not found then raise exception 'Not found or not owned by caller'; end if;
  if closed then
    foreach a in array addresses loop
      k := substring(a from '^(?:card|field):([^:]+):');
      i := coalesce(substring(a from '^card:[^:]+:(.+)$'), substring(a from '^field:[^:]+:(.+):[^:]+$'));
      continue when k is null or i is null
                 or k not in ('npc', 'institution', 'faction', 'event', 'tension', 'conflict', 'relationship', 'government'); -- 254: the government's card
      if held is null then
        held := public._card_ids_held(r.data)
                || public._card_ids_held(case when jsonb_typeof(r.ai_data -> 'aiSettlement') = 'object'
                                              then public._gallery_unseen_powers(r.ai_data -> 'aiSettlement', r.data) end)
                || public._card_ids_held(r.gallery_member_overrides #> '{$veil,snapshot}');
        copy_rec := case when jsonb_typeof(r.shared_copy -> 'data') = 'object' then r.shared_copy -> 'data' end;
        copy_held := public._card_ids_held(copy_rec)
                || public._card_ids_held(case when jsonb_typeof(r.shared_copy #> '{ai_data,aiSettlement}') = 'object'
                                              then public._gallery_unseen_powers(r.shared_copy #> '{ai_data,aiSettlement}', copy_rec) end)
                || public._card_ids_held(r.shared_copy #> '{gallery_member_overrides,$veil,snapshot}');
      end if;
      continue when (k || ':' || i) = any(held);
      if (k || ':' || i) = any(copy_held) then
        more := more || public._hides_carried(copy_rec, r.data, array[a]);
      else
        raise exception 'An eye names no card this town or its shared page holds' using errcode = '22023';
      end if;
    end loop;
  end if;
  update public.settlements s
     set gallery_member_overrides = (
           with recursive todo(pos, addr) as (select w.pos, w.addr from unnest(addresses || more) with ordinality as w(addr, pos)),
           fold(step, ov) as (
             select 0::bigint, s.gallery_member_overrides
             union all
             select f.step + 1, public._eye_after(f.ov, t.addr, closed) from fold f join todo t on t.pos = f.step + 1
           )
           select fold.ov from fold order by fold.step desc limit 1)
   where s.id = r.id
  returning s.gallery_member_overrides into out;
  return out;
end;
$$;
revoke all on function public._eye_press(uuid, text[], boolean) from public, anon, authenticated;

-- -- 6. the write: 248's check, one refusal more ------------------------------------------------------------------------------
create or replace function public._dossier_edits_check()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  e jsonb;
  k text;
  rest text;
begin
  if tg_op = 'UPDATE' and new.dossier_edits is not distinct from old.dossier_edits then return new; end if;
  if jsonb_typeof(new.dossier_edits) is distinct from 'array' or jsonb_array_length(new.dossier_edits) > 500 then
    raise exception 'The edits are not a list of at most 500' using errcode = '22023';
  end if;
  for e in select x from jsonb_array_elements(new.dossier_edits) x loop
    if jsonb_typeof(e) <> 'object' then raise exception 'An edit is not an object' using errcode = '22023'; end if;
    for k in select jsonb_object_keys(e) loop
      if k not in ('part', 'field', 'html', 'font', 'size', 'ink') then
        raise exception 'An edit carries an unknown field' using errcode = '22023';
      end if;
    end loop;
    if jsonb_typeof(e -> 'part') is distinct from 'string'
       or not ((e ->> 'part') ~ '^card:(npc|institution|faction|event|tension|conflict|relationship):[^[:cntrl:]]{1,200}$'
               or (e ->> 'part') ~ '^part:[A-Za-z_][A-Za-z0-9_]{0,79}(\.[A-Za-z_][A-Za-z0-9_]{0,79}){0,7}$'
               or (e ->> 'part') ~ '^item:[A-Za-z_][A-Za-z0-9_]{0,79}(\.[A-Za-z_][A-Za-z0-9_]{0,79}){0,7}:[0-9a-f]{8}$') then
      raise exception 'An edit names no part' using errcode = '22023';
    end if;
    if jsonb_typeof(e -> 'field') is distinct from 'array'
       or jsonb_array_length(e -> 'field') not between 1 and 8
       or jsonb_typeof(e -> 'field' -> 0) is distinct from 'string'
       or exists (select 1 from jsonb_array_elements(e -> 'field') p
                   where not (jsonb_typeof(p) = 'string' and (p #>> '{}') ~ '^[A-Za-z_][A-Za-z0-9_]{0,79}$'
                              or jsonb_typeof(p) = 'number' and (p #>> '{}') ~ '^[0-9]{1,5}$')) then
      raise exception 'An edit names no field' using errcode = '22023';
    end if;
    -- THE REFUSAL (Y-11 point 4 (f)): an institution's card is the Compendium's, whole
    if (e ->> 'part') like 'card:institution:%' then
      raise exception 'An edit names a part that cannot be edited' using errcode = '22023';
    end if;
    -- 259: an address the table does not name is refused, so that no words are taken that no reader gets
    if public._edit_part_fields(e ->> 'part') is null
       and not (tg_op = 'UPDATE' and exists (select 1 from jsonb_array_elements(old.dossier_edits) o where o = e)) then
      raise exception 'An edit names a part that cannot be edited' using errcode = '22023';
    end if;
    -- 242: an entry the row already holds, word for word, was judged when it was written
    if not (tg_op = 'UPDATE' and exists (select 1 from jsonb_array_elements(old.dossier_edits) o where o = e))
       and public._edit_part_at(new.data, e ->> 'part') is not null and public._edit_field_path(new.data, e ->> 'part', e -> 'field') is null then
      raise exception 'An edit names a field that holds no words' using errcode = '22023';
    end if;
    if (select count(*) from jsonb_array_elements(new.dossier_edits) x
         where x -> 'part' = e -> 'part' and x -> 'field' = e -> 'field') > 1 then
      raise exception 'An edit names a field twice' using errcode = '22023';
    end if;
    if jsonb_typeof(e -> 'html') is distinct from 'string' then
      raise exception 'An edit carries no words' using errcode = '22023';
    end if;
    if coalesce(e ->> 'font', 'lora') not in ('lora', 'nunito')
       or coalesce(e ->> 'size', 'body') not in ('small', 'body', 'large')
       or coalesce(e ->> 'ink', 'ink') not in ('ink', 'sepia', 'red', 'slate')
       or jsonb_typeof(coalesce(e -> 'font', '"lora"')) <> 'string'
       or jsonb_typeof(coalesce(e -> 'size', '"body"')) <> 'string'
       or jsonb_typeof(coalesce(e -> 'ink', '"ink"')) <> 'string' then
      raise exception 'An edit carries a font, a size or an ink outside the set' using errcode = '22023';
    end if;
    -- 242: a link as the Description's cleaner writes it: its address, if it is one the Description allows, and the two marks the
    -- cleaner lays on every link
    rest := regexp_replace(e ->> 'html',
      '</?(b|strong|i|em|u|p|ul|ol|li|h3|h4|span)>|<br ?/?>|</a>|<a( href="(https?://|mailto:)[^"]*")?( target="_blank" rel="noopener noreferrer nofollow")?>', '', 'gi');
    if position('<' in rest) > 0 then
      raise exception 'An edit carries markup the Description does not allow' using errcode = '22023';
    end if;
    -- 248: an entry's words, markup and all, and a link's address, each to a length
    if char_length(e ->> 'html') > 40000 or exists (select 1 from regexp_matches(e ->> 'html', '<a [^>]*href="([^"]*)"', 'gi') as l(m) where char_length(l.m[1]) > 2000) then
      raise exception 'An edit is longer than 40,000 characters with its markup, or holds a link longer than 2,000' using errcode = '22001';
    end if;
    -- 222's visible count, inline
    if char_length(regexp_replace(regexp_replace(e ->> 'html', '<[^>]*>', '', 'g'),
         '&(#[0-9]+|#[xX][0-9a-fA-F]+|[A-Za-z][A-Za-z0-9]*);', '_', 'g')) > 4000 then
      raise exception 'An edit is longer than 4,000 characters' using errcode = '22001';
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public._dossier_edits_check() from public, anon, authenticated;

-- -- 7. a shared map's members: 254's body, the line marked 259 changed ------------------------------------------------------------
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
      'settlement',  (select public._own_words_placed(public._reader_seat_cut(public._closed_cards_cut(public._gallery_veil_fields(p.j, s.data, public._gallery_veil_drawn(s.gallery_member_overrides, s.data, p.j, null), false) || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s)), s), s, public._closed_cards(s), 'map') -- 259: the maker's words as they stand, in plain words
                        from (select public._gallery_sanitize_public_json(s.data) as j offset 0) as p),
      'chronicle',   case when not (state is not null
     and coalesce(state->>'phase', '') <> 'canon'
     and coalesce(state->>'canonizedAt', '') = ''
     and coalesce(state->'worldState'->>'canonizedAt', '') = '')
                     -- 225 (EDIT MODE 13): the chronicle drops each line naming a house the cut removes, by the page's own rule
                     then public._closed_chronicle_cut(public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', s.data), s.data, public._closed_cards(s)) else '[]'::jsonb end
    )) into v_members
    -- 254: the members are picked first, and each is read through the reader's face; a shared map's member is never the whole share
    from (select s0 as r from public.settlements s0
    where s0.id::text in (
      select jsonb_array_elements_text(coalesce(v_camp->'settlementIds', '[]'::jsonb))
    )
      -- CRITICAL (IDOR guard, 046): the owner may only ever expose their OWN
      -- settlements. settlementIds is owner-controlled free-form jsonb and this
      -- fn is SECURITY DEFINER (bypasses settlements RLS), so without this an
      -- owner could list another user's settlement UUIDs and leak their dossiers.
      and s0.user_id = row.user_id
      and s0.access_state = 'active'
      and s0.moderation_banned_at is null and s0.admin_deleted_at is null -- 253
    offset 0) as m
    cross join lateral public._reader_faced_row(m.r, true) s
    cross join lateral (select (m.r).campaign_state as state) as member_state;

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

-- -- 8. THE MAKER'S WORDS FOLLOW A POWER'S NEW NAME, in the record's own write ---------------------------------------------------------
-- A value with each old name of `names` written as the new, where it stands as a whole name.
create or replace function public._own_words_renamed(v jsonb, names jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  n record;
  t text;
begin
  if jsonb_typeof(v) = 'string' then
    t := v #>> '{}';
    for n in select x.key, x.value #>> '{}' as v from jsonb_each(names) as x where position(x.key in t) > 0 order by char_length(x.key) desc, x.key loop
      t := regexp_replace(t, '(?<![[:alnum:]])' || regexp_replace(n.key, '([.^$*+?()\[\]{}|\\-])', '\\\1', 'g') || '(?![[:alnum:]])', replace(n.v, '\', '\\'), 'g');
    end loop;
    return to_jsonb(t);
  elsif jsonb_typeof(v) = 'array' then
    return (select coalesce(jsonb_agg(public._own_words_renamed(x.v, names) order by x.n), '[]'::jsonb) from jsonb_array_elements(v) with ordinality as x(v, n));
  end if;
  return v;
end;
$$;
revoke all on function public._own_words_renamed(jsonb, jsonb) from public, anon, authenticated;

-- The edits after a write from `old_rec` to `new_rec`. A power is followed by its own stored id, then by its earlier names; a quarrel, a tie
-- between two powers and an item by the words that mark it, the new name in the old one's place; each only where one answered and one answers.
create or replace function public._own_words_moved(old_rec jsonb, new_rec jsonb, edits jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  keys text[];
  was jsonb;
  now_at jsonb;
  names jsonb := '{}'::jsonb; -- each old name beside the new
  o record;
  e jsonb;
  part text;
  k text;
  r jsonb;
  c jsonb;
  told jsonb;
  too text;
  out jsonb := '[]'::jsonb;
begin
  keys := array(select distinct x.k from (select public._edit_part_key(v ->> 'part') as k from jsonb_array_elements(edits) as v) as x where x.k in ('card:faction', 'card:conflict') or x.k like 'item:%' and public._edit_parts() ? x.k);
  if cardinality(keys) = 0 then return edits; end if;
  -- the powers whose address the write moved
  for o in
    with ps as (select 0 as side, f.v, public._gallery_veil_card_id('faction', f.v) as id, public._gallery_power_name(f.v) as nm, nullif(case when jsonb_typeof(f.v -> 'id') = 'string' then f.v ->> 'id' end, '') as sid
                  from jsonb_array_elements(case when jsonb_typeof(old_rec #> '{powerStructure,factions}') = 'array' then old_rec #> '{powerStructure,factions}' else '[]'::jsonb end) as f(v) where jsonb_typeof(f.v) = 'object'
                union all
                select 1, f.v, public._gallery_veil_card_id('faction', f.v), public._gallery_power_name(f.v), nullif(case when jsonb_typeof(f.v -> 'id') = 'string' then f.v ->> 'id' end, '')
                  from jsonb_array_elements(case when jsonb_typeof(new_rec #> '{powerStructure,factions}') = 'array' then new_rec #> '{powerStructure,factions}' else '[]'::jsonb end) as f(v) where jsonb_typeof(f.v) = 'object')
    select a.id, a.nm, t.ids, t.nms from ps as a
     cross join lateral (
       select array_agg(b.id) as ids, array_agg(b.nm) as nms from ps as b
        where b.side = 1 and case when a.sid is not null and exists (select 1 from ps as x where x.side = 1 and x.sid = a.sid) then b.sid = a.sid
                                  else not exists (select 1 from ps as x where x.side = 1 and x.id = a.id)
                                       and jsonb_typeof(b.v -> 'formerNames') = 'array'
                                       and exists (select 1 from jsonb_array_elements(b.v -> 'formerNames') as f(v) where jsonb_typeof(f.v) = 'string'
                                                    and public._gallery_veil_card_id('faction', jsonb_build_object('faction', f.v)) = a.id) end) as t
     where a.side = 0 and (select count(*) from ps as x where x.side = 0 and x.id = a.id) = 1 and cardinality(t.ids) = 1 and t.ids[1] is distinct from a.id
  loop
    names := names || jsonb_build_object(o.nm, o.nms[1]);
  end loop;
  if names = '{}'::jsonb then return edits; end if;
  was := public._edit_part_places(old_rec, keys);
  now_at := public._edit_part_places(new_rec, keys);
  for e in select x.v from jsonb_array_elements(edits) with ordinality as x(v, n) order by x.n loop
    part := e ->> 'part';
    k := public._edit_part_key(part);
    too := null;
    -- one that answered before; a power's own address is followed even where another bears the name now
    if k = any(keys) and public._edit_part_at(old_rec, part) is not null and (k = 'card:faction' or not now_at ? part) then
      r := public._edit_parts() -> k;
      c := old_rec #> public._edit_part_at(old_rec, part);
      if k = 'card:faction' then
        if names ? public._gallery_power_name(c) then
          too := k || ':' || public._gallery_veil_card_id('faction', jsonb_build_object('faction', names -> public._gallery_power_name(c)));
        end if;
      elsif k = 'card:conflict' then
        told := jsonb_build_object('parties', public._own_words_renamed(c -> 'parties', names), 'issue', public._own_words_renamed(c -> 'issue', names));
        too := k || ':' || public._gallery_veil_card_id('conflict', told);
      else
        told := case when r ->> 'mark' = '' then c else c -> (r ->> 'mark') end;
        told := public._own_words_renamed(told, names);
        too := k || ':' || public._edit_item_mark(public._edit_item_words(case when r ->> 'mark' = '' then told else jsonb_build_object(r ->> 'mark', told) end, r ->> 'mark'));
      end if;
      if too is not null and (public._edit_part_at(new_rec, too) is null
         or exists (select 1 from jsonb_array_elements(edits) as x(v) where x.v ->> 'part' = too and not (k = 'card:faction' and names ? public._gallery_power_name(old_rec #> public._edit_part_at(old_rec, too))))) then
        too := null;
      end if;
    end if;
    out := out || jsonb_build_array(case when too is null then e else jsonb_set(e, '{part}', to_jsonb(too)) end);
  end loop;
  return out;
end;
$$;
revoke all on function public._own_words_moved(jsonb, jsonb, jsonb) from public, anon, authenticated;

-- Before every write that moves the record; named to run after 225's guard, which judges what the writer sent. A share that begins in the same
-- write has taken its copy by then, so the copy's own list moves too.
create or replace function public._dossier_edits_moved()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.data is distinct from old.data and jsonb_typeof(new.dossier_edits) = 'array' and new.dossier_edits::text ~ '"(card:(faction|conflict)|item):' then
    if (new.shared_copy -> 'data') = new.data and new.shared_copy is distinct from old.shared_copy and jsonb_typeof(new.shared_copy -> 'dossier_edits') = 'array' then
      new.shared_copy := jsonb_set(new.shared_copy, '{dossier_edits}', public._own_words_moved(old.data, new.data, new.shared_copy -> 'dossier_edits'));
    end if;
    new.dossier_edits := public._own_words_moved(old.data, new.data, new.dossier_edits);
  end if;
  return new;
end;
$$;
revoke all on function public._dossier_edits_moved() from public, anon, authenticated;

drop trigger if exists trg_dossier_edits_moved on public.settlements;
create trigger trg_dossier_edits_moved
  before update on public.settlements
  for each row execute function public._dossier_edits_moved();

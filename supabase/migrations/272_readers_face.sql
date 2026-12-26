-- -----------------------------------------------------------------------------
-- 272_readers_face.sql
--
-- THE READER'S FACE: three lines a shared copy is served. Joins after 271.
--
-- WRITTEN 2026-12-26, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   Each line is served as the page's own code has it:
--   1. one line of the economy desk's stamped prose (economyDeskRead.js; galleryVeil.js, VEILED_PUBLIC_PROSE);
--   2. the pressing line of the Overview (publicSafe.js :: pressesATie);
--   3. the two texts on the guard and on public order, and each stamped copy of them (hiddenHouseClauses.js); the page then says them in its own
--      last words. A text that is the maker's own is served as written.
--
--   public._gallery_carry_canonical_words(jsonb, jsonb) is 204's body with one step more; public._closed_cards_cut(jsonb, text[], boolean), the
--   cut every road runs, is 264's body with two steps more. A copy that holds none of the three is served as before.
--
-- -- WHAT THIS DOES NOT DO
--   No table, column or stored row is touched, and no reader's grant.
--
-- -- THE BLIND ORDER: before or after the page. The page as it stands reads what is served here: where the first line is missing it says its own
--   plain note, and a copy may lack a pressing line today.
--
-- @rollback: run 264's create or replace of public._closed_cards_cut(jsonb, text[], boolean) and 204's of
--   public._gallery_carry_canonical_words(jsonb, jsonb) again; then drop function public._pressing_line_faced(jsonb), public._says_again(text, text),
--   public._safety_lines_faced(jsonb), public._safety_line_faced(text, boolean, boolean, boolean, boolean), public._economy_prose_faced(jsonb, text[], boolean).
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. the economy desk's prose
create or replace function public._economy_prose_faced(j jsonb, closed text[], placed boolean)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  site text;
begin
  if placed is true and not coalesce('block:power.criminalUnderside' = any(closed), false) then return j; end if;
  foreach site in array array['economy:economics', 'economy:services', 'economy:resources', 'economy:daily_life'] loop
    if jsonb_typeof(j #> array['publicProse', 'blocks', site]) = 'object' then
      j := j #- array['publicProse', 'blocks', site, 'shadowEconomy'];
    end if;
  end loop;
  return j;
end;
$$;
revoke all on function public._economy_prose_faced(jsonb, text[], boolean) from public, anon, authenticated;

-- -- 2. the pressing line. Whether a line says a tie's words again: letter for letter, or after an opening sentence (saysAgain.js).
create or replace function public._says_again(line text, tie text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(t.v <> '' and right(regexp_replace(line, '^\s+|\s+$', '', 'g'), char_length(t.v)) = t.v, false)
    from (select regexp_replace(tie, '^\s+|\s+$', '', 'g') as v) as t;
$$;
revoke all on function public._says_again(text, text) from public, anon, authenticated;

-- `rec`: the record as stored; a person is read as the walk over the record reads one (243's body, the root pass)
create or replace function public._pressing_line_faced(rec jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(rec -> 'pressureSentence') is distinct from 'string' or jsonb_typeof(rec -> 'relationships') is distinct from 'array'
                   or jsonb_typeof(rec -> 'npcs') is distinct from 'array' then rec
              when exists (
                with held as (
                  select n.v ->> 'id' as id from jsonb_array_elements(rec -> 'npcs') as n(v)
                   where jsonb_typeof(n.v) = 'object' and (n.v ->> 'id') is not null
                     and jsonb_typeof(n.v -> 'institution') = 'object' and (n.v -> 'institution' ->> 'kind') in ('house', 'power')
                     and coalesce(nullif(n.v -> 'institution' ->> 'key', ''), nullif(n.v -> 'institution' ->> 'name', '')) is not null
                     and not coalesce((n.v -> 'institution' -> 'veiled') = 'false'::jsonb, false))
                select 1 from jsonb_array_elements(rec -> 'relationships') as r(v)
                 where jsonb_typeof(r.v) = 'object'
                   and ((jsonb_typeof(r.v -> 'tension') = 'string' and public._says_again(rec ->> 'pressureSentence', r.v ->> 'tension'))
                        or (jsonb_typeof(r.v -> 'description') = 'string' and public._says_again(rec ->> 'pressureSentence', r.v ->> 'description')))
                   and exists (select 1 from held h where h.id in (r.v ->> 'from', r.v ->> 'to')))
              then rec - 'pressureSentence' else rec end;
$$;
revoke all on function public._pressing_line_faced(jsonb) from public, anon, authenticated;

-- 204's body, and at its end the pressing line; called once for a record, at its root, with the record as stored beside it
create or replace function public._gallery_carry_canonical_words(served jsonb, raw jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out jsonb := served;
  people jsonb := served -> 'npcs';
  bucket text;
  rows jsonb;
  rec jsonb;
  tension jsonb;
  now_value jsonb;
  ledger_path text;
begin
  if jsonb_typeof(out) <> 'object' then
    return out;
  end if;
  -- LL-5: a house filed again under the defence profile carries its house's desc (by name).
  if jsonb_typeof(out #> '{defenseProfile,institutions}') = 'object' then
    for bucket, rows in select * from jsonb_each(out #> '{defenseProfile,institutions}') loop
      if jsonb_typeof(rows) = 'array' then
        out := jsonb_set(out, array['defenseProfile', 'institutions', bucket], (
          select coalesce(jsonb_agg(case when jsonb_typeof(c) = 'object'
            then public._gallery_carry_key(c, public._gallery_only_match(out -> 'institutions', 'name', c -> 'name'), 'desc')
            else c end order by o), '[]'::jsonb)
          from jsonb_array_elements(rows) with ordinality as t(c, o)));
      end if;
    end loop;
  end if;
  -- LL-10: a roster copy carries its person's role and personality (by id, always).
  if jsonb_typeof(out -> 'factions') = 'array' then
    out := jsonb_set(out, '{factions}', public._gallery_carry_roster(out -> 'factions', people));
  end if;
  -- LL-10: a tie's party roles come from the party (by id); a party absent: withheld.
  if jsonb_typeof(out -> 'relationships') = 'array' then
    out := jsonb_set(out, '{relationships}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(r) = 'object'
        then public._gallery_carry_tie_role(public._gallery_carry_tie_role(r, people, '1'), people, '2')
        else r end order by o), '[]'::jsonb)
      from jsonb_array_elements(out -> 'relationships') with ordinality as t(r, o)));
  end if;
  -- The crisis under `stressors` carries its stress entry's castRoles (by type).
  if out ? 'stressors' then
    if jsonb_typeof(out -> 'stressors') = 'array' then
      out := jsonb_set(out, '{stressors}', (
        select coalesce(jsonb_agg(case when jsonb_typeof(c) = 'object' then
          public._gallery_carry_key(c, public._gallery_only_match(
            case when jsonb_typeof(out -> 'stress') = 'object' then jsonb_build_array(out -> 'stress') else out -> 'stress' end,
            'type', c -> 'type'), 'castRoles')
          else c end order by o), '[]'::jsonb)
        from jsonb_array_elements(out -> 'stressors') with ordinality as t(c, o)));
    elsif jsonb_typeof(out -> 'stressors') = 'object' then
      out := jsonb_set(out, '{stressors}', public._gallery_carry_key(out -> 'stressors', public._gallery_only_match(
        case when jsonb_typeof(out -> 'stress') = 'object' then jsonb_build_array(out -> 'stress') else out -> 'stress' end,
        'type', out #> '{stressors,type}'), 'castRoles'));
    end if;
  end if;
  -- LL-9 (b): the prominent tie's tension, a copy by value of the phrasing (or the pressure
  -- sentence), takes the current words where it holds the generated ones the DM replaced.
  tension := out #> '{prominentRelationship,tension}';
  if jsonb_typeof(raw -> '_userEdits') = 'object' and jsonb_typeof(tension) = 'string' then
    foreach ledger_path in array array['prominentRelationship.phrasing', 'pressureSentence'] loop
      rec := raw -> '_userEdits' -> ledger_path;
      if jsonb_typeof(rec) = 'object' and rec -> 'originalValue' = tension then
        now_value := out #> string_to_array(ledger_path, '.');
        if jsonb_typeof(now_value) = 'string' then
          out := jsonb_set(out, '{prominentRelationship,tension}', now_value);
        else
          out := jsonb_set(out, '{prominentRelationship}', (out -> 'prominentRelationship') - 'tension');
        end if;
        exit;
      end if;
    end loop;
  end if;
  -- 272: the pressing line
  if (raw ? 'pressureSentence') and not (public._pressing_line_faced(raw) ? 'pressureSentence') then
    out := out - 'pressureSentence';
  end if;
  return out;
end;
$$;
revoke all on function public._gallery_carry_canonical_words(jsonb, jsonb) from public, anon, authenticated;

-- -- 3. the guard and public order. One text, clause by clause (hiddenHouseClauses.js;
-- the clauses' own words stand in domain/facts/beneathTheWalls.js). `guard`: which of the two texts it is.
create or replace function public._safety_line_faced(line text, guard boolean, beneath boolean, foothold boolean, guild boolean)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  if guard then
    if not beneath then
      line := regexp_replace(line, ' The ((?:(?! The )[^.;:])+) keeps? the gates, but smugglers have ways in beneath the walls\.', ' Everyone comes and goes by the gates, so smugglers have to get past the \1.', 'g');
    end if;
    return line;
  end if;
  if not beneath then
    line := replace(line, ' The guard keeps the gates, but smugglers have ways in beneath the walls.', ' Everyone comes in by the gates, where the guard sees them.');
  end if;
  if not foothold then line := replace(line, 'organized crime has a limited foothold.', 'organized crime has found no foothold.'); end if;
  if not guild then
    line := replace(line, 'The criminals are the government here. The thieves'' guild keeps its own kind of order: ', 'The criminals are the government here. Organized crime keeps its own kind of order: ');
  end if;
  return line;
end;
$$;
revoke all on function public._safety_line_faced(text, boolean, boolean, boolean, boolean) from public, anon, authenticated;

create or replace function public._safety_lines_faced(rec jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  profile jsonb := rec #> '{economicState,safetyProfile}';
  own jsonb := rec #> '{publicProse,ownWords}';
  beneath boolean;
  foothold boolean;
  guild boolean;
  r record;
  now_said text;
begin
  if jsonb_typeof(rec) is distinct from 'object'
     or (jsonb_typeof(profile) is distinct from 'object' and jsonb_typeof(rec #> '{publicProse,blocks}') is distinct from 'object') then return rec; end if;
  -- the houses that stand, as the page's one reader of the roster takes them (institutionRoster.js); `native`: no house of the maker's own
  with standing as (
    select i.v, coalesce(case when jsonb_typeof(i.v -> 'name') = 'string' then i.v ->> 'name' end, '') as name,
           not (coalesce((i.v -> 'isCustom') = 'true'::jsonb, false) or coalesce((i.v -> 'custom') = 'true'::jsonb, false) or coalesce((i.v ->> 'source') = 'custom', false)
                or coalesce(jsonb_typeof(i.v -> 'customDefinitionId') = 'string', false) or coalesce(jsonb_typeof(i.v -> 'customDefinitionCategory') = 'string', false)) as native
      from jsonb_array_elements(case when jsonb_typeof(rec -> 'institutions') = 'array' then rec -> 'institutions' else '[]'::jsonb end) as i(v)
     where jsonb_typeof(i.v) = 'object' and (i.v -> '_worldPulseInactive') is distinct from 'true'::jsonb
       and coalesce(lower(i.v ->> 'status'), '') not in ('ruined', 'removed', 'destroyed', 'remnant'))
  select coalesce(bool_or(s.name ~* 'smuggling (?:network|operation)|underground (?:network|city)'), false),
         coalesce(bool_or((s.native and case when coalesce(s.v ->> 'catalogId', '') <> ''
                                             then (s.v ->> 'catalogId') in ('local_fence', 'fence_word_of_mouth', 'street_gang', 'multiple_criminal_factions', 'thieves_guild_chapter', 'thieves_guild_powerful')
                                             else s.name ~* 'thieves|criminal|gang|smuggler|fence' end)
                          or (s.native and s.name ~* 'thieves'' guild|black market|smuggling|assassins|street gang|front business|gambling den|underground city|multiple criminal')
                          or s.name ~* 'gambl'), false),
         coalesce(bool_or(s.native and lower(btrim(s.name)) in ('thieves'' guild chapter', 'thieves'' guild (powerful)')), false)
    into beneath, foothold, guild from standing as s;
  for r in select p.path, p.guard from (values
      (array['economicState', 'safetyProfile', 'guardEffectivenessDesc'], true),
      (array['economicState', 'safetyProfile', 'safetyDesc'], false)) as p(path, guard)
    union all
    select array['publicProse', 'blocks', b.site, e.key, 'field'], b.guard
      from (values ('defense:posture', true), ('defense:state', false)) as b(site, guard)
     cross join lateral jsonb_object_keys(case when jsonb_typeof(rec #> array['publicProse', 'blocks', b.site]) = 'object' then rec #> array['publicProse', 'blocks', b.site] else '{}'::jsonb end) as e(key) loop
    continue when jsonb_typeof(rec #> r.path) is distinct from 'string' or coalesce((own -> case when r.guard then 'guardEffectivenessDesc' else 'safetyDesc' end) = 'true'::jsonb, false);
    now_said := public._safety_line_faced(rec #>> r.path, r.guard, beneath, foothold, guild);
    if now_said is distinct from (rec #>> r.path) then rec := jsonb_set(rec, r.path, to_jsonb(now_said)); end if;
  end loop;
  return rec;
end;
$$;
revoke all on function public._safety_lines_faced(jsonb) from public, anon, authenticated;

-- the cut every road runs (264's body), and after it the two
create or replace function public._closed_cards_cut(served jsonb, closed text[], placed boolean)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select public._safety_lines_faced(public._economy_prose_faced(
    public._priced_houses_here(public._closed_notes_cut(public._closed_moves_cut(public._closed_texts_cut(public._closed_cards_cut_as_laid(served, closed, placed), served, closed), served, closed), closed)), -- 264
    closed, placed)); -- 272
$$;
revoke all on function public._closed_cards_cut(jsonb, text[], boolean) from public, anon, authenticated;

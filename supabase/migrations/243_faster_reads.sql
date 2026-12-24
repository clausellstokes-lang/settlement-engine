-- ----------------------------------------------------------------------------
-- 243_faster_reads.sql
--
-- A SHARED SETTLEMENT IS READ WITH LESS WORK, AND ANSWERS THE SAME (the twenty-fifth chair's order of 2026-12-22). Joins after 242.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 242.
--
--   The small helpers a read calls again and again give the same answers with fewer calls and fewer steps:
--     1. a letter's fold, a name's slug, a card's id, the first true value, the mask of words;
--     2. a house's kinds: the catalogue's names are read once for a list of houses (_houses_run_names, new, for no client role);
--     3. the ledger's bare facts, the public record's walk, the people beside the maker's entries: a part with nothing to take is itself;
--     4. the one rule over the maker's hides: a card whose text holds nothing the mask looks for keeps its id;
--     5. the cuts of strings, ids and names: a part is asked for once;
--     6. the players' read and the listed read: two inner answers are worked out once a read.
--   Two of them are read without the database's own compiler of queries (jit), on those functions alone.
--   And nobody's age is served (2026-12-24): a person's `physical` leaves without its `age` on every road, the whole share and a person
--   the maker reveals included (_gallery_sanitize_public_json, _gallery_apply_member_overrides; the page's half is
--   src/domain/people/ageStaysHere.js). Beside that,
--   no answer, signature, grant, search path, table, column or stored row changes. Each body is its last one on the chain, its own
--   lines marked 243.
--
-- @rollback: restate each function from the file named beside its section; drop function public._houses_run_names(jsonb, boolean),
--   public._gallery_fold_near(text).
-- ----------------------------------------------------------------------------

-- -- 1. a letter folded, near at hand: new; the table stays _gallery_fold_case (217) ---------------------
create or replace function public._gallery_fold_near(t text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  odd text;
begin
  -- _gallery_fold_case's answer, letter for letter: the 26 capital letters of Basic Latin folded by the server's own lower case; of
  -- the characters past it, only those the text holds are put to the table (none of the blocks named here holds one the table folds)
  if t ~ '[^\x01-\x7f\u00a0-\u00bf\u00d7\u00df-\u00ff\u2010-\u2027\u2190-\u21ff\u2700-\u27ff]' then
    odd := (select string_agg(distinct m.c[1], '') from regexp_matches(t, '[^\x01-\x7f]', 'g') as m(c));
    return translate(lower(t collate "C"), odd, public._gallery_fold_case(odd));
  end if;
  return lower(t collate "C");
end;
$$;
revoke all on function public._gallery_fold_near(text) from public, anon, authenticated;

-- -- 2. a name's slug and its stable part: 217's bodies --------------------------------------------------
create or replace function public._gallery_entity_slug(t text)
returns text
language plpgsql
immutable
strict
set search_path = public, pg_temp
as $$
begin
  -- dossier/entityLinks.js :: slugifyEntity's text, character for character: JavaScript's lower case reaches Basic Latin
  -- from two characters only (U+0130 to i and U+0307, U+212A to k), so the rest is Basic Latin's own lower case
  return coalesce(nullif(left(regexp_replace(regexp_replace(
           lower(replace(replace(coalesce(nullif(t, ''), 'unknown'), U&'\0130', U&'i\0307'), U&'\212A', 'k') collate "C"),
           '[^a-z0-9]+', '-', 'g'), '^-+|-+$', '', 'g'), 80), ''), 'unknown');
end;
$$;

create or replace function public._gallery_stable_part(t text)
returns text
language plpgsql
immutable
strict
set search_path = public, pg_temp
as $$
begin
  -- worldPulse/stablePart.js :: stablePart's text, character for character: _gallery_entity_slug's rule with '_' between
  return coalesce(nullif(left(regexp_replace(regexp_replace(
           lower(replace(replace(coalesce(nullif(t, ''), 'unknown'), U&'\0130', U&'i\0307'), U&'\212A', 'k') collate "C"),
           '[^a-z0-9]+', '_', 'g'), '^_+|_+$', '', 'g'), 80), ''), 'unknown');
end;
$$;

-- -- 3. a card's id and the first true value: 217's bodies -----------------------------------------------
create or replace function public._gallery_veil_card_id(kind text, c jsonb)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v jsonb;
begin
  -- 243: a card that carries its own id, a text that is not empty, is that id in every kind but a power's; every other card, and a
  -- power, is read by the rule as it stood
  if kind in ('npc', 'institution', 'event', 'tension', 'conflict', 'relationship') then
    v := c -> 'id';
    if jsonb_typeof(v) = 'string' and v <> '""'::jsonb then
      return v #>> '{}';
    end if;
    -- a house, an event or a tension without an id (nor a house's `refId`), its name a text that is not empty: that name, by the same rule
    if v is null and jsonb_typeof(c -> 'name') = 'string' and (c -> 'name') <> '""'::jsonb then
      if kind = 'institution' and (c -> 'refId') is null then
        return public._gallery_entity_slug(c ->> 'name');
      elsif kind in ('event', 'tension') then
        return kind || '.' || public._gallery_entity_slug(c ->> 'name');
      end if;
    end if;
  elsif kind = 'faction' and jsonb_typeof(c -> 'faction') = 'string' and (c -> 'faction') <> '""'::jsonb then
    return 'faction.' || lower(btrim(regexp_replace(c ->> 'faction', '[^a-zA-Z0-9]+', '_', 'g'), '_') collate "C");
  end if;
  return (
    -- the id the page gives a card of the kind (galleryVeil.js :: CARD_KINDS[kind].idOf, and the functions it calls); (16;
    -- SERVER-VEIL 20, R4) an event without an id or a name by the page's key of its whole value
    select case kind
      when 'npc' then coalesce(nullif(case when coalesce(c -> 'id', 'null'::jsonb) <> 'null'::jsonb then public._gallery_js_text(c -> 'id') else '' end, ''),
                               'npc.' || lower(btrim(regexp_replace(coalesce(public._gallery_js_text(public._gallery_js_or(c, array['name'])), ''),
                                                                    '[^a-zA-Z0-9]+', '_', 'g'), '_') collate "C"))
      when 'institution' then coalesce(public._gallery_js_text(public._gallery_js_or(c, array['id', 'refId'])),
                                       public._gallery_entity_slug(coalesce(public._gallery_js_text(public._gallery_js_or(c, array['name', 'label'])), 'institution')))
      when 'faction' then coalesce(
        'faction.' || lower(btrim(regexp_replace(nullif(coalesce(case when jsonb_typeof(c -> 'faction') = 'string' then nullif(c ->> 'faction', '') end,
                                                                 case when jsonb_typeof(c -> 'name') = 'string' then c ->> 'name' end), ''),
                                                 '[^a-zA-Z0-9]+', '_', 'g'), '_') collate "C"),
        nullif(case when jsonb_typeof(c -> 'id') = 'string' then c ->> 'id' end, ''),
        'faction.' || public._gallery_entity_slug(case jsonb_typeof(c -> 'name') when 'array' then public._gallery_js_text(c -> 'name', '-') else '' end))
      when 'event' then coalesce(nullif(case when jsonb_typeof(c -> 'id') = 'string' then c ->> 'id' end, ''),
                                 'event.' || public._gallery_entity_slug(public._gallery_js_text(public._gallery_js_or(c, array['name', 'title', 'label']))),
                                 public._gallery_event_legacy_id(c))
      else coalesce(nullif(case when jsonb_typeof(c -> 'id') = 'string' then c ->> 'id' end, ''),
        kind || '.' || public._gallery_entity_slug((
          select coalesce(string_agg(x, '-' order by ord), '')
            from unnest(case kind
                          when 'tension' then array[public._gallery_js_or(c, array['name', 'title', 'type'])]
                          when 'conflict' then array[c -> 'parties', c -> 'issue']
                          when 'relationship' then array[public._gallery_js_or(c, array['from', 'npc1Name']), public._gallery_js_or(c, array['to', 'npc2Name']), c -> 'type']
                        end) with ordinality as u(p, ord)
           cross join lateral (values (case jsonb_typeof(p) when 'array' then public._gallery_js_text(p, '-') when 'string' then p #>> '{}' else '' end)) as v(x)
           where x <> '')))
    end
    where kind in ('npc', 'institution', 'faction', 'event', 'tension', 'conflict', 'relationship'));
end;
$$;

create or replace function public._gallery_js_or(c jsonb, keys text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  k text;
  v jsonb;
begin
  -- the first of the keys whose value JavaScript reads as true (c[a] || c[b] || ...); null where none is; (SERVER-VEIL 24, D5)
  -- a number's truth is its double's, as the page parses it (a decimal that reads as zero is false)
  foreach k in array coalesce(keys, '{}'::text[]) loop
    v := c -> k;
    continue when v is null or v in ('null'::jsonb, 'false'::jsonb, '""'::jsonb);
    continue when jsonb_typeof(v) = 'number' and public._gallery_js_number_text((v #>> '{}')::numeric) = '0';
    return v;
  end loop;
  return null;
end;
$$;

-- -- 4. the mask of words: 232's body --------------------------------------------------------------------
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
  -- 243: Basic Latin's capital letters by the server's own lower case; a text that holds a letter the table may fold, by the table
  hay := case when t ~ '[^\x01-\x7f\u00a0-\u00bf\u00d7\u00df-\u00ff\u2010-\u2027\u2190-\u21ff\u2700-\u27ff]' then public._gallery_fold_case(t) else lower(t collate "C") end;
  -- 243: a text that holds none of the names is answered at once; the names are put in their order for a text that holds one
  foreach nm in array names loop
    needle := replace(nm, mark, '');
    needle := case when needle ~ '[^\x01-\x7f\u00a0-\u00bf\u00d7\u00df-\u00ff\u2010-\u2027\u2190-\u21ff\u2700-\u27ff]' then public._gallery_fold_case(needle) else lower(needle collate "C") end;
    pos := case when needle <> '' then strpos(hay, needle) end;
    exit when pos > 0;
  end loop;
  if pos is null or pos = 0 then
    return t;
  end if;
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

-- -- 5. the ledger's bare facts: 204's body --------------------------------------------------------------
create or replace function public._gallery_bare_user_edits(value jsonb, bare boolean default true)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  key text;
  child jsonb;
  out jsonb;
  kept jsonb;
  ledger jsonb;
begin
  if value is null then
    return null;
  end if;
  -- 243: a part that holds no ledger is itself: every step below takes a ledger's words alone
  if strpos(value::text, '_userEdits') = 0 then
    return value;
  end if;
  if jsonb_typeof(value) = 'array' then
    select coalesce(jsonb_agg(public._gallery_bare_user_edits(e, bare) order by o), '[]'::jsonb)
      into out from jsonb_array_elements(value) with ordinality as t(e, o);
    return out;
  end if;
  if jsonb_typeof(value) <> 'object' then
    return value;
  end if;
  out := '{}'::jsonb;
  for key, child in select * from jsonb_each(value) loop
    if key = '_userEdits' then
      continue;
    end if;
    out := out || jsonb_build_object(key, case when jsonb_typeof(child) in ('object', 'array') then public._gallery_bare_user_edits(child, bare) else child end);
  end loop;
  if value ? '_userEdits' then
    ledger := value -> '_userEdits';
    kept := '{}'::jsonb;
    if jsonb_typeof(ledger) = 'object' then
      for key, child in select * from jsonb_each(ledger) loop
        if key <> '' and (out #> string_to_array(key, '.')) is not null then
          kept := kept || jsonb_build_object(key, case when bare then '{}'::jsonb else child end);
        end if;
      end loop;
    end if;
    if kept = '{}'::jsonb then
      out := out - '_authored';
    else
      out := out || jsonb_build_object('_userEdits', kept);
    end if;
  end if;
  return out;
end;
$$;

-- -- 6. the kinds a house runs: 225's rule, read once for a list of houses -------------------------------
create or replace function public._houses_run_names(houses jsonb, closed boolean)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  -- the rule of _house_runs, each house once and the catalogue once: every name by which one of the houses may run a pattern
  with h as (
    select i.v, jsonb_typeof(i.v -> 'catalogId') as t, case when jsonb_typeof(i.v -> 'name') = 'string' then i.v ->> 'name' else '' end as nm
      from jsonb_array_elements(case when jsonb_typeof(houses) = 'array' then houses else '[]'::jsonb end) as i(v)
     where jsonb_typeof(i.v) = 'object'
  ), k as (
    select h.v, h.t, h.nm, case h.t when 'string' then (h.v ->> 'catalogId') <> '' when 'number' then (h.v ->> 'catalogId')::numeric <> 0
                                    when 'boolean' then (h.v -> 'catalogId') = 'true'::jsonb when 'object' then true when 'array' then true else false end as stamped
      from h
  )
  select coalesce(array_agg(distinct x.n), '{}'::text[])
    from (select c.name as n from k join public._catalog_names() as c on c.id = k.v ->> 'catalogId' where k.stamped and k.t = 'string'
          union all
          select s.sp from k cross join lateral unnest(public._crime_house_spellings(k.v)) as s(sp) where k.stamped and closed
          union all
          select k.nm from k where closed or not k.stamped and not public._custom_house(k.v)) as x;
$$;
revoke all on function public._houses_run_names(jsonb, boolean) from public, anon, authenticated;

create or replace function public._house_runs(h jsonb, pattern text, closed boolean)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  -- 243: over the names _houses_run_names gives of the one house
  select exists (select 1 from unnest(public._houses_run_names(jsonb_build_array(h), closed)) as n(name) where public._runs_pattern(n.name, pattern));
$$;

-- -- 7. the closed houses cut: 225's body ----------------------------------------------------------------
create or replace function public._closed_houses_cut(served jsonb, names text[], spellings text[] default '{}', power_closed boolean default false,
                                                    closed_houses jsonb default '[]'::jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
set jit = off
as $$
declare
  es jsonb := served -> 'economicState';
  p text[];
  inst jsonb;
  f record;
  gone text[] := '{}';
  open_crime boolean;
  quarter boolean;
  houses boolean := cardinality(names) > 0 or cardinality(spellings) > 0;
  shut text[]; -- 243: every name by which a closed house may run a pattern, read once
  open text[]; -- 243: and every name by which a house the same read sends may
begin
  if not houses and not power_closed then
    return served;
  end if;
  if jsonb_typeof(es) is distinct from 'object' then
    return public._closed_names_cut(served, names);
  end if;
  -- (the chair's message of 20:44 UTC, the running chains, (a); THE JOIN AS THE ENGINE'S, the chair's find of 22:33 UTC, A1) a house
  -- runs a chain's pattern as the engine joins them (processorMatch.js :: institutionMatchesProcessor; _runs_pattern): a chain whose
  -- patterns a closed house runs and no house the same read sends runs leaves; one an open house also runs stays
  if houses and jsonb_typeof(es -> 'activeChains') = 'array' then
    shut := names || public._houses_run_names(closed_houses, true);
    open := public._houses_run_names(served -> 'institutions', false);
    es := jsonb_set(es, '{activeChains}', (
      select coalesce(jsonb_agg(c.v order by c.n), '[]'::jsonb)
        from jsonb_array_elements(es -> 'activeChains') with ordinality as c(v, n)
       where not (jsonb_typeof(c.v) = 'object' and jsonb_typeof(c.v -> 'processingInstitutions') = 'array'
                  and exists (select 1 from jsonb_array_elements(c.v -> 'processingInstitutions') as x(v)
                               where jsonb_typeof(x.v) = 'string'
                                 and exists (select 1 from unnest(shut) as nm(n) where public._runs_pattern(nm.n, x.v #>> '{}')))
                  and not exists (select 1 from jsonb_array_elements(c.v -> 'processingInstitutions') as x(v)
                                   cross join unnest(open) as nm(n)
                                   where jsonb_typeof(x.v) = 'string' and public._runs_pattern(nm.n, x.v #>> '{}')))));
    -- (A2) in a chain that stays, a pattern a closed house runs and no open house runs leaves its list; a pattern no closed house
    -- runs is not touched
    es := jsonb_set(es, '{activeChains}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(c.v) = 'object' and jsonb_typeof(c.v -> 'processingInstitutions') = 'array'
                                     then jsonb_set(c.v, '{processingInstitutions}', (
                                            select coalesce(jsonb_agg(x.v order by x.n), '[]'::jsonb)
                                              from jsonb_array_elements(c.v -> 'processingInstitutions') with ordinality as x(v, n)
                                             where not (jsonb_typeof(x.v) = 'string'
                                                        and exists (select 1 from unnest(shut) as nm(n) where public._runs_pattern(nm.n, x.v #>> '{}'))
                                                        and not exists (select 1 from unnest(open) as nm(n) where public._runs_pattern(nm.n, x.v #>> '{}')))))
                                     else c.v end order by c.n), '[]'::jsonb)
        from jsonb_array_elements(es -> 'activeChains') with ordinality as c(v, n)));
    -- a chain named for a closed house leaves
    es := jsonb_set(es, '{activeChains}', (
      select coalesce(jsonb_agg(c.v order by c.n), '[]'::jsonb)
        from jsonb_array_elements(es -> 'activeChains') with ordinality as c(v, n)
       where not (jsonb_typeof(c.v) = 'object'
                  and lower(coalesce(case when jsonb_typeof(c.v -> 'label') = 'string' then c.v ->> 'label' end, '')) = any(names))));
  end if;
  -- in the economy, the closed houses' other spellings leave too (the safety list's labels, a catalogue name)
  es := public._closed_names_cut(es, names || spellings);
  -- (the chair's ruling A by message, 16:30 UTC on 2026-12-18) the criminal income row, where it is sent, keeps its figure and
  -- reads the words the engine gives over the labels left in the safety list (economicState.js; domain/criminalIncome.js)
  if houses and jsonb_typeof(es -> 'incomeSources') = 'array' then
    es := jsonb_set(es, '{incomeSources}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(r.v) = 'object' and (r.v -> 'isCriminal') = 'true'::jsonb
                                      and (r.v ->> 'source') in ('Criminal Syndicate Revenue', 'Thieves'' Guild Revenue', 'Smuggling Network Revenue',
                                                                 'Shadow Economy (untaxed)', 'Black Market Revenue')
                                     then r.v || public._closed_income_words(
                                            array(select lower(x #>> '{}')
                                                    from jsonb_array_elements(case when jsonb_typeof(es #> '{safetyProfile,criminalInstitutions}') = 'array'
                                                                                   then es #> '{safetyProfile,criminalInstitutions}' else '[]'::jsonb end) as x
                                                   where jsonb_typeof(x) = 'string'),
                                            case when jsonb_typeof(es #> '{safetyProfile,blackMarketCapture}') = 'number'
                                                 then (es #>> '{safetyProfile,blackMarketCapture}')::numeric end)
                                     else r.v end order by r.n), '[]'::jsonb)
        from jsonb_array_elements(es -> 'incomeSources') with ordinality as r(v, n)));
  end if;
  -- the kinds of crime the institutions' names give (priorityHelpers.js :: getInstitutionNames), read again over the names
  -- left: a kind the closed houses alone gave reads false, as in a town without it
  for p in select array['compound', 'inst'] union all select array['safetyProfile', 'compound', 'inst'] loop
    inst := es #> p;
    continue when not houses or jsonb_typeof(inst) is distinct from 'object';
    for f in select * from (values
        ('hasCriminalInst', array['thieves'' guild', 'black market', 'smuggling', 'assassins', 'street gang', 'front business', 'gambling den', 'underground city', 'multiple criminal']),
        ('hasThievesGuild', array['thieves'' guild chapter', 'thieves'' guild (powerful)']),
        ('hasBlackMarket', array['black market', 'black market bazaar']),
        ('hasSmuggling', array['smuggling network', 'smuggling operation']),
        ('hasGangInfra', array['multiple criminal', 'street gang'])) as v(flag, pats) loop
      if (inst -> f.flag) = 'true'::jsonb
         and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(inst -> 'names') = 'array' then inst -> 'names' else '[]'::jsonb end) as nm(v)
                          cross join unnest(f.pats) as pt(x)
                          where jsonb_typeof(nm.v) = 'string' and position(pt.x in (nm.v #>> '{}')) > 0) then
        inst := jsonb_set(inst, array[f.flag], 'false'::jsonb);
        gone := gone || f.flag;
      end if;
    end loop;
    es := jsonb_set(es, p, inst);
  end loop;
  -- the crime a kind alone gives (safetyProfile.js): smuggling, and a gang's activity
  if jsonb_typeof(es #> '{safetyProfile,crimeTypes}') = 'array' and cardinality(gone) > 0 then
    es := jsonb_set(es, '{safetyProfile,crimeTypes}', (
      select coalesce(jsonb_agg(c.v order by c.n), '[]'::jsonb)
        from jsonb_array_elements(es #> '{safetyProfile,crimeTypes}') with ordinality as c(v, n)
       where not (jsonb_typeof(c.v) = 'object'
                  and ((c.v ->> 'type') = 'Smuggling' and 'hasSmuggling' = any(gone)
                       or (c.v ->> 'type') = 'Street gang activity' and 'hasGangInfra' = any(gone)))));
  end if;
  -- (the chair's ruling by message of 16:02 UTC on 2026-12-18) a line the closed houses alone decide reads as in a town
  -- without them: a house of crime that still stands open keeps the network line; a town keeps its quarter
  open_crime := exists (select 1 from jsonb_array_elements(case when jsonb_typeof(served -> 'institutions') = 'array' then served -> 'institutions' else '[]'::jsonb end) as i(v)
                         where jsonb_typeof(i.v) = 'object'
                           and (lower(coalesce(case when jsonb_typeof(i.v -> 'category') = 'string' then i.v ->> 'category' end, '')) = 'criminal'
                                or lower(coalesce(case when jsonb_typeof(i.v -> 'priorityCategory') = 'string' then i.v ->> 'priorityCategory' end, '')) = 'criminal'
                                or (jsonb_typeof(i.v -> 'tags') = 'array' and (i.v -> 'tags') @> '["criminal"]'::jsonb)))
  -- (the chair's ruling S5 (2) of 19:47 UTC) THE LINE STANDS ON WHAT READERS ARE SENT: a criminal power the same read sends counts,
  -- as the engine's signal reads a seat (crimeSignal.js :: crimeSignalOf); a closed power is sent by its name alone and counts not
               or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(served #> '{powerStructure,factions}') = 'array' then served #> '{powerStructure,factions}' else '[]'::jsonb end
                                                            || case when jsonb_typeof(served -> 'factions') = 'array' then served -> 'factions' else '[]'::jsonb end) as pw(v)
                           where jsonb_typeof(pw.v) = 'object' and (pw.v -> 'category') = '"criminal"'::jsonb);
  quarter := lower(coalesce(case when jsonb_typeof(served -> 'tier') = 'string' then served ->> 'tier' end,
                            served #>> '{config,tier}', served #>> '{config,settType}', '')) in ('town', 'city', 'metropolis');
  -- and every other copy of a closed house's name in the record (a service it offers, a field that names it)
  return public._closed_kinds_cut(public._closed_names_cut(jsonb_set(served, '{economicState}', es), names), gone, quarter, open_crime);
end;
$$;

-- -- 8. the one rule over the maker's hides: 217's body --------------------------------------------------
create or replace function public._gallery_veil_one_rule_at(overrides jsonb, record jsonb, served jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
set jit = off
as $$
declare
  hidden_names text[];
  forms text[]; -- (19b): the names as the mask and the ids' decision read them
  kept text[];
  shown text[];
  same text[];
  cards jsonb;
  moved jsonb;
  trues text[];
  legacy text[];
  out_deltas jsonb;
  gone_keys text[];
  taken_keys jsonb;
  shared jsonb;
  marks text[]; -- 243: what a card's text must hold for its served words to differ from its stored ones
begin
  -- (SERVER-VEIL 17) a key is an address too: overrides that hold neither hides nor a person's key are served as they are
  if jsonb_typeof(overrides) is distinct from 'object' or jsonb_typeof(record) is distinct from 'object'
     or (jsonb_typeof(overrides #> '{$veil,deltas}') is distinct from 'array'
         and not exists (select 1 from jsonb_object_keys(overrides) as k(key) where k.key <> '$veil')) then
    return jsonb_build_object('overrides', overrides, 'at', '{}'::jsonb);
  end if;
  hidden_names := public._gallery_hidden_power_names(record);
  if coalesce(array_length(hidden_names, 1), 0) = 0 then
    return jsonb_build_object('overrides', overrides, 'at', '{}'::jsonb);
  end if;
  forms := public._gallery_door_spelt_names(hidden_names);
  -- the cards the page draws: each card's id as the page mints it from the served record (and from a served frozen copy)
  select coalesce(array_agg(distinct v.kind || ':' || v.id), '{}') into shown
    from (select c.kind, public._gallery_veil_card_id(c.kind, c.card) as id
            from (select * from public._gallery_veil_cards(served)
                  union all select * from public._gallery_veil_cards(overrides #> '{$veil,snapshot}')) as c) as v
   where v.id is not null;
  -- the ids of the entities the record keeps as (6)'s root reads them, before its mask (a row it drops is not read)
  kept := public._gallery_kept_entity_ids(jsonb_build_object(
    'id', record -> 'id', 'name', record -> 'name',
    'npcs', (select jsonb_agg(jsonb_build_object('id', n -> 'id', 'name', n -> 'name') order by ord)
               from jsonb_array_elements(case when jsonb_typeof(record -> 'npcs') = 'array' then record -> 'npcs' else '[]'::jsonb end) with ordinality as t(n, ord)
              where jsonb_typeof(n) = 'object' and (n -> 'covert') is distinct from 'true'::jsonb),
    'powerStructure', case when jsonb_typeof(record -> 'powerStructure') = 'object' and (record #> '{powerStructure,covert}') is distinct from 'true'::jsonb
      then jsonb_build_object('factions', (
        select jsonb_agg(f order by ord)
          from jsonb_array_elements(case when jsonb_typeof(record #> '{powerStructure,factions}') = 'array' then record #> '{powerStructure,factions}' else '[]'::jsonb end) with ordinality as t(f, ord)
         where jsonb_typeof(f) = 'object' and (f -> 'covert') is distinct from 'true'::jsonb and (f -> 'hidden') is distinct from 'true'::jsonb
           and not coalesce(public._gallery_power_name(f) = any(hidden_names), false))) end,
    'neighbourNetwork', (select jsonb_agg(e order by ord)
               from jsonb_array_elements(case when jsonb_typeof(record -> 'neighbourNetwork') = 'array' then record -> 'neighbourNetwork' else '[]'::jsonb end) with ordinality as t(e, ord)
              where jsonb_typeof(e) = 'object' and (e -> 'covert') is distinct from 'true'::jsonb),
    'neighborRelationship', case when jsonb_typeof(record -> 'neighborRelationship') = 'object'
      and (record #> '{neighborRelationship,covert}') is distinct from 'true'::jsonb then record -> 'neighborRelationship' end));
  -- 243: a card whose text holds no token's fence, no name of the mask (folded, as JSON writes it), no part of (10)'s ids and none of
  -- the words (10) looks for is served as it is stored, so its served id is its true id; every other card is worked out below
  marks := array[chr(65535), '⟦', '"institution.', '"faction.', 'faction_capture']
           || array(select distinct x.t from unnest(forms) as u(n)
                     cross join lateral (values (public._gallery_fold_near(substr(to_jsonb(replace(u.n, chr(65535), ''))::text, 2, char_length(to_jsonb(replace(u.n, chr(65535), ''))::text) - 2))),
                                                (public._gallery_stable_part(u.n))) as x(t) where x.t <> '');
  -- each card of the record: its kind, its id as the page mints it from the record as stored (its true id) and from the
  -- card's words as (6)'s root serves them (each string of the card and of a list it holds, its unkept tokens unwrapped,
  -- then masked but at the key `id`; then (10)'s minted ids)
  select coalesce(jsonb_agg(jsonb_build_object('k', c.kind, 't', t.id, 's', case when w.card is null then t.id else public._gallery_veil_card_id(c.kind, w.card) end)), '[]'::jsonb) into cards
    from public._gallery_veil_cards(record) as c
   cross join lateral (values (public._gallery_veil_card_id(c.kind, c.card))) as t(id)
   cross join lateral (values (public._gallery_fold_near(c.card::text))) as f(txt)
   cross join lateral (values (case when exists (select 1 from unnest(marks) as m(x) where strpos(f.txt, m.x) > 0) then public._gallery_unseen_capture_ids((
     select coalesce(jsonb_object_agg(e.key, case jsonb_typeof(e.value)
              when 'string' then to_jsonb(case when e.key = 'id' then public._gallery_unwrap_unkept_refs(e.value #>> '{}', kept)
                                               else public._gallery_mask_text(public._gallery_unwrap_unkept_refs(e.value #>> '{}', kept), forms) end)
              when 'array' then (select coalesce(jsonb_agg(case when jsonb_typeof(el) = 'string'
                                                                then to_jsonb(public._gallery_mask_text(public._gallery_unwrap_unkept_refs(el #>> '{}', kept), forms))
                                                                else el end order by ord), '[]'::jsonb)
                                   from jsonb_array_elements(e.value) with ordinality as a(el, ord))
              else e.value end), '{}'::jsonb)
       from jsonb_each(c.card) as e), forms, c.card) end)) as w(card)
   where t.id is not null;
  select coalesce(array_agg(distinct (x ->> 'k') || ':' || (x ->> 't')), '{}') into same
    from jsonb_array_elements(cards) as x where (x ->> 's') = (x ->> 't');
  -- THE ONE RULE, for every address of a card or of a card's field: an id the page draws stands; an id that is the true id
  -- of a card the page draws under another id takes that id (nothing else of the address moves); an id that is the true id
  -- of a card the served record does not hold leaves the served copy with its whole entry; so does an id of a kind the veil
  -- addresses that names no card of the record (SERVER-VEIL 17, below); any other address stands.
  -- `moved`: each such true id (kind:id) to the id the page draws, or '' where the served record does not hold the card
  -- (a served id that a card of the record bears unchanged names that card, never a card renamed to it)
  select coalesce(jsonb_object_agg(x.kt, coalesce(x.s, '')), '{}'::jsonb) into moved
    from (select c.k || ':' || c.t as kt,
                 min(c.s collate "C") filter (where c.s <> c.t and (c.k || ':' || c.s) = any(shown) and not ((c.k || ':' || c.s) = any(same))) as s
            from jsonb_to_recordset(cards) as c(k text, t text, s text)
           where not ((c.k || ':' || c.t) = any(shown))
           group by c.k, c.t) as x;
  -- (STALE; SERVER-VEIL 17) the true ids of every card of the record: an address of a kind the veil addresses whose id is
  -- neither drawn by the page nor one of these names no card the served copy serves (a hide written before its card was
  -- renamed or removed) and leaves the served copy with its whole entry.
  select coalesce(array_agg(distinct (x ->> 'k') || ':' || (x ->> 't')), '{}') into trues
    from jsonb_array_elements(cards) as x;
  -- (16; SERVER-VEIL 20, R4) NO SERVED ADDRESS IS MINTED FROM A HIDDEN NAME, AND NONE CONFIRMS A GUESS AT ONE: an address of an
  -- event without an id or a name (the page's key of its whole value, of the record, of the served record or of a served
  -- frozen copy) leaves the served copy with its whole entry; (16)'s own function serves what such a hide hid as absent
  select coalesce(array_agg(distinct 'event:' || public._gallery_veil_card_id('event', c.card)), '{}') into legacy
    from (select * from public._gallery_veil_cards(record)
          union all select * from public._gallery_veil_cards(served)
          union all select * from public._gallery_veil_cards(overrides #> '{$veil,snapshot}')) as c
   where c.kind = 'event'
     and not coalesce(jsonb_typeof(c.card -> 'id') = 'string' and (c.card ->> 'id') <> '', false)
     and public._gallery_js_or(c.card, array['name', 'title', 'label']) is null;
  -- (SERVER-VEIL 26, G1) each card under every id the page can draw it under: its true id where that is drawn, and the id
  -- its served words mint where that is drawn; a drawn id is listed where it holds more than one true id, or a true id
  -- that the page also draws as itself
  select coalesce(jsonb_object_agg(z.kx, z.ts), '{}'::jsonb) into shared
    from (select y.k || ':' || y.x as kx, to_jsonb(array_agg(distinct y.t)) as ts
            from (select c.k, c.t, u.x
                    from jsonb_to_recordset(cards) as c(k text, t text, s text)
                   cross join lateral (select c.t as x where (c.k || ':' || c.t) = any(shown)
                                       union select c.s where (c.k || ':' || c.s) = any(shown)) as u) as y
           where y.x is not null and not (y.k = 'event' and (('event:' || y.t) = any(legacy) or ('event:' || y.x) = any(legacy)))
           group by y.k, y.x
          having count(distinct y.t) > 1 or bool_or(y.t <> y.x and (y.k || ':' || y.t) = any(shown))) as z;
  select coalesce(jsonb_agg(case when v.s is null then d
                                 when a.m[3] is null then jsonb_set(d, '{address}', to_jsonb('card:' || a.m[1] || ':' || v.s))
                                 else jsonb_set(d, '{address}', to_jsonb('field:' || a.m[1] || ':' || v.s || ':' || a.m[3])) end order by ord)
                    filter (where v.s is distinct from '' and not g.gone), '[]'::jsonb) into out_deltas
    from jsonb_array_elements(case when jsonb_typeof(overrides #> '{$veil,deltas}') = 'array' then overrides #> '{$veil,deltas}' else '[]'::jsonb end)
         with ordinality as t(d, ord)
   cross join lateral (select case when jsonb_typeof(d) = 'object' and jsonb_typeof(d -> 'address') = 'string'
                                   then coalesce(regexp_match(d ->> 'address', '^card:([^:]+):(.+)$'),
                                                 regexp_match(d ->> 'address', '^field:([^:]+):(.+):([^:]+)$')) end as m) as a
   cross join lateral (select moved ->> (a.m[1] || ':' || a.m[2]) as s) as v
   cross join lateral (select a.m is not null
                              and ((a.m[1] in ('npc', 'institution', 'faction', 'event', 'tension', 'conflict', 'relationship')
                                    and not ((a.m[1] || ':' || a.m[2]) = any(shown))
                                    and not ((a.m[1] || ':' || a.m[2]) = any(trues)))
                                   or (a.m[1] = 'event' and (a.m[1] || ':' || a.m[2]) = any(legacy))) as gone) as g;
  -- (SERVER-VEIL 17, the chair's E-67 point 6 (b)) A KEY IS AN ADDRESS, read by THE ONE RULE (SERVER-VEIL 19, R1): a key
  -- (a person's, every key but the reserved one) the page draws stands; a key whose person the page draws under another
  -- key takes that key (the smallest such key, where the key it would take is not already an entry); every other key
  -- leaves the served copy with its whole entry, a person's of the record that no road serves included; no key is minted
  -- but a key the page draws
  with ks as (
    select k.key, coalesce(moved ->> ('npc:' || k.key), '') as t
      from jsonb_object_keys(overrides) as k(key)
     where k.key <> '$veil' and not (('npc:' || k.key) = any(shown))
  ), mv as (
    select ks.key, ks.t,
           ks.t <> '' and ks.t <> '$veil' and not (overrides ? ks.t)
           and ks.key = min(ks.key collate "C") over (partition by ks.t) as takes
      from ks
  )
  select coalesce(array_agg(mv.key), '{}'), coalesce(jsonb_object_agg(mv.t, overrides -> mv.key) filter (where mv.takes), '{}'::jsonb)
    into gone_keys, taken_keys
    from mv;
  if jsonb_typeof(overrides #> '{$veil,deltas}') = 'array' and out_deltas is distinct from overrides #> '{$veil,deltas}' then
    overrides := jsonb_set(overrides, '{$veil,deltas}', out_deltas);
  end if;
  if cardinality(gone_keys) > 0 then
    overrides := (overrides - gone_keys) || taken_keys;
  end if;
  return jsonb_build_object('overrides', overrides, 'at', shared, 'shown', to_jsonb(shown));
end;
$$;

-- -- 9. the public record's walk: 233's body -------------------------------------------------------------
create or replace function public._gallery_sanitize_public_json(value jsonb, path text[] default '{}')
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  key text;
  child jsonb;
  sanitized jsonb;
  out jsonb;
  is_toplevel boolean;
  is_npc_obj boolean;
  -- 207: the card's veil bit, read once per NPC object
  house_is_object boolean;
  house_is_public boolean;
  -- 207 (second seat): the root pass's two sets, read from the ORIGINAL record
  hidden_names text[];
  veiled_ids text[];
  txt text;
  -- (H; SERVER-VEIL 10): the ids of the entities the served record keeps
  kept_ids text[];
  -- (S5): the record as it stands before the mask, which (10) reads a record's own name in
  unmasked jsonb;
  -- (19b): the names as the mask and the ids' decision read them
  mask_names text[];
  gathered jsonb[]; -- 243: a list's kept parts, laid down once
  -- R5 (2026-11-10): the mask's walk — one string leaf at a time
  leaf_path text[];
  leaf_text text;
  masked text;
  -- ══ PUBLIC TOP-LEVEL ALLOWLIST ══
  -- Character-identical (order-independent) to publicSafe.js PUBLIC_TOPLEVEL_KEYS.
  -- tests/security/gallerySanitizeAllowlist.contract.test.js parses the NET-CURRENT
  -- literal and pins it to the JS twin — the drift pin. (123/128/130/142/189's list;
  -- 206 drops 'factions', the people car's retired NPC grouping; 207 leaves it as 206's.)
  public_toplevel constant text[] := array[
    'activeConditions','arrivalScene','availableServices','coherenceNotes','config',
    'conflicts','crossSettlementConflicts','dailyLife','defenseProfile','economicState',
    'economicViability','generatorVersion','history','id',
    'institutions','interSettlementRelationships','name','neighborRelationship','neighbourNetwork',
    'npcs','population','populationHistory','powerStructure','pressureSentence',
    'prominentRelationship','relationships','resourceAnalysis','schemaVersion','settlementReason',
    'simulationVersion','spatialLayout','stress','stressors','structuralSuggestions',
    'structuralViolations','thesis','tier','publicProse'
  ];
  -- Mirrors src/domain/display/publicSafe.js publicNpc() / NPC_PUBLIC_KEYS (033;
  -- 206 drops 'factionAffiliation','secondaryAffiliation', the people car's retired
  -- per-NPC faction fields).
  npc_allowed constant text[] := array[
    'id','name','role','title','category','personality','physical',
    'presentation','influence'
  ];
  -- 207: THE VEIL BIT. Character-identical to publicSafe.js NPC_HOUSE_KEYS: public on an
  -- NPC object only where its `institution` is an object with `veiled` = JSON false.
  npc_house_keys constant text[] := array['institution','memberships'];
  -- 207: character-identical to publicSafe.js NPC_HOUSE_NAMED_KEYS: stripped on an NPC
  -- object whose `institution` is an object with `veiled` true or absent (fail-closed).
  npc_house_named constant text[] := array['title','role'];
begin
  if value is null then
    return null;
  end if;

  if jsonb_typeof(value) = 'object' then
    -- The settlement ROOT is the only object reached with an empty path.
    is_toplevel := array_length(path, 1) is null;
    -- True when this object must take the NPC field allowlist: a direct element
    -- of an `npcs` array (parent key 'npcs') OR — 189 — a roster member (parent
    -- key 'members' with a 'factions' ancestor anywhere above). 206: the retired
    -- grouping `factions[].members[]` is no longer reached (its top-level key left
    -- the allowlist above); the arm is KEPT for a roster under a deeper 'factions'
    -- ancestor (powerStructure.factions[].members — no generator writes one, a DM
    -- edit or a legacy record may), fail-closed: such a member takes the SAME
    -- public reduction as npcs[].
    is_npc_obj := array_length(path, 1) is not null
              and (path[array_length(path, 1)] = 'npcs'
                   or (path[array_length(path, 1)] = 'members'
                       and 'factions' = any(path)));
    -- COVERT DROP (142, W-DOCTRINE-3 §6): an object explicitly flagged covert:true is
    -- hidden DM state (e.g. a covert corruption impairment on institutions[].impairments
    -- whose description NAMES the corrupted NPC). Drop the WHOLE object — returning null
    -- removes it from both a parent object and a parent array. Stripping only the
    -- `covert` key would leave the naming description exposed. Non-root only (a settlement
    -- root is never covert; the client covert-checks nested objects only). Mirrors
    -- publicSafe.js sanitizePublicValue.
    if not is_toplevel and (value -> 'covert') = 'true'::jsonb then
      return null;
    end if;
    -- 207: THE VEIL BIT, read (never re-derived) on an NPC object. A card with no
    -- institution RECORD — an object of kind 'house' | 'power' naming its house by `key`
    -- (or `name`), as the client's people/cardPowers.js :: cardInstitutionOf reads it — is
    -- a pre-car card, a DM's person or a malformed value, and takes npc_allowed as at 206.
    -- coalesce: an ABSENT `veiled` (or key) reads NULL, and NULL must never pass for public.
    house_is_object := coalesce(
      is_npc_obj
      and jsonb_typeof(value -> 'institution') = 'object'
      and (value -> 'institution' ->> 'kind') in ('house', 'power')
      and coalesce(nullif(value -> 'institution' ->> 'key', ''), nullif(value -> 'institution' ->> 'name', '')) is not null,
      false);
    house_is_public := coalesce(house_is_object and (value -> 'institution' -> 'veiled') = 'false'::jsonb, false);
    out := '{}'::jsonb;
    for key, child in select * from jsonb_each(value) loop
      -- TOP LEVEL: allowlist (fail closed). An unknown/future top-level key is
      -- dropped even if it misses the denylist — the whole point of the flip.
      if is_toplevel and not (key = any(public_toplevel)) then
        continue;
      end if;
      -- DEEPER LEVELS: keep the recursive DM-private denylist (defense-in-depth
      -- for private keys nested inside an allowed subtree). dm/gm use word
      -- boundaries (\m) so they match dmNotes/gm* but NOT landmarks/admin. `seed`
      -- (bare, conservative) + `_config` kill the generation seed / raw config at
      -- ANY depth — critical because `config` is allowlisted at top level, so
      -- config._seed would otherwise ride through (matches 099's denylist). 128:
      -- `latentPantheon` kills the UNREVEALED starting-pantheon channel (Phase 4
      -- premium gate) — config.latentPantheon would otherwise ride through the same
      -- allowlisted `config`. The ACTIVATED embeds carry no such key and stay.
      -- 130: the note token is NARROWED to the genuinely-private note keys
      -- (dossierNotes|tabNotes|\ynotes?\y) so public economics-attribution notes
      -- (magicFoodNote / upstreamNote / storageNote — no \y before "Note") survive,
      -- while dmNotes (\m(dm|gm)) / narrativeNotes (explicit) / a bare notes field
      -- still strip.
      if not is_toplevel and key ~* '(secret|private|\m(dm|gm)|guidance|dossierNotes|tabNotes|\ynotes?\y|plotHook|plot_hooks|hook|compass|chronicle|pinnedNpc|aiData|aiSettlement|aiDailyLife|narrativeNotes|identityMarkers|frictionPoints|connectionsMap|latentPantheon|seed|_config)' then
        continue;
      end if;
      -- 233: a crisis's parts are kept back with the plot hooks, at both of its homes (one entry or a list), the maker's line
      -- of them and its mark included. The client twin: galleryVeil.js GROUPING_REMOVERS 'tab:plot_hooks'.
      if path[1] in ('stress', 'stressors')
         and ((array_length(path, 1) = 1 and key in ('cast', 'castRoles'))
              or (array_length(path, 1) = 2 and path[2] = '_userEdits' and key = 'castRoles')) then
        continue;
      end if;
      -- NPC objects (npcs[] elements AND — 189 — roster members under a 'factions'
      -- ancestor): keep ONLY the public allowlist (033's list less 206's two keys).
      -- 207: the per-row house rule. NPC_HOUSE_KEYS ride only on a public house; a
      -- veiled (or unstamped) house's face loses its title and role too.
      if is_npc_obj and key = any(npc_house_keys) then
        if not house_is_public then
          continue;
        end if;
      elsif is_npc_obj and house_is_object and not house_is_public and key = any(npc_house_named) then
        continue;
      elsif is_npc_obj and not (key = any(npc_allowed)) then
        continue;
      end if;

      -- 243: a value that holds nothing is itself (the last line of this function), and is not asked for
      sanitized := case when jsonb_typeof(child) in ('object', 'array') then public._gallery_sanitize_public_json(child, path || key) else child end;
      -- nobody's age is served (publicSafe.js :: publicNpc alike)
      if is_npc_obj and key = 'physical' and jsonb_typeof(sanitized) = 'object' then
        sanitized := sanitized - 'age';
      end if;
      -- (19; SERVER-VEIL 29) NO READER'S RECORD CARRIES THE POWERS' WANTS: the root keeps `economicState` without them
      if is_toplevel and key = 'economicState' and jsonb_typeof(sanitized) = 'object' then
        sanitized := sanitized - 'factionWants';
      end if;
      -- 207: THE SAME LAW PER ENTRY (the chair's ruling). On a public house, a membership rides only
      -- where its OWN `veiled` is the JSON false; an entry stamped true or not stamped is dropped, and
      -- a `memberships` that is not an array is dropped whole (fail-closed). Order is kept.
      if is_npc_obj and key = 'memberships' then
        if jsonb_typeof(sanitized) is distinct from 'array' then
          continue;
        end if;
        select coalesce(jsonb_agg(entry order by ord), '[]'::jsonb) into sanitized
          from jsonb_array_elements(sanitized) with ordinality as entries(entry, ord)
         where coalesce((entry -> 'veiled') = 'false'::jsonb, false);
      end if;
      if sanitized is not null then
        out := out || jsonb_build_object(key, sanitized);
      end if;
    end loop;
    -- 214 (CLOSE 2, CL-2): 204's carries run HERE, on the projection BEFORE the root pass, so each
    -- compares like with like (a served copy with the record's own unmasked words); the root pass
    -- below then runs over their RESULT: what a carry wrote is masked, withheld or dropped as any
    -- other leaf is. The client twin: publicSafe.js :: toPublicSafe (carryCanonicalWords, then
    -- publicVeilPass).
    -- D-10a (the fifteenth chair's ruling, 2026-12-05): A CARD'S TWO TITLE HOMES FOLLOW A ROLE REWRITE, before the carries
    -- (so before any ledger is bared): where the card's own record (by id, exactly one, as the carries match) holds a role
    -- rewrite whose replaced words are its `title` or its house's title, both homes read the role's current words; a
    -- dual-hat holder's titles (neither is the replaced role) and a title the DM edited are untouched (a ledger entry
    -- that is JSON null reads as unedited). AMEND 2: the record's cards are matched in ONE grouped join, so the cost
    -- grows with the town in a straight line. The client twin: publicSafe.js :: roleTitlesFollowed.
    if is_toplevel and jsonb_typeof(out -> 'npcs') = 'array' then
      out := jsonb_set(out, '{npcs}', (
        select coalesce(jsonb_agg(
                 case when jsonb_typeof(n) = 'object' and jsonb_typeof(n -> 'role') = 'string'
                           and jsonb_typeof(m.r #> '{_userEdits,role,originalValue}') = 'string'
                           and ((m.r -> 'title') = (m.r #> '{_userEdits,role,originalValue}')
                                or (jsonb_typeof(m.r -> 'institution') = 'object' and (m.r #> '{institution,title}') = (m.r #> '{_userEdits,role,originalValue}')))
                      then (case when jsonb_typeof(n -> 'institution') = 'object' and jsonb_typeof(n #> '{institution,title}') = 'string'
                                      and not (jsonb_typeof(m.r -> '_userEdits') = 'object' and coalesce(jsonb_typeof(m.r -> '_userEdits' -> 'institution.title'), 'null') <> 'null')
                                 then jsonb_set(case when jsonb_typeof(n -> 'title') = 'string'
                                                          and not (jsonb_typeof(m.r -> '_userEdits') = 'object' and coalesce(jsonb_typeof(m.r -> '_userEdits' -> 'title'), 'null') <> 'null')
                                                     then jsonb_set(n, '{title}', n -> 'role') else n end,
                                                '{institution,title}', n -> 'role')
                                 else (case when jsonb_typeof(n -> 'title') = 'string'
                                                 and not (jsonb_typeof(m.r -> '_userEdits') = 'object' and coalesce(jsonb_typeof(m.r -> '_userEdits' -> 'title'), 'null') <> 'null')
                                            then jsonb_set(n, '{title}', n -> 'role') else n end) end)
                      else n end
                 order by ord), '[]'::jsonb)
          from jsonb_array_elements(out -> 'npcs') with ordinality as t(n, ord)
          left join (select e -> 'id' as id, min(e::text)::jsonb as r
                       from jsonb_array_elements(case when jsonb_typeof(value -> 'npcs') = 'array' then value -> 'npcs' else '[]'::jsonb end) as raw(e)
                      where jsonb_typeof(e) = 'object' and jsonb_typeof(e -> 'id') = 'string' and (e -> 'id') <> '""'::jsonb
                      group by e -> 'id' having count(*) = 1) as m on m.id = (n -> 'id')));
    end if;
    if is_toplevel then
      out := public._gallery_carry_canonical_words(out, value);
    end if;
    -- 207 (second seat): THE ROOT PASS. The hidden powers' names (each row's own stamped
    -- `hidden`) and the veiled faces' ids (each card's own bit, by the house-record test
    -- above, stamped true or absent), from the ORIGINAL record.
    if is_toplevel then
      -- 217 (SERVER-VEIL): the names by the one helper the log's mask reads (216's, re-created above: each hidden row's
      -- name by _gallery_power_name; an empty name masks nothing), so the record and the log mask the same names
      hidden_names := public._gallery_hidden_power_names(value);
      select coalesce(array_agg(n ->> 'id'), '{}') into veiled_ids
        from jsonb_array_elements(case when jsonb_typeof(value -> 'npcs') = 'array'
                                       then value -> 'npcs' else '[]'::jsonb end) as t(n)
       where jsonb_typeof(n) = 'object'
         and (n ->> 'id') is not null
         and jsonb_typeof(n -> 'institution') = 'object'
         and (n -> 'institution' ->> 'kind') in ('house', 'power')
         and coalesce(nullif(n -> 'institution' ->> 'key', ''), nullif(n -> 'institution' ->> 'name', '')) is not null
         and not coalesce((n -> 'institution' -> 'veiled') = 'false'::jsonb, false);
      -- (20; ROW T): a tie with a withheld end is withheld whole (CL-5, the fifteenth chair's ruling of 2026-12-04, cut its
      -- sentences here); every other tie is served as before
      if coalesce(array_length(veiled_ids, 1), 0) > 0 and jsonb_typeof(out -> 'relationships') = 'array' then
        out := jsonb_set(out, '{relationships}', (
          select coalesce(jsonb_agg(r order by ord), '[]'::jsonb)
            from jsonb_array_elements(out -> 'relationships') with ordinality as t(r, ord)
           where not (jsonb_typeof(r) = 'object'
                      and (coalesce((r ->> 'from') = any(veiled_ids), false) or coalesce((r ->> 'to') = any(veiled_ids), false)))));
      end if;
      -- CL-5b, (20; ROW T): the relationship the page leads with, where it has a withheld end (a veiled face's name), is
      -- withheld whole, as the tie itself is above
      if coalesce(array_length(veiled_ids, 1), 0) > 0 and jsonb_typeof(out -> 'prominentRelationship') = 'object'
         and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(out -> 'npcs') = 'array' then out -> 'npcs' else '[]'::jsonb end) as t(n)
                      where jsonb_typeof(n) = 'object' and (n ->> 'id') = any(veiled_ids) and jsonb_typeof(n -> 'name') = 'string'
                        and ((n -> 'name') = (out -> 'prominentRelationship' -> 'npc1') or (n -> 'name') = (out -> 'prominentRelationship' -> 'npc2'))) then
        out := out - 'prominentRelationship';
      end if;
      -- 208 (ALLEGIANCE-CAR2, J-20): THE HALL'S HOLD IS DM-ONLY. The capture state is derived from the ruling three's
      -- HIDDEN allegiances, so the public page carries none of it: `criminalCaptureState` leaves the power structure,
      -- the governing row's `captureState` seed leaves every power row, and every relation row that carries a
      -- `captureState` or is typed 'corrupted' is DROPPED whole (never re-typed). Character for character the client's
      -- publicSafe.js :: publicVeilPass.
      if jsonb_typeof(out -> 'powerStructure') = 'object' then
        out := jsonb_set(out, '{powerStructure}', (out -> 'powerStructure') - 'criminalCaptureState');
        if jsonb_typeof(out -> 'powerStructure' -> 'factions') = 'array' then
          out := jsonb_set(out, '{powerStructure,factions}', (
            -- D-10b(i): a power the veil classes as veiled (cardVeil.js :: isVeiledPower: hidden, or criminal by its row) is
            -- served without its character word (`modifier`; `modifiers` stays: the page reads the seat's vacancy from it),
            -- and with the presence of its contested niche alone (`contestsNiche` true, never the niche's name)
            select coalesce(jsonb_agg(case when jsonb_typeof(f) <> 'object' then f
                     when coalesce((f -> 'hidden') = 'true'::jsonb, false)
                          or (jsonb_typeof(f -> 'category') = 'string' and lower((f ->> 'category') collate "C") = 'criminal') then -- ASCII folding only, as the client's toLowerCase answers
                       (case when jsonb_typeof(f -> 'contestsNiche') = 'string' and (f ->> 'contestsNiche') <> ''
                             then jsonb_set(f, '{contestsNiche}', 'true'::jsonb) else f end) - array['captureState', 'modifier', 'formerNames']
                     -- 217 (13; SERVER-VEIL 18): a power's earlier names are the veil's own bookkeeping, served on no road
                     else f - array['captureState', 'formerNames'] end order by ord), '[]'::jsonb)
              from jsonb_array_elements(out -> 'powerStructure' -> 'factions') with ordinality as t(f, ord)));
        end if;
        if jsonb_typeof(out -> 'powerStructure' -> 'factionRelationships') = 'array' then
          out := jsonb_set(out, '{powerStructure,factionRelationships}', (
            select coalesce(jsonb_agg(r order by ord), '[]'::jsonb)
              from jsonb_array_elements(out -> 'powerStructure' -> 'factionRelationships') with ordinality as t(r, ord)
             where not coalesce(jsonb_typeof(r) = 'object'
                        and ((r ? 'captureState') or (r ->> 'type') = 'corrupted'), false)));
        end if;
      end if;
      -- the hidden power's own row leaves the powers (another row naming it — a niche contest, a
      -- description — keeps its key and has the name masked below). R5 (2026-11-10): OUTSIDE the
      -- name check, so a row stamped hidden whose `faction` is missing or empty leaves too.
      if jsonb_typeof(out -> 'powerStructure' -> 'factions') = 'array' then
        out := jsonb_set(out, '{powerStructure,factions}', (
          select coalesce(jsonb_agg(f order by ord), '[]'::jsonb)
            from jsonb_array_elements(out -> 'powerStructure' -> 'factions') with ordinality as t(f, ord)
           where not coalesce(jsonb_typeof(f) = 'object'
                      and (coalesce((f -> 'hidden') = 'true'::jsonb, false)
                           or public._gallery_power_name(f) = any(hidden_names)), false))); -- 217 (SERVER-VEIL 2): a row's name by the one rule
      end if;
      -- (H; SERVER-VEIL 10) A SERVED STRING CARRIES NO REFERENCE TO A THING THE SERVED RECORD DOES NOT KEEP: after the rows
      -- the pass drops have left and before the mask, every token (lib/entityRefTokenizer.js's pattern) whose id is not
      -- an id the record keeps (_gallery_kept_entity_ids of the record as served) is rewritten to its display half, in
      -- every string value (_gallery_unwrap_unkept_refs); the display half is then masked as text below. A record with
      -- no token's fence in it reads no ids and walks nothing.
      if strpos(out::text, '⟦') > 0 then
        kept_ids := public._gallery_kept_entity_ids(out);
        for leaf_path, leaf_text in
          with recursive walk(p, v) as (
            select array[]::text[], out
            union all
            select w.p || e.k, e.v
              from walk w
              cross join lateral (
                select o.key as k, o.value as v
                  from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o
                union all
                select (a.ord - 1)::text, a.el
                  from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end)
                       with ordinality as a(el, ord)
              ) as e
          )
          select p, v #>> '{}' from walk where jsonb_typeof(v) = 'string' and strpos(v #>> '{}', '⟦') > 0
        loop
          masked := public._gallery_unwrap_unkept_refs(leaf_text, kept_ids);
          if masked is distinct from leaf_text then
            out := jsonb_set(out, leaf_path, to_jsonb(masked));
          end if;
        end loop;
      end if;
      if coalesce(array_length(hidden_names, 1), 0) > 0 then
        -- every conflict whose parties name a hidden power, at both homes
        foreach key in array array['conflicts', 'powerStructure.conflicts'] loop
          if jsonb_typeof(out #> string_to_array(key, '.')) = 'array' then
            out := jsonb_set(out, string_to_array(key, '.'), (
              select coalesce(jsonb_agg(c order by ord), '[]'::jsonb)
                from jsonb_array_elements(out #> string_to_array(key, '.')) with ordinality as t(c, ord)
               where not coalesce(jsonb_typeof(c) = 'object'
                          and jsonb_typeof(c -> 'parties') = 'array'
                          -- SERVER-VEIL 3 (B0): a party is read as a power's name is (_gallery_power_name)
                          and exists (select 1 from jsonb_array_elements(c -> 'parties') as p(party)
                                       where public._gallery_power_name(jsonb_build_object('faction', p.party)) = any(hidden_names)), false)));
          end if;
        end loop;
        -- the crisis cast's stakes naming a hidden power, at both stress homes (one entry, or an array)
        foreach key in array array['stress', 'stressors'] loop
          if jsonb_typeof(out -> key) = 'object' and jsonb_typeof(out -> key -> 'cast' -> 'stakes') = 'array' then
            out := jsonb_set(out, array[key, 'cast', 'stakes'], (
              select coalesce(jsonb_agg(st order by ord), '[]'::jsonb)
                from jsonb_array_elements(out -> key -> 'cast' -> 'stakes') with ordinality as t(st, ord)
               -- SERVER-VEIL 3 (B0): a stake's power is read as a power's name is (_gallery_power_name)
               where not coalesce(jsonb_typeof(st) = 'object' and public._gallery_power_name(jsonb_build_object('faction', st -> 'factionId')) = any(hidden_names), false)));
          elsif jsonb_typeof(out -> key) = 'array' then
            out := jsonb_set(out, array[key], (
              select coalesce(jsonb_agg(
                       case when jsonb_typeof(e) = 'object' and jsonb_typeof(e -> 'cast' -> 'stakes') = 'array' then
                         jsonb_set(e, '{cast,stakes}', (
                           select coalesce(jsonb_agg(st order by so), '[]'::jsonb)
                             from jsonb_array_elements(e -> 'cast' -> 'stakes') with ordinality as s2(st, so)
                            where not coalesce(jsonb_typeof(st) = 'object' and public._gallery_power_name(jsonb_build_object('faction', st -> 'factionId')) = any(hidden_names), false)))
                       else e end
                       order by eo), '[]'::jsonb)
                from jsonb_array_elements(out -> key) with ordinality as t(e, eo)));
          end if;
        end loop;
        unmasked := out;
        mask_names := public._gallery_door_spelt_names(hidden_names);
        -- last: the name anywhere else a public string VALUE carries it, masked. R5 (2026-11-10): the
        -- document is WALKED — every string leaf, at any depth, by its path — and each leaf is masked
        -- as text and set back as a JSON string; a key is never touched, nor the settlement's own
        -- top-level `name`. (207/207 replaced over the JSON text, which raised on a name matching
        -- text outside a string and rewrote a key equal to a name.)
        for leaf_path, leaf_text in
          with recursive walk(p, v) as (
            select array[]::text[], out
            union all
            select w.p || e.k, e.v
              from walk w
              cross join lateral (
                select o.key as k, o.value as v
                  from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o
                union all
                select (a.ord - 1)::text, a.el
                  from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end)
                       with ordinality as a(el, ord)
              ) as e
          )
          select p, v #>> '{}' from walk
           where jsonb_typeof(v) = 'string' and p is distinct from array['name']
             -- R11 (2026-11-10): an identifier and the prose format tag are never text to mask
             -- (a hidden power named "1" rewrote every id and `publicProse.v`).
             and p[cardinality(p)] is distinct from 'id'
             and p is distinct from array['publicProse', 'v']
        loop
          -- 217 (SERVER-VEIL): each name in ANY LETTER CASE, by the one text mask (_gallery_mask_text)
          masked := public._gallery_mask_text(leaf_text, mask_names);
          if masked is distinct from leaf_text then
            out := jsonb_set(out, leaf_path, to_jsonb(masked));
          end if;
        end loop;
        -- (10): last, a captured hidden power's minted ids (parsed whole) read as an unseen interest's
        out := public._gallery_unseen_capture_ids(out, mask_names, unmasked);
      end if;
    end if;
    -- 214: the ROOT ends in the ledger-leak cure (204's, re-laid over the working line's body):
    -- the carries ran before the root pass (above); every edit ledger is now the bare fact, LAST,
    -- so a ledger entry whose field the pass removed leaves with it (the client's order:
    -- publicSafe.js :: toPublicSafe runs carryCanonicalWords, publicVeilPass, then pruneUserEdits).
    if is_toplevel then
      return public._gallery_bare_user_edits(out, true);
    end if;
    return out;
  end if;

  if jsonb_typeof(value) = 'array' then
    gathered := '{}';
    for child in select jsonb_array_elements(value) loop
      sanitized := case when jsonb_typeof(child) in ('object', 'array') then public._gallery_sanitize_public_json(child, path) else child end; -- 243
      if sanitized is not null then
        gathered := gathered || sanitized;
      end if;
    end loop;
    return to_jsonb(gathered);
  end if;

  return value;
end;
$$;

-- -- 10. five small questions, their bodies as 225, 204 and 214 state them -------------------------------
create or replace function public._crime_house_spellings(h jsonb)
returns text[]
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  return (
  select coalesce(array_agg(distinct x.sp), '{}'::text[])
    from (values ('thieves_guild_chapter', 'thieves'' guild chapter', 'thieves'' guild chapter'),
                 ('thieves_guild_powerful', 'thieves'' guild (powerful)', 'thieves'' guild (powerful)'),
                 ('assassins_guild', 'assassins'' guild', 'assassins'' guild'),
                 ('multiple_criminal_factions', 'multiple criminal factions', 'rival gangs'),
                 ('black_market', 'black market', 'black market'),
                 ('black_market_bazaar', 'black market bazaar', 'black market bazaar'),
                 ('smuggling_operation', 'smuggling operation', 'smuggling operation'),
                 ('smuggling_network', 'smuggling network', 'smuggling network'),
                 ('street_gang', 'street gang', 'street gang'),
                 ('front_businesses', 'front businesses', 'front businesses'),
                 ('underground_city', 'underground city', 'underground city'),
                 ('gambling_den', 'gambling den', 'gambling den'),
                 ('gambling_halls', 'gambling halls', 'gambling halls'),
                 ('gambling_district', 'gambling district', 'gambling district'),
                 ('red_light_district', 'red light district', 'red light district')) as t(id, canon, label)
   cross join lateral (values (t.canon), (t.label)) as x(sp)
   where jsonb_typeof(h) = 'object'
     and case when jsonb_typeof(h -> 'catalogId') = 'string' and (h ->> 'catalogId') <> '' then (h ->> 'catalogId') = t.id
              else lower(coalesce(case when jsonb_typeof(h -> 'name') = 'string' then h ->> 'name' end, '')) = t.canon end);
end;
$$;

create or replace function public._hideable_house(j jsonb)
returns boolean
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  w text;
begin
  -- 243: a house whose text holds none of the words the rule below looks for is no such house
  if jsonb_typeof(j) = 'object' then
    w := lower(j::text);
    if strpos(w, 'criminal') = 0 and strpos(w, 'clandestine') = 0 and strpos(w, 'subterranean') = 0 and strpos(w, 'brokerage') = 0 then
      return false;
    end if;
  end if;
  return (
  select jsonb_typeof(j) = 'object' and (
    coalesce(lower(case when jsonb_typeof(j -> 'category') = 'string' then j ->> 'category' end), '') = 'criminal'
    or coalesce(lower(case when jsonb_typeof(j -> 'priorityCategory') = 'string' then j ->> 'priorityCategory' end), '') = 'criminal'
    or exists (select 1 from (values ('clandestine', 'clandestine'), ('institutionFunction', 'clandestine'), ('subterranean', 'subterranean')) as f(k, v)
                where coalesce(case when jsonb_typeof(j #> array['facets', f.k]) = 'string' and (j #>> array['facets', f.k]) <> ''
                                    then j #>> array['facets', f.k]
                                    else (select substr(t.v #>> '{}', char_length('facet:' || f.k || ':') + 1)
                                            from jsonb_array_elements(case when jsonb_typeof(j -> 'tags') = 'array' then j -> 'tags' else '[]'::jsonb end)
                                                 with ordinality as t(v, n)
                                           where jsonb_typeof(t.v) = 'string' and starts_with(t.v #>> '{}', 'facet:' || f.k || ':')
                                             and char_length(t.v #>> '{}') > char_length('facet:' || f.k || ':')
                                           order by t.n limit 1) end, '') = f.v)
    or (exists (select 1 from jsonb_array_elements(case when jsonb_typeof(j -> 'serviceKeys') = 'array' then j -> 'serviceKeys' else '[]'::jsonb end) as k(v)
                 where (case when jsonb_typeof(k.v) = 'string' then k.v #>> '{}' else coalesce(k.v::text, '') end)
                       in ('info_calibration', 'info_query', 'info_feed', 'info_plant'))
        and jsonb_typeof(j -> 'tags') = 'array'
        and exists (select 1 from jsonb_array_elements(j -> 'tags') as t(v) where jsonb_typeof(t.v) = 'string' and (t.v #>> '{}') = 'brokerage')
        and exists (select 1 from jsonb_array_elements(j -> 'tags') as t(v) where jsonb_typeof(t.v) = 'string' and (t.v #>> '{}') = 'criminal'))));
end;
$$;

create or replace function public._page_house_forms(h jsonb)
returns text[]
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  return (
  select coalesce(array_agg(distinct f.t) filter (where f.t is not null and btrim(f.t) <> ''), '{}'::text[])
    from (select case when jsonb_typeof(h -> 'name') = 'string' and (h ->> 'name') <> '' then h ->> 'name' end as nm,
                 case when jsonb_typeof(h -> 'id') = 'string' and (h ->> 'id') <> '' then h ->> 'id' end as id) as x
   cross join lateral (
     select x.nm as t
     union all
     select btrim(regexp_replace(x.nm, '\s*\((\d[^)]*|high magic|if walled|word of mouth|commercial|powerful|[a-z]+, \d+(st|nd|rd|th) level)\)\s*$', '', 'i'))
     union all
     select unnest(p.forms) from (values ('Access to parish church', array['Access to a house of worship', 'Access to a temple', 'Access to a prayer hall']),
           ('Advanced water infrastructure', array['Stepwells and great tanks', 'Great waterworks', 'Aqueducts', 'Waterworks', 'Aqueducts and cisterns', 'Town wells']),
           ('Airship docking (high magic)', array['Airship docking']),
           ('Ale house', array['Wine house']),
           ('Alehouse', array['Wine house']),
           ('Almshouse', array['Feeding house']),
           ('Annual fair', array['Temple fair']),
           ('Aqueduct or water system', array['Tanks and water channels', 'Water channels and cisterns', 'Aqueduct', 'Conduits and fountains']),
           ('Bakers (5-15)', array['Bakers']),
           ('Bardic college', array['College of music', 'Skalds'' school']),
           ('Barge and river transport company', array['Canoe transport company']),
           ('Barracks', array['Warriors'' hall']),
           ('Black market bazaar', array['Great black market']),
           ('Blacksmiths (3-10)', array['Blacksmiths']),
           ('Brothel (red light district)', array['Brothel (pleasure quarter)', 'Brothel (courtesans'' quarter)', 'Brothel quarter', 'Brothels']),
           ('Burial ground', array['Cremation ground']),
           ('Burial grounds and charnel house', array['Great burial grounds']),
           ('Butchers (3-8)', array['Butchers']),
           ('Caravanserai', array['Merchants'' hostel', 'Merchants'' inn']),
           ('Carpenters (5-15)', array['Carpenters']),
           ('Cartographer''s guild', array['Surveyors'' guild']),
           ('Cartographer''s workshop', array['Surveyor''s workshop']),
           ('Cathedral (10,000+ only)', array['Great temple', 'Great sanctuary']),
           ('Cemetery network', array['Cremation and burial grounds']),
           ('Citadel', array['Castle', 'Acropolis', 'Stronghold', 'Hillfort']),
           ('Citizen militia', array['Village militia']),
           ('City granaries', array['Charity granaries']),
           ('City hall', array['Governor''s palace', 'Great council house', 'Governor''s hall', 'Great council hall', 'Assembly hall']),
           ('City walls and gates', array['Ramparts and gates']),
           ('City-state government', array['Republic', 'Free city council']),
           ('Coaching inn', array['Relay inn']),
           ('Cobbler', array['Sandal-maker']),
           ('Cobbler''s guild', array['Sandal-makers'' guild']),
           ('Colosseum/arena', array['Amphitheatre', 'Great arena']),
           ('Courthouse', array['Judge''s court']),
           ('Craft guilds (100-150+)', array['Craft guilds']),
           ('Craft guilds (30-80)', array['Craft guilds']),
           ('Craft guilds (5-15)', array['Craft guilds']),
           ('Daily markets', array['Daily bazaars']),
           ('Democratic assembly', array['Great assembly', 'People''s assembly', 'Burghers'' assembly', 'Freemen''s assembly', 'Open assembly']),
           ('District markets (5-10)', array['District markets', 'District bazaars']),
           ('Docks/port facilities', array['Docks and wharves', 'Landing and boat sheds']),
           ('Dream parlors (high magic)', array['Dream parlors']),
           ('Druid Circle', array['Grove Circle']),
           ('Dwellings (1-8)', array['Dwellings', 'Longhouses', 'Roundhouses']),
           ('Dwellings (15-100)', array['Dwellings', 'Longhouses', 'Roundhouses']),
           ('Dwellings (5-25)', array['Dwellings', 'Longhouses', 'Roundhouses']),
           ('Fence (word of mouth)', array['Fence']),
           ('Free company hall', array['Mercenary hall']),
           ('Garrison', array['Retinue', 'Warband']),
           ('Gates (if walled)', array['Town gates']),
           ('Gladiatorial school', array['School of arms', 'Wrestling school']),
           ('Graveyard', array['Burning ground', 'Burial mounds']),
           ('Great cathedral', array['Grand temple', 'Grand sanctuary']),
           ('Great library', array['House of knowledge', 'House of books']),
           ('Guild consortium', array['Council of guilds']),
           ('Healer (divine, 1st level)', array['Healer']),
           ('Hedge wizard', array['Village seer']),
           ('Housing (3500+ households)', array['Housing']),
           ('Housing (500-4000 households)', array['Housing']),
           ('Housing (75-650 households)', array['Housing']),
           ('Inn (multiple)', array['Inns', 'Hostels']),
           ('Inns and taverns (district)', array['Inns and wine houses (district)']),
           ('International trade center', array['Office of foreign trade', 'Foreign merchants'' exchange', 'Foreign merchants'' hall', 'Merchants'' house', 'Emporium', 'Merchants'' court', 'Trading hall', 'Strangers'' market']),
           ('Jeweller', array['Goldsmith', 'Silversmith']),
           ('Lord''s appointee', array['County office', 'Emir''s appointee', 'Khan''s appointee', 'Lord''s bailiff', 'Jarl''s appointee']),
           ('Lord''s reeve', array['Lord''s overseer', 'Estate overseer', 'Emir''s overseer', 'Tribute collector', 'Khan''s overseer']),
           ('Lord''s steward', array['Estate steward', 'Emir''s steward', 'Tribute steward', 'Khan''s steward', 'Jarl''s steward']),
           ('Major annual fairs', array['Temple fairs']),
           ('Major monasteries (5-10)', array['Major monasteries', 'Major priests'' schools']),
           ('Market square', array['Forum', 'Agora']),
           ('Massive walls and fortifications', array['Great ramparts']),
           ('Mayor and council', array['Council of ward heads', 'Council of five', 'Magistrates and council', 'Burgomaster and council', 'Chieftain and assembly', 'Council of the kindreds']),
           ('Merchant guilds (15-40)', array['Merchant guilds']),
           ('Merchant guilds (3-8)', array['Merchant guilds']),
           ('Merchant guilds (50-100+)', array['Merchant guilds']),
           ('Message network (high magic)', array['Message network']),
           ('Mills (2-5)', array['Mills']),
           ('Monastery or friary', array['Monastic house', 'Priests'' school']),
           ('Multiple court buildings', array['Chief judges'' courts', 'High courts']),
           ('Multiple courthouses', array['Judges'' courts']),
           ('Multiple criminal factions', array['Rival gangs']),
           ('Multiple garrisons', array['Retinues', 'Warbands']),
           ('Multiple market squares', array['Forums', 'Agoras']),
           ('Multiple monasteries', array['Priests'' schools']),
           ('Multiple water sources', array['Wells and tanks']),
           ('Noble governor', array['Prefecture', 'Sultan''s governor', 'Khan''s governor', 'King''s jarl']),
           ('Opera house', array['Hall of music and dance', 'Hall of music', 'Hall of dance', 'Skalds'' hall', 'Harpers'' hall']),
           ('Palace/government complex', array['Imperial city', 'Palace', 'Palace and chancery', 'Great hall']),
           ('Parish burial grounds', array['Burial grounds', 'Cremation grounds', 'Grave fields', 'Kin burial grounds']),
           ('Parish church', array['House of worship', 'Temple', 'Prayer hall', 'Sacred enclosure']),
           ('Parish churches (10-30)', array['Houses of worship', 'Temples', 'Prayer halls']),
           ('Parish churches (2-5)', array['Houses of worship', 'Temples', 'Prayer halls', 'Sacred enclosures']),
           ('Parish churches (50-100+)', array['Houses of worship', 'Temples', 'Prayer halls', 'Sacred enclosures']),
           ('Printing house', array['Copying house']),
           ('Professional city watch', array['Cohorts of the watch']),
           ('Public bathhouse', array['Sweat bath', 'Public baths', 'Steam bathhouse']),
           ('Red light district', array['Pleasure quarter', 'Courtesans'' quarter', 'Brothel quarter']),
           ('Rookery', array['Message loft']),
           ('Royal seat', array['Palace city', 'Khan''s court', 'Sovereign''s court', 'King''s hall']),
           ('Sawmill (commercial)', array['Sawmill']),
           ('Sewage system', array['Sewers']),
           ('Shepherd collective', array['Common flock', 'Summer pasture']),
           ('Small hospital', array['Healing temple']),
           ('Small prison/stocks', array['Small prison']),
           ('State granary complex', array['Ever-normal granaries', 'Tribute granaries']),
           ('Taverns (5-20)', array['Taverns', 'Wine houses']),
           ('Thieves'' guild (powerful)', array['Thieves'' guild']),
           ('Town council', array['Council of elders', 'Town notables', 'Ward heads'' council', 'Clan council']),
           ('Town hall', array['Governor''s hall', 'Council house', 'Overseer''s hall', 'Council hall', 'Assembly ground', 'Assembly green']),
           ('Town walls', array['Earthen ramparts']),
           ('Travelers'' inn', array['Travelers'' rest house', 'Hostel']),
           ('Traveling hedge wizard', array['Wandering seer']),
           ('Village headman', array['Head of kindred']),
           ('Village reeve', array['Village overseer']),
           ('Wayside inn', array['Wayside rest house', 'Wayside hostel']),
           ('Wayside shrine', array['Wayside cairn', 'Holy well']),
           ('Weekly market', array['Five-day market']),
           ('Workhouse', array['Labour house'])) as p(k, forms)
      where x.nm is not null and (p.k = x.nm or lower(p.k) = lower(x.nm))
     union all
     select btrim(replace(translate(left(l.last, 1), 'abcdefghijklmnopqrstuvwxyz', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') || substr(l.last, 2), '_', ' '))
       from (values (regexp_replace(coalesce(x.id, x.nm), '^.*\.', ''))) as l(last)
      where coalesce(x.id, x.nm) is not null) as f(t));
end;
$$;

create or replace function public._gallery_only_match(list jsonb, key text, want jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  return (
  select case when count(*) = 1 then min(e::text)::jsonb end
  from jsonb_array_elements(case when jsonb_typeof(list) = 'array' then list else '[]'::jsonb end) e
  where jsonb_typeof(want) = 'string' and want <> '""'::jsonb
    and jsonb_typeof(e) = 'object' and e -> key = want);
end;
$$;

-- -- 11. the cuts of strings, ids and names: 225's bodies ------------------------------------------------
create or replace function public._closed_strings_cut(j jsonb, hidden text[], longer text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  s text;
  h text;
  f text;
  p integer;
  q integer;
  hit boolean;
  cover int4range[];
  whole text; -- 243
begin
  if cardinality(hidden) = 0 or j is null then
    return j;
  end if;
  if jsonb_typeof(j) = 'string' then
    s := j #>> '{}';
    if not exists (select 1 from unnest(hidden) as x(t) where position(x.t in s) > 0) then
      return j;
    end if;
    cover := '{}';
    foreach f in array longer loop
      continue when position(f in s) = 0;
      p := 1;
      loop
        q := regexp_instr(s, '(?<![[:alnum:]])' || regexp_replace(f, '([.^$*+?()\[\]{}|\\-])', '\\\1', 'g') || '(?![[:alnum:]])', p);
        exit when q = 0;
        cover := cover || int4range(q, q + char_length(f));
        p := q + 1;
      end loop;
    end loop;
    foreach h in array hidden loop
      continue when position(h in s) = 0;
      p := 1;
      loop
        q := regexp_instr(s, '(?<![[:alnum:]])' || regexp_replace(h, '([.^$*+?()\[\]{}|\\-])', '\\\1', 'g') || '(?![[:alnum:]])', p);
        exit when q = 0;
        if not exists (select 1 from unnest(cover) as c(r) where c.r @> int4range(q, q + char_length(h))) then
          return null; -- withheld whole
        end if;
        p := q + 1;
      end loop;
    end loop;
    return j;
  end if;
  if jsonb_typeof(j) not in ('object', 'array') then
    return j;
  end if;
  whole := j::text; -- 243: written out once, not once a name
  if not exists (select 1 from unnest(hidden) as x(t) where position(x.t in whole) > 0) then
    return j;
  end if;
  -- 243: a fence in each: a part is cut once, though its answer is read twice
  if jsonb_typeof(j) = 'object' then
    return (select coalesce(jsonb_object_agg(e.key, v.v), '{}'::jsonb)
              from jsonb_each(j) as e
             cross join lateral (select public._closed_strings_cut(e.value, hidden, longer) as v offset 0) as v
             where v.v is not null);
  end if;
  return (select coalesce(jsonb_agg(v.v order by x.n), '[]'::jsonb)
            from jsonb_array_elements(j) with ordinality as x(e, n)
           cross join lateral (select public._closed_strings_cut(x.e, hidden, longer) as v offset 0) as v
           where v.v is not null);
end;
$$;

create or replace function public._closed_ids_cut(j jsonb, ids text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  whole text; -- 243: written out once, not once a name
begin
  if cardinality(ids) = 0 or jsonb_typeof(j) not in ('object', 'array') then
    return j;
  end if;
  whole := j::text;
  if not exists (select 1 from unnest(ids) as i where position(i in whole) > 0) then
    return j;
  end if;
  if jsonb_typeof(j) = 'object' then
    return (select coalesce(jsonb_object_agg(e.key, public._closed_ids_cut(e.value, ids)), '{}'::jsonb)
              from jsonb_each(j) as e
             where not (jsonb_typeof(e.value) = 'string' and (e.value #>> '{}') = any(ids)));
  end if;
  return (select coalesce(jsonb_agg(public._closed_ids_cut(x.v, ids) order by x.n), '[]'::jsonb)
            from jsonb_array_elements(j) with ordinality as x(v, n)
           where not (jsonb_typeof(x.v) = 'string' and (x.v #>> '{}') = any(ids)));
end;
$$;

create or replace function public._closed_names_cut(j jsonb, names text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  whole text; -- 243: written out once, not once a name
begin
  if cardinality(names) = 0 or jsonb_typeof(j) not in ('object', 'array') then
    return j;
  end if;
  whole := lower(j::text);
  if not exists (select 1 from unnest(names) as i where position(i in whole) > 0) then
    return j;
  end if;
  if jsonb_typeof(j) = 'object' then
    return (select coalesce(jsonb_object_agg(e.key, public._closed_names_cut(e.value, names)), '{}'::jsonb)
              from jsonb_each(j) as e
             where not (jsonb_typeof(e.value) = 'string' and lower(e.value #>> '{}') = any(names)));
  end if;
  return (select coalesce(jsonb_agg(public._closed_names_cut(x.v, names) order by x.n), '[]'::jsonb)
            from jsonb_array_elements(j) with ordinality as x(v, n)
           where not (jsonb_typeof(x.v) = 'string' and lower(x.v #>> '{}') = any(names)));
end;
$$;

-- -- 12. the people beside the maker's entries: 204's body -----------------------------------------------
create or replace function public._gallery_apply_member_overrides(
  base jsonb,
  dm_full jsonb,
  overrides jsonb,
  settlement_share_dm boolean,
  settlement_importable boolean,
  for_import boolean
) returns jsonb language sql immutable
set search_path = public, pg_temp
as $$
  select case
    when jsonb_typeof(base -> 'npcs') is distinct from 'array' then base
    else jsonb_set(base, '{npcs}', coalesce((
      select jsonb_agg(
        case
          when (
            case when for_import then
              coalesce((overrides -> public._gallery_npc_key(npc) ->> 'revealDm')::boolean, settlement_share_dm)
              and coalesce((overrides -> public._gallery_npc_key(npc) ->> 'allowImport')::boolean, settlement_importable)
            else
              coalesce((overrides -> public._gallery_npc_key(npc) ->> 'revealDm')::boolean, settlement_share_dm)
            end
          )
          then coalesce(
            -- nobody's age is served, on a whole share or a person revealed either (publicSafe.js :: withoutAges alike)
            (select case when jsonb_typeof(x.p -> 'physical') = 'object' then x.p || jsonb_build_object('physical', (x.p -> 'physical') - 'age') else x.p end
              from (select case when settlement_share_dm is true then e else public._gallery_bare_user_edits(e, true) end as p
              from jsonb_array_elements(dm_full -> 'npcs') e
              where public._gallery_npc_key(e) = public._gallery_npc_key(npc) limit 1) as x),
            npc)
          when one.cards is not null then one.cards -> (ord - 1)::integer -- 243
          else public._gallery_sanitize_public_json(jsonb_build_object('npcs', jsonb_build_array(npc))) -> 'npcs' -> 0
        end
        order by ord
      )
      from jsonb_array_elements(base -> 'npcs') with ordinality as t(npc, ord)
      -- 243: every person in one pass, where no card holds what a pass reads beyond the card itself (a reference, a ledger, a covert
      -- part); else each in a pass of its own, as before
      cross join (select case when settlement_share_dm is not true and strpos(w.x, '⟦') = 0 and strpos(w.x, '_userEdits') = 0 and strpos(w.x, 'covert') = 0
                              then public._gallery_sanitize_public_json(jsonb_build_object('npcs', base -> 'npcs')) -> 'npcs' end as cards
                    from (select (base -> 'npcs')::text as x offset 0) as w offset 0) as one
    ), '[]'::jsonb))
  end;
$$;

-- -- 13. the players' read and the listed read (227's bodies) --------------------------------------------
create or replace function public._party_link_served(s public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    -- R8 (the re-review of 2026-11-10): nothing but what HIDES travels. A gallery export in
    -- snapshot mode stores its frozen public copy at $veil.snapshot, and with Reveal DM (or a
    -- revealDm member) that copy is the DM projection; it never leaves on the link. 215: nor do the
    -- copy's time and the gallery page's mode ($veil.at, $veil.mode): the link always serves the
    -- saved row, and its page reads neither.
    -- 217 (10): each address of a maker's hide names a card the page draws, or leaves the served copy (the one rule)
    -- 225 (E1 card by card): no address that reaches readers names a closed card that is not sent
    'gallery_member_overrides', public._closed_addresses_cut(public._gallery_unseen_veil_addresses(
      s.gallery_member_overrides #- '{$veil,snapshot}' #- '{$veil,at}' #- '{$veil,mode}', base.j, fin.j), public._closed_cards(s), fin.j),
    'dossier', fin.j
  )
  from (
    select case
      when s.gallery_share_narrated
        and s.ai_data is not null
        and jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object'
      -- 217 (12): a narrated copy taken before the hide is read with the stored town's hidden powers marked
      then public._gallery_unseen_powers(s.ai_data -> 'aiSettlement', s.data)
      else s.data
    end as j
  ) base
  -- R12 (the re-review of 2026-11-10): the sanitizer runs ONCE per read on the whole document;
  -- its result is both the splice's base and its only source.
  cross join lateral (select public._gallery_sanitize_public_json(base.j) as j offset 0) pub -- 243: a fence
  -- 217 (11): the dossier served, read once
  cross join lateral (select public._gallery_apply_member_overrides(
      pub.j, pub.j,
      s.gallery_member_overrides, false, s.gallery_importable, false
    ) as j offset 0) page -- (SERVER-VEIL 25, F8) a fence: the served record computed once a read, though read twice below
  -- 217 (16; SERVER-VEIL 20, R4): a hide of an event without an id or a name leaves the served record as absent
  -- 225: what the copy's hides or the hides as they stand now hide is not sent (protective changes act at once)
  cross join lateral (select public._shared_veil_whole(public._gallery_veil_fields(page.j, base.j,
      public._gallery_veil_drawn(s.gallery_member_overrides, base.j, page.j, null), false), base.j, base.j, s) as j
    offset 0) whole
  -- 227 (S4, its second part): each closed card at the ids the page draws it by
  cross join lateral (select public._closed_cards(s) as closed offset 0) as k
  -- 227 (S8, S8b, S8b-1): each closed card of the saved town also as the pressed copy holds it
  cross join lateral (select k.closed, k.closed || (
                 with a as (select v.kind, public._gallery_veil_card_id(v.kind, v.card) as id, nullif(btrim(case when jsonb_typeof(v.card -> 'id') in ('string', 'number') then v.card ->> 'id' end), '') as key, v.card
                              from public._gallery_veil_cards(s.shared_copy -> '$now_data') as v(kind, card)),
                      b as (select v.kind, public._gallery_veil_card_id(v.kind, v.card) as id, nullif(btrim(case when jsonb_typeof(v.card -> 'id') in ('string', 'number') then v.card ->> 'id' end), '') as key, v.card
                              from public._gallery_veil_cards(s.data) as v(kind, card)),
                      shut as (select a.kind, a.id, a.key from a where (a.kind || ':' || a.id) = any(k.closed)),
                      -- (S8b-1) a kind is unchanged since the press where the saved town and the copy hold the same cards at the
                      -- same ids (read once a read, and only where a card is closed)
                      changed as (select coalesce(x.kind, y.kind) as kind
                                    from (select a.kind, jsonb_agg(jsonb_build_array(a.id, a.card) order by a.id, a.card::text) as sig
                                            from a where exists (select 1 from shut) group by a.kind) as x
                                    full join (select b.kind, jsonb_agg(jsonb_build_array(b.id, b.card) order by b.id, b.card::text) as sig
                                                 from b where exists (select 1 from shut) group by b.kind) as y on y.kind = x.kind
                                   where x.sig is distinct from y.sig)
                 -- (S8b-1) KEYED: the copy's card of the closed card's stored key, before its own id; KEYLESS (no key, or no card
                 -- of it in the copy): its own id alone where its whole kind is unchanged, else every card of that kind the copy
                 -- holds (it fails closed); never by place
                 select coalesce(array_agg(distinct t.kind || ':' || b.id), '{}'::text[])
                   from shut as t join b on b.kind = t.kind
                  where b.id is not null
                    and case when t.key is not null and exists (select 1 from b as o where o.kind = t.kind and o.key = t.key)
                             then b.key = t.key
                             else t.kind in (select kind from changed) end
                ) as every offset 0) as c
  cross join lateral (
    select coalesce(array(
             select distinct substr(x.d ->> 'address', 6)
               from jsonb_array_elements(case when jsonb_typeof(r.o #> '{overrides,$veil,deltas}') = 'array'
                                              then r.o #> '{overrides,$veil,deltas}' else '[]'::jsonb end) as x(d)
              where jsonb_typeof(x.d -> 'address') = 'string' and (x.d ->> 'address') like 'card:%'
                and not (substr(x.d ->> 'address', 6) = any(c.closed))), '{}'::text[]) as ids
      from (select case when exists (select 1 from unnest(c.every) as y(e) where y.e ~ '^(npc|institution|faction|event|tension|conflict|relationship):.')
                         then public._gallery_veil_one_rule_at(jsonb_build_object('$veil', jsonb_build_object('deltas', (
                     select coalesce(jsonb_agg(jsonb_build_object('address', 'card:' || e, 'hidden', true) order by e), '[]'::jsonb)
                       from unnest(c.every) as e
                      where e ~ '^(npc|institution|faction|event|tension|conflict|relationship):.'))), base.j, whole.j) end as o offset 0) as r -- 243: a fence
    offset 0) as drawn
  -- 226: then the page's door, with no exemption: the players' page takes neither the switch nor an entry's reveal
  cross join lateral (select public._page_door_cut(
      case when cardinality(drawn.ids) > 0
           then public._closed_cards_cut(whole.j, drawn.ids, (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb)
           else whole.j end,
      c.closed, false, '{}'::text[]) as j
    offset 0) fin; -- (17); (18; SERVER-VEIL 24, D2); (SERVER-VEIL 26, G3) a fence: the veil's work done once a read, though read twice above
$$;

create or replace function public._shared_veil_now(served jsonb, stored jsonb, record jsonb, s public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select public._page_door_cut(
           case when cardinality(d.ids) > 0
                then public._closed_cards_cut(w.j, d.ids, (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb)
                else w.j end, s)
    from (select public._shared_veil_whole(served, stored, record, s) as j offset 0) as w
   cross join lateral (select public._closed_cards(s) as closed offset 0) as k
   -- 227 (S8, S8b, S8b-1): each closed card of the saved town also as the pressed copy holds it
   cross join lateral (select k.closed, k.closed || (
                 with a as (select v.kind, public._gallery_veil_card_id(v.kind, v.card) as id, nullif(btrim(case when jsonb_typeof(v.card -> 'id') in ('string', 'number') then v.card ->> 'id' end), '') as key, v.card
                              from public._gallery_veil_cards(s.shared_copy -> '$now_data') as v(kind, card)),
                      b as (select v.kind, public._gallery_veil_card_id(v.kind, v.card) as id, nullif(btrim(case when jsonb_typeof(v.card -> 'id') in ('string', 'number') then v.card ->> 'id' end), '') as key, v.card
                              from public._gallery_veil_cards(s.data) as v(kind, card)),
                      shut as (select a.kind, a.id, a.key from a where (a.kind || ':' || a.id) = any(k.closed)),
                      -- (S8b-1) a kind is unchanged since the press where the saved town and the copy hold the same cards at the
                      -- same ids (read once a read, and only where a card is closed)
                      changed as (select coalesce(x.kind, y.kind) as kind
                                    from (select a.kind, jsonb_agg(jsonb_build_array(a.id, a.card) order by a.id, a.card::text) as sig
                                            from a where exists (select 1 from shut) group by a.kind) as x
                                    full join (select b.kind, jsonb_agg(jsonb_build_array(b.id, b.card) order by b.id, b.card::text) as sig
                                                 from b where exists (select 1 from shut) group by b.kind) as y on y.kind = x.kind
                                   where x.sig is distinct from y.sig)
                 -- (S8b-1) KEYED: the copy's card of the closed card's stored key, before its own id; KEYLESS (no key, or no card
                 -- of it in the copy): its own id alone where its whole kind is unchanged, else every card of that kind the copy
                 -- holds (it fails closed); never by place
                 select coalesce(array_agg(distinct t.kind || ':' || b.id), '{}'::text[])
                   from shut as t join b on b.kind = t.kind
                  where b.id is not null
                    and case when t.key is not null and exists (select 1 from b as o where o.kind = t.kind and o.key = t.key)
                             then b.key = t.key
                             else t.kind in (select kind from changed) end
                ) as every offset 0) as c
   cross join lateral (
     select coalesce(array(
              select distinct substr(x.d ->> 'address', 6)
                from jsonb_array_elements(case when jsonb_typeof(r.o #> '{overrides,$veil,deltas}') = 'array'
                                               then r.o #> '{overrides,$veil,deltas}' else '[]'::jsonb end) as x(d)
               where jsonb_typeof(x.d -> 'address') = 'string' and (x.d ->> 'address') like 'card:%'
                 and not (substr(x.d ->> 'address', 6) = any(c.closed))), '{}'::text[]) as ids
       from (select case when exists (select 1 from unnest(c.every) as y(e) where y.e ~ '^(npc|institution|faction|event|tension|conflict|relationship):.')
                         then public._gallery_veil_one_rule_at(jsonb_build_object('$veil', jsonb_build_object('deltas', (
                      select coalesce(jsonb_agg(jsonb_build_object('address', 'card:' || e, 'hidden', true) order by e), '[]'::jsonb)
                        from unnest(c.every) as e
                       where e ~ '^(npc|institution|faction|event|tension|conflict|relationship):.'))), stored, w.j) end as o offset 0) as r) as d; -- 243: a fence
$$;

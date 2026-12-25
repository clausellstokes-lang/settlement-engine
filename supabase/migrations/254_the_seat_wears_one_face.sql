-- -----------------------------------------------------------------------------
-- 254_the_seat_wears_one_face.sql
--
-- THE SEAT WEARS ONE FACE (GOVERNMENT 3, the plan of the governments, ONE 4). Stands on the chain of 225 to 253.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, before a record that holds a
-- `powerStructure.seat` is served.
--
-- -- WHAT IS GUARANTEED
--   1. Every road a reader has (the Gallery's page, its tile and lists, the private link and its stamp, the import, a shared map's
--      members) serves the reader's face of the settlement, whole. The whole share (the maker's own opening of everything) is served as
--      it stands; the private link never is one.
--   2. The seat of every served record is built from a closed list of keys, and its reasons rest on the rows a reader may weigh.
--   3. A hide stays a hide at the addresses the reader's face is read by: each card of every kind, its fields and each person's entry is
--      closed where the face tells that card, in every record that is sent. The government is a card kind of
--      its own (`card:government:seat`, its fields `description` and `why`); a hide on an old council's card follows the settlement when
--      its record is written in the new shape. Nothing here opens a card.
--
-- -- HOW
--   _reader_face(jsonb, jsonb, boolean) is the browser's src/domain/seat/readerFace.js, the same steps in the same order; the two are compared
--   word for word by tests/security/readersFace.pglite.test.js and readersFaceHides.pglite.test.js. A card is known on the face by a number it
--   carries while the face is laid, and no longer. This file holds no table of governments: the record carries its folk's
--   (`seat.folk`), and a record that carries none takes the plain council of its size.
--   Eight functions keep their bodies, as they stand when this file runs, under a second name (each `..._as_laid`) and are wrapped, so that
--   nothing of another file is restated: _shared_row, _party_link_served, _shared_veil_whole, _shared_veil_frozen, _gallery_tile_of,
--   _gallery_veil_card_id, _gallery_veil_cards, _hides_carried. _gallery_veil_kinds gains the new kind in place.
--   Restated, with the lines marked 254: 228's _eye_press and 253's get_gallery_map.
--   What the town's notes and its history say by a power's share follows the powers the page shows (2026-12-23; the page's half is
--   src/domain/seat/crisisMovesUnsaid.js; the two are compared by tests/security/hiddenPowersUnsaid.pglite.test.js).
--
-- -- THE COST: a read of a settlement gains the look at its seat; where the reader's face differs, the telling of its record, and where a hide
--   names a card, the finding of its cards on the face (about a tenth of the telling).
--
-- @rollback: drop the wrappers and rename each `..._as_laid` back; restate _eye_press from 228 and get_gallery_map from 253; drop every
--   public._reader_face*, public._reader_seat* and public._reader_faced_row function; then write the tiles again as step 9 does. No stored
--   settlement moves either way.
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. the words -----------------------------------------------------------------------------------------------------------
-- A name that is also an ordinary word of a settlement's prose is read by its exact capitals (readerFace.js :: isOrdinaryWord; the
-- list is data/basePowerNames.js :: BASE_POWER_WORDS).
create or replace function public._reader_face_word(name text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  -- 'articled' for a base name that takes "the", 'bare' for one that takes none, 'plain' for the few others, null for any other name
  select case regexp_replace(btrim(coalesce(name, '')), '^the\s+', '', 'i')
           when 'Merchants' then 'articled' when 'Artisans' then 'articled' when 'Military' then 'articled' when 'Mages' then 'articled' when 'Arcane' then 'articled'
           when 'Nobility' then 'articled' when 'Gentry' then 'articled' when 'Manor' then 'articled' when 'Religion' then 'bare'
           when 'Organized Crime' then 'bare' when 'Elders' then 'articled' when 'Officials' then 'articled' when 'Occupiers' then 'articled'
           else case when name ~* '^(?:the )?(?:organi[sz]ed crime|thieves[''\u2019] guild|arcane|elders|officials|occupiers)$' then 'plain' end end;
$$;
revoke all on function public._reader_face_word(text) from public, anon, authenticated;

-- A power's name reads as many (data/people/powerSentenceName.js :: pluralPowerName).
create or replace function public._reader_face_many(name text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when regexp_replace(btrim(coalesce(name, '')), '^the\s+', '', 'i') in ('Merchants', 'Artisans', 'Mages', 'Elders', 'Officials', 'Occupiers') then true
    when public._reader_face_word(name) in ('articled', 'bare') then false
    -- a bought hall's name of birth takes its old name's number; two labels take their prose form's
    when regexp_replace(btrim(coalesce(name, '')), '^the\s+', '', 'i') in ('Council of Notables', 'Council of Syndics') then false
    when btrim(coalesce(name, '')) = 'Third Bloc (Neutrals)' then true
    when btrim(coalesce(name, '')) = 'Military/Guard' then false
    else coalesce(regexp_replace((regexp_match(btrim(regexp_replace(regexp_replace(split_part(btrim(coalesce(name, '')), '/', 1), '\s*\([^)]*\)\s*$', ''), '\s+', ' ', 'g')), '([^\s]+)$'))[1],
                                 '[^A-Za-z'']', '', 'g') ~* '[^s'']s$', false) end;
$$;
revoke all on function public._reader_face_many(text) from public, anon, authenticated;

-- A stored text on the face (readerFace.js :: faceText). `h` is _reader_face_holder's answer; `any_case`: an ordinary word is read in any casing
-- after its "the".
create or replace function public._reader_face_text(t text, h jsonb, any_case boolean default false)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out text := t;
  f jsonb;
  nm text;
  want text;
  exact boolean;
  said boolean; -- a name read after its "the" alone, in any casing
  many boolean;
  word text;
  done text;
  rest text;
  before text;
  after text;
  phrase text;
  art text;
  at integer;
  link text;
  head text;
  verb text[];
  governed boolean; -- the name is no subject of what follows it: the verb there is another's
  agrees constant jsonb := '{"is": "are", "was": "were", "has": "have", "wants": "want", "holds": "hold", "gives": "give", "gains": "gain", "needs": "need", "leaves": "leave", "keeps": "keep", "carries": "carry", "sets": "set", "decides": "decide", "rules": "rule", "sits": "sit", "stands": "stand", "says": "say", "speaks": "speak", "makes": "make", "means": "mean", "looks": "look", "believes": "believe", "suspects": "suspect", "counts": "count", "answers": "answer", "knows": "know", "works": "work", "pays": "pay", "collects": "collect", "tells": "tell", "lives": "live"}';
begin
  if t is null then return t; end if;
  for f in select x from jsonb_array_elements(h -> 'forms') with ordinality as u(x, n) order by n loop
    nm := f ->> 'needle';
    exact := (f -> 'exact') = 'true'::jsonb;
    said := (f -> 'said') = 'true'::jsonb;
    continue when said and not any_case;
    many := (f -> 'many') = 'true'::jsonb;
    want := case when exact then nm else public._gallery_fold_case(nm) end;
    continue when strpos(case when exact then out else public._gallery_fold_case(out) end, want) = 0;
    word := public._reader_face_word(nm);
    phrase := case when many then h ->> 'many' else h ->> 'one' end;
    done := '';
    rest := out;
    loop
      at := strpos(case when exact then rest else public._gallery_fold_case(rest) end, want);
      exit when at = 0;
      before := done || left(rest, at - 1);
      after := substr(rest, at + char_length(nm));
      if (exact or said) and (right(before, 1) ~ '[A-Za-z0-9]' or left(after, 1) ~ '[A-Za-z0-9]' -- a part of a word
                    or after ~ '^(?:[''\u2019]s?)? [A-Z]' -- a part of a longer name
                    -- the ordinary word: at a sentence's head; and in any casing, where no "the" stands before it, or it is another's word (NOT_THE_NAME)
                    -- a house that bears the name of a power that is none of the trade keeps its own (A_HOUSES_WORD)
                    or exact and (h -> 'crime') is distinct from 'true'::jsonb and after ~* '^[''\u2019]s? (?:guild|district|quarter|hall)\y'
                    or exact and word = 'articled' and before ~ '(?:^|[.!?]["\u201d\u2019'')]?\s+)$' and after ~ '^ [a-z]'
                    or said and (before !~ '(?:^|[^A-Za-z])[Tt]he $' or after ~* '^(?:-|[''\u2019]s? (?:guild|district|quarter|hall)\y| (?:who|command|commanders?|decisions?|garrison|campaigns?)\y)'))
         or (exact or said) is not true and after ~* '^(?:er|ess)s?(?![a-z])' -- "the garrison commander" is no Garrison Command
         or exact and not any_case and starts_with(after, '-') then -- "Military-grade", in any town's words
        done := before || substr(rest, at, char_length(nm));
        rest := after;
        continue;
      end if;
      -- a name inside a link: the article stands before the link, and what follows the name follows the link
      link := substring(before from '\u27e6(?:entity|pronoun):[^|\u27e7]+\|$');
      if link is not null then
        before := left(before, char_length(before) - char_length(link));
        if left(after, 1) = U&'\27e7' then link := link || U&'\27e7'; after := substr(after, 2); end if;
      end if;
      art := (regexp_match(before, '(?:^|[^A-Za-z])([Tt])he $'))[1];
      governed := regexp_replace(before, '\y[Tt]he $', '') ~* '(?:[^,] and|\y(?:or|of|with|to|by|from|under|over|for|against|between|than|on|in|above|below|beside))\s$';
      if after ~ '^[''\u2019]' then
        if many and after ~ '^[''\u2019]s(?![A-Za-z])' then after := left(after, 1) || substr(after, 3);
        elsif not many and after !~ '^[''\u2019]s(?![A-Za-z])' then after := left(after, 1) || 's' || substr(after, 2);
        end if;
      end if;
      head := case when art is null then before else left(before, char_length(before) - 4) end
              || case when case when art is null then before ~ '(?:^|[.!?]["\u201d\u2019'')]?\s+|[\u201c"])$' else art = 'T' end then 'T' else 't' end
              || substr(phrase, 2, 3);
      done := head || coalesce(rtrim(link, U&'\27e7'), '') || substr(phrase, 5);
      -- a name that was one and is now many: its verb, and the second verb of the one sentence that has two (agreed)
      if (f -> 'turn') = 'true'::jsonb and not governed then
        verb := regexp_match(after, '^( (?:now |still |already |also |no longer )?)(is|was|has|wants|holds|gives|gains|needs|leaves|keeps|carries|sets|decides|rules|sits|stands|says|speaks|makes|means|looks|believes|suspects|counts|answers|knows|works|pays|collects|tells|lives)\y');
        if verb is not null then after := verb[1] || (agrees ->> verb[2]) || substr(after, char_length(verb[1]) + char_length(verb[2]) + 1); end if;
        after := regexp_replace(after, '^( hold the seat and )collects\y', '\1collect');
      end if;
      rest := case when link like U&'%\27e7' then U&'\27e7' else '' end || after;
    end loop;
    out := done || rest;
  end loop;
  return out;
end;
$$;
revoke all on function public._reader_face_text(text, jsonb, boolean) from public, anon, authenticated;

-- A sentence's title of the one in the seat, told as the folk's: after "the" or a place's name, as it is written, and after its "the" in small letters. A
-- longer name it stands in is another's; and where the government has the same name, the title is the one that stands beside the person's own (titleTold).
create or replace function public._reader_face_titled(t text, h jsonb, who text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  signs constant text := '([][\\.*+?^${}()|])';
  p jsonb;
  before text;
begin
  for p in select x.v from jsonb_array_elements(h -> 'titles') with ordinality as x(v, n) order by x.n loop
    before := case when (h -> 'names') ? (p ->> 0) then regexp_replace(who, signs, '\\\1', 'g') || ', the ' else '(?:(?<![A-Za-z])[Tt]he|[''\u2019]s) ' end;
    t := regexp_replace(t, '(' || before || '(?:Acting )?)' || regexp_replace(p ->> 0, signs, '\\\1', 'g') || '(?![A-Za-z0-9]|(?:[''\u2019]s?)? [A-Z])', '\1' || replace(p ->> 1, '\', '\\'), 'g');
    t := regexp_replace(t, '((?<![A-Za-z])[Tt]he (?:acting )?)' || regexp_replace(lower(p ->> 0), signs, '\\\1', 'g') || '(?![A-Za-z0-9])', '\1' || replace(lower(p ->> 1), '\', '\\'), 'g');
  end loop;
  return t;
end;
$$;
revoke all on function public._reader_face_titled(text, jsonb, text) from public, anon, authenticated;

-- The ids a text's links name, told as the record's are (linksFaced).
create or replace function public._reader_face_links(t text, h jsonb, ids jsonb)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  a_houses text := case when (h -> 'crime') = 'true'::jsonb then '' else '(?!_(?:guild|district|quarter|hall)(?:$|[._:]))' end; -- a house that bears the name keeps its id
  out text := t;
  i text;
  nxt text;
  p text;
begin
  if strpos(t, U&'\27e6') = 0 then return t; end if;
  for i in select distinct x.m[1] from regexp_matches(t, '\u27e6(?:entity|pronoun):([^|\u27e7]+)\|', 'g') as x(m) loop
    nxt := i;
    if ids ? i then
      nxt := ids ->> i;
    elsif i ~ '^(?:npc|faction\.)' then
      foreach p in array public._reader_face_parts(h) loop
        nxt := regexp_replace(nxt, '(^|[._:])' || p || '(?=$|[._:])' || a_houses, '\1' || public._gallery_stable_part(h ->> 'power'), 'g');
      end loop;
    end if;
    if nxt <> i then out := replace(replace(out, U&'\27e6entity:' || i || '|', U&'\27e6entity:' || nxt || '|'), U&'\27e6pronoun:' || i || '|', U&'\27e6pronoun:' || nxt || '|'); end if;
  end loop;
  return out;
end;
$$;
revoke all on function public._reader_face_links(text, jsonb, jsonb) from public, anon, authenticated;

-- The parts of an id that are told anew (idTold).
create or replace function public._reader_face_parts(h jsonb)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select array(select q.p from (select distinct public._gallery_stable_part(x.n) as p from jsonb_array_elements_text(h -> 'names') as x(n)) as q
                where char_length(q.p) >= 3 and q.p <> 'unknown' and q.p <> public._gallery_stable_part(h ->> 'power') order by char_length(q.p) desc, q.p collate "C");
$$;
revoke all on function public._reader_face_parts(jsonb) from public, anon, authenticated;

-- An id's parts told anew, part by part (idTold). `parts`: _reader_face_parts, worked out once by the caller; `slug`: the part the power is told by.
create or replace function public._reader_face_id_told(i text, parts text[], slug text, crime boolean)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  p text;
begin
  foreach p in array parts loop
    i := regexp_replace(i, '(^|[._:])' || p || '(?=$|[._:])' || case when crime then '' else '(?!_(?:guild|district|quarter|hall)(?:$|[._:]))' end, '\1' || slug, 'g'); -- a house that bears the name keeps its id
  end loop;
  return i;
end;
$$;
revoke all on function public._reader_face_id_told(text, text[], text, boolean) from public, anon, authenticated;

-- Whether a whole text is one of the names read here.
create or replace function public._reader_face_named(t text, h jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(x.t <> '' and exists (select 1 from jsonb_array_elements(h -> 'forms') as f(v)
                                         where (f.v -> 'said') is distinct from 'true'::jsonb and case when (f.v -> 'exact') = 'true'::jsonb then x.t = f.v ->> 'needle'
                                                    else public._gallery_fold_case(x.t) = public._gallery_fold_case(f.v ->> 'needle') end), false)
    from (select btrim(coalesce(t, ''), E'\u0009\u000a\u000b\u000c\u000d\u0020\u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u2028\u2029\u202f\u205f\u3000\ufeff') as t) as x;
$$;
revoke all on function public._reader_face_named(text, jsonb) from public, anon, authenticated;

-- A house's line of backing names, part by part, each a name with or without its signed points.
create or replace function public._reader_face_backs(line text, h jsonb)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out text := '';
  c text;
  m text[];
begin
  for c in select x.p[1] from regexp_matches(line, '([^\u00b7\n]+|[\u00b7\n])', 'g') as x(p) loop
    m := regexp_match(c, '^(\s*)(.*?)((?:\s[+-]\d{1,3})?\s*)$');
    out := out || case when m is not null and public._reader_face_named(m[2], h) then m[1] || (h ->> 'power') || m[3] else c end;
  end loop;
  return out;
end;
$$;
revoke all on function public._reader_face_backs(text, jsonb) from public, anon, authenticated;

-- -- 2. the holder ---------------------------------------------------------------------------------------------------------
-- What the reader's face is made from; null where the seat may be read as it stands (readerFace.js ::
-- veiledHolderOf). `held` is the stored settlement beside an older copy of it (a narrated copy).
create or replace function public._reader_face_holder(rec jsonb, held jsonb default null)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  born boolean;
  ps jsonb := rec -> 'powerStructure';
  seat jsonb;
  r jsonb;
  beside jsonb;
  tier text;
  small boolean;
  crime boolean;
  shared boolean := false;
  own text;
  gov text;
  kept jsonb; -- the crisis whose government the face keeps (crisisKept)
  crisis text;
  folk jsonb;
  plain text;
  power text;
  governments text[] := '{}';
  names text[];
  was text; -- what a sentence calls the one in the seat, and what it calls the folk's (titlesOf)
  told text;
  honest boolean;
  by_hand boolean; -- the maker hides the power by their own hand: "the" and its name, an ordinary word, is the name in any casing (faceText)
begin
  if jsonb_typeof(rec) is distinct from 'object' or jsonb_typeof(ps) is distinct from 'object' or jsonb_typeof(ps -> 'factions') is distinct from 'array' then
    return null;
  end if;
  seat := case when jsonb_typeof(ps -> 'seat') = 'object' then ps -> 'seat' end;
  select f.v into r from jsonb_array_elements(ps -> 'factions') with ordinality as f(v, n)
   where jsonb_typeof(f.v) = 'object' and (f.v -> 'isGoverning') = 'true'::jsonb order by f.n limit 1;
  gov := public._gallery_power_name(jsonb_build_object('faction', ps -> 'governingName'));
  if r is null then
    select f.v into r from jsonb_array_elements(ps -> 'factions') with ordinality as f(v, n)
     where jsonb_typeof(f.v) = 'object' and public._gallery_power_name(f.v) <> '' and public._gallery_power_name(f.v) = gov order by f.n limit 1;
  end if;
  if r is null then return null; end if;
  own := public._gallery_power_name(r);
  crime := coalesce(jsonb_typeof(r -> 'category') = 'string' and lower(btrim(r ->> 'category') collate "C") = 'criminal', false)
           or coalesce(jsonb_typeof(seat -> 'kind') = 'string' and lower(btrim(seat ->> 'kind') collate "C") = 'criminal', false);
  if held is not null and held is distinct from rec then
    beside := public._reader_face_holder(held);
    shared := beside is not null and (beside -> 'names') ? own;
  end if;
  if not crime and (r -> 'hidden') is distinct from 'true'::jsonb and not shared then return null; end if;
  tier := coalesce(nullif(case when jsonb_typeof(rec -> 'tier') = 'string' then rec ->> 'tier' end, ''),
                   case when jsonb_typeof(rec #> '{config,tier}') = 'string' then rec #>> '{config,tier}' end, '');
  small := tier in ('thorp', 'hamlet', 'village');
  -- the four plain councils: every other government comes with the record
  plain := case when small then 'Elder Council' when tier = 'city' then 'City Council' when tier = 'metropolis' then 'Grand Council' else 'Town Council' end;
  folk := seat -> 'folk';
  if seat is not null and jsonb_typeof(folk) = 'object' and coalesce(jsonb_typeof(folk -> 'name') = 'string' and btrim(folk ->> 'name') <> '', false)
     and coalesce(jsonb_typeof(folk -> 'way') = 'string' and btrim(folk ->> 'way') <> '', false) then
    folk := jsonb_build_object('way', folk -> 'way',
      'box', case when jsonb_typeof(folk -> 'box') = 'string' and btrim(folk ->> 'box') <> '' then folk -> 'box' else 'null'::jsonb end,
      'name', folk -> 'name',
      'title', case when jsonb_typeof(folk -> 'title') = 'string' and btrim(folk ->> 'title') <> '' then folk -> 'title' else 'null'::jsonb end,
      'first', case when jsonb_typeof(folk -> 'first') = 'string' and btrim(folk ->> 'first') <> '' then folk -> 'first' else 'null'::jsonb end,
      'desc', case when jsonb_typeof(folk -> 'desc') = 'string' and btrim(folk ->> 'desc') <> '' then folk -> 'desc' else 'null'::jsonb end,
      'modifier', case when jsonb_typeof(folk -> 'modifier') = 'string' and btrim(folk ->> 'modifier') <> '' then folk -> 'modifier' else 'null'::jsonb end,
      'modifiers', (select coalesce(jsonb_agg(m.v order by m.n), '[]'::jsonb)
                      from jsonb_array_elements(case when jsonb_typeof(folk -> 'modifiers') = 'array' then folk -> 'modifiers' else '[]'::jsonb end) with ordinality as m(v, n)
                     where jsonb_typeof(m.v) = 'string'),
      'verdicts', coalesce(folk -> 'verdicts', 'null'::jsonb));
  else
    folk := jsonb_build_object('way', 'council', 'box', null, 'name', plain, 'title', null, 'first', null, 'desc', null, 'modifier', null, 'modifiers', '[]'::jsonb, 'verdicts', null);
  end if;
  born := seat is not null and (seat -> 'from') is distinct from '"folded"'::jsonb;
  power := case when seat is null then folk ->> 'name' when small then 'Elders' else 'Officials' end;
  if seat is not null then
    -- one the folk's own government could have: a regent stands over a crown, whoever wears it; a crisis's council is one power's own, and no folk's.
    if jsonb_typeof(seat -> 'crisis') = 'object' and (seat #> '{crisis,kind}') = '"succession_void"'::jsonb and (folk -> 'way') = '"crown"'::jsonb then
      kept := seat -> 'crisis';
    end if;
    crisis := case when jsonb_typeof(kept -> 'government') = 'object' then public._gallery_power_name(jsonb_build_object('faction', kept #> '{government,name}')) else '' end;
    governments := array(select g.n from unnest(array[public._gallery_power_name(jsonb_build_object('faction', seat -> 'name')),
                                                      public._gallery_power_name(jsonb_build_object('faction', ps -> 'government'))]) as g(n) where g.n <> '' and g.n <> crisis);
  end if;
  names := array(select x.n from (
      select u.n, min(u.o) as o from (
        select own as n, 0::bigint as o union all select gov, 1
        union all select public._gallery_power_name(jsonb_build_object('faction', e.v)), 1 + e.n
          from jsonb_array_elements(case when jsonb_typeof(r -> 'formerNames') = 'array' then r -> 'formerNames' else '[]'::jsonb end) with ordinality as e(v, n)
          -- a name another row bears is that row's
         where not exists (select 1 from jsonb_array_elements(ps -> 'factions') as o(v) where jsonb_typeof(o.v) = 'object' and o.v <> r
                              and public._gallery_power_name(o.v) = public._gallery_power_name(jsonb_build_object('faction', e.v)))
        union all select g.n, 1000000 + g.o from unnest(governments) with ordinality as g(n, o)
        union all select b.n, 2000000 + b.o from jsonb_array_elements_text(case when shared then beside -> 'names' else '[]'::jsonb end) with ordinality as b(n, o)) as u
       group by u.n) as x
     where x.n <> '' and x.n <> power and x.n <> folk ->> 'name' order by x.o);
  honest := not (crime or (shared and (beside -> 'crime') = 'true'::jsonb));
  by_hand := coalesce((r -> 'hidden') = 'true'::jsonb, false) or coalesce(shared and (beside #> '{row,hidden}') = 'true'::jsonb, false);
  was := coalesce(case when btrim(public._reader_face_str(seat -> 'title')) <> '' then seat ->> 'title' end, case when btrim(public._reader_face_str(seat -> 'first')) <> '' then seat ->> 'first' end);
  told := coalesce(folk ->> 'title', folk ->> 'first', case when small then 'First Elder' else 'First Councillor' end);
  return jsonb_build_object('row', r, 'seat', seat, 'crisis', kept, 'crime', not honest, 'own', own, 'names', to_jsonb(names), 'folk', folk, 'power', power,
    'titles', case when was <> told then jsonb_build_array(jsonb_build_array(was, told)) else '[]'::jsonb end
              || case when (seat -> 'way') = '"crown"'::jsonb and (folk -> 'way') <> '"crown"'::jsonb then jsonb_build_array(jsonb_build_array('Regent', 'Acting ' || told)) else '[]'::jsonb end,
    'born', born,
    'office', case when born then case when small then 'Elder' when tier in ('city', 'metropolis') then 'Lord Mayor' else 'Mayor' end
                   else coalesce(folk ->> 'title', case when small then 'First Elder' else 'First Councillor' end) end, 'small', small,
    'one', 'the ' || (folk ->> 'name'),
    'many', 'the ' || case when small then 'Elders' else 'Officials' end,
    'forms', (select coalesce(jsonb_agg(jsonb_build_object('needle', q.needle, 'exact', q.exact, 'many', q.many, 'turn', q.many and not q.plural) || case when q.said then '{"said": true}'::jsonb else '{}'::jsonb end order by char_length(q.needle) desc, q.needle collate "C"), '[]'::jsonb)
                from (select distinct on (w.needle) w.needle, w.exact, w.many, w.plural, w.said
                        from unnest(names) with ordinality as n(nm, o)
                       cross join lateral (select n.nm = any(governments) and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(rec -> 'institutions') = 'array' then rec -> 'institutions' else '[]'::jsonb end) as i(v)
                                                          where jsonb_typeof(i.v) = 'object' and jsonb_typeof(i.v -> 'name') = 'string' and (i.v ->> 'name') <> n.nm and public._gallery_fold_case(i.v ->> 'name') = public._gallery_fold_case(n.nm)) as housed) as t -- a house of the town has the government's name in letters of its own: the house keeps it
                       cross join lateral (select t.housed or public._reader_face_word(n.nm) is not null as exact, not (n.nm = any(governments)) and public._reader_face_many(n.nm) as plural,
                                                  -- a government is one; a power of a place born under the law is the folk, who are many
                                                  not (n.nm = any(governments)) and (born or public._reader_face_many(n.nm)) as many) as k
                       cross join lateral (select n.nm as needle, 1 as i
                                           union all select upper(n.nm), 2 where k.exact
                                           -- the people of the power Arcane are the mages
                                           union all select regexp_replace(regexp_replace(public._gallery_fold_case(n.nm), '^the ', ''), '^arcane$', 'mages'), 5 where k.exact and not t.housed and (honest or by_hand)
                                           union all select replace(n.nm, '_', ' '), 3 where not k.exact
                                           union all select replace(l.w, '_', ' '), 4
                                             from (select case when left(p.w, 1) ~ '[a-z]' then upper(left(p.w, 1)) || substr(p.w, 2) else p.w end as w
                                                     from (select reverse(split_part(reverse(n.nm), '.', 1)) as w) as p) as l where not k.exact) as v
                       cross join lateral (select v.needle, k.exact and v.i <> 5 as exact, k.many, k.plural, n.o, v.i, v.i = 5 as said) as w
                       where btrim(w.needle) <> ''
                       order by w.needle, w.o, w.i) as q));
end;
$$;
revoke all on function public._reader_face_holder(jsonb, jsonb) from public, anon, authenticated;

-- The person who holds the seat: the first of the power's roll; null where nobody does.
create or replace function public._reader_face_ruler(rec jsonb, h jsonb)
returns integer
language sql
immutable
set search_path = public, pg_temp
as $$
  select (c.n - 1)::integer
    from jsonb_array_elements(case when jsonb_typeof(rec -> 'npcs') = 'array' then rec -> 'npcs' else '[]'::jsonb end) with ordinality as c(v, n)
   where jsonb_typeof(c.v) = 'object'
     and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(c.v -> 'memberships') = 'array' then c.v -> 'memberships' else '[]'::jsonb end) as m(v)
                  where jsonb_typeof(m.v) = 'object' and (m.v -> 'rank') = '1'::jsonb and jsonb_typeof(m.v -> 'power') = 'string' and public._reader_face_named(m.v ->> 'power', h))
   order by c.n limit 1;
$$;
revoke all on function public._reader_face_ruler(jsonb, jsonb) from public, anon, authenticated;

-- Whether the ruler of a born place stands on the page in the house they live by (keepsHouse).
create or replace function public._reader_face_housed(card jsonb, h jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce((h -> 'born') = 'true'::jsonb and (card #> '{institution,kind}') = '"house"'::jsonb and (card #> '{institution,veiled}') is distinct from 'true'::jsonb
                  and case when (h -> 'grid') = 'true'::jsonb then
                       -- the work a ruler of the folk's comes from (FOLKS_WORK), and no government house of another power (OTHERS_HOUSES)
                       coalesce((card -> 'category') in ('"economy"'::jsonb, '"other"'::jsonb, '"government"'::jsonb), false)
                       and coalesce((card #> '{institution,family}') not in ('"Royal seat"'::jsonb, '"Lord''s steward"'::jsonb, '"Merchant oligarchy"'::jsonb, '"Guild consortium"'::jsonb), true) and not exists (select 1 from unnest(array[card -> 'title', card -> 'role', card #> '{institution,title}']) as w(v) where jsonb_typeof(w.v) = 'string' and w.v #>> '{}' ~* '\yguildmaster\y|\ykingpin\y|\ycrime\y|\ythie(?:f|ves)\y')
                  else ((card -> 'category') = '"government"'::jsonb
                       or regexp_replace(public._gallery_fold_case(case when jsonb_typeof(card -> 'title') = 'string' then card ->> 'title' else '' end), '^the ', '') <> regexp_replace(public._gallery_fold_case(case when jsonb_typeof(card -> 'role') = 'string' then card ->> 'role' else '' end), '^the ', '')) end, false);
$$;
revoke all on function public._reader_face_housed(jsonb, jsonb) from public, anon, authenticated;

-- The title the folk's seat gives the one person who rules (titleGiven): their regent's where the crown is empty; null under a council or an assembly.
create or replace function public._reader_face_given(h jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(case when (h #> '{folk,way}') = '"crown"'::jsonb and jsonb_typeof(h #> '{seat,crisis,government,title}') = 'string' and btrim(h #>> '{seat,crisis,government,title}') <> ''
                       then h #>> '{seat,crisis,government,title}' end, h #>> '{folk,title}');
$$;
revoke all on function public._reader_face_given(jsonb) from public, anon, authenticated;

-- The word on the card of a ruler who comes from no house of the town (seatWord): the title given, or the first's; one born to the folk's crown is what
-- they are among them. Told, so its letters keep their marks (the fold is for comparing).
create or replace function public._reader_face_seat_word(h jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when (h #> '{folk,way}') = '"crown"'::jsonb and (h ->> 'power') = 'Elders' and not coalesce(jsonb_typeof(h #> '{seat,crisis,government,title}') = 'string' and btrim(h #>> '{seat,crisis,government,title}') <> '', false) then 'the eldest'
              else 'the ' || lower(coalesce(public._reader_face_given(h), case when jsonb_typeof(h #> '{seat,folk,first}') = 'string' and btrim(h #>> '{seat,folk,first}') <> '' then h #>> '{seat,folk,first}' end, h ->> 'office')) end;
$$;
revoke all on function public._reader_face_seat_word(jsonb) from public, anon, authenticated;

-- The ruler's role on the face (roleFaced): under the grid's law the title an office gave is the folk's title, and a person's own work stands.
create or replace function public._reader_face_role(card jsonb, h jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when (h -> 'grid') is distinct from 'true'::jsonb then h -> 'office'
              when not public._reader_face_housed(card, h) then to_jsonb(public._reader_face_seat_word(h))
              when jsonb_typeof(card -> 'role') = 'string' and btrim(card ->> 'role') <> '' and coalesce((card -> 'role') = (h #> '{seat,title}') or (card -> 'role') = (h #> '{seat,crisis,government,title}'), false) then
                coalesce(to_jsonb(public._reader_face_given(h)), card -> 'title', 'null'::jsonb)
              else coalesce(card -> 'role', 'null'::jsonb) end;
$$;
revoke all on function public._reader_face_role(jsonb, jsonb) from public, anon, authenticated;

-- The ids the face tells anew; no two become one (idsFaced).
create or replace function public._reader_face_ids(rec jsonb, h jsonb, ruler_id text)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  housed boolean;
  every text[];
  parts text[] := public._reader_face_parts(h);
  -- a house's id is told where its name is: a house of an ordinary word keeps both
  houses text[] := array(select p.v from unnest(parts) with ordinality as p(v, n)
                          where exists (select 1 from jsonb_array_elements_text(h -> 'names') as x(n) where public._reader_face_word(x.n) is null and public._gallery_stable_part(x.n) = p.v) order by p.n);
  slug text := public._gallery_stable_part(h ->> 'power');
  taken text[];
  out jsonb := '{}'::jsonb;
  i text;
  nxt text;
  free text;
  n integer;
begin
  housed := coalesce((select public._reader_face_housed(c.v, h) from jsonb_array_elements(case when jsonb_typeof(rec -> 'npcs') = 'array' then rec -> 'npcs' else '[]'::jsonb end) with ordinality as c(v, n)
                       where jsonb_typeof(c.v) = 'object' and (c.v -> 'id') = to_jsonb(ruler_id) order by c.n limit 1), false);
  every := array(select distinct q.v #>> '{}' from (select jsonb_path_query(rec, 'strict $.**.id') as v union all select jsonb_path_query(rec, 'strict $.**.campaignEventId')) as q
                  where jsonb_typeof(q.v) = 'string' and (q.v #>> '{}') <> '');
  taken := every;
  foreach i in array array(select u.id from unnest(every) as u(id) order by (u.id = ruler_id) desc, u.id collate "C") loop
    if i = ruler_id and not housed then
      nxt := case when (h -> 'grid') = 'true'::jsonb then 'npc_seat' else 'npc_power_' || slug end;
    elsif i ~ '^(?:npc|faction\.)|faction_capture' then
      nxt := public._reader_face_id_told(i, parts, slug, (h -> 'crime') = 'true'::jsonb);
    elsif starts_with(i, 'institution.') then
      nxt := public._reader_face_id_told(i, houses, slug, true);
    else
      nxt := i;
    end if;
    continue when nxt = i;
    free := nxt;
    n := 2;
    while free = any(taken) and strpos(nxt, 'faction_capture') = 0 loop -- two captures of one season, told of one power, bear one id: what closes the one takes both lines
      free := nxt || '_' || n;
      n := n + 1;
    end loop;
    taken := taken || free;
    out := out || jsonb_build_object(i, free);
  end loop;
  -- a person's own tie is named by the person
  return out || coalesce((select jsonb_object_agg(e.i, 'tie_' || (out ->> substr(e.i, 5))) from unnest(every) as e(i)
                           where left(e.i, 4) = 'tie_' and out ? substr(e.i, 5)), '{}'::jsonb);
end;
$$;
revoke all on function public._reader_face_ids(jsonb, jsonb, text) from public, anon, authenticated;

-- Every string of a value on the face (readerFace.js :: faced): a name alone is a key, a name in a sentence is words, an id is told by the map of ids; no object's key is touched. `root`: the value is the record itself.
create or replace function public._reader_face_strings(value jsonb, h jsonb, ids jsonb, root boolean default false)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out jsonb := value;
  p text[];
  k text;
  house boolean;
  any_case boolean;
  t text;
  nxt text;
  needles text[];
begin
  if value is null then return value; end if;
  -- a string with nothing to tell anew is not looked at twice
  needles := array(select distinct public._gallery_fold_case(f.v ->> 'needle') from jsonb_array_elements(h -> 'forms') as f(v));
  for p, k, house, any_case, t in
    with recursive walk(p, k, house, any_case, v) as (
      select array[]::text[], ''::text, false, root, value
      union all
      select w.p || e.i, e.k, e.house, e.any_case, e.v
        from walk w
        cross join lateral (
          select o.key as i, o.key as k, w.house or (w.v -> 'kind') = '"house"'::jsonb is true or o.key in ('institutions', 'goneInstitutions', 'previousGovernments') as house,
                 w.any_case and o.key not in ('availableServices', 'legacyAnnotations', 'publicProse') as any_case, o.value as v -- (ANY_TOWNS_WORDS)
            from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o
           where not (root and w.p = array[]::text[] and o.key = 'name') and not (o.key = 'v' and w.k = 'publicProse')
          union all
          select (a.n - 1)::text, w.k, w.house, w.any_case, a.v
            from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end) with ordinality as a(v, n)) as e)
    select w.p, w.k, w.house, w.any_case, x.t
      from walk w
     cross join lateral (select w.v #>> '{}' as t) as x
     where jsonb_typeof(w.v) = 'string'
       and (ids ? x.t or strpos(x.t, U&'\27e6') > 0 or w.k in ('id', 'campaignEventId') and strpos(x.t, 'faction_capture') > 0 or exists (select 1 from unnest(needles) as n(f)
                                    -- Basic Latin alone folds as lower() does, and sooner
                                    where strpos(case when x.t ~ '[^\x01-\x7f]' then public._gallery_fold_case(x.t) else lower(x.t collate "C") end, n.f) > 0))
  loop
    if ids ? t then
      nxt := ids ->> t;
    elsif k in ('category', 'priorityCategory', 'kind', 'type', 'tier', 'templateType', 'archetypeKey', 'status', 'needLabel') or k = 'label' and t = 'Organized Crime' then
      continue;
    elsif k = 'backs' then
      nxt := public._reader_face_backs(t, h);
    elsif public._reader_face_named(t, h) then
      nxt := case when k = 'factionSource' then h ->> 'power'
                  when house or k = 'institution' then case when public._reader_face_word(btrim(t)) is not null then t else h #>> '{folk,name}' end
                  else h ->> 'power' end;
    elsif k in ('id', 'campaignEventId') then
      continue when strpos(t, 'faction_capture') = 0;
      nxt := public._reader_face_id_told(t, public._reader_face_parts(h), public._gallery_stable_part(h ->> 'power'), (h -> 'crime') = 'true'::jsonb); -- a capture's id the record does not hold (the log's) is told by its parts
    else
      nxt := public._reader_face_text(public._reader_face_links(t, h, ids), h, any_case and not house);
    end if;
    continue when nxt is not distinct from t;
    if p = array[]::text[] then return to_jsonb(nxt); end if;
    out := jsonb_set(out, p, to_jsonb(nxt));
  end loop;
  return out;
end;
$$;
revoke all on function public._reader_face_strings(jsonb, jsonb, jsonb, boolean) from public, anon, authenticated;

-- -- 3. the seat a reader has ------------------------------------------------------------------------------------------------
-- The listed keys of a value that it holds.
create or replace function public._reader_seat_picked(v jsonb, keys text[])
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(v) = 'object' then coalesce((select jsonb_object_agg(e.key, e.value) from jsonb_each(v) as e where e.key = any(keys)), '{}'::jsonb) else v end;
$$;
revoke all on function public._reader_seat_picked(jsonb, text[]) from public, anon, authenticated;

-- A crisis's government as a reader has it (crisisFor); `closed`: its card is closed; `folk` the folk's own government, on the face: a standing ruler's
-- title is the folk's, and so are a regency's verdicts.
create or replace function public._reader_seat_crisis(c jsonb, closed boolean, folk jsonb default null)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(c) = 'object' then
    public._reader_seat_picked(c, case when closed then array['kind'] else array['kind', 'part'] end)
    || case when jsonb_typeof(c -> 'government') = 'object' then jsonb_build_object('government',
         public._reader_seat_picked(c -> 'government', case when closed then array['way', 'name', 'title', 'verdicts']
                                                            else array['way', 'name', 'title', 'desc', 'modifier', 'modifiers', 'verdicts'] end)
         || case when folk is null then '{}'::jsonb
                 when (c -> 'kind') = '"succession_void"'::jsonb then jsonb_build_object('verdicts', folk -> 'verdicts')
                 when jsonb_typeof(c #> '{government,title}') = 'string' then jsonb_build_object('title', folk -> 'title') else '{}'::jsonb end)
       else '{}'::jsonb end
  else 'null'::jsonb end;
$$;
revoke all on function public._reader_seat_crisis(jsonb, boolean, jsonb) from public, anon, authenticated;

-- The reasons a reader is told, worked out from the rows of the reader's own page, and the key an honest place with those rows would
-- have stored (whyFor, seatKeyFor). `faced`: the reader's face.
create or replace function public._reader_seat_why(why jsonb, list jsonb, power text, faced boolean)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  seat numeric := 0;
  nxt numeric := 0;
  others integer := 0;
  far boolean;
  small boolean;
  near boolean;
  key text := case when jsonb_typeof(why -> 'seat') = 'string' then why ->> 'seat' end;
  no_folk boolean; -- two of the keys are never the folk's
begin
  if jsonb_typeof(why) is distinct from 'object' then return coalesce(why, 'null'::jsonb); end if;
  select coalesce(max(x.fig) filter (where x.nm = power), 0), coalesce(max(x.fig) filter (where x.nm <> power and x.open), 0), count(*) filter (where x.nm <> power and x.open and x.figured)
    into seat, nxt, others
    from (select public._gallery_power_name(f.v) as nm, case when jsonb_typeof(f.v -> 'power') = 'number' then (f.v ->> 'power')::numeric else 0 end as fig, coalesce(jsonb_typeof(f.v -> 'power') = 'number', false) as figured,
                 (f.v -> 'hidden') is distinct from 'true'::jsonb and coalesce(f.v -> 'of', 'null'::jsonb) in ('null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb) as open
            from jsonb_array_elements(case when jsonb_typeof(list) = 'array' then list else '[]'::jsonb end) as f(v) where jsonb_typeof(f.v) = 'object') as x;
  seat := greatest(seat, 0);
  nxt := greatest(nxt, 0);
  far := others > 0 and nxt * 100 <= seat * 40;
  small := not far and others >= 4 and greatest(seat, nxt) * 10 <= 255;
  near := others > 0 and not far and not small and nxt * 100 >= seat * 75;
  no_folk := coalesce(faced and key in ('bad_name', 'none_stronger'), false);
  key := case when key is null or key = 'occupied' then key
              when others = 0 then 'alone'
              when nxt > seat then case when no_folk then 'old_order_over' else key end
              when nxt = seat then case when no_folk or key in ('good_name', 'old_order_over') then 'old_order' else key end
              when no_folk or key in ('good_name', 'old_order_over', 'none_stronger', 'old_order') then 'strongest' else key end;
  return jsonb_build_object('seat', to_jsonb(key),
    'way', (select coalesce(jsonb_agg(r.v order by r.n), '[]'::jsonb)
              from jsonb_array_elements(case when jsonb_typeof(why -> 'way') = 'array' then why -> 'way' else '[]'::jsonb end) with ordinality as r(v, n)
             where jsonb_typeof(r.v) = 'object'
               and case r.v ->> 'key' when 'far_ahead' then far when 'many_small' then small when 'near_equal' then near
                                      when 'academy' then not faced when 'lone_tower' then not faced when 'magic_disaster' then not faced else true end));
end;
$$;
revoke all on function public._reader_seat_why(jsonb, jsonb, text, boolean) from public, anon, authenticated;

-- The seat as a reader has it, built from the closed list (READER_SEAT_KEYS).
create or replace function public._reader_seat(seat jsonb, list jsonb, governing jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(seat) = 'object' then x.s
      || case when jsonb_typeof(x.s -> 'why') = 'object' then jsonb_build_object('why', public._reader_seat_why(x.s -> 'why', list, public._gallery_power_name(jsonb_build_object('faction', governing)), false)) else '{}'::jsonb end
      || case when x.s ? 'crisis' then jsonb_build_object('crisis', public._reader_seat_crisis(x.s -> 'crisis', false)) else '{}'::jsonb end
    else seat end
    from (select public._reader_seat_picked(seat, array['v', 'from', 'kind', 'sex', 'way', 'box', 'name', 'title', 'first', 'desc', 'modifier', 'modifiers', 'verdicts', 'officePart', 'crisis', 'why', 'vacant']) as s) as x;
$$;
revoke all on function public._reader_seat(jsonb, jsonb, jsonb) from public, anon, authenticated;

-- What stays of the seat where the seat's card is closed (closedSeat): the government by its name and its title.
create or replace function public._reader_seat_closed(seat jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(seat) = 'object' then x.s
      || case when x.s ? 'crisis' then jsonb_build_object('crisis', public._reader_seat_crisis(x.s -> 'crisis', true)) else '{}'::jsonb end
    else seat end
    from (select public._reader_seat_picked(seat, array['v', 'sex', 'way', 'name', 'title', 'verdicts', 'crisis', 'vacant']) as s) as x;
$$;
revoke all on function public._reader_seat_closed(jsonb) from public, anon, authenticated;

-- -- 4. the face -------------------------------------------------------------------------------------------------------------
-- Whether a line is not told on the face (saysTheHolder).
create or replace function public._reader_face_says(r jsonb, h jsonb, said text[])
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select r ? 'captureState' or coalesce((r -> 'type') = '"corrupted"'::jsonb, false)
      or (h -> 'crime') = 'true'::jsonb
         and exists (select 1 from unnest(said) as s(t)
                      where replace(s.t, h ->> 'own', '') ~* '\y(?:crim\w*|thie\w*|smuggl\w*|racket\w*|extort\w*|brib\w*|underworld|contraband|protection money|stolen|fencing|gangs?|payroll|ransom)\y')
      or coalesce((h #> '{seat,from}') = '"folded"'::jsonb, false) and exists (select 1 from unnest(said) as s(t) where strpos(s.t, h ->> 'own') > 0);
$$;
revoke all on function public._reader_face_says(jsonb, jsonb, text[]) from public, anon, authenticated;

create or replace function public._reader_face_str(v jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$ select case when jsonb_typeof(v) = 'string' then v #>> '{}' else '' end $$;
revoke all on function public._reader_face_str(jsonb) from public, anon, authenticated;

-- The quarrels the face can tell (conflictsFaced).
create or replace function public._reader_face_quarrels(list jsonb, h jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(list) = 'array' then (
    select coalesce(jsonb_agg(c.v order by c.n), '[]'::jsonb) from jsonb_array_elements(list) with ordinality as c(v, n)
     where not (jsonb_typeof(c.v) = 'object'
                and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(c.v -> 'parties') = 'array' then c.v -> 'parties' else '[]'::jsonb end) as p(v)
                             where public._reader_face_named(public._reader_face_str(p.v), h))
                and public._reader_face_says(c.v, h, array[public._reader_face_str(c.v -> 'issue'), public._reader_face_str(c.v -> 'stakes'), public._reader_face_str(c.v -> 'desc')])))
  else list end;
$$;
revoke all on function public._reader_face_quarrels(jsonb, jsonb) from public, anon, authenticated;

-- A crisis's stakes the face can tell (stakesFaced).
create or replace function public._reader_face_stakes(e jsonb, h jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when jsonb_typeof(e) = 'array' then (select coalesce(jsonb_agg(public._reader_face_stakes(x.v, h) order by x.n), '[]'::jsonb) from jsonb_array_elements(e) with ordinality as x(v, n))
    when jsonb_typeof(e) = 'object' and jsonb_typeof(e -> 'cast') = 'object' and jsonb_typeof(e #> '{cast,stakes}') = 'array' then
      jsonb_set(e, '{cast,stakes}', (select coalesce(jsonb_agg(s.v order by s.n), '[]'::jsonb) from jsonb_array_elements(e #> '{cast,stakes}') with ordinality as s(v, n)
        where not (jsonb_typeof(s.v) = 'object' and public._reader_face_named(public._reader_face_str(s.v -> 'factionId'), h)
                   and public._reader_face_str(s.v -> 'reason') ~* '\y(?:crim\w*|thie\w*|smuggl\w*|racket\w*|extort\w*|brib\w*|underworld|contraband|protection money|stolen|fencing|gangs?|payroll|ransom)\y')))
    else e end;
$$;
revoke all on function public._reader_face_stakes(jsonb, jsonb) from public, anon, authenticated;

-- An old hall's name, wherever a record still holds one, told as a plain government (hallsPlain).
create or replace function public._reader_face_halls(rec jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  hall constant text := '\y([Tt]he )?(?:Corrupt|Shadow(?:ed)?) (?:City )?(?:Council|Senate|Oligarchy)\y';
  out jsonb := rec;
  tier text;
  plain text;
  p text[];
  t text;
  done text;
  rest text;
  m text[];
  at integer;
begin
  if jsonb_typeof(rec) is distinct from 'object' or rec::text !~ hall then return rec; end if;
  tier := coalesce(nullif(public._reader_face_str(rec -> 'tier'), ''), public._reader_face_str(rec #> '{config,tier}'));
  plain := case when tier in ('thorp', 'hamlet', 'village') then 'Elder Council' when tier = 'city' then 'City Council' when tier = 'metropolis' then 'Grand Council' else 'Town Council' end;
  for p, t in
    with recursive walk(p, k, v) as (
      select array[]::text[], ''::text, rec
      union all
      select w.p || e.i, e.k, e.v from walk w
       cross join lateral (select o.key as i, o.key as k, o.value as v from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o
                           union all
                           select (a.n - 1)::text, w.k, a.v from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end) with ordinality as a(v, n)) as e)
    select w.p, w.v #>> '{}' from walk w where jsonb_typeof(w.v) = 'string' and w.k <> 'id' and w.p <> array['name'] and (w.v #>> '{}') ~ hall
  loop
    if regexp_replace(btrim(t), hall, '', 'g') = '' then
      out := jsonb_set(out, p, to_jsonb(plain));
      continue;
    end if;
    done := '';
    rest := t;
    loop
      m := regexp_match(rest, '^(.*?)(' || hall || ')(.*)$');
      exit when m is null;
      done := done || m[1];
      done := done || case when case when m[3] is null then done ~ '(?:^|[.!?]\s+)$' else left(m[3], 1) = 'T' end then 'The government' else 'the government' end;
      rest := m[4];
    end loop;
    out := jsonb_set(out, p, to_jsonb(done || rest));
  end loop;
  return out;
end;
$$;
revoke all on function public._reader_face_halls(jsonb) from public, anon, authenticated;

-- The sentences of a birth that name the ruler, told by the folk's title (titlesFaced); the line of the place's pressure speaks of the first of its people.
create or replace function public._reader_face_titles(rec jsonb, h jsonb, ruler integer)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  who text := public._reader_face_str(rec #> array['npcs', ruler::text, 'name']);
  out jsonb := rec;
  p text[];
begin
  if who = '' or jsonb_array_length(h -> 'titles') = 0 then return rec; end if;
  for p in
    select x.p from (
      select array['pressureSentence'] as p
      union all select array['prominentRelationship', k.k] from unnest(array['phrasing', 'full', 'tension']) as k(k)
      union all select array['relationships', (e.n - 1)::text, k.k] from jsonb_array_elements(case when jsonb_typeof(rec -> 'relationships') = 'array' then rec -> 'relationships' else '[]'::jsonb end) with ordinality as e(v, n)
                 cross join unnest(array['description', 'tension']) as k(k)
      union all select array['npcs', (e.n - 1)::text, 'goal', k.k] from jsonb_array_elements(rec -> 'npcs') with ordinality as e(v, n) cross join unnest(array['short', 'long']) as k(k)) as x
     where jsonb_typeof(rec #> x.p) = 'string' and (strpos(rec #>> x.p, who) > 0 or x.p = array['pressureSentence'] and ruler = 0)
  loop
    out := jsonb_set(out, p, to_jsonb(public._reader_face_titled(out #>> p, h, who)));
  end loop;
  return out;
end;
$$;
revoke all on function public._reader_face_titles(jsonb, jsonb, integer) from public, anon, authenticated;

-- A list of cards, each with its number under a key no record uses (`home` and its place there; the members of a power's row with it), or
-- with the numbers taken off where `home` is null.
create or replace function public._reader_face_counted(list jsonb, home jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_agg(case when jsonb_typeof(c.v) is distinct from 'object' then c.v
      else c.v - '$card' || case when home is null then '{}'::jsonb else jsonb_build_object('$card', home || to_jsonb(c.n)) end
           || case when jsonb_typeof(c.v -> 'members') = 'array' then jsonb_build_object('members', public._reader_face_counted(c.v -> 'members', home || to_jsonb(c.n))) else '{}'::jsonb end
      end order by c.n), '[]'::jsonb)
    from jsonb_array_elements(list) with ordinality as c(v, n);
$$;
revoke all on function public._reader_face_counted(jsonb, jsonb) from public, anon, authenticated;

-- A record with each card of every kind numbered in each of its homes (galleryVeil.js :: CARD_KINDS[kind].lists), or with the numbers taken off.
create or replace function public._reader_face_numbered(rec jsonb, marks boolean)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select rec
    || coalesce((select jsonb_object_agg(k.k, public._reader_face_counted(rec -> k.k, case when marks then jsonb_build_array(k.n) end))
                   from unnest(array['npcs', 'institutions', 'factions', 'conflicts', 'relationships']) with ordinality as k(k, n) where jsonb_typeof(rec -> k.k) = 'array'), '{}'::jsonb)
    || coalesce((select jsonb_object_agg(o.k, (rec -> o.k) || o.lists)
                   from (select h.k, jsonb_object_agg(l.k, public._reader_face_counted(rec #> array[h.k, l.k], case when marks then jsonb_build_array(h.n, l.n) end)) as lists
                           from unnest(array['powerStructure', 'history']) with ordinality as h(k, n)
                          cross join unnest(array['factions', 'conflicts', 'historicalEvents', 'eventsTimeline', 'currentTensions']) with ordinality as l(k, n)
                          where jsonb_typeof(rec #> array[h.k, l.k]) = 'array' group by h.k) as o), '{}'::jsonb)
    || case when jsonb_typeof(rec #> '{defenseProfile,institutions}') = 'object' then jsonb_build_object('defenseProfile', jsonb_set(rec -> 'defenseProfile', '{institutions}', (
         select coalesce(jsonb_object_agg(b.key, case when jsonb_typeof(b.value) = 'array' then public._reader_face_counted(b.value, case when marks then jsonb_build_array(0, b.n) end) else b.value end), '{}'::jsonb)
           from jsonb_each(rec #> '{defenseProfile,institutions}') with ordinality as b(key, value, n)))) else '{}'::jsonb end;
$$;
revoke all on function public._reader_face_numbered(jsonb, boolean) from public, anon, authenticated;

-- WHERE THE CARDS OF A RECORD STAND ON ITS FACE, both numbered: each card's true address ('<kind>:<id>') to every address its cards are told
-- at (readerFace.js :: cardsFaced). A card the face does not tell is not in it.
create or replace function public._reader_face_stands(was jsonb, told jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_object_agg(x.a, x.at), '{}'::jsonb)
    from (select b.kind || ':' || b.id as a, to_jsonb(array_agg(distinct b.kind || ':' || t.id)) as at
            from (select v.kind, v.card, public._gallery_veil_card_id(v.kind, v.card - '$card') as id from public._gallery_veil_cards(was) as v offset 0) as b
            join (select v.kind, v.card from public._gallery_veil_cards(told) as v offset 0) as f on f.kind = b.kind and f.card -> '$card' = b.card -> '$card'
           cross join lateral (select case when f.card = b.card then b.id else public._gallery_veil_card_id(f.kind, f.card - '$card') end as id offset 0) as t
           where b.id is not null and t.id is not null
           group by 1) as x;
$$;
revoke all on function public._reader_face_stands(jsonb, jsonb) from public, anon, authenticated;

-- THE POWERS AS THE READER'S PAGE SHOWS THEM (crisisMovesUnsaid.js :: shownPowers), each with the share that page prints and the standing word it reads; `hidden`
-- stands on the seat's own row alone, whose share is the page's under another name. `held`: the settlement an older copy was told from.
create or replace function public._reader_face_shown(rec jsonb, held jsonb)
returns table(n bigint, name text, category text, hidden boolean, share numeric, word text)
language sql
immutable
set search_path = public, pg_temp
as $$
  with rows as (
    select f.v, f.n, coalesce(public._gallery_power_name(f.v), '') as name
      from jsonb_array_elements(case when jsonb_typeof(rec #> '{powerStructure,factions}') = 'array' then rec #> '{powerStructure,factions}' else '[]'::jsonb end) with ordinality as f(v, n)
     where jsonb_typeof(f.v) = 'object'
  ), shut as (
    select r.*, (r.v -> 'hidden') is not distinct from 'true'::jsonb
                or r.name in (select coalesce(public._gallery_power_name(x.v), '') from unnest(array[rec #> '{powerStructure,factions}', held #> '{powerStructure,factions}']) as l(v)
                               cross join lateral jsonb_array_elements(case when jsonb_typeof(l.v) = 'array' then l.v else '[]'::jsonb end) as x(v)
                               where jsonb_typeof(x.v) = 'object' and (x.v -> 'hidden') = 'true'::jsonb) as hidden
      from rows as r
  ), kept as (
    select s.*, row_number() over (order by s.n) as place from shut as s
     where not s.hidden or (s.v -> 'isGoverning') is not distinct from 'true'::jsonb
        or (s.name <> '' and s.name = public._gallery_power_name(jsonb_build_object('faction', rec #> '{powerStructure,governingName}')))
  ), told as (
    -- each figure a thousand times over, so that the shares are always taken as the page takes them, a sum of a hundred of broken figures too
    select public._shares_of_printed((select jsonb_agg(jsonb_build_object('power', case when jsonb_typeof(k.v -> 'power') = 'number' then to_jsonb((k.v ->> 'power')::numeric * 1000) else k.v -> 'power' end) order by k.place) from kept as k), 'power') as list,
           (select bool_and(jsonb_typeof(k.v -> 'power') is not distinct from 'string') from kept as k) as old -- an old save's standing is a word, and it passes as stored
  )
  select k.place, k.name, lower(btrim(public._reader_face_str(k.v -> 'category')) collate "C"), k.hidden, p.share,
         case when p.share is not null then case when p.share >= 35 then 'Dominant' when p.share >= 25 then 'Strong' when p.share >= 18 then 'Significant' when p.share >= 10 then 'Minor' else 'Suppressed' end
              when t.old then coalesce(nullif(public._reader_face_str(k.v -> 'powerLabel'), ''), public._reader_face_str(k.v -> 'power')) else '' end
    from kept as k cross join told as t
   cross join lateral (select case when jsonb_typeof(t.list -> (k.place - 1)::integer -> 'power') = 'number' then (t.list -> (k.place - 1)::integer ->> 'power')::numeric end as share) as p;
$$;
revoke all on function public._reader_face_shown(jsonb, jsonb) from public, anon, authenticated;

-- The notes on what the trade holds, told only where a power of it the page shows bears them, on the figures the page prints; every other note as it
-- stands (tradeNotesBorne).
create or replace function public._reader_face_notes(rec jsonb, held jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(rec -> 'coherenceNotes') is distinct from 'array'
                or not exists (select 1 from jsonb_array_elements(rec -> 'coherenceNotes') as x(v) where jsonb_typeof(x.v) = 'object' and (x.v -> 'type') = '"power_economic"'::jsonb and (x.v -> 'tab') in ('"economics"'::jsonb, '"overview"'::jsonb)) then rec
              else (select jsonb_set(rec, '{coherenceNotes}', coalesce(jsonb_agg(x.v order by x.n) filter (where not coalesce(jsonb_typeof(x.v) = 'object' and (x.v -> 'type') = '"power_economic"'::jsonb
                                                                                                                        and m.most <= case x.v ->> 'tab' when 'economics' then 20 when 'overview' then 35 end, false)), '[]'::jsonb))
                      from jsonb_array_elements(rec -> 'coherenceNotes') with ordinality as x(v, n)
                     cross join (select coalesce(max(p.share) filter (where not p.hidden and (p.category = 'criminal' or p.name ~* '^(?:the )?(?:organi[sz]ed crime|thieves[''\u2019] guild)$')), -1) as most
                                   from public._reader_face_shown(rec, held) as p) as m) end;
$$;
revoke all on function public._reader_face_notes(jsonb, jsonb) from public, anon, authenticated;

-- What an old event of faith left (faithFaced): the line, and its place, follow the standing of the faith the page shows, with the ages the birth reads;
-- where that standing bears none, the line goes. A town that shows no power of faith reads as one where it is weak, as at its birth.
create or replace function public._reader_face_faith(rec jsonb, held jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  list jsonb := rec #> '{history,legacyAnnotations}';
  says constant text[] := array[
    'set up ways of doing things that have since changed: the faith has lost much of its hold here since, and the settlement now runs its affairs with little say from the clergy.',
    'set up ways of doing things that have since changed: the faith has kept its hold here ever since, and its strength today was built up over the years.',
    'left trouble that has never been put right: the quarrel it started between the clergy and the settlement''s rulers has never been settled.'];
  places constant integer[] := array[55, 45, 35];
  at integer;
  was integer;
  now integer;
  word text;
  years numeric;
  line jsonb;
begin
  if jsonb_typeof(list) is distinct from 'array' then return rec; end if;
  select x.n, s.n into at, was from jsonb_array_elements(list) with ordinality as x(v, n) join unnest(says) with ordinality as s(t, n) on strpos(public._reader_face_str(x.v -> 'annotation'), s.t) > 0
   where jsonb_typeof(x.v) = 'object' and (x.v -> 'eventType') = '"religious"'::jsonb order by x.n, s.n limit 1;
  if was is null then return rec; end if;
  line := list -> (at - 1);
  word := coalesce((select p.word from public._reader_face_shown(rec, held) as p where not p.hidden and p.word <> '' and (p.name ~* 'church|religio|clergy|temple' or p.category = 'religious')
                     order by (p.name ~* 'church|religio|clergy|temple') desc, p.n limit 1), 'Suppressed');
  years := case when jsonb_typeof(line -> 'yearsAgo') = 'number' then (line ->> 'yearsAgo')::numeric else 0 end;
  now := case when word in ('Minor', 'Suppressed', 'Dominant', 'Strong') and years > 60 and years <= 300 then case when word in ('Minor', 'Suppressed') then 1 else 2 end when years <= 120 then 3 end;
  if now is not distinct from was then return rec; end if;
  return jsonb_set(rec, '{history,legacyAnnotations}', (
    with rest as (
      select x.v, row_number() over (order by x.n) as n, coalesce(case x.v ->> 'eventType'
               when 'political' then case when strpos(a.t, 'has never been put right: ') > 0 then 70 when strpos(a.t, 'has since recovered: ') > 0 then 45 when strpos(a.t, 'have since changed: ') > 0 then 30 end
               when 'economic' then case when strpos(a.t, 'has never been put right: ') > 0 then 80 when strpos(a.t, 'has since recovered: ') > 0 then 50 when strpos(a.t, 'have since changed: ') > 0 then 40 end
               when 'disaster' then case when strpos(a.t, 'has never been put right: ') > 0 then 80 when strpos(a.t, 'has since recovered: ') > 0 then 40 end
               when 'magical' then case when strpos(a.t, 'have since changed: ') > 0 then 50 when strpos(a.t, 'has never been put right: ') > 0 then 30 end end, places[now]) as place
        from jsonb_array_elements(list) with ordinality as x(v, n) cross join lateral (select public._reader_face_str(x.v -> 'annotation') as t) as a
       where x.n <> at
    ), put as (
      select coalesce(min(r.n) filter (where r.place < places[now] or (r.place = places[now] and r.n >= at)), count(*) + 1) as n from rest as r
    )
    select coalesce(jsonb_agg(u.v order by u.n, u.own desc), '[]'::jsonb) from (
      select r.v, r.n, 0 as own from rest as r
      union all select jsonb_set(line, '{annotation}', to_jsonb(replace(line ->> 'annotation', says[was], says[now]))), p.n, 1 from put as p where now is not null) as u));
end;
$$;
revoke all on function public._reader_face_faith(jsonb, jsonb) from public, anon, authenticated;

-- The names a power's row has and had, today's first (namesOf).
create or replace function public._reader_power_names(f jsonb)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(public._gallery_power_name(f), '') || array(
           select x.nm from jsonb_array_elements(case when jsonb_typeof(f -> 'formerNames') = 'array' then f -> 'formerNames' else '[]'::jsonb end) with ordinality as e(v, n)
             cross join lateral (select public._gallery_power_name(jsonb_build_object('faction', e.v)) as nm) as x where x.nm <> '' order by e.n);
$$;
revoke all on function public._reader_power_names(jsonb) from public, anon, authenticated;

-- The way of an old seizure of power each kind of power goes, in the birth's own order; a power of the trade goes the guilds' (wayOf).
create or replace function public._reader_seized_way(name text, trade boolean)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when name ~* 'merchant' then 'economic pressure' when name ~* 'military|garrison' then 'armed (?:negotiation|coercion)' when trade or name ~* 'guild|^(?:the )?(?:artisans|organi[sz]ed crime)$' then 'guild coalition' end;
$$;
revoke all on function public._reader_seized_way(text, boolean) from public, anon, authenticated;

-- The history as one hidden power leaves it, the seat's holder or another (pastFaced): the way of an old seizure of power, what an event of faith left,
-- and what one of magic left. `names` (_reader_power_names), `category`, `trade`: the hidden power's own.
create or replace function public._reader_face_past(rec jsonb, held jsonb, names text[], category text, trade boolean)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  name constant text := names[1];
  way text;
  was constant text := 'set up ways of doing things that have since changed: the arcane houses still hold the standing in public affairs they were given then.';
  now constant text := 'left trouble that has never been put right: the mages and the settlement''s rulers have never settled which of them has the say.';
  k text;
  list jsonb;
  line jsonb;
  at integer;
begin
  if jsonb_typeof(rec -> 'history') is distinct from 'object' then return rec; end if;
  -- an old seizure of power: the way the hidden one goes, by the name it has or by one it had, is told only where a power that goes it leads the page's powers (eventsFaced)
  for way in select distinct w.t from unnest(names) as n(v) cross join lateral (select public._reader_seized_way(n.v, trade) as t) as w where w.t is not null loop
    continue when (coalesce(rec #>> '{history,historicalEvents}', '') || coalesce(rec #>> '{history,currentTensions}', '')) !~ way
     or (select case when not p.hidden then public._reader_seized_way(p.name, p.category = 'criminal' or p.name ~* '^(?:the )?(?:organi[sz]ed crime|thieves[''\u2019] guild)$') end
            from public._reader_face_shown(rec, held) as p order by coalesce(p.share, 0) desc, p.n limit 1) is not distinct from way;
    foreach k in array array['historicalEvents', 'currentTensions'] loop
      continue when jsonb_typeof(rec #> array['history', k]) is distinct from 'array';
      rec := jsonb_set(rec, array['history', k], (
        select coalesce(jsonb_agg(case when jsonb_typeof(x.v) = 'object' and jsonb_typeof(x.v -> 'description') = 'string'
                 then jsonb_set(x.v, '{description}', to_jsonb(regexp_replace(x.v ->> 'description', way, 'legal manoeuvring')))
                 else x.v end order by x.n), '[]'::jsonb)
          from jsonb_array_elements(rec #> array['history', k]) with ordinality as x(v, n)));
    end loop;
  end loop;
  if trade then return rec; end if;
  if name ~* 'church|religio|clergy|temple' or category = 'religious' then rec := public._reader_face_faith(rec, held); end if;
  list := rec #> '{history,legacyAnnotations}';
  if not (category = 'magic' or name ~* 'arcane') or jsonb_typeof(list) is distinct from 'array' then return rec; end if;
  -- a strong arcane power is told only where the page shows one; without it the line stands last, but for one of its own weight that stood behind it (arcaneFaced)
  at := (select min(x.n) from jsonb_array_elements(list) with ordinality as x(v, n) where jsonb_typeof(x.v) = 'object' and (x.v -> 'eventType') = '"magical"'::jsonb and strpos(public._reader_face_str(x.v -> 'annotation'), was) > 0);
  if at is null or exists (select 1 from public._reader_face_shown(rec, held) as p where not p.hidden and p.word in ('Dominant', 'Strong') and (p.category = 'magic' or p.name ~* 'arcane')) then return rec; end if;
  line := list -> (at - 1);
  line := jsonb_set(line, '{annotation}', to_jsonb(overlay(line ->> 'annotation' placing now from strpos(line ->> 'annotation', was) for char_length(was))));
  return jsonb_set(rec, '{history,legacyAnnotations}', (
    with rest as (
      select x.v, row_number() over (order by x.n) as n, jsonb_typeof(x.v) = 'object' and (x.v -> 'eventType') = '"political"'::jsonb and strpos(public._reader_face_str(x.v -> 'annotation'), 'have since changed: ') > 0 as alike
        from jsonb_array_elements(list) with ordinality as x(v, n) where x.n <> at
    ), put as (
      select coalesce(min(r.n) filter (where r.alike and r.n >= at), count(*) + 1) as n from rest as r
    )
    select jsonb_agg(u.v order by u.n, u.own desc) from (select r.v, r.n, 0 as own from rest as r union all select line, p.n, 1 from put as p) as u));
end;
$$;
revoke all on function public._reader_face_past(jsonb, jsonb, text[], text, boolean) from public, anon, authenticated;

-- A town whose trade is hidden, without the lines that say the trade rules it, and its word on public order without the trade (tradeFaced). Where the
-- page shows another power of the trade, every line stands as born beside the seat (`seat` false), and in the seat that word alone keeps the trade; but
-- where that word names a hidden power (`names`), a town the trade rules loses all of it together, the word and the safety line.
create or replace function public._reader_face_trade(rec jsonb, held jsonb, seat boolean, names text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  another constant boolean := exists (select 1 from public._reader_face_shown(rec, held) as p where not p.hidden and (p.category = 'criminal' or p.name ~* '^(?:the )?(?:organi[sz]ed crime|thieves[''\u2019] guild)$'))
    and not ((starts_with(public._reader_face_str(rec #> '{powerStructure,stability}'), E'Unstable \u2014 criminal governance') or starts_with(public._reader_face_str(rec #> '{economicState,safetyProfile,safetyDesc}'), 'The criminals are the government here.'))
             and public._gallery_mask_text('Unstable (pervasive organized crime)', names) is distinct from 'Unstable (pervasive organized crime)');
  sp jsonb := rec #> '{economicState,safetyProfile}';
  k text;
  a text;
  l text[];
begin
  if another and not seat then return rec; end if;
  if jsonb_typeof(rec #> '{powerStructure,stability}') = 'string' then
    a := rec #>> '{powerStructure,stability}';
    rec := jsonb_set(rec, '{powerStructure,stability}', to_jsonb(case when another then regexp_replace(a, E'Unstable \u2014 criminal governance', 'Unstable (pervasive organized crime)')
                                                                      else regexp_replace(a, E'^Unstable (?:\u2014 criminal governance|[(]pervasive organized crime[)])', 'Unstable') end));
  end if;
  if jsonb_typeof(sp) = 'object' then
    if jsonb_typeof(sp -> 'safetyLabel') = 'string' then
      k := E'Dangerous \u2014 Criminal Governance';
      if strpos(sp ->> 'safetyLabel', k) > 0 then
        sp := jsonb_set(sp, '{safetyLabel}', to_jsonb(overlay(sp ->> 'safetyLabel' placing 'Dangerous' from strpos(sp ->> 'safetyLabel', k) for char_length(k))));
      end if;
    end if;
    if starts_with(public._reader_face_str(sp -> 'safetyDesc'), 'The criminals are the government here.') then
      sp := jsonb_set(sp, '{safetyDesc}', to_jsonb(case when coalesce(nullif(public._reader_face_str(rec -> 'tier'), ''), public._reader_face_str(rec #> '{config,tier}')) in ('thorp', 'hamlet', 'village')
        then 'Violence and theft are routine. Residents protect themselves through their neighbours, or by paying whoever is strongest.'
        else 'Violence and theft are routine. Residents protect themselves through community networks or tribute paid to whoever controls their street.' end));
    end if;
    if jsonb_typeof(sp -> 'crimeTypes') = 'array' then
      sp := jsonb_set(sp, '{crimeTypes}', (select coalesce(jsonb_agg(x.v order by x.n), '[]'::jsonb) from jsonb_array_elements(sp -> 'crimeTypes') with ordinality as x(v, n)
                                            where not coalesce(jsonb_typeof(x.v) = 'object' and (x.v -> 'type') = '"Criminal governance"'::jsonb, false)));
    end if;
    rec := jsonb_set(rec, '{economicState,safetyProfile}', sp);
  end if;
  if jsonb_typeof(rec -> 'availableServices') = 'object' then
    rec := jsonb_set(rec, '{availableServices}', (
      select coalesce(jsonb_object_agg(e.key, case when jsonb_typeof(e.value) = 'array' then (
               select coalesce(jsonb_agg(x.v order by x.n), '[]'::jsonb) from jsonb_array_elements(e.value) with ordinality as x(v, n)
                where not coalesce(jsonb_typeof(x.v) = 'object' and (x.v -> 'institution') = '"(criminal governance)"'::jsonb, false)) else e.value end), '{}'::jsonb)
        from jsonb_each(rec -> 'availableServices') as e));
  end if;
  if jsonb_typeof(rec -> 'arrivalScene') = 'string' then
    a := rec ->> 'arrivalScene';
    foreach l slice 1 in array array[
      ['A shopkeeper hands a fat purse to a man who is plainly not a tax collector, and does not argue.', 'Doors are barred early here, and nobody lingers outside after dark.'],
      ['Certain doorways have someone standing in them who does not seem to be waiting for anyone.', 'People keep their purses close and watch anyone they do not know.'],
      ['People step aside for a well-dressed group in the street, and nobody meets their eyes.', 'Doors are barred early here, and nobody lingers outside after dark.'],
      ['A posted notice of new duties carries a seal nobody here seems willing to name.', 'People keep their purses close and watch anyone they do not know.']] loop
      if strpos(a, l[1]) > 0 then a := overlay(a placing l[2] from strpos(a, l[1]) for char_length(l[1])); end if;
    end loop;
    rec := jsonb_set(rec, '{arrivalScene}', to_jsonb(a));
  end if;
  return rec;
end;
$$;
revoke all on function public._reader_face_trade(jsonb, jsonb, boolean, text[]) from public, anon, authenticated;

-- The three lines that would be told in broken words where they name a hidden power (unnamed): the word on public order keeps its first word and loses
-- its ending, the safety line loses the sentence, and the recent conflict is not told, as in a village that is born with none (nor by the pressure line,
-- where that is the same line). `names`: every hidden power's; `beside`: those of the ones beside the seat, whose own is told by the folk's name.
create or replace function public._reader_face_unnamed(rec jsonb, names text[], beside text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  word constant text := E'^(.+?)(?: [(]| \u2014 |: ).*?(; monsters on the roads)?$';
  a text := public._reader_face_str(rec #> '{powerStructure,stability}');
  first text := (regexp_match(a, word))[1];
begin
  if first is not null and public._gallery_mask_text(substr(a, char_length(first) + 1), names) is distinct from substr(a, char_length(first) + 1) then
    rec := jsonb_set(rec, '{powerStructure,stability}', to_jsonb(first || coalesce((regexp_match(a, word))[2], '')));
  end if;
  if jsonb_typeof(rec #> '{powerStructure,recentConflict}') = 'string' then
    a := rec #>> '{powerStructure,recentConflict}';
    if public._gallery_mask_text(a, beside) is distinct from a then
      if (rec -> 'pressureSentence') = to_jsonb(a) then rec := jsonb_set(rec, '{pressureSentence}', 'null'::jsonb); end if;
      rec := jsonb_set(rec, '{powerStructure,recentConflict}', 'null'::jsonb);
    end if;
  end if;
  if jsonb_typeof(rec #> '{economicState,safetyProfile,safetyDesc}') = 'string' then
    a := rec #>> '{economicState,safetyProfile,safetyDesc}';
    if public._gallery_mask_text(a, beside) is distinct from a then
      rec := jsonb_set(rec, '{economicState,safetyProfile,safetyDesc}', to_jsonb((select coalesce(string_agg(x.t, ' ' order by x.n), '')
        from regexp_split_to_table(a, '(?<=[.!?]) +') with ordinality as x(t, n) where public._gallery_mask_text(x.t, beside) is not distinct from x.t)));
    end if;
  end if;
  return rec;
end;
$$;
revoke all on function public._reader_face_unnamed(jsonb, text[], text[]) from public, anon, authenticated;

-- THE FACE OF A RECORD: { record, ids, holder }, and where its cards stand on it ({ stands, older }) where `cards` asks; null where the record may
-- be read as it stands (readerFace.js :: faceOf, cardsFaced). An old hall's name alone has no holder.
create or replace function public._reader_face(rec jsonb, held jsonb default null, cards boolean default true)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  trade_title constant text := '\yguildmaster\y|\ykingpin\y|\ycrime\y|\ythie(?:f|ves)\y';
  -- how a ruler who comes from no house of the town is met, by a word that has lines of its own (MET_AS); under no word, how any other may be (SEATS_MANNER)
  met_as constant jsonb := '{"the eldest": {"impression": "Tired and set in their ways. Strangers are a bother.", "disposition": "dismissive", "behaviour": "Says little and sends you to someone younger."},
    "the headman": {"impression": "Busy and short. There is work to be done.", "disposition": "dismissive", "behaviour": "Answers briefly and sends you on your way."},
    "the steward": {"impression": "Busy and short with anyone who is not a tenant or a master.", "disposition": "dismissive", "behaviour": "Sends you on your way."},
    "": {"impression": "Formally polite. Every sentence is measured before it leaves their mouth.", "disposition": "cautious", "behaviour": "Says little, watches closely, and notices what you leave out."}}';
  h jsonb := public._reader_face_holder(rec, held);
  out jsonb;
  ps jsonb;
  r jsonb;
  seat jsonb;
  folk jsonb;
  power text;
  office jsonb;
  ruler integer;
  ruler_id text := '';
  told_role jsonb; -- the ruler's on the face, for their ties; null where it is the one the record has
  ids jsonb;
  wears jsonb;
  mods jsonb;
  k text;
  trade constant text := '\y(?:crim\w*|thie\w*|smuggl\w*|racket\w*|extort\w*|brib\w*|underworld|contraband|protection money|stolen|fencing|gangs?|payroll|ransom)\y';
  crime boolean;
  sp jsonb;
  seen text[] := '{}';
  t jsonb;
  key text;
  keep jsonb;
begin
  if h is null then
    out := public._reader_face_halls(rec);
    if out is not distinct from rec then return null; end if;
    if cards then
      rec := public._reader_face_numbered(rec, true);
      keep := public._reader_face_stands(rec, public._reader_face_halls(rec));
    end if;
    return jsonb_build_object('record', out, 'ids', '{}'::jsonb, 'holder', null, 'stands', keep, 'older', '{}'::jsonb);
  end if;
  -- the cards are written as the grid's law writes them (domain/seat/seatLaw.js :: ruledByTheGrid)
  h := h || jsonb_build_object('grid', coalesce((h -> 'born') = 'true'::jsonb and case when rec ? '_seatLawVersion' then rec -> '_seatLawVersion'
         when jsonb_typeof(rec -> 'config') = 'object' then rec #> '{config,_seatLawVersion}' else rec #> '{_config,_seatLawVersion}' end = '3'::jsonb, false));
  r := h -> 'row';
  if cards then
    -- each card carries its number while the face is laid, and is known on it by that
    k := (select min(f.n) - 1 from jsonb_array_elements(rec #> '{powerStructure,factions}') with ordinality as f(v, n) where f.v = r)::text;
    rec := public._reader_face_numbered(rec, true);
    r := rec #> array['powerStructure', 'factions', k];
  end if;
  out := rec;
  ps := rec -> 'powerStructure';
  seat := case when jsonb_typeof(h -> 'seat') = 'object' then h -> 'seat' end;
  folk := h -> 'folk';
  power := h ->> 'power';
  office := h -> 'office';
  crime := (h -> 'crime') = 'true'::jsonb;
  ruler := public._reader_face_ruler(rec, h);
  if ruler is not null then ruler_id := public._reader_face_str(rec #> array['npcs', ruler::text, 'id']); end if;
  ids := public._reader_face_ids(rec, h, ruler_id);
  if ruler is not null then
    told_role := public._reader_face_role(rec #> array['npcs', ruler::text], h);
    if (h -> 'grid') = 'true'::jsonb and told_role = coalesce(rec #> array['npcs', ruler::text, 'role'], 'null'::jsonb) then told_role := null; end if;
  end if;

  -- the seat's row (structureFaced)
  wears := case when r ? 'faction' or not r ? 'name' then jsonb_build_object('faction', power) else '{}'::jsonb end
           || case when r ? 'name' then jsonb_build_object('name', power) else '{}'::jsonb end;
  foreach k in array array['power', 'rawPower'] loop
    if jsonb_typeof(r -> k) = 'number' then
      wears := wears || jsonb_build_object(k, (r ->> k)::numeric + coalesce((select sum((f.v ->> k)::numeric) from jsonb_array_elements(ps -> 'factions') as f(v)
                 where jsonb_typeof(f.v) = 'object' and f.v <> r and public._gallery_power_name(f.v) = power and jsonb_typeof(f.v -> k) = 'number'), 0));
    elsif jsonb_typeof(r -> k) = 'string' then wears := wears || jsonb_build_object(k, r -> k); -- an old save's standing is a word: it stays
    end if;
  end loop;
  foreach k in array array['powerLabel', '$card'] loop
    if r ? k then wears := wears || jsonb_build_object(k, r -> k); end if;
  end loop;
  if (h -> 'born') = 'true'::jsonb then
    wears := wears || jsonb_build_object('desc', concat_ws(' ', 'Ordinary residents trusted with the common business; they rule for no lord, guild or temple.',
      substring(public._reader_face_str(r -> 'desc') from '(?:[A-Z][a-z]+ powers stand almost level here, and no one leads; every [a-z ]+ has to be bargained for\.|They are always at the table, but cannot set their own terms\.|Close enough to the two above that their support is worth buying; they play [^.;]+ against each other when they can\.|They have a say on only a few matters; on everything else they side with whoever will deal with them that week\.)')));
  elsif seat is not null then wears := wears || '{"desc": ""}'::jsonb; end if; -- a folded place's row of the folk has no words of its own; the government's stand on the government
  if jsonb_typeof(folk -> 'modifier') = 'string' then wears := wears || jsonb_build_object('modifier', folk -> 'modifier'); end if;
  mods := folk -> 'modifiers';
  if jsonb_typeof(r -> 'modifiers') = 'array' and not mods @> '["vacant"]'::jsonb then
    mods := mods || (select coalesce(jsonb_agg(m.v), '[]'::jsonb) from jsonb_array_elements(r -> 'modifiers') as m(v) where m.v = '"vacant"'::jsonb);
  end if;
  if jsonb_array_length(mods) > 0 then wears := wears || jsonb_build_object('modifiers', mods); end if;
  foreach k in array array['legitimacyCrisis', 'crisisNote'] loop
    if r ? k then wears := wears || jsonb_build_object(k, r -> k); end if;
  end loop;
  wears := wears || '{"isGoverning": true, "category": "government"}'::jsonb;
  -- what a row says of the trade is said of the base power of that trade alone (withoutTradeNotes)
  if crime and not exists (select 1 from jsonb_array_elements(ps -> 'factions') as f(v) where jsonb_typeof(f.v) = 'object' and public._gallery_power_name(f.v) <> power and f.v <> r
                              and (f.v -> 'hidden') is distinct from 'true'::jsonb and public._gallery_power_name(f.v) ~* '^(?:the )?(?:organi[sz]ed crime|thieves[''\u2019] guild)$') then
    foreach k in array array[
      'The guild is stronger than they are. They can only make arrests where it is safe to, and everyone knows it.',
      'The criminals are stronger than they are. They can only make arrests where it is safe to, and everyone knows it.',
      'They are stronger than the guild, enough to keep it down but not to stamp it out.',
      'They are stronger than the criminals, enough to keep them down but not to stamp them out.',
      'A slow war with the guild: arrests are made, the gangs rebuild, deals are struck and quietly broken.',
      'A slow war with the criminals: arrests are made, the gangs rebuild, deals are struck and quietly broken.',
      'The criminal network reaches further than the merchant guilds right now. Some merchants are paying for protection; others have become silent partners.',
      'The criminal network reaches further than the merchants right now. Some merchants are paying for protection; others have become silent partners.',
      'They tolerate the guild''s cut because fighting it costs more than paying it, and nobody says so aloud.',
      'They tolerate the criminals'' cut because fighting it costs more than paying it, and nobody says so aloud.',
      'The criminal network is stronger than they are. The clergy preach against it loudly, and few people listen.',
      'They denounce the guild from the pulpit; the guild gives openly to the poor and makes the denunciations look selective.',
      'They denounce the criminals from the pulpit; the criminals give openly to the poor and make the denunciations look selective.'] loop
      ps := jsonb_set(ps, '{factions}', (
        select jsonb_agg(case when f.v = r or jsonb_typeof(f.v) is distinct from 'object' or jsonb_typeof(f.v -> 'desc') is distinct from 'string' or strpos(f.v ->> 'desc', k) = 0 then f.v
                              when starts_with(f.v ->> 'desc', k || ' ') then jsonb_set(f.v, '{desc}', to_jsonb(substr(f.v ->> 'desc', char_length(k) + 2)))
                              when strpos(f.v ->> 'desc', ' ' || k) > 0 then jsonb_set(f.v, '{desc}', to_jsonb(overlay(f.v ->> 'desc' placing '' from strpos(f.v ->> 'desc', ' ' || k) for char_length(k) + 1)))
                              else f.v end order by f.n)
          from jsonb_array_elements(ps -> 'factions') with ordinality as f(v, n)));
    end loop;
  end if;
  -- no other row carries the holder's names among its own earlier ones (a copy whose rows were marked from the settlement: _gallery_unseen_powers)
  if jsonb_path_exists(ps, '$.factions[*].formerNames') then
    ps := jsonb_set(ps, '{factions}', (select coalesce(jsonb_agg(
        case when jsonb_typeof(f.v) = 'object' and f.v <> r and jsonb_typeof(f.v -> 'formerNames') = 'array'
             then jsonb_set(f.v, '{formerNames}', (select coalesce(jsonb_agg(e.v order by e.n) filter (where not public._reader_face_named(public._reader_face_str(e.v), h)), '[]'::jsonb)
                                                     from jsonb_array_elements(f.v -> 'formerNames') with ordinality as e(v, n)))
             else f.v end order by f.n), '[]'::jsonb) from jsonb_array_elements(ps -> 'factions') with ordinality as f(v, n)));
  end if;
  ps := jsonb_set(ps, '{factions}', (
    select coalesce(jsonb_agg(case when f.n = x.at then wears
                                   when jsonb_typeof(f.v) = 'object' and jsonb_typeof(f.v -> 'contestsNiche') = 'string' and public._reader_face_named(f.v ->> 'contestsNiche', h) then f.v - 'contestsNiche'
                                   else f.v end order by f.n), '[]'::jsonb)
      from jsonb_array_elements(ps -> 'factions') with ordinality as f(v, n)
     cross join lateral (select min(g.n) as at from jsonb_array_elements(ps -> 'factions') with ordinality as g(v, n) where g.v = r) as x
     where f.n = x.at or not (jsonb_typeof(f.v) = 'object' and public._gallery_power_name(f.v) = power))) - 'criminalCaptureState';
  ps := ps || jsonb_build_object('governingName', power,
    'government', case when jsonb_typeof(h #> '{crisis,government}') = 'object' and btrim(public._reader_face_str(h #> '{crisis,government,name}')) <> '' then h #> '{crisis,government,name}' else folk -> 'name' end);
  if seat is not null then
    ps := jsonb_set(ps, '{seat}', public._reader_seat_picked(seat, array['v', 'from'])
      || jsonb_build_object('kind', 'government', 'sex', case when (seat -> 'from') is distinct from '"folded"'::jsonb then case folk ->> 'name' when 'Headman''s Authority' then 'male' when 'Headwoman''s Authority' then 'female' end end, 'way', folk -> 'way', 'box', folk -> 'box', 'name', folk -> 'name', 'title', case when (seat -> 'from') is distinct from '"folded"'::jsonb then folk -> 'title' end, 'desc', folk -> 'desc',
           'modifier', folk -> 'modifier', 'modifiers', folk -> 'modifiers', 'verdicts', folk -> 'verdicts', 'officePart', case when seat ->> 'from' = 'folded' then 1 else 0 end,
           'crisis', public._reader_seat_crisis(h -> 'crisis', false, folk),
           'why', public._reader_seat_why(seat -> 'why', ps -> 'factions', power, true), 'vacant', coalesce((seat -> 'vacant') = 'true'::jsonb, false))
      || case when jsonb_typeof(folk -> 'first') = 'string' then jsonb_build_object('first', folk -> 'first') else '{}'::jsonb end);
  end if;
  if jsonb_typeof(ps -> 'factionRelationships') = 'array' then
    ps := jsonb_set(ps, '{factionRelationships}', (
      select coalesce(jsonb_agg(e.v order by e.n), '[]'::jsonb) from jsonb_array_elements(ps -> 'factionRelationships') with ordinality as e(v, n)
       where not (jsonb_typeof(e.v) = 'object'
                  and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(e.v -> 'pair') = 'array' then e.v -> 'pair' else '[]'::jsonb end) as p(v)
                               where public._reader_face_named(public._reader_face_str(p.v), h))
                  and public._reader_face_says(e.v, h, array[public._reader_face_str(e.v -> 'narrative'), public._reader_face_str(e.v -> 'dmNote')]))));
  end if;
  if ps ? 'conflicts' then ps := jsonb_set(ps, '{conflicts}', public._reader_face_quarrels(ps -> 'conflicts', h)); end if;
  out := jsonb_set(out, '{powerStructure}', ps);

  -- the people (cardFaced)
  if jsonb_typeof(rec -> 'npcs') = 'array' then
    out := jsonb_set(out, '{npcs}', (
      select coalesce(jsonb_agg(case
          when jsonb_typeof(c.v) is distinct from 'object' then c.v
          when c.n - 1 = ruler then
            -- the ruler stands in the house they live by, as an honest place's does (keepsHouse), or for the power
            case when public._reader_face_housed(c.v, h) then c.v || jsonb_build_object('role', public._reader_face_role(c.v, h))
                      || case when public._reader_face_str(c.v -> 'title') ~* trade_title then jsonb_build_object('title', 'the ' || lower(office #>> '{}')) else '{}'::jsonb end
                      || case when public._reader_face_str(c.v #> '{institution,title}') ~* trade_title
                              then jsonb_build_object('institution', (c.v -> 'institution') || jsonb_build_object('title', 'the ' || lower(office #>> '{}'))) else '{}'::jsonb end
                 else (select (c.v - array['linkedInstitutionIds', 'factionLink', 'factionId', '_userEdits', '_authored'])
                      || jsonb_build_object('category', 'government', 'title', w.word, 'role', w.word, 'institution',
                           case when w.grid then '{"family": null}'::jsonb else '{}'::jsonb end || jsonb_build_object('kind', 'power', 'key', power, 'title', w.word, 'veiled', false))
                      || case when w.grid and jsonb_typeof(c.v -> 'presentation') = 'object' and w.word is distinct from (c.v -> 'title')
                                   and (coalesce((c.v #> '{institution,kind}') = '"house"'::jsonb, false) or met_as ? (w.word #>> '{}'))
                              then jsonb_build_object('presentation', coalesce(met_as -> (w.word #>> '{}'), met_as -> '')) else '{}'::jsonb end
                      || case when w.grid and (c.v -> 'category') is distinct from '"government"'::jsonb and jsonb_typeof(c.v -> 'physical') = 'object' then jsonb_build_object('physical', (c.v -> 'physical') || '{"clothes": "formal robes of office"}'::jsonb) else '{}'::jsonb end
                      from (select public._reader_face_role(c.v, h) as word, (h -> 'grid') = 'true'::jsonb as grid) as w) end
            || jsonb_build_object('memberships', (
                 select jsonb_agg(case when u.mine then u.v || jsonb_build_object('power', power, 'rank', 1, 'veiled', false) else u.v end order by u.n) filter (where not u.mine or u.n = u.at)
                   from (select m.v, m.n, x.mine, min(m.n) filter (where x.mine) over () as at
                           from jsonb_array_elements(c.v -> 'memberships') with ordinality as m(v, n)
                          cross join lateral (select coalesce(jsonb_typeof(m.v) = 'object' and public._reader_face_named(public._reader_face_str(m.v -> 'power'), h), false) as mine) as x) as u))
          else c.v
            || case when jsonb_typeof(c.v -> 'memberships') = 'array' then jsonb_build_object('memberships', (
                 select coalesce(jsonb_agg(case when jsonb_typeof(m.v) = 'object' and public._reader_face_named(public._reader_face_str(m.v -> 'power'), h) then m.v || '{"veiled": true}'::jsonb else m.v end order by m.n), '[]'::jsonb)
                   from jsonb_array_elements(c.v -> 'memberships') with ordinality as m(v, n))) else '{}'::jsonb end
            || case when (c.v #> '{institution,kind}') = '"power"'::jsonb and public._reader_face_named(public._reader_face_str(c.v #> '{institution,key}'), h)
                    then jsonb_build_object('institution', (c.v -> 'institution') || '{"veiled": true}'::jsonb) else '{}'::jsonb end
          end order by c.n), '[]'::jsonb)
        from jsonb_array_elements(rec -> 'npcs') with ordinality as c(v, n)));
  end if;
  if rec ? 'conflicts' then out := jsonb_set(out, '{conflicts}', public._reader_face_quarrels(rec -> 'conflicts', h)); end if;
  foreach k in array array['stress', 'stressors'] loop
    if rec ? k then out := jsonb_set(out, array[k], public._reader_face_stakes(rec -> k, h)); end if;
  end loop;

  -- the economy (economyFaced)
  sp := rec #> '{economicState,safetyProfile}';
  if jsonb_typeof(sp) = 'object' then
    if jsonb_typeof(sp -> 'criminalInstitutions') = 'array' then
      sp := jsonb_set(sp, '{criminalInstitutions}', (select coalesce(jsonb_agg(x.v order by x.n), '[]'::jsonb) from jsonb_array_elements(sp -> 'criminalInstitutions') with ordinality as x(v, n)
                                                      where not public._reader_face_named(public._reader_face_str(x.v), h)));
    end if;
    out := jsonb_set(out, '{economicState,safetyProfile}', sp);
  end if;
  if crime then out := public._reader_face_trade(out, held, true, '{}'); end if; -- the lines on the trade (tradeFaced)

  -- the tensions (tensionsFaced)
  if (h -> 'born') = 'true'::jsonb and jsonb_typeof(rec #> '{history,currentTensions}') = 'array' then
    out := jsonb_set(out, '{history,currentTensions}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(x.v) = 'object' and (x.v ->> 'type') = case when crime then 'crime_wave' else 'religious_tension' end and jsonb_typeof(x.v -> 'factions') = 'array'
               then jsonb_set(x.v, '{factions}', (select coalesce(jsonb_agg(case when public._reader_face_named(public._reader_face_str(f.v), h) then to_jsonb(case when crime then 'the criminal network' else 'the orthodox clergy' end::text) else f.v end order by f.n), '[]'::jsonb)
                                                    from jsonb_array_elements(x.v -> 'factions') with ordinality as f(v, n)))
               else x.v end order by x.n), '[]'::jsonb)
        from jsonb_array_elements(rec #> '{history,currentTensions}') with ordinality as x(v, n)));
  end if;

  -- what an old event left: a strong power of trade is told only where the page shows one (legacyFaced)
  if not crime and jsonb_typeof(rec #> '{history,legacyAnnotations}') = 'array' and (h ->> 'own') ~* 'merchant'
     and not exists (select 1 from jsonb_array_elements(rec #> '{powerStructure,factions}') as f(v) where jsonb_typeof(f.v) = 'object' and f.v <> r and (f.v -> 'hidden') is distinct from 'true'::jsonb
                        and public._reader_face_str(f.v -> 'powerLabel') in ('Dominant', 'Strong') and (lower(public._reader_face_str(f.v -> 'category') collate "C") = 'economy' or public._gallery_power_name(f.v) ~* 'merchant')) then
    k := 'the merchants have mattered here ever since, and their power today was built up slowly over the years.';
    out := jsonb_set(out, '{history,legacyAnnotations}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(x.v) = 'object' and strpos(public._reader_face_str(x.v -> 'annotation'), k) > 0
               then jsonb_set(x.v, '{annotation}', to_jsonb(overlay(x.v ->> 'annotation' placing 'the merchants lost the place they held then, and have never won it back.' from strpos(x.v ->> 'annotation', k) for char_length(k))))
               else x.v end order by x.n), '[]'::jsonb)
        from jsonb_array_elements(rec #> '{history,legacyAnnotations}') with ordinality as x(v, n)));
  end if;

  -- and the rest of what the old events left, by the powers the page shows (pastFaced)
  out := public._reader_face_past(out, held, public._reader_power_names(r), lower(btrim(public._reader_face_str(r -> 'category')) collate "C"), crime);
  -- a note on what the trade holds is told only where the page shows a power that bears it (tradeNotesBorne)
  if crime then out := public._reader_face_notes(out, held); end if;

  -- the ruler's ties (tiesFaced)
  if ruler_id <> '' and jsonb_typeof(rec -> 'relationships') = 'array' then
    -- the numbers of those that speak of the trade, read without the two names: a name may hold any word (tradeTie)
    keep := (select coalesce(jsonb_agg(e.n), '[]'::jsonb) from jsonb_array_elements(rec -> 'relationships') with ordinality as e(v, n)
      where coalesce(jsonb_typeof(e.v) = 'object' and ((e.v -> 'from') = to_jsonb(ruler_id) or (e.v -> 'to') = to_jsonb(ruler_id))
                     and replace(replace(replace(concat_ws(' ', public._reader_face_str(e.v -> 'type'), public._reader_face_str(e.v -> 'typeName'), public._reader_face_str(e.v -> 'archetypeKey'),
                           public._reader_face_str(e.v -> 'description'), public._reader_face_str(e.v -> 'tension')), '_', ' '),
                           public._reader_face_str(e.v -> 'npc1Name'), ''), public._reader_face_str(e.v -> 'npc2Name'), '') ~* trade, false));
    -- the tie the page leads with, where it is one of those, leaves with it (leadLeaves)
    if jsonb_typeof(rec -> 'prominentRelationship') = 'object' and public._reader_face_str(rec #> '{prominentRelationship,npc1}') <> ''
       and exists (select 1 from jsonb_array_elements(rec -> 'relationships') with ordinality as e(v, n) where keep @> to_jsonb(e.n)
                    and public._reader_face_str(e.v -> 'npc1Name') = public._reader_face_str(rec #> '{prominentRelationship,npc1}')
                    and public._reader_face_str(e.v -> 'npc2Name') = public._reader_face_str(rec #> '{prominentRelationship,npc2}')
                    and public._reader_face_str(e.v -> 'typeName') = public._reader_face_str(rec #> '{prominentRelationship,type}')) then
      out := out - 'prominentRelationship';
    end if;
    out := jsonb_set(out, '{relationships}', (
      select coalesce(jsonb_agg(e.v
               || case when told_role is not null and (e.v -> 'from') = to_jsonb(ruler_id) and e.v ? 'npc1Role' then jsonb_build_object('npc1Role', told_role) else '{}'::jsonb end
               || case when told_role is not null and (e.v -> 'to') = to_jsonb(ruler_id) and e.v ? 'npc2Role' then jsonb_build_object('npc2Role', told_role) else '{}'::jsonb end order by e.n), '[]'::jsonb)
        from jsonb_array_elements(rec -> 'relationships') with ordinality as e(v, n)
       where not keep @> to_jsonb(e.n)));
  end if;

  out := public._reader_face_strings(public._reader_face_titles(out, h, ruler), h, ids, true);

  -- a power stands once in a list, and never against itself (withoutSelf)
  if jsonb_typeof(out -> 'conflicts') = 'array' then
    out := jsonb_set(out, '{conflicts}', public._reader_face_parted(out -> 'conflicts'));
  end if;
  if jsonb_typeof(out #> '{powerStructure,conflicts}') = 'array' then
    out := jsonb_set(out, '{powerStructure,conflicts}', public._reader_face_parted(out #> '{powerStructure,conflicts}'));
  end if;
  if jsonb_typeof(out #> '{powerStructure,factionRelationships}') = 'array' then
    keep := '[]'::jsonb;
    for t in select e.v from jsonb_array_elements(out #> '{powerStructure,factionRelationships}') with ordinality as e(v, n) order by e.n loop
      if jsonb_typeof(t) = 'object' and jsonb_typeof(t -> 'pair') = 'array' and jsonb_array_length(t -> 'pair') = 2 then
        continue when (t #> '{pair,0}') = (t #> '{pair,1}');
        key := (select jsonb_agg(p.v order by p.v collate "C")::text from jsonb_array_elements_text(t -> 'pair') as p(v));
        continue when key = any(seen);
        seen := seen || key;
      end if;
      keep := keep || jsonb_build_array(t);
    end loop;
    out := jsonb_set(out, '{powerStructure,factionRelationships}', keep);
  end if;
  if jsonb_typeof(out #> '{history,currentTensions}') = 'array' then
    out := jsonb_set(out, '{history,currentTensions}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(x.v) = 'object' and jsonb_typeof(x.v -> 'factions') = 'array'
               then jsonb_set(x.v, '{factions}', (select coalesce(jsonb_agg(q.v order by q.n), '[]'::jsonb) from (select f.v, min(f.n) as n from jsonb_array_elements(x.v -> 'factions') with ordinality as f(v, n) group by f.v) as q))
               else x.v end order by x.n), '[]'::jsonb)
        from jsonb_array_elements(out #> '{history,currentTensions}') with ordinality as x(v, n)));
  end if;
  out := public._reader_face_halls(out);
  if not cards then return jsonb_build_object('record', out, 'ids', ids, 'holder', h); end if;
  return jsonb_build_object('record', public._reader_face_numbered(out, false), 'ids', ids, 'holder', h, 'stands', public._reader_face_stands(rec, out),
    'older', (select coalesce(jsonb_object_agg('faction:' || public._gallery_veil_card_id('faction', jsonb_build_object('faction', n.v)), 'faction:' || public._gallery_veil_card_id('faction', jsonb_build_object('faction', power))), '{}'::jsonb)
                from (select jsonb_array_elements_text(h -> 'names') as v union select f.v ->> 'needle' from jsonb_array_elements(h -> 'forms') as f(v)) as n(v)));
end;
$$;

-- The quarrels in which a power does not stand against itself.
create or replace function public._reader_face_parted(list jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_agg(c.v order by c.n), '[]'::jsonb) from jsonb_array_elements(list) with ordinality as c(v, n)
   where not coalesce(jsonb_typeof(c.v) = 'object' and jsonb_typeof(c.v -> 'parties') = 'array' and jsonb_array_length(c.v -> 'parties') > 1
                      and (select count(distinct p.v) from jsonb_array_elements(case when jsonb_typeof(c.v -> 'parties') = 'array' then c.v -> 'parties' else '[]'::jsonb end) as p(v)) = 1, false);
$$;
revoke all on function public._reader_face_parted(jsonb) from public, anon, authenticated;
revoke all on function public._reader_face(jsonb, jsonb, boolean) from public, anon, authenticated;

-- A record as every reader's road takes it: its face (`face`, _reader_face's answer), and the seat built from the closed
-- list on every record.
create or replace function public._reader_face_told(rec jsonb, face jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(x.r #> '{powerStructure,seat}') = 'object'
              then jsonb_set(x.r, '{powerStructure,seat}', public._reader_seat(x.r #> '{powerStructure,seat}', x.r #> '{powerStructure,factions}', x.r #> '{powerStructure,governingName}'))
              else x.r end
    from (select coalesce(face -> 'record', rec) as r offset 0) as x;
$$;
revoke all on function public._reader_face_told(jsonb, jsonb) from public, anon, authenticated;

create or replace function public._reader_face_record(rec jsonb, held jsonb default null)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select public._reader_face_told(rec, public._reader_face(rec, held, false));
$$;
revoke all on function public._reader_face_record(jsonb, jsonb) from public, anon, authenticated;

-- THE MAKER'S HIDES AT THE ADDRESSES THE FACE IS READ BY (readerFace.js :: readerFaceOverridesOf): every hide of a card or of its field, of
-- every kind, and every person's entry, goes where its card stands on the face. A closing always stands: where several addresses become one, no
-- opening among them lifts a closing, and an opening opens no other card. `face`: _reader_face's answer; or a row's maps (_reader_face_maps), and then
-- a hide on a card that no record sent holds is not sent, but for a card's own closing, which the row's cuts read and take out.
create or replace function public._reader_face_overrides(ov jsonb, face jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  stands jsonb := coalesce(face -> 'stands', '{}'::jsonb);
  older jsonb := coalesce(face -> 'older', '{}'::jsonb);
  ids jsonb := coalesce(face -> 'ids', '{}'::jsonb);
  out jsonb;
begin
  if face is null or jsonb_typeof(ov) is distinct from 'object' then return ov; end if;
  -- the people's entries: two that come to one key are one, and what either closes stays closed (entriesAsOne)
  select coalesce(jsonb_object_agg(z.key, coalesce(
           (select jsonb_object_agg(i.key, i.value order by (i.key in ('revealDm', 'allowImport') and i.value = 'false'::jsonb), o.n)
              from jsonb_array_elements(z.es) with ordinality as o(v, n) cross join lateral jsonb_each(case when jsonb_typeof(o.v) = 'object' then o.v else '{}'::jsonb end) as i),
           jsonb_path_query_first(z.es, '$[*] ? (@.type() == "object")'), z.es -> 0)), '{}'::jsonb) into out
    from (select substr(t.card, 5) as key, jsonb_agg(case when jsonb_typeof(e.value) = 'object' and public._reader_face_anothers(stands, 'npc:' || e.key, t.card)
                   then (select coalesce(jsonb_object_agg(i.key, i.value), '{}'::jsonb) from jsonb_each(e.value) as i where i.key not in ('revealDm', 'allowImport') or i.value = 'false'::jsonb)
                   else e.value end order by e.n) as es
            from jsonb_each(ov) with ordinality as e(key, value, n)
           cross join lateral unnest(public._reader_face_read_at('npc:' || e.key, stands, older, ids)) as t(card) where e.key <> '$veil' group by 1) as z;
  if not ov ? '$veil' then return out; end if;
  if jsonb_typeof(ov #> '{$veil,deltas}') is distinct from 'array' then return out || jsonb_build_object('$veil', ov -> '$veil'); end if;
  return out || jsonb_build_object('$veil', jsonb_set(ov -> '$veil', '{deltas}', (
    with d as (
      select x.v, x.n, coalesce(jsonb_typeof(x.v) = 'object' and jsonb_typeof(x.v -> 'address') = 'string' and jsonb_typeof(x.v -> 'hidden') = 'boolean', false) as ok, x.v ->> 'address' as a
        from jsonb_array_elements(ov #> '{$veil,deltas}') with ordinality as x(v, n)),
    -- each address's own last word, and where it is read
    said as (
      select l.a, l.hid, i.card, t.card as at, coalesce(l.m[1] || ':' || t.card || i.field, l.a) as b
        from (select distinct on (d.a) d.a, (d.v -> 'hidden') = 'true'::jsonb as hid, regexp_match(d.a, '^(card|field):([a-z]+:)(.+)$') as m from d where d.ok order by d.a, d.n desc) as l
       cross join lateral (select case when l.m[1] = 'field' and l.m[3] ~ '.:[^:]*$' then l.m[2] || regexp_replace(l.m[3], ':[^:]*$', '') else l.m[2] || l.m[3] end as card,
                                  case when l.m[1] = 'field' and l.m[3] ~ '.:[^:]*$' then substring(l.m[3] from ':[^:]*$') else '' end as field) as i
        left join lateral unnest(public._reader_face_read_at(i.card, stands, older, ids)) as t(card) on true),
    closed as (
      select distinct c.b from said as c where c.hid and (c.b <> c.a or exists (select 1 from said as o where o.a <> c.a and o.b = c.b)))
    select coalesce(jsonb_agg(case when d.ok then jsonb_set(d.v, '{address}', to_jsonb(s.b)) else d.v end order by d.n, s.b collate "C"), '[]'::jsonb)
      from d left join said as s on d.ok and s.a = d.a
     where (d.ok and (d.v -> 'hidden') = 'false'::jsonb
            and (exists (select 1 from closed as c where c.b = s.b or c.b = 'card:' || s.at or s.b = 'card:' || s.at and starts_with(c.b, 'field:' || s.at || ':'))
                 or public._reader_face_anothers(stands, s.card, s.at))) is not true
       -- a card of the record that no record sent tells; an address that names none of its cards (one it is drawn by) stands
       and (stands ? s.card and not (face -> 'told' ? s.at) and not (s.b = 'card:' || s.at and (d.v -> 'hidden') = 'true'::jsonb)) is not true)));
end;
$$;

-- Where a card's hide is read; one that names no card of the record, by the power's older names or by the id told anew (readAt).
create or replace function public._reader_face_read_at(card text, stands jsonb, older jsonb, ids jsonb)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when stands ? card then array(select a.v from jsonb_array_elements_text(stands -> card) as a(v) order by a.v collate "C")
              when older ? card then array[older ->> card]
              when card is not null then array[split_part(card, ':', 1) || ':' || coalesce(ids ->> substr(card, strpos(card, ':') + 1), substr(card, strpos(card, ':') + 1))] end;
$$;
revoke all on function public._reader_face_read_at(text, jsonb, jsonb, jsonb) from public, anon, authenticated;

-- Whether another card is told at the address too (anothers).
create or replace function public._reader_face_anothers(stands jsonb, card text, at text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select exists (select 1 from jsonb_each(stands) as s where s.key <> card and s.value ? at);
$$;
revoke all on function public._reader_face_anothers(jsonb, text, text) from public, anon, authenticated;
revoke all on function public._reader_face_overrides(jsonb, jsonb) from public, anon, authenticated;

-- What may be left in a line of the name of a power its maker keeps back by hand, by the name it has and by those it had: masked, as every hidden
-- power's is (leftOfNames).
create or replace function public._reader_face_left(h jsonb)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when (h #> '{row,hidden}') = 'true'::jsonb then public._gallery_mask_forms(array[h ->> 'own'] || array(
           select n.v from jsonb_array_elements_text(h -> 'names') as n(v) where coalesce((h #> '{row,formerNames}') ? n.v, false))) end;
$$;
revoke all on function public._reader_face_left(jsonb) from public, anon, authenticated;

-- THE MAKER'S OWN WORDS (248) ARE TOLD AS THE RECORD IS. Words that name the power in the seat are given as the face tells them, in plain words,
-- and so are words whose link's address names it; words that name nobody stay as they are written. An entry stands on its card where the face
-- tells that card, and is laid nowhere where the face does not tell it, or tells two for one, or on the card of the power in the seat itself.
create or replace function public._reader_face_edits(edits jsonb, face jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  h jsonb := face -> 'holder';
  size jsonb := jsonb_build_object('tier', face #> '{record,tier}', 'config', jsonb_build_object('tier', face #> '{record,config,tier}'));
  names text[] := '{}'; -- the power's names, the signs of each plain, and each as an address writes it
  own text[] := public._reader_face_left(h);
  out jsonb := '[]'::jsonb;
  e jsonb;
  stands jsonb;
  words text;
  line text;
  told text;
begin
  if jsonb_typeof(face) is distinct from 'object' or jsonb_typeof(edits) is distinct from 'array' then return edits; end if;
  if jsonb_typeof(h) = 'object' then
    h := jsonb_set(h, '{forms}', (h -> 'forms') || coalesce((
           select jsonb_agg(jsonb_set(f.v, '{needle}', to_jsonb(public._own_words_signs(f.v ->> 'needle'))) order by f.n)
             from jsonb_array_elements(h -> 'forms') with ordinality as f(v, n) where public._own_words_signs(f.v ->> 'needle') <> f.v ->> 'needle'), '[]'::jsonb));
    names := array(select public._own_words_signs(n.v) from (select jsonb_array_elements_text(h -> 'names') as v union select f.v ->> 'needle' from jsonb_array_elements(h -> 'forms') as f(v)) as n(v));
    names := names || array(select regexp_replace(x, '[-_+./?=&#: ]+', ' ', 'g') from unnest(names) as x);
  end if;
  for e in select x.v from jsonb_array_elements(edits) with ordinality as x(v, n) order by x.n loop
    if jsonb_typeof(e) = 'object' then
      if (e ->> 'part') like 'card:%' then
        -- what the maker wrote of the power in the seat is laid nowhere: its card is told as the folk's
        continue when jsonb_typeof(h) = 'object' and (e ->> 'part') = 'card:faction:' || public._gallery_veil_card_id('faction', h -> 'row');
        stands := face #> array['stands', substr(e ->> 'part', 6)];
        continue when jsonb_typeof(stands) is distinct from 'array' or jsonb_array_length(stands) <> 1;
        e := jsonb_set(e, '{part}', to_jsonb('card:' || (stands ->> 0)));
      end if;
      words := public._own_words_signs(public._own_words_text(e ->> 'html')); -- null where they cannot be read for sure: 248 withholds such a field
      line := regexp_replace(words, '\s+', ' ', 'g');
      told := public._gallery_mask_text(public._reader_face_halls(size || jsonb_build_object('said', public._reader_face_text(line, h, true))) ->> 'said', own);
      if told is distinct from line then
        words := public._gallery_mask_text(public._reader_face_halls(size || jsonb_build_object('said', public._reader_face_text(words, h, true))) ->> 'said', own);
        if regexp_replace(words, '\s+', ' ', 'g') is distinct from told then words := told; end if;
      elsif not exists (select 1 from regexp_matches(e ->> 'html', '<a [^>]*href="([^"]*)"', 'gi') as a(m)
                         cross join lateral (select public._own_words_signs(public._own_words_link(a.m[1])) as t offset 0) as l
                         where l.t is null or public._gallery_mask_text(l.t, names) is distinct from l.t) then
        words := null;
      end if;
      if words is not null then e := jsonb_set(e, '{html}', to_jsonb(replace(replace(words, '&', '&amp;'), chr(10), '<br>'))); end if;
    end if;
    out := out || jsonb_build_array(e);
  end loop;
  return out;
end;
$$;
revoke all on function public._reader_face_edits(jsonb, jsonb) from public, anon, authenticated;

-- -- 5. the row every road reads ---------------------------------------------------------------------------------------------
-- A row with every record it holds faced, and the maker's hides at the face's addresses. `always`: a road that is never the whole share
-- (the private link, a shared map); else a whole share is handed back as it stands. The same row where nothing moves.
-- A hide is read wherever a record that is sent tells its card, whoever holds the seat in it; a record that is not sent (the settlement as saved
-- now beside a pressed copy, a narrated copy nobody shares) is asked for a card none of the others holds.
create or replace function public._reader_faced_row(s public.settlements, always boolean)
returns public.settlements
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  f jsonb;
  ov jsonb := s.gallery_member_overrides;
  copy jsonb := s.shared_copy;
  log jsonb := s.campaign_state;
  was jsonb[] := '{}'; -- each settlement read, beside its face, what it is told as and whether it is sent: one that stands twice is told once
  faces jsonb[] := '{}';
  told jsonb[] := '{}';
  sent boolean[] := '{}';
  rec jsonb;
  at integer;
  k text;
  mine jsonb[]; -- the faces the row's own log is read beside: of its settlement, and of the narrated copy that is sent with it
  its jsonb[]; -- and the copy's
  cards boolean; -- whether a hide, or an entry of the maker's words, names a card
begin
  if not always and coalesce(s.gallery_share_dm, false) then return s; end if;
  cards := exists (select 1 from unnest(array[ov, copy -> 'gallery_member_overrides', copy -> '$now_overrides']) as o(v)
                    where jsonb_typeof(o.v) = 'object' and (o.v - '$veil' <> '{}'::jsonb or (o.v #> '{$veil,deltas}')::text ~ '"(?:card|field):'))
    or coalesce(strpos(s.dossier_edits::text, '"card:') > 0, false) or coalesce(strpos((copy -> 'dossier_edits')::text, '"card:') > 0, false);
  -- the stored settlement, the copy a press took, and the settlement as saved now
  foreach k in array array['', 'data', '$now_data'] loop
    rec := case when k = '' then s.data else copy -> k end;
    continue when jsonb_typeof(rec) is distinct from 'object' or rec = any(was);
    f := public._reader_face(rec, null, cards);
    was := was || rec;
    faces := faces || coalesce(f, 'null'::jsonb);
    told := told || public._reader_face_told(rec, f);
    sent := sent || (k <> '$now_data');
  end loop;
  mine := array[faces[array_position(was, s.data)]];
  its := array[faces[array_position(was, copy -> 'data')]];
  -- the maker's words (248), each list by the face of the settlement it was written on
  s.dossier_edits := public._reader_face_edits(s.dossier_edits, faces[array_position(was, s.data)]);
  if jsonb_typeof(copy -> 'dossier_edits') = 'array' then
    copy := jsonb_set(copy, '{dossier_edits}', public._reader_face_edits(copy -> 'dossier_edits', faces[array_position(was, copy -> 'data')]));
  end if;
  -- the narrated copies, each beside the settlement it was told from
  if jsonb_typeof(copy #> '{ai_data,aiSettlement}') = 'object' then
    rec := public._gallery_unseen_powers(copy #> '{ai_data,aiSettlement}', copy -> 'data'); -- a power kept back there is kept back here, whoever ruled when it was told
    f := public._reader_face(rec, copy -> 'data', cards);
    was := was || rec;
    faces := faces || coalesce(f, 'null'::jsonb);
    sent := sent || coalesce((copy -> 'gallery_share_narrated') = 'true'::jsonb, false);
    if (copy -> 'gallery_share_narrated') = 'true'::jsonb then
      its := its || coalesce(f, 'null'::jsonb);
      if (copy -> '$laid') = 'true'::jsonb then mine := mine || coalesce(f, 'null'::jsonb); end if;
    end if;
    if (s.ai_data) is not distinct from (copy -> 'ai_data') and s.data is not distinct from (copy -> 'data') then
      s.ai_data := jsonb_set(s.ai_data, '{aiSettlement}', public._reader_face_told(rec, f));
      copy := jsonb_set(copy, '{ai_data}', s.ai_data);
    else
      copy := jsonb_set(copy, '{ai_data,aiSettlement}', public._reader_face_told(rec, f));
    end if;
  end if;
  if jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object' and (s.ai_data) is distinct from (copy -> 'ai_data') then
    rec := public._gallery_unseen_powers(s.ai_data -> 'aiSettlement', s.data);
    f := public._reader_face(rec, s.data, cards);
    was := was || rec;
    faces := faces || coalesce(f, 'null'::jsonb);
    sent := sent || coalesce(s.gallery_share_narrated, false);
    s.ai_data := jsonb_set(s.ai_data, '{aiSettlement}', public._reader_face_told(rec, f));
  end if;
  rec := s.data; -- the stored one, which a frozen page is read beside
  at := array_position(was, s.data);
  if at is not null then s.data := told[at]; end if;
  foreach k in array array['data', '$now_data'] loop
    at := case when jsonb_typeof(copy -> k) = 'object' then array_position(was, copy -> k) end;
    if at is not null then copy := jsonb_set(copy, array[k], told[at]); end if;
  end loop;
  foreach f in array mine loop
    continue when jsonb_typeof(f -> 'holder') is distinct from 'object' or jsonb_typeof(log) is distinct from 'object';
    log := public._gallery_mask_strings(public._reader_face_strings(log, f -> 'holder', f -> 'ids', true), public._reader_face_left(f -> 'holder'));
  end loop;
  foreach f in array its loop
    continue when jsonb_typeof(f -> 'holder') is distinct from 'object' or jsonb_typeof(copy) is distinct from 'object';
    if jsonb_typeof(copy -> 'campaign_state') = 'object' then
      copy := jsonb_set(copy, '{campaign_state}', public._gallery_mask_strings(public._reader_face_strings(copy -> 'campaign_state', f -> 'holder', f -> 'ids', true), public._reader_face_left(f -> 'holder')));
    end if;
    -- the tags
    if jsonb_typeof(copy -> 'gallery_tags') = 'array' then
      copy := jsonb_set(copy, '{gallery_tags}', (select coalesce(jsonb_agg(case when public._reader_face_named(public._reader_face_str(t.v), f -> 'holder') then f #> '{holder,folk,name}' else t.v end order by t.n), '[]'::jsonb)
                                                   from jsonb_array_elements(copy -> 'gallery_tags') with ordinality as t(v, n)));
    end if;
  end loop;
  -- a retiring frozen page inside the hides
  if jsonb_typeof(ov #> '{$veil,snapshot}') = 'object' then
    ov := jsonb_set(ov, '{$veil,snapshot}', public._gallery_unseen_powers(ov #> '{$veil,snapshot}', rec));
    f := public._reader_face(ov #> '{$veil,snapshot}', rec, cards);
    was := was || (ov #> '{$veil,snapshot}');
    faces := faces || coalesce(f, 'null'::jsonb);
    sent := sent || true;
    ov := jsonb_set(ov, '{$veil,snapshot}', public._reader_face_told(ov #> '{$veil,snapshot}', f));
  end if;
  if jsonb_typeof(copy #> '{gallery_member_overrides,$veil,snapshot}') = 'object' then
    copy := jsonb_set(copy, '{gallery_member_overrides,$veil,snapshot}', public._reader_face_record(public._gallery_unseen_powers(copy #> '{gallery_member_overrides,$veil,snapshot}', rec), rec));
  end if;
  -- the hides
  if cards and exists (select 1 from unnest(faces) as x(v) where jsonb_typeof(x.v) = 'object') then
    f := public._reader_face_maps(was, faces, sent);
    ov := public._reader_face_overrides(ov, f);
    foreach k in array array['gallery_member_overrides', '$now_overrides'] loop
      if jsonb_typeof(copy -> k) = 'object' then copy := jsonb_set(copy, array[k], public._reader_face_overrides(copy -> k, f)); end if;
    end loop;
  end if;
  s.gallery_member_overrides := ov;
  s.shared_copy := copy;
  s.campaign_state := log;
  return s;
end;
$$;

-- The maps of a row's settlements as one, for the hides alone (`was`, each beside its face and whether it is sent): each card at every address where
-- a settlement that is sent tells it, one that is sent as it stands at its own; a card none of those holds, where another's face tells it. `told`:
-- every address at which a card is sent.
create or replace function public._reader_face_maps(was jsonb[], faces jsonb[], sent boolean[])
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  with r as (select x.rec, x.face, x.sent, x.n from unnest(was, faces, sent) with ordinality as x(rec, face, sent, n)),
  stood as (
    select r.sent, e.key as a, b.v as at from r cross join lateral jsonb_each(r.face -> 'stands') as e cross join lateral jsonb_array_elements_text(e.value) as b(v) where jsonb_typeof(r.face) = 'object'
    union all
    select r.sent, c.a, c.a from r cross join lateral public._gallery_veil_cards(r.rec) as v(kind, card)
     cross join lateral (select v.kind || ':' || public._gallery_veil_card_id(v.kind, v.card) as a) as c where r.sent and jsonb_typeof(r.face) is distinct from 'object' and c.a is not null)
  select jsonb_build_object(
    'stands', (select coalesce(jsonb_object_agg(z.a, z.at), '{}'::jsonb) from (select x.a, jsonb_agg(distinct x.at) as at from stood as x where x.sent or not exists (select 1 from stood as o where o.sent and o.a = x.a) group by x.a) as z),
    'told', (select coalesce(jsonb_agg(distinct x.at), '[]'::jsonb) || '["government:seat"]'::jsonb from stood as x where x.sent),
    'older', (select coalesce(jsonb_object_agg(e.key, e.value order by r.sent, r.n desc), '{}'::jsonb) from r cross join lateral jsonb_each(r.face -> 'older') as e where jsonb_typeof(r.face) = 'object'),
    'ids', (select coalesce(jsonb_object_agg(e.key, e.value order by r.sent, r.n desc), '{}'::jsonb) from r cross join lateral jsonb_each(r.face -> 'ids') as e where jsonb_typeof(r.face) = 'object'));
$$;
revoke all on function public._reader_face_maps(jsonb[], jsonb[], boolean[]) from public, anon, authenticated;
revoke all on function public._reader_faced_row(public.settlements, boolean) from public, anon, authenticated;

-- What a closed card takes from the government (readerFace.js :: closedSeat; the kind's two fields), on every road: the seat's card, the
-- government's own card, and its fields, closed now or at the last press. Where any power's card is closed no reason that weighs the powers is told.
-- A copy from before the governments holds its government as the row that is marked: the same eyes, and that row's own description, take that row's words.
create or replace function public._reader_seat_cut(j jsonb, s public.settlements)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  seat jsonb := j #> '{powerStructure,seat}';
  closed text[];
  shut text[];
  spot integer;
  council jsonb;
  words_of text[]; -- the old council's row's
  words constant text[] := array['desc', 'modifier', 'modifiers'];
begin
  if jsonb_typeof(seat) is distinct from 'object' then
    select f.n - 1, f.v into spot, council
      from jsonb_array_elements(case when jsonb_typeof(j #> '{powerStructure,factions}') = 'array' then j #> '{powerStructure,factions}' else '[]'::jsonb end) with ordinality as f(v, n)
     where jsonb_typeof(f.v) = 'object' and (f.v -> 'isGoverning') = 'true'::jsonb order by f.n limit 1;
    words_of := words || array['description', 'crisisNote'];
    if spot is null or not council ?| words_of then return j; end if;
  end if;
  closed := public._closed_cards(s);
  shut := array(select l.a from unnest(array[s.gallery_member_overrides, s.shared_copy -> 'gallery_member_overrides']) as o(v)
           cross join lateral (select distinct on (x.d ->> 'address') x.d ->> 'address' as a, (x.d -> 'hidden') = 'true'::jsonb as h
                                 from jsonb_array_elements(case when jsonb_typeof(o.v #> '{$veil,deltas}') = 'array' then o.v #> '{$veil,deltas}' else '[]'::jsonb end) with ordinality as x(d, n)
                                where jsonb_typeof(x.d) = 'object' and jsonb_typeof(x.d -> 'address') = 'string' and jsonb_typeof(x.d -> 'hidden') = 'boolean'
                                  and (x.d ->> 'address') ~ '^(card:government:seat|field:government:seat:(description|why)|class:government:(description|why)|class:faction:description|field:faction:.+:description)$'
                                order by x.d ->> 'address', x.n desc) as l where l.h);
  if spot is not null then
    if shut && array['card:government:seat', 'field:government:seat:description', 'class:government:description', 'class:faction:description',
                       'field:faction:' || coalesce(public._gallery_veil_card_id('faction', council), '') || ':description']
      -- the power that holds the seat in the settlement as it is saved now
      or exists (select 1 from unnest(array[s.shared_copy -> '$now_data', s.data]) as r(v)
                  where jsonb_typeof(r.v #> '{powerStructure,seat}') = 'object'
                    and ('faction:' || public._gallery_veil_card_id('faction', jsonb_build_object('faction', r.v #> '{powerStructure,governingName}'))) = any(closed)) then
      return jsonb_set(j, array['powerStructure', 'factions', spot::text], council - words_of);
    end if;
    return j;
  end if;
  if ('faction:' || coalesce(public._gallery_veil_card_id('faction', jsonb_build_object('faction', j #> '{powerStructure,governingName}')), '')) = any(closed) then
    return jsonb_set(j, '{powerStructure,seat}', public._reader_seat_closed(seat));
  end if;
  if shut && array['card:government:seat', 'field:government:seat:description', 'class:government:description'] then
    seat := seat - words;
    if jsonb_typeof(seat #> '{crisis,government}') = 'object' then
      seat := jsonb_set(seat, '{crisis,government}', (seat #> '{crisis,government}') - words);
    end if;
  end if;
  if shut && array['card:government:seat', 'field:government:seat:why', 'class:government:why'] then
    seat := seat - 'why';
  elsif jsonb_typeof(seat -> 'why') = 'object' and exists (select 1 from unnest(closed) as c(x) where c.x like 'faction:%') then
    seat := jsonb_set(seat, '{why}', jsonb_build_object('seat', case when (seat #> '{why,seat}') = '"occupied"'::jsonb then '"occupied"'::jsonb else 'null'::jsonb end,
      'way', (select coalesce(jsonb_agg(r.v order by r.n), '[]'::jsonb) from jsonb_array_elements(case when jsonb_typeof(seat #> '{why,way}') = 'array' then seat #> '{why,way}' else '[]'::jsonb end) with ordinality as r(v, n)
               where coalesce(r.v ->> 'key', '') not in ('far_ahead', 'many_small', 'near_equal'))));
  end if;
  return jsonb_set(j, '{powerStructure,seat}', seat);
end;
$$;
revoke all on function public._reader_seat_cut(jsonb, public.settlements) from public, anon, authenticated;

-- -- 6. the roads: each function under a second name, its body as it stands, and the face laid round it --------------------------
do $do$
declare
  f record;
begin
  for f in select * from (values
      ('_shared_row', 'public.settlements, boolean', '_shared_row_as_laid'),
      ('_party_link_served', 'public.settlements', '_party_link_served_as_laid'),
      ('_shared_veil_whole', 'jsonb, jsonb, jsonb, public.settlements', '_shared_veil_whole_as_laid'),
      ('_shared_veil_frozen', 'jsonb, jsonb, jsonb, public.settlements', '_shared_veil_frozen_as_laid'),
      ('_gallery_tile_of', 'public.settlements', '_gallery_tile_of_as_laid'),
      -- 7, below
      ('_gallery_veil_card_id', 'text, jsonb', '_gallery_veil_card_id_as_laid'),
      ('_gallery_veil_cards', 'jsonb', '_gallery_veil_cards_as_laid'),
      ('_hides_carried', 'jsonb, jsonb, text[]', '_hides_carried_as_laid')) as v(name, args, laid) loop
    if to_regprocedure('public.' || f.laid || '(' || f.args || ')') is null then
      execute format('alter function public.%I(%s) rename to %I', f.name, f.args, f.laid);
    end if;
  end loop;
end;
$do$;

create or replace function public._shared_row(s public.settlements, hides boolean default true)
returns public.settlements
language sql
stable
set search_path = public, pg_temp
as $$
  -- asked for in FROM: in the select list it would be worked out once for every column
  select r.* from public._reader_faced_row(public._shared_row_as_laid(s, hides), false) as r;
$$;
revoke all on function public._shared_row(public.settlements, boolean) from public, anon, authenticated;

create or replace function public._party_link_served(s public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select public._party_link_served_as_laid(public._reader_faced_row(s, true)); -- the link is never the whole share
$$;
revoke all on function public._party_link_served(public.settlements) from public, anon, authenticated;

create or replace function public._shared_veil_whole(served jsonb, stored jsonb, record jsonb, s public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select public._reader_seat_cut(public._shared_veil_whole_as_laid(served, stored, record, s), s);
$$;
revoke all on function public._shared_veil_whole(jsonb, jsonb, jsonb, public.settlements) from public, anon, authenticated;

create or replace function public._shared_veil_frozen(frozen jsonb, record jsonb, served jsonb, s public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select public._reader_seat_cut(public._shared_veil_frozen_as_laid(frozen, record, served, s), s);
$$;
revoke all on function public._shared_veil_frozen(jsonb, jsonb, jsonb, public.settlements) from public, anon, authenticated;

create or replace function public._gallery_tile_of(s public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  -- whether it is the whole share is the copy's word, as every list reads it
  select public._gallery_tile_of_as_laid(case when (s.shared_copy -> 'gallery_share_dm') = 'true'::jsonb then s else public._reader_faced_row(s, true) end);
$$;
revoke all on function public._gallery_tile_of(public.settlements) from public, anon, authenticated;

-- -- 7. the government is a card kind of its own, with one card -----------------------------------------------------------------
-- These helpers are asked for every card of a read, so what is laid round them must cost nothing: the kinds stay one constant, laid down
-- here with the new kind in it, and the card's id is asked through a function the planner opens in place (it sets no path of its own and
-- names what it calls by its schema).
do $do$
begin
  execute format('create or replace function public._gallery_veil_kinds() returns jsonb language sql immutable set search_path = public, pg_temp as %L',
    format('select %L::jsonb', public._gallery_veil_kinds()
           || '{"government": {"floor": ["name", "title", "way"], "fields": {"description": ["desc", "modifier", "modifiers"], "why": ["why"]}}}'::jsonb));
end;
$do$;
revoke all on function public._gallery_veil_kinds() from public, anon, authenticated;

create or replace function public._gallery_veil_card_id(kind text, c jsonb)
returns text
language sql
immutable
as $$
  select case when kind = 'government' then 'seat' else public._gallery_veil_card_id_as_laid(kind, c) end;
$$;
revoke all on function public._gallery_veil_card_id(text, jsonb) from public, anon, authenticated;

create or replace function public._gallery_veil_cards(rec jsonb)
returns table (kind text, card jsonb)
language sql
immutable
set search_path = public, pg_temp
as $$
  select l.kind, l.card from public._gallery_veil_cards_as_laid(rec) as l
  union all
  select 'government', rec #> '{powerStructure,seat}' where jsonb_typeof(rec) = 'object' and jsonb_typeof(rec #> '{powerStructure,seat}') = 'object';
$$;
revoke all on function public._gallery_veil_cards(jsonb) from public, anon, authenticated;

-- A HIDE FOLLOWS THE SETTLEMENT INTO ITS NEW SHAPE: where a write gives the record its first `seat`, a hide on the card of the row that
-- governed closes the power in the seat and the government, and one on that card's description the government's too. It only
-- adds hides.
create or replace function public._hides_carried(old_rec jsonb, new_rec jsonb, addrs text[])
returns text[]
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  out text[] := public._hides_carried_as_laid(old_rec, new_rec, addrs);
  was text;
  now_id text;
begin
  if jsonb_typeof(new_rec #> '{powerStructure,seat}') is distinct from 'object' or jsonb_typeof(old_rec #> '{powerStructure,seat}') = 'object' or addrs is null then
    return out;
  end if;
  was := (select public._gallery_veil_card_id('faction', f.v)
            from jsonb_array_elements(case when jsonb_typeof(old_rec #> '{powerStructure,factions}') = 'array' then old_rec #> '{powerStructure,factions}' else '[]'::jsonb end) with ordinality as f(v, n)
           where jsonb_typeof(f.v) = 'object'
             and ((f.v -> 'isGoverning') = 'true'::jsonb or public._gallery_power_name(f.v) = public._gallery_power_name(jsonb_build_object('faction', old_rec #> '{powerStructure,governingName}')))
           order by ((f.v -> 'isGoverning') = 'true'::jsonb) is true desc, f.n limit 1);
  now_id := public._gallery_veil_card_id('faction', jsonb_build_object('faction', new_rec #> '{powerStructure,governingName}'));
  if was is null then return out; end if;
  if ('card:faction:' || was) = any(addrs) then
    out := out || array['card:government:seat'] || case when now_id is null or now_id = was then '{}'::text[] else array['card:faction:' || now_id] end;
  end if;
  if ('field:faction:' || was || ':description') = any(addrs) then
    out := out || array['field:government:seat:description'];
  end if;
  return coalesce((select array_agg(distinct x) from unnest(out) as x), '{}'::text[]);
end;
$$;
revoke all on function public._hides_carried(jsonb, jsonb, text[]) from public, anon, authenticated;

-- 228's press, word for word but for the two lines marked 254.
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
            or a ~ '^field:government:seat:(description|why)$') then -- 254: the government's two fields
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

-- -- 8. a shared map's members: 253's body, the lines marked 254 changed ------------------------------------------------------------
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
      'settlement',  (select public._reader_seat_cut(public._closed_cards_cut(public._gallery_veil_fields(p.j, s.data, public._gallery_veil_drawn(s.gallery_member_overrides, s.data, p.j, null), false) || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s)), s)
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

-- -- 9. the tiles, written again by what the page serves now (234's own last step); no trigger runs and no other column moves -------
alter table public.settlements disable trigger user;
update public.settlements s set gallery_tile = public._gallery_tile_of(s) where s.is_public and s.shared_copy is not null;
alter table public.settlements enable trigger user;

-- -----------------------------------------------------------------------------
-- 258_names_with_their_marks.sql
--
-- A NAME WITH ACCENTS AND ITS PLAIN LETTERS COMPARE AS ONE (the second chair's order of 2026-12-22). Joins after 257.
--
-- WRITTEN 2026-12-22, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   Wherever a withheld name is looked for in words on the served roads, the name and the words are read by their plain letters, on
--   both sides, whichever of the two carries the accents. The page's twins: src/domain/display/plainLetters.js (the same table) and
--   publicSafe.js :: foldCase, maskText.
--     1. _one_letter: a mark typed as a sign of its own is read with its letter, as one sign. _plain_letters: each marked letter of the
--        Latin alphabet as its plain one, its case kept, one sign for one. _odd_letters: the letters past Basic Latin a text holds.
--     2. _gallery_fold_case: lower case and plain letters, one sign for one; 217's table of case pairs stands under the name
--        _gallery_case_pairs. _gallery_fold_near: the same answer, a letter and its mark as one sign first.
--     3. _gallery_mask_text: a hidden power's name is masked wherever its letters stand; a text that holds none is handed back as it came.
--     4. _closed_strings_cut: a house held back whole is found by its own capitals, between the borders of words; a shown house's longer
--        name keeps its place, however either is spelt. _closed_strings_plain_cut is its walk, the names made plain once.
--        _closed_names_cut: a held house's name standing alone. A name that holds a quote or a backslash is found as any other is.
--     5. _page_fold: the page's folding of a chronicle's line, and plain letters; 225's table stands under the name _page_fold_pairs.
--
-- -- WHAT THIS DOES NOT DO
--   These answers are compared, and none is served: what is served keeps its accents. A letter with no single plain one (the sharp s,
--   ae, oe, thorn) is read as itself. No table, column or stored row is touched, and no reader's grant.
--
-- @rollback: drop function public._gallery_fold_case(text), public._page_fold(text); alter function public._gallery_case_pairs(text)
--   rename to _gallery_fold_case; alter function public._page_fold_pairs(text) rename to _page_fold; restate 243's _gallery_fold_near,
--   _gallery_mask_text, _closed_strings_cut and _closed_names_cut; then drop function public._closed_strings_plain_cut(jsonb, text[], text[]),
--   public._plain_letters(text), public._odd_letters(text), public._one_letter(text).
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. the letters ---------------------------------------------------------------------------------------
create or replace function public._one_letter(t text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  return case when octet_length(t) = char_length(t) or t is nfc normalized then t else normalize(t, NFC) end; -- in every script
end;
$$;
revoke all on function public._one_letter(text) from public, anon, authenticated;

-- the letters past Basic Latin that a text holds. translate() walks its whole table for each sign it does not find, so a table is asked
-- for these alone; for the whole text where they are more than a thousand
create or replace function public._odd_letters(t text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  odd text := regexp_replace(t, '[\x01-\x7f]+', '', 'g');
begin
  if char_length(odd) > 24 then
    odd := (select string_agg(distinct x.c collate "C", '') from regexp_split_to_table(odd, '') as x(c));
  end if;
  return odd;
end;
$$;
revoke all on function public._odd_letters(text) from public, anon, authenticated;

create or replace function public._plain_letters(t text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  odd text;
  many boolean;
  plain text;
begin
  if t !~ '[\u00c0-\u024f\u1e00-\u1eff\u212b]' then
    return t; -- no letter of the table
  end if;
  odd := public._odd_letters(t);
  many := char_length(odd) > 1000;
  plain := translate(case when many then t else odd end,
    -- <plain-letters-table>
    'ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝàáâãäåçèéêëìíîïðñòóôõöøùúûüýÿĀāĂăĄąĆćĈĉĊċČčĎďĐđĒēĔĕĖėĘęĚěĜĝĞğĠġĢģĤĥĦħĨĩĪīĬĭĮįİıĴĵĶķĹĺĻļĽľŁłŃńŅņŇňŌōŎŏŐőŔŕŖŗŘřŚśŜŝŞşŠšŢţŤťŦŧŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžƠơƯưǍǎǏǐǑǒǓǔǕǖǗǘǙǚǛǜǞǟǠǡǦǧǨǩǪǫǬǭǰǴǵǸǹǺǻȀȁȂȃȄȅȆȇȈȉȊȋȌȍȎȏȐȑȒȓȔȕȖȗȘșȚțȞȟȦȧȨȩȪȫȬȭȮȯȰȱȲȳḀḁḂḃḄḅḆḇḈḉḊḋḌḍḎḏḐḑḒḓḔḕḖḗḘḙḚḛḜḝḞḟḠḡḢḣḤḥḦḧḨḩḪḫḬḭḮḯḰḱḲḳḴḵḶḷḸḹḺḻḼḽḾḿṀṁṂṃṄṅṆṇṈṉṊṋṌṍṎṏṐṑṒṓṔṕṖṗṘṙṚṛṜṝṞṟṠṡṢṣṤṥṦṧṨṩṪṫṬṭṮṯṰṱṲṳṴṵṶṷṸṹṺṻṼṽṾṿẀẁẂẃẄẅẆẇẈẉẊẋẌẍẎẏẐẑẒẓẔẕẖẗẘẙẠạẢảẤấẦầẨẩẪẫẬậẮắẰằẲẳẴẵẶặẸẹẺẻẼẽẾếỀềỂểỄễỆệỈỉỊịỌọỎỏỐốỒồỔổỖỗỘộỚớỜờỞởỠỡỢợỤụỦủỨứỪừỬửỮữỰựỲỳỴỵỶỷỸỹÅ',
    'AAAAAACEEEEIIIIDNOOOOOOUUUUYaaaaaaceeeeiiiidnoooooouuuuyyAaAaAaCcCcCcCcDdDdEeEeEeEeEeGgGgGgGgHhHhIiIiIiIiIiJjKkLlLlLlLlNnNnNnOoOoOoRrRrRrSsSsSsSsTtTtTtUuUuUuUuUuUuWwYyYZzZzZzOoUuAaIiOoUuUuUuUuUuAaAaGgKkOoOojGgNnAaAaAaEeEeIiIiOoOoRrRrUuUuSsTtHhAaEeOoOoOoOoYyAaBbBbBbCcDdDdDdDdDdEeEeEeEeEeFfGgHhHhHhHhHhIiIiKkKkKkLlLlLlLlMmMmMmNnNnNnNnOoOoOoOoPpPpRrRrRrRrSsSsSsSsSsTtTtTtTtUuUuUuUuUuVvVvWwWwWwWwWwXxXxYyZzZzZzhtwyAaAaAaAaAaAaAaAaAaAaAaAaEeEeEeEeEeEeEeEeIiIiOoOoOoOoOoOoOoOoOoOoOoOoUuUuUuUuUuUuUuYyYyYyYyA'
    -- </plain-letters-table>
    );
  return case when many then plain else translate(t, odd, plain) end;
end;
$$;
revoke all on function public._plain_letters(text) from public, anon, authenticated;

-- -- 2. the fold: 217's table under a name of its own, and the fold laid round it ------------------------
do $do$
begin
  if to_regprocedure('public._gallery_case_pairs(text)') is null then
    alter function public._gallery_fold_case(text) rename to _gallery_case_pairs;
  end if;
  if to_regprocedure('public._page_fold_pairs(text)') is null then
    alter function public._page_fold(text) rename to _page_fold_pairs;
  end if;
end;
$do$;
revoke all on function public._gallery_case_pairs(text) from public, anon, authenticated;
revoke all on function public._page_fold_pairs(text) from public, anon, authenticated;

create or replace function public._gallery_fold_case(t text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  odd text;
begin
  if octet_length(t) = char_length(t) then
    return lower(t collate "C"); -- Basic Latin alone
  end if;
  odd := public._odd_letters(t);
  if char_length(odd) > 1000 then
    return public._gallery_case_pairs(public._plain_letters(t));
  end if;
  return translate(lower(t collate "C"), odd, public._gallery_case_pairs(public._plain_letters(odd)));
end;
$$;
revoke all on function public._gallery_fold_case(text) from public, anon, authenticated;

create or replace function public._gallery_fold_near(t text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  return public._gallery_fold_case(public._one_letter(t));
end;
$$;
revoke all on function public._gallery_fold_near(text) from public, anon, authenticated;

-- -- 3. the mask of words: 243's body --------------------------------------------------------------------
create or replace function public._gallery_mask_text(t text, names text[])
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  came constant text := t; -- 258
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
  -- 258: the text and the names, each letter and its mark one sign; Basic Latin alone folds as lower() does, and sooner
  if octet_length(t) > char_length(t) then
    t := replace(public._one_letter(t), mark, '');
    hay := public._gallery_fold_case(t);
  else
    hay := lower(t collate "C");
  end if;
  size := char_length(t);
  -- the text is folded once; it stays the fold of the text as each name is masked (the mark is its own fold)
  -- 243: a text that holds none of the names is answered at once; the names are put in their order for a text that holds one
  foreach nm in array names loop
    if octet_length(nm) > char_length(nm) then
      nm := replace(public._one_letter(nm), mark, '');
      needle := case when char_length(nm) <= size then public._gallery_fold_case(nm) else '' end;
    else
      needle := lower(nm collate "C");
    end if;
    pos := case when needle <> '' then strpos(hay, needle) end;
    exit when pos > 0;
  end loop;
  if pos is null or pos = 0 then
    return came;
  end if;
  for nm in select x.n from unnest(names) as u(n) cross join lateral (values (replace(public._one_letter(u.n), mark, ''))) as x(n)
             where x.n <> '' and char_length(x.n) <= size
             order by char_length(x.n) desc, x.n collate "C" loop
    needle := public._gallery_fold_case(nm);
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

-- -- 4. the cut of strings: 243's body as the walk, and the names made plain once round it ---------------
create or replace function public._closed_strings_plain_cut(j jsonb, hidden text[], longer text[])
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
  cover int4range[];
  whole text; -- 243
begin
  if jsonb_typeof(j) = 'string' then
    s := public._plain_letters(public._one_letter(j #>> '{}')); -- 258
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
  whole := public._plain_letters(public._one_letter(j::text)); -- 243: written out once, not once a name; 258: its letters plain
  if not exists (select 1 from unnest(hidden) as x(t) where position(substring(to_jsonb(x.t)::text from '^"(.*)"$') in whole) > 0) then -- 258: a name as the written part holds it
    return j;
  end if;
  -- 243: a fence in each: a part is cut once, though its answer is read twice
  if jsonb_typeof(j) = 'object' then
    return (select coalesce(jsonb_object_agg(e.key, v.v), '{}'::jsonb)
              from jsonb_each(j) as e
             cross join lateral (select public._closed_strings_plain_cut(e.value, hidden, longer) as v offset 0) as v
             where v.v is not null);
  end if;
  return (select coalesce(jsonb_agg(v.v order by x.n), '[]'::jsonb)
            from jsonb_array_elements(j) with ordinality as x(e, n)
           cross join lateral (select public._closed_strings_plain_cut(x.e, hidden, longer) as v offset 0) as v
           where v.v is not null);
end;
$$;
revoke all on function public._closed_strings_plain_cut(jsonb, text[], text[]) from public, anon, authenticated;

create or replace function public._closed_strings_cut(j jsonb, hidden text[], longer text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  held text[];
begin
  if cardinality(hidden) = 0 or j is null then
    return j;
  end if;
  held := array(select distinct public._plain_letters(public._one_letter(x)) from unnest(hidden) as x);
  -- the longer names of the houses the value itself shows stand beside `longer`, for the two may be spelt otherwise
  return public._closed_strings_plain_cut(j, held, array(
    select public._plain_letters(public._one_letter(x)) from unnest(longer) as x
    union
    select l.p from jsonb_array_elements(case when jsonb_typeof(j -> 'institutions') = 'array' then j -> 'institutions' else '[]'::jsonb end) as i(v)
     cross join lateral (select public._plain_letters(public._one_letter(i.v ->> 'name')) as nm offset 0) as n
     cross join lateral unnest(case when exists (select 1 from unnest(held) as x where position(x in n.nm) > 0) then public._page_house_forms(i.v) end) as f(t)
     cross join lateral (select public._plain_letters(public._one_letter(f.t)) as p offset 0) as l
     where exists (select 1 from unnest(held) as x where char_length(l.p) > char_length(x) and position(x in l.p) > 0)));
end;
$$;

-- a held house's name where it stands alone: 243's body, a name looked for as the written part holds it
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
  if not exists (select 1 from unnest(names) as i where position(substring(to_jsonb(i)::text from '^"(.*)"$') in whole) > 0) then -- 258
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

-- -- 5. the page's folding of a line, and plain letters ----------------------------------------------------
create or replace function public._page_fold(t text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  odd text;
begin
  t := public._one_letter(t);
  if octet_length(t) = char_length(t) then
    return upper(t collate "C"); -- Basic Latin alone
  end if;
  odd := public._odd_letters(t);
  if char_length(odd) > 1000 then
    return public._page_fold_pairs(public._plain_letters(t));
  end if;
  return translate(upper(t collate "C"), odd, public._page_fold_pairs(public._plain_letters(odd)));
end;
$$;
revoke all on function public._page_fold(text) from public, anon, authenticated;

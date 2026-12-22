-- -----------------------------------------------------------------------------
-- 248_makers_own_words.sql
--
-- READERS ARE GIVEN THE MAKER'S WORDS (row 1223 of the owner's sheet 10). Joins after 247.
--
-- WRITTEN 2026-12-22, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   Wherever a part is served, the words its maker wrote for it are served in place of the forged words, in the served record
--   itself: on the listed read, the players' read, the import read and both previews. No list of edits is served.
--     1. A press ("Share", "Update shared page") marks its copy ('own_words'). A copy with no such mark is served as it was.
--     2. The words are placed last, over the record as every hide and mask has left it, and only where the thing they replace is
--        itself served: a card, a field or a line held back, at the press or since, takes its words with it.
--     3. On the page's reads a field so placed is a string that opens with one mark (U+E000 to U+E017), which says that the maker's
--        markup follows and the look it is set in (the font, the size, the ink); a field whose words the maker took out is the mark
--        alone. The import read is given plain words, and loses such a field.
--     4. A held name in the words is treated as in forged prose: a hidden power's name is masked, words that name a house held back
--        whole are withheld whole. The names are looked for in the words as a reader reads them, their markup off; where a name shows
--        there alone, or in a link's address, the field is withheld. The signs a keyboard writes for the apostrophe, the quote and
--        the hyphen are read as the plain ones; a house's name of two words or more is found in a link's address in any letter case.
--     5. A renamed event keeps the id its forged name gives it. Closed, it is served by its maker's name alone.
--     6. An entry's words hold at most 40,000 characters, markup and all, and a link's address at most 2,000.
--
-- -- WHAT THIS DOES NOT DO
--   A shared map's member and the retiring frozen page are read as they were. No table, column or stored row is touched, and no
--   reader's grant. The Gallery's tile (234) prints no part a maker can edit, so no tile is written again; the record it is worked
--   out from takes the same step as the listed read.
--
-- @rollback: re-run 243's _shared_veil_now and _party_link_served, 226's import_gallery_dossier, 228's update_shared_page,
--   234's _dossier_edits_guard and 242's _dossier_edits_check; then drop function public._own_words_placed(jsonb, public.settlements, text[], text),
--   public._own_words_served(text, text[], text[], text[], boolean), public._own_words_names_house(text, text[], text[]),
--   public._own_words_signs(text),
--   public._own_words_link(text), public._own_words_text(text), public._own_words_cards(jsonb).
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. an entry's words as plain words (the page's twin: src/domain/editKit/ownWords.js :: ownWordsText); null where they cannot
-- be read for sure (an entity outside the table, a mark that turns the direction of writing)
create or replace function public._own_words_text(html text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  t text := coalesce(html, '');
  m text[];
  n integer;
begin
  t := regexp_replace(translate(t, chr(8203) || chr(8204) || chr(8205) || chr(8206) || chr(8207) || chr(8288) || chr(65279) || chr(173) || chr(65535), ''), '[' || chr(57344) || '-' || chr(57599) || ']', '', 'g');
  -- a name's own reference is read as the name
  t := translate(regexp_replace(t, '⟦(entity|pronoun):([^|]+)\|([^⟧]+)⟧', '\3', 'g'), '⟦⟧', '');
  t := regexp_replace(t, '</?(p|ul|ol|li|h3|h4)>|<br ?/?>', chr(10), 'gi');
  t := regexp_replace(t, '<[^>]*>', '', 'g');
  for m in select distinct regexp_matches(t, '&#([0-9]{1,7});', 'g') loop
    n := m[1]::integer;
    if n < 32 or n > 1114111 or n between 55296 and 57343 then return null; end if;
    t := replace(t, '&#' || m[1] || ';', case when n = 38 then '&amp;' else chr(n) end);
  end loop;
  for m in select distinct regexp_matches(t, '&#[xX]([0-9a-fA-F]{1,6});', 'g') loop
    n := ('x' || lpad(m[1], 8, '0'))::bit(32)::integer;
    if n < 32 or n > 1114111 or n between 55296 and 57343 then return null; end if;
    t := regexp_replace(t, '&#[xX]' || m[1] || ';', case when n = 38 then '&amp;' when n = 92 then '\\' else chr(n) end, 'g');
  end loop;
  t := replace(replace(replace(replace(replace(t, '&nbsp;', ' '), '&lt;', '<'), '&gt;', '>'), '&quot;', '"'), '&apos;', '''');
  if regexp_replace(t, '&amp;', '', 'g') ~ '&[A-Za-z#][A-Za-z0-9]*;' then return null; end if;
  t := replace(t, '&amp;', '&');
  -- what an entity wrote is held to the same marks
  t := regexp_replace(translate(t, chr(8203) || chr(8204) || chr(8205) || chr(8206) || chr(8207) || chr(8288) || chr(65279) || chr(173) || chr(65535), ''), '[' || chr(57344) || '-' || chr(57599) || ']', '', 'g');
  if t ~ ('[' || chr(8234) || '-' || chr(8238) || chr(8294) || '-' || chr(8297) || ']') then return null; end if;
  t := translate(t, '<>', '');
  t := regexp_replace(t, '[ \t\r\f\v' || chr(160) || ']+', ' ', 'g');
  t := regexp_replace(t, ' ?\n[ \n]*', chr(10), 'g');
  if octet_length(t) <> char_length(t) and t is not nfc normalized then t := normalize(t, NFC); end if; -- a letter and its mark as one sign, in every script
  return btrim(t, ' ' || chr(10));
end;
$$;
revoke all on function public._own_words_text(text) from public, anon, authenticated;

-- -- 2. a link's address as words: its codes read, each joining mark one space; null where it cannot be read
create or replace function public._own_words_link(address text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  h text;
begin
  select string_agg(case when m[1] like '\%__' then substr(m[1], 2) else encode(convert_to(m[1], 'UTF8'), 'hex') end, '' order by n) into h
    from regexp_matches(coalesce(public._own_words_text(address), ''), '(%[0-9a-fA-F]{2}|.)', 'g') with ordinality as x(m, n);
  return btrim(regexp_replace(public._own_words_text(convert_from(decode(coalesce(h, ''), 'hex'), 'UTF8')), '[-_+./?=&#: ]+', ' ', 'g'));
exception when others then
  return null;
end;
$$;
revoke all on function public._own_words_link(text) from public, anon, authenticated;

-- -- 3. the signs a keyboard writes for the plain apostrophe, the plain quote and the hyphen, read as the plain ones (one sign for one),
-- and a letter and its mark as one sign, in the words and in the names alike
create or replace function public._own_words_signs(t text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select translate(case when octet_length(t) <> char_length(t) and t is not nfc normalized then normalize(t, NFC) else t end, chr(8216) || chr(8217) || chr(700) || chr(8242) || chr(180) || chr(96) || chr(8220) || chr(8221)
                      || chr(8208) || chr(8209) || chr(8210) || chr(8211) || chr(8212) || chr(8213) || chr(8722), repeat('''', 6) || repeat('"', 2) || repeat('-', 7));
$$;
revoke all on function public._own_words_signs(text) from public, anon, authenticated;

-- -- 3b. whether words name a house held back whole: 225's line rule, asked of one string, its signs plain on both sides
create or replace function public._own_words_names_house(words text, hidden text[], longer text[])
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select cardinality(hidden) > 0 and public._closed_strings_cut(to_jsonb(public._own_words_signs(words)),
    array(select public._own_words_signs(x) from unnest(hidden) as x), array(select public._own_words_signs(x) from unnest(longer) as x)) is null;
$$;
revoke all on function public._own_words_names_house(text, text[], text[]) from public, anon, authenticated;

-- -- 4. an entry's words as a read serves them: null where the field is withheld, empty where the maker took the words out
create or replace function public._own_words_served(html text, powers text[], hidden text[], longer text[], plain boolean)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  h text := html;
  eye text := public._own_words_text(html);
  names text[]; -- the hidden powers' names, and each with its signs plain
  spelt text[];
  bare text[]; -- the forms of the houses held back, and each as an address writes it
  link text;
  a text;
  pass integer;
begin
  if eye is null then
    return null; -- words that cannot be read for sure
  end if;
  if eye = '' then
    return '';
  end if;
  h := regexp_replace(translate(h, chr(8203) || chr(8204) || chr(8205) || chr(8206) || chr(8207) || chr(8288) || chr(65279) || chr(173) || chr(65535), ''),
                      '[' || chr(57344) || '-' || chr(57599) || ']', '', 'g');
  h := translate(regexp_replace(h, '⟦(entity|pronoun):([^|]+)\|([^⟧]+)⟧', '\3', 'g'), '⟦⟧', '');
  eye := public._own_words_signs(regexp_replace(eye, '\s+', ' ', 'g'));
  if cardinality(powers) > 0 then
    names := array(select x from unnest(powers) as x union select public._own_words_signs(x) from unnest(powers) as x);
    spelt := names || array(select replace(replace(replace(x, '&', '&amp;'), '<', '&lt;'), '>', '&gt;') from unnest(names) as x where x ~ '[&<>]');
    -- each run of words between two marks of markup, as forged prose is masked (a name as the markup writes it, too): the words as
    -- they stand, then, where a name still shows, the words with their signs plain
    for pass in 1 .. 2 loop
      exit when public._gallery_mask_text(eye, names) is not distinct from eye;
      select string_agg(case when m[1] like '<%' then m[1]
                             else public._gallery_mask_text(case when pass = 2 then public._own_words_signs(m[1]) else m[1] end, spelt) end, '' order by n) into h
        from regexp_matches(h, '(<[^>]*>|[^<]+|<)', 'g') with ordinality as x(m, n);
      eye := public._own_words_signs(regexp_replace(public._own_words_text(h), '\s+', ' ', 'g'));
    end loop;
    if eye is null or public._gallery_mask_text(eye, names) is distinct from eye then
      return null; -- the name shows only as a reader reads the words
    end if;
  end if;
  if public._own_words_names_house(eye, hidden, longer) then
    return null;
  end if;
  if plain then
    return public._own_words_text(h);
  end if;
  if cardinality(powers) + cardinality(hidden) > 0 then
    bare := hidden || array(select regexp_replace(public._own_words_signs(x), '[-_+./?=&#: ]+', ' ', 'g') from unnest(hidden) as x);
    for a in select m[1] from regexp_matches(h, '<a [^>]*href="([^"]*)"', 'gi') as x(m) loop
      -- an address writes a space by a joining mark, so a name is read there with its own marks so too; and it is written in small
      -- letters, so a house's name of two words or more is looked for there in any letter case
      link := public._own_words_signs(public._own_words_link(a));
      if link is null
         or public._gallery_mask_text(link, names || array(select regexp_replace(x, '[-_+./?=&#: ]+', ' ', 'g') from unnest(names) as x)) is distinct from link
         or public._own_words_names_house(link, bare, longer)
         or public._own_words_names_house(public._gallery_fold_case(link),
              array(select public._gallery_fold_case(x) from unnest(bare) as x where public._own_words_signs(x) ~ '[[:alnum:]][^[:alnum:]]*[^[:alnum:]''][^[:alnum:]]*[[:alnum:]]'),
              array(select public._gallery_fold_case(x) from unnest(longer) as x)) then
        return null;
      end if;
    end loop;
  end if;
  -- the site's own cleaner on the way out: markup it does not allow is not served; the words stand without it
  if position('<' in regexp_replace(h, '</?(b|strong|i|em|u|p|ul|ol|li|h3|h4|span)>|<br ?/?>|</a>|<a( href="(https?://|mailto:)[^"]*")?( target="_blank" rel="noopener noreferrer nofollow")?>', '', 'gi')) > 0 then
    h := replace(replace(public._own_words_text(h), '&', '&amp;'), chr(10), '<br>');
  end if;
  return h;
end;
$$;
revoke all on function public._own_words_served(text, text[], text[], text[], boolean) from public, anon, authenticated;

-- -- 5. the cards an edit may name, each by its address, with every place that answers to it (read once a read)
create or replace function public._own_words_cards(j jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_object_agg(g.a, g.n), '{}'::jsonb)
    from (select 'card:' || h.kind || ':' || public._gallery_veil_card_id(h.kind, c.v) as a, jsonb_agg(c.n - 1 order by c.n) as n
            from (values ('event', j #> '{history,historicalEvents}'), ('tension', j #> '{history,currentTensions}'),
                         ('npc', j -> 'npcs'), ('relationship', j -> 'relationships')) as h(kind, l)
           cross join lateral jsonb_array_elements(case when jsonb_typeof(h.l) = 'array' then h.l else '[]'::jsonb end) with ordinality as c(v, n)
           where jsonb_typeof(c.v) = 'object'
           group by 1) as g
   where g.a is not null;
$$;
revoke all on function public._own_words_cards(jsonb) from public, anon, authenticated;

-- -- 6. THE WORDS IN PLACE, over the record as a read serves it. `closed`: the cards closed on this read. `road`: 'page', 'link' (the
-- players' read, which takes no switch) or 'import' (plain words).
create or replace function public._own_words_placed(served jsonb, s public.settlements, closed text[], road text)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  recs jsonb;
  src jsonb; -- the copy's forged record, its editable lists alone
  w jsonb; -- the served record, the same lists alone
  scards jsonb;
  wcards jsonb;
  powers text[] := '{}';
  hidden text[] := '{}';
  shown text[] := '{}';
  e jsonb;
  part text;
  kind text;
  key text;
  home text[];
  rp text[];
  sp text[];
  lst jsonb;
  was jsonb;
  one integer;
  t text;
  gone jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(served) is distinct from 'object' or (s.shared_copy -> 'own_words') is distinct from 'true'::jsonb
     or (s.shared_copy -> '$laid') is distinct from 'true'::jsonb or jsonb_typeof(s.dossier_edits) is distinct from 'array'
     or jsonb_array_length(s.dossier_edits) = 0 then
    return served;
  end if;
  -- the names forged prose is masked of on this read
  recs := jsonb_build_array(s.data, case when s.gallery_share_narrated then s.ai_data -> 'aiSettlement' end);
  if road = 'link' or s.gallery_share_dm is not true then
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
  src := jsonb_strip_nulls(jsonb_build_object('npcs', s.data -> 'npcs', 'relationships', s.data -> 'relationships', 'arrivalScene', s.data -> 'arrivalScene',
    'settlementReason', s.data -> 'settlementReason', 'history', jsonb_build_object('founding', s.data #> '{history,founding}',
    'historicalEvents', s.data #> '{history,historicalEvents}', 'currentTensions', s.data #> '{history,currentTensions}')));
  w := (select coalesce(jsonb_object_agg(x.key, x.value), '{}'::jsonb) from jsonb_each(served) as x where x.key in ('npcs', 'relationships', 'arrivalScene', 'settlementReason'))
       || jsonb_build_object('history', (select coalesce(jsonb_object_agg(x.key, x.value), '{}'::jsonb)
            from jsonb_each(case when jsonb_typeof(served -> 'history') = 'object' then served -> 'history' else '{}'::jsonb end) as x
           where x.key in ('founding', 'historicalEvents', 'currentTensions')));
  scards := public._own_words_cards(src);
  wcards := public._own_words_cards(w);
  for e in select x.v from jsonb_array_elements(s.dossier_edits) with ordinality as x(v, n) order by x.n loop
    part := e ->> 'part';
    key := e -> 'field' ->> 0;
    continue when not coalesce(key = any(public._edit_part_fields(part)), false) or jsonb_array_length(e -> 'field') > 2;
    kind := substring(part from '^card:([a-z]+):');
    -- the thing replaced, as the copy holds it
    if kind is null then
      home := case when part = 'part:history.founding' then array['history', 'founding'] else '{}'::text[] end;
      rp := home;
      sp := home;
    else
      home := case kind when 'event' then array['history', 'historicalEvents'] when 'tension' then array['history', 'currentTensions']
                        when 'npc' then array['npcs'] else array['relationships'] end;
      lst := scards -> part;
      continue when lst is null or jsonb_array_length(lst) <> 1;
      rp := home || (lst ->> 0);
      -- and where the read serves it: by its address; by the address its masked words give it; by the forged words, where one card holds them
      lst := wcards -> part;
      if lst is null and cardinality(powers) > 0 then
        lst := wcards -> ('card:' || kind || ':' || public._gallery_veil_card_id(kind, public._gallery_mask_strings(src #> rp, powers)));
      end if;
      if lst is null and key <> 'name' and jsonb_array_length(e -> 'field') = 1 then
        select jsonb_agg(x.n - 1) into lst
          from jsonb_array_elements(case when jsonb_typeof(w #> home) = 'array' then w #> home else '[]'::jsonb end) with ordinality as x(v, n)
         where jsonb_typeof(x.v) = 'object' and x.v -> key = src #> (rp || key)
           and (select count(*) from jsonb_array_elements(src #> home) as y(v) where jsonb_typeof(y.v) = 'object' and y.v -> key = src #> (rp || key)) = 1;
      end if;
      continue when lst is null or jsonb_array_length(lst) <> 1;
      sp := home || (lst ->> 0);
    end if;
    rp := rp || key;
    sp := sp || key;
    if jsonb_array_length(e -> 'field') = 2 then
      -- a line of a list: at its own place where the list is served whole, else where the one line of the same words stands
      was := src #> rp;
      lst := w #> sp;
      rp := rp || (e -> 'field' ->> 1);
      continue when jsonb_typeof(lst) is distinct from 'array' or jsonb_typeof(was) is distinct from 'array';
      if jsonb_array_length(lst) = jsonb_array_length(was) then
        sp := sp || (e -> 'field' ->> 1);
      else
        select case when count(*) = 1 then min(x.n) - 1 end into one
          from jsonb_array_elements(lst) with ordinality as x(v, n)
         where x.v = src #> rp and (select count(*) from jsonb_array_elements(was) as y(v) where y.v = src #> rp) = 1;
        continue when one is null;
        sp := sp || one::text;
      end if;
    end if;
    continue when jsonb_typeof(src #> rp) is distinct from 'string' or btrim(src #>> rp) = ''
               or jsonb_typeof(w #> sp) is distinct from 'string' or btrim(w #>> sp) = '';
    t := public._own_words_served(e ->> 'html', powers, hidden, shown, road = 'import');
    if key = 'name' then
      lst := w #> sp[1 : cardinality(sp) - 1];
      -- an event the record keys by its name keeps the id its forged name gave it
      if not coalesce(jsonb_typeof(lst -> 'id') = 'string' and (lst ->> 'id') <> '', false) then
        w := jsonb_set(w, sp[1 : cardinality(sp) - 1] || 'id'::text, to_jsonb(public._gallery_veil_card_id('event', lst)));
      end if;
      -- a card sent by its name alone, whose name is withheld, is sent by its kind's word
      if t is null and not exists (select 1 from jsonb_object_keys(lst) as o(x) where o.x not in ('id', 'name', 'title', 'label')) then
        w := jsonb_set(w, sp, '"Event"');
        continue;
      end if;
    end if;
    if t is null or (t = '' and road = 'import') then
      gone := gone || jsonb_build_array(to_jsonb(sp));
    else
      w := jsonb_set(w, sp, to_jsonb(case when road = 'import' then t
        else chr(57344 + case when e ->> 'font' = 'nunito' then 12 else 0 end + case e ->> 'size' when 'small' then 0 when 'large' then 8 else 4 end
                       + case e ->> 'ink' when 'sepia' then 1 when 'red' then 2 when 'slate' then 3 else 0 end) || t end));
    end if;
  end loop;
  -- a field withheld leaves, the last line of a list first, so no line before it moves
  for e in select g.v from jsonb_array_elements(gone) as g(v)
            order by case when g.v ->> -1 ~ '^[0-9]+$' then (g.v ->> -1)::integer else -1 end desc loop
    w := w #- array(select jsonb_array_elements_text(e));
  end loop;
  served := (served - array['npcs', 'relationships', 'arrivalScene', 'settlementReason']) || (w - 'history');
  if jsonb_typeof(served -> 'history') = 'object' then
    served := jsonb_set(served, '{history}', ((served -> 'history') - array['founding', 'historicalEvents', 'currentTensions']) || (w -> 'history'));
  end if;
  return served;
end;
$$;
revoke all on function public._own_words_placed(jsonb, public.settlements, text[], text) from public, anon, authenticated;

-- -- 7. the press (228's body, one line more) ------------------------------------------------------------------------------
create or replace function public.update_shared_page(target_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  stamp timestamptz := now();
  r public.settlements;
  held text[];
  loose_events boolean;
  kept jsonb;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then raise exception 'account is not active'; end if;
  select s.* into r from public.settlements s
   where s.id = target_id and s.user_id = auth.uid()
     and (s.is_public or s.unlisted_slug is not null)
     and s.admin_deleted_at is null
     and s.access_state = 'active'
     for update;
  if not found then raise exception 'Not found, not shared or not owned by caller'; end if;
  -- (S7) the cards every copy the press leaves holds, by their true ids and the ids the page draws them by
  with copies(rec) as (
    select r.data
    union all select public._gallery_unseen_powers(r.ai_data -> 'aiSettlement', r.data)
     where r.ai_data is not null and jsonb_typeof(r.ai_data -> 'aiSettlement') = 'object'
  ), cards(kind, card) as (
    select v.kind, v.card from copies c cross join lateral public._gallery_veil_cards(c.rec) as v(kind, card)
    union all
    select v.kind, v.card from copies c cross join lateral public._gallery_veil_cards(public._gallery_sanitize_public_json(c.rec)) as v(kind, card)
  )
  select coalesce(array_agg(distinct x.kind || ':' || x.id) filter (where x.id is not null), '{}'::text[]),
         coalesce(bool_or(x.kind = 'event' and not coalesce(jsonb_typeof(x.card -> 'id') = 'string' and (x.card ->> 'id') <> '', false)), false)
    into held, loose_events
    from (select c.kind, c.card, public._gallery_veil_card_id(c.kind, c.card) as id from cards c) as x;
  if jsonb_typeof(r.gallery_member_overrides #> '{$veil,deltas}') = 'array' then
    select coalesce(jsonb_agg(t.d order by t.n), '[]'::jsonb) into kept
      from jsonb_array_elements(r.gallery_member_overrides #> '{$veil,deltas}') with ordinality as t(d, n)
     cross join lateral (select substring(t.d ->> 'address' from '^(?:card|field):([^:]+):') as kind,
                                coalesce(substring(t.d ->> 'address' from '^card:[^:]+:(.+)$'),
                                         substring(t.d ->> 'address' from '^field:[^:]+:(.+):[^:]+$')) as id) as a
     where not (jsonb_typeof(t.d) = 'object' and (t.d -> 'hidden') = 'true'::jsonb and jsonb_typeof(t.d -> 'address') = 'string'
                and a.kind in ('institution', 'faction', 'event', 'tension', 'conflict', 'relationship') and a.id is not null
                and not ((a.kind || ':' || a.id) = any(held))
                and not (a.kind = 'event' and loose_events));
    r.gallery_member_overrides := jsonb_set(r.gallery_member_overrides, '{$veil,deltas}', kept);
  end if;
  update public.settlements s
     set gallery_member_overrides = public._without_frozen_page(r.gallery_member_overrides),
         shared_copy = jsonb_build_object(
           'data', s.data,
           'ai_data', s.ai_data,
           'gallery_share_narrated', coalesce(s.gallery_share_narrated, false),
           'gallery_share_dm', coalesce(s.gallery_share_dm, false),
           'gallery_member_overrides', public._without_frozen_page(r.gallery_member_overrides),
           'campaign_state', case when s.campaign_state ? 'eventLog'
                                  then jsonb_build_object('eventLog', s.campaign_state -> 'eventLog') end,
           'dossier_edits', s.dossier_edits,
           -- the Sharing fields (Y-7 point 6): readers see them as they stood at the press
           'gallery_title', s.gallery_title,
           'gallery_summary', s.gallery_summary,
           'gallery_description', s.gallery_description,
           'gallery_image_url', s.gallery_image_url,
           'gallery_image_alt', s.gallery_image_alt,
           'gallery_tags', to_jsonb(s.gallery_tags),
           -- (B1, EDIT MODE 10) the positive mark of a copy taken under the new rules: only a press or a share that begins writes it
           'pressed', true,
           -- 248: the mark of a copy whose words readers are given
           'own_words', true),
         shared_at = stamp
   where s.id = r.id;
  return stamp;
end;
$$;
revoke all on function public.update_shared_page(uuid) from public, anon;
grant execute on function public.update_shared_page(uuid) to authenticated;

-- -- 8. a share that begins is a press (234's body, one line more) ---------------------------------------------------------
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
      'pressed', true,
      -- 248: the mark of a copy whose words readers are given
      'own_words', true);
    new.shared_at := now();
  end if;
  return new;
end;
$$;
revoke all on function public._dossier_edits_guard() from public, anon, authenticated;

-- -- 9. the listed read and the tile's record, by the one step both take (243's body, one call more) -----------------------
create or replace function public._shared_veil_now(served jsonb, stored jsonb, record jsonb, s public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  -- 248: last, the maker's words in place of the forged words
  select public._own_words_placed(public._page_door_cut(
           case when cardinality(d.ids) > 0
                then public._closed_cards_cut(w.j, d.ids, (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb)
                else w.j end, s), s, c.every || d.ids, 'page')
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
revoke all on function public._shared_veil_now(jsonb, jsonb, jsonb, public.settlements) from public, anon, authenticated;

-- -- 10. the players' read (243's body, one call more) ---------------------------------------------------------------------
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
  -- 248: last, the maker's words in place of the forged words
  cross join lateral (select public._own_words_placed(public._page_door_cut(
      case when cardinality(drawn.ids) > 0
           then public._closed_cards_cut(whole.j, drawn.ids, (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb)
           else whole.j end,
      c.closed, false, '{}'::text[]), s, c.every || drawn.ids, 'link') as j
    offset 0) fin; -- (17); (18; SERVER-VEIL 24, D2); (SERVER-VEIL 26, G3) a fence: the veil's work done once a read, though read twice above
$$;
revoke all on function public._party_link_served(public.settlements) from public, anon, authenticated;

-- -- 11. the import read (226's body, one call more; its grants as they stand) ---------------------------------------------
create or replace function public.import_gallery_dossier(dossier_slug text)
returns table (
  id uuid,
  name text,
  tier text,
  data jsonb
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    s.id,
    s.name,
    s.tier,
    -- 225: what the copy's hides or the hides as they stand now hide is not sent (protective changes act at once)
    -- 225 (S2 (b)): a secret served by its own eye while the switch says Yes
    public._own_words_placed(public._shared_veil_whole(public._secrets_by_eye(public._gallery_veil_fields(imp.j, base.j,
      -- 217 (18; SERVER-VEIL 24, D2): the maker's hides at the addresses the page reads them by
      public._gallery_veil_drawn(s.gallery_member_overrides, case when s.gallery_share_dm then null else base.j end, imp.j, null),
      false), base.j, s, true), base.j, case when s.gallery_share_dm then null else base.j end, s), s, public._closed_cards(s), 'import') as data -- 217 (17): a field the maker hid leaves, as the page withholds it
  from public.settlements s0
  cross join lateral public._shared_row(s0) s
  cross join lateral (
    select case
      when s.gallery_share_narrated
        and s.ai_data is not null
        and jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object'
      -- 217 (14): a narrated copy taken before the hide is read with the stored town's hidden powers marked (12)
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
  -- the copy the import serves, read once (131's, with 217 (15))
  cross join lateral (
    select public._gallery_apply_member_overrides(
      case when s.gallery_share_dm then public._gallery_dm_full_json(base.j) else public._gallery_sanitize_public_json(base.j) end,
      -- 217 (15): a revealed person's source masked (not under Reveal DM, and only where an entry carries a reveal)
      case when base.reveals then public._gallery_dm_full_unseen(base.j) else public._gallery_dm_full_json(base.j) end,
      s.gallery_member_overrides, s.gallery_share_dm, s.gallery_importable, true
    ) as j
    offset 0
  ) imp
  where s.public_slug = dossier_slug
    and s.is_public = true
    and s.gallery_importable = true
    and s0.public_slug = dossier_slug and s0.is_public -- 225 (3b): the row's own columns beside the laid ones, so a read of one row computes one row
    and s0.shared_copy is not null -- 225: nothing is served before the first press
    and auth.uid() is not null
    -- -- mig 120: IMPORT is premium (server-authoritative). Free/anon → 0 rows. --
    and public.current_user_has_premium_access()
  limit 1;
$$;

-- -- 12. an entry's length (242's body, one line more) ---------------------------------------------------------------------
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

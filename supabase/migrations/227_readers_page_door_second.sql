-- -----------------------------------------------------------------------------
-- 227_readers_page_door_second.sql
--
-- THE CHAIN'S SECOND FILE AFTER 226. Joins after 226.
--
-- WRITTEN 2026-12-21, APPLIED NOWHERE: the owner applies it by hand after 226.
--
-- -- WHAT THIS DOES
--   (S4, its second part) A CARD'S EYE CLOSED AT THE CARD'S OWN ID HOLDS UNDER EVERY ID THE READERS' PAGE DRAWS THE CARD BY, on
--   the listed read (get_gallery_dossier) and the players' read (get_unlisted_dossier): after 226's reads, each closed card of
--   _closed_cards is read at the ids the page draws it by (217's one rule, _gallery_veil_one_rule_at, over the read's own stored
--   record and its served record), and 225's card cut runs once more over those ids alone; a read with no closed card does
--   not run it, so a read's work is as 226's. It only removes.
--   (S8) A CARD'S EYE CLOSED AFTER A RENAME IS SAVED AND BEFORE THE NEXT PRESS HOLDS ON THE SHARED PAGE, on the same two reads:
--   the laid row (_shared_row) carries the town as saved now beside the copy, read by the cut alone and never served; each closed
--   card of the saved town is closed too as the copy holds it, before the reading above. It only removes.
--   (S8b, S8b-1) WHATEVER ELSE THE SAME SAVE CHANGES among cards of the kind: a closed card of the saved town is closed in the copy
--   by its stored key first, where the copy holds a card of that key; with no such key, by its own id only where its whole kind is
--   unchanged since the press (the same cards at the same ids); otherwise every card of that kind the copy holds is closed on that
--   read (it fails closed, and withholds the open cards of the kind until the next press). Never by a card's place in its list.
--   It only removes.
--
--   (F1, the rows (ix) and (xii): the database's half of the powers' gate) ON EVERY ROAD 226's cut closes (the listed read and
--   its frozen page, the players' read, a shared map's member): a shown power's row is served from the same listed keys as the
--   page's door and the twin (public._reader_power_keys, publicSafe.js :: READER_POWER_KEYS letter for letter), so a key the list
--   does not name is not served; no house's line of pushes is served (a `backs` line holding a part with signed points that is
--   not a power's whole name leaves with its ledger entry; an old line of names stands); and no row carries the figure a maker's
--   pushes feed it. The Reveal DM share is not built from the list; it loses the carried figure alone, and no push line. 226's
--   cut is restated word for word with this at its end. It only removes.
--
--   (C1) A CLOSED EVENT CARD'S OWN NEWS LINE LEAVES THE CHRONICLE on every read that cuts it (the listed read, a shared map's
--   member; the players' read serves none): a line whose id equals the news id the writer stamps for the card's history line,
--   rebuilt by that writer's own format (a capture; a stressor's graduation), as written and as a hidden power's capture id is
--   served. 225's _closed_chronicle_cut is restated word for word after it. The twin: src/domain/display/closedEventNews.js.
--   It only removes.
--
--   (FORMS) THE CHRONICLE CUT READS TWO MORE FORMS OF A HIDDEN HOUSE'S NAME (the chair's ruling of 2026-12-21), besides every
--   form 225 reads, matched as 225 matches its forms: (i) the house's name with every apostrophe dropped; (ii) the house's slug
--   printed as words. No other form. The twin: src/domain/display/galleryVeil.js :: veilChronicle. It only removes.
--
--   (FORMS, the second reader's nit) A HIDDEN HOUSE WHOSE NAME IS EMPTY IS CUT BY ITS LABEL'S SLUG: 225's _closed_house_forms is
--   restated letter for letter but its slug, which reads the label where the name is empty, as the twin does
--   (src/domain/display/chronicleHouseForms.js). Every read of the one gathering takes it. It only removes.
--
-- -- WHAT THIS DOES NOT DO
--   S4 and S8: a shared map's member, the import read and the retiring frozen page are read as 226 reads them.
--   C1: a settlement's lifecycle line is not matched (its news id is not made from its history line).
--   F1: the import read is not cut (it reads 226's _shared_veil_whole, without the page's door). The import read serves the
--   copy the maker let be taken; F1 governs what a reader is served.
--   No table, column or stored row is touched, and no reader's grant.
--
-- @rollback: re-run 226's _shared_veil_now, _party_link_served and _page_door_cut(jsonb, text[], boolean, text[]), and 225's
-- _shared_row, and 225's _closed_chronicle_cut and _closed_house_forms; then drop function public._without_push_lines(jsonb, text[]),
-- public._reader_power_keys().
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. the listed read's page road: 226's, then the closed cards once more at the ids the page draws them by --------------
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
                       where e ~ '^(npc|institution|faction|event|tension|conflict|relationship):.'))), stored, w.j) end as o) as r) as d;
$$;
revoke all on function public._shared_veil_now(jsonb, jsonb, jsonb, public.settlements) from public, anon, authenticated;

-- -- 2. the players' read: 226's, then the closed cards once more at the ids the page draws them by -----------------------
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
  cross join lateral (select public._gallery_sanitize_public_json(base.j) as j) pub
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
                      where e ~ '^(npc|institution|faction|event|tension|conflict|relationship):.'))), base.j, whole.j) end as o) as r
    offset 0) as drawn
  -- 226: then the page's door, with no exemption: the players' page takes neither the switch nor an entry's reveal
  cross join lateral (select public._page_door_cut(
      case when cardinality(drawn.ids) > 0
           then public._closed_cards_cut(whole.j, drawn.ids, (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb)
           else whole.j end,
      c.closed, false, '{}'::text[]) as j
    offset 0) fin; -- (17); (18; SERVER-VEIL 24, D2); (SERVER-VEIL 26, G3) a fence: the veil's work done once a read, though read twice above
$$;
revoke all on function public._party_link_served(public.settlements) from public, anon, authenticated;

-- -- 3. the laid row: 225's, with the saved town laid beside the copy for the cut alone (never served) ------------------------
create or replace function public._shared_row(s public.settlements, hides boolean default true)
returns public.settlements
language sql
stable
set search_path = public, pg_temp
as $$
  select jsonb_populate_record(s, jsonb_build_object(
    'data', s.shared_copy -> 'data',
    'ai_data', s.shared_copy -> 'ai_data',
    'gallery_share_narrated', coalesce(s.shared_copy -> 'gallery_share_narrated', 'false'::jsonb),
    'gallery_share_dm', coalesce(s.shared_copy -> 'gallery_share_dm', 'false'::jsonb),
    -- (S3 (ii), the chair's ruling of 22:01 UTC) under a copy a press took, no read restores a person whole by an entry's old
    -- reveal (217 (15) is off there): the reveal is read as the secret's eye written shown, by _secrets_by_eye alone
    'gallery_member_overrides', case when (s.shared_copy -> 'before_225') = 'true'::jsonb
                                  then case when hides
                                            then public._shared_overrides(s.shared_copy -> 'gallery_member_overrides', s.gallery_member_overrides)
                                            else coalesce(s.shared_copy -> 'gallery_member_overrides', '{}'::jsonb) end
                                  else public._reveals_off(case when hides
                                            then public._shared_overrides(s.shared_copy -> 'gallery_member_overrides', s.gallery_member_overrides)
                                            else coalesce(s.shared_copy -> 'gallery_member_overrides', '{}'::jsonb) end) end,
    'campaign_state', s.shared_copy -> 'campaign_state',
    'dossier_edits', coalesce(s.shared_copy -> 'dossier_edits', '[]'::jsonb),
    -- the Sharing fields (Y-7 point 6), as they stood at the press
    'gallery_title', s.shared_copy -> 'gallery_title',
    'gallery_summary', s.shared_copy -> 'gallery_summary',
    'gallery_description', s.shared_copy -> 'gallery_description',
    'gallery_image_url', s.shared_copy -> 'gallery_image_url',
    'gallery_image_alt', s.shared_copy -> 'gallery_image_alt',
    'gallery_tags', s.shared_copy -> 'gallery_tags',
    -- the mark of a laid row, which _shared_veil_now alone reads (a row read as stored is not cut again)
    -- and the hides as they stand now, which _secrets_by_eye reads beside the copy's (never served)
    -- 227 (S8): and, on a read of the hides, the town as saved now, which the cut alone reads (never served)
    'shared_copy', s.shared_copy || jsonb_build_object('$laid', true, '$now_overrides', coalesce(s.gallery_member_overrides, '{}'::jsonb))
                   || case when hides then jsonb_build_object('$now_data', s.data) else '{}'::jsonb end));
$$;
revoke all on function public._shared_row(public.settlements, boolean) from public, anon, authenticated;

-- -- 4. F1, THE DATABASE'S HALF OF THE POWERS' GATE (the rows (ix) and (xii)) ------------------------------------------------
-- THE KEYS A READER MAY HAVE OF A SHOWN POWER, letter for letter the page's door and the twin's list (publicSafe.js ::
-- READER_POWER_KEYS): a reader's row is built from it, so a key it does not name is not served, whatever wrote it.
create or replace function public._reader_power_keys()
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select array[
    'faction', 'name', 'id', 'category', 'kind', 'power', 'rawPower', 'powerLabel', 'desc', 'description', 'isGoverning', 'hidden',
    'modifier', 'modifiers', 'contestsNiche', 'legitimacyCrisis', 'crisisNote', 'source', 'neighbourName', 'status',
    'impairments', 'internalSeats', 'memberNpcIds', 'members', 'createdByEventId', 'momentumBand', 'rivals',
    'controlledInstitutions', 'suppressedInstitutions', 'powerHighWater', 'updatedByPulse', 'legitimacy',
    'interregnumSinceTick', 'materializedBy', 'materializedAtTick', 'materializedCause', 'own', 'institution', 'person',
    'label', 'type', 'governmentPreference', 'controlsInstitutionIds', 'influence', 'score', 'weight', 'strength',
    '_userEdits', '_authored', '_timePressure', 'goals', 'seats', 'vacancy']::text[];
$$;
revoke all on function public._reader_power_keys() from public, anon, authenticated;

-- A HOUSE'S LINE OF PUSHES IS THE MAKER'S ALONE (the twin's withoutPushLines): every record of the served copy that carries a
-- `backs` line holding a part with signed points, where that part is not itself a power's whole name (`names`, lower case),
-- loses the line and its ledger entry (the ledger and the card's mark with it where no entry is left). An old line of names
-- stands. The whole copy is walked; a ledger is not walked into.
create or replace function public._without_push_lines(v jsonb, names text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out jsonb;
  led jsonb;
begin
  if jsonb_typeof(v) = 'array' then
    return (select coalesce(jsonb_agg(public._without_push_lines(e.v, names) order by e.n), '[]'::jsonb)
              from jsonb_array_elements(v) with ordinality as e(v, n));
  end if;
  if jsonb_typeof(v) is distinct from 'object' then
    return v;
  end if;
  out := (select coalesce(jsonb_object_agg(e.key, case when e.key = '_userEdits' then e.value
                                                       else public._without_push_lines(e.value, names) end), '{}'::jsonb)
            from jsonb_each(v) as e);
  if jsonb_typeof(out -> 'backs') = 'string'
     and exists (select 1 from regexp_split_to_table(out ->> 'backs', E'[\u00b7\n]') as p(raw)
                  cross join lateral (select regexp_replace(p.raw, '^\s+|\s+$', '', 'g') as t) as x
                 where x.t <> '' and x.t ~ '\s[+-][0-9]{1,3}$' and not (lower(x.t) = any(names))) then
    out := out - 'backs';
    led := out -> '_userEdits';
    if jsonb_typeof(led) = 'object' and led ? 'backs' then
      led := led - 'backs';
      if led = '{}'::jsonb then
        out := out - '_userEdits' - '_authored';
      else
        out := jsonb_set(out, '{_userEdits}', led);
      end if;
    end if;
  end if;
  return out;
end;
$$;
revoke all on function public._without_push_lines(jsonb, text[]) from public, anon, authenticated;

-- 226's cut, word for word, then F1 at its end: every road the cut closes (the listed read and its frozen page, the players'
-- read, a shared map's member) takes it
create or replace function public._page_door_cut(j jsonb, closed text[], whole boolean, kept text[])
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  out jsonb := j;
  l jsonb;
  k text;
  hp text[];
begin
  if jsonb_typeof(out) is distinct from 'object' then
    return out;
  end if;
  -- (1) a power's row: no figure but the printed share (a roster whose every row holds its share as a word is the old shape)
  l := out #> '{powerStructure,factions}';
  if jsonb_typeof(l) = 'array'
     and exists (select 1 from jsonb_array_elements(l) as f(v)
                  where not coalesce(jsonb_typeof(f.v) = 'object' and jsonb_typeof(f.v -> 'power') = 'string', false)) then
    out := jsonb_set(out, '{powerStructure,factions}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(f.v) = 'object' then f.v - 'rawPower' else f.v end order by f.n), '[]'::jsonb)
        from jsonb_array_elements(l) with ordinality as f(v, n)));
  end if;
  -- (2) a person's standing rides only beside a house the page may name (217's house_is_public, read after the veil)
  if whole is not true and jsonb_typeof(out -> 'npcs') = 'array' then
    out := jsonb_set(out, '{npcs}', (
      select coalesce(jsonb_agg(
               case when jsonb_typeof(p.v) = 'object' and (p.v -> 'memberships') is not null
                         and not coalesce(jsonb_typeof(p.v -> 'institution') = 'object'
                                          and (p.v -> 'institution' ->> 'kind') in ('house', 'power')
                                          and coalesce(nullif(p.v -> 'institution' ->> 'key', ''), nullif(p.v -> 'institution' ->> 'name', '')) is not null
                                          and (p.v -> 'institution' -> 'veiled') = 'false'::jsonb, false)
                         and not coalesce(public._gallery_veil_card_id('npc', p.v) = any(kept), false)
                    then p.v - 'memberships' else p.v end order by p.n), '[]'::jsonb)
        from jsonb_array_elements(out -> 'npcs') with ordinality as p(v, n)));
  end if;
  -- (2) and a person on a power's roster likewise (the page's door reads a roster's member as a person)
  if whole is not true then
    foreach k in array array['powerStructure.factions', 'factions'] loop
      hp := string_to_array(k, '.');
      continue when jsonb_typeof(out #> hp) is distinct from 'array';
      out := jsonb_set(out, hp, (
        select coalesce(jsonb_agg(
                 case when jsonb_typeof(f.v) = 'object' and jsonb_typeof(f.v -> 'members') = 'array'
                      then jsonb_set(f.v, '{members}', (
                             select coalesce(jsonb_agg(
                                      case when jsonb_typeof(m.v) = 'object' and (m.v -> 'memberships') is not null
                                  and not coalesce(jsonb_typeof(m.v -> 'institution') = 'object'
                                                   and (m.v -> 'institution' ->> 'kind') in ('house', 'power')
                                                   and coalesce(nullif(m.v -> 'institution' ->> 'key', ''), nullif(m.v -> 'institution' ->> 'name', '')) is not null
                                                   and (m.v -> 'institution' -> 'veiled') = 'false'::jsonb, false)
                                  and not coalesce(public._gallery_veil_card_id('npc', m.v) = any(kept), false)
                                           then m.v - 'memberships' else m.v end order by m.n), '[]'::jsonb)
                               from jsonb_array_elements(f.v -> 'members') with ordinality as m(v, n)))
                      else f.v end order by f.n), '[]'::jsonb)
          from jsonb_array_elements(out #> hp) with ordinality as f(v, n)));
    end loop;
  end if;
  -- (3) the stamped prose of a grouping held back leaves with it
  if 'block:defense.criminalStructure' = any(closed) and jsonb_typeof(out #> '{publicProse,blocks}') = 'object' then
    out := out #- array['publicProse', 'blocks', 'defense:criminal'];
  end if;
  if 'block:power.criminalUnderside' = any(closed) and jsonb_typeof(out #> array['publicProse', 'blocks', 'power:desk']) = 'object' then
    out := jsonb_set(out, array['publicProse', 'blocks', 'power:desk'],
             (out #> array['publicProse', 'blocks', 'power:desk']) - 'legitimacyReading' - 'captureReading' - 'operationReading' - 'gmAdvisory');
  end if;
  -- (3) an income row: no figure but the printed share
  if jsonb_typeof(out #> '{economicState,incomeSources}') = 'array' then
    out := jsonb_set(out, '{economicState,incomeSources}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(r.v) = 'object' then r.v - 'weight' else r.v end order by r.n), '[]'::jsonb)
        from jsonb_array_elements(out #> '{economicState,incomeSources}') with ordinality as r(v, n)));
  end if;
  -- 227 (F1, the rows (ix) and (xii)): a shown power's row from the listed keys alone (not on the Reveal DM share, which loses
  -- the carried figure alone); and no house's line of pushes, on every road
  l := out #> '{powerStructure,factions}';
  if jsonb_typeof(l) = 'array' then
    out := jsonb_set(out, '{powerStructure,factions}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(f.v) is distinct from 'object' then f.v
                                     when whole is true then f.v - 'backsShift'
                                     else (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
                                             from jsonb_each(f.v) as e where e.key = any(public._reader_power_keys())) end
                                order by f.n), '[]'::jsonb)
        from jsonb_array_elements(l) with ordinality as f(v, n)));
  end if;
  if position('"backs"' in out::text) > 0 then
    out := public._without_push_lines(out, array(
      select lower(coalesce(nullif(btrim(f.v ->> 'faction'), ''), nullif(btrim(f.v ->> 'name'), '')))
        from jsonb_array_elements(case when jsonb_typeof(out #> '{powerStructure,factions}') = 'array'
                                       then out #> '{powerStructure,factions}' else '[]'::jsonb end) as f(v)
       where jsonb_typeof(f.v) = 'object'
         and coalesce(nullif(btrim(f.v ->> 'faction'), ''), nullif(btrim(f.v ->> 'name'), '')) is not null));
  end if;
  return out;
end;
$$;
revoke all on function public._page_door_cut(jsonb, text[], boolean, text[]) from public, anon, authenticated;

-- -- 5. C1: A CLOSED EVENT CARD'S OWN NEWS LINE LEAVES THE CHRONICLE ---------------------------------------------------------
-- 225's _closed_chronicle_cut, word for word, and before it: each line whose id EQUALS the news id a writer stamps for a
-- closed event card's history line, rebuilt by that writer's own format from the history line (a capture:
-- campaign.faction_capture.<faction id>.<tick> to wizard_news.<tick>.faction_capture.<faction id>; a stressor's graduation:
-- campaign.<stressor id>.<n> with its tick to wizard_news.<tick>.history.<stressor id>), as written and as a hidden power's
-- capture id is served (217's _gallery_unseen_capture_id). Never a prefix, a part or a word. Every read that cuts the
-- chronicle (the listed read, a shared map's member) takes it. It only removes.
create or replace function public._closed_chronicle_cut(chron jsonb, rec jsonb, closed text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  names text[];
  news text[];
begin
  if jsonb_typeof(chron) is distinct from 'array' or cardinality(closed) = 0 then
    return chron;
  end if;
  -- (C1) the news ids of the closed event cards' history lines, by each writer's own format
  select coalesce(array_agg(distinct x.id) filter (where x.id is not null), '{}'::text[]) into news
    from jsonb_array_elements(case jsonb_typeof(rec) when 'array' then rec when 'object' then jsonb_build_array(rec) else '[]'::jsonb end) as r(j)
   cross join lateral (select coalesce(array_agg(public._gallery_stable_part(u.n)), '{}'::text[]) as parts
                         from unnest(public._gallery_hidden_power_names(r.j)) as u(n)) as hp
   cross join lateral jsonb_array_elements(case when jsonb_typeof(r.j #> '{history,historicalEvents}') = 'array'
                                                then r.j #> '{history,historicalEvents}' else '[]'::jsonb end) as h(e)
   cross join lateral (select regexp_match(h.e ->> 'campaignEventId', '^campaign\.faction_capture\.(.+)\.([0-9]+)$') as cap,
                              regexp_match(h.e ->> 'campaignEventId', '^campaign\.(.+)\.[^.]+$') as grad,
                              case when jsonb_typeof(h.e -> 'tick') = 'number' and (h.e ->> 'tick') ~ '^[0-9]+$' then h.e ->> 'tick' end as tick) as m
   cross join lateral (select case when m.cap is not null then 'wizard_news.' || m.cap[2] || '.faction_capture.' || m.cap[1]
                                   when m.grad is not null and m.tick is not null and m.grad[1] !~ '^(faction_capture|lifecycle_)'
                                        then 'wizard_news.' || m.tick || '.history.' || m.grad[1] end as raw) as b
   cross join lateral (values (b.raw), (case when b.raw is not null then public._gallery_unseen_capture_id(b.raw, hp.parts) end)) as x(id)
   where jsonb_typeof(r.j) = 'object' and jsonb_typeof(h.e) = 'object' and jsonb_typeof(h.e -> 'campaignEventId') = 'string'
     and ('event:' || public._gallery_veil_card_id('event', h.e)) = any(closed);
  if cardinality(news) > 0 then
    chron := (select coalesce(jsonb_agg(e.v order by e.n), '[]'::jsonb)
                from jsonb_array_elements(chron) with ordinality as e(v, n)
               where not (jsonb_typeof(e.v) = 'object' and jsonb_typeof(e.v -> 'id') = 'string' and (e.v ->> 'id') = any(news)));
  end if;
  -- (FORMS) each form 225 reads, and from the same rows: (i) the name with every apostrophe dropped; (ii) the slug as words
  select coalesce(array_agg(distinct public._page_fold(v.t)), '{}'::text[]) into names
    from jsonb_array_elements(case jsonb_typeof(rec) when 'array' then rec when 'object' then jsonb_build_array(rec) else '[]'::jsonb end) as r(j)
   cross join lateral public._closed_house_forms(r.j, closed) as f
   cross join lateral (values (f.t),
                              (case when f.form = 'lname' then translate(f.t, '''' || chr(8217), '') end),
                              (case when f.form = 'slug' then replace(f.t, '_', ' ') end)) as v(t)
   where jsonb_typeof(r.j) = 'object' and f.t is not null and btrim(f.t) <> ''
     and (f.form <> 'slug' or char_length(f.t) >= 3)
     and v.t is not null and btrim(v.t) <> '';
  if cardinality(names) = 0 then
    return chron;
  end if;
  return (select coalesce(jsonb_agg(e.v order by e.n), '[]'::jsonb)
            from jsonb_array_elements(chron) with ordinality as e(v, n)
           where not (jsonb_typeof(e.v) = 'object' and jsonb_typeof(e.v -> 'narrativeSummary') = 'string'
                      and exists (select 1 from unnest(names) as m(t)
                                   where public._page_fold(e.v ->> 'narrativeSummary')
                                         ~ ('(^|[^A-Za-z0-9])(' || regexp_replace(m.t, '([.^$*+?()\[\]{}|\\-])', '\\\1', 'g') || ')($|[^A-Za-z0-9])'))));
end;
$$;
revoke all on function public._closed_chronicle_cut(jsonb, jsonb, text[]) from public, anon, authenticated;

-- -- 6. (FORMS, the second reader's nit) 225's _closed_house_forms, letter for letter but its slug: the name, else the label where
-- the name is empty (as the twin), each run of what is not a letter A to Z or a figure one underscore, trimmed, lowered. It only
-- removes: a house with a name keeps every form it had.
create or replace function public._closed_house_forms(rec jsonb, closed text[])
returns table (home text, form text, t text)
language sql
immutable
set search_path = public, pg_temp
as $$
  with h as (
    select case when jsonb_typeof(i0.v) = 'array' then 'nested' else 'roster' end as home, i.v
      from jsonb_array_elements(case when jsonb_typeof(rec -> 'institutions') = 'array' then rec -> 'institutions' else '[]'::jsonb end) as i0(v)
     cross join lateral jsonb_array_elements(case when jsonb_typeof(i0.v) = 'array' then i0.v else jsonb_build_array(i0.v) end) as i(v)
    union all
    select 'defense', i.v
      from jsonb_each(case when jsonb_typeof(rec #> '{defenseProfile,institutions}') = 'object' then rec #> '{defenseProfile,institutions}' else '{}'::jsonb end) as b
     cross join lateral jsonb_array_elements(case when jsonb_typeof(b.value) = 'array' then b.value else '[]'::jsonb end) as i(v)
    -- (5) (EDIT MODE 16) a house removed from the town, kept for the veil alone, as if it stood
    union all
    select 'gone', i.v
      from jsonb_array_elements(case when jsonb_typeof(rec -> 'goneInstitutions') = 'array' then rec -> 'goneInstitutions' else '[]'::jsonb end) as i(v)
  ), c as (
    select h.home, h.v,
           case when jsonb_typeof(h.v -> 'name') = 'string' then h.v ->> 'name' end as nm,
           case when jsonb_typeof(h.v -> 'label') = 'string' then h.v ->> 'label' end as lb,
           case when jsonb_typeof(h.v -> 'id') = 'string' then h.v ->> 'id' end as id
      from h
     where jsonb_typeof(h.v) = 'object'
       and ('whole:institution:' || coalesce(public._gallery_veil_card_id('institution', h.v), '')) = any(closed)
       and ('institution:' || coalesce(public._gallery_veil_card_id('institution', h.v), '')) = any(closed)
  )
  select c.home, 'lname', lower(btrim(coalesce(c.nm, ''))) from c
  union all
  select c.home, 'slug', lower(btrim(regexp_replace(coalesce(nullif(c.nm, ''), c.lb, ''), '[^a-zA-Z0-9]+', '_', 'g'), '_')) from c
  union all
  select c.home, 'crime', x.sp from c cross join lateral unnest(public._crime_house_spellings(c.v)) as x(sp)
  union all
  select c.home, 'print', p.t
    from c
   cross join lateral unnest(array[c.nm, regexp_replace(c.nm, '\s*\([^)]*\)\s*$', ''), c.id]) as b(x)
   cross join lateral (values (regexp_replace(b.x, '^.*\.', ''))) as l(last)
   cross join lateral (values (replace(translate(left(l.last, 1), 'abcdefghijklmnopqrstuvwxyz', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') || substr(l.last, 2), '_', ' '))) as r(pr)
   cross join lateral unnest(array[b.x, btrim(r.pr), regexp_replace(r.pr, '^\s+|\s+$', '', 'g')]) as p(t)
   where b.x is not null;
$$;
revoke all on function public._closed_house_forms(jsonb, text[]) from public, anon, authenticated;

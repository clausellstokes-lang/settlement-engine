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
--   record and its served record), and 225's card cut runs once more over those ids alone. It only removes.
--
-- -- WHAT THIS DOES NOT DO
--   A shared map's member, the import read and the retiring frozen page are read as 226 reads them.
--   No table, column or stored row is touched, and no reader's grant.
--
-- @rollback: re-run 226's _shared_veil_now and _party_link_served.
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
   cross join lateral (select public._closed_cards(s) as closed offset 0) as c
   cross join lateral (
     select coalesce(array(
              select distinct substr(x.d ->> 'address', 6)
                from jsonb_array_elements(case when jsonb_typeof(r.o #> '{overrides,$veil,deltas}') = 'array'
                                               then r.o #> '{overrides,$veil,deltas}' else '[]'::jsonb end) as x(d)
               where jsonb_typeof(x.d -> 'address') = 'string' and (x.d ->> 'address') like 'card:%'
                 and not (substr(x.d ->> 'address', 6) = any(c.closed))), '{}'::text[]) as ids
       from (select public._gallery_veil_one_rule_at(jsonb_build_object('$veil', jsonb_build_object('deltas', (
                      select coalesce(jsonb_agg(jsonb_build_object('address', 'card:' || k, 'hidden', true) order by k), '[]'::jsonb)
                        from unnest(c.closed) as k
                       where k ~ '^(npc|institution|faction|event|tension|conflict|relationship):.'))), stored, w.j) as o) as r) as d;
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
  cross join lateral (select public._closed_cards(s) as closed offset 0) as c
  cross join lateral (
    select coalesce(array(
             select distinct substr(x.d ->> 'address', 6)
               from jsonb_array_elements(case when jsonb_typeof(r.o #> '{overrides,$veil,deltas}') = 'array'
                                              then r.o #> '{overrides,$veil,deltas}' else '[]'::jsonb end) as x(d)
              where jsonb_typeof(x.d -> 'address') = 'string' and (x.d ->> 'address') like 'card:%'
                and not (substr(x.d ->> 'address', 6) = any(c.closed))), '{}'::text[]) as ids
      from (select public._gallery_veil_one_rule_at(jsonb_build_object('$veil', jsonb_build_object('deltas', (
                     select coalesce(jsonb_agg(jsonb_build_object('address', 'card:' || k, 'hidden', true) order by k), '[]'::jsonb)
                       from unnest(c.closed) as k
                      where k ~ '^(npc|institution|faction|event|tension|conflict|relationship):.'))), base.j, whole.j) as o) as r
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

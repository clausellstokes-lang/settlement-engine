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
--   card of the saved town is closed too at the place the copy holds it (the same kind's cards matched in place, where the copy
--   and the saved town hold as many), before the reading above. It only removes.
--
-- -- WHAT THIS DOES NOT DO
--   A shared map's member, the import read and the retiring frozen page are read as 226 reads them.
--   No table, column or stored row is touched, and no reader's grant.
--
-- @rollback: re-run 226's _shared_veil_now and _party_link_served, and 225's _shared_row.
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
   -- 227 (S8): each closed card of the saved town also at the place the pressed copy holds it
   cross join lateral (select k.closed, k.closed || (select coalesce(array_agg(distinct a.kind || ':' || b.id), '{}'::text[])
                   from (select v.kind, public._gallery_veil_card_id(v.kind, v.card) as id,
                                row_number() over (partition by v.kind order by v.n) as r, count(*) over (partition by v.kind) as t
                           from public._gallery_veil_cards(s.shared_copy -> '$now_data') with ordinality as v(kind, card, n)) as a
                   join (select v.kind, public._gallery_veil_card_id(v.kind, v.card) as id,
                                row_number() over (partition by v.kind order by v.n) as r, count(*) over (partition by v.kind) as t
                           from public._gallery_veil_cards(s.data) with ordinality as v(kind, card, n)) as b
                     on b.kind = a.kind and b.r = a.r and b.t = a.t
                  where (a.kind || ':' || a.id) = any(k.closed) and b.id is not null and b.id is distinct from a.id) as every offset 0) as c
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
  -- 227 (S8): each closed card of the saved town also at the place the pressed copy holds it
  cross join lateral (select k.closed, k.closed || (select coalesce(array_agg(distinct a.kind || ':' || b.id), '{}'::text[])
                   from (select v.kind, public._gallery_veil_card_id(v.kind, v.card) as id,
                                row_number() over (partition by v.kind order by v.n) as r, count(*) over (partition by v.kind) as t
                           from public._gallery_veil_cards(s.shared_copy -> '$now_data') with ordinality as v(kind, card, n)) as a
                   join (select v.kind, public._gallery_veil_card_id(v.kind, v.card) as id,
                                row_number() over (partition by v.kind order by v.n) as r, count(*) over (partition by v.kind) as t
                           from public._gallery_veil_cards(s.data) with ordinality as v(kind, card, n)) as b
                     on b.kind = a.kind and b.r = a.r and b.t = a.t
                  where (a.kind || ':' || a.id) = any(k.closed) and b.id is not null and b.id is distinct from a.id) as every offset 0) as c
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

-- -----------------------------------------------------------------------------
-- 226_readers_page_door_parity.sql
--
-- THE HOSTED SIDE SERVES NO MORE THAN THE READERS' PAGE KEEPS. Joins after 225.
--
-- WRITTEN 2026-12-21, APPLIED NOWHERE: the owner applies it by hand after 225.
--
-- -- WHAT THIS DOES
--   The readers' page passes every served record through its own door (publicSafe.js :: toPublicSafe, galleryVeil.js ::
--   projectShareVeil, printedFigures.js :: withPrintedFigures). Three things that door takes out were still sent. One cut,
--   public._page_door_cut, now runs last on the served record of the listed read (get_gallery_dossier), the players' read
--   (get_unlisted_dossier) and a shared map's member (get_gallery_map):
--     (1) a power's row carries no figure but what the page prints (printedFigures.js :: BORN_POWER_FIGURES); a roster of
--         the old shape passes as stored, as on the page;
--     (2) a person of the town, and a person on a power's roster, carries a standing in the powers only beside a house the
--         page may name (publicSafe.js :: NPC_HOUSE_KEYS, the rule 207 wrote into the sanitizer, held after the veil as
--         before it): a house taken from a person by any eye takes the standing with it;
--     (3) the stamped prose of the two groupings a share holds back to start with (galleryVeil.js :: VEILED_PUBLIC_PROSE)
--         leaves with its grouping; an income row carries no figure but what the page prints (printedFigures.js ::
--         BORN_INCOME_FIGURES).
--   The cut only removes. No figure is taken again and no row moves.
--
-- -- READ BY READ
--   The listed read: (1) and the income figure always. (2) not under the copy's secrets switch; on a copy from before 225 a
--     person an entry reveals whole keeps a standing, as that person is served today. The prose of (3) leaves where
--     _closed_cards names the grouping, which is on a copy pressed under the new rules.
--   The players' read: (1), (2) and the income figure always, with no exemption (the players' page takes neither the
--     switch nor an entry's reveal). The prose of (3) as on the listed read.
--   A shared map's member: (1), (2), the income figure and the prose of (3) always, pressed or not.
--   The second record the listed read may send inside the maker's hides (the retiring frozen page, which a copy from before
--     225 or a copy taken by a share that began may hold until its maker presses): the same cut as the listed read's served
--     record (R226-3).
--
-- -- WHAT THIS DOES NOT DO
--   The import read serves what it served: it reads public._shared_veil_whole, 225's _shared_veil_now word for word.
--   On the listed read and the players' read, a copy NOT pressed under the new rules keeps the prose of (3) until its
--     maker presses.
--   No table, column or stored row is touched, and no reader's grant. ONE TRIGGER'S OUTCOME MOVES: the players' live
--     stamp (_party_live_stamp) compares what the players' read sends before and after a write, and that now passes the
--     cut, so a write that changes only something the cut removes no longer moves the stamp. It matches what is sent.
--
-- @rollback: re-run 225's _shared_veil_now, _shared_veil_frozen, _party_link_served, _closed_cards_cut(jsonb, text[]) and
-- import_gallery_dossier; then drop function public._shared_veil_whole(jsonb, jsonb, jsonb, public.settlements),
-- public._page_door_cut(jsonb, public.settlements), public._page_door_cut(jsonb, text[], boolean, text[]).
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. the cut ---------------------------------------------------------------
-- `closed`: the closed cards and blocks as _closed_cards lists them. `whole`: the share is Reveal DM. `kept`: the keys of
-- the people an entry serves whole.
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
  return out;
end;
$$;
revoke all on function public._page_door_cut(jsonb, text[], boolean, text[]) from public, anon, authenticated;

-- The cut over a laid row: its closed cards, its switch, and, on a copy from before 225, the people an entry reveals.
create or replace function public._page_door_cut(j jsonb, s public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select public._page_door_cut(j, public._closed_cards(s), s.gallery_share_dm is true,
    case when (s.shared_copy -> 'before_225') = 'true'::jsonb and jsonb_typeof(s.gallery_member_overrides) = 'object'
         then array(select e.key from jsonb_each(s.gallery_member_overrides) as e
                     where e.key <> '$veil' and jsonb_typeof(e.value) = 'object' and (e.value -> 'revealDm') = 'true'::jsonb)
         else '{}'::text[] end);
$$;
revoke all on function public._page_door_cut(jsonb, public.settlements) from public, anon, authenticated;

-- -- 2. 225's _shared_veil_now, word for word, under the name the import read keeps ---------------------------
create or replace function public._shared_veil_whole(served jsonb, stored jsonb, record jsonb, s public.settlements)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  out jsonb := served;
begin
  -- a row read as stored is not cut again; nor one whose joined hides are the copy's own, word for word (no hide written
  -- since the press, or none at all), nor one whose joined hides take nothing back (each hide of the copy is then one of
  -- theirs, by the joining above), which the reads have already applied
  if (s.shared_copy -> '$laid') is distinct from 'true'::jsonb
     or jsonb_typeof(s.shared_copy -> 'gallery_member_overrides') is distinct from 'object' or jsonb_typeof(out) is distinct from 'object'
     or (s.gallery_member_overrides #> '{$veil,deltas}') is not distinct from (s.shared_copy #> '{gallery_member_overrides,$veil,deltas}')
     or not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(s.gallery_member_overrides #> '{$veil,deltas}') = 'array'
                                                            then s.gallery_member_overrides #> '{$veil,deltas}' else '[]'::jsonb end) as d(v)
                     where jsonb_typeof(d.v) = 'object' and (d.v -> 'hidden') = 'false'::jsonb) then
    return public._closed_cards_cut(out || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s), (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb);
  end if;
  out := public._gallery_veil_fields(out, stored,
           public._gallery_veil_drawn((s.shared_copy -> 'gallery_member_overrides') #- '{$veil,snapshot}', record, out, null), false);
  -- (F2-B) on a copy pressed under the new rules, placed; (5) (EDIT MODE 16) the gone houses laid for the cut alone
  return public._closed_cards_cut(out || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s), (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb);
end;
$$;
revoke all on function public._shared_veil_whole(jsonb, jsonb, jsonb, public.settlements) from public, anon, authenticated;

-- -- 3. the page roads: the same veil, then the cut -------------------------------------------------------
create or replace function public._shared_veil_now(served jsonb, stored jsonb, record jsonb, s public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select public._page_door_cut(public._shared_veil_whole(served, stored, record, s), s);
$$;
revoke all on function public._shared_veil_now(jsonb, jsonb, jsonb, public.settlements) from public, anon, authenticated;

-- R226-3: the second record the listed read sends inside the maker's hides: 225's _shared_veil_frozen, word for word, each
-- return then passed through the same cut as the served record
create or replace function public._shared_veil_frozen(frozen jsonb, record jsonb, served jsonb, s public.settlements)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
begin
  if jsonb_typeof(frozen) is distinct from 'object'
     or (s.shared_copy -> '$laid') is distinct from 'true'::jsonb
     or jsonb_typeof(s.shared_copy -> 'gallery_member_overrides') is distinct from 'object'
     or (s.gallery_member_overrides #> '{$veil,deltas}') is not distinct from (s.shared_copy #> '{gallery_member_overrides,$veil,deltas}')
     or not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(s.gallery_member_overrides #> '{$veil,deltas}') = 'array'
                                                            then s.gallery_member_overrides #> '{$veil,deltas}' else '[]'::jsonb end) as d(v)
                     where jsonb_typeof(d.v) = 'object' and (d.v -> 'hidden') = 'false'::jsonb) then
    return public._page_door_cut(public._closed_cards_cut(frozen || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s), (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb), s);
  end if;
  return public._page_door_cut(public._closed_cards_cut(public._gallery_veil_fields(frozen, null,
           public._gallery_veil_drawn((s.shared_copy -> 'gallery_member_overrides') #- '{$veil,snapshot}', record, served, frozen), true)
           || jsonb_build_object('goneInstitutions', public._gone_houses(s)),
           public._closed_cards(s), (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb), s);
end;
$$;
revoke all on function public._shared_veil_frozen(jsonb, jsonb, jsonb, public.settlements) from public, anon, authenticated;

-- the players' read: 225's _party_link_served, its veil then the cut with no exemption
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
  -- 226: then the page's door, with no exemption: the players' page takes neither the switch nor an entry's reveal
  cross join lateral (select public._page_door_cut(public._shared_veil_whole(public._gallery_veil_fields(page.j, base.j,
      public._gallery_veil_drawn(s.gallery_member_overrides, base.j, page.j, null), false), base.j, base.j, s),
      public._closed_cards(s), false, '{}'::text[]) as j
    offset 0) fin; -- (17); (18; SERVER-VEIL 24, D2); (SERVER-VEIL 26, G3) a fence: the veil's work done once a read, though read twice above
$$;
revoke all on function public._party_link_served(public.settlements) from public, anon, authenticated;

-- the shared map's member: 225's cut as every read before the new rules sends it, then the cut (no entry reveals there)
create or replace function public._closed_cards_cut(served jsonb, closed text[])
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  -- the member's page hides the two groupings by the default set whatever the member's own copy is, so their stamped
  -- prose leaves here whether or not `closed` names them
  select public._page_door_cut(public._closed_cards_cut(served, closed, false),
           closed || array['block:defense.criminalStructure', 'block:power.criminalUnderside'], false, '{}'::text[]);
$$;
revoke all on function public._closed_cards_cut(jsonb, text[]) from public, anon, authenticated;

-- -- 4. the import read: 225's body, reading the veil without the page's cut ------------------------------------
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
    public._shared_veil_whole(public._secrets_by_eye(public._gallery_veil_fields(imp.j, base.j,
      -- 217 (18; SERVER-VEIL 24, D2): the maker's hides at the addresses the page reads them by
      public._gallery_veil_drawn(s.gallery_member_overrides, case when s.gallery_share_dm then null else base.j end, imp.j, null),
      false), base.j, s, true), base.j, case when s.gallery_share_dm then null else base.j end, s) as data -- 217 (17): a field the maker hid leaves, as the page withholds it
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

comment on function public._page_door_cut(jsonb, text[], boolean, text[]) is
  '226: the readers'' page''s own door, held on the hosted side: a power''s row and an income row carry no figure but the printed share; a person''s standing rides only beside a house the page may name; the stamped prose of a grouping held back leaves with it. Only removes.';

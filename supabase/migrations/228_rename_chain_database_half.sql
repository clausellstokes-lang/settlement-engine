-- -----------------------------------------------------------------------------
-- 228_rename_chain_database_half.sql
--
-- THE CHAIN'S THIRD FILE AFTER 226. Joins after 227.
--
-- WRITTEN 2026-12-21, APPLIED NOWHERE: the owner applies it by hand after 227.
--
-- -- WHAT THIS DOES (each row by its label)
--   (S3) ONE EYE PRESS OVER SEVERAL ADDRESSES LANDS WHOLE OR NOT AT ALL: public.press_dossier_eyes takes the list of a card's
--   addresses in one call and writes them in one statement, each as the eye door writes one; a list that holds one address
--   the eye door would refuse is refused whole, and nothing is written.
--   (S7) AT THE PRESS, A HIDE AT AN ADDRESS THAT NO COPY HOLDS ANY LONGER IS TAKEN AWAY, NEVER ONE THAT A COPY STILL HOLDS:
--   public.update_shared_page (225's, restated) keeps every hide whose card a copy the press leaves holds, under its true id
--   or under the id the page draws it by, and every hide it cannot judge; it takes away the rest. It only takes away hides
--   that name no card; nothing a copy holds is opened.
--   (S1) A HIDE THE MAKER SETS ON A CARD WHILE A RENAME IS SAVED HOLDS ON THE SHARED PAGE, WHATEVER THE ORDER OF THE WRITES AND
--   WHEREVER THE MAKER STOPS: a trigger on the town's row carries, in the record's own write, every hide of a card the write
--   moved (by the card's stored id, then a power's earlier names; where no key names it, onto every card of its kind the write
--   made new or changed: it fails closed, never by place); the eye door and the list door (one press, public._eye_press)
--   close a card named at its old address where the town holds it now, up to the next press, and refuse an address that
--   neither the town nor any copy holds. It only adds hides.
--   (P2) A HIDE AT A POWER'S FIELD ADDRESS IS TAKEN BY THE EYE DOOR AS A CARD'S IS: its description, goals, quarrels or members,
--   by the one door and the list door alike; so S1's carry and the door's old-address carry take a power's field hide too.
--
-- -- WHAT THIS DOES NOT DO
--   No served read is restated (227's stand as they are). No table, column or stored row is touched.
--
-- @rollback: drop trigger trg_dossier_carry_cards on public.settlements; drop function public._dossier_carry_cards(),
--   public.press_dossier_eyes(uuid, text[], boolean), public._eye_press(uuid, text[], boolean),
--   public._hides_carried(jsonb, jsonb, text[]), public._card_ids_held(jsonb); re-run 225's update_shared_page and eye door.
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- (S3) one press, several addresses, one write ---------------------------------------------------------------------------
-- The maker alone, on a town that is active, as the eye door. Each address is held to the eye door's own test; the list holds
-- 1 to 64 of them; the overrides after the press are the eye door's writing of each, in the list's order, in one update
-- (public._eye_press, below, which the eye door shares).
create or replace function public.press_dossier_eyes(target_id uuid, addresses text[], closed boolean)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  return public._eye_press(target_id, addresses, closed);
end;
$$;
revoke all on function public.press_dossier_eyes(uuid, text[], boolean) from public, anon;
grant execute on function public.press_dossier_eyes(uuid, text[], boolean) to authenticated;

-- -- (S7) the press takes away a hide that no copy holds any longer, and never one that a copy holds ----------------------
-- 225's press, unchanged but for one step before its write: each hide among the share's deltas (a closed card or a closed
-- field) of a kind a rename can move (a power, a house, an event, a tension, a quarrel, a tie) is kept where any copy the
-- press leaves holds its card: the town as saved, and the town as narrated wherever the row holds a narrated copy (whatever
-- the narration switch reads, since a later press may turn it on), each read as stored
-- (its true ids) and as the public sanitizer serves it (the ids the page draws). Every other hide is kept: a person's, a
-- shown writing, an address of another kind, and an event's where a copy holds an event with no id of its own. It only
-- takes away what names no card of any copy; nothing a copy holds is opened.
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
           'pressed', true),
         shared_at = stamp
   where s.id = r.id;
  return stamp;
end;
$$;
revoke all on function public.update_shared_page(uuid) from public, anon;
grant execute on function public.update_shared_page(uuid) to authenticated;

-- -- (S1) a hide set while a rename is saved holds, whatever the order of the writes -----------------------------------------
-- The cards a record holds, as 'kind:id': each card's true id and the id the page draws it by (the public sanitizer's).
create or replace function public._card_ids_held(rec jsonb)
returns text[]
language sql
stable
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct x.kind || ':' || x.id) filter (where x.id is not null), '{}'::text[])
    from (select v.kind, public._gallery_veil_card_id(v.kind, v.card) as id
            from public._gallery_veil_cards(case when jsonb_typeof(rec) = 'object' then rec end) as v(kind, card)
          union all
          select v.kind, public._gallery_veil_card_id(v.kind, v.card)
            from public._gallery_veil_cards(case when jsonb_typeof(rec) = 'object' then public._gallery_sanitize_public_json(rec) end) as v(kind, card)) as x;
$$;
revoke all on function public._card_ids_held(jsonb) from public, anon, authenticated;

-- The addresses a write from `old_rec` to `new_rec` closes beside the hides `addrs` (card and field hides), so that each hidden
-- card stays hidden. A card the write leaves as it was (the same words at the same id) carries nothing. A card follows the
-- record's own key: its own stored id first (the card that bears it after the write), then, for a power, its earlier names
-- (the card that names the hidden id among them). Where no key names it, the hide
-- fails closed: it is carried to every card of its kind that the write made new or whose words it changed. Never by place.
-- A person's hide is not carried here (225 carries it). It only adds hides.
create or replace function public._hides_carried(old_rec jsonb, new_rec jsonb, addrs text[])
returns text[]
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  om jsonb;
  nm jsonb;
  out text[] := '{}'::text[];
  tg text[];
  a text;
  k text;
  i text;
  f text;
  sid text;
  -- what the world itself writes on a card (and every key that begins with an underscore): a card is known by the rest
  moved constant text[] := array[
    'impairments', 'status', 'removedByEventId', 'destroyedByEventId', 'worldPulseFate', 'closedByWorldPulseOutcomeId',
    'removedByWorldPulseOutcomeId', 'removedReason', 'reopenedByWorldPulseOutcomeId', 'foundedByWorldPulseOutcomeId',
    'createdByWorldPulseOutcomeId', 'demotedByWorldPulseOutcomeId', 'remnantReason', 'builtReason', 'required', 'requiredForTier', 'power',
    'powerLabel', 'powerHighWater', 'modifiers', 'updatedByPulse', 'rivals', 'captureState', 'momentumBand', 'legitimacy',
    'legitimacyCrisis', 'crisisNote', 'isGoverning', 'controlledInstitutions', 'suppressedInstitutions', 'interregnumSinceTick'];
begin
  if addrs is null or cardinality(addrs) = 0 then return out; end if;
  select coalesce(jsonb_object_agg(y.key, (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) from jsonb_each(y.card) as e
                                            where left(e.key, 1) <> '_' and not (e.key = any(moved)))), '{}'::jsonb) into om
    from (select distinct on (x.key) x.key, x.card
            from (select v.kind || ':' || public._gallery_veil_card_id(v.kind, v.card) as key, v.card, v.n
                    from public._gallery_veil_cards(case when jsonb_typeof(old_rec) = 'object' then old_rec end) with ordinality as v(kind, card, n)) as x
           where x.key is not null order by x.key, x.n) as y;
  select coalesce(jsonb_object_agg(y.key, (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) from jsonb_each(y.card) as e
                                            where left(e.key, 1) <> '_' and not (e.key = any(moved)))), '{}'::jsonb) into nm
    from (select distinct on (x.key) x.key, x.card
            from (select v.kind || ':' || public._gallery_veil_card_id(v.kind, v.card) as key, v.card, v.n
                    from public._gallery_veil_cards(case when jsonb_typeof(new_rec) = 'object' then new_rec end) with ordinality as v(kind, card, n)) as x
           where x.key is not null order by x.key, x.n) as y;
  foreach a in array addrs loop
    k := substring(a from '^(?:card|field):([^:]+):');
    if a ~ '^card:' then
      i := substring(a from '^card:[^:]+:(.+)$');
      f := null;
    else
      i := substring(a from '^field:[^:]+:(.+):[^:]+$');
      f := substring(a from ':([^:]+)$');
    end if;
    continue when k is null or i is null or k not in ('institution', 'faction', 'event', 'tension', 'conflict', 'relationship');
    continue when nm ? (k || ':' || i) and (nm -> (k || ':' || i)) = (om -> (k || ':' || i));
    -- the card's own stored id (HIDING 3's S8b key): the card that bears it after the write
    sid := nullif(btrim(case when jsonb_typeof(om -> (k || ':' || i) -> 'id') in ('string', 'number') then om -> (k || ':' || i) ->> 'id' end), '');
    tg := case when sid is null then '{}'::text[] else coalesce((
            select array_agg(distinct public._gallery_veil_card_id(k, v.card))
              from public._gallery_veil_cards(case when jsonb_typeof(new_rec) = 'object' then new_rec end) as v(kind, card)
             where v.kind = k and public._gallery_veil_card_id(k, v.card) is not null
               and nullif(btrim(case when jsonb_typeof(v.card -> 'id') in ('string', 'number') then v.card ->> 'id' end), '') = sid), '{}'::text[]) end;
    if cardinality(tg) = 0 and k = 'faction' then
      tg := coalesce((select array_agg(distinct public._gallery_veil_card_id('faction', v.card))
                        from public._gallery_veil_cards(case when jsonb_typeof(new_rec) = 'object' then new_rec end) as v(kind, card)
                       where v.kind = 'faction' and jsonb_typeof(v.card -> 'formerNames') = 'array'
                         and public._gallery_veil_card_id('faction', v.card) is not null
                         and exists (select 1 from jsonb_array_elements(v.card -> 'formerNames') as e(nm)
                                      where jsonb_typeof(e.nm) = 'string'
                                        and public._gallery_veil_card_id('faction', jsonb_build_object('faction', e.nm)) = i)), '{}'::text[]);
    end if;
    if cardinality(tg) = 0 then
      tg := coalesce((select array_agg(substr(e.key, char_length(k) + 2))
                        from jsonb_each(nm) as e
                       where e.key like k || ':%' and (om -> e.key) is distinct from e.value), '{}'::text[]);
    end if;
    out := out || coalesce((select array_agg(case when f is null then 'card:' || k || ':' || t else 'field:' || k || ':' || t || ':' || f end)
                              from unnest(tg) as t where t is distinct from i), '{}'::text[]);
  end loop;
  return coalesce((select array_agg(distinct x) from unnest(out) as x), '{}'::text[]);
end;
$$;
revoke all on function public._hides_carried(jsonb, jsonb, text[]) from public, anon, authenticated;

-- (S1, its first part) THE RECORD'S WRITE CARRIES ITS OWN HIDES: whenever a write moves the town's record, each card hide and
-- field hide of a card the write moved is carried in the same write (public._hides_carried), so no step lies between the
-- record and the carry. Named to run before 225's carry of people and its guard. An eye's own write changes no record.
create or replace function public._dossier_carry_cards()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  ds jsonb;   -- the eyes of the row, the last writing of each
  more text[]; -- what the write closes beside them
begin
  if tg_op = 'UPDATE' and current_setting('role', true) in ('anon', 'authenticated')
     and new.data is distinct from old.data then
    ds := public._veil_clamp(public._veil_read(new.gallery_member_overrides));
    more := public._hides_carried(old.data, new.data, coalesce((
        select array_agg(l.d ->> 'address') from jsonb_array_elements(ds) as l(d)
         where (l.d -> 'hidden') = 'true'::jsonb and (l.d ->> 'address') ~ '^(card|field):'), '{}'::text[]));
    more := array(select x.a from unnest(more) as x(a)
                  except select l.d ->> 'address' from jsonb_array_elements(ds) as l(d) where (l.d -> 'hidden') = 'true'::jsonb);
    -- all of them in one writing, each as its own eye would close it (public._eye_after)
    if cardinality(more) > 0 then
      new.gallery_member_overrides := public._veil_write(new.gallery_member_overrides,
        coalesce((select jsonb_agg(l.d order by l.n) from jsonb_array_elements(ds) with ordinality as l(d, n)
                   where not (l.d ->> 'address') = any (more)), '[]'::jsonb)
        || (select jsonb_agg(jsonb_build_object('address', x.a, 'hidden', true) order by x.a) from unnest(more) as x(a)));
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public._dossier_carry_cards() from public, anon, authenticated;

drop trigger if exists trg_dossier_carry_cards on public.settlements;
create trigger trg_dossier_carry_cards
  before update on public.settlements
  for each row execute function public._dossier_carry_cards();

-- (S1, its second part) THE EYE'S PRESS, ONE ADDRESS OR SEVERAL, ON THE ROW AS IT STANDS: each address held to the eye door's
-- test, the list whole or nothing; on a closing, an address the town holds (as saved, as narrated whatever the narration switch
-- reads, or in a frozen page) is
-- written as it is; one only the shared page's copy still holds (a card renamed since the press) is written, and the card is
-- closed too where the town holds it now (public._hides_carried, from the copy to the town); one that neither the town nor any
-- copy holds is refused, and nothing is written. An opening is written as it is.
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
            or a ~ '^field:faction:.+:(description|goals|conflicts|members)$' and public._veil_address_ok(a)) then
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
                 or k not in ('npc', 'institution', 'faction', 'event', 'tension', 'conflict', 'relationship');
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

-- The eye door, one address: the same press (225's, restated to share it).
create or replace function public.set_dossier_eye(target_id uuid, address text, closed boolean)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  return public._eye_press(target_id, array[address], closed);
end;
$$;
revoke all on function public.set_dossier_eye(uuid, text, boolean) from public, anon;
grant execute on function public.set_dossier_eye(uuid, text, boolean) to authenticated;

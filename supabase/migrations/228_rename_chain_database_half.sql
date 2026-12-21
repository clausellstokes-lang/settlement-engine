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
--
-- -- WHAT THIS DOES NOT DO
--   No served read is restated (227's stand as they are). No table, column or stored row is touched.
--
-- @rollback: drop function public.press_dossier_eyes(uuid, text[], boolean); re-run 225's update_shared_page.
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- (S3) one press, several addresses, one write ---------------------------------------------------------------------------
-- The maker alone, on a town that is active, as the eye door. Each address is held to the eye door's own test; the list holds
-- 1 to 64 of them; the overrides after the press are the eye door's writing of each, in the list's order, in one update.
create or replace function public.press_dossier_eyes(target_id uuid, addresses text[], closed boolean)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  out jsonb;
  a text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then raise exception 'account is not active'; end if;
  if closed is null or addresses is null or cardinality(addresses) < 1 or cardinality(addresses) > 64
     or array_ndims(addresses) <> 1 or array_position(addresses, null) is not null then
    raise exception 'An eye is a card''s address or a secret''s, closed or open' using errcode = '22023';
  end if;
  foreach a in array addresses loop
    if not (a ~ '^card:[^:]+:.+$' and public._veil_address_ok(a) or a ~ '^field:npc:.+:secret$' and public._veil_address_ok(a)) then
      raise exception 'An eye is a card''s address or a secret''s, closed or open' using errcode = '22023';
    end if;
  end loop;
  update public.settlements s
     set gallery_member_overrides = (
           with recursive fold(i, ov) as (
             select 0, s.gallery_member_overrides
             union all
             select f.i + 1, public._eye_after(f.ov, addresses[f.i + 1], closed) from fold f where f.i < cardinality(addresses)
           )
           select ov from fold order by i desc limit 1)
   where s.id = target_id and s.user_id = auth.uid() and s.admin_deleted_at is null
     and s.access_state = 'active' -- a locked town is read-only until it is active again (102)
  returning s.gallery_member_overrides into out;
  if not found then raise exception 'Not found or not owned by caller'; end if;
  return out;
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

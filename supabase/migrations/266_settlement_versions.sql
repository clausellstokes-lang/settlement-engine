-- -----------------------------------------------------------------------------
-- 266_settlement_versions.sql
--
-- A SETTLEMENT'S VERSIONS: one kept on every day it changed, one for each snapshot its maker takes, each for 30 days. Joins after 265.
--
-- WRITTEN 2026-12-24, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   1. public.settlement_versions: one row is one whole copy. `kind`: 'daily' (kept by the job), 'hand' (a snapshot its maker took), 'earlier' (a snapshot
--      from before these versions). `copy` = { name, tier, data, dossier_edits, narration, closed }; an earlier one = { data }.
--   2. public.settlement_version_marks: what the job saw of each settlement when it last looked: a time and a sum.
--      public.settlement_closed_cards: each card that left a settlement's record while it was closed, for 30 days. A trigger on public.settlements writes it.
--   3. public.keep_daily_versions(), a pg_cron job: every morning at nine in New York, summer and winter, a copy of each settlement that changed since the
--      last look. Nothing changed: none that day. Where nine o'clock was missed or the work is long, it goes on later that morning. It works about five
--      seconds a minute until the day is finished. Its first morning marks what stands and copies nobody; for 30 days it brings the old snapshots over.
--   4. public.take_settlement_snapshot(p_settlement), public.name_settlement_version(p_version, p_name),
--      public.restore_settlement_state(p_settlement, p_seen, p_state): the maker's three calls. Restore, Undo and Redo are the last one.
--   5. The deletion of an account (263's function) takes its versions and its Chronicle (265) with it at once.
--
-- -- WHAT HOLDS
--   A version is read by its maker and by nobody else, and not a minute after its 30 days: row security with one rule. No reader's function names the
--   table, no file holds it. Nobody writes, changes or deletes a row directly. The three calls act for the signed-in maker of that settlement alone, while
--   the account is active, the settlement is not locked and has not been taken down.
--   What is 30 days old is deleted in the first runs of that morning, however much it is.
--   The job never writes to public.settlements, so no date moves and nothing of a share.
--   A copy holds no note, no campaign state and nothing of sharing but `closed`: the addresses its maker had closed at that moment.
--   A RESTORE NEVER OPENS WHAT IS CLOSED. It writes the record as the maker's own save does, with every trigger; a card that comes back with it and was
--   closed at the time of that state, or was closed when it last left the record, or is closed today at another address, is closed in the same step. Of a
--   state that cannot tell (an earlier snapshot; a settlement whose closed cards could not be kept), every card that comes back is closed. A card that stands
--   today letter for letter keeps today's eye. What its maker had shown stays shown over the same words alone; a person's, for that person. No hide that
--   stands is pushed out of the list of hides: a state that needs more room than the list has is refused.
--   It writes nothing of a share: no copy, no link, no field of the Gallery but its eyes.
--   The trigger never stops a save: where its work fails, or 2,000 cards are kept, the settlement cannot tell for 30 days, longer than any version stands.
--   Nothing is lost on the way: where the row is no longer the one that was read, nothing is written. The maker's own words come back letter for letter, but
--   for an entry the check of 259 refuses. A narration that stands today is never deleted by a state without one: it stays, put away. Notes, the event log,
--   the phase and the Chronicle stay as they are.
--
-- -- THE REFUSALS, each with a code of its own (the message is its word, the SQLSTATE its number)
--   SV401 version_signed_out, SV403 version_account, SV404 version_settlement (none of the caller's own that can be changed; or no such snapshot),
--   SV409 version_full (100 snapshots of this settlement stand), SV413 version_too_big (over 4 MB, or more hides than the list holds),
--   SV422 version_state (not the form), SV429 version_limit (snapshots: 30 in one hour and 60 in one day; names and restores, which add no row: 120 in one hour)
--
-- -- WHAT ONE MAKER CAN ADD BY HAND
--   Snapshots alone: 30 in one hour, 60 in one day (UTC), 100 standing of one settlement, 4 MB each. The numbers rest on an estimate: one before
--   each large step, some ten or twenty in an evening. The largest copy measured, with its narration, is 0.8 MB. A refused call writes nothing and counts for
--   nothing.
--
-- -- NOTES FOR LATER FILES
--   A migration that rewrites `data` of every settlement gives every settlement a version the next morning.
--   settlements.version_history stays as it is; its removal belongs to a later file, at least 30 days after this one.
--   Settings: system_config 'settlement_versions' ("enabled": false stops the job; `openedAt` is the time this file ran).
--
-- -- THE BLIND ORDER: before the page. A page that finds no table shows no versions.
--
-- @rollback: do $$ begin perform cron.unschedule(jobid) from cron.job where jobname = 'settlement-versions-daily'; exception when others then null; end $$;
--   run 263's purge_operator_records_on_profile_deletion again (with 265's table standing, keep the line for it); drop trigger trg_settlement_closed_kept
--   on public.settlements; drop function public._settlement_closed_kept(), public._settlement_cards(jsonb, text[], text[]),
--   public._settlement_card_whose(text, jsonb), public._settlement_card_body(jsonb), public._settlement_eye_card(text); drop function
--   public.restore_settlement_state(uuid, timestamptz, jsonb), public.name_settlement_version(uuid, text), public.take_settlement_snapshot(uuid),
--   public.keep_daily_versions(timestamptz), public._settlement_versions_should_run(jsonb, timestamptz), public._settlement_version_hash(jsonb),
--   public._settlement_version_copy(public.settlements), public._settlement_closed(jsonb); drop table public.settlement_closed_cards,
--   public.settlement_version_marks, public.settlement_versions (DESTRUCTIVE: every version kept goes); delete from public.system_config where key = 'settlement_versions'.
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. the tables -----------------------------------------------------------------------------------------------------------
create table if not exists public.settlement_versions (
  id            uuid primary key default gen_random_uuid(),
  settlement_id uuid not null references public.settlements(id) on delete cascade,
  user_id       uuid not null, -- the maker
  taken_at      timestamptz not null,
  gone_at       timestamptz not null,
  kind          text not null check (kind in ('daily', 'hand', 'earlier')),
  name          text check (char_length(name) between 1 and 80),
  kept_on       date, -- the day in New York; a daily one's alone
  old_id        text, -- the old snapshot's own mark; an earlier one's alone
  copy          jsonb not null,
  check ((kind = 'daily') = (kept_on is not null) and (kind = 'earlier') = (old_id is not null))
);
create unique index if not exists settlement_versions_one_a_day_idx on public.settlement_versions (settlement_id, kept_on) where kind = 'daily';
create unique index if not exists settlement_versions_moved_once_idx on public.settlement_versions (settlement_id, old_id) where kind = 'earlier';
create index if not exists settlement_versions_newest_idx on public.settlement_versions (settlement_id, taken_at desc, id desc);
create index if not exists settlement_versions_gone_idx on public.settlement_versions (gone_at);
create index if not exists settlement_versions_user_idx on public.settlement_versions (user_id);

create table if not exists public.settlement_version_marks (
  settlement_id       uuid primary key references public.settlements(id) on delete cascade,
  seen_updated_at     timestamptz, -- the row's updated_at at the last look; null: not looked at yet
  hash                text,        -- of the copy made then; null: none was made
  old_seen_updated_at timestamptz, -- the same, for the snapshots from before
  cannot_tell_until   timestamptz  -- until then a card may be missing among the closed ones that left: what comes back comes back closed
);

create table if not exists public.settlement_closed_cards (
  settlement_id uuid not null references public.settlements(id) on delete cascade,
  address       text not null, -- of the card, or of a field of it, that was closed when the card left
  whose         text not null, -- the card's kind and names; empty where nobody can tell
  said          text,          -- the sum of all it said
  body          text,          -- of a card without an id, the sum of all but its name
  former        text[],        -- of a power, the cards of the names it had before
  gone_at       timestamptz not null, -- 30 days on: no version from before that day stands any more
  primary key (settlement_id, address, whose)
);
create index if not exists settlement_closed_cards_gone_idx on public.settlement_closed_cards (gone_at);

alter table public.settlement_versions enable row level security;
alter table public.settlement_version_marks enable row level security; -- no rule: the functions below alone
alter table public.settlement_closed_cards enable row level security; -- the same
revoke all on table public.settlement_versions, public.settlement_version_marks, public.settlement_closed_cards from public, anon, authenticated;
grant select on table public.settlement_versions to authenticated;
drop policy if exists "Makers read their own versions" on public.settlement_versions;
create policy "Makers read their own versions" on public.settlement_versions
  for select using (auth.uid() = user_id and gone_at > now());

comment on table public.settlement_versions is
  'A settlement''s versions (266), each kept for 30 days. Read by the maker alone; written by keep_daily_versions() and take_settlement_snapshot() alone.';
comment on table public.settlement_version_marks is 'What keep_daily_versions() saw of each settlement when it last looked (266). No client reads it.';
comment on table public.settlement_closed_cards is
  'The cards that left each settlement while they were closed (266), for 30 days: a restore closes them again. No client reads it.';

insert into public.system_config (key, value)
values ('settlement_versions', jsonb_build_object('enabled', true, 'timezone', 'America/New_York', 'hour', 9, 'lastFinishedOn', null, 'openedAt', now()))
on conflict (key) do nothing;

-- -- 2. the copy -------------------------------------------------------------------------------------------------------------
-- The addresses a row's overrides close: the last writing of each, and each person whose own entry hides them.
create or replace function public._settlement_closed(ov jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_agg(c.a order by c.a), '[]'::jsonb)
    from (select x.d ->> 'address' as a from jsonb_array_elements(public._veil_clamp(case when jsonb_typeof(ov) = 'object' then ov #> '{$veil,deltas}' end)) as x(d)
           where (x.d -> 'hidden') = 'true'::jsonb
          union
          select 'card:npc:' || e.key from jsonb_each(case when jsonb_typeof(ov) = 'object' then ov else '{}'::jsonb end) as e
           where e.key <> '$veil' and jsonb_typeof(e.value) = 'object' and (e.value -> 'revealDm') = 'false'::jsonb) as c;
$$;
revoke all on function public._settlement_closed(jsonb) from public, anon, authenticated;

-- Whose card it is: its kind and its names. (No search_path of its own, so that the server lays it into the query that asks.)
create or replace function public._settlement_card_whose(kind text, card jsonb)
returns text
language sql
stable
as $$
  select kind || ':' || concat_ws('|', card ->> 'name', card ->> 'faction', card ->> 'title', card ->> 'type',
                                  coalesce(card ->> 'npc1Name', card ->> 'from'), coalesce(card ->> 'npc2Name', card ->> 'to'), card ->> 'parties');
$$;
revoke all on function public._settlement_card_whose(text, jsonb) from public, anon, authenticated;

-- A record's cards, of the kinds and of the names given (null: all): `k` the address without 'card:', `w` whose card, `c` what it says in each of its homes.
create or replace function public._settlement_cards(rec jsonb, kinds text[], whose text[])
returns table (k text, w text, c jsonb)
language sql
stable
set search_path = public, pg_temp
as $$
  select x.k, x.w, jsonb_agg(x.c order by x.c)
    from (select v.kind || ':' || public._gallery_veil_card_id(v.kind, v.card) as k, public._settlement_card_whose(v.kind, v.card) as w, v.card as c
            from public._gallery_veil_cards(case when jsonb_typeof(rec) = 'object' then rec end) as v(kind, card)
           where (kinds is null or v.kind = any (kinds)) and (whose is null or public._settlement_card_whose(v.kind, v.card) = any (whose))) as x
   where x.k is not null group by x.k, x.w;
$$;
revoke all on function public._settlement_cards(jsonb, text[], text[]) from public, anon, authenticated;

-- The rest of a card that is known by its name alone, without that name: a new name leaves it the same. Null for a card with an id of its own.
create or replace function public._settlement_card_body(c jsonb)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when coalesce(c -> 0 -> 'id', 'null'::jsonb) in ('null'::jsonb, '""'::jsonb)
              then md5((select jsonb_agg(e.v - array['name', 'faction', 'title', 'label', 'formerNames'] order by e.n)
                          from jsonb_array_elements(c) with ordinality as e(v, n))::text) end;
$$;
revoke all on function public._settlement_card_body(jsonb) from public, anon, authenticated;

-- The card an eye's address names, as `k`; null for an address of no card.
create or replace function public._settlement_eye_card(a text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select substring(a from '^(?:card|field):([^:]+):') || ':' || coalesce(substring(a from '^card:[^:]+:(.+)$'), substring(a from '^field:[^:]+:(.+):[^:]+$'));
$$;
revoke all on function public._settlement_eye_card(text) from public, anon, authenticated;

-- After a write of a settlement that has hides: a card that leaves the record closed is kept here. An eye opened on the card itself, while it stands, is
-- its maker's opening, and the card is kept no more. Whatever fails in here, the write of the settlement stands.
create or replace function public._settlement_closed_kept()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_most  constant integer := 2000;
  v_was   text[];
  v_until timestamptz := now() + interval '720 hours';
  v_opens text[]; -- the hides this write takes off
  v_keys  text[]; -- the cards to look at
  v_kinds text[];
  v_whose text[];
  v_old   jsonb;
  v_new   jsonb;
begin
  begin
    -- first what costs little: the kinds that have a hide, and of those kinds the cards that do not stand the same
    v_kinds := array(select substring(d.v ->> 'address' from '^(?:card|field):([^:]+):')
                       from jsonb_array_elements(case when jsonb_typeof(old.gallery_member_overrides #> '{$veil,deltas}') = 'array'
                                                      then old.gallery_member_overrides #> '{$veil,deltas}' else '[]'::jsonb end) as d(v)
                      where (d.v -> 'hidden') = 'true'::jsonb
                     union
                     select 'npc' from jsonb_each(old.gallery_member_overrides) as e
                      where e.key <> '$veil' and jsonb_typeof(e.value) = 'object' and (e.value -> 'revealDm') = 'false'::jsonb);
    v_old := old.data || '{}'::jsonb; -- read from its store once
    v_new := new.data || '{}'::jsonb;
    select array_agg(x.kind || ':' || public._gallery_veil_card_id(x.kind, x.card)), array_agg(public._settlement_card_whose(x.kind, x.card))
      into v_keys, v_whose
      from (select v.kind, v.card from public._gallery_veil_cards(v_old) as v(kind, card) where v.kind = any (v_kinds)
            except select v.kind, v.card from public._gallery_veil_cards(v_new) as v(kind, card) where v.kind = any (v_kinds)) as x;
    if v_keys is null and new.gallery_member_overrides is not distinct from old.gallery_member_overrides then return null; end if;
    -- then the closed addresses of those cards, and those a hide is taken off
    v_was := array(select x.a from jsonb_array_elements_text(public._settlement_closed(old.gallery_member_overrides)) as x(a)
                    where x.a ~ '^(card|field):(npc|institution|faction|event|tension|conflict|relationship|government):');
    v_opens := case when new.gallery_member_overrides is distinct from old.gallery_member_overrides
                    then array(select unnest(v_was) except select jsonb_array_elements_text(public._settlement_closed(new.gallery_member_overrides)))
                    else '{}'::text[] end;
    v_was := array(select x.a from unnest(v_was) as x(a)
                    where x.a = any (v_opens)
                       or exists (select 1 from unnest(v_keys) as y(k) where x.a = 'card:' || y.k or starts_with(x.a, 'field:' || y.k || ':')));
    if cardinality(v_was) = 0 then return null; end if;
    v_keys := array(select distinct public._settlement_eye_card(x.a) from unnest(v_was) as x(a));
    if cardinality(v_opens) > 0 then v_whose := null; end if; -- an eye names a card by its address alone
    v_kinds := array(select distinct split_part(x.k, ':', 1) from unnest(v_keys) as x(k));
    with e as materialized (select x.a, public._settlement_eye_card(x.a) as k, x.a = any (v_opens) as opened from unnest(v_was) as x(a)),
         o as materialized (select * from public._settlement_cards(v_old, v_kinds, v_whose) as c where c.k = any (v_keys)),
         n as materialized (select c.k, c.w from public._settlement_cards(v_new, v_kinds, v_whose) as c where c.k = any (v_keys)),
         l as materialized (select e.a, e.opened, o.w, o.c, exists (select 1 from n where n.k = e.k and n.w = o.w) as stands from e left join o on o.k = e.k),
         -- opened by hand where it stands
         heard as (delete from public.settlement_closed_cards m using l
                    where l.stands and l.opened and m.settlement_id = new.id and m.address = l.a and m.whose in (l.w, ''))
    insert into public.settlement_closed_cards (settlement_id, address, whose, said, body, former, gone_at)
      select new.id, l.a, coalesce(l.w, ''), md5(l.c::text), public._settlement_card_body(l.c),
             (select array_agg('faction:' || public._gallery_veil_card_id('faction', jsonb_build_object('faction', f.v)))
                from jsonb_array_elements(case when jsonb_typeof(l.c -> 0 -> 'formerNames') = 'array' then l.c -> 0 -> 'formerNames' else '[]'::jsonb end) as f(v)
               where l.w like 'faction:%' and jsonb_typeof(f.v) = 'string'), v_until
        from l
       where not l.stands
         and (l.w is not null -- it left; or the hide is taken off once it has left, which says nothing new of one kept already
              or l.opened and not exists (select 1 from public.settlement_closed_cards m where m.settlement_id = new.id and m.address = l.a))
      on conflict (settlement_id, address, whose) do update set said = excluded.said, body = excluded.body, former = excluded.former, gone_at = excluded.gone_at;
    if (select count(*) from public.settlement_closed_cards m where m.settlement_id = new.id) > c_most then
      raise exception 'more closed cards than are kept'; -- and so it cannot tell
    end if;
  exception when others then
    begin
      insert into public.settlement_version_marks (settlement_id, cannot_tell_until) values (new.id, v_until)
        on conflict (settlement_id) do update set cannot_tell_until = excluded.cannot_tell_until;
    exception when others then
      raise warning 'the closed cards of settlement % were not kept: %', new.id, sqlstate;
    end;
  end;
  return null;
end;
$$;
revoke all on function public._settlement_closed_kept() from public, anon, authenticated;
drop trigger if exists trg_settlement_closed_kept on public.settlements;
create trigger trg_settlement_closed_kept after update on public.settlements for each row
  when (old.gallery_member_overrides is distinct from '{}'::jsonb) execute function public._settlement_closed_kept();

-- What the maker sees of a settlement, whole. The prose stamped for readers at a save is composed anew by the page and is left out.
create or replace function public._settlement_version_copy(s public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'name', s.name, 'tier', s.tier,
    'data', case when jsonb_typeof(s.data) = 'object' then s.data - 'publicProse' else s.data end,
    'dossier_edits', coalesce(s.dossier_edits, '[]'::jsonb),
    'narration', case when jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object' or coalesce(s.ai_data -> 'aiDailyLife', 'null'::jsonb) <> 'null'::jsonb then
      jsonb_build_object(
        'aiSettlement', case when jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object' then (s.ai_data -> 'aiSettlement') - 'publicProse' else s.ai_data -> 'aiSettlement' end,
        'aiDailyLife', s.ai_data -> 'aiDailyLife', 'narrativeMode', s.ai_data -> 'narrativeMode',
        'narrativeGeneratedAt', s.ai_data -> 'narrativeGeneratedAt', 'narrativeSourceFingerprint', s.ai_data -> 'narrativeSourceFingerprint') end,
    'closed', public._settlement_closed(s.gallery_member_overrides));
$$;
revoke all on function public._settlement_version_copy(public.settlements) from public, anon, authenticated;

-- "Changed" is this sum: what else moves a row's date (sharing, an eye, a plan, the staff, a line of the Chronicle) moves nothing of it.
create or replace function public._settlement_version_hash(copy jsonb)
returns text
language sql
stable
set search_path = public, pg_temp
as $$
  select encode(sha256(convert_to((copy - 'closed')::text, 'UTF8')), 'hex');
$$;
revoke all on function public._settlement_version_hash(jsonb) from public, anon, authenticated;

-- -- 3. every morning at nine in New York ---------------------------------------------------------------------------------------
-- The guard, a pure function of the settings and a time: 'ok' at the hour or later, while that day there is not finished. It never raises.
create or replace function public._settlement_versions_should_run(cfg jsonb, at_ts timestamptz)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  there timestamp;
begin
  if jsonb_typeof(cfg) is distinct from 'object' or (cfg ->> 'openedAt')::timestamptz is null then return 'not_configured'; end if;
  if (cfg -> 'enabled') is distinct from 'true'::jsonb then return 'disabled'; end if;
  there := at_ts at time zone (cfg ->> 'timezone');
  if there is null or (cfg ->> 'hour') is null then return 'not_configured'; end if;
  if extract(hour from there) < (cfg ->> 'hour')::int then return 'skipped_hour'; end if;
  if (cfg ->> 'lastFinishedOn') = to_char(there, 'YYYY-MM-DD') then return 'skipped_already'; end if;
  return 'ok';
exception when others then
  return 'not_configured'; -- settings that cannot be read
end;
$$;
revoke all on function public._settlement_versions_should_run(jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public._settlement_versions_should_run(jsonb, timestamptz) to service_role;

-- One run of about five seconds. It answers the guard's word, 'running' (another run is), 'more' (the next minute goes on) or 'finished'.
create or replace function public.keep_daily_versions(p_at timestamptz default now())
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_month constant interval := interval '720 hours'; -- 30 days by any clock
  c_run   constant interval := interval '5 seconds';
  v_begun timestamptz := clock_timestamp();
  v_cfg   jsonb;
  v_say   text;
  v_open  timestamptz;
  v_day   date;
  v_now   timestamptz;
  v_left  boolean := false;
  v_n     integer;
  v_copy  jsonb;
  v_hash  text;
  r       record;
  s       public.settlements;
begin
  if not pg_try_advisory_xact_lock(hashtextextended('settlement_versions', 0)) then return 'running'; end if;
  select value into v_cfg from public.system_config where key = 'settlement_versions';
  v_say := public._settlement_versions_should_run(v_cfg, p_at);
  if v_say <> 'ok' then return v_say; end if;
  v_open := (v_cfg ->> 'openedAt')::timestamptz;
  v_day := (p_at at time zone (v_cfg ->> 'timezone'))::date;

  -- a. what has not been changed since the opening is marked as seen, before anything is copied. Once done, a later morning finds none.
  loop
    if clock_timestamp() > v_begun + c_run then return 'more'; end if;
    insert into public.settlement_version_marks (settlement_id, seen_updated_at)
      select t.id, t.updated_at from public.settlements t
       where t.updated_at <= v_open and not exists (select 1 from public.settlement_version_marks m where m.settlement_id = t.id)
       limit 2000 for key share skip locked
      on conflict (settlement_id) do nothing;
    get diagnostics v_n = row_count;
    exit when v_n = 0;
  end loop;

  -- b. the snapshots from before: 30 days from the opening, or from their own day where that is later
  if p_at < v_open + c_month then
    for r in
      select t.id from public.settlements t left join public.settlement_version_marks m on m.settlement_id = t.id
       where m.old_seen_updated_at is distinct from t.updated_at
         and case when jsonb_typeof(t.version_history) = 'array' then jsonb_array_length(t.version_history) > 0 else false end
         and not exists (select 1 from public.profiles p where p.id = t.user_id and p.deleted_at is not null)
    loop
      if clock_timestamp() > v_begun + c_run then return 'more'; end if;
      select * into s from public.settlements where id = r.id for key share skip locked;
      if not found then v_left := true; continue; end if; -- held by a write, or gone: the next minute
      begin
        insert into public.settlement_versions (settlement_id, user_id, taken_at, gone_at, kind, name, old_id, copy)
          select s.id, s.user_id, d.at, greatest(v_open, d.at) + c_month, 'earlier',
                 nullif(btrim(left(btrim(case when jsonb_typeof(e.v -> 'label') = 'string' then e.v ->> 'label' end), 80)), ''),
                 case when jsonb_typeof(e.v -> 'id') = 'string' and char_length(e.v ->> 'id') between 1 and 200 then e.v ->> 'id' else public._settlement_version_hash(e.v) end,
                 jsonb_build_object('data', (e.v -> 'settlement') - 'publicProse')
            from jsonb_array_elements(case when jsonb_typeof(s.version_history) = 'array' then s.version_history else '[]'::jsonb end) as e(v)
           -- its own time, where it is one: a time in the past
           cross join lateral (select case when jsonb_typeof(e.v -> 'ts') = 'number' and (e.v ->> 'ts')::numeric between 0 and extract(epoch from p_at) * 1000
                                           then to_timestamp((e.v ->> 'ts')::numeric / 1000) else v_open end as at) as d
           where jsonb_typeof(e.v) = 'object' and jsonb_typeof(e.v -> 'settlement') = 'object'
          on conflict (settlement_id, old_id) where kind = 'earlier' do nothing;
      exception when others then
        raise warning 'the earlier snapshots of settlement % were not brought over: %', s.id, sqlstate;
      end;
      insert into public.settlement_version_marks (settlement_id, old_seen_updated_at) values (s.id, s.updated_at)
        on conflict (settlement_id) do update set old_seen_updated_at = excluded.old_seen_updated_at;
    end loop;
  end if;

  -- c. what is over goes, all of it
  loop
    if clock_timestamp() > v_begun + c_run then return 'more'; end if;
    delete from public.settlement_versions where id in (select v.id from public.settlement_versions v where v.gone_at <= p_at order by v.gone_at limit 1000);
    get diagnostics v_n = row_count;
    exit when v_n = 0;
  end loop;
  delete from public.settlement_closed_cards where gone_at <= p_at;

  -- d. what changed since the last look. A settlement that has today's version is not looked at again today, so a change made meanwhile is tomorrow's.
  for r in
    select t.id from public.settlements t left join public.settlement_version_marks m on m.settlement_id = t.id
     where t.access_state = 'active' and t.admin_deleted_at is null
       and m.seen_updated_at is distinct from t.updated_at
       and not exists (select 1 from public.settlement_versions v where v.settlement_id = t.id and v.kind = 'daily' and v.kept_on = v_day)
       and not exists (select 1 from public.profiles p where p.id = t.user_id and p.deleted_at is not null)
     order by t.updated_at
  loop
    if clock_timestamp() > v_begun + c_run then return 'more'; end if;
    select * into s from public.settlements where id = r.id and access_state = 'active' and admin_deleted_at is null for key share skip locked;
    if not found then v_left := true; continue; end if;
    v_hash := null;
    begin
      v_copy := public._settlement_version_copy(s);
      v_hash := public._settlement_version_hash(v_copy);
      if v_hash is distinct from (select m.hash from public.settlement_version_marks m where m.settlement_id = s.id) then
        v_now := p_at + (clock_timestamp() - v_begun);
        insert into public.settlement_versions (settlement_id, user_id, taken_at, gone_at, kind, kept_on, copy)
          values (s.id, s.user_id, v_now, v_now + c_month, 'daily', v_day, v_copy)
          on conflict (settlement_id, kept_on) where kind = 'daily' do nothing;
      end if;
    exception when others then
      v_hash := null; -- one that cannot be kept does not hold up the others: seen, with the sum it had, so that its next change is tried again
      raise warning 'no version of settlement % was kept: %', s.id, sqlstate;
    end;
    insert into public.settlement_version_marks as m (settlement_id, seen_updated_at, hash) values (s.id, s.updated_at, v_hash)
      on conflict (settlement_id) do update set seen_updated_at = excluded.seen_updated_at, hash = coalesce(excluded.hash, m.hash);
  end loop;

  -- e. the day is finished once nothing was left
  if v_left then return 'more'; end if;
  update public.system_config set value = value || jsonb_build_object('lastFinishedOn', to_char(v_day, 'YYYY-MM-DD')), updated_at = now() where key = 'settlement_versions';
  return 'finished';
end;
$$;
revoke all on function public.keep_daily_versions(timestamptz) from public, anon, authenticated;
grant execute on function public.keep_daily_versions(timestamptz) to service_role;

-- Every minute of the hours that can be nine to noon in New York; the guard asks the clock there.
do $$
begin
  perform cron.unschedule(jobid) from cron.job where jobname = 'settlement-versions-daily';
  perform cron.schedule('settlement-versions-daily', '* 13-16 * * *', $job$select public.keep_daily_versions();$job$);
exception when undefined_table or invalid_schema_name or insufficient_privilege then
  raise notice 'pg_cron unavailable; run keep_daily_versions() by hand after nine in New York';
end;
$$;

-- -- 4. the maker's three calls -------------------------------------------------------------------------------------------------
create or replace function public.take_settlement_snapshot(p_settlement uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_me   uuid := auth.uid();
  v_copy jsonb;
  s      public.settlements;
  v      public.settlement_versions;
begin
  if v_me is null then raise exception 'version_signed_out' using errcode = 'SV401'; end if;
  if not public.account_is_active(v_me) then raise exception 'version_account' using errcode = 'SV403'; end if;
  select * into s from public.settlements t
   where t.id = p_settlement and t.user_id = v_me and t.admin_deleted_at is null and t.access_state = 'active'
     for no key update; -- two calls at once: one after the other
  if not found then raise exception 'version_settlement' using errcode = 'SV404'; end if;
  if (select count(*) from public.settlement_versions x where x.settlement_id = s.id and x.kind = 'hand' and x.gone_at > now()) >= 100 then
    raise exception 'version_full' using errcode = 'SV409';
  end if;
  -- a key of its own for the hour and for the day: both begin together at midnight
  if public._consume_action_rate_limit(v_me, 'settlement_snapshot', 3600) > 30
     or public._consume_action_rate_limit(v_me, 'settlement_snapshot_day', 86400) > 60 then raise exception 'version_limit' using errcode = 'SV429'; end if;
  v_copy := public._settlement_version_copy(s);
  if octet_length(v_copy::text) > 4 * 1024 * 1024 then raise exception 'version_too_big' using errcode = 'SV413'; end if;
  insert into public.settlement_versions (settlement_id, user_id, taken_at, gone_at, kind, copy)
    values (s.id, v_me, now(), now() + interval '720 hours', 'hand', v_copy) returning * into v;
  -- the morning makes no second copy of the same
  insert into public.settlement_version_marks (settlement_id, seen_updated_at, hash) values (s.id, s.updated_at, public._settlement_version_hash(v_copy))
    on conflict (settlement_id) do update set seen_updated_at = excluded.seen_updated_at, hash = excluded.hash;
  return jsonb_build_object('id', v.id, 'taken_at', v.taken_at, 'kind', v.kind, 'name', v.name);
end;
$$;
revoke all on function public.take_settlement_snapshot(uuid) from public, anon;
grant execute on function public.take_settlement_snapshot(uuid) to authenticated;

-- The name of a snapshot taken by hand: on one line, trimmed, its first 80 characters; an empty one is none. It answers the name as kept.
create or replace function public.name_settlement_version(p_version uuid, p_name text)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_me   uuid := auth.uid();
  v_name text := nullif(btrim(left(btrim(regexp_replace(p_name, '\s+', ' ', 'g')), 80)), '');
begin
  if v_me is null then raise exception 'version_signed_out' using errcode = 'SV401'; end if;
  if not public.account_is_active(v_me) then raise exception 'version_account' using errcode = 'SV403'; end if;
  update public.settlement_versions v set name = v_name
   where v.id = p_version and v.user_id = v_me and v.kind = 'hand' and v.gone_at > now()
     and exists (select 1 from public.settlements t where t.id = v.settlement_id and t.user_id = v_me and t.admin_deleted_at is null and t.access_state = 'active');
  if not found then raise exception 'version_settlement' using errcode = 'SV404'; end if;
  if public._consume_action_rate_limit(v_me, 'settlement_version_name', 3600) > 120 then raise exception 'version_limit' using errcode = 'SV429'; end if;
  return v_name;
end;
$$;
revoke all on function public.name_settlement_version(uuid, text) from public, anon;
grant execute on function public.name_settlement_version(uuid, text) to authenticated;

-- Lays a whole state on a settlement: Restore, Undo and Redo. `p_seen` is the row's updated_at as it was read; where the row has moved since, nothing is
-- written and the answer is { moved: true }. `p_state` = { name, tier, data, neighbour_links, narration, campaign_state, dossier_edits, closed }: a key that is
-- not named is not written. Of `campaign_state` nothing is taken: named, it has the row's own lose its worked-out state and take a new date.
create or replace function public.restore_settlement_state(p_settlement uuid, p_seen timestamptz, p_state jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_told  constant text[] := array['aiSettlement', 'aiDailyLife', 'narrativeMode', 'narrativeGeneratedAt', 'narrativeSourceFingerprint'];
  v_me    uuid := auth.uid();
  v_told  jsonb := nullif(p_state -> 'narration', 'null'::jsonb);
  v_shut  jsonb := nullif(p_state -> 'closed', 'null'::jsonb); -- null: a state that cannot tell
  v_ai    jsonb;
  v_shuts text[]; -- what this restore closes
  v_more  text[]; -- of them, what does not stand closed yet
  v_words jsonb;
  v_eyes  jsonb;
  a       text;
  v_was   public.settlements; -- the row as it stood
  s       public.settlements; -- the row as it stands, then as the first write left it, then as the second did
begin
  if v_me is null then raise exception 'version_signed_out' using errcode = 'SV401'; end if;
  if not public.account_is_active(v_me) then raise exception 'version_account' using errcode = 'SV403'; end if;
  if jsonb_typeof(p_state) is distinct from 'object'
     or p_state ? 'name' and (jsonb_typeof(p_state -> 'name') <> 'string' or btrim(p_state ->> 'name') = '')
     or p_state ? 'tier' and (jsonb_typeof(p_state -> 'tier') <> 'string' or btrim(p_state ->> 'tier') = '')
     or p_state ? 'data' and jsonb_typeof(p_state -> 'data') <> 'object'
     or p_state ? 'dossier_edits' and jsonb_typeof(p_state -> 'dossier_edits') <> 'array'
     or jsonb_typeof(v_told) <> 'object'
     or jsonb_typeof(v_shut) <> 'array' then
    raise exception 'version_state' using errcode = 'SV422';
  end if;
  select * into s from public.settlements t
   where t.id = p_settlement and t.user_id = v_me and t.admin_deleted_at is null and t.access_state = 'active'
     for update;
  if not found then raise exception 'version_settlement' using errcode = 'SV404'; end if;
  if public._consume_action_rate_limit(v_me, 'settlement_restore', 3600) > 120 then raise exception 'version_limit' using errcode = 'SV429'; end if;
  if s.updated_at is distinct from p_seen then return jsonb_build_object('moved', true); end if;

  -- the narration, inside the row's own: the notes and all else kept there stay
  v_ai := s.ai_data;
  if p_state ? 'narration' then
    if jsonb_typeof(v_told -> 'aiSettlement') = 'object' or coalesce(v_told -> 'aiDailyLife', 'null'::jsonb) <> 'null'::jsonb then
      v_ai := coalesce(case when jsonb_typeof(v_ai) = 'object' then v_ai end, '{}'::jsonb);
      v_ai := v_ai || (select coalesce(jsonb_object_agg(k.k, coalesce(v_told -> k.k, 'null'::jsonb)), '{}'::jsonb) from unnest(c_told) as k(k)
                        where v_ai ? k.k or coalesce(v_told -> k.k, 'null'::jsonb) <> 'null'::jsonb);
    else
      v_told := null; -- none in that state: today's stays, put away
      if jsonb_typeof(v_ai -> 'aiSettlement') = 'object' or coalesce(v_ai -> 'aiDailyLife', 'null'::jsonb) <> 'null'::jsonb then
        v_ai := v_ai || '{"narrativeMode": "raw"}'::jsonb;
      end if;
    end if;
  end if;

  -- 1. the record and what goes with it, as the maker's own save writes them: the triggers carry each hide with its card and each word with its power
  v_was := s;
  delete from public.settlement_closed_cards m using public._settlement_cards(v_was.data, null, null) as c -- it stands open, letter for letter: today's eye holds
   where m.settlement_id = s.id and md5(c.c::text) = m.said and c.k = public._settlement_eye_card(m.address)
     and not public._settlement_closed(v_was.gallery_member_overrides) ? m.address;
  update public.settlements t
     set data = case when p_state ? 'data' then p_state -> 'data' else t.data end,
         neighbour_links = case when p_state ? 'neighbour_links' then nullif(p_state -> 'neighbour_links', 'null'::jsonb) else t.neighbour_links end,
         name = case when p_state ? 'name' then p_state ->> 'name' else t.name end,
         tier = case when p_state ? 'tier' then p_state ->> 'tier' else t.tier end,
         ai_data = v_ai,
         campaign_state = case when p_state ? 'campaign_state' and jsonb_typeof(t.campaign_state) = 'object'
                               then (t.campaign_state - 'systemState') || jsonb_build_object('editedAt', to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
                               else t.campaign_state end
   where t.id = s.id
  returning * into s;

  -- 2. the maker's words and the eyes, once the record stands. A card comes back where the very same did not stand: `n` the cards that now stand, `t` those
  -- that stood. It is closed where that state had it closed, or where it left the record closed; where nobody can tell, closed.
  if exists (select 1 from public.settlement_version_marks m where m.settlement_id = s.id and m.cannot_tell_until > now()) then v_shut := null; end if;
  v_eyes := s.gallery_member_overrides;
  v_shuts := array(
    with t as materialized (select * from public._settlement_cards(v_was.data, null, null)
                            union select * from public._settlement_cards(v_was.ai_data -> 'aiSettlement', null, null)),
         n as materialized (select c.*, public._settlement_card_body(c.c) as b, not exists (select 1 from t where t.k = c.k and t.c = c.c) as back,
                                   not exists (select 1 from t where t.k = c.k) as fresh, split_part(c.k, ':', 1) as kind
                              from (select * from public._settlement_cards(s.data, null, null)
                                    union select * from public._settlement_cards(v_told -> 'aiSettlement', null, null)) as c),
         kept as materialized (select m.address as a, public._settlement_eye_card(m.address) as k, m.whose as w, m.body as b, m.former as f
                    from public.settlement_closed_cards m where m.settlement_id = s.id),
         today as (select e.a, public._settlement_eye_card(e.a) as k
                     from jsonb_array_elements_text(public._settlement_closed(v_was.gallery_member_overrides)) as e(a)
                    where e.a ~ '^(card|field):'),
         -- `lost`: one without an id, not a power, that this state holds under no name nor by the rest of it
         shut as materialized (select x.*, split_part(x.k, ':', 1) as kind, x.b is not null and x.k !~ '^faction:'
                                      and x.k not in (select h.k from n as h) and x.w not in (select h.w from n as h)
                                      and x.b not in (select h.b from n as h where h.b is not null) as lost
                                 from (select kept.* from kept
                                       union all select today.a, today.k, t.w, public._settlement_card_body(t.c), null::text[]
                                                   from today join t on t.k = today.k) as x)
    select z.a from (
      select 'card:' || n.k as a from n where v_shut is null and n.back
      union
      select e.a from (select c.x #>> '{}' as a, public._settlement_eye_card(c.x #>> '{}') as k
                         from jsonb_array_elements(v_shut) as c(x) where jsonb_typeof(c.x) = 'string'
                       union select kept.a, kept.k from kept) as e
       where e.k in (select n.k from n where n.back)
      union
      -- the same card at another address: by whose it is, by a name it had, or by all the rest of it. One that is lost had another name and other words
      -- then: it may be any of its kind that has no id and whose name does not stand today (a person, any that comes back)
      select left(shut.a, strpos(shut.a, shut.k) - 1) || n.k || substr(shut.a, strpos(shut.a, shut.k) + char_length(shut.k))
        from shut join n on n.back and n.kind = shut.kind and n.k <> shut.k
                        and (n.w = shut.w or n.k = any (shut.f) or n.b = shut.b or shut.lost and n.b is not null and (n.fresh or n.k like 'npc:%'))
       where (shut.k, shut.w) not in (select h.k, h.w from n as h)
    ) as z
     where public._veil_address_ok(z.a) order by 1);
  -- all of them in one write, each as its own eye closes it (_eye_after); a person's secret by that eye itself
  v_more := array(select x.a from unnest(v_shuts) as x(a) where x.a !~ '^field:npc:.+:secret$'
              except select e.a from jsonb_array_elements_text(public._settlement_closed(case when jsonb_typeof(v_eyes -> '$veil') = 'object'
                                    then jsonb_build_object('$veil', jsonb_build_object('deltas', public._veil_read(v_eyes))) else v_eyes end)) as e(a));
  if cardinality(v_more) > 0 then
    v_eyes := public._veil_write(v_eyes,
      coalesce((select jsonb_agg(d.v order by d.n) from jsonb_array_elements(public._veil_clamp(public._veil_read(v_eyes))) with ordinality as d(v, n)
                 where not (d.v ->> 'address') = any (v_more)), '[]'::jsonb)
      || (select jsonb_agg(jsonb_build_object('address', x.a, 'hidden', true) order by x.a) from unnest(v_more) as x(a)));
  end if;
  foreach a in array v_shuts loop
    if a ~ '^field:npc:.+:secret$' then v_eyes := public._eye_after(v_eyes, a, true); end if;
  end loop;
  -- what is shown is shown over the same words; a person's, for that person
  if p_state ? 'data' and jsonb_typeof(v_eyes #> '{$veil,deltas}') = 'array' then
    with n as materialized (select * from public._settlement_cards(s.data, null, null)),
         t as materialized (select * from public._settlement_cards(v_was.data, null, null)),
         same as materialized (select n.k from n join t on t.k = n.k and t.w = n.w and (n.k like 'npc:%' or t.c = n.c))
    select jsonb_set(v_eyes, '{$veil,deltas}', coalesce(jsonb_agg(d.v order by d.n) filter (where (d.v -> 'hidden') is distinct from 'false'::jsonb
              or (d.v ->> 'address') !~ '^(card|field):(npc|institution|faction|event|tension|conflict|relationship|government):'
              or public._settlement_eye_card(d.v ->> 'address') in (select same.k from same)), '[]'::jsonb))
      into v_eyes from jsonb_array_elements(v_eyes #> '{$veil,deltas}') with ordinality as d(v, n);
  end if;
  -- the list of hides has an end: nothing that is closed is pushed out of it
  if not public._settlement_closed(v_eyes) @> (public._settlement_closed(v_was.gallery_member_overrides)
                                               || public._settlement_closed(s.gallery_member_overrides) || to_jsonb(v_shuts)) then
    raise exception 'version_too_big' using errcode = 'SV413';
  end if;
  v_words := s.dossier_edits;
  if p_state ? 'dossier_edits' then
    -- all but what the check of 259 refuses: an institution's card; a part it does not know; a part that is there and whose field holds no words
    v_words := (select coalesce(jsonb_agg(e.v order by e.n), '[]'::jsonb)
                  from jsonb_array_elements(p_state -> 'dossier_edits') with ordinality as e(v, n)
                 where jsonb_typeof(e.v -> 'part') is distinct from 'string'
                    or (e.v ->> 'part') not like 'card:institution:%'
                       and (exists (select 1 from jsonb_array_elements(s.dossier_edits) as o(v) where o.v = e.v)
                            or public._edit_part_fields(e.v ->> 'part') is not null
                               and (public._edit_part_at(s.data, e.v ->> 'part') is null or public._edit_field_path(s.data, e.v ->> 'part', e.v -> 'field') is not null)));
  end if;
  if v_words is distinct from s.dossier_edits or v_eyes is distinct from s.gallery_member_overrides then
    begin
      update public.settlements t set dossier_edits = v_words, gallery_member_overrides = v_eyes where t.id = s.id returning * into s;
    exception when sqlstate '22023' or sqlstate '22001' then
      raise exception 'version_state' using errcode = 'SV422'; -- entries that are none: nothing is written at all
    end;
  end if;
  return jsonb_build_object('updated_at', s.updated_at, 'name', s.name, 'tier', s.tier, 'data', s.data, 'neighbour_links', s.neighbour_links, 'ai_data', s.ai_data,
    'campaign_state', s.campaign_state, 'dossier_edits', s.dossier_edits, 'gallery_member_overrides', s.gallery_member_overrides);
end;
$$;
revoke all on function public.restore_settlement_state(uuid, timestamptz, jsonb) from public, anon;
grant execute on function public.restore_settlement_state(uuid, timestamptz, jsonb) to authenticated;

-- -- 5. an account's deletion: 263's function, with the two lines marked 266 -----------------------------------------------------
create or replace function public.purge_operator_records_on_profile_deletion()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.deleted_at is null and new.deleted_at is not null then
    delete from public.operator_message_receipts where user_id = new.id;
    delete from public.operator_messages
     where kind = 'direct' and recipient_user_id = new.id;
    delete from public.consent_change_records where user_id = new.id;
    perform public._purge_private_mail(new.id); -- 263
    delete from public.settlement_versions where user_id = new.id; -- 266
    delete from public.settlement_closed_cards m using public.settlements t where t.id = m.settlement_id and t.user_id = new.id; -- 266
    delete from public.settlement_changes where user_id = new.id; -- 266
  end if;
  return new;
end;
$$;
revoke all on function public.purge_operator_records_on_profile_deletion() from public, anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 266_settlement_versions.sql
--
-- A SETTLEMENT'S VERSIONS: one kept on every day it changed, one for each snapshot its maker takes, each for 30 days. Joins after 265.
--
-- WRITTEN 2026-12-24, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   1. public.settlement_versions: one row is one whole copy. `kind`: 'daily' (kept by the job), 'hand' (a snapshot its maker took), 'earlier' (a snapshot
--      from before these versions). `copy` = { name, tier, data, dossier_edits, narration, closed, closings };
--      an earlier one = { data }.
--   2. public.settlement_version_marks: what the job saw of each settlement when it last looked: a time and a sum.
--      public.settlement_closings: of each settlement, when a hide was last laid by hand on a card of each kind, and on each address that is no card's: one
--      number of one sequence, no words, no names and no time. A trigger on public.settlements writes it with the hide.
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
--   A copy holds no note, no campaign state and nothing of sharing but `closed`, the addresses that closed something in it, and `closings`, the last number.
--   A RESTORE LEAVES OPEN ONLY WHAT NOBODY CAN HAVE HIDDEN: what stands open today in the same words, and what was open in that version while nothing of its kind
--   has been hidden by hand since. All else that it brings back is closed in the same act. An earlier snapshot, and a state that does not say, cannot tell: every
--   card of it that comes back is closed. What is closed today stays closed. What its maker had shown stays shown over the same words alone.
--   A RESTORE UNDONE COMES BACK EXACTLY, its list of hides letter for letter, and so does one done again, as long as the list is the one the restore left,
--   nothing was hidden by hand meanwhile, no narration stands that the state did not hold, and its list knows the power that holds the seat; else the rule
--   above holds. But for rumours: each is shown again by hand.
--   No hide that stands is pushed out of the list of hides: a state that needs more room than the list has is refused.
--   AN ORDINARY SAVE COSTS NOTHING: the trigger runs only where the list of hides changes. The hide and its number are written together or not at all.
--   It writes nothing of a share: no copy, no link, no field of the Gallery but its eyes.
--   Nothing is lost on the way: where the row is no longer the one that was read, nothing is written. The maker's own words come back letter for letter, but
--   for an entry the check of 259 refuses. A narration that stands today is never deleted by a state without one: it stays, put away. Notes, the event log,
--   the phase and the Chronicle stay as they are.
--
-- -- WHAT IT DOES NOT DO
--   It closes more than was hidden. A maker who hid one person since that version finds the other persons that come back hidden too, and shows them by hand.
--   Rumours, and a secret shown over other words, are shown again by hand.
--   A section that was hidden and shown again before this file ran is not known.
--   A switch that the maker has turned on for a whole class (every secret, every hook) also covers what a restore brings back.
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
--   run 263's purge_operator_records_on_profile_deletion again (with 265's table standing, keep the line for it); drop trigger trg_settlement_closing_kept
--   on public.settlements; drop function public._settlement_closing_kept(), public._settlement_cards(jsonb, jsonb), public._settlement_eye_card(text),
--   public._settlement_closing_whats(text[]), public._settlement_closed_in(jsonb, jsonb, jsonb), public._settlement_eyes(jsonb); drop function
--   public.restore_settlement_state(uuid, timestamptz, jsonb), public.name_settlement_version(uuid, text), public.take_settlement_snapshot(uuid),
--   public.keep_daily_versions(timestamptz), public._settlement_versions_should_run(jsonb, timestamptz), public._settlement_version_hash(jsonb),
--   public._settlement_version_copy(public.settlements, bigint), public._settlement_closed(jsonb); drop table public.settlement_closings,
--   public.settlement_version_marks, public.settlement_versions (DESTRUCTIVE: every version kept goes); drop sequence public.settlement_closings_n;
--   delete from public.system_config where key = 'settlement_versions'.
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
  old_seen_updated_at timestamptz  -- the same, for the snapshots from before
);

create sequence if not exists public.settlement_closings_n;
revoke all on sequence public.settlement_closings_n from public, anon, authenticated;
create table if not exists public.settlement_closings (
  settlement_id uuid not null references public.settlements(id) on delete cascade,
  what          text not null,   -- the kind of the card a hide belongs to; of a hide that is no card's (a section, a page, a class), its whole address; '*': any
  n             bigint not null, -- the number taken when such a hide was last laid by hand
  primary key (settlement_id, what)
);

alter table public.settlement_versions enable row level security;
alter table public.settlement_version_marks enable row level security; -- no rule: the functions below alone
alter table public.settlement_closings enable row level security; -- the same
revoke all on table public.settlement_versions, public.settlement_version_marks, public.settlement_closings from public, anon, authenticated;
grant select on table public.settlement_versions to authenticated;
drop policy if exists "Makers read their own versions" on public.settlement_versions;
create policy "Makers read their own versions" on public.settlement_versions
  for select using (auth.uid() = user_id and gone_at > now());

comment on table public.settlement_versions is
  'A settlement''s versions (266), each kept for 30 days. Read by the maker alone; written by keep_daily_versions() and take_settlement_snapshot() alone.';
comment on table public.settlement_version_marks is 'What keep_daily_versions() saw of each settlement when it last looked (266). No client reads it.';
comment on table public.settlement_closings is
  'When a hide was last laid by hand in each settlement (266), one number for each kind of card and for each section: what a restore may leave open. No client reads it.';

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

-- The card an eye's address names, as `k`; null for an address of no card (a rumour stands on no record's list of cards).
create or replace function public._settlement_eye_card(a text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select substring(a from '^(?:card|field):(npc|institution|faction|event|tension|conflict|relationship|government):')
         || ':' || coalesce(substring(a from '^card:[^:]+:(.+)$'), substring(a from '^field:[^:]+:(.+):[^:]+$'));
$$;
revoke all on function public._settlement_eye_card(text) from public, anon, authenticated;

-- What these addresses belong to, as settlement_closings names it. The words of a power and of the government in its seat can move from the one card to the
-- other when the page opens an older record (254, foldSeat.js), so the two kinds are one.
create or replace function public._settlement_closing_whats(addresses text[])
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct w.what), '{}'::text[])
    from (select coalesce(split_part(public._settlement_eye_card(x.a), ':', 1), x.a) as what from unnest(addresses) as x(a)) as x
   cross join lateral unnest(case when x.what in ('faction', 'government') then array['faction', 'government'] else array[x.what] end) as w(what);
$$;
revoke all on function public._settlement_closing_whats(text[]) from public, anon, authenticated;

-- A record's cards: `k` the address without 'card:', `said` the sum of all it says in each of its homes and of its maker's own words on it.
create or replace function public._settlement_cards(rec jsonb, edits jsonb)
returns table (k text, said text)
language sql
stable
set search_path = public, pg_temp
as $$
  with w as materialized (select e.v ->> 'part' as part, jsonb_agg(e.v order by e.v)::text as said
                            from jsonb_array_elements(case when jsonb_typeof(edits) = 'array' then edits else '[]'::jsonb end) as e(v)
                           where e.v ->> 'part' like 'card:%' group by 1)
  select c.k, md5(c.c || coalesce(w.said, ''))
    from (select x.k, jsonb_agg(x.c order by x.c)::text as c
            from (select v.kind || ':' || public._gallery_veil_card_id(v.kind, v.card) as k, v.card as c
                    from public._gallery_veil_cards(case when jsonb_typeof(rec) = 'object' then rec end) as v(kind, card)) as x
           where x.k is not null group by x.k) as c
    left join w on w.part = 'card:' || c.k;
$$;
revoke all on function public._settlement_cards(jsonb, jsonb) from public, anon, authenticated;

-- The addresses closed on a row that close something in it: a card of its record or of its narration, or what is no card's.
create or replace function public._settlement_closed_in(ov jsonb, data jsonb, told jsonb)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  with c as materialized (select x.a, public._settlement_eye_card(x.a) as k from jsonb_array_elements_text(public._settlement_closed(ov)) as x(a)),
       h as materialized (select v.kind || ':' || public._gallery_veil_card_id(v.kind, v.card) as k
                            from unnest(array[data, told]) as r(rec) cross join lateral public._gallery_veil_cards(case when jsonb_typeof(r.rec) = 'object' then r.rec end) as v(kind, card)
                           where exists (select 1 from c where c.k is not null))
  select coalesce(jsonb_agg(c.a order by c.a), '[]'::jsonb) from c where c.k is null or c.k in (select h.k from h);
$$;
revoke all on function public._settlement_closed_in(jsonb, jsonb, jsonb) from public, anon, authenticated;

-- The eyes of a row alone: without how it is shared, and without the rumours it shows.
create or replace function public._settlement_eyes(ov jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(ov -> '$veil') = 'object'
              then ov || jsonb_build_object('$veil', jsonb_build_object('v', 1, 'deltas', coalesce((select jsonb_agg(d.v order by d.n)
                     from jsonb_array_elements(case when jsonb_typeof(ov #> '{$veil,deltas}') = 'array' then ov #> '{$veil,deltas}' else '[]'::jsonb end) with ordinality as d(v, n)
                    where ((d.v -> 'hidden') = 'false'::jsonb and (d.v ->> 'address') like 'card:rumor:%') is not true), '[]'::jsonb)))
              else ov end;
$$;
revoke all on function public._settlement_eyes(jsonb) from public, anon, authenticated;

-- A hide laid by hand takes the next number, in the write that lays it. The hides that a restore lays itself take none: it names its settlement meanwhile.
create or replace function public._settlement_closing_kept()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if current_setting('settlement_versions.restoring', true) = new.id::text then return null; end if;
  insert into public.settlement_closings as m (settlement_id, what, n)
    select new.id, x.what, nextval('public.settlement_closings_n')
      from unnest(public._settlement_closing_whats(array(select jsonb_array_elements_text(public._settlement_closed(new.gallery_member_overrides))
                                                         except select jsonb_array_elements_text(public._settlement_closed(old.gallery_member_overrides))))) as x(what)
    on conflict (settlement_id, what) do update set n = excluded.n;
  -- a settlement has few kinds of card and few sections: where names without end are handed in, one row stands for them all (`v_tell` of the restore)
  if (select count(*) from public.settlement_closings c where c.settlement_id = new.id) > 1000 then
    delete from public.settlement_closings c where c.settlement_id = new.id;
    insert into public.settlement_closings (settlement_id, what, n) values (new.id, '*', nextval('public.settlement_closings_n'));
  end if;
  return null;
end;
$$;
revoke all on function public._settlement_closing_kept() from public, anon, authenticated;
drop trigger if exists trg_settlement_closing_kept on public.settlements;
create trigger trg_settlement_closing_kept after update on public.settlements for each row
  when (new.gallery_member_overrides is distinct from old.gallery_member_overrides) execute function public._settlement_closing_kept();

-- What the maker sees of a settlement, whole. The prose stamped for readers at a save is composed anew by the page and is left out.
-- `p_closings`: the settlement's last number, read BEFORE its row was: a hide that lands between is then in the row and not yet counted, never the reverse.
create or replace function public._settlement_version_copy(s public.settlements, p_closings bigint)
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
    'closed', public._settlement_closed_in(s.gallery_member_overrides, s.data, s.ai_data -> 'aiSettlement'), 'closings', p_closings);
$$;
revoke all on function public._settlement_version_copy(public.settlements, bigint) from public, anon, authenticated;

-- "Changed" is this sum: what else moves a row's date (sharing, an eye, a plan, the staff, a line of the Chronicle) moves nothing of it.
create or replace function public._settlement_version_hash(copy jsonb)
returns text
language sql
stable
set search_path = public, pg_temp
as $$
  select encode(sha256(convert_to((copy - 'closed' - 'closings')::text, 'UTF8')), 'hex');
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
  v_last  bigint; -- of the settlement's closings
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
    select coalesce(max(c.n), 0) into v_last from public.settlement_closings c where c.settlement_id = r.id; -- first this, then the row: see the copy
    select * into s from public.settlements where id = r.id and access_state = 'active' and admin_deleted_at is null for key share skip locked;
    if not found then v_left := true; continue; end if;
    v_hash := null;
    begin
      v_copy := public._settlement_version_copy(s, v_last);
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
  v_copy := public._settlement_version_copy(s, (select coalesce(max(c.n), 0) from public.settlement_closings c where c.settlement_id = s.id));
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
-- written and the answer is { moved: true }. `p_state` = { name, tier, data, neighbour_links, narration, campaign_state, dossier_edits, closed, closings, eyes }: a
-- key that is not named is not written. Of `campaign_state` nothing is taken: named, it has the row's own lose its worked-out state and take a new date.
-- `closed` and `closings` are those of the state, as a version's copy or this function's own answer gives them; without either the state cannot tell.
-- The answer's `before` and `after`, { closed, closings, eyes }, are the two states' own. `eyes` = { lay, over }: Undo and Redo send the eyes of the state they
-- lay, and those that stood when they were made; where the row's eyes are still `over` and nothing was hidden by hand since, the row has `lay` again.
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
  v_shut  jsonb := nullif(p_state -> 'closed', 'null'::jsonb);
  v_then  jsonb := nullif(p_state -> 'closings', 'null'::jsonb);
  v_back  jsonb := nullif(p_state -> 'eyes', 'null'::jsonb);
  v_tell  boolean := v_shut is not null and v_then is not null; -- does the state say what was hidden, and do the numbers say what was hidden since?
  v_last  bigint; -- the settlement's last number
  v_said  jsonb; -- of the row as it stood
  v_same  text[]; -- the cards that say what they said
  v_ai    jsonb;
  v_shuts text[]; -- what this restore closes
  v_more  text[]; -- of them, what does not stand closed yet
  v_words jsonb;
  v_eyes  jsonb;
  v_stays boolean := false; -- does a narration stay on the row which the state did not hold?
  a       text;
  v_part  jsonb; -- a single text with an eye of its own
  v_home  text[]; -- and where it stands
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
     or jsonb_typeof(v_shut) <> 'array'
     or jsonb_typeof(v_then) <> 'number'
     or v_back is not null and (jsonb_typeof(v_back -> 'lay') is distinct from 'object' or jsonb_typeof(v_back -> 'over') is distinct from 'object') then
    raise exception 'version_state' using errcode = 'SV422';
  end if;
  select * into s from public.settlements t
   where t.id = p_settlement and t.user_id = v_me and t.admin_deleted_at is null and t.access_state = 'active'
     for update;
  if not found then raise exception 'version_settlement' using errcode = 'SV404'; end if;
  if public._consume_action_rate_limit(v_me, 'settlement_restore', 3600) > 120 then raise exception 'version_limit' using errcode = 'SV429'; end if;
  if s.updated_at is distinct from p_seen then return jsonb_build_object('moved', true); end if;
  select coalesce(max(c.n), 0) into v_last from public.settlement_closings c where c.settlement_id = s.id;
  v_tell := v_tell and not exists (select 1 from public.settlement_closings c where c.settlement_id = s.id and c.what = '*' and c.n > (v_then #>> '{}')::numeric);
  v_said := jsonb_build_object('closed', public._settlement_closed_in(s.gallery_member_overrides, s.data, s.ai_data -> 'aiSettlement'), 'closings', v_last,
                               'eyes', public._settlement_eyes(s.gallery_member_overrides));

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
        v_ai := v_ai || '{"narrativeMode": "raw"}'::jsonb; v_stays := true;
      end if;
    end if;
  end if;

  -- 1. the record and what goes with it, as the maker's own save writes them: the triggers carry each hide with its card and each word with its power
  -- (the rumours for readers are composed by the page, which does not know all that is closed here: the next save composes them)
  v_was := s;
  perform set_config('settlement_versions.restoring', s.id::text, true);
  update public.settlements t
     set data = case when p_state ? 'data' then (p_state -> 'data') #- '{publicProse,blocks,town:rumors}' else t.data end,
         neighbour_links = case when p_state ? 'neighbour_links' then nullif(p_state -> 'neighbour_links', 'null'::jsonb) else t.neighbour_links end,
         name = case when p_state ? 'name' then p_state ->> 'name' else t.name end,
         tier = case when p_state ? 'tier' then p_state ->> 'tier' else t.tier end,
         ai_data = case when p_state ? 'data' then v_ai #- '{aiSettlement,publicProse,blocks,town:rumors}' else v_ai end,
         campaign_state = case when p_state ? 'campaign_state' and jsonb_typeof(t.campaign_state) = 'object'
                               then (t.campaign_state - 'systemState') || jsonb_build_object('editedAt', to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
                               else t.campaign_state end
   where t.id = s.id
  returning * into s;

  -- 2. the maker's words and the eyes, once the record stands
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
  v_eyes := s.gallery_member_overrides;
  if v_back is not null and v_last::numeric = (v_then #>> '{}')::numeric and public._settlement_eyes(v_was.gallery_member_overrides) = public._settlement_eyes(v_back -> 'over')
     -- not over a narration that state did not hold, nor over a list that closes, under its old name, the power that sits in the seat now
     -- (a record kept from before the seat, which the page folds as it opens it): both follow the rule
     and not v_stays
     and (public._settlement_closed(v_back -> 'lay') ? 'card:government:seat' or not exists (
           select 1 from jsonb_array_elements_text(public._settlement_closed(v_back -> 'lay')) as e(a)
             join unnest(array[s.data, s.ai_data -> 'aiSettlement']) as r(rec) on true
            cross join lateral (values (r.rec #> '{powerStructure,seat,name}'), (r.rec #> '{powerStructure,seat,standing,government,name}'), (r.rec #> '{powerStructure,seat,crisis,government,name}')) as x(v)
            where jsonb_typeof(x.v) = 'string' and public._settlement_eye_card(e.a) = 'faction:' || public._gallery_veil_card_id('faction', jsonb_build_object('faction', x.v)))) then
    -- the very eyes that state had, and today's own word of how the settlement is shared
    v_eyes := public._settlement_eyes(v_back -> 'lay');
    if (v_was.gallery_member_overrides -> '$veil') - 'v' - 'deltas' <> '{}'::jsonb then
      v_eyes := v_eyes || jsonb_build_object('$veil', coalesce(v_eyes -> '$veil', '{"v": 1, "deltas": []}'::jsonb) || ((v_was.gallery_member_overrides -> '$veil') - 'v' - 'deltas'));
    end if;
  else
  -- `back`: a card that did not stand in the same words, in the record or in the narration, where it now stands. It stays open only where the state was open
  -- and nobody has hidden any of its kind since; a kind is also shut where the state had one closed that is not to be found.
  with t as materialized (select true as rec, c.* from public._settlement_cards(v_was.data, v_was.dossier_edits) as c
                          union all select false, c.* from public._settlement_cards(v_was.ai_data -> 'aiSettlement', v_was.dossier_edits) as c),
       n as materialized (select c.k, bool_or(not exists (select 1 from t where t.rec = c.rec and t.k = c.k and t.said = c.said)) as back
                            from (select true as rec, x.* from public._settlement_cards(s.data, v_words) as x
                                  union all select false, x.* from public._settlement_cards(s.ai_data -> 'aiSettlement', v_words) as x) as c group by c.k),
       shut as materialized (select e.a, public._settlement_eye_card(e.a) as k
                               from (select x.v #>> '{}' as a from jsonb_array_elements(case when v_shut is not null then v_shut else '[]'::jsonb end) as x(v) where jsonb_typeof(x.v) = 'string') as e),
       whats as materialized (select c.what from public.settlement_closings c where c.settlement_id = s.id and c.n > coalesce((v_then #>> '{}')::numeric, 0)
                              union select unnest(public._settlement_closing_whats(array(select shut.a from shut where shut.k is not null and shut.k not in (select n.k from n))))),
       -- the names the government in the seat had while it stood among the powers
       seat as materialized (select 'faction:' || public._gallery_veil_card_id('faction', jsonb_build_object('faction', x.v)) as k
                               from unnest(array[s.data, s.ai_data -> 'aiSettlement']) as r(rec)
                              cross join lateral (select r.rec #> '{powerStructure,seat,name}' as v
                                                  union all select r.rec #> '{powerStructure,seat,standing,government,name}'
                                                  union all select r.rec #> '{powerStructure,seat,crisis,government,name}') as x
                              where jsonb_typeof(x.v) = 'string'),
       z as (select 'card:' || n.k as a from n where n.back and (not v_tell or split_part(n.k, ':', 1) in (select whats.what from whats)
                                                                 or n.k = 'government:seat' and exists (select 1 from shut join seat on seat.k = shut.k))
             union select shut.a from shut left join n on n.k = shut.k where shut.k is null or n.back
             union select whats.what from whats where strpos(whats.what, ':') > 0)
  select array(select z.a from z where public._veil_address_ok(z.a) order by 1),
         array(select n.k from n where not n.back) into v_shuts, v_same;
  -- what a single text's eye closes today, where that text now gives way to another: a card that says it too was cut with it, so it comes back closed
  for v_part in select p.r from jsonb_each(public._edit_parts()) as p(k, r) where public._settlement_closed(v_was.gallery_member_overrides) ? (p.r ->> 'eye') loop
    v_home := array(select jsonb_array_elements_text(v_part #> '{homes,0}'));
    v_shuts := v_shuts || array(
      select distinct 'card:' || v.kind || ':' || public._gallery_veil_card_id(v.kind, v.card)
        from (values (v_was.data #> v_home, s.data), (v_was.ai_data -> 'aiSettlement' #> v_home, s.ai_data -> 'aiSettlement')) as r(was, rec)
       cross join lateral (select array_agg(btrim(x.v::text, '"')) as said
                             from jsonb_array_elements(case when jsonb_typeof(r.was) = 'array' then r.was else jsonb_build_array(r.was) end) as h(v)
                            cross join lateral jsonb_array_elements_text(v_part -> 'fields') as f(f)
                            cross join lateral jsonb_array_elements(case when jsonb_typeof(h.v -> f.f) = 'array' then h.v -> f.f else jsonb_build_array(h.v -> f.f) end) as x(v)
                            where jsonb_typeof(x.v) = 'string' and char_length(btrim(x.v #>> '{}')) >= 12 and strpos(coalesce((case when jsonb_typeof(r.was) = 'array' then r.rec #> v_home else r.rec #> (v_home || f.f) end)::text, ''), btrim(x.v::text, '"')) = 0) as o
       cross join lateral public._gallery_veil_cards(case when jsonb_typeof(r.rec) = 'object' and o.said is not null then r.rec end) as v(kind, card)
       where exists (select 1 from unnest(o.said) as q(said) where strpos(v.card::text, q.said) > 0) and public._veil_address_ok('card:' || v.kind || ':' || public._gallery_veil_card_id(v.kind, v.card)));
  end loop;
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
  -- what is shown is shown over the same words; no rumour stays shown, since it may name another now
  if p_state ? 'data' and jsonb_typeof(v_eyes) = 'object' then
    v_eyes := (select coalesce(jsonb_object_agg(e.key, case when gone.is then e.value - 'revealDm' else e.value end), '{}'::jsonb)
                 from jsonb_each(v_eyes) as e
                cross join lateral (select e.key <> '$veil' and jsonb_typeof(e.value) = 'object' and coalesce(e.value -> 'revealDm', 'false'::jsonb) <> 'false'::jsonb
                                           and not ('npc:' || e.key) = any (v_same) as is) as gone
                where not (gone.is and (e.value - 'revealDm') = '{}'::jsonb));
    if jsonb_typeof(v_eyes #> '{$veil,deltas}') = 'array' then
      v_eyes := jsonb_set(v_eyes, '{$veil,deltas}', (select coalesce(jsonb_agg(d.v order by d.n), '[]'::jsonb)
                 from jsonb_array_elements(v_eyes #> '{$veil,deltas}') with ordinality as d(v, n)
                where (d.v -> 'hidden') is distinct from 'false'::jsonb
                   or (d.v ->> 'address') not like 'card:rumor:%'
                      and (public._settlement_eye_card(d.v ->> 'address') is null or public._settlement_eye_card(d.v ->> 'address') = any (v_same))));
    end if;
  end if;
  -- the list of hides has an end: nothing that is closed is pushed out of it
  if not public._settlement_closed(v_eyes) @> (public._settlement_closed(v_was.gallery_member_overrides)
                                               || public._settlement_closed(s.gallery_member_overrides) || to_jsonb(v_shuts)) then
    raise exception 'version_too_big' using errcode = 'SV413';
  end if;
  end if;
  if v_words is distinct from s.dossier_edits or v_eyes is distinct from s.gallery_member_overrides then
    begin
      update public.settlements t set dossier_edits = v_words, gallery_member_overrides = v_eyes where t.id = s.id returning * into s;
    exception when sqlstate '22023' or sqlstate '22001' then
      raise exception 'version_state' using errcode = 'SV422'; -- entries that are none: nothing is written at all
    end;
  end if;
  perform set_config('settlement_versions.restoring', '', true);
  return jsonb_build_object('updated_at', s.updated_at, 'name', s.name, 'tier', s.tier, 'data', s.data, 'neighbour_links', s.neighbour_links, 'ai_data', s.ai_data,
    'campaign_state', s.campaign_state, 'dossier_edits', s.dossier_edits, 'gallery_member_overrides', s.gallery_member_overrides,
    'before', v_said, 'after', jsonb_build_object('closed', public._settlement_closed_in(s.gallery_member_overrides, s.data, s.ai_data -> 'aiSettlement'), 'closings', v_last,
                                                  'eyes', public._settlement_eyes(s.gallery_member_overrides)));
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
    delete from public.settlement_changes where user_id = new.id; -- 266
  end if;
  return new;
end;
$$;
revoke all on function public.purge_operator_records_on_profile_deletion() from public, anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 265_settlement_changes.sql
--
-- THE CHRONICLE'S OWN TABLE: EVERY CHANGE A MAKER MADE TO A SETTLEMENT, ONE ROW EACH. Joins after 264.
--
-- WRITTEN 2026-12-24, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   1. public.settlement_changes: one row for one change. `head` is what its line says, `things` everything it changed (null until it is known), `kinds`
--      what the page's choice asks for.
--   2. public.add_settlement_change(p_settlement, p_entry): the one way in. `p_entry` = { id, at, kinds, head, things }. It answers the id.
--
-- -- WHAT HOLDS
--   A row is read by the maker whose change it is and by nobody else: row security with one rule, select, the reader's own rows. No reader's function
--   names the table. Nobody signed in or not writes, changes or deletes a row directly; the function writes for the signed-in maker of that settlement alone,
--   while the account is active, the settlement is not locked and has not been taken down.
--   What was kept is not rewritten: the same id once more fills in what was still open (`things`, and `head` and `kinds` with it) and does nothing where
--   nothing is. The time of a change is never later than now and never more than 30 days back (a change that waited in a browser); any other is now.
--   Nothing is cut: an entry over the size limit is refused whole. The largest metropolis under siege measured is 0.5 MB, so that everything it holds
--   and its narrated copy, both before and after, are under 2 MB; the limit is 4.
--   Rows here only ever grow, so one person has a bound, by the clock's hour and by the day (UTC): 600 changes in one hour and 4,000 in one day; of entries
--   over 256 KB, 60 in one hour and 200 in one day. A refused call writes nothing and counts for nothing.
--   What an entry holds is kept as it came and read by no function here.
--   A row goes with its settlement. When an account is deleted, its rows go at once (266).
--
-- -- THE REFUSALS, each with a code of its own (the message is its word, the SQLSTATE its number)
--   SC401 change_signed_out, SC403 change_account, SC404 change_settlement (none of the caller's own that can be changed), SC422 change_entry (not the form),
--   SC413 change_too_big (over 4 MB), SC429 change_limit (any of the four bounds)
--
-- -- THE BLIND ORDER: before the page. A page that finds no table keeps its lines as before.
--
-- @rollback: drop function public.add_settlement_change(uuid, jsonb); drop table public.settlement_changes (DESTRUCTIVE: every line of every Chronicle kept
--   here goes). If 266 stands, restate its purge_operator_records_on_profile_deletion without the line for this table first.
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

create table if not exists public.settlement_changes (
  settlement_id uuid not null references public.settlements(id) on delete cascade,
  entry_id      text collate "C" not null check (char_length(entry_id) between 1 and 160), -- "C": the page's order of two ids is the table's
  user_id       uuid not null, -- the maker
  at            timestamptz not null,
  kinds         text[] not null default '{}',
  head          jsonb not null,
  things        jsonb, -- null: not known yet
  primary key (settlement_id, entry_id)
);
-- the page's order, newest first
create index if not exists settlement_changes_newest_idx on public.settlement_changes (settlement_id, at desc, entry_id desc);
-- an account's deletion
create index if not exists settlement_changes_user_idx on public.settlement_changes (user_id);

alter table public.settlement_changes enable row level security;
revoke all on table public.settlement_changes from public, anon, authenticated;
grant select on table public.settlement_changes to authenticated;
drop policy if exists "Makers read their own changes" on public.settlement_changes;
create policy "Makers read their own changes" on public.settlement_changes
  for select using (auth.uid() = user_id);

comment on table public.settlement_changes is
  'The Chronicle (265): every change a maker made to a settlement, one row each. Read by the maker alone; written by add_settlement_change() alone.';

create or replace function public.add_settlement_change(p_settlement uuid, p_entry jsonb)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_me     uuid := auth.uid();
  v_id     text;
  v_kinds  text[];
  v_things jsonb;
  v_at     timestamptz;
  v_size   int := octet_length(p_entry::text);
begin
  if v_me is null then raise exception 'change_signed_out' using errcode = 'SC401'; end if;
  if not public.account_is_active(v_me) then raise exception 'change_account' using errcode = 'SC403'; end if;
  if v_size > 4 * 1024 * 1024 then raise exception 'change_too_big' using errcode = 'SC413'; end if;
  -- the form: an id and kinds in words, a head, and the things as a list or an object, or none yet
  if jsonb_typeof(p_entry) is distinct from 'object'
     or jsonb_typeof(p_entry -> 'id') is distinct from 'string' or char_length(p_entry ->> 'id') not between 1 and 160
     or jsonb_typeof(p_entry -> 'head') is distinct from 'object'
     or coalesce(jsonb_typeof(p_entry -> 'things'), 'null') not in ('object', 'array', 'null')
     or jsonb_typeof(p_entry -> 'kinds') is distinct from 'array' then
    raise exception 'change_entry' using errcode = 'SC422';
  end if;
  if jsonb_array_length(p_entry -> 'kinds') > 64
     or exists (select 1 from jsonb_array_elements(p_entry -> 'kinds') as k(v) where jsonb_typeof(k.v) <> 'string' or char_length(k.v #>> '{}') not between 1 and 64) then
    raise exception 'change_entry' using errcode = 'SC422';
  end if;
  v_id := p_entry ->> 'id';
  v_kinds := array(select k.v from jsonb_array_elements_text(p_entry -> 'kinds') with ordinality as k(v, n) order by k.n);
  v_things := nullif(p_entry -> 'things', 'null'::jsonb);
  begin
    v_at := (p_entry ->> 'at')::timestamptz;
  exception when others then
    v_at := null; -- no time: now
  end;
  if v_at is null or v_at > now() or v_at < now() - interval '30 days' then v_at := now(); end if;

  if not exists (select 1 from public.settlements s
                  where s.id = p_settlement and s.user_id = v_me and s.admin_deleted_at is null
                    and s.access_state = 'active') then -- a locked settlement is read-only until it is active again (102)
    raise exception 'change_settlement' using errcode = 'SC404';
  end if;
  -- a key of its own for each bound: an hour and a day begin together at midnight, and one key would count both in one row
  if public._consume_action_rate_limit(v_me, 'settlement_change', 3600) > 600
     or public._consume_action_rate_limit(v_me, 'settlement_change_day', 86400) > 4000
     or v_size > 256 * 1024 and (public._consume_action_rate_limit(v_me, 'settlement_change_big', 3600) > 60
                                 or public._consume_action_rate_limit(v_me, 'settlement_change_big_day', 86400) > 200) then
    raise exception 'change_limit' using errcode = 'SC429';
  end if;

  insert into public.settlement_changes as c (settlement_id, entry_id, user_id, at, kinds, head, things)
    values (p_settlement, v_id, v_me, v_at, v_kinds, p_entry -> 'head', v_things)
    on conflict (settlement_id, entry_id) do update
      set things = excluded.things, head = excluded.head, kinds = excluded.kinds
      where c.things is null and c.user_id = v_me;
  return v_id;
end;
$$;
revoke all on function public.add_settlement_change(uuid, jsonb) from public, anon;
grant execute on function public.add_settlement_change(uuid, jsonb) to authenticated;

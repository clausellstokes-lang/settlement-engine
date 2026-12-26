-- -----------------------------------------------------------------------------
-- 271_enhancements.sql
--
-- AN ENHANCEMENT IS CHARGED AT ITS OWN PRICE, RUNS TO ITS END, AND IS KEPT. Joins after 270.
--
-- WRITTEN 2026-12-26, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   1. public.settlement_enhancements: one row is one finished enhancement, dated. `copy` = { name, tier, data, dossier_edits, narration }:
--      the settlement as it was sent, and the text made of it. `laid`: whether the text has reached the page. `continues_from`: the earlier
--      enhancement it goes on from. It stays as long as its settlement.
--   2. public.settlement_enhancement_runs: one row is one run, from its press to its end: working, finished or given back; what was charged,
--      and what it came to. No client reads it.
--   3. public.spend_credits_at(p_feature, p_cost, p_run): the twin of spend_credits as 245 leaves it, for a price the caller names and a run the
--      server has begun. The run knows of its spend in the same transaction, so that no run that dies keeps its credits.
--   4. enhancement_stands_on, begin_enhancement, finish_enhancement, give_back_enhancement, enhancement_run_state: the calls of the function generate-narrative.
--      give_back_dead_enhancements(), a pg_cron job every minute: a run with no end after 150 seconds is given back.
--      mark_enhancement_laid(p_enhancement): the page's word that it has laid a text it was not there to receive.
--   5. TWO VERSIONS FOR EVERY ENHANCEMENT (266): `before`, the settlement as its run began, and `enhanced`, the same with the new text; each for 30 days
--      like every other version. A version and a restore carry `enhancement` beside the narration.
--   6. THE READER'S FACE: an entry of the maker's own words that the enhanced text took the place of (`enhancement.over`) is not laid over it; one
--      written since is. What a single text's closed eye closes, closes in the enhanced copy too, in the record's words and in the new ones.
--   7. public.enhancement_players_copy(p_enhancement): the enhanced settlement as a reader by link would see it, with today's hides, every secret hidden.
--   8. NO ENHANCEMENT IS FREE: the claim of 118 is closed to every caller, and a sign-up gives no credit any more.
--   9. The deletion of an account (266's function) takes its enhancements with it at once.
--  10. THE ACCOUNT'S OWN DAY (247): its two numbers rise, so that a day holds three runs of the dearest choice on the largest settlement for an account
--      that has paid anything, and one for any other. A higher number that the operator set stays.
--  11. public.enhancement_numbers(p_from, p_to): the enhancements, the packs and the credits of a range of days, in totals, for the server alone.
--
-- -- WHAT HOLDS
--   spend_credits_at has every belt of the original: the session's belt, the active account, the lock on the profile, the staff's bypass (never
--   debited), the grants spent in the same order, and the same rows in the ledger, its allocations and the transactions, with the same answer.
--   For the same price the two leave the same rows. It spends for a run of the caller's own that is working and has no spend yet, and for no other.
--   A RUN ENDS ONCE: finished, with the enhancement and its two versions written in one transaction, or given back, with its spend refunded in one
--   transaction; never both, whoever comes first. One run at a time for a settlement. The share of a part that could not be written comes back with the
--   end of a finished run; what comes back of a spend, in a share, whole or both, is never more than was paid.
--   A kept enhancement is read by its maker alone: nobody else, no visitor of a shared page, no staff through the table, no file. Nobody writes,
--   changes or deletes a row directly. A settlement that is deleted takes its enhancements with it, and so does an account.
--   Nothing of ai_data but the narrated settlement leaves by a reader's door, and `enhancement` never does.
--   A balance that stands is not touched, nor is an old mark of the free one.
--
-- -- WHAT IT DOES NOT DO
--   It changes no price of spend_credits and no grant. refund_credits gives a spend made here back as it does any other, less the share of it that
--   came back before (a part that was not written).
--   It writes nothing to public.settlements but in the players' copy, whose every write is undone: no date moves, and nothing of a share.
--   A version made of an enhancement does not count among the 100 snapshots by hand, and takes no name.
--
-- -- THE REFUSALS
--   'not authenticated', 'account is not active' and the session's own, as spend_credits has them; 'unknown feature: ...' (only 'narrative' is
--   charged here); 'cost out of range' (1 to 80 credits); 'no such run'. Too few credits is an answer, not an error: { ok: false, reason:
--   'insufficient_funds' }. begin_enhancement answers { ok: false, reason }: 'not_saved' (no settlement of that account that can be changed),
--   'too_big' (a copy over 4 MB), 'running', 'repeated' (a press with that key was made before), 'continues_unknown'.
--
-- -- THE BLIND ORDER: before the function generate-narrative and before the page. The function without this file charges nothing and runs
--   nothing ("unavailable for now"); a page that finds no such table shows no kept dossiers.
--
-- @rollback: take the function generate-narrative back first, or it answers "unavailable for now". do $$ begin perform cron.unschedule(jobid) from
--   cron.job where jobname = 'enhancements-given-back'; exception when others then null; end $$; run 266's _settlement_version_copy,
--   restore_settlement_state and purge_operator_records_on_profile_deletion again, 075's handle_new_user, and 118's grants of its three functions; drop
--   function public._own_words_placed(jsonb, public.settlements, text[], text), public._reader_faced_row(public.settlements, boolean); alter function
--   public._own_words_placed_as_laid(jsonb, public.settlements, text[], text) rename to _own_words_placed, then run 259's _own_words_placed again;
--   alter function public._reader_faced_row_as_worded(public.settlements, boolean) rename to _reader_faced_row; drop function
--   public._enhanced_copy_served(public.settlements), public.enhancement_players_copy(uuid), public.mark_enhancement_laid(uuid),
--   public.enhancement_run_state(uuid, uuid, text), public.give_back_dead_enhancements(uuid), public.give_back_enhancement(uuid, text, jsonb),
--   public.finish_enhancement(uuid, jsonb, jsonb, text, jsonb, jsonb, integer), public._enhancement_run_came_to(uuid, text, jsonb),
--   public.begin_enhancement(uuid, uuid, text, text, integer, uuid), public.enhancement_stands_on(uuid, uuid, uuid), public._enhancement_held(public.settlements),
--   public.spend_credits_at(text, integer, uuid); run 131's refund_credits again; drop function
--   public._refund_spend_row(uuid, text); drop index
--   public.credit_ledger_one_share_per_spend_idx; delete from public.settlement_versions where kind in ('before', 'enhanced'); alter table
--   public.settlement_versions drop column enhancement_id and its kind's check back to 266's; drop table public.settlement_enhancement_runs,
--   public.settlement_enhancements (DESTRUCTIVE: every kept enhancement goes). The spends made stay in the ledger.
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. the kept enhancements ------------------------------------------------------------------------------------------------------
create table if not exists public.settlement_enhancements (
  id             uuid primary key default gen_random_uuid(),
  settlement_id  uuid not null references public.settlements(id) on delete cascade,
  user_id        uuid not null, -- the maker
  made_at        timestamptz not null default now(),
  choice         text not null check (choice in ('quick', 'fine', 'finest')),
  credits        integer not null check (credits between 0 and 80), -- what was charged; 0: the staff's
  spend_id       uuid, -- the ledger's row
  laid           boolean not null default false,
  continues_from uuid references public.settlement_enhancements(id) on delete set null,
  copy           jsonb not null check (jsonb_typeof(copy) = 'object'),
  constraint settlement_enhancements_copy_size check (octet_length(copy::text) <= 4 * 1024 * 1024)
);
create index if not exists settlement_enhancements_newest_idx on public.settlement_enhancements (settlement_id, made_at desc, id desc);
create index if not exists settlement_enhancements_user_idx on public.settlement_enhancements (user_id);
create index if not exists settlement_enhancements_continues_idx on public.settlement_enhancements (continues_from) where continues_from is not null;

alter table public.settlement_enhancements enable row level security;
revoke all on table public.settlement_enhancements from public, anon, authenticated, service_role;
grant select on table public.settlement_enhancements to authenticated, service_role;
grant update (laid) on table public.settlement_enhancements to service_role;
comment on table public.settlement_enhancements is
  'A settlement''s finished enhancements (271), each with the settlement as it was sent. Read by the maker alone; written by finish_enhancement() alone.';

-- -- 2. the runs ---------------------------------------------------------------------------------------------------------------------
create table if not exists public.settlement_enhancement_runs (
  id             uuid primary key default gen_random_uuid(),
  settlement_id  uuid references public.settlements(id) on delete set null,
  user_id        uuid, -- the maker; null once the account is gone
  request_key    text not null check (char_length(request_key) between 1 and 200),
  choice         text not null check (choice in ('quick', 'fine', 'finest')),
  begun_at       timestamptz not null default now(),
  state          text not null default 'working' check (state in ('working', 'finished', 'given_back')),
  ended_at       timestamptz,
  asked          integer not null check (asked between 1 and 80), -- the price
  credits        integer not null default 0 check (credits between 0 and 80), -- what was paid, and in the end stays paid
  credits_back   integer not null default 0 check (credits_back between 0 and 80), -- what came back at its end, a share or all of it
  spend_id       uuid,
  enhancement_id uuid references public.settlement_enhancements(id) on delete set null,
  continues      boolean not null default false,
  continues_from uuid, -- while it works
  before         jsonb, -- the settlement as the run began; kept while it works
  -- what it came to
  how            text, -- 'finished', or why it was given back
  seconds        numeric(8, 1),
  tokens_in      integer,
  tokens_out     integer,
  bill_usd       numeric(10, 4),
  parts_asked    integer,
  parts_plain    integer, -- of them, those that kept their plain words
  texts_asked    integer,
  texts_plain    integer,
  corrected      integer, -- by the last reading
  constraint settlement_enhancement_runs_never_more_back check (credits + credits_back <= asked)
);
create unique index if not exists settlement_enhancement_runs_one_at_a_time_idx on public.settlement_enhancement_runs (settlement_id) where state = 'working';
create unique index if not exists settlement_enhancement_runs_key_idx on public.settlement_enhancement_runs (user_id, request_key);
create index if not exists settlement_enhancement_runs_newest_idx on public.settlement_enhancement_runs (settlement_id, begun_at desc);
create index if not exists settlement_enhancement_runs_begun_idx on public.settlement_enhancement_runs (begun_at);
create index if not exists settlement_enhancement_runs_kept_idx on public.settlement_enhancement_runs (enhancement_id) where enhancement_id is not null;

alter table public.settlement_enhancement_runs enable row level security; -- no rule: the functions below alone
revoke all on table public.settlement_enhancement_runs from public, anon, authenticated, service_role;
comment on table public.settlement_enhancement_runs is
  'The runs of enhancements (271), each from its press to its end, with what was charged and what it came to. No client reads it.';

-- the one rule of the two tables: a maker reads their own enhancements
drop policy if exists "Makers read their own enhancements" on public.settlement_enhancements;
create policy "Makers read their own enhancements" on public.settlement_enhancements
  for select using (auth.uid() = user_id);

-- -- 3. a spend at a named price: 245's spend_credits from its lock on, letter for letter, and the run it is for ---------------------
create or replace function public.spend_credits_at(
  p_feature text,
  p_cost    integer,
  p_run     uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  remaining integer;
  current_balance integer;
  user_role text;
  new_spend_id uuid;
  needed integer;
  grant_row record;
  allocation integer;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  -- SINGLE-SESSION BELT (161): a superseded JWT can never move credits.
  perform public.assert_current_session();
  -- Trust-boundary gate (057): a banned, disabled or deleted account may not spend.
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;
  if p_feature is distinct from 'narrative' then raise exception 'unknown feature: %', p_feature; end if;
  if p_cost is null or p_cost < 1 or p_cost > 80 then raise exception 'cost out of range'; end if;
  perform 1 from public.settlement_enhancement_runs r
    where r.id = p_run and r.user_id = auth.uid() and r.state = 'working' and r.spend_id is null and r.asked = p_cost for update; -- the price is the run's own
  if not found then raise exception 'no such run'; end if;

  select role into user_role from public.profiles where id = auth.uid() for update;
  if user_role in ('developer', 'admin') or public.current_user_is_privileged() then
    insert into public.credit_ledger (user_id, kind, amount, source, metadata)
      values (auth.uid(), 'spend', p_cost, p_feature, jsonb_build_object('elevated', true))
      returning id into new_spend_id;
    update public.settlement_enhancement_runs set spend_id = new_spend_id, credits = 0 where id = p_run;
    return jsonb_build_object('ok', true, 'balance', -2, 'spend_id', new_spend_id, 'elevated', true);
  end if;

  current_balance := public.get_credit_balance(auth.uid());
  if current_balance < p_cost then
    return jsonb_build_object('ok', false, 'reason', 'insufficient_funds', 'balance', coalesce(current_balance, 0));
  end if;

  insert into public.credit_ledger (user_id, kind, amount, source, metadata)
    values (auth.uid(), 'spend', p_cost, p_feature, '{}'::jsonb)
    returning id into new_spend_id;
  update public.settlement_enhancement_runs set spend_id = new_spend_id, credits = p_cost where id = p_run;
  needed := p_cost;

  for grant_row in
    select g.id, greatest(g.amount - coalesce(a.amount, 0), 0)::integer as available
    from public.credit_ledger g
    -- 245: added up grant by grant, for the asked account's grants alone
    left join lateral (
      select sum(c.amount)::integer as amount
      from public.credit_spend_allocations c
      where c.grant_id = g.id
    ) a on true
    where g.user_id = auth.uid()
      and g.kind = 'grant'
      and (g.expires_at is null or g.expires_at > now())
      and greatest(g.amount - coalesce(a.amount, 0), 0) > 0
    order by case when g.source = 'monthly_allowance' then 0 else 1 end,
      g.expires_at nulls last, g.created_at
    for update of g
  loop
    allocation := least(needed, grant_row.available);
    if allocation > 0 then
      insert into public.credit_spend_allocations (spend_id, grant_id, amount)
        values (new_spend_id, grant_row.id, allocation);
      needed := needed - allocation;
    end if;
    exit when needed <= 0;
  end loop;
  if needed > 0 then raise exception 'credit allocation failed'; end if;

  insert into public.credit_transactions (user_id, amount, reason)
    values (auth.uid(), -p_cost, p_feature);
  remaining := public.get_credit_balance(auth.uid());
  update public.profiles set credits = remaining, updated_at = now() where id = auth.uid();
  return jsonb_build_object('ok', true, 'balance', remaining, 'spend_id', new_spend_id, 'elevated', false);
end;
$$;
revoke all on function public.spend_credits_at(text, integer, uuid) from public, anon;
grant execute on function public.spend_credits_at(text, integer, uuid) to authenticated;
comment on function public.spend_credits_at(text, integer, uuid) is
  'Spends the signed-in account''s own credits at a price the caller names (271): spend_credits (245) for an enhancement, whose price generate-narrative works out, for the run that generate-narrative has begun.';

-- -- 4. a run, from its press to its end ---------------------------------------------------------------------------------------------
-- What the maker holds back from readers, by its address and its name: each closed card of the settlement, a house that has gone, and a power that is
-- hidden in the record. The writer is told these, and names them in no text but their own.
create or replace function public._enhancement_held(s public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  with shut as materialized (select public._closed_cards(s) as c),
       cards as (
         select v.kind || ':' || public._gallery_veil_card_id(v.kind, v.card) as card,
                case v.kind when 'faction' then public._gallery_power_name(v.card)
                            when 'conflict' then v.card ->> 'issue'
                            when 'relationship' then null
                            else coalesce(nullif(v.card ->> 'name', ''), nullif(v.card ->> 'title', ''), v.card ->> 'label') end as name,
                v.kind = 'faction' and (v.card -> 'hidden') = 'true'::jsonb as unsaid
           from public._gallery_veil_cards(case when jsonb_typeof(s.data) = 'object' then s.data end) as v(kind, card)
         union all
         select 'institution:' || public._gallery_veil_card_id('institution', g.v), g.v ->> 'name', true from jsonb_array_elements(public._gone_houses(s)) as g(v))
  select jsonb_build_object(
    'cards', (select coalesce(jsonb_agg(distinct jsonb_build_object('card', x.card, 'name', btrim(x.name))), '[]'::jsonb)
                from cards as x cross join shut where btrim(coalesce(x.name, '')) <> '' and (x.unsaid or x.card = any(shut.c))),
    'texts', (select coalesce(jsonb_agg(p.key order by p.key), '[]'::jsonb) from jsonb_each(public._edit_parts()) as p cross join shut where (p.value ->> 'eye') = any(shut.c)));
$$;
revoke all on function public._enhancement_held(public.settlements) from public, anon, authenticated;

-- WHAT A PRICE AND A RUN STAND ON besides the settlement as it was sent, read in one place for both: the maker's own words on the saved row, what is held
-- back from readers, and the earlier enhancement a run goes on from, with the changes logged since (265), the oldest first. Null where the account has no such
-- settlement that can be changed; `continues` null where that enhancement is not one of this settlement and this account.
create or replace function public.enhancement_stands_on(p_user uuid, p_settlement uuid, p_continues uuid default null)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object('dossier_edits', coalesce(t.dossier_edits, '[]'::jsonb), 'held', public._enhancement_held(t),
           'continues', (select jsonb_build_object('data', e.copy -> 'data', 'narration', e.copy -> 'narration',
                                  'changes', (select coalesce(jsonb_agg(jsonb_build_object('at', c.at, 'acts', c.head -> 'acts', 'own', c.head -> 'own') order by c.at, c.entry_id), '[]'::jsonb)
                                                from (select x.* from public.settlement_changes x where x.settlement_id = t.id and x.at > e.made_at order by x.at desc, x.entry_id desc limit 200) as c))
                           from public.settlement_enhancements e where e.id = p_continues and e.settlement_id = t.id and e.user_id = p_user))
    from public.settlements t
   where t.id = p_settlement and t.user_id = p_user and t.admin_deleted_at is null and t.access_state = 'active';
$$;
revoke all on function public.enhancement_stands_on(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function public.enhancement_stands_on(uuid, uuid, uuid) to service_role;

-- THE PRESS, after the function's own checks and before the charge. It takes the settlement as it stands (266's copy, its closings read first).
create or replace function public.begin_enhancement(p_user uuid, p_settlement uuid, p_key text, p_choice text, p_asked integer, p_continues uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_last   bigint;
  v_before jsonb;
  s        public.settlements;
  r        public.settlement_enhancement_runs;
begin
  perform public.give_back_dead_enhancements(p_settlement);
  if exists (select 1 from public.settlement_enhancement_runs x where x.user_id = p_user and x.request_key = p_key) then
    return jsonb_build_object('ok', false, 'reason', 'repeated');
  end if;
  select coalesce(max(c.n), 0) into v_last from public.settlement_closings c where c.settlement_id = p_settlement; -- first this, then the row (266)
  select * into s from public.settlements t
   where t.id = p_settlement and t.user_id = p_user and t.admin_deleted_at is null and t.access_state = 'active'
     for no key update; -- two presses at once: one after the other
  if not found then return jsonb_build_object('ok', false, 'reason', 'not_saved'); end if;
  if p_continues is not null
     and not exists (select 1 from public.settlement_enhancements e where e.id = p_continues and e.settlement_id = s.id and e.user_id = p_user) then
    return jsonb_build_object('ok', false, 'reason', 'continues_unknown');
  end if;
  if exists (select 1 from public.settlement_enhancement_runs x where x.settlement_id = s.id and x.state = 'working') then
    return jsonb_build_object('ok', false, 'reason', 'running');
  end if;
  v_before := public._settlement_version_copy(s, v_last);
  if octet_length(v_before::text) > 4 * 1024 * 1024 then return jsonb_build_object('ok', false, 'reason', 'too_big'); end if;
  begin
    insert into public.settlement_enhancement_runs (settlement_id, user_id, request_key, choice, asked, continues, continues_from, before)
      values (s.id, p_user, p_key, p_choice, p_asked, p_continues is not null, p_continues, v_before) returning * into r;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'reason', 'running');
  end;
  return jsonb_build_object('ok', true, 'run', r.id, 'begun_at', r.begun_at);
end;
$$;
revoke all on function public.begin_enhancement(uuid, uuid, text, text, integer, uuid) from public, anon, authenticated;
grant execute on function public.begin_enhancement(uuid, uuid, text, text, integer, uuid) to service_role;

-- What a run came to, written with its end: numbers alone, each where it is one.
create or replace function public._enhancement_run_came_to(p_run uuid, p_how text, p_came_to jsonb)
returns void
language sql
set search_path = public, pg_temp
as $$
  update public.settlement_enhancement_runs r
     set how = left(p_how, 40), seconds = x.seconds, tokens_in = x.tokens_in, tokens_out = x.tokens_out, bill_usd = x.bill_usd,
         parts_asked = x.parts_asked, parts_plain = x.parts_plain, texts_asked = x.texts_asked, texts_plain = x.texts_plain, corrected = x.corrected
    from jsonb_to_record(case when jsonb_typeof(p_came_to) = 'object' then p_came_to else '{}'::jsonb end) as x(
      seconds numeric, tokens_in integer, tokens_out integer, bill_usd numeric, parts_asked integer, parts_plain integer, texts_asked integer, texts_plain integer, corrected integer)
   where r.id = p_run;
$$;
revoke all on function public._enhancement_run_came_to(uuid, text, jsonb) from public, anon, authenticated;

-- THE END OF A RUN THAT SUCCEEDED: the enhancement, `before` and `enhanced`, all three or none. Null where the run is not working any more (it was given
-- back meanwhile) or its settlement has gone. `p_data`: the settlement as it was sent; `p_words` and `p_over` as `enhancement` holds them.
-- A PART THAT COULD NOT BE WRITTEN: `p_back`, its share of the credits, comes back in the same transaction, never more than was paid: one row of the ledger
-- with a source of its own (part_refund), which names the spend it is a share of. The run and the enhancement carry what was paid in the end.
create or replace function public.finish_enhancement(p_run uuid, p_data jsonb, p_narrated jsonb, p_fingerprint text, p_enhancement jsonb, p_came_to jsonb, p_back integer default 0)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_month constant interval := interval '720 hours'; -- 30 days by any clock, as 266's
  v_id    uuid := gen_random_uuid();
  v_at    timestamptz := clock_timestamp();
  v_told  jsonb;
  v_was   uuid;
  v_new   uuid;
  v_back  integer := 0;
  r       public.settlement_enhancement_runs;
begin
  select * into r from public.settlement_enhancement_runs x where x.id = p_run for update;
  if not found or r.state <> 'working' or r.settlement_id is null or r.user_id is null then return null; end if;
  if r.credits > 0 and p_back > 0 then
    perform 1 from public.credit_ledger l where l.id = r.spend_id for update; -- as refund_credits holds it: the two wait for each other
    if not exists (select 1 from public.credit_ledger l where l.source = 'refund' and l.metadata ->> 'refund_of' = r.spend_id::text) then
      v_back := least(p_back, r.credits);
      insert into public.credit_ledger (user_id, kind, amount, source, metadata)
        values (r.user_id, 'grant', v_back, 'part_refund', jsonb_build_object('share_of', r.spend_id, 'reason', 'a part was not written'));
      insert into public.credit_transactions (user_id, amount, reason) values (r.user_id, v_back, 'part_refund');
      update public.profiles set credits = public.get_credit_balance(r.user_id), updated_at = now() where id = r.user_id;
      r.credits := r.credits - v_back;
    end if;
  end if;
  v_told := jsonb_build_object(
    'aiSettlement', p_narrated - 'publicProse', 'aiDailyLife', r.before #> '{narration,aiDailyLife}', 'narrativeMode', 'narrated',
    'narrativeGeneratedAt', to_char(v_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'narrativeSourceFingerprint', left(p_fingerprint, 200),
    'enhancement', jsonb_build_object('id', v_id, 'made_at', v_at, 'choice', r.choice, 'words', p_enhancement -> 'words', 'over', p_enhancement -> 'over'));
  insert into public.settlement_enhancements (id, settlement_id, user_id, made_at, choice, credits, spend_id, continues_from, copy)
    values (v_id, r.settlement_id, r.user_id, v_at, r.choice, r.credits, r.spend_id,
            (select e.id from public.settlement_enhancements e where e.id = r.continues_from),
            jsonb_build_object('name', r.before -> 'name', 'tier', r.before -> 'tier', 'data', p_data - 'publicProse', 'dossier_edits', r.before -> 'dossier_edits', 'narration', v_told));
  insert into public.settlement_versions (settlement_id, user_id, taken_at, gone_at, kind, enhancement_id, copy)
    values (r.settlement_id, r.user_id, r.begun_at, r.begun_at + c_month, 'before', v_id, r.before) returning id into v_was;
  insert into public.settlement_versions (settlement_id, user_id, taken_at, gone_at, kind, enhancement_id, copy)
    values (r.settlement_id, r.user_id, v_at, v_at + c_month, 'enhanced', v_id, r.before || jsonb_build_object('narration', v_told)) returning id into v_new;
  update public.settlement_enhancement_runs set state = 'finished', ended_at = v_at, credits = r.credits, credits_back = v_back, enhancement_id = v_id, before = null, continues_from = null where id = r.id;
  perform public._enhancement_run_came_to(r.id, 'finished', p_came_to);
  return jsonb_build_object('id', v_id, 'made_at', v_at, 'choice', r.choice, 'credits', r.credits, 'credits_back', v_back, 'versions', jsonb_build_object('before', v_was, 'enhanced', v_new));
end;
$$;
revoke all on function public.finish_enhancement(uuid, jsonb, jsonb, text, jsonb, jsonb, integer) from public, anon, authenticated;
grant execute on function public.finish_enhancement(uuid, jsonb, jsonb, text, jsonb, jsonb, integer) to service_role;

-- No spend gives back two shares, and what comes back whole after a share is the rest.
create unique index if not exists credit_ledger_one_share_per_spend_idx on public.credit_ledger ((metadata ->> 'share_of')) where source = 'part_refund';

-- 131's refund in two: who may ask for it, letter for letter; and the refund itself, the lines marked 271 new or changed, which the end of a run asks for
-- without a sign-in and without lending itself the server's role (a role set for one call leaves an empty one on the connection behind it).
create or replace function public._refund_spend_row(spend_ledger_row uuid, refund_reason text)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  spend_row record;
  is_admin boolean := public.current_user_is_privileged();
  new_balance integer;
  back integer; -- 271
begin
  select * into spend_row from public.credit_ledger where id = spend_ledger_row and kind = 'spend' for update;
  if not found then raise exception 'spend row not found'; end if;

  -- Elevated-spend skip (087). An ELEVATED (dev/admin) spend never debited credits
  -- or wrote allocations (spend_credits skips both for metadata.elevated=true), so
  -- refunding it would MINT phantom credits. No-op + return the live balance.
  -- Placed AFTER the ownership gate so a caller can't probe another user's balance
  -- via a non-owned elevated spend id.
  if coalesce(spend_row.metadata->>'elevated', 'false') = 'true' then
    return (select credits from public.profiles where id = spend_row.user_id);
  end if;

  -- 271: what came back as a share already is not given a second time
  back := spend_row.amount - coalesce((select sum(g.amount) from public.credit_ledger g
                                        where g.source = 'part_refund' and g.metadata->>'share_of' = spend_ledger_row::text), 0);
  if back <= 0 then return public.get_credit_balance(spend_row.user_id); end if;

  -- Idempotency is STRUCTURAL (ux_credit_ledger_one_refund_per_spend), not a
  -- check-then-act guard. Attempt the refund grant; a duplicate — including one
  -- racing a concurrent retry — trips the unique index, which we treat as a NO-OP
  -- returning the current balance (OUR 050 semantics). Refund is safe to retry
  -- (the edge functions deliver at-least-once), so a second call MUST NOT be an
  -- error: their 085/087 raise-on-duplicate would fire false
  -- {refund:'failed', supportNote:'contact support'} alarms on the refund path
  -- (see generate-narrative). DO NOT restore this to a raise.
  begin
    insert into public.credit_ledger (user_id, kind, amount, source, metadata)
      values (
        spend_row.user_id,
        'grant',
        back, -- 271
        'refund',
        jsonb_build_object('refund_of', spend_ledger_row, 'reason', refund_reason)
      );
  exception when unique_violation then
    -- Duplicate refund (this call or a concurrent one). Return the recomputed
    -- balance so the caller sees the settled state, and DO NOT write the legacy
    -- mirror row again — exactly one refund per spend, everywhere.
    return public.get_credit_balance(spend_row.user_id);
  end;

  -- Mirror into legacy table for dual-write parity (winning insert only).
  insert into public.credit_transactions (user_id, amount, reason)
    values (spend_row.user_id, back, 'refund'); -- 271

  -- RECOMPUTE profiles.credits from the ledger — the SAME canonical expression as
  -- spend_credits / system_grant_credits (018). Incremental `credits + amount`
  -- arithmetic (085/087) carries any pre-existing drift forward and can diverge
  -- from get_credit_balance(); recompute keeps the counter and the balance reader
  -- in lockstep (OUR 050 semantics). SAFE under the 110 IDOR guard: this SECURITY
  -- DEFINER reaches get_credit_balance with auth.uid()=NULL (service_role/system)
  -- or as owner/admin — all exempt from 110's cross-user raise (system_grant_
  -- credits, 116, is a live post-110 precedent for a definer reading a target's
  -- balance).
  new_balance := public.get_credit_balance(spend_row.user_id);
  update public.profiles
    set credits = new_balance,
        updated_at = now()
    where id = spend_row.user_id;

  -- Audit if a privileged HUMAN initiated it (service-role refunds are system
  -- actions, audited via the edge-function logs). is_admin implies a non-null
  -- auth.uid() (current_user_is_privileged matches a profile row for auth.uid()).
  if is_admin and auth.uid() <> spend_row.user_id then
    perform public._audit_action(
      auth.uid(),
      spend_row.user_id,
      'refund_credits',
      jsonb_build_object('spend_row', spend_ledger_row, 'amount', back),
      jsonb_build_object('new_balance', new_balance),
      refund_reason
    );
  end if;

  return new_balance;
end;
$$;
revoke all on function public._refund_spend_row(uuid, text) from public, anon, authenticated, service_role;

create or replace function public.refund_credits(spend_ledger_row uuid, refund_reason text default null)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  spend_row record;
  is_admin boolean;
  is_service boolean;
begin
  -- Service-role is a FIRST-CLASS caller (085/047): the edge functions refund via
  -- the service-role client (auth.uid() NULL) after a server-verified failure.
  is_service := coalesce(current_setting('request.jwt.claim.role', true), auth.role()) = 'service_role';

  if not is_service and auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  -- FOR UPDATE (087): serialize concurrent refunds of the SAME spend so the
  -- idempotency below is atomic. A redelivered refund blocks until the first
  -- COMMITs, then trips the unique index — caught as a no-op (below).
  select * into spend_row
    from public.credit_ledger
    where id = spend_ledger_row
    for update;

  if not found or spend_row.kind <> 'spend' then
    raise exception 'spend row not found';
  end if;

  is_admin := public.current_user_is_privileged();

  -- Ownership gate — human callers only. The service role is trusted (reaches this
  -- path only after a server-verified generation failure; refunds by spend_id).
  if not is_service and spend_row.user_id <> auth.uid() and not is_admin then
    raise exception 'not authorized to refund this spend';
  end if;

  return public._refund_spend_row(spend_ledger_row, refund_reason); -- 271: from here on in a function of its own
end;
$$;

-- THE END OF A RUN THAT DID NOT: its whole spend goes back, in the same transaction. True where the run is given back, now or before; false where it
-- was finished or is not known.
create or replace function public.give_back_enhancement(p_run uuid, p_how text default null, p_came_to jsonb default null)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r public.settlement_enhancement_runs;
begin
  select * into r from public.settlement_enhancement_runs x where x.id = p_run for update;
  if not found or r.state = 'finished' then return false; end if;
  if r.state = 'given_back' then return true; end if;
  update public.settlement_enhancement_runs set state = 'given_back', ended_at = clock_timestamp(), credits = 0, credits_back = r.credits, before = null, continues_from = null where id = r.id;
  perform public._enhancement_run_came_to(r.id, coalesce(p_how, 'given back'), p_came_to);
  if r.spend_id is not null and r.credits > 0 then
    perform public._refund_spend_row(r.spend_id, 'enhancement given back');
  end if;
  return true;
end;
$$;
revoke all on function public.give_back_enhancement(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.give_back_enhancement(uuid, text, jsonb) to service_role;

-- The longest a run may live, said here and nowhere else in the database: the hosting's limit on its smallest plan. The function ends its runs before it
-- (generate-narrative/index.ts :: RUN_DEADLINE_MS).
create or replace function public._enhancement_run_longest()
returns interval
language sql
immutable
set search_path = public, pg_temp
as $$ select interval '150 seconds' $$;
revoke all on function public._enhancement_run_longest() from public, anon, authenticated;

-- A RUN THAT DIED: the hosting ends a request within 150 seconds on its smallest plan, and a run ends itself before that. What still works after it has no
-- end coming. Asked at every press on the settlement, at every question after a run, and every minute by the job. It answers how many it gave back.
create or replace function public.give_back_dead_enhancements(p_settlement uuid default null)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_n integer := 0;
  d   record;
begin
  for d in select x.id from public.settlement_enhancement_runs x
            where x.state = 'working' and x.begun_at < now() - public._enhancement_run_longest() and (p_settlement is null or x.settlement_id = p_settlement)
            order by x.begun_at limit 200 for update skip locked loop
    begin
      if public.give_back_enhancement(d.id, 'died') then v_n := v_n + 1; end if;
    exception when others then
      raise warning 'enhancement run % was not given back: %', d.id, sqlerrm; -- the next minute tries again
    end;
  end loop;
  return v_n;
end;
$$;
revoke all on function public.give_back_dead_enhancements(uuid) from public, anon, authenticated;
grant execute on function public.give_back_dead_enhancements(uuid) to service_role;

do $$
begin
  perform cron.unschedule(jobid) from cron.job where jobname = 'enhancements-given-back';
  perform cron.schedule('enhancements-given-back', '* * * * *', $job$select public.give_back_dead_enhancements();$job$);
exception when undefined_table or invalid_schema_name or insufficient_privilege then
  raise notice 'pg_cron unavailable; run give_back_dead_enhancements() by hand';
end;
$$;

-- How a run of this account stands, by its press's own key; without a key the settlement's newest one, and the settlement's newest enhancement with it.
create or replace function public.enhancement_run_state(p_user uuid, p_settlement uuid, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r public.settlement_enhancement_runs;
  e jsonb;
begin
  select * into r from public.settlement_enhancement_runs x
   where x.user_id = p_user and case when p_key is not null then x.request_key = p_key else x.settlement_id = p_settlement end
   order by x.begun_at desc limit 1;
  if r.state = 'working' and r.begun_at < now() - public._enhancement_run_longest() then
    perform public.give_back_dead_enhancements(r.settlement_id);
    select * into r from public.settlement_enhancement_runs x where x.id = r.id;
  end if;
  select jsonb_build_object('id', x.id, 'made_at', x.made_at, 'choice', x.choice, 'credits', x.credits, 'laid', x.laid, 'continues_from', x.continues_from,
           'versions', jsonb_build_object('before', (select v.id from public.settlement_versions v where v.enhancement_id = x.id and v.kind = 'before' and v.gone_at > now()),
                                          'enhanced', (select v.id from public.settlement_versions v where v.enhancement_id = x.id and v.kind = 'enhanced' and v.gone_at > now())))
    into e from public.settlement_enhancements x
   where x.user_id = p_user and case when p_key is not null then x.id = r.enhancement_id else x.settlement_id = p_settlement end
   order by x.made_at desc, x.id desc limit 1;
  return jsonb_build_object('state', coalesce(r.state, 'unknown'), 'creditsBack', coalesce(r.credits_back, 0), 'enhancement', e);
end;
$$;
revoke all on function public.enhancement_run_state(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.enhancement_run_state(uuid, uuid, text) to service_role;

-- The page has laid a finished text that it was not there to receive. It answers whether the enhancement is the caller's own.
create or replace function public.mark_enhancement_laid(p_enhancement uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  update public.settlement_enhancements set laid = true where id = p_enhancement and user_id = auth.uid();
  return found;
end;
$$;
revoke all on function public.mark_enhancement_laid(uuid) from public, anon;
grant execute on function public.mark_enhancement_laid(uuid) to authenticated;

-- -- 5. two versions for every enhancement: 266's table takes two kinds more, its copy and its restore one key more ------------------------
alter table public.settlement_versions add column if not exists enhancement_id uuid references public.settlement_enhancements(id) on delete cascade;
alter table public.settlement_versions drop constraint if exists settlement_versions_kind_check;
alter table public.settlement_versions add constraint settlement_versions_kind_check check (kind in ('daily', 'hand', 'earlier', 'before', 'enhanced'));
alter table public.settlement_versions drop constraint if exists settlement_versions_enhancement_check;
alter table public.settlement_versions add constraint settlement_versions_enhancement_check check ((kind in ('before', 'enhanced')) = (enhancement_id is not null));
create unique index if not exists settlement_versions_one_of_each_idx on public.settlement_versions (enhancement_id, kind) where enhancement_id is not null;

-- 266's copy, the line marked 271 new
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
        'narrativeGeneratedAt', s.ai_data -> 'narrativeGeneratedAt', 'narrativeSourceFingerprint', s.ai_data -> 'narrativeSourceFingerprint')
        || case when jsonb_typeof(s.ai_data -> 'enhancement') = 'object' then jsonb_build_object('enhancement', s.ai_data -> 'enhancement') else '{}'::jsonb end end, -- 271
    'closed', public._settlement_closed_in(s.gallery_member_overrides, s.data, s.ai_data -> 'aiSettlement'), 'closings', p_closings);
$$;
revoke all on function public._settlement_version_copy(public.settlements, bigint) from public, anon, authenticated;

-- 266's restore, the line marked 271 changed
create or replace function public.restore_settlement_state(p_settlement uuid, p_seen timestamptz, p_state jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  c_told  constant text[] := array['aiSettlement', 'aiDailyLife', 'narrativeMode', 'narrativeGeneratedAt', 'narrativeSourceFingerprint', 'enhancement']; -- 271: the last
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

-- -- 6. the reader's face ----------------------------------------------------------------------------------------------------------------
-- Whether what this row serves its readers is an enhanced copy that says which words it wrote.
create or replace function public._enhanced_copy_served(s public.settlements)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(s.gallery_share_narrated, false) and coalesce(jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object', false)
     and coalesce(jsonb_typeof(s.ai_data -> 'enhancement') = 'object', false);
$$;
revoke all on function public._enhanced_copy_served(public.settlements) from public, anon, authenticated;

-- Two functions stand under a second name, and what is new is laid round each (as 254 and 259 do).
do $do$
begin
  if to_regprocedure('public._own_words_placed_as_laid(jsonb, public.settlements, text[], text)') is null then
    alter function public._own_words_placed(jsonb, public.settlements, text[], text) rename to _own_words_placed_as_laid;
  end if;
  if to_regprocedure('public._reader_faced_row_as_worded(public.settlements, boolean)') is null then
    alter function public._reader_faced_row(public.settlements, boolean) rename to _reader_faced_row_as_worded;
  end if;
end;
$do$;

-- 259's words in place, the lines marked 271 new
create or replace function public._own_words_placed_as_laid(served jsonb, s public.settlements, closed text[], road text)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  parts jsonb := public._edit_parts();
  plainly boolean := road in ('import', 'map');
  keys text[]; -- the table's rows the edits name
  tops text[]; -- the record's own keys those rows stand under
  recs jsonb;
  src jsonb; -- the copy's forged record, those keys alone
  w jsonb; -- the served record, the same keys alone
  splaces jsonb;
  wplaces jsonb;
  powers text[] := '{}';
  hidden text[] := '{}';
  shown text[] := '{}';
  e jsonb;
  r jsonb;
  part text;
  kind text;
  k text;
  key text;
  line text;
  home text[];
  h integer;
  rat text[];
  wat text[];
  rp text[];
  sp text[];
  lst jsonb;
  was jsonb;
  one integer;
  t text;
  olds text[]; -- the forged words an entry stands for, and as the mask writes them
  laid boolean;
  said text[] := '{}'; -- the forged words the maker's stand for, wherever they are repeated
  stamped text[] := '{}'; -- the rows whose stamped copies go
  hooks jsonb := '{}'::jsonb; -- a hook's forged line beside the maker's
  twin text;
  names jsonb := '{}'::jsonb; -- an event's forged name: its id and the name it is served by
  kept jsonb := '[]'::jsonb;
  gone jsonb := '[]'::jsonb;
  told boolean := public._enhanced_copy_served(s) and road <> 'map'; -- 271
begin
  -- 259: a shared map's member is read as its row stands, with no copy laid over it
  if jsonb_typeof(served) is distinct from 'object' or road <> 'map' and ((s.shared_copy -> 'own_words') is distinct from 'true'::jsonb
     or (s.shared_copy -> '$laid') is distinct from 'true'::jsonb) or jsonb_typeof(s.dossier_edits) is distinct from 'array'
     or jsonb_array_length(s.dossier_edits) = 0 then
    return served;
  end if;
  keys := array(select distinct x.k from (select public._edit_part_key(v ->> 'part') as k from jsonb_array_elements(s.dossier_edits) as v) as x where parts ? x.k);
  if cardinality(keys) = 0 then return served; end if;
  -- the names forged prose is masked of on this read
  recs := jsonb_build_array(s.data, case when s.gallery_share_narrated then s.ai_data -> 'aiSettlement' end);
  if road in ('link', 'map') or s.gallery_share_dm is not true then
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
  tops := array(select distinct x.t from unnest(keys) as u(k) cross join lateral jsonb_array_elements(parts -> u.k -> 'homes') as o(v)
                 cross join lateral (select o.v ->> 0 as t where jsonb_array_length(o.v) > 0
                                     union all select f.v from jsonb_array_elements_text(parts -> u.k -> 'fields') as f(v) where jsonb_array_length(o.v) = 0) as x);
  src := (select coalesce(jsonb_object_agg(x.t, s.data -> x.t), '{}'::jsonb) from unnest(tops) as x(t) where s.data ? x.t);
  w := (select coalesce(jsonb_object_agg(x.t, served -> x.t), '{}'::jsonb) from unnest(tops) as x(t) where served ? x.t);
  splaces := public._edit_part_places(src, keys);
  wplaces := public._edit_part_places(w, keys);
  for e in select x.v from jsonb_array_elements(s.dossier_edits) with ordinality as x(v, n) order by x.n loop
    part := e ->> 'part';
    k := public._edit_part_key(part);
    r := parts -> k;
    key := e -> 'field' ->> 0;
    line := e -> 'field' ->> 1;
    continue when r is null or not coalesce((r -> 'fields') ? key, false) or jsonb_array_length(e -> 'field') > 2;
    kind := case when k like 'card:%' then substr(k, 6) end;
    -- the thing replaced, as the copy holds it, in each of its homes
    for h in 0 .. jsonb_array_length(r -> 'homes') - 1 loop
      home := array(select jsonb_array_elements_text(r #> array['homes', h::text]));
      if k like 'part:%' then
        rat := array['']; -- the home itself
        wat := array[''];
      else
        rat := array(select x.v ->> 1 from jsonb_array_elements(splaces -> part) as x(v) where (x.v -> 0) = to_jsonb(h));
        wat := array(select x.v ->> 1 from jsonb_array_elements(wplaces -> part) as x(v) where (x.v -> 0) = to_jsonb(h));
      end if;
      olds := '{}';
      foreach t in array rat loop
        rp := home || case when t = '' then '{}'::text[] else array[t] end;
        was := src #> (rp || case when jsonb_typeof(src #> rp) = 'string' then '{}'::text[] else array[key] end || case when line is null then '{}'::text[] else array[line] end);
        if jsonb_typeof(was) = 'string' and btrim(was #>> '{}') <> '' then olds := olds || (was #>> '{}'); end if;
      end loop;
      continue when cardinality(olds) = 0;
      stamped := stamped || k;
      -- where the read serves it: by its address; by the address its masked words give it; by the forged words, where one card holds them
      if cardinality(rat) = 1 and rat[1] <> '' then
        -- 271: an item whose own words mark it, in an enhanced copy: at its own place, where the list is whole and what stands there is marked as none of the record's
        if told and kind is null and cardinality(wat) = 0 and jsonb_typeof(w #> home) = 'array' and jsonb_array_length(w #> home) = jsonb_array_length(src #> home)
           and not splaces ? (k || ':' || coalesce(public._edit_item_mark(public._edit_item_words(w #> (home || rat[1]), r ->> 'mark')), '')) then
          wat := rat;
        end if;
        rp := home || rat[1];
        if cardinality(wat) = 0 and cardinality(powers) > 0 then
          was := public._gallery_mask_strings(src #> rp, powers);
          t := k || ':' || case when kind is null then public._edit_item_mark(public._edit_item_words(was, r ->> 'mark')) else public._gallery_veil_card_id(kind, was) end;
          wat := array(select x.v ->> 1 from jsonb_array_elements(wplaces -> t) as x(v) where (x.v -> 0) = to_jsonb(h));
        end if;
        if cardinality(wat) = 0 and kind is not null and key <> 'name' and line is null
           and (select count(*) from jsonb_array_elements(src #> home) as y(v) where jsonb_typeof(y.v) = 'object' and y.v -> key = src #> (rp || key)) = 1 then
          wat := array(select (x.n - 1)::text from jsonb_array_elements(case when jsonb_typeof(w #> home) = 'array' then w #> home else '[]'::jsonb end) with ordinality as x(v, n)
                        where jsonb_typeof(x.v) = 'object' and x.v -> key = src #> (rp || key));
        end if;
      end if;
      if cardinality(powers) > 0 then olds := olds || array(select public._gallery_mask_text(x, powers) from unnest(olds) as x); end if;
      laid := false;
      if cardinality(rat) = 1 and cardinality(wat) = 1 then
        rp := home || case when rat[1] = '' then '{}'::text[] else array[rat[1]] end;
        sp := home || case when wat[1] = '' then '{}'::text[] else array[wat[1]] end;
        if jsonb_typeof(src #> rp) = 'object' then
          rp := rp || key;
          sp := sp || key;
        end if;
        laid := true;
        if line is not null then
          -- a line of a list: at its own place where the list is served whole, else where the one line of the same words stands
          was := src #> rp;
          lst := w #> sp;
          rp := rp || line;
          one := null;
          if jsonb_typeof(lst) = 'array' and jsonb_typeof(was) = 'array' then
            if jsonb_array_length(lst) = jsonb_array_length(was) then
              one := line::integer;
            else
              select case when count(*) = 1 then min(x.n) - 1 end into one
                from jsonb_array_elements(lst) with ordinality as x(v, n)
               where x.v = src #> rp and (select count(*) from jsonb_array_elements(was) as y(v) where y.v = src #> rp) = 1;
            end if;
          end if;
          laid := one is not null;
          sp := sp || one::text;
        end if;
        laid := coalesce(laid and jsonb_typeof(w #> sp) = 'string' and btrim(w #>> sp) <> '', false);
      end if;
      -- the forged words that repeat these elsewhere follow them; the words served here are another's nowhere
      if not coalesce((r -> 'alone') ? key, false) then
        said := said || olds || case when laid then array[w #>> sp] else '{}'::text[] end;
      end if;
      if not laid then
        -- 259: nothing can be laid for sure, so the forged words these stand for are not sent in their place
        if k like 'part:%' then
          continue;
        end if;
        for lst in select jsonb_build_array(x.n - 1) || case when jsonb_typeof(x.v) = 'object' then jsonb_build_array(key) else '[]'::jsonb end
                          || case when y.n is null then '[]'::jsonb else jsonb_build_array(y.n - 1) end
                     from jsonb_array_elements(case when jsonb_typeof(w #> home) = 'array' then w #> home else '[]'::jsonb end) with ordinality as x(v, n)
                    left join lateral jsonb_array_elements(case when line is not null and jsonb_typeof(x.v -> key) = 'array' then x.v -> key else '[]'::jsonb end) with ordinality as y(v, n) on true
                    where (cardinality(rat) > 1 or cardinality(wat) = 0 or (x.n - 1)::text = any(wat))
                      and case when jsonb_typeof(x.v) = 'string' then x.v when line is null then x.v -> key else y.v end = any(array(select to_jsonb(o) from unnest(olds) as o)) loop
          sp := home || array(select jsonb_array_elements_text(lst));
          if key = 'name' then w := jsonb_set(w, sp, '"Event"'); else gone := gone || jsonb_build_array(to_jsonb(sp)); end if;
          for twin in select jsonb_array_elements_text(r -> 'twins' -> key) loop
            gone := gone || jsonb_build_array(to_jsonb(sp[1 : cardinality(sp) - 1] || twin));
          end loop;
        end loop;
        continue;
      end if;
      t := public._own_words_served(e ->> 'html', powers, hidden, shown, plainly);
      if kind = 'event' and key = 'name' or kind = 'conflict' and key = 'issue' then
        lst := w #> sp[1 : cardinality(sp) - 1];
        -- an event the record keys by its name, and a quarrel by its issue (259), keep the id their forged words gave them
        if not coalesce(jsonb_typeof(lst -> 'id') = 'string' and (lst ->> 'id') <> '', false) then
          w := jsonb_set(w, sp[1 : cardinality(sp) - 1] || 'id'::text, to_jsonb(public._gallery_veil_card_id(kind, lst)));
        end if;
        if key = 'name' then
          names := names || (select jsonb_object_agg(o, jsonb_build_object('id', public._gallery_veil_card_id('event', lst), 'name', coalesce(nullif(public._own_words_text(t), ''), 'Event')))
                               from unnest(olds || (w #>> sp)) as o);
          -- a card sent by its name alone, whose name is withheld, is sent by its kind's word
          if t is null and not exists (select 1 from jsonb_object_keys(lst) as o(x) where o.x not in ('id', 'name', 'title', 'label')) then
            w := jsonb_set(w, sp, '"Event"');
            continue;
          end if;
        end if;
      end if;
      -- 259: the sentence a quarrel is told by is made of its issue and its stakes
      if kind = 'conflict' and key in ('issue', 'stakes') then
        gone := gone || jsonb_build_array(to_jsonb(sp[1 : cardinality(sp) - 1] || 'desc'::text));
      end if;
      if t is null or (t = '' and plainly) then
        gone := gone || jsonb_build_array(to_jsonb(sp));
        w := jsonb_set(w, sp, '""');
      else
        kept := kept || jsonb_build_array(to_jsonb(sp));
        was := to_jsonb(case when plainly then t
          else chr(57344 + case when e ->> 'font' = 'nunito' then 12 else 0 end + case e ->> 'size' when 'small' then 0 when 'large' then 8 else 4 end
                         + case e ->> 'ink' when 'sepia' then 1 when 'red' then 2 when 'slate' then 3 else 0 end) || t end);
        if t <> '' and sp && array['plotHooks'] then
          hooks := hooks || (select jsonb_object_agg(o, was) from unnest(olds || (w #>> sp)) as o);
        end if;
        w := jsonb_set(w, sp, was);
      end if;
      -- 259: a field's other keys in the same card go the same way
      for twin in select jsonb_array_elements_text(r -> 'twins' -> key) loop
        rp := sp[1 : cardinality(sp) - 1] || twin;
        if jsonb_typeof(w #> rp) = 'string' then
          if t is null or (t = '' and plainly) then gone := gone || jsonb_build_array(to_jsonb(rp)); else w := jsonb_set(w, rp, w #> sp); end if;
        end if;
      end loop;
    end loop;
  end loop;
  served := served || w;
  for r in select parts -> x.k from (select distinct u.k from unnest(stamped) as u(k)) as x loop
    served := public._stamped_texts_cut(served, r, false);
  end loop;
  -- 259: the timeline's row of an event its maker renamed, and what is remembered of it, by the name the maker wrote
  if names <> '{}'::jsonb then
    if jsonb_typeof(served #> '{history,eventsTimeline}') = 'array' then
      served := jsonb_set(served, '{history,eventsTimeline}', (
        select coalesce(jsonb_agg(case when jsonb_typeof(x.v) = 'object' and jsonb_typeof(x.v -> 'name') = 'string' and names ? (x.v ->> 'name')
                                       then jsonb_build_object('id', names -> (x.v ->> 'name') -> 'id') || x.v || jsonb_build_object('name', names -> (x.v ->> 'name') -> 'name') else x.v end order by x.n), '[]'::jsonb)
          from jsonb_array_elements(served #> '{history,eventsTimeline}') with ordinality as x(v, n)));
    end if;
    if jsonb_typeof(served #> '{history,legacyAnnotations}') = 'array' then
      served := jsonb_set(served, '{history,legacyAnnotations}', (
        select coalesce(jsonb_agg(case when jsonb_typeof(x.v) = 'object' and jsonb_typeof(x.v -> 'eventName') = 'string' and names ? (x.v ->> 'eventName')
                                       then x.v || jsonb_build_object('eventName', names -> (x.v ->> 'eventName') -> 'name') else x.v end order by x.n), '[]'::jsonb)
          from jsonb_array_elements(served #> '{history,legacyAnnotations}') with ordinality as x(v, n)));
    end if;
  end if;
  return public._text_repeats_cut(served, said, kept, gone, hooks);
end;
$$;
revoke all on function public._own_words_placed_as_laid(jsonb, public.settlements, text[], text) from public, anon, authenticated;

-- What a single text's eye closes in an enhanced copy: the new words went with the cut every road runs; here go the lines that repeat the record's own.
create or replace function public._own_words_placed(served jsonb, s public.settlements, closed text[], road text)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  out jsonb := public._own_words_placed_as_laid(served, s, closed, road);
  powers text[];
begin
  if road = 'map' or not public._enhanced_copy_served(s) or not exists (select 1 from jsonb_each(public._edit_parts()) as p where (p.value ->> 'eye') = any(closed)) then
    return out;
  end if;
  out := public._closed_texts_cut(out, s.data, closed);
  -- and as the mask of a hidden power writes them
  powers := public._gallery_door_spelt_names(public._gallery_hidden_power_names(s.data));
  if cardinality(powers) > 0 then out := public._closed_texts_cut(out, public._gallery_mask_strings(s.data, powers), closed); end if;
  return out;
end;
$$;
revoke all on function public._own_words_placed(jsonb, public.settlements, text[], text) from public, anon, authenticated;

-- An entry the enhanced text took the place of, letter for letter, is not laid over it; asked before the face moves an entry's address or words. And no
-- reader is sent the notes at the heads of the pages.
create or replace function public._reader_faced_row(s public.settlements, always boolean)
returns public.settlements
language plpgsql
stable
set search_path = public, pg_temp
as $$
begin
  -- the notes at the heads of the pages are the maker's alone, on every road and for a page shared whole
  if s.gallery_share_narrated and jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object' and (s.ai_data -> 'aiSettlement') ?| array['narrativeNotes', 'tabNotes'] then
    s.ai_data := s.ai_data #- '{aiSettlement,narrativeNotes}' #- '{aiSettlement,tabNotes}';
  end if;
  if (s.shared_copy -> '$laid') = 'true'::jsonb and public._enhanced_copy_served(s) and jsonb_typeof(s.dossier_edits) = 'array'
     and jsonb_typeof(s.ai_data #> '{enhancement,over}') = 'array' then
    s.dossier_edits := (select coalesce(jsonb_agg(e.v order by e.n), '[]'::jsonb) from jsonb_array_elements(s.dossier_edits) with ordinality as e(v, n)
                         where not exists (select 1 from jsonb_array_elements(s.ai_data #> '{enhancement,over}') as o(v) where o.v = e.v));
  end if;
  return public._reader_faced_row_as_worded(s, always);
end;
$$;
revoke all on function public._reader_faced_row(public.settlements, boolean) from public, anon, authenticated;

-- -- 7. the players' copy -----------------------------------------------------------------------------------------------------------------
-- What a reader by link would be sent if the row stood as the kept copy says, the enhanced text served, with today's hides and every secret hidden:
-- the same doors (225's preview), and every write undone. Anything that does not hold answers null.
create or replace function public.enhancement_players_copy(p_enhancement uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  e     public.settlement_enhancements;
  hides jsonb;
  out   jsonb;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select * into e from public.settlement_enhancements x where x.id = p_enhancement and x.user_id = auth.uid();
  if not found or not public.account_is_active(auth.uid())
     or jsonb_typeof(e.copy -> 'data') is distinct from 'object' or jsonb_typeof(e.copy #> '{narration,aiSettlement}') is distinct from 'object' or jsonb_typeof(e.copy #> '{narration,enhancement}') is distinct from 'object' then
    return null;
  end if;
  begin
    select public._reveals_off(coalesce(t.gallery_member_overrides, '{}'::jsonb)) into hides
      from public.settlements t where t.id = e.settlement_id and t.user_id = auth.uid() and t.admin_deleted_at is null for update;
    if not found then return null; end if;
    if jsonb_typeof(hides #> '{$veil,deltas}') = 'array' then
      hides := jsonb_set(hides, '{$veil,deltas}', (select coalesce(jsonb_agg(d.v order by d.n), '[]'::jsonb) from jsonb_array_elements(hides #> '{$veil,deltas}') with ordinality as d(v, n)
                 where not coalesce((d.v -> 'hidden') = 'false'::jsonb and (d.v ->> 'address') ~ '^(field:npc:.+|class:npc):secret$', false)));
    end if;
    -- the record first: the triggers carry each hide to the card it belongs to there; then the copy's own words, all but what 259's check refuses (266)
    update public.settlements t
       set name = coalesce(e.copy ->> 'name', t.name), tier = coalesce(e.copy ->> 'tier', t.tier), data = e.copy -> 'data', dossier_edits = '[]'::jsonb,
           ai_data = case when jsonb_typeof(t.ai_data) = 'object' then t.ai_data else '{}'::jsonb end || (e.copy -> 'narration'),
           gallery_share_narrated = true, gallery_share_dm = false, gallery_member_overrides = hides, access_state = 'active'
     where t.id = e.settlement_id;
    update public.settlements t
       set dossier_edits = (select coalesce(jsonb_agg(w.v order by w.n), '[]'::jsonb) from jsonb_array_elements(e.copy -> 'dossier_edits') with ordinality as w(v, n)
             where (w.v ->> 'part') not like 'card:institution:%' and public._edit_part_fields(w.v ->> 'part') is not null
               and (public._edit_part_at(t.data, w.v ->> 'part') is null or public._edit_field_path(t.data, w.v ->> 'part', w.v -> 'field') is not null))
     where t.id = e.settlement_id;
    out := public.preview_shared_page(e.settlement_id, 'link');
    raise exception 'the players'' copy is undone' using errcode = 'PV271';
  exception
    when sqlstate 'PV271' then null;
    when others then
      raise warning 'no players'' copy of enhancement %: %', p_enhancement, sqlerrm;
      return null;
  end;
  return out;
end;
$$;
revoke all on function public.enhancement_players_copy(uuid) from public, anon;
grant execute on function public.enhancement_players_copy(uuid) to authenticated;

-- -- 8. nothing is free ---------------------------------------------------------------------------------------------------------------------
-- 118's claim, its release and its question: every enhancement is paid from the first. The column and its marks stay.
revoke all on function public.claim_free_narrative(uuid) from public, anon, authenticated, service_role;
revoke all on function public.release_free_narrative(uuid) from public, anon, authenticated, service_role;
revoke all on function public.free_narrative_available(uuid) from public, anon, authenticated, service_role;
comment on function public.claim_free_narrative(uuid) is 'Closed to every caller by 271: no enhancement is free.';
comment on function public.release_free_narrative(uuid) is 'Closed to every caller by 271: no enhancement is free.';
comment on function public.free_narrative_available(uuid) is 'Closed to every caller by 271: no enhancement is free.';

-- 075's sign-up without its last block: an account begins with no credit. What an account already holds stays.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (
    id, email, display_name, avatar_url, tier, credits,
    account_number, external_name
  )
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    'free',
    0,
    public.gen_account_number(),
    public.gen_external_name()
  )
  on conflict (id) do update
    set email = excluded.email,
        display_name = coalesce(public.profiles.display_name, excluded.display_name),
        avatar_url   = coalesce(public.profiles.avatar_url, excluded.avatar_url),
        -- Immutability across re-signup: keep an already-issued identifier.
        account_number = coalesce(public.profiles.account_number, excluded.account_number),
        external_name  = coalesce(public.profiles.external_name,  excluded.external_name),
        updated_at = now();

  -- 271: no credit is given at a sign-up any more
  return new;
end;
$$;
comment on function public.handle_new_user() is 'Creates a profile at a sign-up (001, 075). 271: it gives no credit.';

-- -- 9. an account's deletion: 266's function, with the lines marked 271 -------------------------------------------------------------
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
    delete from public.settlement_enhancements where user_id = new.id; -- 271
    update public.settlement_enhancement_runs set user_id = null, request_key = id::text, before = null where user_id = new.id; -- 271: its numbers stay, and name nobody
  end if;
  return new;
end;
$$;
revoke all on function public.purge_operator_records_on_profile_deletion() from public, anon, authenticated, service_role;

-- -- 10. the account's own day (247) ------------------------------------------------------------------------------------------------------
-- Three runs at the dearest price a run can have, for an account that has paid anything; one for any other. A higher number stays as it was set.
insert into public.system_config (key, value) values ('ai_account_day', '{"unpaid_usd": 9, "paid_usd": 25}'::jsonb)
  on conflict (key) do update set value = system_config.value || jsonb_build_object(
    'unpaid_usd', greatest(coalesce((system_config.value ->> 'unpaid_usd')::numeric, 0), 9), 'paid_usd', greatest(coalesce((system_config.value ->> 'paid_usd')::numeric, 0), 25));

-- -- 11. the numbers of the enhancements ---------------------------------------------------------------------------------------------------
-- Two days, both counted, by UTC. Totals alone: no account, no settlement, no word of a text.
--   choices: by choice, the runs that were pressed and how they ended, the credits they kept, the model's bill of all of them, the same for one credit, and
--            the seconds of the finished ones, the middle one and the slowest of ten.
--   packs:   by pack, how many were sold and for how much, and how many of them were returned or disputed.
--   credits: what packs brought in, what was spent and what went back in these days; `outstanding`: what all accounts but the staff's hold now.
--   pdfs, texts_edited: what the page told of them (enhancement_pdf, enhancement_text_edited); raw events are kept for 90 days (262).
create or replace function public.enhancement_numbers(p_from date, p_to date)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with span as (select p_from::timestamp at time zone 'utc' as a, (p_to + 1)::timestamp at time zone 'utc' as b),
       runs as (select r.* from public.settlement_enhancement_runs r, span where r.begun_at >= span.a and r.begun_at < span.b),
       choices as (
         select r.choice, count(*) as ordered, count(*) filter (where r.state = 'finished') as finished, count(*) filter (where r.state = 'given_back') as given_back,
                count(*) filter (where r.continues) as continued, coalesce(sum(r.credits) filter (where r.state = 'finished'), 0) as credits, coalesce(sum(r.bill_usd), 0) as bill_usd,
                percentile_cont(0.5) within group (order by r.seconds) filter (where r.state = 'finished') as seconds_middle,
                percentile_cont(0.9) within group (order by r.seconds) filter (where r.state = 'finished') as seconds_slowest_of_ten,
                coalesce(sum(r.texts_asked), 0) as texts_asked, coalesce(sum(r.texts_plain), 0) as texts_plain, coalesce(sum(r.corrected), 0) as corrected
           from runs r group by r.choice),
       packs as (
         select coalesce(substring(m.description from '[(]([0-9]+) credits[)]')::integer, 0) as credits, count(*) as sold, sum(m.amount_cents) as cents,
                count(*) filter (where m.status <> 'paid') as returned
           from public.money_events m, span where m.kind in ('credit_pack', 'auto_reload') and m.occurred_at >= span.a and m.occurred_at < span.b group by 1),
       ledger as (select l.* from public.credit_ledger l, span where l.created_at >= span.a and l.created_at < span.b),
       told as (select e.event, e.props from public.analytics_events e, span
                 where e.event in ('enhancement_pdf', 'enhancement_text_edited') and e.created_at >= span.a and e.created_at < span.b)
  select jsonb_build_object(
    'choices', (select coalesce(jsonb_agg(to_jsonb(c) || jsonb_build_object('bill_usd_per_credit', case when c.credits > 0 then round(c.bill_usd / c.credits, 4) end)
                         order by array_position(array['quick', 'fine', 'finest'], c.choice)), '[]'::jsonb) from choices c),
    'packs', (select coalesce(jsonb_agg(to_jsonb(p) order by p.credits), '[]'::jsonb) from packs p),
    'credits', jsonb_build_object(
      'bought', (select coalesce(sum(l.amount), 0) from ledger l where l.kind = 'grant' and l.source in ('purchase', 'auto_reload')),
      'spent', (select coalesce(sum(l.amount), 0) from ledger l where l.kind = 'spend' and l.source <> 'purchase_clawback' and coalesce(l.metadata ->> 'elevated', 'false') <> 'true'),
      'given_back', (select coalesce(sum(l.amount), 0) from ledger l where l.kind = 'grant' and l.source in ('refund', 'part_refund')),
      'returned', (select coalesce(sum(l.amount), 0) from ledger l where l.kind = 'spend' and l.source = 'purchase_clawback'),
      'outstanding', (select coalesce(sum(p.credits), 0) from public.profiles p where p.credits > 0 and coalesce(p.role, '') not in ('developer', 'admin'))),
    'pdfs', (select jsonb_build_object('full', count(*) filter (where t.props ->> 'kind' = 'full'), 'players', count(*) filter (where t.props ->> 'kind' = 'players'))
               from told t where t.event = 'enhancement_pdf' and t.props ->> 'outcome' = 'made'),
    'texts_edited', (select count(*) from told t where t.event = 'enhancement_text_edited'));
$$;
revoke all on function public.enhancement_numbers(date, date) from public, anon, authenticated;
grant execute on function public.enhancement_numbers(date, date) to service_role;

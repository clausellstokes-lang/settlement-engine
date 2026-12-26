-- -----------------------------------------------------------------------------
-- 271_enhancements.sql
--
-- AN ENHANCEMENT IS CHARGED AT ITS OWN PRICE, AND IS KEPT. Joins after 270.
--
-- WRITTEN 2026-12-26, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   1. public.spend_credits_at(p_feature, p_cost): the twin of spend_credits as 245 leaves it, for a price the caller names. The function
--      generate-narrative works the price of an enhancement out from the settlement itself and spends it here, through the signed-in person's
--      own client.
--   2. public.settlement_enhancements: one row is one finished enhancement, dated. `copy` = { name, tier, data, dossier_edits, narration }:
--      the settlement as it was sent, and the text made of it (`narration` = { aiSettlement, aiDailyLife }).
--   3. The deletion of an account (266's function) takes its enhancements with it at once.
--
-- -- WHAT HOLDS
--   spend_credits_at has every belt of the original: the session's belt, the active account, the lock on the profile, the staff's bypass (never
--   debited), the grants spent in the same order, and the same rows in the ledger, its allocations and the transactions, with the same answer.
--   For the same price the two leave the same rows. Whoever calls it by hand spends their own credits and nobody else's, and gets nothing for
--   them: a run takes no word of a spend it did not make itself.
--   A kept enhancement is read by its maker alone: nobody else, no visitor of a shared page, no staff through the table, no file. Nobody writes,
--   changes or deletes a row directly: the service key writes it when a run has succeeded, for a settlement of the same account.
--   A row stays as long as its settlement. A settlement that is deleted takes its rows with it, and so does an account.
--
-- -- WHAT IT DOES NOT DO
--   It changes no price of spend_credits, no balance, no grant and no refund: refund_credits gives a spend made here back as it does any other.
--   It writes nothing to public.settlements, so no date moves and nothing of a share.
--   It gives no run back: who gets the credits back when a run fails is decided by the function, as before.
--
-- -- THE REFUSALS
--   'not authenticated', 'account is not active' and the session's own, as spend_credits has them; 'unknown feature: ...' (only 'narrative' is
--   charged here); 'cost out of range' (1 to 60 credits). Too few credits is an answer, not an error: { ok: false, reason: 'insufficient_funds' }.
--   A copy over 4 MB is refused by the table (settlement_enhancements_copy_size, SQLSTATE 23514); nothing of it is kept.
--
-- -- THE BLIND ORDER: before the function generate-narrative and before the page. The function without this file charges nothing and runs
--   nothing ("unavailable for now"); a page that finds no such table shows no kept dossiers.
--
-- @rollback: run 266's purge_operator_records_on_profile_deletion again; drop function public.spend_credits_at(text, integer); drop table
--   public.settlement_enhancements (DESTRUCTIVE: every kept enhancement goes). The spends made stay in the ledger. Take the function
--   generate-narrative back first, or it answers "unavailable for now".
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. a spend at a named price: 245's spend_credits from its lock on, letter for letter ------------------------------------------
create or replace function public.spend_credits_at(
  p_feature text,
  p_cost    integer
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
  if p_cost is null or p_cost < 1 or p_cost > 60 then raise exception 'cost out of range'; end if;

  select role into user_role from public.profiles where id = auth.uid() for update;
  if user_role in ('developer', 'admin') or public.current_user_is_privileged() then
    insert into public.credit_ledger (user_id, kind, amount, source, metadata)
      values (auth.uid(), 'spend', p_cost, p_feature, jsonb_build_object('elevated', true))
      returning id into new_spend_id;
    return jsonb_build_object('ok', true, 'balance', -2, 'spend_id', new_spend_id, 'elevated', true);
  end if;

  current_balance := public.get_credit_balance(auth.uid());
  if current_balance < p_cost then
    return jsonb_build_object('ok', false, 'reason', 'insufficient_funds', 'balance', coalesce(current_balance, 0));
  end if;

  insert into public.credit_ledger (user_id, kind, amount, source, metadata)
    values (auth.uid(), 'spend', p_cost, p_feature, '{}'::jsonb)
    returning id into new_spend_id;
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
revoke all on function public.spend_credits_at(text, integer) from public, anon;
grant execute on function public.spend_credits_at(text, integer) to authenticated;
comment on function public.spend_credits_at(text, integer) is
  'Spends the signed-in account''s own credits at a price the caller names (271): spend_credits (245) for an enhancement, whose price generate-narrative works out.';

-- -- 2. the kept enhancements ------------------------------------------------------------------------------------------------------
create table if not exists public.settlement_enhancements (
  id            uuid primary key default gen_random_uuid(),
  settlement_id uuid not null references public.settlements(id) on delete cascade,
  user_id       uuid not null, -- the maker
  made_at       timestamptz not null default now(),
  choice        text not null check (choice in ('quick', 'fine', 'finest')),
  credits       integer not null check (credits between 0 and 60), -- what was charged; 0: the free first one, or the staff's
  spend_id      uuid, -- the ledger's row; null: nothing was spent
  copy          jsonb not null check (jsonb_typeof(copy) = 'object'),
  constraint settlement_enhancements_copy_size check (octet_length(copy::text) <= 4 * 1024 * 1024)
);
create index if not exists settlement_enhancements_newest_idx on public.settlement_enhancements (settlement_id, made_at desc, id desc);
create index if not exists settlement_enhancements_user_idx on public.settlement_enhancements (user_id);

alter table public.settlement_enhancements enable row level security;
revoke all on table public.settlement_enhancements from public, anon, authenticated, service_role;
grant select on table public.settlement_enhancements to authenticated;
grant select, insert on table public.settlement_enhancements to service_role;
drop policy if exists "Makers read their own enhancements" on public.settlement_enhancements;
create policy "Makers read their own enhancements" on public.settlement_enhancements
  for select using (auth.uid() = user_id);
comment on table public.settlement_enhancements is
  'A settlement''s finished enhancements (271), each with the settlement as it was sent. Read by the maker alone; written by generate-narrative with the service key alone.';

-- -- 3. an account's deletion: 266's function, with the line marked 271 -------------------------------------------------------------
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
  end if;
  return new;
end;
$$;
revoke all on function public.purge_operator_records_on_profile_deletion() from public, anon, authenticated, service_role;

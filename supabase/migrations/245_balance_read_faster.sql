-- ----------------------------------------------------------------------------
-- 245_balance_read_faster.sql
--
-- THE BALANCE IS READ FASTER (the twenty-fifth chair's order of 2026-12-22). Joins after 244.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 244.
--
-- It restates get_credit_balance(uuid) from 110 and spend_credits(text, text, text) from 192, their last bodies, with the lines marked 245
-- alone: a balance and a spend read the asked account's own rows. No amount, order of spending, expiry or refusal moves. Both keep their
-- grants and their search path.
--
-- @rollback: restate get_credit_balance from 110 and spend_credits from 192. No data moves either way.
-- ----------------------------------------------------------------------------

-- -- 1. the balance: 110's body ---------------------------------------------------------------------------
create or replace function public.get_credit_balance(target_user uuid)
returns integer
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  bal integer;
begin
  -- IDOR guard: a genuine end-user (non-NULL auth.uid()) may read only their own
  -- balance, unless they are elevated staff. service_role / pg_cron / migrations and
  -- the SECURITY DEFINER money functions reach here with auth.uid() = NULL and are
  -- trusted to read any target.
  if auth.uid() is not null
     and target_user is distinct from auth.uid()
     and not public.current_user_is_privileged()
  then
    raise exception 'get_credit_balance: not authorized to read another user''s credit balance'
      using errcode = '42501';  -- insufficient_privilege
  end if;

  -- Balance math verbatim from 018 (net-current): active grants minus their
  -- allocated spends, minus legacy un-allocated non-elevated spends.
  with active_grants as (
    select id, amount
    from public.credit_ledger
    where user_id = target_user
      and kind = 'grant'
      and (expires_at is null or expires_at > now())
  ),
  legacy_spends as (
    select coalesce(sum(s.amount), 0)::integer as amount
    from public.credit_ledger s
    where s.user_id = target_user
      and s.kind = 'spend'
      and coalesce(s.metadata->>'elevated', 'false') <> 'true'
      and not exists (
        select 1 from public.credit_spend_allocations a
        where a.spend_id = s.id
        offset 0  -- 245: asked spend by spend, by the key of the table
      )
  )
  select (
    coalesce(sum(g.amount - coalesce(a.amount, 0)), 0)
    - (select amount from legacy_spends)
  )::integer
  into bal
  from active_grants g
  -- 245: what is taken from a grant is added up grant by grant, for the asked account's grants alone
  left join lateral (
    select sum(c.amount)::integer as amount
    from public.credit_spend_allocations c
    where c.grant_id = g.id
  ) a on true;

  return bal;
end;
$$;

-- -- 2. a spend: 192's body --------------------------------------------------------------------------------
create or replace function public.spend_credits(
  feature   text,
  p_profile text default null,
  p_tier    text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  cost integer;
  remaining integer;
  current_balance integer;
  user_role text;
  new_spend_id uuid;
  needed integer;
  grant_row record;
  allocation integer;
  base_feature text;
  cfg_cost integer;
  v_tier text;
  v_mult numeric;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  -- SINGLE-SESSION BELT (161, §7.2): a superseded JWT can never move credits.
  perform public.assert_current_session();
  -- Trust-boundary gate (057): a banned/disabled/soft-deleted account may not
  -- spend, even with a still-valid JWT.
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;

  -- CONFIG-FIRST cost resolution (114): strip a trailing '_fast' to the base feature,
  -- then — when a profile is supplied — read the per-profile config cost. Only an
  -- integer 1..12 is honoured; ANY miss/malformation falls through to the 057 CASE.
  base_feature := case when feature like '%\_fast' then left(feature, length(feature) - 5) else feature end;
  cfg_cost := null;
  if p_profile is not null then
    begin
      select nullif(v.value -> 'profiles' -> p_profile ->> base_feature, '')::integer
        into cfg_cost
        from public.system_config v
       where v.key = 'ai_credit_costs';
    exception when others then
      cfg_cost := null;
    end;
    if cfg_cost is not null and (cfg_cost < 1 or cfg_cost > 12) then
      cfg_cost := null;
    end if;
  end if;

  if cfg_cost is not null then
    cost := cfg_cost;
  else
    -- 057 CASE block + the Surveyor S1 (analysis, brief) + S3 (interpret, parley) +
    -- S4–S6 (customContent, styleOverhaul, constructSettlement, constructRealm) +
    -- S7 (autonomy) features. 180: narrative 3->5, progression 5->6 (optimal margins).
    cost := case feature
      when 'chronicle' then 2
      when 'narrative' then 5
      when 'dailyLife' then 4
      when 'progression' then 6
      when 'narrative_fast' then 2
      when 'dailyLife_fast' then 3
      when 'progression_fast' then 4
      when 'analysis' then 3
      when 'brief' then 4
      when 'interpret' then 5
      when 'parley' then 3
      when 'customContent' then 6
      when 'styleOverhaul' then 3
      when 'constructSettlement' then 6
      when 'constructRealm' then 8
      when 'autonomy' then 4
      else null
    end;
    if cost is null then raise exception 'unknown feature: %', feature; end if;
  end if;

  -- ── THE TIER MULTIPLIER (192) — machinery live, effect INERT ────────────────
  -- Reached only when a caller supplies a tier. No caller does yet, and even
  -- when one does, the config row this reads is deliberately unseeded, so the
  -- base cost stands. Four independent ways to be inert, all of them normal:
  -- p_tier null · tier outside the vocabulary · no 'ai_tier_multipliers' row ·
  -- multiplier of exactly 1. The base cost resolved above is never recomputed.
  --
  -- FORWARD-COMPATIBLE BY CONTRACT: an unrecognized tier string is treated as
  -- null and does NOT raise. The tier names are the design's WORKING names and
  -- the owner has not made the taste pick (§5), so a renamed or newly-added rung
  -- arriving from an edge that deployed ahead of the database must degrade to
  -- the ordinary price, never fail a paid call. Rejecting it here would turn a
  -- naming decision into an outage.
  v_tier := case when p_tier in ('scout', 'journeyman', 'master') then p_tier else null end;
  if v_tier is not null then
    v_mult := null;
    begin
      select nullif(v.value ->> v_tier, '')::numeric
        into v_mult
        from public.system_config v
       where v.key = 'ai_tier_multipliers';
    exception when others then
      v_mult := null;
    end;
    -- The sane band (header): operator-writable config may not move a charge
    -- more than half down or triple up. Anything outside is treated as absent.
    if v_mult is not null and (v_mult < 0.5 or v_mult > 3) then
      v_mult := null;
    end if;
    -- A multiplier of exactly 1 is the identity and skips the arithmetic, so an
    -- all-ones config is byte-identical to no config at all.
    if v_mult is not null and v_mult <> 1 then
      cost := greatest(1, least(12, round(cost * v_mult)))::integer;
    end if;
  end if;

  select role into user_role from public.profiles where id = auth.uid() for update;
  if user_role in ('developer', 'admin') or public.current_user_is_privileged() then
    insert into public.credit_ledger (user_id, kind, amount, source, metadata)
      values (auth.uid(), 'spend', cost, feature, jsonb_build_object('elevated', true))
      returning id into new_spend_id;
    return jsonb_build_object('ok', true, 'balance', -2, 'spend_id', new_spend_id, 'elevated', true);
  end if;

  current_balance := public.get_credit_balance(auth.uid());
  if current_balance < cost then
    return jsonb_build_object('ok', false, 'reason', 'insufficient_funds', 'balance', coalesce(current_balance, 0));
  end if;

  insert into public.credit_ledger (user_id, kind, amount, source, metadata)
    values (auth.uid(), 'spend', cost, feature, '{}'::jsonb)
    returning id into new_spend_id;
  needed := cost;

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
    values (auth.uid(), -cost, feature);
  remaining := public.get_credit_balance(auth.uid());
  update public.profiles set credits = remaining, updated_at = now() where id = auth.uid();
  return jsonb_build_object('ok', true, 'balance', remaining, 'spend_id', new_spend_id, 'elevated', false);
end;
$$;

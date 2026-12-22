-- ----------------------------------------------------------------------------
-- 247_day_of_its_own.sql
--
-- EACH ACCOUNT HAS A DAY OF ITS OWN (the second chair's order of 2026-12-22). Joins after 246.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 246.
--
--   reserve_ai_spend(uuid, numeric): 086's body, letter for letter but for the lines marked 247. What an account's own calls cost in
--     a day (UTC), with what it has reserved, stays under that account's own number: one for an account that has paid or is a
--     developer's or an admin's, one for any other. A refusal says whose day was full. The site's own day and month stand as they are.
--   system_config, the row 'ai_account_day': the two numbers. Changed there, they hold from the next call.
--
-- @rollback: restate reserve_ai_spend from 086 with 212's grants; delete the row 'ai_account_day' of system_config.
-- ----------------------------------------------------------------------------

insert into public.system_config (key, value)
  values ('ai_account_day', '{"unpaid_usd": 3, "paid_usd": 15}'::jsonb)
  on conflict (key) do nothing;

create or replace function public.reserve_ai_spend(p_user uuid, p_estimate numeric)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_cfg          jsonb;
  v_enabled      boolean;
  v_daily_cap    numeric;
  v_monthly_cap  numeric;
  v_estimate     numeric;
  v_res_id       uuid;
  v_daily_spend  numeric;
  v_month_spend  numeric;
  v_allowed      boolean;
  v_own          jsonb;    -- 247
  v_own_cap      numeric;  -- 247
begin
  -- Pin the daily/monthly cap windows to UTC regardless of the session timezone.
  -- The admission + reporting sums below all use date_trunc('day'|'month', now());
  -- without this they would truncate in the SESSION tz, silently shifting the cap
  -- window off the documented UTC boundary. SET LOCAL scopes this to the call.
  set local time zone 'UTC';

  -- A negative / null / non-numeric estimate must never CREDIT headroom; clamp
  -- to zero so a bad caller can't widen the cap, only consume against it.
  v_estimate := greatest(coalesce(p_estimate, 0), 0);

  select value into v_cfg from public.system_config where key = 'ai_spend_cap';
  -- Missing config ⇒ conservative defaults (fail toward protection), matching 079.
  v_enabled     := coalesce((v_cfg ->> 'enabled')::boolean, true);
  v_daily_cap   := coalesce((v_cfg ->> 'daily_usd')::numeric, 50);
  v_monthly_cap := coalesce((v_cfg ->> 'monthly_usd')::numeric, 750);

  if not v_enabled then
    -- Operator explicitly disabled the cap: allow, hold no reservation.
    select coalesce(sum(estimated_cost_usd), 0) into v_daily_spend
      from public.ai_usage_events where created_at >= date_trunc('day', now());
    select coalesce(sum(estimated_cost_usd), 0) into v_month_spend
      from public.ai_usage_events where created_at >= date_trunc('month', now());
    return jsonb_build_object(
      'allowed', true, 'enabled', false, 'reservation_id', null,
      'daily_spend', round(v_daily_spend, 6),  'daily_cap', v_daily_cap,
      'monthly_spend', round(v_month_spend, 6), 'monthly_cap', v_monthly_cap
    );
  end if;

  -- SERIALIZE admission against the GLOBAL cap. The INSERT...SELECT...WHERE below
  -- is NOT atomic on its own under READ COMMITTED: two concurrent calls each read a
  -- snapshot that excludes the other's uncommitted reservation row, so both can see
  -- the same headroom and both insert, overshooting the cap (the exact race this
  -- migration exists to close). A transaction-scoped advisory lock on the cap key
  -- forces concurrent reservers to serialize — the second blocks until the first
  -- COMMITs and then sees its reservation in the sums below. Released automatically
  -- at transaction end. Taken AFTER the disabled-cap early-return above, so an
  -- operator who turned the cap OFF never serializes on it.
  perform pg_advisory_xact_lock(hashtext('ai_spend_cap')::bigint);

  -- 247: THE ACCOUNT'S OWN DAY, by whether it has ever paid (or is staff's): one of two numbers, each with its default here.
  select value into v_own from public.system_config where key = 'ai_account_day';
  v_own_cap := case when exists (
      select 1 from public.money_events
       where user_id = p_user and status = 'paid' and amount_cents > 0
         and kind not in ('seat_transfer_payout', 'seat_buyback', 'refund_note')
    ) or exists (
      select 1 from public.profiles where id = p_user and role in ('developer', 'admin')
    ) then coalesce((v_own ->> 'paid_usd')::numeric, 15)
      else coalesce((v_own ->> 'unpaid_usd')::numeric, 3) end;

  -- Admission (serialized by the advisory lock above): the WHERE compares
  -- (committed + outstanding + estimate) against BOTH caps in the same statement
  -- that inserts the reservation. If it would cross either cap, the SELECT yields
  -- no row and nothing is inserted. The lock guarantees the outstanding-reservation
  -- sum a concurrent caller reads already includes any just-committed reservation.
  insert into public.ai_spend_reservations (user_id, estimate_usd)
  select p_user, v_estimate
  where (
    -- prospective DAILY total stays under the daily cap
    coalesce((
      select sum(estimated_cost_usd) from public.ai_usage_events
       where created_at >= date_trunc('day', now())
    ), 0)
    + coalesce((
      select sum(estimate_usd) from public.ai_spend_reservations
       where created_at >= date_trunc('day', now()) and expires_at > now()
    ), 0)
    + v_estimate
  ) < v_daily_cap
  and (
    -- prospective MONTHLY total stays under the monthly cap
    coalesce((
      select sum(estimated_cost_usd) from public.ai_usage_events
       where created_at >= date_trunc('month', now())
    ), 0)
    + coalesce((
      select sum(estimate_usd) from public.ai_spend_reservations
       where created_at >= date_trunc('month', now()) and expires_at > now()
    ), 0)
    + v_estimate
  ) < v_monthly_cap
  and (
    -- 247: the prospective total of the ACCOUNT'S OWN day stays under its own cap
    coalesce((
      select sum(estimated_cost_usd) from public.ai_usage_events
       where user_id = p_user and created_at >= date_trunc('day', now())
    ), 0)
    + coalesce((
      select sum(estimate_usd) from public.ai_spend_reservations
       where user_id = p_user and created_at >= date_trunc('day', now()) and expires_at > now()
    ), 0)
    + v_estimate
  ) < v_own_cap
  returning id into v_res_id;

  v_allowed := v_res_id is not null;

  -- Report the post-reservation totals (committed + outstanding) so callers /
  -- dashboards see the true in-flight picture, not the stale committed sum.
  select coalesce((
      select sum(estimated_cost_usd) from public.ai_usage_events
       where created_at >= date_trunc('day', now())
    ), 0)
    + coalesce((
      select sum(estimate_usd) from public.ai_spend_reservations
       where created_at >= date_trunc('day', now()) and expires_at > now()
    ), 0)
  into v_daily_spend;
  select coalesce((
      select sum(estimated_cost_usd) from public.ai_usage_events
       where created_at >= date_trunc('month', now())
    ), 0)
    + coalesce((
      select sum(estimate_usd) from public.ai_spend_reservations
       where created_at >= date_trunc('month', now()) and expires_at > now()
    ), 0)
  into v_month_spend;

  return jsonb_build_object(
    'allowed',        v_allowed,
    'enabled',        true,
    'reservation_id', v_res_id,
    'daily_spend',    round(v_daily_spend, 6),
    'daily_cap',      v_daily_cap,
    'monthly_spend',  round(v_month_spend, 6),
    'monthly_cap',    v_monthly_cap,
    -- 247: whose day was full: the account's own only where the site's day and month had room.
    'reason', case
      when v_allowed then null
      when v_daily_spend + v_estimate < v_daily_cap and v_month_spend + v_estimate < v_monthly_cap then 'account_day'
      else 'site' end
  );
end;
$$;

-- 212's grants, as they stand.
revoke execute on function public.reserve_ai_spend(uuid,numeric) from public, anon, authenticated;
grant execute on function public.reserve_ai_spend(uuid,numeric) to service_role;

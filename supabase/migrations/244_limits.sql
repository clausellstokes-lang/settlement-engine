-- ----------------------------------------------------------------------------
-- 244_limits.sql
--
-- LIMITS (the second chair's order of 2026-12-22, under the twenty-fifth chair). Joins after 243.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 243.
--
-- Each function stands from its last body, with added lines alone (marked 244):
--   reactivate_free_settlement(uuid): 023's body.
--   record_referral_intent(text): 107's body.
-- No limit that a plan names moves, and no row is touched.
--
-- @rollback: restate each function from the file named beside it.
-- ----------------------------------------------------------------------------

-- -- 1. a free account's active settlements are counted one call after the other ------------------------------------
create or replace function public.reactivate_free_settlement(target_settlement_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  owner_id uuid;
  owner_tier text;
  active_count integer;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  select user_id into owner_id
    from public.settlements
    where id = target_settlement_id
      and user_id = auth.uid() -- 244
    for update;

  if owner_id is null or owner_id <> auth.uid() then
    raise exception 'settlement not found';
  end if;

  select tier into owner_tier from public.profiles where id = auth.uid();
  if owner_tier <> 'free' then
    raise exception 'reactivation is only needed for free accounts';
  end if;

  -- 244: the calls of one account are counted one after the other, with enforce_save_limit's own lock
  perform pg_advisory_xact_lock(hashtext('save_limit:' || auth.uid()::text));

  select count(*)::integer into active_count
    from public.settlements
    where user_id = auth.uid()
      and access_state = 'active';

  if active_count >= 3 then
    return jsonb_build_object('ok', false, 'reason', 'free_limit_reached', 'active_count', active_count);
  end if;

  update public.settlements
    set access_state = 'active',
        inactive_reason = null,
        inactive_since = null,
        retention_expires_at = null,
        reactivated_free_at = now()
    where id = target_settlement_id
      and user_id = auth.uid();

  return jsonb_build_object('ok', true, 'active_count', active_count + 1);
end;
$$;

revoke all on function public.reactivate_free_settlement(uuid) from public;
grant execute on function public.reactivate_free_settlement(uuid) to authenticated;

-- -- 2. a referral is asked ten times an hour at most ---------------------------------------------------------------
create or replace function public.record_referral_intent(p_referrer_account_number text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_caller       uuid;
  v_referrer     uuid;
  v_account      text;
  v_open_count   integer;
  v_referral_id  uuid;
begin
  v_caller := auth.uid();
  if v_caller is null then
    raise exception 'not authenticated';
  end if;

  -- 057 discipline: banned/disabled/deleted accounts do not write.
  if not public.account_is_active(v_caller) then
    return jsonb_build_object('ok', false, 'reason', 'account_inactive');
  end if;

  -- 244: read first. UX pre-check; the UNIQUE(referee_user_id) below is the real gate (see the
  -- unique_violation handler).
  if exists (select 1 from public.referrals where referee_user_id = v_caller) then
    return jsonb_build_object('ok', false, 'reason', 'already_referred');
  end if;

  -- Normalize: account numbers are SF- + 7 uppercase Crockford chars (075), so
  -- upper(btrim()) lets a pasted-lowercase handle resolve without ever creating
  -- a second matchable form (the generator never emits lowercase).
  v_account := upper(btrim(coalesce(p_referrer_account_number, '')));
  if v_account = '' then
    return jsonb_build_object('ok', false, 'reason', 'unknown_account_number');
  end if;

  -- 244: ten tries an hour for one account
  if public._consume_action_rate_limit(v_caller, 'referral_intent', 3600) > 10 then
    return jsonb_build_object('ok', false, 'reason', 'too_many_tries');
  end if;

  select id into v_referrer
    from public.profiles
    where account_number = v_account;

  -- Unknown AND banned/disabled/deleted referrers collapse into ONE reason:
  -- account numbers are private (075), but a leaked one must still not reveal
  -- moderation state through the referral prompt.
  if v_referrer is null or not public.account_is_active(v_referrer) then
    return jsonb_build_object('ok', false, 'reason', 'unknown_account_number');
  end if;

  if v_referrer = v_caller then
    return jsonb_build_object('ok', false, 'reason', 'self_referral');
  end if;

  -- Per-referrer cap (anti-farming): at most 50 open-or-rewarded referrals.
  -- count-then-insert is not atomic under READ COMMITTED on its own — two
  -- concurrent referees could both read 49 — so the cap is serialized with a
  -- transaction-scoped advisory lock on the referrer key (the 086
  -- reserve_ai_spend idiom). Rejected/clawed-back rows do NOT count: a
  -- clawback frees the seat.
  perform pg_advisory_xact_lock(hashtext('referral_cap:' || v_referrer::text));
  select count(*)::integer into v_open_count
    from public.referrals
    where referrer_user_id = v_referrer
      and status in ('pending', 'granted');
  if v_open_count >= 50 then
    return jsonb_build_object('ok', false, 'reason', 'referrer_cap_reached');
  end if;

  insert into public.referrals (referrer_user_id, referee_user_id, referrer_account_number)
    values (v_referrer, v_caller, v_account)
    returning id into v_referral_id;

  return jsonb_build_object('ok', true, 'referral_id', v_referral_id);
exception
  when unique_violation then
    -- The UNIQUE(referee_user_id) race backstop: two concurrent intents from
    -- the same referee resolve to exactly one row, the loser lands here.
    return jsonb_build_object('ok', false, 'reason', 'already_referred');
end;
$$;

revoke all on function public.record_referral_intent(text) from public;
grant execute on function public.record_referral_intent(text) to authenticated;

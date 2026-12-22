-- ----------------------------------------------------------------------------
-- 252_seats_transfers.sql
--
-- THE SEATS' TRANSFERS (the second chair's order of 2026-12-22, under the twenty-fifth chair). Joins after 251.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 251.
--
-- The switches founder_transfers and founder_buyback are not touched: they stay as they stand, off.
--
-- Each function stands from its last body, with the lines marked 252:
--   transfer_case_open(smallint, uuid, text, text): 160.
--   issue_transfer_challenge(uuid, text, text): 160.
--   verify_transfer_challenge(uuid, text, text, text): 160.
--   my_transfer_case_status(): 160.
--   transfer_case_regress_awaiting_payment(text): 160.
--   expire_stale_transfer_cases(): 160.
--   transfer_case_finalize(uuid): 160.
--   transfer_case_reverse(uuid, text): 160.
--   claim_next_founder_seat(uuid): 137.
--   release_founder_seat_on_clawback(uuid): 137.
--   claim_due_transfer_payout(): 163.
--   reelect_transfer_payout(uuid, uuid): 163.
--   claim_due_buyback_payout(): 164.
--   sweep_seat_abandonment(): 164.
--
-- @rollback: restate each function from the file named beside it. No data moves.
-- ----------------------------------------------------------------------------

-- -- 1. a transfer is opened to an address that no other open transfer names ----------------------------------------
create or replace function public.transfer_case_open(
  p_seat smallint, p_from uuid, p_to_email text, p_payout_form text default 'connect_cash'
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role text;
  v_seat public.founder_seats%rowtype;
  v_from_email text;
  v_to text := lower(btrim(coalesce(p_to_email, '')));
  v_form text := lower(btrim(coalesce(p_payout_form, 'connect_cash')));
  v_is_founder boolean;
  v_id uuid;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'transfer_case_open is service-role only (got: %)', caller_role;
  end if;
  if v_form not in ('connect_cash', 'account_credits') then
    return jsonb_build_object('ok', false, 'reason', 'bad_payout_form');
  end if;
  if v_to = '' or v_to not like '%@%' then
    return jsonb_build_object('ok', false, 'reason', 'bad_email');
  end if;

  select * into v_seat from public.founder_seats where seat_id = p_seat;
  if not found or v_seat.holder_user_id is distinct from p_from then
    return jsonb_build_object('ok', false, 'reason', 'not_seat_holder');
  end if;
  if v_seat.security_status <> 'normal' then
    return jsonb_build_object('ok', false, 'reason', 'seat_' || v_seat.security_status);
  end if;
  if v_seat.transfer_eligible_at is null or now() < v_seat.transfer_eligible_at then
    return jsonb_build_object('ok', false, 'reason', 'not_yet_eligible');
  end if;
  if v_seat.cooldown_until is not null and now() < v_seat.cooldown_until then
    return jsonb_build_object('ok', false, 'reason', 'cooldown');
  end if;

  select is_founder into v_is_founder from public.profiles where id = p_from;
  if v_is_founder is distinct from true then
    return jsonb_build_object('ok', false, 'reason', 'not_founder');
  end if;

  select lower(u.email) into v_from_email from auth.users u where u.id = p_from;
  if v_from_email is not null and v_from_email = v_to then
    return jsonb_build_object('ok', false, 'reason', 'self_transfer');
  end if;
  if exists (select 1 from public.founder_transfer_cases where to_email_lower = v_to and from_user <> p_from -- 252
              and state in ('initiated','nominee_verified','awaiting_payment','cooling')) then
    return jsonb_build_object('ok', false, 'reason', 'nominee_in_live_case');
  end if;

  begin
    insert into public.founder_transfer_cases (seat_id, from_user, to_email_lower, payout_form, state)
      values (p_seat, p_from, v_to, v_form, 'initiated')
      returning id into v_id;
  exception when unique_violation then
    -- One of the three live-case partial uniques rejected it (a live case already
    -- exists for this seat, this from_user, or this to_user).
    return jsonb_build_object('ok', false, 'reason', 'live_case_exists');
  end;

  perform public._log_founder_transfer_event(v_id, 'outgoing', 'opened',
    jsonb_build_object('seat_id', p_seat, 'payout_form', v_form));
  return jsonb_build_object('ok', true, 'case_id', v_id);
end;
$$;

revoke all on function public.transfer_case_open(smallint, uuid, text, text) from public;
grant execute on function public.transfer_case_open(smallint, uuid, text, text) to service_role;

-- -- 2. a code that is replaced ends, and is not marked as given ----------------------------------------------------
create or replace function public.issue_transfer_challenge(p_case uuid, p_party text, p_purpose text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare caller_role text; v_code text; v_id uuid;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'issue_transfer_challenge is service-role only (got: %)', caller_role;
  end if;
  if p_party not in ('outgoing','incoming') or p_purpose not in ('initiate','nominee_verify','abort') then
    return jsonb_build_object('ok', false, 'reason', 'bad_args');
  end if;
  if not exists (select 1 from public.founder_transfer_cases where id = p_case) then
    return jsonb_build_object('ok', false, 'reason', 'no_case');
  end if;
  -- 1-hour party lockout after an over-cap (a challenge_locked event within the hour).
  if exists (
    select 1 from public.founder_transfer_events
    where case_id = p_case and event = 'challenge_locked'
      and detail->>'party' = p_party and at > now() - interval '1 hour'
  ) then
    return jsonb_build_object('ok', false, 'reason', 'locked');
  end if;

  -- Retire any prior unconsumed code for this (case, party, purpose).
  update public.founder_transfer_challenges
    set expires_at = least(expires_at, now()) -- 252
    where case_id = p_case and party = p_party and purpose = p_purpose and consumed_at is null;

  v_code := lpad((floor(random() * 1000000))::int::text, 6, '0');
  insert into public.founder_transfer_challenges (case_id, party, purpose, code_hash, expires_at)
    values (p_case, p_party, p_purpose, crypt(v_code, gen_salt('bf')), now() + interval '10 minutes')
    returning id into v_id;
  perform public._log_founder_transfer_event(p_case, 'system', 'challenge_issued',
    jsonb_build_object('party', p_party, 'purpose', p_purpose));
  return jsonb_build_object('ok', true, 'challenge_id', v_id, 'code', v_code);
end;
$$;

revoke all on function public.issue_transfer_challenge(uuid, text, text) from public;
grant execute on function public.issue_transfer_challenge(uuid, text, text) to service_role;

-- -- 3. a code that is locked ends, and is not marked as given ------------------------------------------------------
create or replace function public.verify_transfer_challenge(p_case uuid, p_party text, p_purpose text, p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  caller_role text; v_ch public.founder_transfer_challenges%rowtype; v_attempts int;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'verify_transfer_challenge is service-role only (got: %)', caller_role;
  end if;

  -- Already locked out for this (case, party)? Refuse without a compare.
  if exists (
    select 1 from public.founder_transfer_events
    where case_id = p_case and event = 'challenge_locked'
      and detail->>'party' = p_party and at > now() - interval '1 hour'
  ) then
    return jsonb_build_object('ok', false, 'reason', 'locked');
  end if;

  select * into v_ch from public.founder_transfer_challenges
    where case_id = p_case and party = p_party and purpose = p_purpose
      and consumed_at is null and expires_at > now()
    order by created_at desc limit 1;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'no_live_code');
  end if;

  if crypt(coalesce(p_code, ''), v_ch.code_hash) = v_ch.code_hash then
    update public.founder_transfer_challenges set consumed_at = now() where id = v_ch.id;
    return jsonb_build_object('ok', true, 'case_id', p_case);
  end if;

  -- Wrong: count it. The 5th failure locks the party for an hour.
  update public.founder_transfer_challenges set attempts = attempts + 1
    where id = v_ch.id returning attempts into v_attempts;
  if v_attempts >= 5 then
    update public.founder_transfer_challenges set expires_at = now() /* 252 */ where id = v_ch.id;
    perform public._log_founder_transfer_event(p_case, 'system', 'challenge_locked',
      jsonb_build_object('party', p_party, 'purpose', p_purpose));
    return jsonb_build_object('ok', false, 'reason', 'locked');
  end if;
  return jsonb_build_object('ok', false, 'reason', 'bad_code', 'attempts', v_attempts);
end;
$$;

revoke all on function public.verify_transfer_challenge(uuid, text, text, text) from public;
grant execute on function public.verify_transfer_challenge(uuid, text, text, text) to service_role;

-- -- 4. the invited person sees the invitation ----------------------------------------------------------------------
create or replace function public.my_transfer_case_status()
returns table (
  case_id uuid, seat_id smallint, viewer_role text, state text,
  payout_form text, payout_status text,
  initiated_at timestamptz, nominee_verified_at timestamptz, paid_at timestamptz,
  cooling_ends_at timestamptz, finalized_at timestamptz, payout_due_at timestamptz,
  counterparty_email text, counterparty_display_name text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with me as (select u.id as uid, lower(btrim(u.email)) as email from auth.users u where u.id = auth.uid()) -- 252
  select
    c.id, c.seat_id,
    case when c.from_user = m.uid then 'outgoing' else 'incoming' end as viewer_role,
    c.state, c.payout_form, c.payout_status,
    c.initiated_at, c.nominee_verified_at, c.paid_at,
    c.cooling_ends_at, c.finalized_at, c.payout_due_at,
    -- Only the outgoing party (who typed the address) sees the counterparty email.
    case when c.from_user = m.uid then c.to_email_lower else null end as counterparty_email,
    -- The incoming party sees at most the outgoing holder's opted+approved display name.
    case when c.to_user = m.uid then (
      select case when s.display_name_status = 'approved'
        then nullif(btrim(coalesce(s.display_name_optin, '')), '') end
      from public.founder_seats s where s.seat_id = c.seat_id
    ) else null end as counterparty_display_name
  from public.founder_transfer_cases c, me m
  where m.uid is not null
    and (c.from_user = m.uid or c.to_user = m.uid
         -- 252: the invitation, once its sender has confirmed it
         or (c.state = 'initiated' and c.to_user is null and c.to_email_lower = m.email
             and exists (select 1 from public.founder_transfer_challenges h
                          where h.case_id = c.id and h.purpose = 'initiate' and h.consumed_at is not null)))
    and c.state in ('initiated','nominee_verified','awaiting_payment','cooling','finalized')
  order by c.initiated_at desc
  limit 5;
$$;

revoke all on function public.my_transfer_case_status() from public;
grant execute on function public.my_transfer_case_status() to authenticated;

-- -- 5. an ended pay page puts the transfer back where it can begin again -------------------------------------------
create or replace function public.transfer_case_regress_awaiting_payment(p_session text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare caller_role text; v_id uuid;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'transfer_case_regress_awaiting_payment is service-role only (got: %)', caller_role;
  end if;
  update public.founder_transfer_cases
    set state = 'initiated', to_user = null, nominee_verified_at = null, stripe_session_id = null, updated_at = now() -- 252
    where state = 'awaiting_payment' and stripe_session_id = p_session
    returning id into v_id;
  if v_id is null then
    return jsonb_build_object('ok', false, 'reason', 'no_match');
  end if;
  perform public._log_founder_transfer_event(v_id, 'system', 'session_expired_regress',
    jsonb_build_object('session', p_session));
  return jsonb_build_object('ok', true, 'case_id', v_id);
end;
$$;

revoke all on function public.transfer_case_regress_awaiting_payment(text) from public;
grant execute on function public.transfer_case_regress_awaiting_payment(text) to service_role;

-- -- 6. so does a pay page that never opened ------------------------------------------------------------------------
create or replace function public.expire_stale_transfer_cases()
returns int
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare caller_role text; v_days int; v_count int := 0; r record;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'expire_stale_transfer_cases is service-role only (got: %)', caller_role;
  end if;
  v_days := public._founder_transfer_dial('expiry_days', 14);
  for r in
    update public.founder_transfer_cases
      set state = 'expired', updated_at = now()
      where state in ('initiated','nominee_verified','awaiting_payment')
        and initiated_at < now() - make_interval(days => v_days)
      returning id
  loop
    perform public._log_founder_transfer_event(r.id, 'system', 'expired', '{}'::jsonb);
    v_count := v_count + 1;
  end loop;
  -- 252: a transfer whose pay page never opened
  for r in
    update public.founder_transfer_cases
      set state = 'initiated', to_user = null, nominee_verified_at = null, updated_at = now()
      where state = 'nominee_verified' and stripe_session_id is null and updated_at < now() - interval '10 minutes'
      returning id
  loop
    perform public._log_founder_transfer_event(r.id, 'system', 'no_session_regress', '{}'::jsonb);
  end loop;
  return v_count;
end;
$$;

revoke all on function public.expire_stale_transfer_cases() from public;
grant execute on function public.expire_stale_transfer_cases() to service_role;

-- -- 7. a seat passes to an active account that holds none ----------------------------------------------------------
create or replace function public.transfer_case_finalize(p_case uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role text;
  v_case public.founder_transfer_cases%rowtype;
  v_seat public.founder_seats%rowtype;
  v_from_name text;
  v_floor_days int;
  v_payout int;
  v_updated uuid;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'transfer_case_finalize is service-role only (got: %)', caller_role;
  end if;

  select * into v_case from public.founder_transfer_cases where id = p_case;
  if not found then return jsonb_build_object('ok', false, 'reason', 'no_case'); end if;
  if v_case.state <> 'cooling' then return jsonb_build_object('ok', false, 'reason', 'wrong_state'); end if;
  if v_case.cooling_ends_at is null or now() < v_case.cooling_ends_at then
    return jsonb_build_object('ok', false, 'reason', 'cooling_not_elapsed');
  end if;
  if v_case.to_user is null then return jsonb_build_object('ok', false, 'reason', 'no_nominee'); end if;
  -- 252: a seat passes to an active account that holds none; the profile first, as a purchase takes it
  perform 1 from public.profiles where id = v_case.to_user for update;
  if exists (select 1 from public.founder_seats where holder_user_id = v_case.to_user) then return jsonb_build_object('ok', false, 'reason', 'nominee_already_holder'); end if;
  if not public.account_is_active(v_case.to_user) then return jsonb_build_object('ok', false, 'reason', 'nominee_inactive'); end if;

  select * into v_seat from public.founder_seats where seat_id = v_case.seat_id for update; -- 252
  -- A payout-blocking dispute would have flagged the seat (§6.7); refuse to finalize.
  if v_seat.security_status = 'flagged' then
    return jsonb_build_object('ok', false, 'reason', 'seat_flagged');
  end if;
  -- 252: the seat is still its giver's
  if v_seat.holder_user_id is distinct from v_case.from_user then return jsonb_build_object('ok', false, 'reason', 'seat_moved_on'); end if;

  -- Claim-once: flip to finalized first (a concurrent runner loses here and no-ops).
  v_floor_days := public._founder_transfer_dial('payout_floor_days', 14);
  v_payout := coalesce(v_case.payout_amount_cents, v_case.price_cents / 2);
  update public.founder_transfer_cases
    set state = 'finalized', finalized_at = now(),
        payout_status = 'scheduled',
        payout_due_at = now() + make_interval(days => v_floor_days),
        payout_amount_cents = v_payout,
        updated_at = now()
    where id = p_case and state = 'cooling'
    returning id into v_updated;
  if v_updated is null then
    return jsonb_build_object('ok', false, 'reason', 'lost_claim');
  end if;

  -- Snapshot the OUTGOING holder's opted+approved display name for the lineage.
  v_from_name := case when v_seat.display_name_status = 'approved'
    then nullif(btrim(coalesce(v_seat.display_name_optin, '')), '') end;
  insert into public.founder_seat_transfers (seat_id, from_holder, to_holder, from_display_name, note)
    values (v_case.seat_id, v_case.from_user, v_case.to_user, v_from_name, 'transfer');

  -- Move the seat entitlement. The incoming holder starts UN-OPTED and carries their
  -- OWN fresh 12-month hold + cooldown.
  update public.founder_seats
    set holder_user_id = v_case.to_user, held_since = now(), acquired_via = 'transfer',
        original_purchase_at = coalesce(v_case.paid_at, now()), -- 252: this holder's own payment
        last_transfer_at = now(),
        cooldown_until = now() + interval '12 months',
        transfer_eligible_at = now() + interval '12 months',
        display_name_optin = null, display_name_status = 'pending', gallery_author_slug = null,
        security_status = 'normal', updated_at = now()
    where seat_id = v_case.seat_id;

  -- Move the flags (NOT account data). The auth.admin metadata mirror + emails are
  -- the edge leg (M-7); handle_premium_downgrade for a subscribed ex-founder is also
  -- the edge leg (it must respect their live Cartographer sub).
  update public.profiles set is_founder = false, updated_at = now() where id = v_case.from_user;
  update public.profiles set is_founder = true, tier = 'premium', updated_at = now() where id = v_case.to_user;

  perform public._log_founder_transfer_event(p_case, 'system', 'finalized',
    jsonb_build_object('seat_id', v_case.seat_id, 'from_user', v_case.from_user,
      'to_user', v_case.to_user, 'payout_amount_cents', v_payout, 'payout_form', v_case.payout_form,
      'original_purchase_at', v_seat.original_purchase_at)); -- 252
  return jsonb_build_object('ok', true, 'case_id', p_case, 'seat_id', v_case.seat_id,
    'from_user', v_case.from_user, 'to_user', v_case.to_user,
    'payout_amount_cents', v_payout, 'payout_form', v_case.payout_form);
end;
$$;

revoke all on function public.transfer_case_finalize(uuid) from public;
grant execute on function public.transfer_case_finalize(uuid) to service_role;

-- -- 8. a reversal gives back what the transfer moved ---------------------------------------------------------------
create or replace function public.transfer_case_reverse(p_case uuid, p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role text; v_case public.founder_transfer_cases%rowtype;
  v_seat public.founder_seats%rowtype; v_back_name text; v_updated uuid;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'transfer_case_reverse is service-role only (got: %)', caller_role;
  end if;

  select * into v_case from public.founder_transfer_cases where id = p_case;
  if not found then return jsonb_build_object('ok', false, 'reason', 'no_case'); end if;
  if v_case.state <> 'finalized' then return jsonb_build_object('ok', false, 'reason', 'wrong_state'); end if;
  -- 252: where the seat has gone on, a payout that has not begun is stopped, and the case's record says so once
  if exists (select 1 from public.founder_seats where seat_id = v_case.seat_id
              and holder_user_id is not null and holder_user_id not in (v_case.to_user, v_case.from_user))
     and not exists (select 1 from public.founder_transfer_events where case_id = p_case and event = 'payment_taken_back') then
    update public.founder_transfer_cases set payout_status = 'failed', updated_at = now()
      where id = p_case and state = 'finalized' and payout_status in ('scheduled','held')
      returning id into v_updated;
    perform public._log_founder_transfer_event(p_case, 'system', 'payment_taken_back',
      jsonb_build_object('seat_id', v_case.seat_id, 'reason', p_reason, 'note', case when v_updated is not null
        then 'The payment was taken back after the seat had gone on; the payout was stopped.'
        else 'The payment was taken back after the seat had gone on; the payout stands as it is: '
             || (select payout_status from public.founder_transfer_cases where id = p_case) || '.' end));
  end if;
  if v_case.payout_status in ('released','releasing') then
    return jsonb_build_object('ok', false, 'reason', 'payout_released');
  end if;
  -- 252: a seat that has gone on to someone else stays there
  if exists (select 1 from public.founder_seats where seat_id = v_case.seat_id
              and holder_user_id is not null and holder_user_id not in (v_case.to_user, v_case.from_user)) then
    return jsonb_build_object('ok', false, 'reason', 'seat_moved_on');
  end if;

  update public.founder_transfer_cases
    set state = 'reversed', payout_status = 'held', updated_at = now()
    where id = p_case and state = 'finalized' and payout_status not in ('released','releasing')
    returning id into v_updated;
  if v_updated is null then
    return jsonb_build_object('ok', false, 'reason', 'lost_claim');
  end if;

  select * into v_seat from public.founder_seats where seat_id = v_case.seat_id;
  v_back_name := case when v_seat.display_name_status = 'approved'
    then nullif(btrim(coalesce(v_seat.display_name_optin, '')), '') end;
  insert into public.founder_seat_transfers (seat_id, from_holder, to_holder, from_display_name, note)
    values (v_case.seat_id, v_case.to_user, v_case.from_user, v_back_name, 'reversal');

  -- Seat back to the ORIGINAL holder (their original hold stamps are re-established).
  update public.founder_seats
    set holder_user_id = v_case.from_user, held_since = now(), acquired_via = 'purchase',
        original_purchase_at = coalesce((select (e.detail->>'original_purchase_at')::timestamptz from public.founder_transfer_events e
          where e.case_id = p_case and e.event = 'finalized' order by e.at desc limit 1), original_purchase_at), -- 252
        last_transfer_at = null, cooldown_until = null,
        transfer_eligible_at = now() + interval '12 months',
        display_name_optin = null, display_name_status = 'pending', gallery_author_slug = null,
        security_status = 'normal', updated_at = now()
    where seat_id = v_case.seat_id;
  -- 252: the plan and what it kept
  update public.profiles set is_founder = true, tier = 'premium', updated_at = now()
    where id = v_case.from_user and public.account_is_active(v_case.from_user);
  if found then perform public.restore_premium_settlements(v_case.from_user); end if;
  update public.profiles set is_founder = false, updated_at = now() where id = v_case.to_user;
  if not exists (select 1 from public.profiles where id = v_case.to_user and stripe_subscription_id is not null) then -- 252
    perform public.handle_premium_downgrade(v_case.to_user);
  end if;

  perform public._log_founder_transfer_event(p_case, 'system', 'reversed',
    jsonb_build_object('seat_id', v_case.seat_id, 'reason', p_reason));
  return jsonb_build_object('ok', true, 'case_id', p_case, 'seat_id', v_case.seat_id);
end;
$$;

revoke all on function public.transfer_case_reverse(uuid, text) from public;
grant execute on function public.transfer_case_reverse(uuid, text) to service_role;

-- -- 9. the calls of one buyer are answered one after the other -----------------------------------------------------
create or replace function public.claim_next_founder_seat(p_user uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role text;
  v_seat smallint;
begin
  v_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if v_role <> 'service_role' then
    raise exception 'claim_next_founder_seat is service-role only (got: %)', v_role;
  end if;
  if p_user is null then
    raise exception 'a user is required';
  end if;

  -- Already a holder? Return the existing seat (idempotent — never mints a second).
  perform 1 from public.profiles where id = p_user for update; -- 252: one call after the other
  select seat_id into v_seat from public.founder_seats where holder_user_id = p_user;
  if v_seat is not null then
    return jsonb_build_object('seat_id', v_seat, 'assigned', false);
  end if;

  -- Claim the lowest unclaimed seat atomically (row lock; skip locked so concurrent
  -- purchases take distinct seats). NULL ⇒ sold out (all 30 held). The transfer
  -- lifecycle stamps (§6.1) are set here at the ORIGINAL purchase: original_purchase_at
  -- anchors the 12-month hold + chargeback invariant (LAW 8), and transfer_eligible_at
  -- = held_since + 12 months is the earliest this holder may initiate a transfer.
  update public.founder_seats
     set holder_user_id       = p_user,
         held_since           = now(),
         claimed_at           = now(),
         original_purchase_at = now(),
         acquired_via         = 'purchase',
         transfer_eligible_at = now() + interval '12 months',
         updated_at           = now()
   where seat_id = (
     select seat_id from public.founder_seats
      where holder_user_id is null
        -- ESCHEAT seats (§6.8/M-10) return to the pool but are NEVER auto-resold
        -- (Q1) — only an owner decision releases them. A 'normal' unclaimed seat is
        -- the only auto-assignable one.
        and security_status = 'normal'
      order by seat_id
      for update skip locked
      limit 1
   )
  returning seat_id into v_seat;

  if v_seat is null then
    raise exception 'all 30 founder seats are claimed';
  end if;

  return jsonb_build_object('seat_id', v_seat, 'assigned', true);
end;
$$;

revoke all on function public.claim_next_founder_seat(uuid) from public;
grant execute on function public.claim_next_founder_seat(uuid) to service_role;

-- -- 10. every seat of the person is released ------------------------------------------------------------------------
create or replace function public.release_founder_seat_on_clawback(p_user uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_role text;
  v_seat smallint;
  v_from_name text;
begin
  v_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if v_role <> 'service_role' then
    raise exception 'release_founder_seat_on_clawback is service-role only (got: %)', v_role;
  end if;
  if p_user is null then
    raise exception 'a user is required';
  end if;

  -- Snapshot the outgoing holder's opted+approved display name BEFORE clearing, so
  -- the lineage keeps what they chose to show as a Founder (NULL if never opted in).
  select case when display_name_status = 'approved'
              then nullif(btrim(coalesce(display_name_optin, '')), '') end
    into v_from_name
  from public.founder_seats
  where holder_user_id = p_user
  order by seat_id limit 1; -- 252

  -- Claim-once: clear the holder and reset the seat to a fresh unclaimed state. A
  -- redelivered refund finds no matching holder and no-ops.
  update public.founder_seats
     set holder_user_id       = null,
         display_name_optin   = null,
         display_name_status  = 'pending',
         gallery_author_slug  = null,
         held_since           = null,
         claimed_at           = null,
         original_purchase_at = null,
         acquired_via         = 'purchase',
         transfer_eligible_at = null,
         last_transfer_at     = null,
         cooldown_until       = null,
         security_status      = 'normal',
         updated_at           = now()
   where seat_id = (select fs.seat_id from public.founder_seats fs where fs.holder_user_id = p_user order by fs.seat_id limit 1) -- 252
     and holder_user_id = p_user
  returning seat_id into v_seat;

  if v_seat is null then
    return jsonb_build_object('released', false);
  end if;

  insert into public.founder_seat_transfers (seat_id, from_holder, to_holder, from_display_name, note)
    values (v_seat, p_user, null, v_from_name, 'clawback');
  -- 252: and any other seat of the same person
  if exists (select 1 from public.founder_seats where holder_user_id = p_user) then
    perform public.release_founder_seat_on_clawback(p_user);
  end if;

  return jsonb_build_object('released', true, 'seat_id', v_seat);
end;
$$;

revoke all on function public.release_founder_seat_on_clawback(uuid) from public;
grant execute on function public.release_founder_seat_on_clawback(uuid) to service_role;

-- -- 11. the payouts that are due ------------------------------------------------------------------------------------
create or replace function public.claim_due_transfer_payout()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare caller_role text; v_case public.founder_transfer_cases%rowtype;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'claim_due_transfer_payout is service-role only (got: %)', caller_role;
  end if;

  update public.founder_transfer_cases
    set payout_status = 'releasing', updated_at = now()
    where id = (
      select id from public.founder_transfer_cases
      -- 252: a finished transfer alone; a held payout in credits is tried again once a day
      where state = 'finalized' and ((payout_status = 'scheduled' and payout_due_at is not null and payout_due_at <= now())
         or (payout_status = 'releasing' and updated_at < now() - interval '10 minutes')
         or (payout_status = 'held' and payout_form = 'account_credits' and updated_at < now() - interval '1 day'))
      order by payout_due_at nulls last
      limit 1
      for update skip locked
    )
    returning * into v_case;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'none_due');
  end if;
  return jsonb_build_object('ok', true,
    'case_id', v_case.id, 'from_user', v_case.from_user,
    'payout_form', v_case.payout_form, 'payout_amount_cents', v_case.payout_amount_cents,
    'connect_account_id', v_case.connect_account_id);
end;
$$;

revoke all on function public.claim_due_transfer_payout() from public;
grant execute on function public.claim_due_transfer_payout() to service_role;

-- -- 12. the payout of a finished transfer alone is chosen again -----------------------------------------------------
create or replace function public.reelect_transfer_payout(p_case uuid, p_from uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare caller_role text; v_case public.founder_transfer_cases%rowtype;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'reelect_transfer_payout is service-role only (got: %)', caller_role;
  end if;

  update public.founder_transfer_cases
    set payout_form = 'account_credits', payout_status = 'scheduled',
        payout_due_at = coalesce(payout_due_at, now()), updated_at = now()
    where id = p_case and from_user = p_from
      and payout_status = 'held' and payout_form = 'connect_cash' and state = 'finalized' -- 252
    returning * into v_case;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_reelectable');
  end if;
  perform public._log_founder_transfer_event(p_case, 'outgoing', 'payout_reelected',
    jsonb_build_object('to_form', 'account_credits'));
  return jsonb_build_object('ok', true, 'case_id', v_case.id);
end;
$$;

revoke all on function public.reelect_transfer_payout(uuid, uuid) from public;
grant execute on function public.reelect_transfer_payout(uuid, uuid) to service_role;

-- -- 13. the payouts of seats sold back ------------------------------------------------------------------------------
create or replace function public.claim_due_buyback_payout()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare caller_role text; v_bb public.founder_seat_buybacks%rowtype; v_hold_days int;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'claim_due_buyback_payout is service-role only (got: %)', caller_role;
  end if;
  v_hold_days := public._buyback_payout_hold_days();
  update public.founder_seat_buybacks
    set state = 'releasing', updated_at = now()
    where id = (
      select id from public.founder_seat_buybacks
      where (state = 'pending_payout'
         or (state = 'releasing' and updated_at < now() - interval '10 minutes')
         or (state = 'held' and updated_at < now() - interval '1 day')) -- 252: once a day
        -- FP-3: hold the payout until the original $99 dispute window has closed.
        and (original_purchase_at is null
             or original_purchase_at + make_interval(days => v_hold_days) <= now())
        -- 252: not while the payment that bought the seat is disputed or refunded
        and not exists (select 1 from public.money_events m
                         where m.user_id = founder_seat_buybacks.user_id
                           and m.kind in ('founder_seat', 'seat_transfer_payment')
                           and m.status in ('disputed', 'refunded')
                           and m.occurred_at >= founder_seat_buybacks.original_purchase_at - interval '1 hour')
      order by created_at
      limit 1
      for update skip locked
    )
    returning * into v_bb;
  if not found then return jsonb_build_object('ok', false, 'reason', 'none_due'); end if;
  return jsonb_build_object('ok', true, 'buyback_id', v_bb.id, 'from_user', v_bb.user_id,
    'payout_form', v_bb.payout_form, 'payout_amount_cents', v_bb.amount_cents,
    'connect_account_id', v_bb.connect_account_id);
end;
$$;

revoke all on function public.claim_due_buyback_payout() from public;
grant execute on function public.claim_due_buyback_payout() to service_role;

-- -- 14. a seat given back for abandonment ends its plan -------------------------------------------------------------
create or replace function public.sweep_seat_abandonment()
returns table(action text, seat_id smallint, user_id uuid)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role text; v_years int; v_window int; v_count int; v_cents int; r record;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'sweep_seat_abandonment is service-role only (got: %)', caller_role;
  end if;
  v_years := public._seat_stewardship_dial('abandonment_dormant_years', 5);
  v_window := public._seat_stewardship_dial('abandonment_notice_window_days', 90);
  v_count := greatest(1, public._seat_stewardship_dial('abandonment_notice_count', 3));
  v_cents := public._seat_buyback_cents();

  -- B) CLEAR on ANY sign-in after the notice started.
  for r in
    update public.founder_seats fs
      set abandonment_notice_started_at = null, abandonment_notice_count = 0, updated_at = now()
      where fs.abandonment_notice_started_at is not null
        and fs.holder_user_id is not null
        and public._seat_holder_last_active(fs.holder_user_id) is not null
        and public._seat_holder_last_active(fs.holder_user_id) > fs.abandonment_notice_started_at
      returning fs.seat_id, fs.holder_user_id
  loop
    action := 'cleared'; seat_id := r.seat_id; user_id := r.holder_user_id; return next;
  end loop;

  -- C) ESCHEAT — window elapsed, no post-notice activity (B already cleared active ones).
  for r in
    select fs.seat_id, fs.holder_user_id,
           case when fs.display_name_status = 'approved'
                then nullif(btrim(coalesce(fs.display_name_optin, '')), '') end as from_name
      from public.founder_seats fs
     where fs.security_status = 'normal'
       and fs.holder_user_id is not null
       and fs.abandonment_notice_started_at is not null
       and fs.abandonment_notice_started_at < now() - make_interval(days => v_window)
  loop
    insert into public.founder_seat_transfers (seat_id, from_holder, to_holder, from_display_name, note)
      values (r.seat_id, r.holder_user_id, null, r.from_name, 'abandonment');
    insert into public.money_events
      (event_key, user_id, occurred_at, kind, amount_cents, currency, description, status, metadata)
      values ('escheat:' || r.seat_id || ':' || to_char(now(), 'YYYYMMDD'), r.holder_user_id, now(),
              'refund_note', v_cents, 'usd', 'Founder seat abandonment — claimable credit held', 'paid',
              jsonb_build_object('claimable_cents', v_cents, 'seat_id', r.seat_id))
      on conflict (event_key) do nothing;
    update public.founder_seats fs
       set holder_user_id = null, security_status = 'escheat',
           display_name_optin = null, display_name_status = 'pending', gallery_author_slug = null,
           held_since = null, claimed_at = null, original_purchase_at = null, acquired_via = 'purchase',
           transfer_eligible_at = null, last_transfer_at = null, cooldown_until = null,
           abandonment_notice_started_at = null, abandonment_notice_count = 0, updated_at = now()
     where fs.seat_id = r.seat_id;
    update public.profiles set is_founder = false, updated_at = now() where id = r.holder_user_id;
    if not exists (select 1 from public.profiles where id = r.holder_user_id and stripe_subscription_id is not null) then -- 252
      perform public.handle_premium_downgrade(r.holder_user_id);
    end if;
    action := 'escheated'; seat_id := r.seat_id; user_id := r.holder_user_id; return next;
  end loop;

  -- A) START a notice for a newly-past-threshold dormant holder.
  for r in
    update public.founder_seats fs
      set abandonment_notice_started_at = now(), abandonment_notice_count = 1, updated_at = now()
      where fs.security_status = 'normal'
        and fs.holder_user_id is not null
        and fs.abandonment_notice_started_at is null
        and public._seat_holder_last_active(fs.holder_user_id) is not null
        and public._seat_holder_last_active(fs.holder_user_id) < now() - make_interval(years => v_years)
      returning fs.seat_id, fs.holder_user_id
  loop
    action := 'notice'; seat_id := r.seat_id; user_id := r.holder_user_id; return next;
  end loop;

  -- A2) REMINDER — pace additional notices across the window (up to notice_count).
  for r in
    update public.founder_seats fs
      set abandonment_notice_count = fs.abandonment_notice_count + 1, updated_at = now()
      where fs.abandonment_notice_started_at is not null
        and fs.security_status = 'normal'
        and fs.abandonment_notice_count < v_count
        and now() >= fs.abandonment_notice_started_at
                     + make_interval(days => (fs.abandonment_notice_count * v_window) / v_count)
      returning fs.seat_id, fs.holder_user_id
  loop
    action := 'notice'; seat_id := r.seat_id; user_id := r.holder_user_id; return next;
  end loop;
  return;
end;
$$;

revoke all on function public.sweep_seat_abandonment() from public;
grant execute on function public.sweep_seat_abandonment() to service_role;

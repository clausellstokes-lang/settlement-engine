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
--   my_transfer_case_status(): 160.
--   transfer_case_regress_awaiting_payment(text): 160.
--   expire_stale_transfer_cases(): 160.
--
-- @rollback: restate each function from the file named beside it. No data moves.
-- ----------------------------------------------------------------------------

-- -- 1. the invited person sees the invitation ----------------------------------------------------------------------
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

-- -- 2. an ended pay page puts the transfer back where it can begin again -------------------------------------------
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

-- -- 3. so does a pay page that never opened ------------------------------------------------------------------------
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

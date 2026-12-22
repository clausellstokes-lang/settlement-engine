-- ----------------------------------------------------------------------------
-- 239_redeem_code_taken_again.sql
--
-- A REDEEM CODE WHOSE CHECKOUT WAS TURNED BACK CAN BE USED AGAIN (MEND 2 (S); the twenty-fifth chair's order of 02:00 UTC on
-- 2026-12-22). Written 2026-12-22.
--
-- APPLIED NOWHERE: the owner applies it by hand, after 107 and 112, whose tables and functions it needs.
--
-- -- WHY
--   112's reserve_redemption answered "already_used" for any row of the same person and code: applied, only reserved, or
--   reverted. A person who opened a checkout with a code and turned back could never use it again, and was told that the
--   account had used it, though nothing was bought.
--
-- -- WHAT THIS DOES (both functions restated from their latest definition: 112 and 107)
--   public.reserve_redemption(text, uuid, text):
--     - a row at "applied" answers "already_used", before anything else is looked at;
--     - a row at "reverted" is taken again by the same call: the same row, back to "reserved", its session cleared, one seat
--       counted. The seat it once held was handed back when it was reverted, so nobody ever holds more than one;
--     - a row still at "reserved" takes nothing and answers "checkout_open" with its session. That answer goes to the server
--       alone: create-checkout ends that session at the payment service, reverts the row, and asks again.
--   public.validate_redeem_code(text): "already_used" only for a row that was applied; a last seat held by the caller's own
--     unpaid checkout is no exhaustion to that caller.
--
-- -- WHAT THIS DOES NOT DO
--   No table, column, policy or grant is changed, and no row is touched. bind, apply and revert stand as they are. A reserved
--   row with no session (a checkout that stopped between its two steps) is not taken: whether it was paid cannot be read.
--
-- -- EITHER ORDER IS SAFE. This file before the function: the new answer reads as "could not be applied". The function before
--   this file: "already_used", as today.
--
-- @rollback: supabase/rollback/239_redeem_code_taken_again.down.sql restores the two bodies.
-- ----------------------------------------------------------------------------

create or replace function public.reserve_redemption(p_code text, p_user uuid, p_mode text default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role  text;
  v_code       text;
  v_coupon     text;
  v_kind       text;
  v_credit     integer;
  v_applies    text;
  v_redemption uuid;
  v_key        text := btrim(coalesce(p_code, ''));
  v_own        public.redemptions%rowtype;
  v_live       public.redeem_codes%rowtype;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'reserve_redemption is service-role only (got: %)', caller_role;
  end if;

  if p_user is null then
    return jsonb_build_object('ok', false, 'reason', 'user_required');
  end if;

  -- THE CALLER'S OWN ROW FIRST (239), locked before the code's row, the order revert_redemption takes them in. Two tabs
  -- of one person meet on this lock: the second reads what the first left.
  select * into v_own
    from public.redemptions
   where code = v_key and user_id = p_user
     for update;

  if v_own.status = 'applied' then
    return jsonb_build_object('ok', false, 'reason', 'already_used');
  end if;

  if v_own.status = 'reserved' then
    -- An older checkout of this person holds the seat. Nothing is taken here: create-checkout ends that session at the
    -- payment service first. A code that would be refused anyway is refused now, so that no checkout is ended for nothing.
    select * into v_live from public.redeem_codes where code = v_key;
    if not v_live.active or (v_live.expires_at is not null and v_live.expires_at <= now()) then
      return jsonb_build_object('ok', false, 'reason', 'invalid_code');
    end if;
    if p_mode is not null and (
         (v_live.applies_to = 'subscription' and p_mode <> 'subscription')
      or (v_live.applies_to = 'one_time'     and p_mode <> 'payment')
    ) then
      return jsonb_build_object('ok', false, 'reason', 'mode_mismatch', 'applies_to', v_live.applies_to);
    end if;
    return jsonb_build_object('ok', false, 'reason', 'checkout_open', 'stripe_session_id', v_own.stripe_session_id);
  end if;

  -- GUARDED ATOMIC INCREMENT: one statement takes the code's row lock, and the
  -- WHERE is re-evaluated after the lock clears - so of two concurrent reserves on
  -- the last seat (uses_count = max_uses - 1), exactly one gets a row and the loser
  -- falls through to 'invalid_code'.
  update public.redeem_codes
     set uses_count = uses_count + 1
   where code = v_key
     and active
     and (expires_at is null or expires_at > now())
     and uses_count < max_uses
   returning code, stripe_coupon_id, kind, credit_amount, applies_to
    into v_code, v_coupon, v_kind, v_credit, v_applies;

  if v_code is null then
    return jsonb_build_object('ok', false, 'reason', 'invalid_code');
  end if;

  -- MODE GATE (112): reject a code that cannot ride this checkout mode BEFORE the
  -- once-per-user row is created, so a wrong-modal attempt never burns the redemption.
  -- Mirrors create-checkout's redeemAppliesToMode exactly: 'subscription' rides only
  -- subscription mode, 'one_time' only payment mode, 'any'/null rides both. A null
  -- p_mode skips the gate (mode-blind back-compat). Hand the just-claimed seat back.
  if p_mode is not null and (
       (v_applies = 'subscription' and p_mode <> 'subscription')
    or (v_applies = 'one_time'     and p_mode <> 'payment')
  ) then
    update public.redeem_codes
       set uses_count = greatest(uses_count - 1, 0)
     where code = v_code;
    return jsonb_build_object('ok', false, 'reason', 'mode_mismatch', 'applies_to', v_applies);
  end if;

  if v_own.status = 'reverted' then
    -- TAKEN AGAIN (239): the same row, its old session cleared, on the one seat just counted.
    update public.redemptions
       set status = 'reserved',
           stripe_session_id = null
     where id = v_own.id
       and status = 'reverted'
     returning id into v_redemption;
  else
    insert into public.redemptions (code, user_id, status)
      values (v_code, p_user, 'reserved')
      on conflict (code, user_id) do nothing
      returning id into v_redemption;
  end if;

  if v_redemption is null then
    -- Another tab of this person took it between the look and the claim: hand the seat straight back (same transaction).
    update public.redeem_codes
       set uses_count = greatest(uses_count - 1, 0)
     where code = v_code;
    return jsonb_build_object('ok', false, 'reason', 'checkout_open', 'stripe_session_id', null);
  end if;

  return jsonb_build_object(
    'ok', true,
    'stripe_coupon_id', v_coupon,
    'kind', v_kind,
    'credit_amount', v_credit,
    'applies_to', v_applies,
    'redemption_id', v_redemption
  );
end;
$$;

revoke execute on function public.reserve_redemption(text, uuid, text) from public, anon, authenticated;
grant execute on function public.reserve_redemption(text, uuid, text) to service_role;

comment on function public.reserve_redemption(text, uuid, text) is
  'create-checkout seat claim: a row the caller already applied answers already_used; a reverted one is taken again (same row, one seat); one still reserved answers checkout_open with its session, for create-checkout to end first; else a guarded atomic uses_count increment, the MODE GATE (112), then the reserved row.';

create or replace function public.validate_redeem_code(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_code public.redeem_codes%rowtype;
  v_own  text;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  if not public.account_is_active(auth.uid()) then
    return jsonb_build_object('valid', false, 'kind', null, 'reason', 'account_inactive');
  end if;

  select * into v_code
    from public.redeem_codes
    where code = btrim(coalesce(p_code, ''));

  -- USED means bought with (239): only a row that was applied says so. Checked BEFORE the availability collapse so that
  -- the caller who redeemed it sees the truthful reason even after the code exhausts or expires. It confirms that the code
  -- exists, but only to a caller who has already redeemed it.
  if v_code.code is not null then
    select status into v_own
      from public.redemptions
     where code = v_code.code and user_id = auth.uid();
  end if;
  if v_own = 'applied' then
    return jsonb_build_object('valid', false, 'kind', null, 'reason', 'already_used');
  end if;

  -- ONE collapsed reason for unknown / deactivated / expired / exhausted: a
  -- distinguishable "expired" or "exhausted" would confirm to an enumerator
  -- that a code EXISTS. This is a UX echo; the authoritative gate is
  -- reserve_redemption at checkout-create time.
  if v_code.code is null
     or not v_code.active
     or (v_code.expires_at is not null and v_code.expires_at <= now())
     -- a seat this caller's own unpaid checkout holds is no exhaustion to them
     or (v_code.uses_count >= v_code.max_uses and v_own is distinct from 'reserved') then
    return jsonb_build_object('valid', false, 'kind', null, 'reason', 'invalid_code');
  end if;

  -- kind lets the client phrase the confirmation ("one month free" vs "bonus
  -- credits"). The coupon id and amounts NEVER leave the server.
  return jsonb_build_object('valid', true, 'kind', v_code.kind, 'reason', null);
end;
$$;

revoke execute on function public.validate_redeem_code(text) from public, anon;
grant execute on function public.validate_redeem_code(text) to authenticated;

comment on function public.validate_redeem_code(text) is
  'Read-only redeem-code check for checkout UX. Returns a collapsed verdict ({valid, kind, reason}); unknown/inactive/expired/exhausted all read ''invalid_code'' so codes cannot be enumerated, and the coupon id is never returned; ''already_used'' only for a redemption that was applied. Authoritative gating happens in reserve_redemption.';

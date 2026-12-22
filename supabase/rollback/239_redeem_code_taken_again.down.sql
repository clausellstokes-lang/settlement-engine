-- 239_redeem_code_taken_again.down.sql
-- Restores reserve_redemption as 112 left it and validate_redeem_code as 107 left it, letter for letter. No row is touched:
-- a row taken again under 239 stands as the reserved or applied row it is. It brings back the fault 239 cures. One
-- transaction, so that no checkout meets the moment between the drop and the restored body.

begin;

drop function if exists public.reserve_redemption(text, uuid, text);
drop function if exists public.validate_redeem_code(text);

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
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'reserve_redemption is service-role only (got: %)', caller_role;
  end if;

  if p_user is null then
    return jsonb_build_object('ok', false, 'reason', 'user_required');
  end if;

  -- GUARDED ATOMIC INCREMENT: one statement takes the code's row lock, and the
  -- WHERE is re-evaluated after the lock clears — so of two concurrent reserves on
  -- the last seat (uses_count = max_uses - 1), exactly one gets a row and the loser
  -- falls through to 'invalid_code'.
  update public.redeem_codes
     set uses_count = uses_count + 1
   where code = btrim(coalesce(p_code, ''))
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

  insert into public.redemptions (code, user_id, status)
    values (v_code, p_user, 'reserved')
    on conflict (code, user_id) do nothing
    returning id into v_redemption;

  if v_redemption is null then
    -- Once-per-user gate hit: hand the seat straight back (same transaction).
    update public.redeem_codes
       set uses_count = greatest(uses_count - 1, 0)
     where code = v_code;
    return jsonb_build_object('ok', false, 'reason', 'already_used');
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

create or replace function public.validate_redeem_code(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_code public.redeem_codes%rowtype;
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

  -- Once per user, EVER (the UNIQUE(code,user_id) gate — a reverted attempt
  -- still counts). Checked BEFORE the availability collapse so the caller who
  -- already redeemed sees the truthful reason even after the code exhausts or
  -- expires (on a max_uses=1 code their own redemption IS the exhaustion).
  -- 'already_used' necessarily confirms the code exists, but only to a caller
  -- who has already redeemed it.
  if v_code.code is not null and exists (
    select 1 from public.redemptions
    where code = v_code.code and user_id = auth.uid()
  ) then
    return jsonb_build_object('valid', false, 'kind', null, 'reason', 'already_used');
  end if;

  -- ONE collapsed reason for unknown / deactivated / expired / exhausted: a
  -- distinguishable "expired" or "exhausted" would confirm to an enumerator
  -- that a code EXISTS. This is a UX echo; the authoritative gate is
  -- reserve_redemption at checkout-create time.
  if v_code.code is null
     or not v_code.active
     or (v_code.expires_at is not null and v_code.expires_at <= now())
     or v_code.uses_count >= v_code.max_uses then
    return jsonb_build_object('valid', false, 'kind', null, 'reason', 'invalid_code');
  end if;

  -- kind lets the client phrase the confirmation ("one month free" vs "bonus
  -- credits"). The coupon id and amounts NEVER leave the server.
  return jsonb_build_object('valid', true, 'kind', v_code.kind, 'reason', null);
end;
$$;

revoke execute on function public.validate_redeem_code(text) from public, anon;
grant execute on function public.validate_redeem_code(text) to authenticated;

commit;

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
--   update_external_name(text): 075's body.
--   revoke_surveyor_entitlement(uuid, text) and revoke_surveyor_entitlement_by_subscription(text): 159's bodies.
--   surveyor_byok_set(text, text): 191's body, with 241's search path.
--   bump_map_import(text): its grants alone.
-- No limit that a plan names moves, and no row is touched.
--
-- @rollback: restate each function from the file named beside it; grant bump_map_import(text) to authenticated again.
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

  -- 244: the count as it now stands
  select count(*)::integer into active_count
    from public.settlements
    where user_id = auth.uid() and access_state = 'active';
  return jsonb_build_object('ok', true, 'active_count', active_count);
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

-- -- 3. a public name passes the word guard -------------------------------------------------------------------------
create or replace function public.update_external_name(new_name text)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  trimmed text;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  trimmed := btrim(coalesce(new_name, ''));

  if length(trimmed) < 3 or length(trimmed) > 24 then
    raise exception 'Display author name must be 3 to 24 characters';
  end if;
  if trimmed !~ '^[A-Za-z0-9_]+$' then
    raise exception 'Display author name may use only letters, numbers, and underscores';
  end if;
  -- 244: the word guard of the display name (195), in the refusal the page already reads
  if public.civility_blocked(trimmed) then
    raise exception 'That name is reserved';
  end if;
  if exists (
    select 1 from public.reserved_external_names
    where name = public.normalize_external_name(trimmed)
  ) then
    raise exception 'That name is reserved';
  end if;
  if exists (
    select 1 from public.profiles
    where lower(external_name) = public.normalize_external_name(trimmed)
      and id <> auth.uid()
  ) then
    raise exception 'That name is taken';
  end if;

  update public.profiles
    set external_name = trimmed,
        updated_at    = now()
    where id = auth.uid();

  return trimmed;
exception
  when unique_violation then
    -- The unique index is the authoritative race backstop; translate to the
    -- same friendly message the pre-check would have raised.
    raise exception 'That name is taken';
end;
$$;

-- -- 4. the end of a Surveyor plan locks the profile first ----------------------------------------------------------
create or replace function public.revoke_surveyor_entitlement(p_user uuid, p_reason text default null)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare caller_role text; v_count int;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'revoke_surveyor_entitlement is service-role only (got: %)', caller_role;
  end if;
  -- 244: the profile first, as the grant and the deletion take them
  perform 1 from public.profiles where id = p_user for update;
  update public.surveyor_entitlements
    set status = 'revoked', revoked_at = now()
    where user_id = p_user and status = 'active';
  get diagnostics v_count = row_count;
  return v_count > 0;
end;
$$;

revoke all on function public.revoke_surveyor_entitlement(uuid, text) from public;
grant execute on function public.revoke_surveyor_entitlement(uuid, text) to service_role;

create or replace function public.revoke_surveyor_entitlement_by_subscription(p_subscription_id text)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare caller_role text; v_count int;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'revoke_surveyor_entitlement_by_subscription is service-role only (got: %)', caller_role;
  end if;
  if p_subscription_id is null or btrim(p_subscription_id) = '' then return false; end if;
  -- 244: the profile first, as the grant and the deletion take them
  perform 1 from public.profiles
   where id = (select user_id from public.surveyor_entitlements where stripe_subscription_id = p_subscription_id and status = 'active')
   for update;
  update public.surveyor_entitlements
    set status = 'revoked', revoked_at = now()
    where stripe_subscription_id = p_subscription_id and status = 'active';
  get diagnostics v_count = row_count;
  return v_count > 0;
end;
$$;

revoke all on function public.revoke_surveyor_entitlement_by_subscription(text) from public;
grant execute on function public.revoke_surveyor_entitlement_by_subscription(text) to service_role;

-- -- 5. a stored key has a known provider, a length and an active account -------------------------------------------
create or replace function public.surveyor_byok_set(p_provider text, p_key text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare v_uid uuid; v_provider text;
begin
  v_uid := auth.uid();
  if v_uid is null then raise exception 'not authenticated'; end if;
  if p_key is null or btrim(p_key) = '' then raise exception 'key is required'; end if;
  if char_length(p_key) > 500 then raise exception 'A key holds at most 500 letters.'; end if; -- 244
  if not public.account_is_active(v_uid) then raise exception 'account is not active'; end if; -- 244
  -- RIDER (159, audit 1.3): BYOK is a Surveyor-tier capability. Refuse unless the
  -- caller holds an active entitlement or is a founder. Raises BEFORE any pgcrypto
  -- call, so an unentitled caller never reaches the vault.
  if not (public.has_surveyor_entitlement()
          or exists (select 1 from public.profiles where id = v_uid and is_founder)) then
    raise exception 'a Surveyor entitlement is required to set a provider key';
  end if;
  v_provider := coalesce(nullif(btrim(p_provider), ''), 'anthropic');
  if v_provider not in ('anthropic') then raise exception 'That provider is not one the Surveyor knows.'; end if; -- 244
  insert into public.surveyor_byok_keys (
    user_id, provider, ciphertext, created_at, rotated_at,
    health, last_verified_at, last_checked_at, last_error_class,
    probe_tier, probe_checked_at, probe_model, probe_version, probe_profile
  )
  values (
    v_uid, v_provider, pgp_sym_encrypt(p_key, public._surveyor_byok_secret()), now(), now(),
    'unverified', null, null, null,
    null, null, null, null, null
  )
  on conflict (user_id, provider)
  do update set
    ciphertext       = excluded.ciphertext,
    rotated_at       = now(),
    health           = 'unverified',   -- 143: a rotated key must re-prove itself
    last_verified_at = null,
    last_checked_at  = null,
    last_error_class = null,
    probe_tier       = null,           -- 191: and must re-EARN its tier
    probe_checked_at = null,
    probe_model      = null,
    -- L-7a: the exam receipt clears WITH the tier. A profile outliving the tier that
    -- summarised it would coach the next key about a previous key's mistakes, which is
    -- the same class of lie 143's health reset exists to prevent.
    probe_version    = null,
    probe_profile    = null;
  return true;
end;
$$;

revoke all on function public.surveyor_byok_set(text, text) from public;
grant execute on function public.surveyor_byok_set(text, text) to authenticated;

-- -- 6. the count of a map's imports is the server's own ------------------------------------------------------------
revoke all on function public.bump_map_import(text) from public, anon, authenticated;
grant execute on function public.bump_map_import(text) to service_role;

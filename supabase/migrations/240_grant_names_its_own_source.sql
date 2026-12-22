-- ----------------------------------------------------------------------------
-- 240_grant_names_its_own_source.sql
--
-- A GRANT OF CREDITS NAMES ITS OWN SOURCE (the twenty-fifth chair's order of 2026-12-22). Joins after 239.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 239.
--
-- It restates system_grant_credits(uuid, integer, text, jsonb, timestamptz) from 178, its last body.
--
-- @rollback: restate system_grant_credits from 178. No data moves either way.
-- ----------------------------------------------------------------------------

create or replace function public.system_grant_credits(
  target_user uuid,
  amount integer,
  source text,
  metadata jsonb default '{}'::jsonb,
  expires_at timestamptz default null
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
<<grant_fn>>
declare
  new_balance integer;
  caller_role text;
  delivery_key text;
  claimed_key text;
  new_ledger_id uuid;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'system_grant_credits is service-role only (got: %)', caller_role;
  end if;

  -- Hold the same profile row that the deletion processor must update. A plain
  -- predicate check would leave a check→ledger TOCTOU window.
  perform 1
    from public.profiles
   where id = target_user
   for update;
  if not found or not public.account_is_active(target_user) then
    raise exception 'inactive_target_account';
  end if;

  if amount <= 0 or amount > 10000 then
    raise exception 'amount must be between 1 and 10000 (got: %)', amount;
  end if;
  if source is null or length(source) = 0 then
    raise exception 'source is required';
  end if;

  -- 163 net-current delivery-key arms, preserved verbatim.
  delivery_key := case
    when source = 'founder_grant' then 'founder:' || target_user::text
    when source = 'purchase' then metadata->>'stripe_session_id'
    when source = 'monthly_allowance' then metadata->>'stripe_invoice_id'
    when source = 'auto_reload' then metadata->>'stripe_payment_intent_id'
    when source = 'seat_payout' then
      coalesce(metadata->>'case_id', metadata->>'buyback_id')
    else null
  end;

  if source = 'founder_grant'
     and coalesce(metadata->>'stripe_session_id', '') = '' then
    raise exception
      'founder_grant requires metadata.stripe_session_id (refund clawback key)';
  end if;

  if source in ('purchase', 'monthly_allowance', 'auto_reload', 'seat_payout')
     and coalesce(delivery_key, '') = '' then
    raise exception 'idempotency metadata is required for source %', source;
  end if;

  if delivery_key is not null then
    insert into public.credit_grant_idempotency (
      source, idempotency_key, user_id
    ) values (
      source, delivery_key, target_user
    )
    on conflict do nothing
    returning idempotency_key into claimed_key;

    if claimed_key is null then
      return public.get_credit_balance(target_user);
    end if;
  end if;

  insert into public.credit_ledger (
    user_id, kind, amount, source, metadata, expires_at
  ) values (
    target_user, 'grant', amount, source, coalesce(metadata, '{}'::jsonb), expires_at
  )
  returning id into new_ledger_id;

  if delivery_key is not null then
    update public.credit_grant_idempotency cgi
       set ledger_id = new_ledger_id
     where cgi.source = system_grant_credits.source
       and idempotency_key = delivery_key;
  end if;

  insert into public.credit_transactions (user_id, amount, reason)
  values (target_user, amount, source);

  new_balance := public.get_credit_balance(target_user);
  update public.profiles
     set credits = new_balance,
         updated_at = now()
   where id = target_user;

  perform public._audit_action(
    null,
    target_user,
    'system_grant_credits',
    jsonb_build_object('source', source, 'amount', amount),
    jsonb_build_object(
      'new_balance', new_balance,
      'expires_at', expires_at
    ) || coalesce(metadata, '{}'::jsonb),
    null
  );

  return new_balance;
end;
$$;

revoke all on function public.system_grant_credits(
  uuid, integer, text, jsonb, timestamptz
) from public, anon, authenticated;
grant execute on function public.system_grant_credits(
  uuid, integer, text, jsonb, timestamptz
) to service_role;

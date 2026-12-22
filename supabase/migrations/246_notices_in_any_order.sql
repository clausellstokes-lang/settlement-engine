-- ----------------------------------------------------------------------------
-- 246_notices_in_any_order.sql
--
-- THE PAYMENT SERVICE'S NOTICES IN ANY ORDER, the database's half (the second chair's order of 2026-12-22, under the
-- twenty-fifth chair). Joins after 245.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 245, and BEFORE the payment
-- functions of its day go out (stripe-webhook, create-checkout).
--
-- It restates system_clawback_credits(text, text) from 190, its last body, its grants as 212 left them. A returned or
-- disputed payment takes back every credit it gave, each grant once: a pack and a redeem code by the checkout's
-- session, an automatic reload by its payment, a month of a plan by its bill. Asked again, it takes back what was given
-- since and nothing twice. A grant that ends with its period gives back what is unspent of it from itself, and only what
-- was spent of it stands against the account: no other month's credits move. A returned automatic reload switches its
-- account's automatic reload off, in the same reversal; its owner may switch it on again.
--
-- WHAT AN ACCOUNT OWES IS PAID ONCE. _settle_credit_debt(uuid), new, granted to no role, runs at the end of the reversal and
-- at the end of system_grant_credits(uuid, integer, text, jsonb, timestamptz), restated from 240, its last body, with that
-- one line and one word more (the checkout's session is a redeem code's claim as well), its grants as 240 left them; and at the end of service_adjust_credits(uuid, uuid, integer, text) and of
-- service_set_credits(uuid, uuid, integer, text), restated from 103, their last bodies, with that one line, their search path as
-- 111 and their grants as 212 left them. Where the account's lasting credits stand below nought, its running credits that
-- end pay for good, the one that ends first first: a spend taken from that grant, and beside it a lasting grant of the same
-- number. The two come to nought, so the balance is the same at that moment; no row is changed, only added.
--
-- AN ATTEMPT LEFT OPEN DOES NOT END AN ACCOUNT'S AUTOMATIC RELOADS. It restates claim_auto_reload_attempt(uuid, numeric, int)
-- from 178, its last body, with one statement more, its grants as 178 left them: before the claim, the account's own open
-- attempts that name no payment and are older than an hour are closed, and all that are older than 72 hours.
--
-- A REDEEM CODE'S CREDITS ARE NOT LOST. It restates apply_redemption(text) from 107, its last body, its grants as 212 left
-- them: the row it applied for a checkout answers the same when that checkout's notice is heard again.
--
-- It restates purge_dossier_purchases(integer) from 122, its last body, its grants as 212 left them. A PDF's checkout
-- token that was paid with keeps its row: after the window the settlement in it is taken out, and the row stays as a mark
-- with nothing of the settlement in it. A row that was not paid is deleted as before. dossier_purchases.settlement may be
-- null for it.
--
-- @rollback: restate system_clawback_credits from 190, system_grant_credits from 240, service_adjust_credits and service_set_credits from 103 (their search path from 111), claim_auto_reload_attempt from 178, apply_redemption from 107 and purge_dossier_purchases from 122;
-- drop function public._settle_credit_debt(uuid); the pairs it wrote stand (each comes to nought). Delete the rows of
-- dossier_purchases whose settlement is null, then set the column not null. Until then no other data moves.
-- ----------------------------------------------------------------------------

-- ── What an account owes is paid once ────────────────────────────────────────
create or replace function public._settle_credit_debt(p_user uuid)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_debt integer;
  v_grant record;
  v_pay integer;
  v_spend_id uuid;
  v_paid integer := 0;
begin
  -- The same row every writer of the balance holds; the callers hold it already.
  perform 1 from public.profiles where id = p_user for update;

  -- The balance without the credits that end, as get_credit_balance counts it: the lasting grants less what was taken
  -- from them, less the spends that were taken from no grant.
  select -(
      coalesce((
        select sum(g.amount - coalesce((
                 select sum(a.amount) from public.credit_spend_allocations a where a.grant_id = g.id
               ), 0))
          from public.credit_ledger g
         where g.user_id = p_user and g.kind = 'grant' and g.expires_at is null
      ), 0)
    - coalesce((
        select sum(s.amount)
          from public.credit_ledger s
         where s.user_id = p_user and s.kind = 'spend'
           and coalesce(s.metadata->>'elevated', 'false') <> 'true'
           and not exists (select 1 from public.credit_spend_allocations a where a.spend_id = s.id)
      ), 0)
  )::integer into v_debt;

  for v_grant in
    select g.id,
           (g.amount - coalesce((
             select sum(a.amount) from public.credit_spend_allocations a where a.grant_id = g.id
           ), 0))::integer as unspent
      from public.credit_ledger g
     where g.user_id = p_user and g.kind = 'grant' and g.expires_at > now()
     order by g.expires_at, g.created_at, g.id
  loop
    exit when v_debt <= 0;
    v_pay := least(v_debt, v_grant.unspent);
    continue when v_pay <= 0;

    insert into public.credit_ledger (user_id, kind, amount, source, metadata)
      values (p_user, 'spend', v_pay, 'debt_payment', jsonb_build_object('paid_from', v_grant.id))
      returning id into v_spend_id;
    insert into public.credit_spend_allocations (spend_id, grant_id, amount)
      values (v_spend_id, v_grant.id, v_pay);
    insert into public.credit_ledger (user_id, kind, amount, source, metadata)
      values (p_user, 'grant', v_pay, 'debt_payment', jsonb_build_object('paid_by', v_spend_id));

    v_debt := v_debt - v_pay;
    v_paid := v_paid + v_pay;
  end loop;
  return v_paid;
end;
$$;

revoke all on function public._settle_credit_debt(uuid) from public, anon, authenticated, service_role;

comment on function public._settle_credit_debt(uuid) is
  'Granted to no role; runs inside system_clawback_credits, system_grant_credits, service_adjust_credits and service_set_credits (246). Where an account''s lasting credits stand below nought, its running credits that end pay for good, the one that ends first first: a spend allocated to that grant and a lasting grant of the same number, source debt_payment, which come to nought together. Answers how much was paid.';

-- ── A payment's credits go back ─────────────────────────────────────────────
create or replace function public.system_clawback_credits(
  p_session_id text,
  p_reason text default 'charge_reversal'
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_caller_role text;
  v_session text := nullif(btrim(p_session_id), '');
  v_grant record;
  v_grant_ids uuid[] := '{}';
  v_user uuid;
  v_amount integer := 0;
  v_reversal_id uuid;
  v_spent integer;
  v_unspent integer;
  v_part integer;
  v_reload boolean := false;
  v_prev integer;
  v_next integer;
begin
  v_caller_role := coalesce(
    nullif(current_setting('request.jwt.claim.role', true), ''),
    auth.role()
  );
  if v_caller_role <> 'service_role' then
    raise exception 'system_clawback_credits is service-role only';
  end if;
  if v_session is null then
    raise exception 'session id is required';
  end if;

  -- Whose payment it is: every grant of one payment names the one account.
  select user_id
    into v_user
    from public.credit_ledger
   where kind = 'grant'
     and ((source in ('purchase', 'redeem_code') and metadata->>'stripe_session_id' = v_session)
       or (source = 'auto_reload' and metadata->>'stripe_payment_intent_id' = v_session)
       or (source = 'monthly_allowance' and metadata->>'stripe_invoice_id' = v_session))
   order by created_at
   limit 1;
  if v_user is null then
    return jsonb_build_object('ok', false, 'reason', 'no_pack_grant');
  end if;

  -- The payment's own claim (024), taken once and held for the rest of the transaction: two reversals of one payment
  -- follow one another, and the second reads what the first wrote.
  insert into public.credit_grant_idempotency (source, idempotency_key, user_id)
    values ('purchase_clawback', v_session, v_user)
    on conflict do nothing;
  perform 1 from public.credit_grant_idempotency
   where source = 'purchase_clawback' and idempotency_key = v_session
   for update;

  -- Serialize against concurrent balance writers (the 018/103 lock discipline).
  -- Deliberately NO raise when the profiles row is gone: the ledger rows are the
  -- money truth and the reversal must not strand in a redelivery loop; the cache
  -- refresh below simply touches zero rows.
  perform 1 from public.profiles where id = v_user for update;

  v_prev := public.get_credit_balance(v_user);

  -- The reversal: the FULL amount of each grant as an UNALLOCATED 'spend' row that names it.
  -- get_credit_balance counts it via its legacy_spends branch with no clamp, so
  -- the balance MAY go negative: a debt that nets against future grants
  -- (ruling 2026-07-26; goodwill = credit grants, never partial refunds).
  -- A grant that ENDS WITH ITS PERIOD is reversed in two parts, each a row that names it: what is unspent of it is
  -- taken from the grant itself, by a row ALLOCATED to it that ends when it does, and nothing where it has ended;
  -- what was spent of it is the unallocated row.
  for v_grant in
    select g.id, g.amount, g.expires_at, g.source
      from public.credit_ledger g
     where g.kind = 'grant'
       and g.user_id = v_user
       and ((g.source in ('purchase', 'redeem_code') and g.metadata->>'stripe_session_id' = v_session)
         or (g.source = 'auto_reload' and g.metadata->>'stripe_payment_intent_id' = v_session)
         or (g.source = 'monthly_allowance' and g.metadata->>'stripe_invoice_id' = v_session))
       and not exists (
         select 1 from public.credit_ledger r
          where r.user_id = v_user
            and r.kind = 'spend'
            and r.source = 'purchase_clawback'
            and r.metadata->>'reversed_ledger_id' = g.id::text
       )
     order by g.created_at, g.id
  loop
    if v_grant.expires_at is null then
      v_unspent := 0;
      v_spent := v_grant.amount;
    else
      select coalesce(sum(a.amount), 0)::integer into v_spent
        from public.credit_spend_allocations a
       where a.grant_id = v_grant.id;
      v_unspent := case when v_grant.expires_at > now() then v_grant.amount - v_spent else 0 end;
    end if;

    foreach v_part in array array[v_unspent, v_spent] loop
      continue when v_part <= 0;
      insert into public.credit_ledger (user_id, kind, amount, source, metadata)
        values (
          v_user, 'spend', v_part, 'purchase_clawback',
          jsonb_build_object(
            'stripe_session_id', v_session,
            'reversed_ledger_id', v_grant.id,
            'reason', coalesce(p_reason, 'charge_reversal')
          )
        )
        returning id into v_reversal_id;
      if v_unspent > 0 then
        insert into public.credit_spend_allocations (spend_id, grant_id, amount)
          values (v_reversal_id, v_grant.id, v_part);
        v_unspent := 0; -- the first part alone is taken from the grant
      end if;

      update public.credit_grant_idempotency
         set ledger_id = coalesce(ledger_id, v_reversal_id)
       where source = 'purchase_clawback'
         and idempotency_key = v_session;

      insert into public.credit_transactions (user_id, amount, reason)
        values (v_user, -v_part, 'purchase_clawback');

      v_amount := v_amount + v_part;
    end loop;
    v_grant_ids := v_grant_ids || v_grant.id;
    v_reload := v_reload or v_grant.source = 'auto_reload';
  end loop;

  if v_amount = 0 then
    return jsonb_build_object('ok', false, 'reason', 'already_clawed_back');
  end if;

  if v_reload then
    update public.credit_auto_reload_settings
       set enabled = false, updated_at = now()
     where user_id = v_user;
  end if;

  perform public._settle_credit_debt(v_user);

  v_next := public.get_credit_balance(v_user);
  update public.profiles
     set credits = v_next, updated_at = now()
   where id = v_user;

  perform public._audit_action(
    null,
    v_user,
    'system_clawback_credits',
    jsonb_build_object('source', 'purchase_clawback', 'amount', v_amount, 'stripe_session_id', v_session),
    jsonb_build_object('prev_balance', v_prev, 'new_balance', v_next, 'reversed_ledger_id', v_grant_ids[1], 'reversed_ledger_ids', to_jsonb(v_grant_ids)),
    coalesce(p_reason, 'charge_reversal')
  );

  return jsonb_build_object(
    'ok', true,
    'user_id', v_user,
    'amount', v_amount,
    'prev', v_prev,
    'next', v_next
  );
end;
$$;

revoke all on function public.system_clawback_credits(text, text) from public, anon, authenticated;
grant execute on function public.system_clawback_credits(text, text) to service_role;

comment on function public.system_clawback_credits(text, text) is
  'Service-role-only reversal of the credits one payment gave (190, restated in 246). The key is a checkout session (its pack and its redeem code), the payment of an automatic reload, or the bill of a plan''s month. Each grant is reversed once and in full, as an unallocated spend ledger row that names it (the balance may go negative; the debt nets against future grants); of a grant that ends with its period, what is unspent is taken from the grant itself by an allocated row, and only what was spent is unallocated; credit_transactions is mirrored, profiles.credits refreshed from ledger truth, admin_actions audited. A key that gave no credits reads no_pack_grant; one with nothing left to reverse reads already_clawed_back.';

-- ── A grant: 240's body ─────────────────────────────────────────────────────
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
    when source in ('purchase', 'redeem_code') then metadata->>'stripe_session_id'  -- 246: a code's credits, once a checkout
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

  perform public._settle_credit_debt(target_user);  -- 246: what the account owes is paid once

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

-- ── Staff's correction: 103's body ──────────────────────────────────────────
create or replace function public.service_adjust_credits(
  actor_user uuid,
  target_user uuid,
  delta integer,
  reason text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  prev_balance integer;
  effective_delta integer;
  new_balance integer;
begin
  perform public._assert_service_admin_actor(actor_user);

  if target_user is null then
    raise exception 'target_user is required';
  end if;
  if delta is null or delta = 0 then
    raise exception 'delta must be a non-zero integer';
  end if;
  if abs(delta) > 100000 then
    raise exception 'delta exceeds per-call limit (100000)';
  end if;

  -- Serialize against concurrent balance writers: spend_credits (018) opens by
  -- locking the spender's profiles row FOR UPDATE, so taking the same lock here
  -- makes the read-compute-write below atomic w.r.t. user spends and other
  -- admin adjustments.
  perform 1 from public.profiles where id = target_user for update;
  if not found then
    raise exception 'target profile not found';
  end if;

  -- Ledger truth, not the legacy cached counter.
  prev_balance := public.get_credit_balance(target_user);

  -- Clamp: a refund/deduction never drives the balance below zero (the edge
  -- function's previous Math.max(0, prev + delta) behavior, kept).
  effective_delta := greatest(delta, -greatest(prev_balance, 0));

  if effective_delta = 0 then
    return jsonb_build_object(
      'prev', prev_balance,
      'next', prev_balance,
      'delta', 0,
      'requested_delta', delta
    );
  end if;

  insert into public.credit_ledger (user_id, kind, amount, source, metadata)
  values (
    target_user,
    case when effective_delta > 0 then 'grant' else 'spend' end,
    abs(effective_delta),
    'admin_adjust',
    jsonb_build_object(
      'admin_actor', actor_user,
      'previous_balance', prev_balance,
      'requested_delta', delta,
      'reason', reason
    )
  );

  insert into public.credit_transactions (user_id, amount, reason)
  values (target_user, effective_delta, 'admin_adjust');

  perform public._settle_credit_debt(target_user);  -- 246: what the account owes is paid once

  new_balance := public.get_credit_balance(target_user);

  update public.profiles
    set credits = new_balance,
        updated_at = now()
    where id = target_user;

  insert into public.admin_actions
    (actor_id, target_id, action, before_value, after_value, reason)
  values (
    actor_user,
    target_user,
    'admin_adjust_credits',
    jsonb_build_object('credits', prev_balance),
    jsonb_build_object('credits', new_balance, 'delta', effective_delta),
    reason
  );

  return jsonb_build_object(
    'prev', prev_balance,
    'next', new_balance,
    'delta', effective_delta,
    'requested_delta', delta
  );
end;
$$;

revoke all on function public.service_adjust_credits(uuid, uuid, integer, text) from public, anon, authenticated;
grant execute on function public.service_adjust_credits(uuid, uuid, integer, text) to service_role;

create or replace function public.service_set_credits(
  actor_user uuid,
  target_user uuid,
  new_credits integer,
  reason text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  prev_credits integer;
  delta integer;
  after_row jsonb;
begin
  perform public._assert_service_admin_actor(actor_user);

  if target_user is null then
    raise exception 'target_user is required';
  end if;
  if new_credits is null or new_credits < 0 then
    raise exception 'new_credits must be a non-negative integer';
  end if;
  if new_credits > 100000 then
    raise exception 'new_credits exceeds per-call limit (100000)';
  end if;

  -- 103: lock the row (spend_credits takes the same lock first) so the
  -- read-compute-write below cannot interleave with a concurrent user spend.
  perform 1 from public.profiles where id = target_user for update;
  if not found then
    raise exception 'target profile not found';
  end if;

  -- 103: ledger truth, not the legacy cached counter — so the ledger row
  -- written below is the TRUE delta even when the cache has drifted (e.g. an
  -- expired grant the cache never learned about).
  prev_credits := public.get_credit_balance(target_user);

  delta := new_credits - prev_credits;

  if delta <> 0 then
    insert into public.credit_ledger (user_id, kind, amount, source, metadata)
    values (
      target_user,
      case when delta > 0 then 'grant' else 'spend' end,
      abs(delta),
      'admin_set',
      jsonb_build_object(
        'admin_actor', actor_user,
        'previous_balance', prev_credits,
        'new_balance', new_credits,
        'reason', reason
      )
    );

    insert into public.credit_transactions (user_id, amount, reason)
    values (target_user, delta, 'admin_set');
    perform public._settle_credit_debt(target_user);  -- 246: what the account owes is paid once
  end if;

  update public.profiles p
    set credits = new_credits,
        updated_at = now()
    where p.id = target_user
    returning to_jsonb(p.*) into after_row;

  insert into public.admin_actions
    (actor_id, target_id, action, before_value, after_value, reason)
  values
    (
      actor_user,
      target_user,
      'admin_set_credits',
      jsonb_build_object('credits', prev_credits),
      jsonb_build_object('credits', new_credits, 'delta', delta, 'profile', after_row),
      reason
    );

  return jsonb_build_object('prev', prev_credits, 'next', new_credits, 'delta', delta);
end;
$$;

revoke all on function public.service_set_credits(uuid, uuid, integer, text) from public, anon, authenticated;
grant execute on function public.service_set_credits(uuid, uuid, integer, text) to service_role;

-- ── An automatic reload's claim: 178's body ─────────────────────────────────
create or replace function public.claim_auto_reload_attempt(
  p_user uuid,
  p_unit_amount_cents numeric,
  p_credits_per_unit int
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role text;
  v_settings public.credit_auto_reload_settings%rowtype;
  v_balance int;
  v_delta int;
  v_rate numeric;
  v_amount int;
  v_bucket text;
  v_spent int;
  v_id uuid;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'claim_auto_reload_attempt is service-role only (got: %)', caller_role;
  end if;

  -- Serialize against the deletion processor's profile-flag UPDATE. If deletion
  -- commits first the predicate below fails; if this lock wins, the claim
  -- legitimately commits before deletion and the processor waits.
  perform 1
    from public.profiles
   where id = p_user
   for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'account_inactive');
  end if;

  -- Missing profile is inactive by definition (057). This check precedes settings,
  -- balance, cap, and INSERT work, so no auto-reload attempt can be claimed after
  -- deletion/disable even if application state was checked just before the race.
  if not public.account_is_active(p_user) then
    return jsonb_build_object('ok', false, 'reason', 'account_inactive');
  end if;

  select * into v_settings
    from public.credit_auto_reload_settings
   where user_id = p_user
   for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'no_settings');
  end if;

  v_balance := public.get_credit_balance(p_user);

  if not v_settings.enabled then
    return jsonb_build_object(
      'ok', false,
      'reason', 'disabled',
      'below_threshold', (v_balance < v_settings.threshold_credits)
    );
  end if;

  if v_balance >= v_settings.threshold_credits then
    return jsonb_build_object('ok', false, 'reason', 'above_threshold');
  end if;

  v_delta := v_settings.target_credits - v_balance;
  if v_delta <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'no_delta');
  end if;

  if p_credits_per_unit is null or p_credits_per_unit <= 0
     or p_unit_amount_cents is null or p_unit_amount_cents <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'bad_rate');
  end if;
  v_rate := p_unit_amount_cents::numeric / p_credits_per_unit::numeric;
  v_amount := round(v_delta * v_rate)::int;
  if v_amount <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'no_amount');
  end if;

  v_bucket := to_char((now() at time zone 'utc'), 'YYYY-MM');

  if exists (
    select 1
      from public.credit_auto_reload_attempts
     where user_id = p_user
       and resolved_at is not null
       and resolved_at > now() - interval '10 minutes'
  ) then
    return jsonb_build_object('ok', false, 'reason', 'cooldown');
  end if;

  -- 246: an attempt left open does not hold the place for good. One that names no payment is closed after an hour, any
  -- other after the sweep's 72 hours (158); a payment that succeeds late still settles it (176).
  update public.credit_auto_reload_attempts
     set state = 'failed', failure_reason = 'expired', resolved_at = now()
   where user_id = p_user
     and state in ('pending', 'requires_action')
     and ((stripe_payment_intent_id is null and created_at < now() - interval '1 hour')
       or created_at < now() - interval '72 hours');

  select coalesce(sum(amount_cents), 0)
    into v_spent
    from public.credit_auto_reload_attempts
   where user_id = p_user
     and month_bucket = v_bucket
     and state in ('succeeded', 'pending', 'requires_action');
  if v_spent + v_amount > v_settings.monthly_cap_cents then
    return jsonb_build_object(
      'ok', false,
      'reason', 'cap',
      'below_threshold', true
    );
  end if;

  begin
    insert into public.credit_auto_reload_attempts (
      user_id, state, credits_delta, amount_cents, month_bucket
    ) values (
      p_user, 'pending', v_delta, v_amount, v_bucket
    )
    returning id into v_id;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'reason', 'open_attempt');
  end;

  return jsonb_build_object(
    'ok', true,
    'attempt_id', v_id,
    'credits_delta', v_delta,
    'amount_cents', v_amount
  );
end;
$$;

revoke all on function public.claim_auto_reload_attempt(uuid, numeric, int) from public, anon, authenticated;
grant execute on function public.claim_auto_reload_attempt(uuid, numeric, int) to service_role;

-- ── A redeem code's seat: 107's body ────────────────────────────────────────
create or replace function public.apply_redemption(p_session_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role text;
  v_id     uuid;
  v_code   text;
  v_user   uuid;
  v_kind   text;
  v_credit integer;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'apply_redemption is service-role only (got: %)', caller_role;
  end if;

  if coalesce(btrim(p_session_id), '') = '' then
    return jsonb_build_object('ok', false, 'reason', 'session_id_required');
  end if;

  -- ATOMIC CLAIM: reserved → applied exactly once per session; a redelivered
  -- checkout.session.completed finds no reserved row and no-ops.
  update public.redemptions
     set status = 'applied',
         applied_at = now()
   where stripe_session_id = p_session_id
     and status = 'reserved'
   returning id, code, user_id into v_id, v_code, v_user;

  -- 246: this same checkout's notice, heard again: the row it applied answers as it did. The credits are given once by
  -- the grant's own claim.
  if v_id is null then
    select id, code, user_id into v_id, v_code, v_user
      from public.redemptions
     where stripe_session_id = p_session_id
       and status = 'applied';
  end if;

  if v_id is null then
    return jsonb_build_object('ok', false, 'reason', 'no_reserved_redemption');
  end if;

  -- Joined so the webhook can grant credit-kind codes (via system_grant_credits)
  -- without a second round trip. free_month codes need no further DB action —
  -- the coupon already rode the checkout session.
  select kind, credit_amount into v_kind, v_credit
    from public.redeem_codes
    where code = v_code;

  return jsonb_build_object(
    'ok', true,
    'redemption_id', v_id,
    'code', v_code,
    'user_id', v_user,
    'kind', v_kind,
    'credit_amount', v_credit
  );
end;
$$;

revoke all on function public.apply_redemption(text) from public, anon, authenticated;
grant execute on function public.apply_redemption(text) to service_role;

-- ── A paid token's mark ─────────────────────────────────────────────────────
alter table public.dossier_purchases alter column settlement drop not null;

create or replace function public.purge_dossier_purchases(
  p_retention_seconds integer default 2592000   -- 30 days
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_deleted integer := 0;
  v_emptied integer := 0;
begin
  if p_retention_seconds is null or p_retention_seconds < 1 then
    p_retention_seconds := 2592000;
  end if;
  delete from public.dossier_purchases
    where created_at < now() - make_interval(secs => p_retention_seconds)
      and stripe_session_id is null;
  get diagnostics v_deleted = row_count;
  -- Paid: the row stays, and nothing of the settlement stays in it.
  update public.dossier_purchases
     set settlement = null, byte_size = null
    where created_at < now() - make_interval(secs => p_retention_seconds)
      and stripe_session_id is not null
      and settlement is not null;
  get diagnostics v_emptied = row_count;
  return v_deleted + v_emptied;
end;
$$;

revoke all on function public.purge_dossier_purchases(integer) from public, anon, authenticated;
grant execute on function public.purge_dossier_purchases(integer) to service_role;

comment on function public.purge_dossier_purchases(integer) is
  'Service-role-only nightly sweep of dossier_purchases (122, restated in 246): past the window an unpaid row is deleted, and a paid one is emptied of its settlement and kept as its checkout token''s mark. Answers how many rows it swept.';

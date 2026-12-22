-- ----------------------------------------------------------------------------
-- 246_notices_in_any_order.sql
--
-- THE PAYMENT SERVICE'S NOTICES IN ANY ORDER, the database's half (the second chair's order of 2026-12-22, under the
-- twenty-fifth chair). Joins after 245.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 245.
--
-- It restates system_clawback_credits(text, text) from 190, its last body, its grants as 212 left them. A returned or
-- disputed payment takes back every credit it gave, each grant once: a pack and a redeem code by the checkout's
-- session, an automatic reload by its payment, a month of a plan by its bill. Asked again, it takes back what was given
-- since and nothing twice. A grant that ends with its period gives back what is unspent of it from itself, and only what
-- was spent of it stands against the account: no other month's credits move.
--
-- It restates purge_dossier_purchases(integer) from 122, its last body, its grants as 212 left them. A PDF's checkout
-- token that was paid with keeps its row: after the window the settlement in it is taken out, and the row stays as a mark
-- with nothing of the settlement in it. A row that was not paid is deleted as before. dossier_purchases.settlement may be
-- null for it.
--
-- @rollback: restate system_clawback_credits from 190 and purge_dossier_purchases from 122; delete the rows of
-- dossier_purchases whose settlement is null, then set the column not null. Until then no data moves either way.
-- ----------------------------------------------------------------------------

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
    select g.id, g.amount, g.expires_at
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
  end loop;

  if v_amount = 0 then
    return jsonb_build_object('ok', false, 'reason', 'already_clawed_back');
  end if;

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

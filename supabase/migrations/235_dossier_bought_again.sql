-- ----------------------------------------------------------------------------
-- 235_dossier_bought_again.sql
--
-- A REFUNDED BUYER WHO BUYS AGAIN GETS WHAT THEY PAID FOR (MEND 1, unit (N); the twenty-fifth chair's order of 2026-12-22).
-- Written 2026-12-22.
--
-- APPLIED NOWHERE: the owner applies it by hand, after 234.
--
-- -- WHAT THIS DOES
--   public.grant_dossier_entitlement(uuid, uuid, text, text) is 108's body, its last, with added lines alone. A paid grant for
--   a buyer and a settlement whose row was taken back sets that row back to standing, with the new payment's reference and time.
--   Same signature, same search_path; `create or replace` keeps the grants as they stand (212: service_role alone).
--
-- -- WHY
--   108 keeps one row for each buyer and settlement, and a refund leaves the row, taken back. A second purchase met that row
--   and was declined: the buyer paid and held nothing.
--
-- -- WHAT THE OLDER PAYMENT LEAVES BEHIND
--   dossier_entitlements keeps no history. The older reference goes to the ledger that already holds refunded references
--   (single_dossier_purchases, 108), as refunded, with its time and buyer; so its own redelivery can never bring the right
--   back. The payment itself, its sum and its refund stand in money_events (157), which this does not touch.
--
-- -- WHAT THIS DOES NOT DO
--   A row that stands is left as it is, and a second payment against it still answers already_entitled, which the payment
--   service's handler logs as an error. The refund's own function (108) is not touched: it is keyed by the payment, so an older
--   payment's refund finds no row, and the new payment's does. No table, column, policy or grant is added or changed.
--
-- @rollback: apply 108's grant_dossier_entitlement again (108_dossier_entitlements.sql, section 3); a right given back in
-- between stands.
-- ----------------------------------------------------------------------------

set local lock_timeout = '5s';

create or replace function public.grant_dossier_entitlement(
  p_user uuid,
  p_save_id uuid,
  p_session_id text,
  p_source text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role text;
  v_source    text;
  v_owner     uuid;
  v_id        uuid;
  v_existing  uuid;
  v_prior     public.dossier_entitlements%rowtype;
begin
  -- In-body service-role assertion (024's system_grant_credits idiom): the GRANT
  -- posture below already restricts execution; this makes a future grant-posture
  -- regression fail loudly instead of minting a right.
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'grant_dossier_entitlement is service-role only (got: %)', caller_role;
  end if;

  if p_user is null then
    return jsonb_build_object('ok', false, 'reason', 'user_required');
  end if;
  if coalesce(btrim(p_session_id), '') = '' then
    -- The session id is the idempotency + clawback key — refuse a grant without one.
    return jsonb_build_object('ok', false, 'reason', 'session_id_required');
  end if;
  -- Default to 'purchase'; only the two known sources are accepted.
  v_source := coalesce(p_source, 'purchase');
  if v_source not in ('purchase', 'claim') then
    return jsonb_build_object('ok', false, 'reason', 'invalid_source');
  end if;

  -- "Save it first": the settlement must EXIST and belong to p_user. A missing or
  -- foreign save is refused before any row is written — the durable right can
  -- only attach to the buyer's own saved dossier.
  select user_id into v_owner from public.settlements where id = p_save_id;
  if v_owner is null or v_owner <> p_user then
    return jsonb_build_object('ok', false, 'reason', 'save_not_found');
  end if;

  -- IDEMPOTENT on stripe_session_id: a webhook redelivery of the same paid
  -- session finds the existing row and reports already_existed WITHOUT minting a
  -- second right. Checked first so a replay is a clean success, not a conflict.
  select id into v_existing
    from public.dossier_entitlements
    where stripe_session_id = btrim(p_session_id);
  if v_existing is not null then
    return jsonb_build_object('ok', true, 'already_existed', true, 'entitlement_id', v_existing);
  end if;

  -- A payment that was refunded grants nothing again (235): its own redelivery, after the settlement was bought anew, finds
  -- the reference the lines below set aside.
  if exists (
    select 1 from public.single_dossier_purchases
    where stripe_session_id = btrim(p_session_id) and status = 'refunded'
  ) then
    return jsonb_build_object('ok', false, 'reason', 'refunded');
  end if;

  -- BOUGHT AGAIN AFTER A REFUND (235): the row whose right was taken back stands again, by the new payment's reference and
  -- time. The older payment's reference is set aside first, as refunded. The row is locked, so of two payments one wins.
  select * into v_prior
    from public.dossier_entitlements
    where user_id = p_user and save_id = p_save_id and status = 'clawed_back'
    for update;
  if v_prior.id is not null then
    insert into public.single_dossier_purchases (stripe_session_id, buyer_email_lower, status, purchased_at, claimed_by)
      values (v_prior.stripe_session_id, '', 'refunded', v_prior.created_at, p_user)
      on conflict (stripe_session_id) do nothing;
    update public.dossier_entitlements
       set status = 'active', stripe_session_id = btrim(p_session_id), source = v_source,
           created_at = now(), clawed_back_at = null
     where id = v_prior.id;
    return jsonb_build_object('ok', true, 'already_existed', false, 'entitlement_id', v_prior.id);
  end if;

  -- Mint the durable right. The UNIQUE(user_id, save_id) catches an already-held
  -- settlement (a different session for a save the user is already entitled to);
  -- the UNIQUE(stripe_session_id) is the concurrent-replay backstop.
  insert into public.dossier_entitlements (user_id, save_id, stripe_session_id, source)
    values (p_user, p_save_id, btrim(p_session_id), v_source)
    returning id into v_id;

  return jsonb_build_object('ok', true, 'already_existed', false, 'entitlement_id', v_id);
exception
  when unique_violation then
    -- Distinguish the two unique constraints so the caller gets a truthful reason.
    -- A (user, save) collision means the user already holds a right on this
    -- settlement (via a DIFFERENT session); a session collision is a concurrent
    -- replay of THIS session that raced past the pre-check.
    if exists (
      select 1 from public.dossier_entitlements
      where user_id = p_user and save_id = p_save_id
    ) and not exists (
      select 1 from public.dossier_entitlements
      where stripe_session_id = btrim(p_session_id)
    ) then
      return jsonb_build_object('ok', false, 'reason', 'already_entitled');
    end if;
    -- Concurrent same-session replay: resolve to the existing row, report success.
    select id into v_existing
      from public.dossier_entitlements
      where stripe_session_id = btrim(p_session_id);
    return jsonb_build_object('ok', true, 'already_existed', true, 'entitlement_id', v_existing);
end;
$$;

comment on function public.grant_dossier_entitlement(uuid, uuid, text, text) is
  'Webhook-only durable single-dossier grant. Validates the save exists AND belongs to p_user ("save it first"), then mints the entitlement idempotently on stripe_session_id (a redelivery reports already_existed). A right that was taken back stands again by the new payment (235); a refunded payment grants nothing again (refunded). A (user,save) collision with a standing right returns already_entitled; a foreign/unknown save returns save_not_found.';

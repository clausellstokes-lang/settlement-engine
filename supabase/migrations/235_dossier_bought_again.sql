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
--   public.clawback_dossier_entitlement(text) is 108's body with added lines alone: a refund that comes before its grant writes
--   the payment's reference as refunded, and the grant refuses such a one. Grant and refund of one payment take one lock, so
--   whichever comes second ends with no right standing for refunded money.
--   public.claim_dossier_purchase_by_session(text, uuid, uuid) is 109's body with added lines alone: a purchase made without an
--   account, claimed onto a settlement whose right was taken back, sets the row back to standing in the same way.
--   Same signatures, same search_path; `create or replace` keeps the grants as they stand (212: service_role alone).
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
--   service's handler logs as an error; a claim against it keeps its voucher (109). A refund is keyed by the payment, so
--   an older payment's finds no standing row, and the new payment's does. The refund's function is asked for every refunded
--   charge, whatever was sold, so the ledger also holds the references of other refunded sales; no reader counts them. No
--   table, column, policy or grant is added or changed.
--
-- @rollback: apply 108's grant_dossier_entitlement and clawback_dossier_entitlement again (108_dossier_entitlements.sql,
-- sections 3 and 4) and 109's claim_dossier_purchase_by_session; a right given back in between stands.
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
  -- A payment's grant and its refund never run at the same moment (235): the second waits, then sees what the first left.
  perform pg_advisory_xact_lock(hashtextextended('dossier:' || btrim(p_session_id), 0));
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

create or replace function public.clawback_dossier_entitlement(p_session_id text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role text;
  v_id     uuid;
  v_user   uuid;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'clawback_dossier_entitlement is service-role only (got: %)', caller_role;
  end if;

  if coalesce(btrim(p_session_id), '') = '' then
    return jsonb_build_object('ok', false, 'reason', 'session_id_required');
  end if;

  -- A payment's grant and its refund never run at the same moment (235): the second waits, then sees what the first left.
  perform pg_advisory_xact_lock(hashtextextended('dossier:' || btrim(p_session_id), 0));

  -- Poison the voucher FIRST and UNCONDITIONALLY: a refunded purchase can never
  -- be claimed, whether or not a durable right was ever minted (the anonymous-
  -- refund case, where the buyer never signed up so no entitlement exists). This
  -- closes the refund→claim race permanently — a claim after this point finds a
  -- 'refunded' row and is denied. Idempotent: a redelivered refund re-writes the
  -- same terminal status.
  update public.single_dossier_purchases
     set status = 'refunded'
   where stripe_session_id = btrim(p_session_id)
     and status <> 'refunded';

  -- ATOMIC CLAIM (the 024 idiom): exactly one caller flips active → clawed_back.
  -- A redelivered refund event — or a concurrent duplicate — finds status <>
  -- 'active', claims no row, and no-ops.
  update public.dossier_entitlements
     set status = 'clawed_back',
         clawed_back_at = now()
   where stripe_session_id = btrim(p_session_id)
     and status = 'active'
   returning id, user_id into v_id, v_user;

  if v_id is null then
    -- A REFUND THAT COMES FIRST LEAVES ITS MARK (235): neither a voucher nor a right carries this payment yet, so its
    -- reference is written as refunded, and the grant or the record that comes after finds it.
    if not exists (select 1 from public.dossier_entitlements where stripe_session_id = btrim(p_session_id)) then
      insert into public.single_dossier_purchases (stripe_session_id, buyer_email_lower, status)
        values (btrim(p_session_id), '', 'refunded')
        on conflict (stripe_session_id) do nothing;
    end if;
    -- No active entitlement to reverse. The purchase row (if any) is already
    -- flipped to 'refunded' above, so the anonymous-refund case is fully handled
    -- — report success with a null entitlement id so the webhook does not retry.
    return jsonb_build_object('ok', true, 'entitlement_id', null);
  end if;

  return jsonb_build_object('ok', true, 'entitlement_id', v_id, 'user_id', v_user);
end;
$$;

create or replace function public.claim_dossier_purchase_by_session(
  p_session_id text,
  p_user uuid,
  p_save_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role text;
  v_purchase  public.single_dossier_purchases%rowtype;
  v_owner     uuid;
  v_claimed   text;
  v_id        uuid;
  v_prior     public.dossier_entitlements%rowtype;
begin
  caller_role := coalesce(current_setting('request.jwt.claim.role', true), auth.role());
  if caller_role <> 'service_role' then
    raise exception 'claim_dossier_purchase_by_session is service-role only (got: %)', caller_role;
  end if;

  if p_user is null then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  if coalesce(btrim(p_session_id), '') = '' then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  select * into v_purchase
    from public.single_dossier_purchases
    where stripe_session_id = btrim(p_session_id);
  if v_purchase.stripe_session_id is null then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  if v_purchase.status = 'refunded' then
    return jsonb_build_object('ok', false, 'reason', 'refunded');
  end if;
  if v_purchase.status = 'claimed' then
    return jsonb_build_object('ok', false, 'reason', 'already_claimed');
  end if;

  -- "Save it first": the voucher binds only to a settlement p_user owns.
  select user_id into v_owner from public.settlements where id = p_save_id;
  if v_owner is null or v_owner <> p_user then
    return jsonb_build_object('ok', false, 'reason', 'save_not_found');
  end if;

  -- BOUGHT AGAIN AFTER A REFUND (235), as the grant above: the row whose right was taken back stands again, by the voucher's
  -- reference and time; the older payment's reference is set aside as refunded; the voucher is claimed with it. The row is
  -- locked, so of two claims one wins, and the other finds a right that stands (GUARD 1) with its voucher whole.
  select * into v_prior
    from public.dossier_entitlements
    where user_id = p_user and save_id = p_save_id and status = 'clawed_back'
    for update;
  if v_prior.id is not null then
    update public.single_dossier_purchases
       set status = 'claimed', claimed_by = p_user, claimed_at = now()
     where stripe_session_id = v_purchase.stripe_session_id
       and status = 'unclaimed'
     returning stripe_session_id into v_claimed;
    if v_claimed is null then
      return jsonb_build_object('ok', false, 'reason', 'already_claimed');
    end if;
    insert into public.single_dossier_purchases (stripe_session_id, buyer_email_lower, status, purchased_at, claimed_by)
      values (v_prior.stripe_session_id, '', 'refunded', v_prior.created_at, p_user)
      on conflict (stripe_session_id) do nothing;
    update public.dossier_entitlements
       set status = 'active', stripe_session_id = v_purchase.stripe_session_id, source = 'claim',
           created_at = now(), clawed_back_at = null
     where id = v_prior.id;
    return jsonb_build_object('ok', true, 'entitlement_id', v_prior.id);
  end if;

  -- GUARD 1 (check-before-consume): if the save already carries a durable right for this
  -- user, the voucher can mint nothing (the (user_id, save_id) unique index), so do NOT
  -- burn it — leave it 'unclaimed' so it stays spendable on another settlement.
  if exists (
    select 1 from public.dossier_entitlements
    where user_id = p_user and save_id = p_save_id
  ) then
    return jsonb_build_object('ok', false, 'reason', 'already_entitled');
  end if;

  -- ATOMIC CLAIM #1: flip unclaimed → claimed exactly once.
  update public.single_dossier_purchases
     set status = 'claimed',
         claimed_by = p_user,
         claimed_at = now()
   where stripe_session_id = v_purchase.stripe_session_id
     and status = 'unclaimed'
   returning stripe_session_id into v_claimed;

  if v_claimed is null then
    return jsonb_build_object('ok', false, 'reason', 'already_claimed');
  end if;

  -- ATOMIC CLAIM #2 (same transaction): mint the durable right.
  begin
    insert into public.dossier_entitlements (user_id, save_id, stripe_session_id, source)
      values (p_user, p_save_id, v_purchase.stripe_session_id, 'claim')
      returning id into v_id;
  exception
    when unique_violation then
      if exists (
        select 1 from public.dossier_entitlements
        where user_id = p_user and save_id = p_save_id
      ) and not exists (
        select 1 from public.dossier_entitlements
        where stripe_session_id = v_purchase.stripe_session_id
      ) then
        -- GUARD 2 (restore-in-race): a concurrent claim minted the (user, save) right
        -- between GUARD 1 and here, so CLAIM #1 burned THIS voucher for nothing. Restore
        -- it to 'unclaimed' (this txn owns the just-set 'claimed' row, so no one else can
        -- see it yet) so the paid voucher stays spendable on another settlement.
        update public.single_dossier_purchases
           set status = 'unclaimed', claimed_by = null, claimed_at = null
         where stripe_session_id = v_purchase.stripe_session_id
           and status = 'claimed'
           and claimed_by = p_user;
        return jsonb_build_object('ok', false, 'reason', 'already_entitled');
      end if;
      return jsonb_build_object('ok', false, 'reason', 'already_claimed');
  end;

  return jsonb_build_object('ok', true, 'entitlement_id', v_id);
end;
$$;

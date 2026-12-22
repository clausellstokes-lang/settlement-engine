-- ----------------------------------------------------------------------------
-- 238_requests_and_tickets.sql
--
-- THE DAY, THE STATE AND THE NUMBER OF AN ACCOUNT'S REQUESTS ARE THE SERVER'S OWN; A TICKET IS HELD TO THE SAME LIMITS ON EVERY ROAD;
-- A CLOSED ACCOUNT'S USAGE RECORD GOES WITH THE ACCOUNT
-- (the twenty-fifth chair's order of 2026-12-22). Joins after 237.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 237.
--
-- FOR THE OWNER WHO APPLIES IT: This file also erases the usage record of accounts deleted before it, for good. What it will erase can be
-- counted first; this reads and changes nothing:
--   with gone as (select l.actor_id from public.profiles p join public.analytics_identity_links l on l.user_id = p.id where p.deleted_at is not null)
--   select (select count(*) from public.profiles where deleted_at is not null) as deleted_accounts,
--          (select count(*) from gone) as of_them_with_a_usage_record,
--          (select count(*) from public.analytics_events where actor_id in (select actor_id from gone))
--          + (select count(*) from public.edit_events where actor_id in (select actor_id from gone))
--          + (select count(*) from public.settlement_snapshots where actor_id in (select actor_id from gone))
--          + (select count(*) from public.world_pulse_effects where actor_id in (select actor_id from gone))
--          + (select count(*) from public.analytics_device_links where actor_id in (select actor_id from gone))
--          + (select count(*) from gone) as rows_to_erase;
--
-- It restates process_account_deletions(uuid, integer, integer) and mark_account_deletion_auth_revoked(uuid, uuid) from 175,
-- purge_analytics_for_user(uuid) from 036 and support_ticket_assign_number() from 213, their last bodies.
--
-- @rollback: drop trigger trg_deletion_request_guard on public.deletion_requests; drop function public._deletion_request_guard();
--   restate process_account_deletions and mark_account_deletion_auth_revoked from 175, purge_analytics_for_user from 036 and
--   support_ticket_assign_number from 213. Rows that were ended or dated stay as they are, and
--   what was erased does not come back.
-- ----------------------------------------------------------------------------

-- -- 1. the day, the state and the number of an account's requests are the server's own -------------------
create or replace function public._deletion_request_guard()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  if auth.uid() is null or new.user_id is distinct from auth.uid() then
    raise exception 'An account asks for its own deletion alone.' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('deletion_request:' || new.user_id::text, 0));
  if exists (select 1 from public.deletion_requests d where d.user_id = new.user_id and d.status in ('requested', 'processing')) then
    return null; -- asked already: that request stands
  end if;
  new.status := 'requested';
  new.requested_at := now();
  new.created_at := now();
  new.processed_by := null;
  new.processed_at := null;
  new.email := left(new.email, 320);
  return new;
end;
$$;
revoke all on function public._deletion_request_guard() from public, anon, authenticated;

drop trigger if exists trg_deletion_request_guard on public.deletion_requests;
create trigger trg_deletion_request_guard
  before insert on public.deletion_requests
  for each row execute function public._deletion_request_guard();

update public.deletion_requests set requested_at = now() where status = 'requested' and requested_at > now();

-- -- 2. the same, in 175's body ---------------------------------------------------------------------------
create or replace function public.process_account_deletions(
  p_actor       uuid default null,
  p_grace_days  int  default 7,
  p_limit       int  default 100
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r            record;
  v_grace      int;
  v_limit      int;
  v_cutoff     timestamptz;
  v_email      text;
  v_dname      text;
  v_before     jsonb;
  v_queued     int := 0;
  v_ids        uuid[] := array[]::uuid[];
begin
  if p_actor is not null
     and not public.has_role(p_actor, array['admin', 'developer']) then
    raise exception 'not authorized: processing deletions requires admin or developer';
  end if;

  v_grace  := greatest(0, least(coalesce(p_grace_days, 7), 365));
  v_limit  := greatest(1, least(coalesce(p_limit, 100), 1000));
  v_cutoff := now() - make_interval(days => v_grace);

  -- A queue row and the anonymisation are one transaction. SKIP LOCKED permits
  -- cron/manual overlap without duplicate work; the request-id UNIQUE constraint
  -- is the final idempotency boundary.
  for r in
    select dr.id, dr.user_id
      from public.deletion_requests dr
      where dr.status = 'requested'
        and dr.user_id is not null
        and dr.requested_at <= v_cutoff
        and dr.id in (select distinct on (o.user_id) o.id -- 238
                        from public.deletion_requests o
                       where o.status = 'requested' and o.user_id is not null
                       order by o.user_id, o.requested_at, o.id)
        and not exists (select 1 from public.account_deletion_cleanup_jobs j join public.profiles p on p.id = j.user_id -- 238
                         where j.user_id = dr.user_id and p.deleted_at is not null)
      order by dr.requested_at asc, dr.id asc
      limit v_limit
      for update skip locked
  loop
    v_email := null;
    v_dname := null;
    if r.user_id is not null then
      select email, display_name into v_email, v_dname
        from public.profiles where id = r.user_id for update;
    end if;
    v_before := jsonb_build_object(
      'email_masked', public.mask_email(v_email),
      'had_display_name', (v_dname is not null)
    );

    if r.user_id is not null then
      update public.profiles
         set display_name = null,
             email        = null,
             deleted_at   = coalesce(deleted_at, now()),
             disabled_at  = coalesce(disabled_at, now()),
             updated_at   = now()
       where id = r.user_id;
      perform public.purge_analytics_for_user(r.user_id); -- 238
    end if;

    update public.deletion_requests
       set status       = 'processing',
           processed_by = p_actor,
           processed_at = now(),
           email        = null
     where id = r.id;

    insert into public.account_deletion_cleanup_jobs (
      deletion_request_id, user_id, audit_before, audit_actor_id
    ) values (
      r.id, r.user_id, v_before, p_actor
    )
    on conflict (deletion_request_id) do nothing;
    v_queued := v_queued + 1;
    v_ids := array_append(v_ids, r.id);
  end loop;

  -- 238
  update public.deletion_requests d
     set status       = 'cancelled',
         processed_by = p_actor,
         processed_at = now(),
         email        = null
   where d.status = 'requested'
     and exists (select 1 from public.account_deletion_cleanup_jobs j join public.profiles p on p.id = j.user_id
                  where j.user_id = d.user_id and p.deleted_at is not null);

  return jsonb_build_object(
    'processed', v_queued,
    'queued', v_queued,
    'ids', v_ids,
    'cutoff', v_cutoff,
    'grace_days', v_grace
  );
end;
$$;
revoke all on function public.process_account_deletions(uuid, int, int) from public, anon, authenticated;
grant execute on function public.process_account_deletions(uuid, int, int) to service_role;

-- -- 3. a closed account's usage record goes with the account: 036's body and 175's -----------------------
create or replace function public.purge_analytics_for_user(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_actor uuid;
  v_events integer := 0;
  v_edits  integer := 0;
begin
  select actor_id into v_actor from public.analytics_identity_links where user_id = p_user_id;
  if v_actor is null then
    return jsonb_build_object('events', 0, 'edits', 0, 'note', 'no actor mapping');
  end if;
  delete from public.analytics_events where actor_id = v_actor;
  get diagnostics v_events = row_count;
  delete from public.edit_events where actor_id = v_actor;
  get diagnostics v_edits = row_count;
  -- settlement_snapshots (037) are scrubbed there if present; soft no-op if absent.
  begin
    execute 'delete from public.settlement_snapshots where actor_id = $1' using v_actor;
  exception when undefined_table then null;
  end;
  delete from public.world_pulse_effects where actor_id = v_actor; -- 238
  delete from public.analytics_device_links where actor_id = v_actor;
  delete from public.analytics_identity_links where user_id = p_user_id;
  return jsonb_build_object('events', v_events, 'edits', v_edits, 'actor', v_actor);
end;
$$;
revoke all on function public.purge_analytics_for_user(uuid) from public, anon, authenticated;
grant execute on function public.purge_analytics_for_user(uuid) to service_role;

create or replace function public.mark_account_deletion_auth_revoked(
  p_job_id uuid,
  p_lease_token uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_updated uuid;
  v_user uuid;
begin
  update public.account_deletion_cleanup_jobs
     set auth_revoked_at = coalesce(auth_revoked_at, now()),
         updated_at = now()
   where id = p_job_id
     and status = 'processing'
     and lease_token = p_lease_token
  returning id, user_id into v_updated, v_user;
  -- 238: the same, for what came in between
  if v_updated is not null and v_user is not null then
    perform public.purge_analytics_for_user(v_user);
  end if;
  return v_updated is not null;
end;
$$;
revoke all on function public.mark_account_deletion_auth_revoked(uuid, uuid) from public, anon, authenticated;
grant execute on function public.mark_account_deletion_auth_revoked(uuid, uuid) to service_role;

-- the accounts deleted before this file, once
do $$
begin
  perform public.purge_analytics_for_user(p.id) from public.profiles p where p.deleted_at is not null;
end $$;

-- -- 4. a ticket is held to the same limits on every road: 213's body --------------------------------------
create or replace function public.support_ticket_assign_number()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.user_id is null or new.user_id is distinct from auth.uid()
       or new.status is distinct from 'new' or new.priority is distinct from 'normal'
       or new.assignee is not null or new.linked_faq is not null or new.operator_message_id is not null then
      raise exception 'A new ticket is filed by its own author, and its status, priority, assignee and linked FAQ are set by staff.'
        using errcode = '42501';
    end if;
    -- 238: the limits of account-actions' create_ticket
    if not public.account_is_active(new.user_id) then
      raise exception 'account is not active' using errcode = '42501';
    end if;
    if char_length(new.subject) > 200 or char_length(new.message) > 10000 or char_length(new.email) > 320
       or pg_column_size(new.metadata) > 4096
       or greatest(char_length(new.payment_ref), char_length(new.pdf_ref), char_length(new.generation_ref), char_length(new.gallery_ref)) > 300 then
      raise exception 'This message is too long.' using errcode = '22001';
    end if;
    perform pg_advisory_xact_lock(hashtextextended('support_write:' || new.user_id::text, 0));
    if (select count(*) from public.support_messages m
         where m.user_id = new.user_id and m.created_at > now() - interval '1 hour') >= 20 then
      raise exception 'Too many support messages just now. Please wait a little while and try again.' using errcode = 'P0001';
    end if;
    new.created_at := now();
    new.ticket_number := public.format_ticket_number(nextval('public.support_ticket_seq'));
  elsif new.ticket_number is null then
    new.ticket_number := public.format_ticket_number(nextval('public.support_ticket_seq'));
  end if;
  new.updated_at := now();
  return new;
end;
$$;

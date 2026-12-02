-- ────────────────────────────────────────────────────────────────────────────
-- 212_close_staff_comment_seat_bucket_paths.sql — five closures for point 130 (the fourteenth
-- chair's SEC-BUILD, 2026-12-01). Every statement is guarded by the existence of what it names,
-- or idempotent by its own form, so the file is safe to run twice.
--
-- WHAT
--   PART 1  set_featured, set_featured_map and set_curated (011, 168) are re-stated with their
--           staff test made NULL-safe: a caller with no profile role is refused by the function
--           itself. Execute is revoked from public and anon; authenticated keeps it (staff call
--           them signed in, from the browser).
--   PART 2  public.gallery_comments: the author's direct UPDATE rule ("Users can soft delete their
--           own gallery comments", 019, re-made in 059) and the direct INSERT rule ("Users can comment
--           on public settlements", 019, re-made in 059) are removed. Comments are written through
--           add_gallery_comment and delete_gallery_comment (definer), as the pages already do.
--   PART 3  public.founder_seats: the holder's direct UPDATE rule ("Holder updates own founder
--           seat", 137) is removed. The holder writes through set_founder_display_optin (definer);
--           the server writes as the service role.
--   PART 4  storage.objects: the SELECT rules of the three image buckets (gallery-images 028,
--           map-backdrops 044, avatars 195) are replaced by rules scoped to the bucket AND the
--           caller's own folder. The buckets stay public: their files are still served at their
--           public URLs by the storage server, which does not read these rules.
--   PART 5  public.ai_request_claims (119) gains request_fingerprint; claim_ai_request takes it as
--           a fourth argument, stores it with the claim, and reports on a repeat whether the
--           fingerprints match (same_request). The three-argument form is replaced (a second
--           overload would make the named-argument call ambiguous). generate-narrative refuses
--           every repeat of a claimed key; see its index.ts.
--   PART 6  public.support_messages: the direct INSERT rule ("Users create support messages", 002)
--           also requires a new ticket's defaults in the columns staff own (status 'new', priority
--           'normal', no assignee, no linked FAQ); and support_ticket_assign_number (055) mints the
--           ticket number for every direct insert by anon or authenticated (the service role and
--           definer writers keep a number they supply).
--
-- Pinned by: tests/security/migration212AccessClosures.pglite.test.js (parts 1 to 4, each shown
--   before and after on the hosted-default chain, with its legitimate road),
--   tests/security/aiRequestIdempotency.pglite.test.js (part 5), and the register
--   tests/security/functionGrantClasses.js with tests/security/hostedDefaultGrants.pglite.test.js.
-- @rollback: a tightening, NOT auto-scripted (the rollback runbook: a security tightening is
--   reversed by hand, eyes open).
--   PART 1: grant execute on function public.set_featured(uuid,boolean,integer) to anon;
--           (the same for set_featured_map and set_curated); the NULL-safe test may stay.
--   PART 2: re-run 059's two create policy statements ("Users can soft delete their own gallery
--           comments", "Users can comment on public settlements").
--   PART 3: re-run 137's create policy "Holder updates own founder seat".
--   PART 4: drop the three "... read own folder" policies and re-run the three "... publicly
--           readable" policies of 028, 044 and 195.
--   PART 5: drop function public.claim_ai_request(uuid,text,integer,text); re-run 119's
--           claim_ai_request; the column may stay (nothing else reads it).
--   PART 6: re-run 002's create policy "Users create support messages" (after dropping this one)
--           and 055's support_ticket_assign_number.
-- ────────────────────────────────────────────────────────────────────────────

-- ════ PART 1: the featuring and curating functions ════
-- Each body is the last definition's (168 for the two featuring functions, 011 for curation), with
-- ONE change: `caller_role is null or caller_role not in (...)`. search_path gains pg_temp LAST.
create or replace function public.set_featured(
  target_id   uuid,
  featured    boolean,
  sort_order  integer default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role text;
  before_state jsonb;
begin
  select role into caller_role from public.profiles where id = auth.uid();
  if caller_role is null or caller_role not in ('developer', 'admin') then
    raise exception 'Only admins can change featured status';
  end if;

  select jsonb_build_object('is_featured', is_featured, 'featured_order', featured_order, 'name', name)
    into before_state from public.settlements where id = target_id;
  if before_state is null then raise exception 'Settlement not found'; end if;

  if featured then
    update public.settlements set is_featured = true, featured_order = sort_order
      where id = target_id and is_public = true;
    if not found then raise exception 'Cannot feature a non-public settlement. Publish it first.'; end if;
  else
    update public.settlements set is_featured = false, featured_order = null where id = target_id;
  end if;

  perform public._audit_action(
    auth.uid(), null,
    case when featured then 'gallery_feature' else 'gallery_unfeature' end,
    before_state || jsonb_build_object('settlement_id', target_id),
    jsonb_build_object('settlement_id', target_id, 'is_featured', featured, 'featured_order', sort_order),
    null
  );
end;
$$;

create or replace function public.set_featured_map(
  target_id   uuid,
  featured    boolean,
  sort_order  integer default null
)
returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  caller_role text;
  before_state jsonb;
begin
  select role into caller_role from public.profiles where id = auth.uid();
  if caller_role is null or caller_role not in ('developer', 'admin') then
    raise exception 'Only admins can change featured status';
  end if;

  select jsonb_build_object('is_featured', is_featured, 'featured_order', featured_order, 'name', name)
    into before_state from public.saved_maps where id = target_id;
  if before_state is null then raise exception 'Map not found'; end if;

  if featured then
    update public.saved_maps set is_featured = true, featured_order = sort_order
      where id = target_id and is_public = true;
    if not found then raise exception 'Cannot feature a non-public map. Publish it first.'; end if;
  else
    update public.saved_maps set is_featured = false, featured_order = null where id = target_id;
  end if;

  perform public._audit_action(
    auth.uid(), null,
    case when featured then 'gallery_feature_map' else 'gallery_unfeature_map' end,
    before_state || jsonb_build_object('map_id', target_id),
    jsonb_build_object('map_id', target_id, 'is_featured', featured, 'featured_order', sort_order),
    null
  );
end;
$$;

create or replace function public.set_curated(
  target_id   uuid,
  curated     boolean,
  sort_order  integer default null
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  caller_role text;
  before_state jsonb;
begin
  -- Gate: only developer / admin roles can curate; a caller with no role is refused.
  select role into caller_role
    from public.profiles
    where id = auth.uid();

  if caller_role is null or caller_role not in ('developer', 'admin') then
    raise exception 'Only admins can change curation status';
  end if;

  -- Capture before-state for the audit log.
  select jsonb_build_object(
    'is_curated', is_curated,
    'curated_order', curated_order,
    'name', name
  ) into before_state
    from public.settlements
    where id = target_id;

  if before_state is null then
    raise exception 'Settlement not found';
  end if;

  -- Apply the change. If marking as curated, the row must also be public.
  if curated then
    update public.settlements
      set is_curated    = true,
          curated_order = sort_order
      where id = target_id and is_public = true;
    if not found then
      raise exception 'Cannot curate a non-public settlement. Publish it first.';
    end if;
  else
    update public.settlements
      set is_curated    = false,
          curated_order = null
      where id = target_id;
  end if;

  -- Audit log entry (011's form: the settlement context rides in the payloads).
  perform public._audit_action(
    auth.uid(),
    null,
    case when curated then 'gallery_curate' else 'gallery_uncurate' end,
    before_state || jsonb_build_object('settlement_id', target_id),
    jsonb_build_object(
      'settlement_id', target_id,
      'is_curated',    curated,
      'curated_order', sort_order
    ),
    null
  );
end;
$$;

do $$ begin if to_regprocedure('public.set_featured(uuid,boolean,integer)') is not null then revoke execute on function public.set_featured(uuid,boolean,integer) from public, anon; grant execute on function public.set_featured(uuid,boolean,integer) to authenticated; end if; end $$;
do $$ begin if to_regprocedure('public.set_featured_map(uuid,boolean,integer)') is not null then revoke execute on function public.set_featured_map(uuid,boolean,integer) from public, anon; grant execute on function public.set_featured_map(uuid,boolean,integer) to authenticated; end if; end $$;
do $$ begin if to_regprocedure('public.set_curated(uuid,boolean,integer)') is not null then revoke execute on function public.set_curated(uuid,boolean,integer) from public, anon; grant execute on function public.set_curated(uuid,boolean,integer) to authenticated; end if; end $$;

-- ════ PART 2: gallery_comments, the author's direct update rule is removed ════
do $$ begin if to_regclass('public.gallery_comments') is not null then drop policy if exists "Users can soft delete their own gallery comments" on public.gallery_comments; end if; end $$;
do $$ begin if to_regclass('public.gallery_comments') is not null then drop policy if exists "Users can comment on public settlements" on public.gallery_comments; end if; end $$;

-- ════ PART 3: founder_seats, the holder's direct update rule is removed ════
do $$ begin if to_regclass('public.founder_seats') is not null then drop policy if exists "Holder updates own founder seat" on public.founder_seats; end if; end $$;

-- ════ PART 4: storage.objects, each image bucket's read rule is scoped to the caller's own folder ════
do $$ begin if to_regclass('storage.objects') is not null then
  drop policy if exists "gallery images are publicly readable" on storage.objects;
  drop policy if exists "gallery images: owner reads own folder" on storage.objects;
  create policy "gallery images: owner reads own folder" on storage.objects for select
    using (bucket_id = 'gallery-images' and (storage.foldername(name))[1] = auth.uid()::text);
end if; end $$;
do $$ begin if to_regclass('storage.objects') is not null then
  drop policy if exists "map backdrops are publicly readable" on storage.objects;
  drop policy if exists "map backdrops: owner reads own folder" on storage.objects;
  create policy "map backdrops: owner reads own folder" on storage.objects for select
    using (bucket_id = 'map-backdrops' and (storage.foldername(name))[1] = auth.uid()::text);
end if; end $$;
do $$ begin if to_regclass('storage.objects') is not null then
  drop policy if exists "Avatar images are publicly readable" on storage.objects;
  drop policy if exists "avatars: owner reads own folder" on storage.objects;
  create policy "avatars: owner reads own folder" on storage.objects for select
    using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
end if; end $$;

-- ════ PART 5: the AI request claim stores a fingerprint of the request ════
alter table public.ai_request_claims add column if not exists request_fingerprint text;

comment on column public.ai_request_claims.request_fingerprint is
  'A hash of the request the first claim was made for (generate-narrative: type, settlement and guidance). A repeat of the key reports whether its own fingerprint matches (same_request). NULL for a claim made without one.';

drop function if exists public.claim_ai_request(uuid, text, integer);

-- 119's body, with the fingerprint stored on the first claim and compared on a repeat.
create or replace function public.claim_ai_request(
  p_user uuid,
  p_key text,
  p_ttl_seconds integer default 180,
  p_fingerprint text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ttl         integer;
  v_inserted    integer := 0;
  v_spend_id    uuid;
  v_fingerprint text;
begin
  if p_user is null or p_key is null or length(p_key) = 0 then
    return jsonb_build_object('duplicate', false);
  end if;

  v_ttl := greatest(coalesce(p_ttl_seconds, 180), 0);

  delete from public.ai_request_claims
    where user_id = p_user
      and request_key = p_key
      and created_at < now() - make_interval(secs => v_ttl);

  insert into public.ai_request_claims (user_id, request_key, request_fingerprint)
    values (p_user, p_key, p_fingerprint)
    on conflict (user_id, request_key) do nothing;
  get diagnostics v_inserted = row_count;

  if v_inserted > 0 then
    return jsonb_build_object('duplicate', false);
  end if;

  select spend_id, request_fingerprint into v_spend_id, v_fingerprint
    from public.ai_request_claims
    where user_id = p_user and request_key = p_key;

  return jsonb_build_object(
    'duplicate', true,
    'spend_id', v_spend_id,
    'same_request', p_fingerprint is not null and v_fingerprint is not null and v_fingerprint = p_fingerprint
  );
end;
$$;

revoke all on function public.claim_ai_request(uuid, text, integer, text) from public, anon, authenticated;
grant execute on function public.claim_ai_request(uuid, text, integer, text) to service_role;

comment on function public.claim_ai_request(uuid, text, integer, text) is
  'Atomically claim a logical AI request (119, 212): prunes a stale (> p_ttl_seconds) row for (p_user,p_key), then INSERT ... ON CONFLICT DO NOTHING, storing p_fingerprint. Returns {duplicate:false} for the winner, or {duplicate:true, spend_id, same_request} for a repeat within the TTL (same_request: both fingerprints present and equal). Service-role only.';

-- ════ PART 6: support_messages, a new ticket's staff-owned columns ════
-- The user UPDATE rule (055, "Users update own support ticket") already holds status, priority, assignee,
-- ticket_number, linked_faq and user_id; the INSERT rule now requires a new ticket's defaults in the first
-- four of them that a rule can check (user_id stays the caller's own). ticket_number is minted by the
-- trigger, which runs before the rule's check sees the row: so the trigger mints for every direct insert
-- by anon or authenticated.
do $$ begin if to_regclass('public.support_messages') is not null then
  drop policy if exists "Users create support messages" on public.support_messages;
  create policy "Users create support messages" on public.support_messages
    for insert
    with check (
      auth.uid() = user_id
      and status = 'new'
      and priority = 'normal'
      and assignee is null
      and linked_faq is null
    );
end if; end $$;

-- 055's body, with the ticket number minted for every direct insert by anon or authenticated.
create or replace function public.support_ticket_assign_number()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.ticket_number is null or current_user in ('anon', 'authenticated') then
    new.ticket_number := public.format_ticket_number(nextval('public.support_ticket_seq'));
  end if;
  new.updated_at := now();
  return new;
end;
$$;


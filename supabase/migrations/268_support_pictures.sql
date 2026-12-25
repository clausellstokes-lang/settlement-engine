-- ----------------------------------------------------------------------------
-- 268_support_pictures.sql
--
-- A MESSAGE TO SUPPORT CAN CARRY PICTURES (the owner's order of 2026-12-25): up to four, sent whole with the message. Joins after 267.
--
-- WRITTEN 2026-12-25, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   1. The bucket support-pictures: private, JPEG alone, 3 MB a file (the page makes every picture anew as a JPEG before it is sent).
--   2. public.support_pictures: one row is one picture of one message: its file's name (the key), the ticket, the reply where it came with one,
--      its place 1 to 4 and whose it is. `message_id` is the reply's id, or the ticket's own for its opening words, as list_ticket_thread names them.
--   3. One rule on storage.objects: an active account may add a file to its own folder of the bucket, 24 in a day, and none once the
--      day's files have reached 36 MB.
--   4. The three roads a message with pictures takes, each one transaction: send_support_message (the Support page),
--      create_ticket_with_pictures and post_ticket_reply_with_pictures (account-actions). Each writes the message by the road that stands
--      (002's insert under 238's limits; create_ticket and post_ticket_reply as they are) and then its pictures. No function is stated again.
--   5. list_support_pictures(p_id): the pictures of a ticket, for whoever may read its thread. The two edge functions make the links.
--   6. support_pictures_without_message(p_limit): the files that have stood a day with no message, for account-deletion-worker to remove.
--   7. A trigger on public.profiles: when an account is deleted its rows here go at once; the worker removes the files.
--
-- -- WHAT HOLDS
--   No client reads, lists, changes or deletes a file of the bucket or a row of the table: the bucket has one rule, for adding, and the table has none.
--   A message and its pictures are written together or not at all. A picture belongs to one message: its name is the key.
--   A picture is kept only for its own account's message, from its own account's folder, while the account is active, and only if its file is there.
--   Where a ticket or a reply is deleted its rows go with it, so nobody is given a link any more, and the worker removes the files.
--   A message with no picture takes the road it took before this file, and asks nothing of it.
--
-- -- WHAT DOES NOT HOLD (the three older buckets of pictures stand the same way)
--   The limit of a day on files is not exact for many requests at the same moment: the rule is asked before a file has landed.
--   Nothing on the server reads whether a file really is a JPEG.
--
-- -- THE BLIND ORDER: before the two edge functions, the worker and the page. A page that finds no bucket sends messages without pictures as before.
--
-- @rollback: drop policy "support pictures: an account adds to its own folder" on storage.objects; drop trigger support_pictures_go_with_account on
--   public.profiles; drop function public._support_pictures_go_with_account(), public.support_pictures_without_message(integer),
--   public.list_support_pictures(uuid), public.post_ticket_reply_with_pictures(uuid, uuid, text, text[]), public.create_ticket_with_pictures(uuid,
--   text, text, text, text, text, jsonb, jsonb, text[]), public.send_support_message(text, text, text, text, text, text[]),
--   public.keep_my_support_pictures(uuid, text[]), public._keep_support_pictures(uuid, uuid, uuid, text[]), public._support_picture_may_be_added(text);
--   drop table public.support_pictures (DESTRUCTIVE: no picture can be found from its message any more); then empty and delete the bucket in the dashboard.
-- ----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. the table ------------------------------------------------------------------------------------------
create table if not exists public.support_pictures (
  name       text primary key, -- the file's name in the bucket: {account}/{uuid}.jpg
  user_id    uuid not null references auth.users(id) on delete cascade,
  ticket_id  uuid not null references public.support_messages(id) on delete cascade,
  event_id   uuid references public.support_ticket_events(id) on delete cascade, -- null: it came with the ticket's opening words
  message_id uuid not null generated always as (coalesce(event_id, ticket_id)) stored,
  place      smallint not null check (place between 1 and 4),
  kept_at    timestamptz not null default now(),
  unique (message_id, place)
);
create index if not exists support_pictures_ticket_idx on public.support_pictures (ticket_id);
create index if not exists support_pictures_event_idx on public.support_pictures (event_id) where event_id is not null;
create index if not exists support_pictures_user_idx on public.support_pictures (user_id, kept_at);

alter table public.support_pictures enable row level security; -- no rule: the functions below alone
revoke all on table public.support_pictures from public, anon, authenticated;

comment on table public.support_pictures is
  'The pictures of a message to Support (268), four at most each. No client reads it: list_support_pictures() answers whoever may read the ticket.';

-- -- 2. who may add a file ---------------------------------------------------------------------------------
create or replace function public._support_picture_may_be_added(p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_held integer;
  v_bytes bigint;
begin
  if v_user is null or not public.account_is_active(v_user) then return false; end if;
  if p_name is null or p_name !~ ('^' || v_user::text || '/[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}\.jpg$') then return false; end if;
  -- a file whose size is not told is counted as the largest there can be
  select count(*)::integer,
         coalesce(sum(case when o.metadata ->> 'size' ~ '^[0-9]{1,12}$' then (o.metadata ->> 'size')::bigint else 3145728 end), 0)::bigint
    into v_held, v_bytes
    from storage.objects o
   where o.bucket_id = 'support-pictures'
     and o.name like v_user::text || '/%'
     and o.name is distinct from p_name
     and o.created_at > now() - interval '1 day';
  return v_held < 24 and v_bytes < 37748736;
end;
$$;
revoke all on function public._support_picture_may_be_added(text) from public, anon;
grant execute on function public._support_picture_may_be_added(text) to authenticated;

-- -- 3. the bucket and its one rule -------------------------------------------------------------------------
do $$ begin if to_regclass('storage.buckets') is not null and to_regclass('storage.objects') is not null then
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('support-pictures', 'support-pictures', false, 3145728, array['image/jpeg'])
  on conflict (id) do update set
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
  begin
    drop policy if exists "support pictures: an account adds to its own folder" on storage.objects;
    create policy "support pictures: an account adds to its own folder" on storage.objects for insert to authenticated
      with check (bucket_id = 'support-pictures' and public._support_picture_may_be_added(name));
  exception when insufficient_privilege then
    raise warning '268: the rule of the support-pictures bucket was NOT set, so no picture can be sent: this role may not change storage.objects. Set it in the dashboard''s storage policies.';
  end;
end if; end $$;

-- -- 4. a message's pictures are kept with it ---------------------------------------------------------------
create or replace function public._keep_support_pictures(p_actor uuid, p_ticket uuid, p_event uuid, p_names text[])
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_count integer := coalesce(cardinality(p_names), 0);
begin
  if v_count = 0 then return; end if;
  if p_actor is null or not public.account_is_active(p_actor) then
    raise exception 'account is not active' using errcode = 'check_violation';
  end if;
  if v_count > 4 then
    raise exception 'A message carries four pictures at most.' using errcode = '22023';
  end if;
  if not exists (select 1 from public.support_messages m where m.id = p_ticket and m.user_id = p_actor)
     or (p_event is not null and not exists (
       select 1 from public.support_ticket_events e
        where e.id = p_event and e.ticket_id = p_ticket and e.author_id = p_actor and e.kind = 'user_reply')) then
    raise exception 'A picture goes with a message of its own account.' using errcode = '42501';
  end if;
  -- Each file is in the account's own folder and was put there in the last 23 hours: what the worker removes has stood 24.
  if exists (
    select 1 from unnest(p_names) as n(name)
     where n.name is null
        or n.name !~ ('^' || p_actor::text || '/[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}\.jpg$')
        or not exists (select 1 from storage.objects o
                        where o.bucket_id = 'support-pictures' and o.name = n.name and o.created_at > now() - interval '23 hours')) then
    raise exception 'A picture of this message is not there.' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('support_pictures:' || p_actor::text, 0));
  if (select count(*) from public.support_pictures s where s.user_id = p_actor and s.kept_at > now() - interval '1 day') + v_count > 24 then
    raise exception 'Too many pictures today.' using errcode = 'P0001';
  end if;
  insert into public.support_pictures (name, user_id, ticket_id, event_id, place)
  select n.name, p_actor, p_ticket, p_event, n.place
    from unnest(p_names) with ordinality as n(name, place);
end;
$$;
revoke all on function public._keep_support_pictures(uuid, uuid, uuid, text[]) from public, anon, authenticated, service_role;

-- The Support page's half, for send_support_message alone: it answers only inside the transaction that wrote the ticket (238 dates it by now()).
create or replace function public.keep_my_support_pictures(p_ticket uuid, p_names text[])
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.support_messages m where m.id = p_ticket and m.user_id = auth.uid() and m.created_at = now()) then
    raise exception 'A picture is sent with its message.' using errcode = '42501';
  end if;
  perform public._keep_support_pictures(auth.uid(), p_ticket, null, p_names);
end;
$$;
revoke all on function public.keep_my_support_pictures(uuid, text[]) from public, anon;
grant execute on function public.keep_my_support_pictures(uuid, text[]) to authenticated;

-- The Support page's insert, as the account that writes it: every rule and limit of 213 and 238 holds.
create or replace function public.send_support_message(
  p_email text, p_subject text, p_message text, p_category text, p_generation_ref text, p_pictures text[]
)
returns uuid
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
begin
  insert into public.support_messages (user_id, email, subject, message, category, generation_ref)
  values (auth.uid(), p_email, p_subject, p_message, p_category, p_generation_ref)
  returning id into v_id;
  perform public.keep_my_support_pictures(v_id, p_pictures);
  return v_id;
end;
$$;
revoke all on function public.send_support_message(text, text, text, text, text, text[]) from public, anon;
grant execute on function public.send_support_message(text, text, text, text, text, text[]) to authenticated;

create or replace function public.create_ticket_with_pictures(
  p_actor uuid, p_subject text, p_message text, p_email text, p_category text, p_priority text, p_links jsonb, p_metadata jsonb, p_pictures text[]
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ticket jsonb := public.create_ticket(p_actor, p_subject, p_message, p_email, p_category, p_priority, p_links, p_metadata);
begin
  perform public._keep_support_pictures(p_actor, (v_ticket ->> 'id')::uuid, null, p_pictures);
  return v_ticket;
end;
$$;
revoke all on function public.create_ticket_with_pictures(uuid, text, text, text, text, text, jsonb, jsonb, text[]) from public, anon, authenticated;
grant execute on function public.create_ticket_with_pictures(uuid, text, text, text, text, text, jsonb, jsonb, text[]) to service_role;

create or replace function public.post_ticket_reply_with_pictures(p_actor uuid, p_id uuid, p_body text, p_pictures text[])
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_reply jsonb := public.post_ticket_reply(p_actor, p_id, p_body, 'user');
begin
  perform public._keep_support_pictures(p_actor, p_id, (v_reply ->> 'id')::uuid, p_pictures);
  return v_reply;
end;
$$;
revoke all on function public.post_ticket_reply_with_pictures(uuid, uuid, text, text[]) from public, anon, authenticated;
grant execute on function public.post_ticket_reply_with_pictures(uuid, uuid, text, text[]) to service_role;

-- -- 5. who may see them: whoever may read the thread (232's rule) -------------------------------------------
create or replace function public.list_support_pictures(p_id uuid)
returns table (message_id uuid, name text, place smallint)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select s.message_id, s.name, s.place
    from public.support_pictures s
    join public.support_messages m on m.id = s.ticket_id
   where s.ticket_id = p_id
     and (m.user_id = auth.uid() or public.current_user_is_support_or_higher())
   order by s.message_id, s.place;
$$;
revoke all on function public.list_support_pictures(uuid) from public, anon;
grant execute on function public.list_support_pictures(uuid) to authenticated;

-- -- 6. the files no message holds ---------------------------------------------------------------------------
-- plpgsql, so that the file is applied where no storage stands (a rehearsal's bare database): its words are read when it is asked.
create or replace function public.support_pictures_without_message(p_limit integer default 200)
returns setof text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  return query
  select o.name
    from storage.objects o
   where o.bucket_id = 'support-pictures'
     and o.created_at < now() - interval '1 day'
     and not exists (select 1 from public.support_pictures s where s.name = o.name)
   order by o.created_at
   limit greatest(1, least(coalesce(p_limit, 200), 1000));
end;
$$;
revoke all on function public.support_pictures_without_message(integer) from public, anon, authenticated;
grant execute on function public.support_pictures_without_message(integer) to service_role;

-- -- 7. the account's deletion -------------------------------------------------------------------------------
create or replace function public._support_pictures_go_with_account()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  delete from public.support_pictures where user_id = new.id;
  return new;
end;
$$;
revoke all on function public._support_pictures_go_with_account() from public, anon, authenticated, service_role;

drop trigger if exists support_pictures_go_with_account on public.profiles;
create trigger support_pictures_go_with_account
  after update of deleted_at on public.profiles
  for each row when (old.deleted_at is null and new.deleted_at is not null)
  execute function public._support_pictures_go_with_account();

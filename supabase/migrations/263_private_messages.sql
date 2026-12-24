-- -----------------------------------------------------------------------------
-- 263_private_messages.sql
--
-- PRIVATE MESSAGES BETWEEN THE SITE'S PEOPLE, AND THE THREE COUNTS OF UNREAD THINGS. Joins after 262.
--
-- WRITTEN 2026-12-23, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   1. profiles.private_messages_from, who can write to a person: 'anyone' (as every account begins), 'id' (only who has the account ID)
--      or 'nobody' (closed in both directions). Six tables: private_threads, private_thread_people, private_messages, private_blocks,
--      private_message_reports, sending_pauses. archived_at on 194's receipts and 221's notices.
--   2. The calls of a signed-in person: get_my_mail_counts, list_my_mail, get_my_mail_thread, find_person_to_write, send_private_message,
--      set_my_mail_state, block_person_in_mail, unblock_person_in_mail, list_my_mail_blocks, report_private_message, get_my_mail_settings,
--      set_my_mail_from, get_my_mail_export.
--   3. The staff's: read_reported_message, and the kind 'message' in list_open_report_targets (253) and resolve_report_target (256).
--   4. A closed account takes its conversations with it (194's purge, restated).
--   5. A public name that passes for the site or its staff is refused when a name changes (a trigger on profiles.external_name).
--   6. list_gallery_by_maker_name (231) says of a person whether they take messages by their public name (takes_messages).
--   7. The same private message three times to one person, or to five people who never answered, within a day pauses its sender's private
--      messages; the same comment three times within a day, under settlements of others, pauses its writer's comments and hides those. A
--      ticket opens in their name (support_messages), and its first Resolved or Closed ends the pause. add_gallery_comment and
--      reply_gallery_comment (221) ask it; gallery_comments.hidden_pause_id says which comments a pause hides.
--   8. list_ticket_thread (232) begins with the ticket's own opening words.
--
-- -- WHAT HOLDS
--   Every table has row security on, no policy and no grant to a client role: the functions below are the only road, and each asks
--   auth.uid() alone who is calling. No answer holds an account's uuid. An error's message is a code of the contract.
--   Who may write to whom is asked in one place, _mail_may_write; a person is found by one query, by account ID or by public name, with
--   one answer for all who are not. Who was written to by their public name gets one message until they answer; the one who waits hears the
--   same whatever the other person does.
--   A conversation's rows are changed under the lock of its private_threads row, and its times are taken under that lock, so that a
--   message is always later than what was read or deleted before it. A person's sends stand in one line (an advisory lock a sender), and
--   their comments in another, so that a pause opens once.
--   A pause is known by its own row alone: no ticket of a person's own starts, holds or ends one.
--
-- @rollback: Forward-fix first. Reversal (DESTRUCTIVE: every private message, block and report of one goes): restate
--   purge_operator_records_on_profile_deletion from 194, add_gallery_comment and reply_gallery_comment from 221, list_gallery_by_maker_name
--   from 231, list_ticket_thread from 232, list_open_report_targets from 253 and resolve_report_target from 256; drop the trigger
--   refuse_site_like_name on public.profiles, the trigger end_pause on public.support_messages, and the functions this file makes; take 'settlementforge' and 'settlement_forge' out
--   of public.reserved_external_names; alter table public.gallery_comments drop column hidden_pause_id (what a pause hides
--   stays hidden); drop table public.sending_pauses, public.private_message_reports, public.private_blocks, public.private_messages,
--   public.private_thread_people, public.private_threads; alter table public.profiles drop column private_messages_from. The two archived_at
--   columns may stay.
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- 1. who can write, the tables, the two archives ---------------------------------------------------------------------------
alter table public.profiles add column if not exists private_messages_from text not null default 'anyone'
  constraint profiles_private_messages_from_check check (private_messages_from in ('anyone', 'id', 'nobody'));
comment on column public.profiles.private_messages_from is
  '263: who can write to this person. anyone: found by public name or account ID. id: found by account ID alone. nobody: nobody finds or writes to them and they write to nobody; the staff''s messages (194) still come. Written by set_my_mail_from alone.';

create table if not exists public.private_threads (
  id         uuid primary key default gen_random_uuid(),
  subject    text check (char_length(subject) between 1 and 80), -- null once both have deleted the whole conversation
  by_name    boolean not null default false, -- opened by the other person's public name (the opener has seat 1)
  created_at timestamptz not null, -- the time of its first message
  last_at    timestamptz not null  -- the time of its newest message
);

create table if not exists public.private_thread_people (
  thread_id      uuid not null references public.private_threads(id) on delete cascade,
  user_id        uuid not null references auth.users(id) on delete cascade,
  seat           smallint not null check (seat in (1, 2)),
  read_at        timestamptz not null default '-infinity', -- the newest message that was there when it was read
  marked_unread  boolean not null default false,
  archived_at    timestamptz,
  deleted_before timestamptz not null default '-infinity', -- this person's copy begins after this time
  primary key (thread_id, user_id),
  unique (thread_id, seat)
);
create index if not exists private_thread_people_user_idx on public.private_thread_people (user_id);

create table if not exists public.private_messages (
  id                uuid primary key default gen_random_uuid(),
  thread_id         uuid not null references public.private_threads(id) on delete cascade,
  sender_id         uuid not null references auth.users(id) on delete cascade,
  sender_key        uuid not null,
  body              text, -- null once both have deleted it
  created_at        timestamptz not null,
  forward_kind      text check (forward_kind in ('person', 'site')),
  forward_writer_id uuid references auth.users(id) on delete set null,
  forward_at        timestamptz,
  forward_subject   text,
  forward_body      text,
  same_key          uuid, -- the same for the same words (_same_words_key); goes when they go
  unique (sender_id, sender_key),
  unique (thread_id, created_at),
  constraint private_messages_forward_shape check (
    (forward_kind is null and forward_writer_id is null and forward_at is null and forward_subject is null and forward_body is null)
    or (forward_kind = 'site' and forward_writer_id is null and forward_at is not null and forward_body is not null)
    or (forward_kind = 'person' and forward_writer_id is not null and forward_at is not null and forward_body is not null)
    or (forward_kind = 'person' and forward_writer_id is null and forward_at is null and forward_subject is null and forward_body is null)
  )
);
create index if not exists private_messages_sender_time_idx on public.private_messages (sender_id, created_at);
create index if not exists private_messages_forward_writer_idx on public.private_messages (forward_writer_id) where forward_writer_id is not null;

create table if not exists public.private_blocks (
  id         uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index if not exists private_blocks_blocked_idx on public.private_blocks (blocked_id);

-- A report keeps a copy of the words reported, so that it stands when both have deleted the message.
create table if not exists public.private_message_reports (
  id                uuid primary key default gen_random_uuid(),
  message_id        uuid not null,
  reporter_id       uuid not null references auth.users(id) on delete cascade,
  reported_id       uuid not null references auth.users(id) on delete cascade,
  reason            text not null check (reason in ('unsafe_content', 'private_information', 'spam', 'copyright', 'other')),
  note              text not null default '' check (char_length(note) <= 2000),
  subject           text,
  body              text not null,
  sent_at           timestamptz not null,
  forward_kind      text check (forward_kind in ('person', 'site')),
  forward_writer_id uuid references auth.users(id) on delete set null,
  forward_at        timestamptz,
  forward_subject   text,
  forward_body      text,
  status            text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (message_id, reporter_id)
);
create index if not exists private_message_reports_open_idx on public.private_message_reports (created_at) where status = 'open';
create index if not exists private_message_reports_forward_writer_idx on public.private_message_reports (forward_writer_id) where forward_writer_id is not null;

-- A pause of one person's sending, of messages or of comments: opened by the server with its ticket when the same words were sent many
-- times, ended by that ticket's first Resolved or Closed. The copy of the words stands in the ticket alone.
create table if not exists public.sending_pauses (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles(id) on delete cascade,
  kind              text not null check (kind in ('messages', 'comments')),
  ticket_id         uuid not null unique references public.support_messages(id) on delete cascade,
  how               text not null check (how in ('one_person', 'many_people', 'comments')),
  count             integer not null, -- how many times, or to how many people
  forward_writer_id uuid references auth.users(id) on delete set null, -- who wrote the words forwarded in the copy
  started_at        timestamptz not null,
  ended_at          timestamptz,
  constraint sending_pauses_kind_and_how check ((kind = 'comments') = (how = 'comments'))
);
create unique index if not exists sending_pauses_one_open_idx on public.sending_pauses (user_id, kind) where ended_at is null;
create index if not exists sending_pauses_user_idx on public.sending_pauses (user_id, kind, ended_at);
create index if not exists sending_pauses_forward_writer_idx on public.sending_pauses (forward_writer_id) where forward_writer_id is not null;
-- A comment that a pause hides carries its id, so that exactly these can come back.
alter table public.gallery_comments add column if not exists hidden_pause_id uuid references public.sending_pauses(id) on delete set null;
create index if not exists gallery_comments_hidden_pause_idx on public.gallery_comments (hidden_pause_id) where hidden_pause_id is not null;

alter table public.private_threads enable row level security;
alter table public.private_thread_people enable row level security;
alter table public.private_messages enable row level security;
alter table public.private_blocks enable row level security;
alter table public.private_message_reports enable row level security;
alter table public.sending_pauses enable row level security;
-- Deliberately NO policy.
revoke all on table public.private_threads from public, anon, authenticated;
revoke all on table public.private_thread_people from public, anon, authenticated;
revoke all on table public.private_messages from public, anon, authenticated;
revoke all on table public.private_blocks from public, anon, authenticated;
revoke all on table public.private_message_reports from public, anon, authenticated;
revoke all on table public.sending_pauses from public, anon, authenticated;

comment on table public.private_threads is 'A conversation of exactly two people (263). Row security on, no policy; read through the mail functions alone.';
comment on table public.private_messages is 'Private messages (263). Staff read none of them; a reported one is read from private_message_reports. Row security on, no policy.';
comment on table public.private_message_reports is 'Reported private messages with a copy of the words (263). Read by read_reported_message() alone, which writes the audit.';
comment on table public.sending_pauses is 'Pauses of a person''s private messages or comments after the same words many times (263), each with its ticket. Row security on, no policy; written by the server alone.';

alter table public.operator_message_receipts add column if not exists archived_at timestamptz;
alter table public.gallery_comment_notices add column if not exists archived_at timestamptz;

-- The site's own messages stand under this name beside people's: no person takes it from here on.
insert into public.reserved_external_names (name) values ('settlementforge'), ('settlement_forge') on conflict (name) do nothing;

-- Nor a name that reads as it, or as one of the reserved names with underscores or figures about it, nor one made of nothing but the
-- words of a site and its staff (Support_Team, Site_Admin): people can be written to by name, so such a one could ask for a password.
-- Asked when a name changes alone: whoever holds a name keeps it. The refusal is update_external_name's own (075).
-- And never a name in the form of an account ID (SF-, seven letters and figures; 075) or of a request's number, in any spelling a
-- name allows (the owner, 2026-12-23: "We have to make sure that unique ids can never be confused with public ids as in a user can't
-- have a unique id format."). The page asks the same first (src/lib/publicName.js :: readsAsAnId).
create or replace function public._reads_as_an_id(p_name text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select replace(lower(coalesce(p_name, '')), '_', '') ~ '^[s5]f([2-9a-hjkmnp-tv-z]{7}|[0-9]{4,}|(?=[a-z]*[0-9])[0-9a-z]{6,8})$'
      or lower(coalesce(p_name, '')) ~ '(^|_)[s5]f_?([2-9a-hjkmnp-tv-z]{7}|[0-9]{4,}|(?=[a-z]*[0-9])[0-9a-z]{6,8})(_|$)';
$$;
revoke all on function public._reads_as_an_id(text) from public, anon, authenticated;
-- For this one "never" is the rule: a name that has the form already gives way to one the site gives.
do $$
declare r record;
begin
  for r in select id from public.profiles where public._reads_as_an_id(external_name) loop
    update public.profiles set external_name = public.gen_external_name() where id = r.id;
  end loop;
end;
$$;

create or replace function public._refuse_site_like_name()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_bare text := regexp_replace(lower(new.external_name), '[_0-9]', '', 'g');
  v_read text := replace(translate(lower(replace(new.external_name, '_', '')), '01i3457q', 'olleastg'), 'rn', 'm'); -- as the eye reads it, an i as an l
  v_site constant text := '(the|our|s[il]te|web|sf|settlements?|forge|gallery|accounts?|users?|members?|customers?|serv[il]ces?|care|contact|desk|agents?|managers?)';
  v_staff constant text := '(support|staff|adm[il]ns?|adm[il]n[il]strat(ors?|[il]on)|mods?|moderat(ors?|[il]on)|off[il]c[il]al|team|help|secur[il]ty|b[il]ll[il]ng|system|owners?|developers?)';
begin
  if position('settlementforge' in v_read) > 0
     or exists (select 1 from public.reserved_external_names r where r.name = v_bare)
     or v_bare ~ ('^(' || v_site || '|' || v_staff || ')*' || v_staff || '(' || v_site || '|' || v_staff || ')*$')
     or v_read ~ ('^(' || v_site || '|' || v_staff || ')*' || v_staff || '(' || v_site || '|' || v_staff || ')*$') then
    raise exception 'That name is reserved';
  end if;
  if public._reads_as_an_id(new.external_name) then
    raise exception 'That name reads as an account ID';
  end if;
  return new;
end;
$$;
revoke all on function public._refuse_site_like_name() from public, anon, authenticated;
drop trigger if exists refuse_site_like_name on public.profiles;
create trigger refuse_site_like_name before update of external_name on public.profiles
  for each row when (new.external_name is distinct from old.external_name) execute function public._refuse_site_like_name();

-- -- 2. a closed account ----------------------------------------------------------------------------------------------------
-- The copy of a person's words goes the moment its writer is taken off it, by the purge below or by the foreign key.
create or replace function public._private_forward_gone()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if old.forward_writer_id is not null and new.forward_writer_id is null then
    new.forward_at := null;
    new.forward_subject := null;
    new.forward_body := null;
    if tg_table_name = 'private_messages' then
      new.same_key := null; -- it was made of those words too
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public._private_forward_gone() from public, anon, authenticated;
drop trigger if exists private_forward_gone on public.private_messages;
create trigger private_forward_gone before update of forward_writer_id on public.private_messages
  for each row execute function public._private_forward_gone();
drop trigger if exists private_forward_gone on public.private_message_reports;
create trigger private_forward_gone before update of forward_writer_id on public.private_message_reports
  for each row execute function public._private_forward_gone();

-- A conversation that lost one of its two people is no conversation.
create or replace function public._private_thread_unpaired()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  delete from public.private_threads where id = old.thread_id;
  return null;
end;
$$;
revoke all on function public._private_thread_unpaired() from public, anon, authenticated;
drop trigger if exists private_thread_unpaired on public.private_thread_people;
create trigger private_thread_unpaired after delete on public.private_thread_people
  for each row execute function public._private_thread_unpaired();

create or replace function public._purge_private_mail(p_user uuid)
returns void
language plpgsql
set search_path = public, pg_temp
as $$
begin
  perform 1 from public.private_threads t
    where t.id in (select p.thread_id from public.private_thread_people p where p.user_id = p_user)
    order by t.id for update;
  delete from public.private_threads t
    where t.id in (select p.thread_id from public.private_thread_people p where p.user_id = p_user);
  update public.private_messages set forward_writer_id = null where forward_writer_id = p_user;
  delete from public.private_message_reports where reporter_id = p_user or reported_id = p_user;
  update public.private_message_reports set forward_writer_id = null where forward_writer_id = p_user;
  delete from public.private_blocks where blocker_id = p_user or blocked_id = p_user;
  delete from public.sending_pauses where user_id = p_user; -- the copy of the words leaves their tickets with them (_pause_copy_gone)
  update public.sending_pauses set forward_writer_id = null where forward_writer_id = p_user;
end;
$$;
revoke all on function public._purge_private_mail(uuid) from public, anon, authenticated;

-- 194's purge, with the line marked 263.
create or replace function public.purge_operator_records_on_profile_deletion()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.deleted_at is null and new.deleted_at is not null then
    delete from public.operator_message_receipts where user_id = new.id;
    delete from public.operator_messages
     where kind = 'direct' and recipient_user_id = new.id;
    delete from public.consent_change_records where user_id = new.id;
    perform public._purge_private_mail(new.id); -- 263
  end if;
  return new;
end;
$$;
revoke all on function public.purge_operator_records_on_profile_deletion() from public, anon, authenticated, service_role;

-- -- 3. the format of the words ---------------------------------------------------------------------------------------------
-- The words as they are seen, without a tag. With p_lines each block begins a line; without, all stands on one line.
create or replace function public._mail_plain(p_body text, p_lines boolean default false)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when p_lines then btrim(regexp_replace(w.t, '[ \t]*\n\s*', E'\n', 'g'), E' \t\n')
              else btrim(regexp_replace(w.t, '\s+', ' ', 'g')) end
    from (select replace(replace(replace(replace(replace(replace(replace(
             regexp_replace(regexp_replace(coalesce(p_body, ''), '</?(p|ul|ol|li|h3|h4|blockquote)>|<br>', E'\n', 'g'), '</?(b|strong|em|i|u)>', '', 'g'),
             '&nbsp;', ' '), chr(160), ' '), '&lt;', '<'), '&gt;', '>'), '&quot;', '"'), '&#39;', ''''), '&amp;', '&') as t) w
$$;
revoke all on function public._mail_plain(text, boolean) from public, anon, authenticated;

-- True for what the site's editor gives: its bare tags and no attribute, no other < or >, of the character references only the six that
-- an editor writes, something to see, no more than 5,000 seen characters or 20,000 with the tags, and its lists and quotes each closed
-- and no more than eight inside one another: the page draws every one of them further in.
create or replace function public._mail_body_ok(p_body text)
returns boolean
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_bare text;
  v_deep text;
begin
  if p_body is null or char_length(p_body) > 20000 then
    return false;
  end if;
  v_bare := regexp_replace(p_body, '</?(b|strong|em|i|u|p|ul|ol|li|h3|h4|blockquote)>|<br>', '', 'g');
  if v_bare ~ '[<>]' then
    return false;
  end if;
  v_bare := regexp_replace(v_bare, '&(amp|lt|gt|quot|nbsp|#39);', '.', 'g');
  if v_bare ~ '&[#A-Za-z]' then
    return false;
  end if;
  -- every list or quote as one < and one >, and the innermost pairs taken out eight times
  v_deep := regexp_replace(p_body, '</?(b|strong|em|i|u|p|li|h3|h4)>|<br>', '', 'g');
  v_deep := regexp_replace(regexp_replace(regexp_replace(v_deep, '</(ul|ol|blockquote)>', '>', 'g'), '<(ul|ol|blockquote)>', '<', 'g'), '[^<>]', '', 'g');
  for i in 1..8 loop
    v_deep := replace(v_deep, '<>', '');
  end loop;
  if v_deep <> '' then
    return false;
  end if;
  -- blank, no-break and unseen characters alone are no message
  return char_length(v_bare) <= 5000
     and regexp_replace(public._mail_plain(p_body), '[\s' || chr(173) || chr(8203) || '-' || chr(8207) || chr(8288) || chr(65279) || ']', '', 'g') <> '';
end;
$$;
revoke all on function public._mail_body_ok(text) from public, anon, authenticated;

-- Words in small letters without spaces, punctuation, signs, unseen characters and @names. The ranges stand beside the classes, for what a
-- class holds outside the plain letters is the database's own setting.
create or replace function public._bare_words(p_words text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select regexp_replace(lower(regexp_replace(coalesce(p_words, ''), '@[A-Za-z0-9_]+', '', 'g')),
    '[[:space:][:punct:][:cntrl:]\u0001-\u002F\u003A-\u0040\u005B-\u0060\u007B-\u00A9\u00AB-\u00B4\u00B6-\u00B9\u00BB-\u00BF\u00D7\u00F7'
    || '\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u2000-\u206F\u2E00-\u2E7F\u2800\u3000-\u3003\u3008-\u3020\u3030\u3164'
    || '\uFE00-\uFE19\uFE30-\uFE6F\uFEFF\uFF01-\uFF0F\uFF1A-\uFF20\uFF3B-\uFF40\uFF5B-\uFF65\uFFA0\uFFF0-\uFFFB\U000E0000-\U000E0FFF]', '', 'g');
$$;
revoke all on function public._bare_words(text) from public, anon, authenticated;

-- One key for the same words, of a message or a comment. None for short ones: fewer than 20 signs left.
create or replace function public._same_words_key(p_words text)
returns uuid
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when char_length(w.t) >= 20 then md5(w.t)::uuid end from (select public._bare_words(p_words) as t) w;
$$;
revoke all on function public._same_words_key(text) from public, anon, authenticated;

-- -- 4. who may write to whom -----------------------------------------------------------------------------------------------
-- The choice is not 'nobody', the account active and no request to delete it standing. A definer, for account_is_active is read with no caller's
-- own rights (232); granted to nobody.
create or replace function public._mail_open(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.account_is_active(p_user)
     and exists (select 1 from public.profiles p where p.id = p_user and p.private_messages_from <> 'nobody')
     and not exists (select 1 from public.deletion_requests d where d.user_id = p_user and d.status in ('requested', 'processing'));
$$;
revoke all on function public._mail_open(uuid) from public, anon, authenticated;

-- The one place that says it: both open, two different people, no block either way.
create or replace function public._mail_may_write(p_from uuid, p_to uuid)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
  select p_from <> p_to
     and public._mail_open(p_from)
     and public._mail_open(p_to)
     and not exists (select 1 from public.private_blocks b
                      where (b.blocker_id = p_from and b.blocked_id = p_to) or (b.blocker_id = p_to and b.blocked_id = p_from));
$$;
revoke all on function public._mail_may_write(uuid, uuid) from public, anon, authenticated;

-- The one lookup, for the search and for a send: by the account ID, or by the public name of a person whose choice is 'anyone', in any case
-- of letters and with spaces around it. An ID always holds a hyphen and a name never does.
create or replace function public._mail_find(p_from uuid, p_to text)
returns uuid
language sql
stable
set search_path = public, pg_temp
as $$
  select p.id
    from public.profiles p
   where (p.account_number = upper(regexp_replace(p_to, '^\s+|\s+$', '', 'g'))
          or (lower(p.external_name) = lower(regexp_replace(p_to, '^\s+|\s+$', '', 'g')) and p.private_messages_from = 'anyone'))
     and public._mail_may_write(p_from, p.id);
$$;
revoke all on function public._mail_find(uuid, text) from public, anon, authenticated;

-- Whether the one has ever written to the other, in any conversation; a deleted message counts.
create or replace function public._mail_wrote(p_from uuid, p_to uuid)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.private_thread_people r join public.private_messages m on m.thread_id = r.thread_id
                  where r.user_id = p_to and m.sender_id = p_from);
$$;
revoke all on function public._mail_wrote(uuid, uuid) from public, anon, authenticated;

-- The wait: a conversation (this one, or any) that the one opened by the other's public name, while the other has never written to them.
-- Nothing else is asked: no choice, no block, no deletion.
create or replace function public._mail_waits(p_from uuid, p_to uuid, p_thread uuid default null)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.private_threads t
                   join public.private_thread_people f on f.thread_id = t.id and f.user_id = p_from and f.seat = 1
                   join public.private_thread_people o on o.thread_id = t.id and o.user_id = p_to
                  where t.by_name and (p_thread is null or t.id = p_thread))
     and not public._mail_wrote(p_to, p_from);
$$;
revoke all on function public._mail_waits(uuid, uuid, uuid) from public, anon, authenticated;

create or replace function public._mail_name(p_user uuid)
returns text
language sql
stable
set search_path = public, pg_temp
as $$
  select coalesce((select p.external_name from public.profiles p where p.id = p_user), 'A DM');
$$;
revoke all on function public._mail_name(uuid) from public, anon, authenticated;

create or replace function public.find_person_to_write(p_to text)
returns table (name text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then return; end if;
  if public._consume_action_rate_limit(v_me, 'private_message_find', 3600) > 30 then
    raise exception 'mail_limit_find';
  end if;
  return query select public._mail_name(f.id) from public._mail_find(v_me, p_to) as f(id) where f.id is not null;
end;
$$;
revoke all on function public.find_person_to_write(text) from public, anon;
grant execute on function public.find_person_to_write(text) to authenticated;

-- -- 5. a person's own conversations ----------------------------------------------------------------------------------------
-- One row for each conversation of which this person still has a message. Read by the definers below only, always for auth.uid().
create or replace function public._mail_conversations(p_me uuid)
returns table (thread_id uuid, other_id uuid, subject text, archived boolean, blocked boolean, unread boolean,
               last_any uuid, last_theirs uuid, last_mine uuid)
language sql
stable
set search_path = public, pg_temp
as $$
  select t.id, o.user_id, t.subject, me.archived_at is not null, b.is_blocked,
         -- what a person I blocked wrote never counts
         not b.is_blocked and theirs.id is not null and (me.marked_unread or theirs.created_at > me.read_at),
         newest.id, theirs.id, mine.id
    from public.private_thread_people me
    join public.private_threads t on t.id = me.thread_id
    join public.private_thread_people o on o.thread_id = me.thread_id and o.user_id <> me.user_id
   cross join lateral (select exists (select 1 from public.private_blocks k where k.blocker_id = p_me and k.blocked_id = o.user_id) as is_blocked) b
   cross join lateral (select m.id from public.private_messages m
                        where m.thread_id = me.thread_id and m.created_at > me.deleted_before order by m.created_at desc limit 1) newest
    left join lateral (select m.id, m.created_at from public.private_messages m
                        where m.thread_id = me.thread_id and m.created_at > me.deleted_before and m.sender_id = o.user_id
                        order by m.created_at desc limit 1) theirs on true
    left join lateral (select m.id from public.private_messages m
                        where m.thread_id = me.thread_id and m.created_at > me.deleted_before and m.sender_id = p_me
                        order by m.created_at desc limit 1) mine on true
   where me.user_id = p_me;
$$;
revoke all on function public._mail_conversations(uuid) from public, anon, authenticated;

-- A person's notices of replies and @names, those the settlement's page still shows (253's list, without its limit).
create or replace function public._mail_notices(p_me uuid)
returns table (id uuid, kind text, created_at timestamptz, unread boolean, archived boolean, settlement_name text, settlement_slug text,
               author_label text, body text)
language sql
stable
set search_path = public, pg_temp
as $$
  select n.id, n.kind, n.created_at, n.read_at is null, n.archived_at is not null,
         left(coalesce(s.gallery_tile ->> 'title', s.name), 480), s.public_slug,
         coalesce(ap.external_name, case when c.user_id = s.user_id then 'Creator' else 'A DM' end), c.body
    from public.gallery_comment_notices n
    join public.gallery_comments c on c.id = n.comment_id
    join public.settlements s on s.id = c.settlement_id
    left join public.profiles ap on ap.id = c.user_id
   where n.recipient_id = p_me
     and c.deleted_at is null and c.hidden_at is null and s.is_public = true
     -- nor what a person I blocked wrote; the comment itself stays on the settlement's page
     and not exists (select 1 from public.private_blocks k where k.blocker_id = p_me and k.blocked_id = c.user_id)
     and c.id in (select st.id from public._gallery_comments_standing(
                    array(select x.comment_id from public.gallery_comment_notices x where x.recipient_id = p_me)) as st(id));
$$;
revoke all on function public._mail_notices(uuid) from public, anon, authenticated;

create or replace function public.get_my_mail_counts()
returns table (people integer, site integer, replies integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is not null then
    perform public.materialize_my_operator_broadcast_receipts(v_me);
  end if;
  return query select
    (select count(*)::integer from public._mail_conversations(v_me) c where c.unread and not c.archived),
    (select count(*)::integer from public.operator_message_receipts r
      where r.user_id = v_me and r.read_at is null and r.dismissed_at is null and r.archived_at is null),
    (select count(*)::integer from public._mail_notices(v_me) n where n.unread and not n.archived);
end;
$$;
revoke all on function public.get_my_mail_counts() from public, anon;
grant execute on function public.get_my_mail_counts() to authenticated;

create or replace function public.list_my_mail(
  p_folder text,
  p_source text default null,
  p_limit integer default 50,
  p_before timestamptz default null,
  p_before_key text default null
)
returns table (key text, source text, id uuid, who text, subject text, excerpt text, at timestamptz, unread boolean, archived boolean,
               kind text, message_class text, settlement_slug text, settlement_name text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_me uuid := auth.uid();
begin
  if p_folder is null or p_folder not in ('inbox', 'sent', 'archive')
     or (p_source is not null and p_source not in ('person', 'site', 'reply')) then
    raise exception 'mail_state';
  end if;
  if v_me is null then return; end if;
  if p_folder <> 'sent' and coalesce(p_source, 'site') = 'site' then
    perform public.materialize_my_operator_broadcast_receipts(v_me);
  end if;
  return query
    with things as (
      -- the inbox shows what the other person last wrote, the sent folder what I last wrote, the archive the newest of either
      select 'person'::text as source, m.id as words_of, c.thread_id as id, public._mail_name(c.other_id) as who, c.subject,
             null::text as body, m.created_at as at, c.unread and p_folder <> 'sent' as unread, c.archived,
             null::text as kind, null::text as message_class, null::text as slug, null::text as town
        from public._mail_conversations(v_me) c
        join public.private_messages m
          on m.id = case p_folder when 'inbox' then c.last_theirs when 'sent' then c.last_mine else c.last_any end
       where coalesce(p_source, 'person') = 'person'
         and case p_folder when 'inbox' then not c.archived when 'archive' then c.archived else true end
      union all
      select 'site', null, m.id, 'SettlementForge', m.subject, left(m.body, 1000), m.created_at, r.read_at is null, r.archived_at is not null,
             m.kind, m.message_class, null, null
        from public.operator_message_receipts r
        join public.operator_messages m on m.id = r.message_id
       where r.user_id = v_me and r.dismissed_at is null
         and p_folder <> 'sent' and (r.archived_at is not null) = (p_folder = 'archive')
         and coalesce(p_source, 'site') = 'site'
      union all
      select 'reply', null, n.id, n.author_label, n.settlement_name, left(n.body, 1000), n.created_at, n.unread, n.archived,
             n.kind, null, n.settlement_slug, n.settlement_name
        from public._mail_notices(v_me) n
       where p_folder <> 'sent' and n.archived = (p_folder = 'archive')
         and coalesce(p_source, 'reply') = 'reply'
    ), page as (
      select t.*, t.source || ':' || t.id::text as key
        from things t
       where p_before is null or t.at < p_before
          or (t.at = p_before and p_before_key is not null and (t.source || ':' || t.id::text) collate "C" < p_before_key collate "C")
       order by t.at desc, (t.source || ':' || t.id::text) collate "C" desc
       limit greatest(1, least(coalesce(p_limit, 50), 100))
    )
    select p.key, p.source, p.id, p.who, p.subject,
           left(case when p.source = 'person' then (select public._mail_plain(m.body) from public.private_messages m where m.id = p.words_of)
                     else btrim(regexp_replace(p.body, '\s+', ' ', 'g')) end, 140),
           p.at, p.unread, p.archived, p.kind, p.message_class, p.slug, p.town
      from page p
     order by p.at desc, p.key collate "C" desc;
end;
$$;
revoke all on function public.list_my_mail(text, text, integer, timestamptz, text) from public, anon;
grant execute on function public.list_my_mail(text, text, integer, timestamptz, text) to authenticated;

-- What a message carries of an earlier one, as a page reads it.
create or replace function public._mail_forwarded(p_kind text, p_writer uuid, p_at timestamptz, p_subject text, p_body text)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select case when p_kind is null then null
              when p_body is null then jsonb_build_object('gone', true)
              else jsonb_build_object('from', case when p_kind = 'site' then 'SettlementForge' else public._mail_name(p_writer) end,
                                      'at', p_at, 'subject', p_subject, 'body', p_body) end;
$$;
revoke all on function public._mail_forwarded(text, uuid, timestamptz, text, text) from public, anon, authenticated;

-- One person's messages of one conversation, oldest first. Read by the definers below only, always for auth.uid().
create or replace function public._mail_messages(p_me uuid, p_thread uuid)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', m.id, 'mine', m.sender_id = p_me, 'body', m.body, 'at', m.created_at,
           'reported', exists (select 1 from public.private_message_reports r where r.message_id = m.id and r.reporter_id = p_me),
           'forwarded', public._mail_forwarded(m.forward_kind, m.forward_writer_id, m.forward_at, m.forward_subject, m.forward_body)
         ) order by m.created_at), '[]'::jsonb)
    from public.private_thread_people me
    join public.private_messages m on m.thread_id = me.thread_id and m.created_at > me.deleted_before
   where me.user_id = p_me and me.thread_id = p_thread;
$$;
revoke all on function public._mail_messages(uuid, uuid) from public, anon, authenticated;

create or replace function public.get_my_mail_thread(p_thread uuid)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object('id', c.thread_id, 'subject', c.subject, 'name', public._mail_name(c.other_id),
           -- while I wait, can_write is false and waits true, whatever the other person has done since
           'can_write', not w.i_wait and public._mail_may_write(auth.uid(), c.other_id), 'blocked', c.blocked, 'archived', c.archived,
           'waits', w.i_wait, 'by_name', public._mail_waits(c.other_id, auth.uid(), c.thread_id),
           'messages', public._mail_messages(auth.uid(), c.thread_id))
    from public._mail_conversations(auth.uid()) c
   cross join lateral (select public._mail_waits(auth.uid(), c.other_id, c.thread_id) as i_wait) w
   where c.thread_id = p_thread;
$$;
revoke all on function public.get_my_mail_thread(uuid) from public, anon;
grant execute on function public.get_my_mail_thread(uuid) to authenticated;

-- -- 6. the pause ------------------------------------------------------------------------------------------------------------
-- The number of the ticket of this person's open pause of this kind, or null.
create or replace function public._sending_pause(p_user uuid, p_kind text)
returns text
language sql
stable
set search_path = public, pg_temp
as $$
  select t.ticket_number from public.sending_pauses s join public.support_messages t on t.id = s.ticket_id
   where s.user_id = p_user and s.kind = p_kind and s.ended_at is null;
$$;
revoke all on function public._sending_pause(uuid, text) from public, anon, authenticated;

-- The opening words of a pause's ticket: with the copy of the words while the pause lasts, without it (null) after.
create or replace function public._pause_opening(p_how text, p_count integer, p_copy text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select case p_how
           when 'many_people' then 'An automatic check found the same private message sent to ' || p_count || ' people who had not answered you, within a day.'
           when 'one_person' then 'An automatic check found the same private message sent to one person ' || p_count || ' times within a day.'
           else 'An automatic check found the same comment posted ' || p_count || ' times within a day.' end
      || E'\n\n'
      || case when p_how = 'comments'
              then 'Those comments are hidden, and you cannot write new ones, until Support resolves this ticket.'
              else 'You cannot send private messages until Support resolves this ticket. You still receive messages and can read all of them.' end
      || E'\n\nIf there was a good reason, reply here.\n\n'
      || case when p_copy is null then 'The copy of the ' || case when p_how = 'comments' then 'comment' else 'message' end || ' has been deleted.'
              else 'The ' || case when p_how = 'comments' then 'comment' else 'message' end || E':\n' || p_copy end;
$$;
revoke all on function public._pause_opening(text, integer, text) from public, anon, authenticated;

-- Opens a pause with its ticket, in the person's own name, and the staff's note under it. Called under the sender's lock.
create or replace function public._start_pause(p_user uuid, p_how text, p_count integer, p_copy text, p_forward_writer uuid default null)
returns public.sending_pauses
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_kind   text := case when p_how = 'comments' then 'comments' else 'messages' end;
  v_ticket uuid;
  v_pause  public.sending_pauses;
begin
  insert into public.support_messages (user_id, email, subject, message, status, category, priority, metadata)
    values (p_user, coalesce(nullif(btrim((select u.email::text from auth.users u where u.id = p_user)), ''), 'unknown'),
            case v_kind when 'comments' then 'Your comments are paused' else 'Your private messages are paused' end,
            public._pause_opening(p_how, p_count, p_copy), 'new', case v_kind when 'comments' then 'gallery' else 'account' end, 'high',
            jsonb_build_object('automatic', v_kind))
    returning id into v_ticket;
  insert into public.support_ticket_events (ticket_id, author_id, author_role, kind, visibility, body)
    values (v_ticket, null, 'automatic', 'internal_note', 'internal',
            case v_kind when 'comments'
              then 'Opened by the automatic check. Resolved: the hidden comments come back. Closed: they stay hidden. With either, this person can comment again and the copy of the comment is deleted from this ticket. The first of the two counts: choosing the other later changes nothing.'
              else 'Opened by the automatic check. Resolved or Closed: this person can send private messages again, and the copy of the message is deleted from this ticket.' end);
  insert into public.sending_pauses (user_id, kind, ticket_id, how, count, forward_writer_id, started_at)
    values (p_user, v_kind, v_ticket, p_how, p_count, p_forward_writer, clock_timestamp())
    returning * into v_pause;
  return v_pause;
end;
$$;
revoke all on function public._start_pause(uuid, text, integer, text, uuid) from public, anon, authenticated;

-- From when this person's sends of this kind are counted: 24 hours back, and nothing from before the end of their last pause.
create or replace function public._counted_since(p_user uuid, p_kind text, p_at timestamptz)
returns timestamptz
language sql
stable
set search_path = public, pg_temp
as $$
  select greatest(p_at - interval '24 hours', (select max(s.ended_at) from public.sending_pauses s where s.user_id = p_user and s.kind = p_kind));
$$;
revoke all on function public._counted_since(uuid, text, timestamptz) from public, anon, authenticated;

-- After a message: the same one three times to this person, or to five people who have never written to the sender, opens a pause.
create or replace function public._pause_same_message(p_message uuid)
returns void
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_sender uuid;
  v_other  uuid;
  v_key    uuid;
  v_at     timestamptz;
  v_copy   text;
  v_writer uuid;
  v_times  integer;
  v_people integer;
begin
  select m.sender_id, o.user_id, m.same_key, m.created_at, m.forward_writer_id,
         public._mail_plain(m.body, true) || case when m.forward_body is null then '' else E'\n\nForwarded:\n' || public._mail_plain(m.forward_body, true) end
    into v_sender, v_other, v_key, v_at, v_writer, v_copy
    from public.private_messages m join public.private_thread_people o on o.thread_id = m.thread_id and o.user_id <> m.sender_id
   where m.id = p_message;
  if v_key is null then return; end if;
  select count(*) filter (where o.user_id = v_other),
         count(distinct o.user_id) filter (where not public._mail_wrote(o.user_id, v_sender))
    into v_times, v_people
    from public.private_messages m join public.private_thread_people o on o.thread_id = m.thread_id and o.user_id <> m.sender_id
   where m.sender_id = v_sender and m.same_key = v_key and m.created_at > public._counted_since(v_sender, 'messages', v_at);
  if v_people >= 5 then
    perform public._start_pause(v_sender, 'many_people', v_people, v_copy, v_writer);
  elsif v_times >= 3 then
    perform public._start_pause(v_sender, 'one_person', v_times, v_copy, v_writer);
  end if;
end;
$$;
revoke all on function public._pause_same_message(uuid) from public, anon, authenticated;

-- After a comment or a reply: the same one three times, under settlements that are not the writer's own, opens a pause and hides those.
create or replace function public._pause_same_comment(p_comment uuid)
returns void
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_writer uuid;
  v_key    uuid;
  v_body   text;
  v_since  timestamptz;
  v_ids    uuid[];
  v_pause  public.sending_pauses;
begin
  select c.user_id, public._same_words_key(c.body), c.body, public._counted_since(c.user_id, 'comments', c.created_at)
    into v_writer, v_key, v_body, v_since
    from public.gallery_comments c join public.settlements s on s.id = c.settlement_id
   where c.id = p_comment and s.user_id is distinct from c.user_id;
  if v_key is null then return; end if;
  select array_agg(c.id) into v_ids
    from public.gallery_comments c join public.settlements s on s.id = c.settlement_id
   where c.user_id = v_writer and s.user_id is distinct from v_writer and c.created_at > v_since
     and c.deleted_at is null and c.hidden_at is null and public._same_words_key(c.body) = v_key
     and c.id in (select st.id from public._gallery_comments_standing(
                    array(select x.id from public.gallery_comments x where x.user_id = v_writer and x.created_at > v_since)) as st(id));
  if coalesce(cardinality(v_ids), 0) < 3 then return; end if;
  v_pause := public._start_pause(v_writer, 'comments', cardinality(v_ids), v_body);
  update public.gallery_comments c
     set hidden_at = v_pause.started_at, hidden_by = null, hidden_reason = 'The same comment many times (automatic)', hidden_pause_id = v_pause.id,
         updated_at = now()
   where c.id = any(v_ids);
end;
$$;
revoke all on function public._pause_same_comment(uuid) from public, anon, authenticated;

-- The end, on every road by which a ticket's status changes: its first Resolved or Closed. The copy of the words leaves the ticket. With
-- Resolved the comments this pause still hides come back: one that staff hid or showed since carries another time or name.
create or replace function public._end_pause()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_pause public.sending_pauses;
begin
  update public.sending_pauses s set ended_at = clock_timestamp() where s.ticket_id = new.id and s.ended_at is null returning * into v_pause;
  if v_pause.id is null then return new; end if;
  new.message := public._pause_opening(v_pause.how, v_pause.count, null);
  if new.status = 'resolved' then
    update public.gallery_comments c set hidden_at = null, hidden_reason = null, updated_at = now()
     where c.hidden_pause_id = v_pause.id and c.hidden_at = v_pause.started_at and c.hidden_by is null;
  end if;
  update public.gallery_comments c set hidden_pause_id = null where c.hidden_pause_id = v_pause.id;
  return new;
end;
$$;
revoke all on function public._end_pause() from public, anon, authenticated;
drop trigger if exists end_pause on public.support_messages;
create trigger end_pause before update of status on public.support_messages
  for each row when (new.status in ('resolved', 'closed') and new.status is distinct from old.status) execute function public._end_pause();

-- An open pause that goes with its person's account, or that loses the writer of what was forwarded, takes the copy out of its ticket.
create or replace function public._pause_copy_gone()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.ended_at is null and (tg_op = 'DELETE' or (old.forward_writer_id is not null and new.forward_writer_id is null)) then
    update public.support_messages t set message = public._pause_opening(old.how, old.count, null) where t.id = old.ticket_id;
  end if;
  return null;
end;
$$;
revoke all on function public._pause_copy_gone() from public, anon, authenticated;
drop trigger if exists pause_copy_gone on public.sending_pauses;
create trigger pause_copy_gone after delete or update of forward_writer_id on public.sending_pauses
  for each row execute function public._pause_copy_gone();

-- 232's body, with the lines marked 263: a thread begins with the ticket's own opening words.
create or replace function public.list_ticket_thread(p_id uuid)
returns table (
  id uuid,
  author_role text,
  kind text,
  visibility text,
  body text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_owner uuid;
  v_agent boolean;
begin
  if p_id is null then raise exception 'a ticket id is required'; end if;
  v_agent := public.current_user_is_support_or_higher();
  select sm.user_id into v_owner from public.support_messages sm where sm.id = p_id;
  if v_owner is null then
    -- ticket missing or (for a non-agent) not theirs → empty
    if not v_agent then return; end if;
  end if;
  if not v_agent and v_owner is distinct from auth.uid() then
    return; -- not the owner, not an agent → nothing
  end if;

  return query -- 263
    select sm.id, case when exists (select 1 from public.support_ticket_events a where a.ticket_id = sm.id and a.author_role = 'automatic')
                       then 'automatic' else 'user' end, 'user_reply'::text, 'user'::text, sm.message, sm.created_at
      from public.support_messages sm where sm.id = p_id;
  return query
    select e.id, e.author_role, e.kind, e.visibility, e.body, e.created_at
      from public.support_ticket_events e
     where e.ticket_id = p_id
       -- the OWNER never sees an internal note; an agent sees everything.
       and (v_agent or e.visibility = 'user')
     order by e.created_at asc;
end;
$$;

-- 221's two writers, with the lines marked 263.
create or replace function public.add_gallery_comment(target_settlement_id uuid, comment_body text)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  comment_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Sign in to comment';
  end if;
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;
  -- 263: one comment of a person at a time, and none while their comments are paused
  perform pg_advisory_xact_lock(hashtextextended('gallery_comment:' || auth.uid()::text, 0));
  if public._sending_pause(auth.uid(), 'comments') is not null then
    raise exception '%', 'You can''t comment until your ticket ' || public._sending_pause(auth.uid(), 'comments')
      || ' is resolved. It''s in your account, under ' || chr(8220) || 'Support' || chr(8221) || '.';
  end if;

  -- Velocity guard (125): at most 20 accepted comments/hour/user, comments and replies together under ONE key.
  if public._consume_action_rate_limit(auth.uid(), 'gallery_comment', 3600) > 20 then
    raise exception '%', 'You are commenting too quickly ' || chr(8212) || ' please slow down and try again shortly.';
  end if;

  if char_length(trim(coalesce(comment_body, ''))) < 1 then
    raise exception 'Comment cannot be empty';
  end if;
  if char_length(trim(comment_body)) > 2000 then
    raise exception 'Comment is too long';
  end if;

  -- 195: THE CIVILITY GUARD, after the cheap length gates and before the settlement lookup.
  if public.civility_blocked(comment_body) then
    raise exception 'That comment can''t be posted. Think this is wrong? Feedback & support.';
  end if;

  perform 1 from public.settlements
    where id = target_settlement_id and is_public = true;
  if not found then
    raise exception 'Settlement is not public';
  end if;

  insert into public.gallery_comments(settlement_id, user_id, body)
    values (target_settlement_id, auth.uid(), trim(comment_body))
    returning id into comment_id;

  perform public._gallery_comment_notify(comment_id);
  perform public._pause_same_comment(comment_id); -- 263
  return comment_id;
end;
$$;

create or replace function public.reply_gallery_comment(target_comment_id uuid, reply_body text)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  new_reply_id uuid;
  v_settlement uuid;
  v_thread uuid;
begin
  if auth.uid() is null then
    raise exception 'Sign in to comment';
  end if;
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;
  -- 263: one comment of a person at a time, and none while their comments are paused
  perform pg_advisory_xact_lock(hashtextextended('gallery_comment:' || auth.uid()::text, 0));
  if public._sending_pause(auth.uid(), 'comments') is not null then
    raise exception '%', 'You can''t comment until your ticket ' || public._sending_pause(auth.uid(), 'comments')
      || ' is resolved. It''s in your account, under ' || chr(8220) || 'Support' || chr(8221) || '.';
  end if;

  -- Velocity guard (125): the comment's own counter, 20 an hour for comments and replies together.
  if public._consume_action_rate_limit(auth.uid(), 'gallery_comment', 3600) > 20 then
    raise exception '%', 'You are commenting too quickly ' || chr(8212) || ' please slow down and try again shortly.';
  end if;

  if char_length(trim(coalesce(reply_body, ''))) < 1 then
    raise exception 'Comment cannot be empty';
  end if;
  if char_length(trim(reply_body)) > 2000 then
    raise exception 'Comment is too long';
  end if;

  -- 195: THE CIVILITY GUARD, as for a comment.
  if public.civility_blocked(reply_body) then
    raise exception 'That comment can''t be posted. Think this is wrong? Feedback & support.';
  end if;

  select c.settlement_id, coalesce(c.thread_id, c.id)
    into v_settlement, v_thread
    from public.gallery_comments c
    join public.settlements s on s.id = c.settlement_id
    where c.id = target_comment_id
      and c.deleted_at is null
      and c.hidden_at is null
      and s.is_public = true;
  if not found or not public._gallery_comment_shown(target_comment_id) then
    raise exception 'Comment is not available';
  end if;

  insert into public.gallery_comments(settlement_id, user_id, body, reply_to_id, thread_id)
    values (v_settlement, auth.uid(), trim(reply_body), target_comment_id, v_thread)
    returning id into new_reply_id;

  perform public._gallery_comment_notify(new_reply_id);
  perform public._pause_same_comment(new_reply_id); -- 263
  return new_reply_id;
end;
$$;

-- -- 7. writing -------------------------------------------------------------------------------------------------------------
create or replace function public.send_private_message(
  p_key uuid,
  p_body text,
  p_to text default null,
  p_thread uuid default null,
  p_subject text default null,
  p_forward_source text default null,
  p_forward_id uuid default null
)
returns table (thread uuid, message uuid, at timestamptz, paused text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_me      uuid := auth.uid();
  v_other   uuid;
  v_thread  uuid;
  v_message uuid := gen_random_uuid();
  v_at      timestamptz := clock_timestamp();
  v_subject text := btrim(regexp_replace(coalesce(p_subject, ''), '\s+', ' ', 'g'));
  v_full    boolean;
  v_f_kind  text;
  v_f_who   uuid;
  v_f_at    timestamptz;
  v_f_subj  text;
  v_f_body  text;
  v_by_name boolean := position('-' in coalesce(p_to, '-')) = 0; -- an account ID always holds a hyphen, a public name never
  v_same    uuid;
begin
  if v_me is null then raise exception 'mail_off'; end if;
  if p_key is null or (p_to is null) = (p_thread is null) then raise exception 'mail_state'; end if;

  -- one lock a sender: what follows counts and checks with nobody else of this sender at work
  perform pg_advisory_xact_lock(hashtextextended('private_mail:' || v_me::text, 0));

  -- the same key again
  return query select m.thread_id, m.id, m.created_at, public._sending_pause(v_me, 'messages') from public.private_messages m where m.sender_id = v_me and m.sender_key = p_key;
  if found then return; end if;

  if not public._mail_open(v_me) then raise exception 'mail_off'; end if;
  if public._sending_pause(v_me, 'messages') is not null then raise exception 'mail_paused'; end if;
  if not public._mail_body_ok(p_body) then raise exception 'mail_body'; end if;
  if p_to is not null and char_length(v_subject) not between 1 and 80 then raise exception 'mail_subject'; end if;
  if (select count(*) from public.private_messages m where m.sender_id = v_me and m.created_at > v_at - interval '1 hour') >= 60 then
    raise exception 'mail_limit';
  end if;
  if public.civility_blocked(public._mail_plain(p_body)) or (p_to is not null and public.civility_blocked(v_subject)) then
    raise exception 'mail_words';
  end if;

  -- the copy of an earlier message: the server's own reading of it; what is itself a copy keeps its first writer
  if p_forward_source is not null or p_forward_id is not null then
    if p_forward_source = 'person' then
      -- the closing of an account whose words are copied ends before they are read, or waits and sees the copy
      perform 1 from public.profiles p
        where p.id in (select unnest(array[m.sender_id, m.forward_writer_id]) from public.private_messages m where m.id = p_forward_id)
        order by p.id for share;
      select case when m.forward_body is not null then m.forward_kind else 'person' end,
             case when m.forward_body is not null then m.forward_writer_id else m.sender_id end,
             case when m.forward_body is not null then m.forward_at else m.created_at end,
             -- a person's message carries no subject, for it is the words of who opened the conversation; a copy of the site's keeps the site's
             case when m.forward_body is not null then m.forward_subject end,
             case when m.forward_body is not null then m.forward_body else m.body end
        into v_f_kind, v_f_who, v_f_at, v_f_subj, v_f_body
        from public.private_messages m
        join public.private_thread_people me on me.thread_id = m.thread_id and me.user_id = v_me
       where m.id = p_forward_id and m.created_at > me.deleted_before;
    elsif p_forward_source = 'site' then
      select 'site', null, m.created_at, m.subject,
             '<p>' || replace(replace(replace(replace(replace(m.body, E'\r', ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), E'\n', '<br>') || '</p>'
        into v_f_kind, v_f_who, v_f_at, v_f_subj, v_f_body
        from public.operator_message_receipts r
        join public.operator_messages m on m.id = r.message_id
       where r.message_id = p_forward_id and r.user_id = v_me and r.dismissed_at is null;
    end if;
    if v_f_body is null then raise exception 'mail_forward'; end if;
  end if;

  if p_thread is not null then
    select c.thread_id, c.other_id into v_thread, v_other from public._mail_conversations(v_me) c where c.thread_id = p_thread;
    if v_thread is null then raise exception 'mail_gone'; end if;
    if public._mail_waits(v_me, v_other, v_thread) then raise exception 'mail_wait'; end if;
  else
    -- before the lookup, so that the one who waits hears the same whatever the other person has done since
    if v_by_name and exists (select 1 from public.profiles p
                              where lower(p.external_name) = lower(regexp_replace(p_to, '^\s+|\s+$', '', 'g')) and public._mail_waits(v_me, p.id)) then
      raise exception 'mail_wait';
    end if;
    v_other := public._mail_find(v_me, p_to);
    if v_other is null or not public._mail_wrote(v_me, v_other) then
      -- the people of the last 24 hours to whom this sender opened the first conversation, never having written to them before
      select count(distinct o.user_id) >= 10 into v_full
        from public.private_messages m
        join public.private_threads t on t.id = m.thread_id and t.created_at = m.created_at
        join public.private_thread_people o on o.thread_id = m.thread_id and o.user_id <> v_me
       where m.sender_id = v_me and m.created_at > v_at - interval '24 hours'
         and not exists (select 1 from public.private_messages e join public.private_thread_people eo on eo.thread_id = e.thread_id
                          where e.sender_id = v_me and e.created_at < m.created_at and eo.user_id = o.user_id);
      if v_full then raise exception 'mail_limit_new'; end if;
    end if;
    if v_other is null then raise exception 'mail_not_found'; end if;
  end if;

  -- a switch, a block or a closing of either account that is under way ends before this goes on, and is seen
  perform 1 from public.profiles p where p.id in (v_me, v_other) order by p.id for share;
  if not public._mail_may_write(v_me, v_other) then
    if p_to is not null then raise exception 'mail_not_found'; end if;
    raise exception 'mail_closed';
  end if;

  if p_thread is not null then
    update public.private_threads t set last_at = greatest(clock_timestamp(), t.last_at + interval '1 microsecond')
     where t.id = v_thread returning t.last_at into v_at;
    if v_at is null then raise exception 'mail_gone'; end if;
  else
    v_at := clock_timestamp();
    insert into public.private_threads (subject, by_name, created_at, last_at) values (v_subject, v_by_name, v_at, v_at) returning id into v_thread;
    insert into public.private_thread_people (thread_id, user_id, seat) values (v_thread, v_me, 1), (v_thread, v_other, 2);
  end if;
  -- its own words, then the forwarded ones, without the public name of the person it goes to
  v_same := public._same_words_key(replace(public._bare_words(public._mail_plain(p_body) || ' ' || public._mail_plain(v_f_body)),
                                           public._bare_words((select p.external_name from public.profiles p where p.id = v_other)), ''));
  insert into public.private_messages (id, thread_id, sender_id, sender_key, body, created_at,
                                       forward_kind, forward_writer_id, forward_at, forward_subject, forward_body, same_key)
    values (v_message, v_thread, v_me, p_key, p_body, v_at, v_f_kind, v_f_who, v_f_at, v_f_subj, v_f_body, v_same);
  -- back to the inbox of the person it reaches
  update public.private_thread_people p set archived_at = null
   where p.thread_id = v_thread and p.user_id = v_other and p.archived_at is not null;
  perform public._pause_same_message(v_message);
  return query select v_thread, v_message, v_at, public._sending_pause(v_me, 'messages');
end;
$$;
revoke all on function public.send_private_message(uuid, text, text, uuid, text, text, uuid) from public, anon;
grant execute on function public.send_private_message(uuid, text, text, uuid, text, text, uuid) to authenticated;

-- -- 8. read, unread, archived, back, deleted ---------------------------------------------------------------------------------
create or replace function public.set_my_mail_state(p_source text, p_ids uuid[], p_state text)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_me  uuid := auth.uid();
  v_ids uuid[];
  v_n   integer := 0;
begin
  if p_source is null or p_source not in ('person', 'site', 'reply')
     or p_state is null or p_state not in ('read', 'unread', 'archived', 'inbox', 'deleted')
     or coalesce(cardinality(p_ids), 0) > 100 then
    raise exception 'mail_state';
  end if;
  if v_me is null then return 0; end if;

  if p_source = 'person' then
    -- mine alone, locked in one order
    select array_agg(l.id) into v_ids
      from (select t.id from public.private_threads t
             where t.id in (select p.thread_id from public.private_thread_people p where p.user_id = v_me and p.thread_id = any(p_ids))
             order by t.id for update) l;
    update public.private_thread_people p
       set read_at        = case when p_state in ('read', 'deleted') then t.last_at else p.read_at end,
           marked_unread  = case p_state when 'unread' then true when 'read' then false when 'deleted' then false else p.marked_unread end,
           archived_at    = case p_state when 'archived' then clock_timestamp() when 'inbox' then null when 'deleted' then null else p.archived_at end,
           deleted_before = case when p_state = 'deleted' then t.last_at else p.deleted_before end
      from public.private_threads t
     where t.id = p.thread_id and p.user_id = v_me and p.thread_id = any(v_ids)
       and p.deleted_before < t.last_at
       and case p_state when 'read' then p.marked_unread or exists (select 1 from public.private_messages m
                                                                  where m.thread_id = p.thread_id and m.sender_id <> v_me
                                                                    and m.created_at > greatest(p.read_at, p.deleted_before))
                        when 'unread' then not p.marked_unread
                        when 'archived' then p.archived_at is null
                        when 'inbox' then p.archived_at is not null
                        else true end;
    get diagnostics v_n = row_count;
    if p_state = 'deleted' and v_n > 0 then
      -- what both have deleted loses its words, and a conversation both have deleted whole its subject
      update public.private_messages m
         set body = null, same_key = null, forward_kind = null, forward_writer_id = null, forward_at = null, forward_subject = null, forward_body = null
       where m.thread_id = any(v_ids) and m.body is not null
         and m.created_at <= (select min(p.deleted_before) from public.private_thread_people p where p.thread_id = m.thread_id);
      update public.private_threads t set subject = null
       where t.id = any(v_ids) and t.last_at <= (select min(p.deleted_before) from public.private_thread_people p where p.thread_id = t.id);
    end if;
  elsif p_source = 'site' then
    update public.operator_message_receipts r
       set read_at      = case p_state when 'read' then now() when 'unread' then null when 'deleted' then coalesce(r.read_at, now()) else r.read_at end,
           archived_at  = case p_state when 'archived' then now() when 'inbox' then null else r.archived_at end,
           dismissed_at = case when p_state = 'deleted' then now() else r.dismissed_at end
     where r.user_id = v_me and r.message_id = any(p_ids) and r.dismissed_at is null
       and case p_state when 'read' then r.read_at is null
                        when 'unread' then r.read_at is not null
                        when 'archived' then r.archived_at is null
                        when 'inbox' then r.archived_at is not null
                        else true end;
    get diagnostics v_n = row_count;
  elsif p_state = 'deleted' then
    delete from public.gallery_comment_notices n where n.recipient_id = v_me and n.id = any(p_ids);
    get diagnostics v_n = row_count;
  else
    update public.gallery_comment_notices n
       set read_at     = case p_state when 'read' then now() when 'unread' then null else n.read_at end,
           archived_at = case p_state when 'archived' then now() when 'inbox' then null else n.archived_at end
     where n.recipient_id = v_me and n.id = any(p_ids)
       and case p_state when 'read' then n.read_at is null
                        when 'unread' then n.read_at is not null
                        when 'archived' then n.archived_at is null
                        else n.archived_at is not null end;
    get diagnostics v_n = row_count;
  end if;
  return v_n;
end;
$$;
revoke all on function public.set_my_mail_state(text, uuid[], text) from public, anon;
grant execute on function public.set_my_mail_state(text, uuid[], text) to authenticated;

-- -- 9. who can write, the blocks, a report --------------------------------------------------------------------------------------
create or replace function public.get_my_mail_settings()
returns table (messages_from text, account_id text, public_name text, paused text)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select p.private_messages_from, p.account_number, p.external_name, public._sending_pause(p.id, 'messages') from public.profiles p where p.id = auth.uid();
$$;
revoke all on function public.get_my_mail_settings() from public, anon;
grant execute on function public.get_my_mail_settings() to authenticated;

-- Answers the choice as it stands after the call. An account that is not active changes nothing.
create or replace function public.set_my_mail_from(p_from text)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_from is null or p_from not in ('anyone', 'id', 'nobody') then raise exception 'mail_state'; end if;
  perform 1 from public.profiles p where p.id = auth.uid() for no key update; -- a closing that is under way ends first, and is seen
  update public.profiles p set private_messages_from = p_from
   where p.id = auth.uid() and p.private_messages_from <> p_from and public.account_is_active(p.id);
  return coalesce((select p.private_messages_from from public.profiles p where p.id = auth.uid()), 'nobody');
end;
$$;
revoke all on function public.set_my_mail_from(text) from public, anon;
grant execute on function public.set_my_mail_from(text) to authenticated;

create or replace function public.block_person_in_mail(p_thread uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_me    uuid := auth.uid();
  v_other uuid;
begin
  perform 1 from public.profiles p where p.id = v_me for no key update; -- a send that is under way ends first
  select c.other_id into v_other from public._mail_conversations(v_me) c where c.thread_id = p_thread;
  if v_other is null then raise exception 'mail_gone'; end if;
  insert into public.private_blocks (blocker_id, blocked_id) values (v_me, v_other) on conflict (blocker_id, blocked_id) do nothing;
end;
$$;
revoke all on function public.block_person_in_mail(uuid) from public, anon;
grant execute on function public.block_person_in_mail(uuid) to authenticated;

create or replace function public.unblock_person_in_mail(p_block uuid)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  delete from public.private_blocks b where b.id = p_block and b.blocker_id = auth.uid();
$$;
revoke all on function public.unblock_person_in_mail(uuid) from public, anon;
grant execute on function public.unblock_person_in_mail(uuid) to authenticated;

create or replace function public.list_my_mail_blocks()
returns table (id uuid, name text, at timestamptz)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select b.id, public._mail_name(b.blocked_id), b.created_at
    from public.private_blocks b where b.blocker_id = auth.uid() order by b.created_at desc, b.id;
$$;
revoke all on function public.list_my_mail_blocks() from public, anon;
grant execute on function public.list_my_mail_blocks() to authenticated;

-- One report a message and person, as a comment's (169): a second one takes the first one's place and opens it again.
create or replace function public.report_private_message(p_message uuid, p_reason text, p_note text default null)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_me     uuid := auth.uid();
  v_reason text := case when p_reason in ('unsafe_content', 'private_information', 'spam', 'copyright') then p_reason else 'other' end;
begin
  if v_me is null then raise exception 'mail_gone'; end if;
  if public._consume_action_rate_limit(v_me, 'private_message_report', 3600) > 30 then
    raise exception 'mail_limit_report';
  end if;
  -- as in a forward: a closing of the accounts whose words are copied, or of the reporter's own, ends first or waits
  perform 1 from public.profiles p
    where p.id = v_me or p.id in (select unnest(array[m.sender_id, m.forward_writer_id]) from public.private_messages m where m.id = p_message)
    order by p.id for share;
  insert into public.private_message_reports as r (message_id, reporter_id, reported_id, reason, note, subject, body, sent_at,
                                                   forward_kind, forward_writer_id, forward_at, forward_subject, forward_body)
    select m.id, v_me, m.sender_id, v_reason, left(btrim(coalesce(p_note, '')), 2000),
           case when me.seat = 2 then t.subject end, m.body, m.created_at, -- the subject only where the reported person opened the conversation
           m.forward_kind, m.forward_writer_id, m.forward_at, m.forward_subject, m.forward_body
      from public.private_messages m
      join public.private_threads t on t.id = m.thread_id
      join public.private_thread_people me on me.thread_id = m.thread_id and me.user_id = v_me
     where m.id = p_message and m.sender_id <> v_me and m.created_at > me.deleted_before
    on conflict (message_id, reporter_id) do update
      set reason = excluded.reason, note = excluded.note, status = 'open', updated_at = now();
  if not found then raise exception 'mail_gone'; end if;
end;
$$;
revoke all on function public.report_private_message(uuid, text, text) from public, anon;
grant execute on function public.report_private_message(uuid, text, text) to authenticated;

-- -- 10. one's own data --------------------------------------------------------------------------------------------------------
create or replace function public.get_my_mail_export()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'who_can_write', (select p.private_messages_from from public.profiles p where p.id = auth.uid()),
    'paused', public._sending_pause(auth.uid(), 'messages'),
    'blocked', coalesce((select jsonb_agg(jsonb_build_object('name', b.name, 'at', b.at) order by b.at, b.id) from public.list_my_mail_blocks() b), '[]'::jsonb),
    'conversations', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.thread_id, 'subject', c.subject, 'name', public._mail_name(c.other_id), 'archived', c.archived,
                                          'messages', public._mail_messages(auth.uid(), c.thread_id)) order by t.created_at, t.id)
        from public._mail_conversations(auth.uid()) c join public.private_threads t on t.id = c.thread_id), '[]'::jsonb));
$$;
revoke all on function public.get_my_mail_export() from public, anon;
grant execute on function public.get_my_mail_export() to authenticated;

-- -- 11. the staff -------------------------------------------------------------------------------------------------------------
-- A reported message, by its own id: the one road by which staff read one, and each reading leaves its line in the audit log.
create or replace function public.read_reported_message(p_message uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_answer jsonb;
  v_writer uuid;
begin
  if not public.current_user_is_privileged() then
    raise exception 'Only admins can read reported messages';
  end if;
  select r.reported_id, jsonb_build_object(
           'id', r.message_id, 'subject', r.subject, 'words', public._mail_plain(r.body, true), 'at', r.sent_at,
           'writer', jsonb_build_object('name', public._mail_name(r.reported_id),
                                        'account_id', (select p.account_number from public.profiles p where p.id = r.reported_id)),
           'forwarded', f.said || case when f.said ? 'body' then jsonb_build_object('body', public._mail_plain(f.said ->> 'body', true)) else '{}'::jsonb end,
           'reports', (select jsonb_agg(jsonb_build_object('name', public._mail_name(x.reporter_id), 'account_id', p.account_number,
                                                           'reason', x.reason, 'note', x.note, 'status', x.status, 'at', x.updated_at)
                                        order by x.updated_at, x.id)
                         from public.private_message_reports x left join public.profiles p on p.id = x.reporter_id
                        where x.message_id = r.message_id))
    into v_writer, v_answer
    from public.private_message_reports r
   cross join lateral (select public._mail_forwarded(r.forward_kind, r.forward_writer_id, r.forward_at, r.forward_subject, r.forward_body) as said) f
   where r.message_id = p_message
   order by r.created_at, r.id
   limit 1;
  if v_answer is null then
    raise exception 'Report not found';
  end if;
  perform public.write_audit(p_action => 'read_reported_message', p_target_user_id => v_writer, p_target_type => 'message', p_target_id => p_message::text);
  return v_answer;
end;
$$;
revoke all on function public.read_reported_message(uuid) from public, anon;
grant execute on function public.read_reported_message(uuid) to authenticated;

-- 253's list, with the lines marked 263. A message's words are not in the list: they are read above.
create or replace function public.list_open_report_targets()
returns table (
  kind text,
  target_id uuid,
  label text,
  is_public boolean,
  report_count integer,
  reasons text[],
  latest_at timestamptz
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  -- 253: 173's list, a target placed by the earliest place it holds in one of its reporters' own lines, each reporter's first open
  -- report before anyone's second
  with one as (
    select 'settlement'::text as kind, r.settlement_id as target_id, r.id, r.user_id, r.reason, r.created_at from public.gallery_reports r where r.status = 'open'
    union all
    select 'map', mr.map_id, mr.id, mr.user_id, mr.reason, mr.created_at from public.gallery_map_reports mr where mr.status = 'open'
    union all
    select 'comment', cr.comment_id, cr.id, cr.user_id, cr.reason, cr.created_at from public.gallery_comment_reports cr where cr.status = 'open'
    union all -- 263
    select 'message', pr.message_id, pr.id, pr.reporter_id, pr.reason, pr.created_at from public.private_message_reports pr where pr.status = 'open'
  ), nth as (
    select one.*, row_number() over (partition by one.user_id order by one.created_at, one.id) as n
      from one where public.current_user_is_privileged()
  ), g as (
    select nth.kind, nth.target_id, min(nth.n) as n, count(*)::integer as c, array_agg(distinct nth.reason) as reasons, max(nth.created_at) as latest
      from nth group by 1, 2
  )
  select case when g.kind = 'map' and m.share_kind = 'map_with_campaign' then 'campaign' else g.kind end,
         g.target_id,
         case g.kind when 'settlement' then left(s.name, 480) when 'map' then left(m.name, 480) when 'message' then 'Private message' /* 263 */ else left(c.body, 140) end,
         case g.kind when 'settlement' then s.is_public when 'map' then m.is_public when 'message' then false /* 263 */ else (cs.is_public and c.hidden_at is null) end,
         g.c, g.reasons, g.latest
    from g
    left join public.settlements s on g.kind = 'settlement' and s.id = g.target_id
    left join public.saved_maps m on g.kind = 'map' and m.id = g.target_id
    left join public.gallery_comments c on g.kind = 'comment' and c.id = g.target_id
    left join public.settlements cs on cs.id = c.settlement_id
   order by g.n, g.latest desc;
$$;

-- 256's body, with the arm marked 263.
create or replace function public.resolve_report_target(
  p_kind      text,
  p_target_id uuid,
  p_status    text default 'resolved',
  p_note      text default ''
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  clean_status text := lower(trim(coalesce(p_status, 'resolved')));
  clean_note text := left(trim(coalesce(p_note, '')), 2000);
  moved integer := 0;
begin
  if not public.current_user_is_privileged() then
    raise exception 'Only admins can resolve reports';
  end if;
  if clean_status not in ('open', 'resolved', 'dismissed') then
    raise exception 'Invalid report status: %', clean_status;
  end if;

  if p_kind = 'settlement' then
    update public.gallery_reports
      set status = clean_status,
          resolved_at = case when clean_status = 'open' then null else now() end,
          resolved_by = case when clean_status = 'open' then null else auth.uid() end,
          resolution_note = case when clean_status = 'open' then '' else clean_note end,
          updated_at = now()
      where settlement_id = p_target_id and status = 'open';
    get diagnostics moved = row_count;
  elsif p_kind in ('map', 'campaign') then
    update public.gallery_map_reports
      set status = clean_status, updated_at = now()
      where map_id = p_target_id and status = 'open';
    get diagnostics moved = row_count;
  elsif p_kind = 'comment' then
    update public.gallery_comment_reports
      set status = clean_status, updated_at = now()
      where comment_id = p_target_id and status = 'open';
    get diagnostics moved = row_count;
  elsif p_kind = 'message' then -- 263
    update public.private_message_reports
      set status = clean_status, updated_at = now()
      where message_id = p_target_id and status = 'open';
    get diagnostics moved = row_count;
  else
    raise exception 'Invalid report kind: %', p_kind;
  end if;

  perform public._audit_action(
    auth.uid(), null,
    'report_group_' || clean_status,
    jsonb_build_object('kind', p_kind, 'target_id', p_target_id),
    jsonb_build_object('resolved', moved, 'status', clean_status),
    clean_note
  );

  -- 256: and its line in the audit log
  perform public.write_audit(
    p_action => 'report_group_' || clean_status, p_target_type => p_kind, p_target_id => p_target_id::text,
    p_reason => clean_note, p_before => null, p_after => jsonb_build_object('resolved', moved, 'status', clean_status)
  );

  return moved;
end;
$$;

-- -- 12. a person's page in the Gallery --------------------------------------------------------------------------------------
-- 231's body, with the two lines marked 263: whether this person takes messages by their public name. It says what the person chose, and
-- nothing of any block.
create or replace function public.list_gallery_by_maker_name(
  maker_name text,
  after_score bigint default null,
  after_published timestamptz default null,
  after_id uuid default null
)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with person as (
    select p.id, p.external_name, p.private_messages_from = 'anyone' and public._mail_open(p.id) as takes_messages -- 263
      from public.profiles p
     where maker_name ~ '^[A-Za-z0-9_]{3,24}$'
       and lower(p.external_name) = lower(maker_name)
       and p.banned_at is null
       and p.disabled_at is null
       and p.deleted_at is null
     limit 1
  ),
  ranked as (
    select r.*,
           coalesce(r.net_votes, 0)::bigint * 20 + coalesce(r.view_count, 0)::bigint as score,
           coalesce(r.published_at, '-infinity'::timestamptz) as published_key
      from public._gallery_public_tile_rows() r
      join person on r.owner_id = person.id
      join public.settlements s on s.id = r.id
     where s.is_public = true
       and s.moderation_banned_at is null
       and s.admin_deleted_at is null
  ),
  paged as (
    select k.id, k.public_slug, k.name, k.tier, k.published_at, k.updated_at, k.view_count, k.is_curated,
           k.gallery_description, k.gallery_image_url, k.gallery_image_alt, k.gallery_tags, k.population, k.terrain,
           k.government_type, k.magic_level, k.stability, k.primary_resource, k.threat_level, k.culture, k.prosperity,
           k.primary_deity, k.at_war, k.net_votes, k.comment_count, k.aliveness, k.reactions,
           k.score, k.published_key
      from ranked k
     where after_score is null
        or (k.score, k.published_key, k.id) < (after_score, coalesce(after_published, '-infinity'::timestamptz), after_id)
     order by k.score desc, k.published_key desc, k.id desc
     limit 20
  )
  select case when exists (select 1 from person) then
    jsonb_build_object(
      'maker_name', (select person.external_name from person),
      'settlement_count', (select count(*) from ranked),
      'takes_messages', (select person.takes_messages from person), -- 263
      'settlements', coalesce(
        (select jsonb_agg(to_jsonb(g) - 'score' - 'published_key' order by g.score desc, g.published_key desc, g.id desc)
           from paged g),
        '[]'::jsonb)
    )
  end;
$$;
revoke execute on function public.list_gallery_by_maker_name(text, bigint, timestamptz, uuid) from public;
grant execute on function public.list_gallery_by_maker_name(text, bigint, timestamptz, uuid) to authenticated, anon;

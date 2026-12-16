-- ────────────────────────────────────────────────────────────────────────────
-- 221_gallery_comment_replies.sql: replies to a Gallery comment, @names, and the notices they make (COMMUNITY REPLIES 1, half
-- R1; the owner's words of 2026-12-16, "Also people can respond to comments as well and to specific users with an @users type
-- thing so make that a thing"; the twenty-first chair's ruling on them, points (a), (b), (f) and (g)).
--
-- WHAT
--   • ONE LEVEL. A signed-in reader may reply to a live comment of a public settlement. A reply to a reply joins the same thread:
--     every reply records the comment it answers (reply_to_id) and its thread's TOP comment (thread_id), never a deeper one.
--   • A reply is written under the SAME gates as a comment, in the same order: sign-in, an active account, the shared 'gallery_comment' counter
--     (20 an hour, comments and replies together), the length (1 to 2000), the civility guard. It is reported and hidden as a
--     comment is (169), and its author deletes it as a comment (059). Its like follows the comment's like (218) unchanged.
--   • A reply is never shown without the comment it answers: the reader walks down from the page's top comments, and a comment
--     its author removed takes every reply under it off the page. A comment hidden by moderation stays in place as its
--     tombstone (172), so the replies under it stand.
--   • @NAMES. An @name in a comment or a reply makes a notice only for an account that may be named on that settlement: its maker
--     (with the maker's consent, below) and those who have a live comment shown on it, and of those only the ones with a public
--     name. "A DM" is no name.
--   • THE MAKER'S CONSENT. A person is shown as a settlement's maker only when their profiles.public_identity_opt_in (195) is
--     true: only then is the maker nameable without a comment, and only then does the maker's comment carry is_maker.
--   • NOTICES. A reply makes a notice for the author of the comment it answers; an @name makes one for the account named. Never
--     for the writer themself; at most one a comment for each account. The table keeps only who, which comment, what kind and
--     when read: the words are read live through the reader, which shows only a live comment of a public settlement, so a hidden
--     or removed comment leaves no notice that shows its words. A notice is read, marked read and cleared only by its account.
--
-- POSTURE
--   • gallery_comment_notices is a deny-all wall (RLS on, no rule, no client grant), as operator_messages (194): every read and
--     write goes through the SECURITY DEFINER functions below, each pinned to `public, pg_temp`.
--   • gallery_comments keeps 213 PART 2's posture: no client rule writes it; the three new columns are written only by the
--     writers and the pin.
--   • list_gallery_comments keeps every column of 172 and its tombstone; it gains reply_to_id, thread_id, is_maker (the maker's
--     own live comment, with the maker's consent), is_pinned, like_count and reply_count.
--   • R1b (the owner's words of about 09:11 UTC on 2026-12-16; the chair's order of 09:25 UTC): THE ORDER, "top" (likes in 218's
--     table, most first; ties newest first; then id) or "newest" (newest first; then id); replies under their comment, oldest
--     first, in both. THE PIN: the settlement's maker pins one live comment or reply shown on that settlement (pinning another
--     moves it; the owner's word of about 09:34 UTC), shown first in both orders; a pinned reply is headed by the name it
--     answers as the page shows it (answering_label) and keeps its place in its thread; a hidden or removed comment is never
--     shown pinned. THE PAGES: no
--     fixed window; 20 top-level comments a page by a keyset cursor (no offset), each with its first 20 replies and its reply
--     count; list_gallery_comment_replies gives a comment's further replies 20 at a time, oldest first. Comments that arrive
--     between pages make no repeat and no gap.
--
-- OPERATOR
--   • NOT APPLIED BY ANY SEAT. The owner applies it by his own hands (`supabase db push`), AFTER 220, and after 125, 169, 172 and
--     195 and 218 (the counter, the hide, the tombstone, the civility guard and the likes), on which it stands.
--   • Additive; idempotent (if-not-exists / drop-if-exists + create).
-- @rollback: drop function public.unpin_gallery_comment(uuid);
--     drop function public.pin_gallery_comment(uuid);
--     drop function public.list_gallery_comment_replies(uuid, timestamptz, uuid);
--     drop function public.list_gallery_comments(uuid);
--     drop function public.list_gallery_comments(uuid, text, integer, timestamptz, uuid);
--     drop function public.clear_gallery_comment_notice(uuid);
--     drop function public.mark_gallery_comment_notice_read(uuid);
--     drop function public.get_my_gallery_comment_notice_unread_count();
--     drop function public.list_my_gallery_comment_notices(integer);
--     drop function public.list_gallery_comment_mention_names(uuid);
--     drop function public.reply_gallery_comment(uuid, text);
--     restore add_gallery_comment to its 195 body and recreate list_gallery_comments(uuid) with its 172 body;
--     drop function public._gallery_comment_notify(uuid);
--     drop function public._gallery_comment_nameable(uuid);
--     drop function public._gallery_comment_shown(uuid);
--     drop table public.gallery_comment_notices;
--     drop index public.idx_gallery_comments_one_pin;
--     alter table public.gallery_comments drop constraint gallery_comments_reply_pair, drop column pinned_at, drop column thread_id, drop column reply_to_id;
--     (the replies' rows stay as top comments only if their two columns are dropped: delete them first to keep threads whole.)
-- ────────────────────────────────────────────────────────────────────────────

-- ── 1. The comment a reply answers, and its thread ──────────────────────────────
alter table public.gallery_comments
  add column if not exists reply_to_id uuid references public.gallery_comments(id) on delete cascade,
  add column if not exists thread_id uuid references public.gallery_comments(id) on delete cascade;

-- Both or neither: a reply always names the comment it answers AND its thread's top comment.
alter table public.gallery_comments drop constraint if exists gallery_comments_reply_pair;
alter table public.gallery_comments
  add constraint gallery_comments_reply_pair check ((reply_to_id is null) = (thread_id is null));

create index if not exists idx_gallery_comments_reply_to
  on public.gallery_comments(reply_to_id)
  where reply_to_id is not null;

-- R1b THE PIN: when the maker pinned a comment or a reply. One pin a settlement.
alter table public.gallery_comments
  add column if not exists pinned_at timestamptz;
create unique index if not exists idx_gallery_comments_one_pin
  on public.gallery_comments(settlement_id)
  where pinned_at is not null;

-- R1b THE PAGES: a thread's replies in their order.
create index if not exists idx_gallery_comments_thread_created
  on public.gallery_comments(thread_id, created_at, id)
  where thread_id is not null;

-- ── 2. The notices: who, which comment, what kind, when read. No words. ─────────
create table if not exists public.gallery_comment_notices (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  comment_id uuid not null references public.gallery_comments(id) on delete cascade,
  kind text not null check (kind in ('reply', 'mention')),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique (comment_id, recipient_id)
);

create index if not exists idx_gallery_comment_notices_recipient_created
  on public.gallery_comment_notices(recipient_id, created_at desc, id desc);

-- THE WALL: RLS on with no rule (deny-all), and no client table grant (194's posture).
alter table public.gallery_comment_notices enable row level security;
revoke all on table public.gallery_comment_notices from public, anon, authenticated;

-- ── 3. _gallery_comment_shown: the comment stands on its page ───────────────────
-- True when the settlement is public and neither the comment nor any comment it answers, up to its thread's top, was removed by
-- its author. A moderation hide does not take a comment off the page: it stands as its tombstone. Read by the definers below only.
create or replace function public._gallery_comment_shown(target_comment_id uuid)
returns boolean
language sql
stable
set search_path = public, pg_temp
as $$
  with recursive chain as (
    select c.id, c.reply_to_id, c.deleted_at, c.settlement_id
    from public.gallery_comments c
    where c.id = target_comment_id
    union all
    select p.id, p.reply_to_id, p.deleted_at, p.settlement_id
    from public.gallery_comments p
    join chain on p.id = chain.reply_to_id
  )
  select exists (
           select 1 from public.gallery_comments c
           join public.settlements s on s.id = c.settlement_id
           where c.id = target_comment_id and s.is_public = true
         )
     and not exists (select 1 from chain where chain.deleted_at is not null);
$$;

revoke all on function public._gallery_comment_shown(uuid) from public, anon, authenticated;

-- ── 4. _gallery_comment_nameable: who may be named on a settlement ──────────────
-- Its maker, when the maker has given 195's consent to be shown (profiles.public_identity_opt_in), and every account with a
-- live comment shown on it; of those only the ones with a public name (what the page prints). A maker without the consent is
-- nameable only as any commenter is. Read by the definers below only.
create or replace function public._gallery_comment_nameable(target_settlement_id uuid)
returns table (user_id uuid, name text)
language sql
stable
set search_path = public, pg_temp
as $$
  select s.user_id, ap.external_name
  from public.settlements s
  join public.profiles ap on ap.id = s.user_id
  where s.id = target_settlement_id
    and s.is_public = true
    and ap.public_identity_opt_in is true
    and ap.external_name is not null
  union
  select c.user_id, ap.external_name
  from public.gallery_comments c
  join public.settlements s on s.id = c.settlement_id
  join public.profiles ap on ap.id = c.user_id
  where c.settlement_id = target_settlement_id
    and s.is_public = true
    and c.deleted_at is null
    and c.hidden_at is null
    and ap.external_name is not null
    and public._gallery_comment_shown(c.id);
$$;

revoke all on function public._gallery_comment_nameable(uuid) from public, anon, authenticated;

-- ── 5. _gallery_comment_notify: the notices a new comment or reply makes ───────
-- The answered comment's author first, so a reply that also @names them stays one 'reply' notice; then each account @named that
-- may be named on the settlement. Never the writer; at most one a comment for each account (the table's unique pair). An @name is
-- '@' at the start or after a character that cannot be in a name, then a name's characters (075: letters, digits, underscores, 3
-- to 24), matched without regard to case; at most ten accounts a comment, in the order first named. Runs only inside the two
-- writers below, with their rights; no client role executes it.
create or replace function public._gallery_comment_notify(new_comment_id uuid)
returns void
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_author uuid;
  v_settlement uuid;
  v_reply_to uuid;
  v_body text;
  v_answered_author uuid;
begin
  select c.user_id, c.settlement_id, c.reply_to_id, c.body
    into v_author, v_settlement, v_reply_to, v_body
    from public.gallery_comments c
    where c.id = new_comment_id;
  if not found then
    return;
  end if;

  if v_reply_to is not null then
    select a.user_id into v_answered_author
      from public.gallery_comments a
      where a.id = v_reply_to;
    if v_answered_author is not null and v_answered_author <> v_author then
      insert into public.gallery_comment_notices(recipient_id, comment_id, kind)
        values (v_answered_author, new_comment_id, 'reply')
        on conflict (comment_id, recipient_id) do nothing;
    end if;
  end if;

  insert into public.gallery_comment_notices(recipient_id, comment_id, kind)
    select named.user_id, new_comment_id, 'mention'
    from (
      select distinct on (n.user_id) n.user_id, m.ord
      from regexp_matches(v_body, '(?:^|[^A-Za-z0-9_])@([A-Za-z0-9_]{3,24})(?![A-Za-z0-9_])', 'g')
             with ordinality as m(tok, ord)
      join public._gallery_comment_nameable(v_settlement) n on lower(n.name) = lower(m.tok[1])
      where n.user_id <> v_author
      order by n.user_id, m.ord
    ) named
    order by named.ord
    limit 10
    on conflict (comment_id, recipient_id) do nothing;
end;
$$;

revoke all on function public._gallery_comment_notify(uuid) from public, anon, authenticated;

-- ── 6. add_gallery_comment: 195's body whole, then its notices ─────────────────
-- The rate message is 195's letter for letter; its long dash is written as chr(8212).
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
  return comment_id;
end;
$$;

revoke execute on function public.add_gallery_comment(uuid, text) from public, anon;
grant execute on function public.add_gallery_comment(uuid, text) to authenticated;

-- ── 7. reply_gallery_comment: a reply, under every gate of a comment ───────────
-- add_gallery_comment's gates in their order (sign-in, active account, the SHARED 'gallery_comment' counter, length, civility);
-- then the answered comment: live, shown on a public settlement. The reply takes that comment's settlement and its thread's top.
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
  return new_reply_id;
end;
$$;

revoke execute on function public.reply_gallery_comment(uuid, text) from public, anon;
grant execute on function public.reply_gallery_comment(uuid, text) to authenticated;

comment on function public.reply_gallery_comment(uuid, text) is
  'Reply to a live comment shown on a public settlement (COMMUNITY REPLIES 1). One level: the reply is stored under its thread''s top comment and records the comment it answers. Every gate of a comment (sign-in, active account, the shared 20/h gallery_comment counter, length, civility). Notifies the answered comment''s author and the nameable accounts it @names.';

-- ── 8. list_gallery_comments: 172's reader, with the threads, the order, the pin and the pages ─────────────
-- A page: the pinned comment first (on the first page only), then 20 top-level comments after the cursor in the order, each
-- followed by its first 20 replies, oldest first. The cursor is the last unpinned top-level row of the page before: its
-- like_count (for "top"), created_at and id, given whole or not at all. The pinned comment is never met in the stream.
drop function if exists public.list_gallery_comments(uuid);
drop function if exists public.list_gallery_comments(uuid, text, integer, timestamptz, uuid);
create or replace function public.list_gallery_comments(
  target_settlement_id uuid,
  p_order text,
  p_after_likes integer default null,
  p_after_created_at timestamptz default null,
  p_after_id uuid default null
)
returns table (
  id uuid,
  body text,
  created_at timestamptz,
  updated_at timestamptz,
  can_delete boolean,
  author_label text,
  moderated boolean,
  reply_to_id uuid,
  thread_id uuid,
  is_maker boolean,
  is_pinned boolean,
  like_count integer,
  reply_count integer,
  answering_label text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_first boolean;
begin
  if p_order is null or p_order not in ('top', 'newest') then
    raise exception 'Unknown order';
  end if;
  if p_order = 'top' then
    if not ((p_after_likes is null and p_after_created_at is null and p_after_id is null)
         or (p_after_likes is not null and p_after_created_at is not null and p_after_id is not null)) then
      raise exception 'Incomplete cursor';
    end if;
  elsif (p_after_created_at is null) <> (p_after_id is null) then
    raise exception 'Incomplete cursor';
  end if;
  v_first := p_after_id is null;

  return query
  with tops as (
    select
      c.id,
      c.created_at,
      (c.pinned_at is not null and c.hidden_at is null) as pinned,
      -- A tombstone carries no likes (218's read gives it none).
      case when c.hidden_at is not null then 0
           else (select count(*)::integer from public.gallery_comment_votes v where v.comment_id = c.id) end as likes
    from public.gallery_comments c
    join public.settlements s on s.id = c.settlement_id
    where c.settlement_id = target_settlement_id
      and c.reply_to_id is null
      and c.deleted_at is null          -- author-deleted stays hidden (no tombstone)
      and s.is_public = true
  ),
  stream as (
    select t.id, t.likes,
           row_number() over (
             order by case when p_order = 'top' then t.likes else 0 end desc, t.created_at desc, t.id desc
           ) as rnk
    from tops t
    where not t.pinned
      and (v_first
           or (p_order = 'top' and (t.likes, t.created_at, t.id) < (p_after_likes, p_after_created_at, p_after_id))
           or (p_order = 'newest' and (t.created_at, t.id) < (p_after_created_at, p_after_id)))
  ),
  page as (
    select t.id, t.likes, 0::bigint as rnk from tops t where t.pinned and v_first
    union all
    select st.id, st.likes, st.rnk from stream st where st.rnk <= 20
  ),
  -- A pinned REPLY heads the first page on its own (its thread, wherever it falls, keeps it in place too).
  pinned_reply as (
    select c.id
    from public.gallery_comments c
    join public.settlements s on s.id = c.settlement_id
    where v_first
      and c.settlement_id = target_settlement_id
      and c.reply_to_id is not null
      and c.pinned_at is not null
      and c.hidden_at is null
      and c.deleted_at is null
      and s.is_public = true
      and public._gallery_comment_shown(c.id)
  ),
  -- Each page comment's replies that stand (G3: none under a comment its author removed), oldest first.
  thread as (
    select r.id, r.thread_id,
           row_number() over (partition by r.thread_id order by r.created_at, r.id) as rn,
           count(*) over (partition by r.thread_id) as total
    from public.gallery_comments r
    join page p on p.id = r.thread_id
    where r.deleted_at is null
      and public._gallery_comment_shown(r.id)
  ),
  picked as (
    select p.id, p.rnk, 0 as part, p.likes,
           coalesce((select max(th.total) from thread th where th.thread_id = p.id), 0)::integer as replies
    from page p
    union all
    select th.id, p.rnk, 1 as part, null::integer, null::integer
    from thread th
    join page p on p.id = th.thread_id
    where th.rn <= 20
    union all
    select pr.id, 0::bigint, -1 as part, null::integer, null::integer
    from pinned_reply pr
  )
  select
    c.id,
    -- A moderation-removed comment NEVER sends its body to the client.
    case when c.hidden_at is not null then null else c.body end,
    c.created_at,
    c.updated_at,
    -- A tombstone is nobody's to delete; a live comment stays owner-deletable.
    case when c.hidden_at is not null then false else (auth.uid() = c.user_id) end,
    -- No author identity leaks from a tombstone.
    case
      when c.hidden_at is not null then null
      else coalesce(ap.external_name, case when c.user_id = s.user_id then 'Creator' else 'A DM' end)
    end,
    (c.hidden_at is not null),
    c.reply_to_id,
    c.thread_id,
    -- The maker's own live comment, only with the maker's consent to be shown as such (195); never a tombstone's.
    (c.hidden_at is null and c.user_id = s.user_id and coalesce(ap.public_identity_opt_in, false)),
    -- Shown pinned only at the page's head and only while live: the pinned top comment, or the pinned reply's head row (its
    -- place in its thread is not marked again).
    (pk.part = -1 or (pk.part = 0 and c.pinned_at is not null and c.hidden_at is null)),
    case when pk.part = 0 then pk.likes
         when c.hidden_at is not null then 0
         else (select count(*)::integer from public.gallery_comment_votes v where v.comment_id = c.id) end,
    pk.replies,
    -- The pinned reply's head: the name of the one it answers as the page shows it ("A DM" where the page shows no name: a
    -- tombstone shows none).
    case when pk.part = -1 then
      case when a.hidden_at is not null then 'A DM'
           else coalesce(aap.external_name, case when a.user_id = s.user_id then 'Creator' else 'A DM' end) end
    end
  from picked pk
  join public.gallery_comments c on c.id = pk.id
  join public.settlements s on s.id = c.settlement_id
  left join public.profiles ap on ap.id = c.user_id
  left join public.gallery_comments a on a.id = c.reply_to_id
  left join public.profiles aap on aap.id = a.user_id
  order by pk.rnk, pk.part, c.created_at, c.id;
end;
$$;
revoke execute on function public.list_gallery_comments(uuid, text, integer, timestamptz, uuid) from public;
grant execute on function public.list_gallery_comments(uuid, text, integer, timestamptz, uuid) to authenticated, anon;

-- The one-argument reader of 172 stands as the default: the first page, "top". (The order is required above, so a call with one
-- argument always means this one.)
create or replace function public.list_gallery_comments(target_settlement_id uuid)
returns table (
  id uuid,
  body text,
  created_at timestamptz,
  updated_at timestamptz,
  can_delete boolean,
  author_label text,
  moderated boolean,
  reply_to_id uuid,
  thread_id uuid,
  is_maker boolean,
  is_pinned boolean,
  like_count integer,
  reply_count integer,
  answering_label text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select * from public.list_gallery_comments(target_settlement_id, 'top', null, null, null);
$$;
revoke execute on function public.list_gallery_comments(uuid) from public;
grant execute on function public.list_gallery_comments(uuid) to authenticated, anon;

comment on function public.list_gallery_comments(uuid, text, integer, timestamptz, uuid) is
  'Reader list for gallery comments and their replies, a page at a time. Order "top" (likes, ties newest, then id) or "newest"; the maker''s pinned live comment first on the first page; 20 top comments after a keyset cursor, each followed by its first 20 replies oldest first, with like_count and reply_count. Author-deleted (deleted_at) rows are omitted with every reply under them; moderation-removed (hidden_at) rows are TOMBSTONES (body/author nulled, no likes, never pinned). is_maker marks the maker''s live comments, with the maker''s consent. The hidden body never reaches the client.';

-- ── 8b. list_gallery_comment_replies: a comment's further replies, 20 at a time ─────────────────────────
-- Of a top-level comment that stands (not removed by its author) on a public settlement: its replies that stand, oldest first,
-- after a cursor (the last reply already shown: its created_at and id, whole or not at all).
create or replace function public.list_gallery_comment_replies(
  target_comment_id uuid,
  p_after_created_at timestamptz default null,
  p_after_id uuid default null
)
returns table (
  id uuid,
  body text,
  created_at timestamptz,
  updated_at timestamptz,
  can_delete boolean,
  author_label text,
  moderated boolean,
  reply_to_id uuid,
  thread_id uuid,
  is_maker boolean,
  is_pinned boolean,
  like_count integer,
  reply_count integer,
  answering_label text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
  if (p_after_created_at is null) <> (p_after_id is null) then
    raise exception 'Incomplete cursor';
  end if;

  return query
  select
    c.id,
    case when c.hidden_at is not null then null else c.body end,
    c.created_at,
    c.updated_at,
    case when c.hidden_at is not null then false else (auth.uid() = c.user_id) end,
    case
      when c.hidden_at is not null then null
      else coalesce(ap.external_name, case when c.user_id = s.user_id then 'Creator' else 'A DM' end)
    end,
    (c.hidden_at is not null),
    c.reply_to_id,
    c.thread_id,
    (c.hidden_at is null and c.user_id = s.user_id and coalesce(ap.public_identity_opt_in, false)),
    false,
    case when c.hidden_at is not null then 0
         else (select count(*)::integer from public.gallery_comment_votes v where v.comment_id = c.id) end,
    null::integer,
    null::text
  from public.gallery_comments c
  join public.gallery_comments top on top.id = c.thread_id
  join public.settlements s on s.id = c.settlement_id
  left join public.profiles ap on ap.id = c.user_id
  where c.thread_id = target_comment_id
    and top.reply_to_id is null
    and top.deleted_at is null
    and s.is_public = true
    and c.deleted_at is null
    and public._gallery_comment_shown(c.id)
    and (p_after_id is null or (c.created_at, c.id) > (p_after_created_at, p_after_id))
  order by c.created_at, c.id
  limit 20;
end;
$$;
revoke execute on function public.list_gallery_comment_replies(uuid, timestamptz, uuid) from public;
grant execute on function public.list_gallery_comment_replies(uuid, timestamptz, uuid) to authenticated, anon;

-- ── 8c. pin_gallery_comment / unpin_gallery_comment: the maker's one pin ──────────────────────────────
-- Only the settlement's owner, signed in with an active account; only a live comment or reply shown on that settlement.
-- Pinning another moves the pin. Every refusal is the comment's own "Comment is not available".
create or replace function public.pin_gallery_comment(target_comment_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_settlement uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;

  select c.settlement_id into v_settlement
    from public.gallery_comments c
    join public.settlements s on s.id = c.settlement_id
    where c.id = target_comment_id
      and c.deleted_at is null
      and c.hidden_at is null
      and s.is_public = true
      and s.user_id = auth.uid();
  if not found or not public._gallery_comment_shown(target_comment_id) then
    raise exception 'Comment is not available';
  end if;

  update public.gallery_comments
    set pinned_at = null
    where settlement_id = v_settlement and pinned_at is not null and id <> target_comment_id;
  update public.gallery_comments
    set pinned_at = now()
    where id = target_comment_id;
end;
$$;

revoke execute on function public.pin_gallery_comment(uuid) from public, anon;
grant execute on function public.pin_gallery_comment(uuid) to authenticated;

create or replace function public.unpin_gallery_comment(target_comment_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;

  update public.gallery_comments c
    set pinned_at = null
    from public.settlements s
    where c.id = target_comment_id
      and s.id = c.settlement_id
      and s.user_id = auth.uid();
  if not found then
    raise exception 'Comment is not available';
  end if;
end;
$$;

revoke execute on function public.unpin_gallery_comment(uuid) from public, anon;
grant execute on function public.unpin_gallery_comment(uuid) to authenticated;

-- ── 9. list_gallery_comment_mention_names: the @ list ──────────────────────────
-- By public name only, the nameable of a public settlement, the caller left out. Signed-in readers only.
create or replace function public.list_gallery_comment_mention_names(target_settlement_id uuid)
returns table (name text)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select distinct n.name
  from public._gallery_comment_nameable(target_settlement_id) n
  where auth.uid() is not null
    and n.user_id <> auth.uid()
  order by n.name;
$$;

revoke execute on function public.list_gallery_comment_mention_names(uuid) from public, anon;
grant execute on function public.list_gallery_comment_mention_names(uuid) to authenticated;

-- ── 10. The notices' readers and writers: the caller's own, and nobody else's ───
-- A notice shows only what the settlement's page shows every reader: its public name and link, the writer's name as the page
-- prints it, the first words of the comment. A notice whose comment is hidden, removed, or off the page, or whose settlement is
-- no longer public, is neither listed nor counted.
create or replace function public.list_my_gallery_comment_notices(p_limit integer default 50)
returns table (
  id uuid,
  kind text,
  created_at timestamptz,
  read_at timestamptz,
  settlement_name text,
  settlement_slug text,
  author_label text,
  excerpt text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    n.id,
    n.kind,
    n.created_at,
    n.read_at,
    coalesce(nullif(btrim(s.gallery_title), ''), s.name) as settlement_name,
    s.public_slug as settlement_slug,
    coalesce(ap.external_name, case when c.user_id = s.user_id then 'Creator' else 'A DM' end) as author_label,
    left(c.body, 140) as excerpt
  from public.gallery_comment_notices n
  join public.gallery_comments c on c.id = n.comment_id
  join public.settlements s on s.id = c.settlement_id
  left join public.profiles ap on ap.id = c.user_id
  where n.recipient_id = auth.uid()
    and c.deleted_at is null
    and c.hidden_at is null
    and s.is_public = true
    and public._gallery_comment_shown(c.id)
  order by n.created_at desc, n.id desc
  limit greatest(1, least(coalesce(p_limit, 50), 100));
$$;

revoke execute on function public.list_my_gallery_comment_notices(integer) from public, anon;
grant execute on function public.list_my_gallery_comment_notices(integer) to authenticated;

create or replace function public.get_my_gallery_comment_notice_unread_count()
returns integer
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select count(*)::integer
  from public.gallery_comment_notices n
  join public.gallery_comments c on c.id = n.comment_id
  join public.settlements s on s.id = c.settlement_id
  where n.recipient_id = auth.uid()
    and n.read_at is null
    and c.deleted_at is null
    and c.hidden_at is null
    and s.is_public = true
    and public._gallery_comment_shown(c.id);
$$;

revoke execute on function public.get_my_gallery_comment_notice_unread_count() from public, anon;
grant execute on function public.get_my_gallery_comment_notice_unread_count() to authenticated;

create or replace function public.mark_gallery_comment_notice_read(p_notice_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_read_at timestamptz;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  update public.gallery_comment_notices
    set read_at = coalesce(read_at, now())
    where id = p_notice_id and recipient_id = auth.uid()
    returning read_at into v_read_at;
  if not found then
    raise exception 'Notice not found';
  end if;
  return v_read_at;
end;
$$;

revoke execute on function public.mark_gallery_comment_notice_read(uuid) from public, anon;
grant execute on function public.mark_gallery_comment_notice_read(uuid) to authenticated;

create or replace function public.clear_gallery_comment_notice(p_notice_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  delete from public.gallery_comment_notices
    where id = p_notice_id and recipient_id = auth.uid();
  if not found then
    raise exception 'Notice not found';
  end if;
end;
$$;

revoke execute on function public.clear_gallery_comment_notice(uuid) from public, anon;
grant execute on function public.clear_gallery_comment_notice(uuid) to authenticated;

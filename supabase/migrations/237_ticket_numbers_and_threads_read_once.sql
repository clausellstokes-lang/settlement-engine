-- ----------------------------------------------------------------------------
-- 237_ticket_numbers_and_threads_read_once.sql
--
-- A TICKET'S NUMBER OF ANY LENGTH; A THREAD OF COMMENTS READ ONCE (the twenty-fifth chair's order of 2026-12-22). Joins after 236.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 236.
--
-- -- WHAT THIS DOES
--   1. format_ticket_number(bigint): 055's body; the number keeps every digit it has, padded to six where it is shorter. Its search
--      path is `public, pg_temp` (094's convention).
--   2. _gallery_comments_standing(uuid[]), NEW, for no client role: of the comments given, those that stand on their page: neither
--      the comment nor any comment it answers, up to its thread's top, was removed by its author. Each comment is read once up and
--      once down, whatever its depth (each `offset 0` keeps a step a read of the index 221 made).
--   3. Six readers, each its last body with one line that asks 2 once for all its comments: list_gallery_comments(uuid, text, integer,
--      timestamptz, uuid), list_gallery_comment_replies(uuid, timestamptz, uuid) and _gallery_comment_nameable(uuid), from 231;
--      get_gallery_comment_votes(uuid), from 218, which counts the likes of the comments that stand;
--      list_my_gallery_comment_notices(integer) and get_my_gallery_comment_notice_unread_count(), from 221.
--   _gallery_comment_shown(uuid) stands: a reply, a pin and the pinned reply ask it of one comment.
--
-- -- WHAT THIS DOES NOT DO
--   No table, column, index, row, row rule or trigger is touched; every signature, return shape, order and grant stands; no
--   ticket's stored number is changed.
--
-- @rollback: restate format_ticket_number from 055, get_gallery_comment_votes from 218, the two notices' readers from 221 and the three
--   comments' readers from 231; drop function public._gallery_comments_standing(uuid[]). No data moves either way.
-- ----------------------------------------------------------------------------

-- -- 1. the ticket's number: 055's body ---------------------------------------
create or replace function public.format_ticket_number(p_n bigint)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select 'SF-' || lpad(p_n::text, greatest(6, length(p_n::text)), '0');
$$;

-- -- 2. of these comments, the ones that stand --------------------------------
create or replace function public._gallery_comments_standing(target_ids uuid[])
returns setof uuid
language sql
stable
set search_path = public, pg_temp
as $$
  with recursive up as (
    -- the comments given and every comment they answer, up to each thread's top
    select c.id, c.reply_to_id, c.deleted_at
      from (select distinct u.x from unnest(target_ids) as u(x)) as t
      join public.gallery_comments c on c.id = t.x
    union
    select p.id, p.reply_to_id, p.deleted_at
      from up
      cross join lateral (select g.id, g.reply_to_id, g.deleted_at from public.gallery_comments g where g.id = up.reply_to_id offset 0) as p
  ), gone as (
    -- each removed one, and every comment under it
    select up.id from up where up.deleted_at is not null
    union
    select r.id
      from gone
      cross join lateral (select g.id from public.gallery_comments g where g.reply_to_id = gone.id offset 0) as r
  )
  select t.x
    from (select distinct u.x from unnest(target_ids) as u(x)) as t
    join up on up.id = t.x
   where not exists (select 1 from gone where gone.id = t.x);
$$;
revoke all on function public._gallery_comments_standing(uuid[]) from public, anon, authenticated;

-- -- 3a. 231's _gallery_comment_nameable --------------------------------------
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
    and c.id in (select st.id from public._gallery_comments_standing(array(select x.id from public.gallery_comments x where x.settlement_id = target_settlement_id)) as st(id)); -- 237
$$;
revoke all on function public._gallery_comment_nameable(uuid) from public, anon, authenticated;

-- -- 3b. 231's list_gallery_comments, a page at a time ------------------------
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
      and r.id in (select st.id from public._gallery_comments_standing(array(select x.id from public.gallery_comments x join page px on px.id = x.thread_id)) as st(id)) -- 237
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
    -- The maker's own live comment (231: whatever 195's switch says); never a tombstone's.
    (c.hidden_at is null and c.user_id = s.user_id),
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

-- -- 3c. 231's list_gallery_comment_replies -----------------------------------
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
    (c.hidden_at is null and c.user_id = s.user_id),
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
    and c.id in (select st.id from public._gallery_comments_standing(array(select x.id from public.gallery_comments x where x.thread_id = target_comment_id)) as st(id)) -- 237
    and (p_after_id is null or (c.created_at, c.id) > (p_after_created_at, p_after_id))
  order by c.created_at, c.id
  limit 20;
end;
$$;
revoke execute on function public.list_gallery_comment_replies(uuid, timestamptz, uuid) from public;
grant execute on function public.list_gallery_comment_replies(uuid, timestamptz, uuid) to authenticated, anon;

-- -- 3d. 218's get_gallery_comment_votes --------------------------------------
create or replace function public.get_gallery_comment_votes(target_settlement_id uuid)
returns table (comment_id uuid, vote_count integer, voted boolean)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    v.comment_id,
    count(*)::integer as vote_count,
    coalesce(bool_or(v.user_id = auth.uid()), false) as voted
  from public.gallery_comment_votes v
  join public.gallery_comments c on c.id = v.comment_id
  join public.settlements s on s.id = c.settlement_id
  where c.settlement_id = target_settlement_id
    and c.deleted_at is null
    and c.hidden_at is null
    and s.is_public = true
    and c.id in (select st.id from public._gallery_comments_standing(array(select x.id from public.gallery_comments x where x.settlement_id = target_settlement_id)) as st(id)) -- 237
  group by v.comment_id;
$$;
revoke execute on function public.get_gallery_comment_votes(uuid) from public;
grant execute on function public.get_gallery_comment_votes(uuid) to authenticated, anon;

-- -- 3e. 221's two readers of a member's own notices --------------------------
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
    and c.id in (select st.id from public._gallery_comments_standing(array(select x.comment_id from public.gallery_comment_notices x where x.recipient_id = auth.uid())) as st(id)) -- 237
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
    and c.id in (select st.id from public._gallery_comments_standing(array(select x.comment_id from public.gallery_comment_notices x where x.recipient_id = auth.uid() and x.read_at is null)) as st(id)); -- 237
$$;
revoke execute on function public.get_my_gallery_comment_notice_unread_count() from public, anon;
grant execute on function public.get_my_gallery_comment_notice_unread_count() to authenticated;

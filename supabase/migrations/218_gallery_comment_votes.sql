-- ────────────────────────────────────────────────────────────────────────────
-- 218_gallery_comment_votes.sql: one up vote on a Gallery comment (GALLERY VISITOR 1, unit 2; the owner's words of
-- 2026-12-15, "comments get up votes as well" and "actually no downvote"; the twenty-first chair's X-5 point 2 (a)).
--
-- WHAT
--   A signed-in reader may give a live comment on a public settlement ONE up vote, and take it back. A vote has no direction:
--   there is no down vote anywhere. The comment shows its count, and the reader whether they voted.
--
-- POSTURE: mirrors gallery_reactions (145) and gallery_votes (019 + 059 + 125 + 131) EXACTLY:
--   • RLS on; owner-scoped SELECT/DELETE; INSERT requires the caller BE the user, the account be active, and the comment be
--     live (not author-deleted, not moderation-hidden) on a public settlement.
--   • Every client write goes through the SECURITY DEFINER toggle below, which re-checks sign-in and account status and
--     consumes the SHARED velocity counter (_consume_action_rate_limit, 125) under its own key 'gallery_comment_vote': at most
--     120 accepted toggles an hour a user.
--   • The read (get_gallery_comment_votes) returns, for a public settlement, each LIVE comment's count and whether the caller
--     voted; it names no voter. A moderation-hidden or author-deleted comment returns nothing, so a tombstone carries no count.
--   • The comment reader (list_gallery_comments, 172) is NOT changed.
--
-- OPERATOR
--   • NOT APPLIED BY ANY SEAT. The owner applies it by his own hands (`supabase db push`), AFTER 125 (velocity), 169 and 172
--     (the comment's hidden_at). Until he has, the client's switch `GALLERY_COMMENT_VOTES_ON` (src/config/galleryCommentVotes.js) stays OFF and
--     nothing promises a vote that cannot be stored.
--   • Additive; idempotent (if-not-exists / drop-if-exists + create).
--   • @rollback: drop function public.toggle_gallery_comment_vote(uuid);
--     drop function public.get_gallery_comment_votes(uuid);
--     drop table public.gallery_comment_votes;
-- ────────────────────────────────────────────────────────────────────────────

-- ── 1. The votes table ────────────────────────────────────────────────────────
create table if not exists public.gallery_comment_votes (
  comment_id uuid not null references public.gallery_comments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

alter table public.gallery_comment_votes enable row level security;

-- The aggregate groups by comment: the primary key already leads on comment_id.

-- ── 2. RLS: the gallery_reactions posture ─────────────────────────────────────
drop policy if exists "Users can read their own gallery comment votes" on public.gallery_comment_votes;
create policy "Users can read their own gallery comment votes"
  on public.gallery_comment_votes
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can vote on live gallery comments" on public.gallery_comment_votes;
create policy "Users can vote on live gallery comments"
  on public.gallery_comment_votes
  for insert
  with check (
    auth.uid() = user_id
    and public.account_is_active(auth.uid())
    and exists (
      select 1 from public.gallery_comments c
      join public.settlements s on s.id = c.settlement_id
      where c.id = comment_id
        and c.deleted_at is null
        and c.hidden_at is null
        and s.is_public = true
    )
  );

drop policy if exists "Users can remove their own gallery comment votes" on public.gallery_comment_votes;
create policy "Users can remove their own gallery comment votes"
  on public.gallery_comment_votes
  for delete
  using (auth.uid() = user_id);

-- ── 3. toggle_gallery_comment_vote: the reaction toggle's body shape ──────────
create or replace function public.toggle_gallery_comment_vote(target_comment_id uuid)
returns table (vote_count integer, voted boolean)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in to vote';
  end if;
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;

  -- Velocity guard (125 infra): at most 120 accepted toggles an hour a user.
  if public._consume_action_rate_limit(auth.uid(), 'gallery_comment_vote', 3600) > 120 then
    raise exception 'You are voting too quickly. Please slow down and try again shortly.';
  end if;

  perform 1
    from public.gallery_comments c
    join public.settlements s on s.id = c.settlement_id
    where c.id = target_comment_id
      and c.deleted_at is null
      and c.hidden_at is null
      and s.is_public = true;
  if not found then
    raise exception 'Comment is not available';
  end if;

  if exists (
    select 1 from public.gallery_comment_votes v
    where v.comment_id = target_comment_id and v.user_id = auth.uid()
  ) then
    delete from public.gallery_comment_votes v
      where v.comment_id = target_comment_id and v.user_id = auth.uid();
  else
    insert into public.gallery_comment_votes(comment_id, user_id)
      values (target_comment_id, auth.uid())
      on conflict do nothing;
  end if;

  return query
    select count(*)::integer as vote_count,
           coalesce(bool_or(v.user_id = auth.uid()), false) as voted
    from public.gallery_comment_votes v
    where v.comment_id = target_comment_id;
end;
$$;

revoke execute on function public.toggle_gallery_comment_vote(uuid) from public;
grant execute on function public.toggle_gallery_comment_vote(uuid) to authenticated;

comment on function public.toggle_gallery_comment_vote(uuid) is
  'Toggle the caller''s one up vote on a live comment of a public settlement (GALLERY VISITOR 1; a vote has no direction). Auth-only; banned-account gated; 120/h velocity ceiling through the shared 125 counter. Returns the comment''s count and whether the caller voted.';

-- ── 4. get_gallery_comment_votes: each live comment's count, anon-safe ────────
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
  group by v.comment_id;
$$;

revoke execute on function public.get_gallery_comment_votes(uuid) from public;
grant execute on function public.get_gallery_comment_votes(uuid) to authenticated, anon;

comment on function public.get_gallery_comment_votes(uuid) is
  'Each live comment''s up-vote count on a public settlement and whether the caller voted (GALLERY VISITOR 1). Names no voter; a hidden or deleted comment returns nothing.';

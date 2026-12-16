-- ════════════════════════════════════════════════════════════════════════════
-- 222: a saved settlement is shared ONE WAY AT A TIME, and has TWO DESCRIPTIONS
-- ════════════════════════════════════════════════════════════════════════════
-- SHARE MODEL 1 (the twenty-first chair's seating of 2026-12-16, on the owner's words of that morning:
-- "Player view and private link are the same thing. Public and player/private are mutually exclusive.",
-- "Switching between public and private should not delete comments or likes", and the character limit
-- of the Gallery's description). WRITTEN, NOT APPLIED: the owner applies it after 220 and 221.
--
-- THE MODEL. A saved settlement is shared in exactly one way, or not at all:
--   Public        is_public = true. Listed in the Gallery at its public_slug.
--   Private link  is_public = false and unlisted_slug is not null. The players' page at unlisted_slug.
--   Not shared    is_public = false and unlisted_slug is null.
-- The server never holds both: a constraint refuses is_public together with a players' link (G1).
--
-- THE PARKED LINK. When a settlement with a private link is made Public, its link is kept in its own
-- column, parked_unlisted_slug, where no read of the players' page finds it (get_unlisted_dossier and
-- get_unlisted_dossier_version key on unlisted_slug alone and are not re-created here). The parked link
-- opens the public page and nothing more: get_private_link_target(slug) answers the public slug of a
-- Public settlement whose parked link it is, and nothing else (G4). Made Private link again, the parked
-- link comes back as the players' link, so the players' bookmarks still work. Stop sharing ends both
-- (G3). The Gallery address is never a players' link (G2). Players' links are one namespace: a slug that
-- any row holds in either column is held by no other row, on every write path (G4, against any account). A
-- settlement an admin has taken down is read through no road and shared again by no switch (G10).
--
-- NOTHING IS DELETED (G5). No function here deletes a comment, a reply, a like, a comment's like, a
-- reaction, a pin, a view or the view count, and none clears a share choice other than the one switched
-- (G8, G9): the hides, the import switch, the mode, the narrated switch, "Reveal DM-private content",
-- the title, the descriptions, the picture and the tags stay as they are on every switch.
--
-- WHILE NOT PUBLIC NOTHING OF THE COMMUNITY IS SERVED OR WRITTEN (G6). The community's reads and writes
-- already key on is_public (019, 059, 131, 145, 172, 195, 218, 219), and since 213 no end-user rule writes
-- those tables; this file adds the condition to the four "their own rows" read rules and to
-- delete_gallery_comment.
--
-- TWO DESCRIPTIONS (G7). "Summary": a new plain-text column, gallery_summary, at most 160 characters,
-- every character visible. "Description": today's column, gallery_description (rich text), at most 4,000
-- VISIBLE characters: markup does not count, and an entity counts as the one character it shows. A
-- trigger refuses a longer text on every write path, and only when the text changes, so a row that holds a
-- longer text today takes this migration and keeps saving its other columns. The summary is served by its
-- own read, get_gallery_summaries, so no read of the public page or of the players' page changes.
--
-- Re-created here (none of them by 220 or 221): publish_settlement (105's body, and the link parked),
-- unpublish_settlement (059's body, and the parked link ended), share_settlement_unlisted and
-- revoke_settlement_unlisted (209's bodies, one way at a time), delete_gallery_comment (059's body, and
-- the settlement Public). New: stop_sharing_settlement, get_private_link_target, get_gallery_summaries,
-- _gallery_visible_length, _gallery_text_limits, _settlement_is_public, _settlement_link_namespace,
-- _settlement_takedown_guard; the table settlement_link_slugs.
--
-- ROLLBACK (by hand, in this order): drop trigger trg_gallery_text_limits on public.settlements; drop trigger
-- trg_settlement_link_namespace on public.settlements; drop trigger trg_settlement_takedown_guard on
-- public.settlements; drop table public.settlement_link_slugs; drop the eight new functions;
-- re-run the bodies of 105, 059, 209 named above and the read rules of 019, 145 and
-- 218; update public.settlements set unlisted_slug = parked_unlisted_slug, visibility = 'unlisted'
-- where parked_unlisted_slug is not null; alter table public.settlements drop constraint
-- settlements_one_way, drop column parked_unlisted_slug, drop column gallery_summary.

set local lock_timeout = '5s';

-- ── 1. the columns ─────────────────────────────────────────────────────────────────────────────────
alter table public.settlements add column if not exists parked_unlisted_slug text;
alter table public.settlements add column if not exists gallery_summary text not null default '';
create unique index if not exists settlements_parked_unlisted_slug_key
  on public.settlements (parked_unlisted_slug) where parked_unlisted_slug is not null;

-- ── 2. one way at a time: a row shared both ways today keeps Public, and its link is parked ───────────
update public.settlements
   set parked_unlisted_slug = unlisted_slug, unlisted_slug = null, visibility = 'public'
 where is_public = true and unlisted_slug is not null;

alter table public.settlements drop constraint if exists settlements_one_way;
alter table public.settlements
  add constraint settlements_one_way check (not (is_public and unlisted_slug is not null));

-- ── 2b. one namespace for players' links: a slug held by one row, in either column, is held by no other ──
-- Every slug a row holds as unlisted_slug or parked_unlisted_slug takes its place in this table, keyed by the
-- slug alone, on every write to either column (the owner's own write and the server's functions alike). Its
-- primary key serialises two writers of one slug: the second finds the first's place and is refused. A row
-- moving its own slug between its two columns keeps its place.
create table if not exists public.settlement_link_slugs (
  slug text primary key,
  settlement_id uuid not null references public.settlements(id) on delete cascade
);
alter table public.settlement_link_slugs enable row level security;
revoke all on public.settlement_link_slugs from public, anon, authenticated;
create index if not exists settlement_link_slugs_settlement_idx on public.settlement_link_slugs (settlement_id);

insert into public.settlement_link_slugs (slug, settlement_id)
  select x.slug, x.id
    from (select unlisted_slug as slug, id from public.settlements where unlisted_slug is not null
          union all
          select parked_unlisted_slug, id from public.settlements where parked_unlisted_slug is not null) x
  on conflict (slug) do nothing;

create or replace function public._settlement_link_namespace()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  s text;
begin
  delete from public.settlement_link_slugs l
   where l.settlement_id = new.id
     and l.slug is distinct from new.unlisted_slug
     and l.slug is distinct from new.parked_unlisted_slug;
  foreach s in array array_remove(array[new.unlisted_slug, new.parked_unlisted_slug], null) loop
    insert into public.settlement_link_slugs (slug, settlement_id) values (s, new.id)
      on conflict (slug) do nothing;
    if exists (select 1 from public.settlement_link_slugs l where l.slug = s and l.settlement_id <> new.id) then
      raise exception 'This link belongs to another settlement'
        using errcode = '23505', constraint = 'settlement_link_slugs_pkey';
    end if;
  end loop;
  return null;
end;
$$;
revoke all on function public._settlement_link_namespace() from public, anon, authenticated;

drop trigger if exists trg_settlement_link_namespace on public.settlements;
create trigger trg_settlement_link_namespace
  after insert or update of unlisted_slug, parked_unlisted_slug on public.settlements
  for each row execute function public._settlement_link_namespace();

-- ── 2c. a settlement an admin has taken down is shared by no way ─────────────────────────────────────
-- An admin's soft delete (053) ends the Gallery listing alone. At the take-down the players' link is parked, where no
-- read finds it while the settlement is not Public, and while the settlement stays taken down no write makes it Public
-- or gives it a players' link: the owner's switches are refused. A restore lifts the refusal; the parked link stays the
-- owner's, to come back by a later switch to Private link. (A ban, 171, already ends both and refuses both.)
create or replace function public._settlement_takedown_guard()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.admin_deleted_at is not null then
    if tg_op = 'UPDATE' and old.admin_deleted_at is null then
      new.parked_unlisted_slug := coalesce(new.unlisted_slug, new.parked_unlisted_slug);
      new.unlisted_slug := null;
      new.visibility := 'public';
    end if;
    if new.is_public or new.unlisted_slug is not null then
      raise exception 'This settlement was taken down and cannot be shared' using errcode = 'check_violation';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public._settlement_takedown_guard() from public, anon, authenticated;

drop trigger if exists trg_settlement_takedown_guard on public.settlements;
create trigger trg_settlement_takedown_guard
  before insert or update on public.settlements
  for each row execute function public._settlement_takedown_guard();

-- ── 3. the two limits, by visible count, on every write ────────────────────────────────────────────
create or replace function public._gallery_visible_length(t text)
returns integer
language sql
immutable
set search_path = public, pg_temp
as $$
  select char_length(regexp_replace(regexp_replace(coalesce(t, ''), '<[^>]*>', '', 'g'),
    '&(#[0-9]+|#[xX][0-9a-fA-F]+|[A-Za-z][A-Za-z0-9]*);', '_', 'g'));
$$;

create or replace function public._gallery_text_limits()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if (tg_op = 'INSERT' or new.gallery_summary is distinct from old.gallery_summary)
     and char_length(coalesce(new.gallery_summary, '')) > 160 then
    raise exception 'The summary is longer than 160 characters' using errcode = '22001';
  end if;
  if (tg_op = 'INSERT' or new.gallery_description is distinct from old.gallery_description)
     and public._gallery_visible_length(new.gallery_description) > 4000 then
    raise exception 'The description is longer than 4,000 characters' using errcode = '22001';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_gallery_text_limits on public.settlements;
create trigger trg_gallery_text_limits
  before insert or update of gallery_summary, gallery_description on public.settlements
  for each row execute function public._gallery_text_limits();

revoke all on function public._gallery_visible_length(text) from public, anon, authenticated;
revoke all on function public._gallery_text_limits() from public, anon, authenticated;

-- ── 4. publish: 105's body, and a players' link parked ───────────────────────────────────────────────
create or replace function public.publish_settlement(target_id uuid)
returns text                                          -- the slug
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  existing_slug text;
  new_slug      text;
  state         jsonb;
  taken         text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  -- Trust-boundary gate (059): a banned/disabled/soft-deleted account cannot
  -- publish, even with a still-valid JWT.
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;

  -- Owner check: the row must belong to the calling user.
  select public_slug, campaign_state into existing_slug, state
    from public.settlements
    where id = target_id and user_id = auth.uid();
  if not found then
    raise exception 'Not found or not owned by caller';
  end if;

  -- Canon gate (018, restored by 105): a settlement with a campaign lifecycle
  -- may only be shared once canonized. Mirrors the client's isCampaignCanonized:
  -- NULL campaign_state = no lifecycle = publishable.
  if state is not null
     and coalesce(state->>'phase', '') <> 'canon'
     and coalesce(state->>'canonizedAt', '') = ''
     and coalesce(state->'worldState'->>'canonizedAt', '') = ''
  then
    raise exception 'Only canonized settlements can be shared publicly';
  end if;

  -- 222: one way at a time. A players' link is parked (it opens the public page), never ended.
  if existing_slug is null then
    -- Mint a fresh slug; retry on the (vanishingly rare) collision.
    loop
      new_slug := public._make_public_slug();
      begin
        update public.settlements
          set is_public = true,
              public_slug = new_slug,
              published_at = now(),
              parked_unlisted_slug = coalesce(unlisted_slug, parked_unlisted_slug),
              unlisted_slug = null,
              visibility = 'public'
          where id = target_id;
        existing_slug := new_slug;
        exit;
      exception when unique_violation then
        -- 222: only a taken public slug is cured by a new one; any other collision is raised, never looped on
        get stacked diagnostics taken = constraint_name;
        if taken is distinct from 'settlements_public_slug_unique' then raise; end if;
      end;
    end loop;
  else
    -- Re-publish (was unshared, now sharing again): keep the existing
    -- slug so old links continue to resolve.
    update public.settlements
      set is_public = true,
          published_at = now(),
          parked_unlisted_slug = coalesce(unlisted_slug, parked_unlisted_slug),
          unlisted_slug = null,
          visibility = 'public'
      where id = target_id;
  end if;

  return existing_slug;
end;
$$;

-- ── 5. unpublish: 059's body, and the parked link ended (Stop sharing from Public) ────────────────────
create or replace function public.unpublish_settlement(target_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;

  perform 1 from public.settlements
    where id = target_id and user_id = auth.uid();
  if not found then
    raise exception 'Not found or not owned by caller';
  end if;

  update public.settlements
    set is_public = false,
        parked_unlisted_slug = null
    where id = target_id;
  -- Note: we deliberately keep public_slug and published_at so future
  -- re-publishes restore the same URL. Setting is_public=false alone
  -- makes the RLS policy stop returning the row to anon callers.
  -- 222: the parked players' link ends with it: after Stop sharing neither address opens it.
end;
$$;

-- ── 6. the private link: 209's body, one way at a time ────────────────────────────────────────────────
create or replace function public.share_settlement_unlisted(target_id uuid)
returns text
language plpgsql security definer set search_path = public, pg_temp
as $$
declare new_slug text; existing_slug text; parked_slug text; owns boolean;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then raise exception 'account is not active'; end if;
  select true, unlisted_slug, parked_unlisted_slug into owns, existing_slug, parked_slug
    from public.settlements where id = target_id and user_id = auth.uid();
  if owns is null then raise exception 'Not found or not owned by caller'; end if;

  -- (c) The link the players hold stands: an existing slug is returned unchanged,
  -- with no write (222: a settlement with a players' link is not Public, by the constraint).
  if existing_slug is not null then return existing_slug; end if;

  -- 222: from Public, the settlement leaves the Gallery and the link it had comes back.
  if parked_slug is not null then
    update public.settlements
      set is_public = false, visibility = 'unlisted',
          unlisted_slug = parked_slug, parked_unlisted_slug = null
      where id = target_id and user_id = auth.uid();
    return parked_slug;
  end if;

  -- 222: one way at a time; nothing else of the listing is touched (is_featured, public_slug and every
  -- share choice stay). Mint, retrying on the (astronomically unlikely) unique collision.
  loop
    new_slug := public._make_unlisted_slug();
    if exists (select 1 from public.settlements where parked_unlisted_slug = new_slug) then continue; end if;
    begin
      update public.settlements
        set is_public = false, visibility = 'unlisted', unlisted_slug = new_slug,
            published_at = coalesce(published_at, now())
        where id = target_id and user_id = auth.uid();
      exit;
    exception when unique_violation then
      -- retry with a new slug
    end;
  end loop;
  return new_slug;
end;
$$;

create or replace function public.revoke_settlement_unlisted(target_id uuid)
returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  -- 222: the link ends whether it is the players' link or parked behind the public page.
  update public.settlements set unlisted_slug = null, parked_unlisted_slug = null, visibility = 'public'
    where id = target_id and user_id = auth.uid();
  if not found then raise exception 'Not found or not owned by caller'; end if;
end;
$$;

-- ── 7. Stop sharing, in one write: neither address opens it ───────────────────────────────────────────
create or replace function public.stop_sharing_settlement(target_id uuid)
returns void
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  update public.settlements
    set is_public = false, unlisted_slug = null, parked_unlisted_slug = null, visibility = 'public'
    where id = target_id and user_id = auth.uid();
  if not found then raise exception 'Not found or not owned by caller'; end if;
end;
$$;
revoke all on function public.stop_sharing_settlement(uuid) from public, anon;
grant execute on function public.stop_sharing_settlement(uuid) to authenticated;

-- ── 8. a parked link opens the public page and nothing more ──────────────────────────────────────────
create or replace function public.get_private_link_target(p_slug text)
returns text
language sql stable security definer set search_path = public, pg_temp
as $$
  select s.public_slug
    from public.settlements s
   where s.parked_unlisted_slug = p_slug
     and s.is_public = true
     and s.public_slug is not null
   limit 1;
$$;
revoke all on function public.get_private_link_target(text) from public;
grant execute on function public.get_private_link_target(text) to anon, authenticated;

-- ── 9. the Summary, served for Public settlements alone ──────────────────────────────────────────────
create or replace function public.get_gallery_summaries(p_slugs text[])
returns table (public_slug text, gallery_summary text)
language sql stable security definer set search_path = public, pg_temp
as $$
  select s.public_slug, s.gallery_summary
    from public.settlements s
   where s.public_slug = any (p_slugs[1:200])
     and s.is_public = true;
$$;
revoke all on function public.get_gallery_summaries(text[]) from public;
grant execute on function public.get_gallery_summaries(text[]) to anon, authenticated;

-- ── 10. while not Public, nobody's own rows of the community are read or written ─────────────────────
-- A policy's own subquery on settlements runs under the reader's row security, which shows a reader no row of
-- another's settlement; the one question it asks (is this settlement Public?) is answered by the definer here.
create or replace function public._settlement_is_public(p_id uuid)
returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$
  select coalesce((select s.is_public from public.settlements s where s.id = p_id), false);
$$;
revoke all on function public._settlement_is_public(uuid) from public;
grant execute on function public._settlement_is_public(uuid) to anon, authenticated;

drop policy if exists "Comment authors can read their own gallery comments" on public.gallery_comments;
create policy "Comment authors can read their own gallery comments"
  on public.gallery_comments
  for select
  using (auth.uid() = user_id
    and public._settlement_is_public(settlement_id));

drop policy if exists "Users can read their own gallery votes" on public.gallery_votes;
create policy "Users can read their own gallery votes"
  on public.gallery_votes
  for select
  using (auth.uid() = user_id
    and public._settlement_is_public(settlement_id));

drop policy if exists "Users can read their own gallery reactions" on public.gallery_reactions;
create policy "Users can read their own gallery reactions"
  on public.gallery_reactions
  for select
  using (auth.uid() = user_id
    and public._settlement_is_public(settlement_id));

drop policy if exists "Users can read their own gallery comment votes" on public.gallery_comment_votes;
create policy "Users can read their own gallery comment votes"
  on public.gallery_comment_votes
  for select
  using (auth.uid() = user_id
    and public._settlement_is_public((select c.settlement_id from public.gallery_comments c where c.id = comment_id)));

create or replace function public.delete_gallery_comment(target_comment_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;

  update public.gallery_comments c
    set deleted_at = now(), updated_at = now()
    where c.id = target_comment_id and c.user_id = auth.uid() and c.deleted_at is null
      -- 222: while the settlement is not Public its comments are not written
      and exists (select 1 from public.settlements s where s.id = c.settlement_id and s.is_public = true);
  if not found then
    raise exception 'Comment not found or not owned by caller';
  end if;
end;
$$;

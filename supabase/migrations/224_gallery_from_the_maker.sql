-- ────────────────────────────────────────────────────────────────────────────
-- 224_gallery_from_the_maker.sql
--
-- "FROM THE MAKER", PAGED (GALLERY VISITOR 1; the owner's words of about 09:11 UTC on 2026-12-16; the twenty-first chair's
-- rulings of 09:25 and 11:34 UTC). Joins after 223.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by his own hands.
--
-- ── WHAT THIS DOES
--   public.list_gallery_from_maker(source_slug, after_score, after_published, after_id): NEW. The maker's other settlements
--   that are LISTED in the Gallery, 20 a page, most liked and viewed first:
--     • the maker is the owner of the listed settlement named by `source_slug`; the one being read is never on a page;
--     • a settlement appears only while it is listed (is_public), not under a moderation ban, not taken down by staff
--       (admin_deleted_at), and its maker's account is not banned, disabled or deleted; a settlement shared by a players' link
--       alone, or unlisted, is on no page;
--     • the order: likes x 20 + views, highest first; then the day it was published, newest first; then its id. The page after
--       a row is asked for by that row's three values (a keyset; no offset).
--   It serves no field the old read (list_gallery_more_by_creator, 147) does not serve, and no maker name at all.
--   Execute: revoked from public, granted to anon and authenticated, as the old read's.
--
-- ── WHAT THIS DOES NOT DO
--   The old read and its grant stay as they are until nothing calls it.
--
-- @rollback: drop function public.list_gallery_from_maker(text, bigint, timestamptz, uuid); the client falls back to no page.
-- ────────────────────────────────────────────────────────────────────────────

create or replace function public.list_gallery_from_maker(
  source_slug text,
  after_score bigint default null,
  after_published timestamptz default null,
  after_id uuid default null
)
returns table (
  id uuid,
  public_slug text,
  name text,
  tier text,
  published_at timestamptz,
  updated_at timestamptz,
  view_count integer,
  is_curated boolean,
  gallery_description text,
  gallery_image_url text,
  gallery_image_alt text,
  gallery_tags text[],
  population integer,
  terrain text,
  government_type text,
  magic_level text,
  stability text,
  primary_resource text,
  threat_level text,
  culture text,
  prosperity text,
  primary_deity text,
  at_war boolean,
  net_votes integer,
  comment_count integer,
  aliveness integer,
  reactions jsonb
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with source as (
    select s.user_id, s.id
      from public.settlements s
     where s.public_slug = source_slug
       and s.is_public = true
       and s.moderation_banned_at is null
       and s.admin_deleted_at is null
     limit 1
  ),
  ranked as (
    select r.*,
           coalesce(r.net_votes, 0)::bigint * 20 + coalesce(r.view_count, 0)::bigint as score,
           coalesce(r.published_at, '-infinity'::timestamptz) as published_key
      from public._gallery_public_tile_rows() r
      join source on r.owner_id = source.user_id and r.id <> source.id
      join public.settlements s on s.id = r.id
      join public.profiles p on p.id = r.owner_id
     where s.is_public = true
       and s.moderation_banned_at is null
       and s.admin_deleted_at is null
       and p.banned_at is null
       and p.disabled_at is null
       and p.deleted_at is null
  )
  select k.id, k.public_slug, k.name, k.tier, k.published_at, k.updated_at, k.view_count, k.is_curated,
         k.gallery_description, k.gallery_image_url, k.gallery_image_alt, k.gallery_tags, k.population, k.terrain,
         k.government_type, k.magic_level, k.stability, k.primary_resource, k.threat_level, k.culture, k.prosperity,
         k.primary_deity, k.at_war, k.net_votes, k.comment_count, k.aliveness, k.reactions
    from ranked k
   where after_score is null
      or (k.score, k.published_key, k.id) < (after_score, coalesce(after_published, '-infinity'::timestamptz), after_id)
   order by k.score desc, k.published_key desc, k.id desc
   limit 20;
$$;

revoke execute on function public.list_gallery_from_maker(text, bigint, timestamptz, uuid) from public;
grant execute on function public.list_gallery_from_maker(text, bigint, timestamptz, uuid) to authenticated, anon;

comment on function public.list_gallery_from_maker(text, bigint, timestamptz, uuid) is
  '224: "From the maker", paged: the maker''s other settlements that are listed (not banned, not taken down, the maker''s account in good standing), 20 a page, ordered by likes x 20 + views, then the day published, then id; the next page by the last row''s three values. Serves no maker name.';

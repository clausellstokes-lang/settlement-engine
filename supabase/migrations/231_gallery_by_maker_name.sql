-- ----------------------------------------------------------------------------
-- 231_gallery_by_maker_name.sql
--
-- A PERSON'S SETTLEMENTS BY THEIR PUBLIC NAME (MAKERS 1; the owner's order of about 18:10 UTC on 2026-12-21; the
-- twenty-fifth chair's seating of MAKERS 1, its (b)). Written 2026-12-21.
--
-- APPLIED NOWHERE: the owner applies it by hand, after 230.
--
-- -- WHAT THIS DOES
--   public.list_gallery_by_maker_name(maker_name, after_score, after_published, after_id): NEW. For a name given, matched
--   against the public name (profiles.external_name) with capitals ignored, it answers ONE value:
--     - null, when the name is not the public name of an active account (not banned, not disabled, not deleted), or breaks
--       the public name's rule (075: letters, digits and the underscore, 3 to 24 long);
--     - else an object: maker_name, the public name in its stored form; settlement_count, how many settlements the list
--       holds in all; settlements, one page of them.
--   The list holds settlements ONLY when that person has chosen to be shown as a maker (profiles.public_identity_opt_in,
--   the consent 220's maker line reads); else it is empty and its count nought. It holds, as 224's read does, only
--   settlements that are listed in the Gallery (is_public), not under a moderation ban, not taken down by staff
--   (admin_deleted_at); a settlement shared by a players' link alone, or unlisted, is never in it.
--   The order and the paging are 224's: likes x 20 + views, highest first; then the day published, newest first; then
--   id; 20 a page; the page after a row is asked for by that row's three values (a keyset; no offset).
--   Each settlement carries no field 224's read does not serve. Nothing else is served: no id of the account, no email,
--   no other name of any account.
--   Execute: revoked from public, granted to anon and authenticated, as 224's read.
--
-- -- WHAT THIS DOES NOT DO
--   No table, column, policy or other function is added or changed.
--
-- @rollback: drop function public.list_gallery_by_maker_name(text, bigint, timestamptz, uuid); the page then reads as a
--   name not found.
-- ----------------------------------------------------------------------------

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
    select p.id, p.external_name, p.public_identity_opt_in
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
      join person on r.owner_id = person.id and person.public_identity_opt_in is true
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
      'settlements', coalesce(
        (select jsonb_agg(to_jsonb(g) - 'score' - 'published_key' order by g.score desc, g.published_key desc, g.id desc)
           from paged g),
        '[]'::jsonb)
    )
  end;
$$;

revoke execute on function public.list_gallery_by_maker_name(text, bigint, timestamptz, uuid) from public;
grant execute on function public.list_gallery_by_maker_name(text, bigint, timestamptz, uuid) to authenticated, anon;

comment on function public.list_gallery_by_maker_name(text, bigint, timestamptz, uuid) is
  '231: a person''s settlements by their public name (capitals ignored): null unless the name is the public name of an active account; else its stored form, the count, and 20 a page of that person''s listed settlements (only when they chose to be shown as a maker), ordered and paged as 224. Serves no id, no email, no other name.';

-- ----------------------------------------------------------------------------
-- 242_kept_as_written_and_as_removed.sql
--
-- WHAT A MAKER WRITES IS KEPT AS WRITTEN; WHAT A PERSON REMOVED STAYS REMOVED
-- (the twenty-fifth chair's order of 2026-12-22). Joins after 241.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 241.
--
--   sync_profile_email(): 064's body. A closed account's name and address stay removed; a change of address is still followed.
--   _gallery_text_limits(): 222's body. An empty Summary is kept as empty text.
--
-- @rollback: restate sync_profile_email from 064 and _gallery_text_limits from 222. The profiles cleared below stay
--   cleared.
-- ----------------------------------------------------------------------------

-- -- 1. a closed account's name and address stay removed --------------------------------------------------
create or replace function public.sync_profile_email()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.profiles
     set email = new.email,
         display_name = coalesce(
           public.profiles.display_name,
           new.raw_user_meta_data->>'full_name',
           new.raw_user_meta_data->>'name'
         ),
         avatar_url = coalesce(
           public.profiles.avatar_url,
           new.raw_user_meta_data->>'avatar_url',
           new.raw_user_meta_data->>'picture'
         ),
         updated_at = now()
   where id = new.id and deleted_at is null; -- 242: never on a closed account
  return new;
end;
$$;

update public.profiles set display_name = null, email = null
 where deleted_at is not null and (display_name is not null or email is not null);

-- -- 2. an empty Summary is kept as empty text ------------------------------------------------------------
create or replace function public._gallery_text_limits()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  new.gallery_summary := coalesce(new.gallery_summary, ''); -- 242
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
revoke all on function public._gallery_text_limits() from public, anon, authenticated;

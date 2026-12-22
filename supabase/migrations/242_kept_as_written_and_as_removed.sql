-- ----------------------------------------------------------------------------
-- 242_kept_as_written_and_as_removed.sql
--
-- WHAT A MAKER WRITES IS KEPT AS WRITTEN; WHAT A PERSON REMOVED STAYS REMOVED
-- (the twenty-fifth chair's order of 2026-12-22). Joins after 241.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 241.
--
--   sync_profile_email(): 064's body. A closed account's name and address stay removed; a change of address is still followed.
--
-- @rollback: restate sync_profile_email from 064. The profiles cleared below stay cleared.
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

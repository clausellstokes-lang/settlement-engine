-- ----------------------------------------------------------------------------
-- 249_count_of_pictures.sql
--
-- A COUNT OF PICTURES AN ACCOUNT (the twenty-fifth chair's order of 2026-12-22): 300 stored files a bucket, in the three buckets of
-- pictures (gallery-images, map-backdrops, avatars), and only an account that is active adds or changes one. Joins after 248.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 248.
--
--   1. _picture_has_room(text, text), new: whether the caller's own folder of a bucket holds fewer than 300 files beside the one named.
--      It answers about the caller alone. Signed-in accounts may execute it, because the two rules ask it as the account that writes.
--   2. Two restrictive rules on storage.objects, one for a new file and one for a changed file. They narrow the rules of 028, 044 and 223,
--      which stand as they are. A file already stored may be written again at the full count. Reading and removing are not touched.
--
-- Where the role that runs this file may not change the rules of storage they are left as they are, and a warning says so (as 213 and 223).
--
-- @rollback: drop policy "pictures: a count for each account, new" on storage.objects; drop policy "pictures: a count for each account,
--   changed" on storage.objects; drop function public._picture_has_room(text, text). No data moves.
-- ----------------------------------------------------------------------------

-- -- 1. the count ------------------------------------------------------------------------------------------
create or replace function public._picture_has_room(p_bucket text, p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_folder text;
  v_held integer;
begin
  -- the folder the bucket's own rules give the caller: the avatar key in avatars, the account in the other two
  if p_bucket = 'avatars' then
    select p.avatar_key::text into v_folder from public.profiles p where p.id = auth.uid();
  else
    v_folder := auth.uid()::text;
  end if;
  if v_folder is null then return false; end if;
  select count(*)::integer into v_held
    from (select 1 from storage.objects o
           where o.bucket_id = p_bucket
             and o.name like v_folder || '/%'
             and o.name is distinct from p_name
           limit 300) held;
  return v_held < 300;
end;
$$;
revoke all on function public._picture_has_room(text, text) from public, anon;
grant execute on function public._picture_has_room(text, text) to authenticated;

comment on function public._picture_has_room(text, text) is
  '249: whether the caller''s own folder of a picture bucket holds fewer than 300 files beside the one named. Asked by the two restrictive rules on storage.objects.';

-- -- 2. the two rules --------------------------------------------------------------------------------------
do $$ begin if to_regclass('storage.objects') is not null then
  begin
    drop policy if exists "pictures: a count for each account, new" on storage.objects;
    drop policy if exists "pictures: a count for each account, changed" on storage.objects;
    create policy "pictures: a count for each account, new" on storage.objects as restrictive for insert to authenticated
      with check (bucket_id not in ('gallery-images', 'map-backdrops', 'avatars')
                  or (public.account_is_active(auth.uid()) and public._picture_has_room(bucket_id, name)));
    create policy "pictures: a count for each account, changed" on storage.objects as restrictive for update to authenticated
      using (true)
      with check (bucket_id not in ('gallery-images', 'map-backdrops', 'avatars')
                  or (public.account_is_active(auth.uid()) and public._picture_has_room(bucket_id, name)));
  exception when insufficient_privilege then
    raise warning '249: the count of pictures was NOT set: this role may not change storage.objects. Set the two rules in the dashboard''s storage policies.';
  end;
end if; end $$;

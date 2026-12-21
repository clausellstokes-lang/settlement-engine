-- ----------------------------------------------------------------------------
-- 230_first_hundred_roll.sql
--
-- THE FIRST HUNDRED FILLS ITSELF FROM ACCOUNTS (HUNDRED 1; the owner's order of 2026-12-21: "For the first 100 it requires
-- them to sign in." and "And it shows the avatars and names.").
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands.
--
-- -- WHAT THIS DOES
--   EVERY HOLDER IS SHOWN (the owner's words of about 19:52 to 19:55 UTC on 2026-12-21, by the chair's order (Q): "Basically
--   anyone that makes an account can't hide that they have an account."): no column and no setter for a choice to be shown;
--   the roll draws every active holder with a public name.
--   1. public.first_hundred_roll(): the public read, granted to anon and authenticated (as 170's founders_roll). WHO HOLDS A
--      PLACE is worked out on each read: the first FIRST_HUNDRED_CAP (100) profiles in the order they were made (created_at,
--      ties by id), staff (role developer or admin) left out. Nothing is stamped; no trigger; nothing on the sign-up path.
--      It returns one object:
--        taken   the number of places held (never more than 100);
--        holder  whether the caller holds a place (false for anon);
--        shown   the active holders with a public name, in order of joining, each with
--                name    the public name, as 220 serves a maker's (profiles.external_name, trimmed);
--                avatar  the picture's object name by 223's one rule, else null;
--                mine    whether the row is the caller's own.
--      No id, no email, no other name, and nothing of a holder with no public name or an inactive account but the count of
--      the place, is returned.
--
-- -- WHAT THIS DOES NOT DO
--   It changes no other function, table, policy or grant; it touches no older migration.
--
-- @rollback: drop function first_hundred_roll. Purely additive.
-- ----------------------------------------------------------------------------

-- 1. first_hundred_roll: the PUBLIC read. The holders are worked out here, on each read.
create or replace function public.first_hundred_roll()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with holders as (
    select p.id,
           p.external_name,
           p.avatar_url,
           p.avatar_key,
           p.created_at
    from public.profiles p
    where coalesce(p.role, 'user') not in ('developer', 'admin')
    order by p.created_at asc, p.id asc
    limit 100
  )
  select jsonb_build_object(
    'taken', (select count(*)::int from holders),
    'holder', coalesce((select true from holders h where h.id = auth.uid()), false),
    'shown', coalesce((
      select jsonb_agg(jsonb_build_object(
               'name', btrim(h.external_name),
               -- 223's one rule: a picture the holder uploaded, under the holder's own key; only its object name
               'avatar', case when h.avatar_url ~ ('^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/avatars/'
                                                    || h.avatar_key::text || '/[0-9a-f]{16}\.webp$')
                              then h.avatar_key::text || '/' || substring(h.avatar_url from '([0-9a-f]{16}\.webp)$') end,
               'mine', (h.id = auth.uid()) is true
             ) order by h.created_at asc, h.id asc)
      from holders h
      where coalesce(btrim(h.external_name), '') <> ''
        -- an inactive holder (banned, disabled, deleted) keeps the place and the count, and is never drawn (as 170)
        and public.account_is_active(h.id)
    ), '[]'::jsonb)
  );
$$;

revoke execute on function public.first_hundred_roll() from public;
grant execute on function public.first_hundred_roll() to anon, authenticated;

comment on function public.first_hundred_roll() is
  '230: the public First Hundred: the first 100 non-staff profiles by created_at (ties by id), worked out on each read. Returns taken, holder (the caller''s own), and every active holder''s public name, picture object name (223''s rule) and a mark of the caller''s own row. No ids, no emails. anon-executable.';

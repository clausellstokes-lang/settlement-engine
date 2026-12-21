-- ----------------------------------------------------------------------------
-- 230_first_hundred_roll.sql
--
-- THE FIRST HUNDRED FILLS ITSELF FROM ACCOUNTS (HUNDRED 1; the owner's order of 2026-12-21: "For the first 100 it requires
-- them to sign in." and "And it shows the avatars and names.").
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands.
--
-- -- WHAT THIS DOES
--   1. profiles.first_hundred_shown: a holder's choice to be shown on the First Hundred, DEFAULT FALSE. Written only by the
--      SECURITY DEFINER setter below.
--   2. public.set_first_hundred_shown(boolean): the caller sets THEIR OWN choice. Refused to a caller with no sign-in, to an
--      inactive account and to a caller who holds no place. Mirrors 170's set_founder_credit_listed: grants,
--      search_path and style.
--   3. public.first_hundred_roll(): the public read, granted to anon and authenticated (as 170's founders_roll). WHO HOLDS A
--      PLACE is worked out on each read: the first FIRST_HUNDRED_CAP (100) profiles in the order they were made (created_at,
--      ties by id), staff (role developer or admin) left out. Nothing is stamped; no trigger; nothing on the sign-up path.
--      It returns one object:
--        taken   the number of places held (never more than 100);
--        holder  whether the caller holds a place (false for anon);
--        shown   the active holders who chose to be shown and have a public name, in order of joining, each with
--                name    the public name, as 220 serves a maker's (profiles.external_name, trimmed);
--                avatar  the picture's object name by 223's one rule, else null;
--                mine    whether the row is the caller's own.
--      No id, no email, no other name, and nothing of an unshown holder but the count of the place, is returned.
--
-- -- WHAT THIS DOES NOT DO
--   It changes no other function, table, policy or grant; it touches no older migration.
--
-- @rollback: drop functions first_hundred_roll and set_first_hundred_shown, then drop column
--   profiles.first_hundred_shown. Purely additive; the column defaults false.
-- ----------------------------------------------------------------------------

-- 1. The holder's choice. DEFAULT FALSE: off until the holder turns it on.
alter table public.profiles
  add column if not exists first_hundred_shown boolean not null default false;

comment on column public.profiles.first_hundred_shown is
  '230: a First Hundred holder''s choice (DEFAULT FALSE) to show their public name and image on first_hundred_roll(). Written only by set_first_hundred_shown (holder-gated).';

-- 2. set_first_hundred_shown: the caller sets THEIR OWN choice. Holder-gated inside, account-active-gated, own row only.
create or replace function public.set_first_hundred_shown(p_shown boolean)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  holds boolean;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;

  select exists (
    select 1 from (
      select p.id
      from public.profiles p
      where coalesce(p.role, 'user') not in ('developer', 'admin')
      order by p.created_at asc, p.id asc
      limit 100
    ) h
    where h.id = auth.uid()
  ) into holds;
  if not coalesce(holds, false) then
    raise exception 'only the first hundred can be shown on the First Hundred';
  end if;

  update public.profiles
    set first_hundred_shown = coalesce(p_shown, false),
        updated_at = now()
    where id = auth.uid();

  return coalesce(p_shown, false);
end;
$$;

revoke execute on function public.set_first_hundred_shown(boolean) from public;
grant execute on function public.set_first_hundred_shown(boolean) to authenticated;

comment on function public.set_first_hundred_shown(boolean) is
  '230: holder-gated own-row toggle for the First Hundred. SECURITY DEFINER; the only writer of profiles.first_hundred_shown. A caller with no sign-in, an inactive account and a non-holder are refused.';

-- 3. first_hundred_roll: the PUBLIC read. The holders are worked out here, on each read.
create or replace function public.first_hundred_roll()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with holders as (
    select p.id,
           p.first_hundred_shown,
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
      where h.first_hundred_shown = true
        and coalesce(btrim(h.external_name), '') <> ''
        -- an inactive holder (banned, disabled, deleted) keeps the place and the count, and is never drawn (as 170)
        and public.account_is_active(h.id)
    ), '[]'::jsonb)
  );
$$;

revoke execute on function public.first_hundred_roll() from public;
grant execute on function public.first_hundred_roll() to anon, authenticated;

comment on function public.first_hundred_roll() is
  '230: the public First Hundred: the first 100 non-staff profiles by created_at (ties by id), worked out on each read. Returns taken, holder (the caller''s own), and the shown holders'' public name, picture object name (223''s rule) and a mark of the caller''s own row. No ids, no emails. anon-executable.';

-- ----------------------------------------------------------------------------
-- 255_founders_hall.sql
--
-- THE FOUNDERS' HALL READS ITS CHAIRS FROM THE SERVER (the twenty-fifth chair's order of 2026-12-22). Joins after 254.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 254.
--
--   list_founder_chairs_public(), for a visitor as for a signed-in reader: what the Hall's page reads (src/lib/foundersHall.js) of each
--     held chair whose holder agreed to be named (170's consent, profiles.founder_credit_listed), has a public name and an account that
--     stands: the chair's number, the public name (external_name), the holder's line, the day the chair was taken, and the staff ring
--     where the holder is staff. No id, no address, no other name.
--   set_founder_chair_bio(p_bio text), for a signed-in reader: a holder's own line, 20 to 600 characters of plain text, or none to take
--     it away; past the word guard of a public name (195). The line is the holder's, in profiles.founder_bio, so it does not pass with a
--     chair; the holder alone reads it there, and only this function writes it.
--   Any function of either name that stands before this file is dropped, whatever its shape.
--
-- @rollback: drop function public.list_founder_chairs_public(), public.set_founder_chair_bio(text); alter table public.profiles drop
--   column founder_bio.
-- ----------------------------------------------------------------------------

alter table public.profiles add column if not exists founder_bio text;
comment on column public.profiles.founder_bio is
  '255: the holder''s own line on their chair in the Founders'' Hall; written by set_founder_chair_bio alone; served by list_founder_chairs_public under 170''s consent.';

do $do$
declare
  f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p
            where p.pronamespace = 'public'::regnamespace and p.proname in ('list_founder_chairs_public', 'set_founder_chair_bio') loop
    execute format('drop function %s', f);
  end loop;
end;
$do$;

create function public.list_founder_chairs_public()
returns table (chair_number integer, display_name text, bio text, seated_at timestamptz, role text)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select s.seat_id::integer, btrim(p.external_name), p.founder_bio, s.held_since,
         case when p.role in ('developer', 'admin') then p.role end
    from public.founder_seats s
    join public.profiles p on p.id = s.holder_user_id
   where p.founder_credit_listed
     and coalesce(btrim(p.external_name), '') <> ''
     and public.account_is_active(p.id)
   order by s.seat_id;
$$;
revoke all on function public.list_founder_chairs_public() from public, anon, authenticated;
grant execute on function public.list_founder_chairs_public() to anon, authenticated;

create function public.set_founder_chair_bio(p_bio text)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  line text := nullif(regexp_replace(coalesce(p_bio, ''), '^\s+|\s+$', '', 'g'), '');
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;
  if not exists (select 1 from public.founder_seats s where s.holder_user_id = auth.uid()) then
    raise exception 'only the holder of a chair writes its line';
  end if;
  if char_length(line) not between 20 and 600 then
    raise exception 'the line is 20 to 600 characters';
  end if;
  if line ~ '<[A-Za-z/!?]' then
    raise exception 'the line is plain text';
  end if;
  if public.civility_blocked(line) then
    raise exception 'That wording cannot be used. If this is wrong, write to Support.';
  end if;
  update public.profiles set founder_bio = line, updated_at = now() where id = auth.uid();
  return line;
end;
$$;
revoke all on function public.set_founder_chair_bio(text) from public, anon, authenticated;
grant execute on function public.set_founder_chair_bio(text) to authenticated;

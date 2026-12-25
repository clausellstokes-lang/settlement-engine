-- ----------------------------------------------------------------------------
-- 270_an_example_keeps_its_address.sql
--
-- THE SITE'S OWN EXAMPLES STAND IN THE GALLERY AT AN ADDRESS OF THEIR OWN (the order of 2026-12-25): /gallery/cnocby, not twelve signs by lot.
-- Joins after 269.
--
-- WRITTEN 2026-12-25, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   One function, set_example_address(target_id, address): it writes the address of a shared settlement. For the staff alone
--   (current_user_is_privileged, 256: the role, the account and the sign-in), for a settlement of the caller's own that is shared in the Gallery and
--   stands (active, not taken down, not banned), and for an address of one form: small letters in words parted by a dash, three to forty signs, and
--   never twelve signs of 0 to 9 and a to f, the form of an address drawn by lot (_make_public_slug). A second press with the same address changes
--   nothing. An address that another row has is refused, and nothing moves. The answer is the address.
--
-- -- WHAT HOLDS
--   No visitor, no reader and no maker can call it to any effect: anon and public may not call it at all, and an account without the role is refused
--   before any row is read. A private link's address is never taken: a reader's way in by link is asked for after the Gallery's (gallery.js), so an
--   address equal to one would hide it.
--   The older address of that settlement, by lot, opens nothing after it. It was made in the same press, and nobody was given it.
--   Votes, comments, views, the copy readers are served and every other column stay as they are.
--
-- -- THE BLIND ORDER: before the page. A page that finds no such function says that the address was not given, and the settlement stays shared at the
--   address it has; the example's own address opens all the same, from the site's own record (sampleDossier.js).
--
-- @rollback: drop function public.set_example_address(uuid, text). The addresses given stay and go on opening their settlements.
-- ----------------------------------------------------------------------------

create or replace function public.set_example_address(target_id uuid, address text)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  held text;
begin
  if not public.current_user_is_privileged() then
    raise exception 'staff only' using errcode = '42501';
  end if;
  if address is null or address !~ '^[a-z]+(-[a-z]+)*$' or length(address) not between 3 and 40 or address ~ '^[0-9a-f]{12}$' then
    raise exception 'no such address' using errcode = '22023';
  end if;

  select public_slug into held
    from public.settlements
   where id = target_id and user_id = auth.uid() and is_public and public_slug is not null
     and access_state = 'active' and admin_deleted_at is null and moderation_banned_at is null
     for update;
  if not found then
    raise exception 'Not found, not shared or not owned by caller' using errcode = 'P0002';
  end if;
  if held = address then
    return address;
  end if;

  if exists (select 1 from public.settlements where address in (unlisted_slug, parked_unlisted_slug)) then
    raise exception 'address taken' using errcode = '23505';
  end if;
  begin
    update public.settlements set public_slug = address where id = target_id;
  exception when unique_violation then
    raise exception 'address taken' using errcode = '23505';
  end;
  return address;
end;
$$;

revoke all on function public.set_example_address(uuid, text) from public, anon, authenticated;
grant execute on function public.set_example_address(uuid, text) to authenticated;

comment on function public.set_example_address(uuid, text) is
  '270: the address of one of the site''s own examples in the Gallery. Staff alone, a shared settlement of the caller''s own, an address of small letters and dashes that nobody has; a second press changes nothing. Answers with the address.';

-- -----------------------------------------------------------------------------
-- 228_rename_chain_database_half.sql
--
-- THE CHAIN'S THIRD FILE AFTER 226. Joins after 227.
--
-- WRITTEN 2026-12-21, APPLIED NOWHERE: the owner applies it by hand after 227.
--
-- -- WHAT THIS DOES (each row by its label)
--   (S3) ONE EYE PRESS OVER SEVERAL ADDRESSES LANDS WHOLE OR NOT AT ALL: public.press_dossier_eyes takes the list of a card's
--   addresses in one call and writes them in one statement, each as the eye door writes one; a list that holds one address
--   the eye door would refuse is refused whole, and nothing is written.
--
-- -- WHAT THIS DOES NOT DO
--   No served read is restated (227's stand as they are). No table, column or stored row is touched.
--
-- @rollback: drop function public.press_dossier_eyes(uuid, text[], boolean).
-- -----------------------------------------------------------------------------

set local lock_timeout = '5s';

-- -- (S3) one press, several addresses, one write ---------------------------------------------------------------------------
-- The maker alone, on a town that is active, as the eye door. Each address is held to the eye door's own test; the list holds
-- 1 to 64 of them; the overrides after the press are the eye door's writing of each, in the list's order, in one update.
create or replace function public.press_dossier_eyes(target_id uuid, addresses text[], closed boolean)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  out jsonb;
  a text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then raise exception 'account is not active'; end if;
  if closed is null or addresses is null or cardinality(addresses) < 1 or cardinality(addresses) > 64
     or array_ndims(addresses) <> 1 or array_position(addresses, null) is not null then
    raise exception 'An eye is a card''s address or a secret''s, closed or open' using errcode = '22023';
  end if;
  foreach a in array addresses loop
    if not (a ~ '^card:[^:]+:.+$' and public._veil_address_ok(a) or a ~ '^field:npc:.+:secret$' and public._veil_address_ok(a)) then
      raise exception 'An eye is a card''s address or a secret''s, closed or open' using errcode = '22023';
    end if;
  end loop;
  update public.settlements s
     set gallery_member_overrides = (
           with recursive fold(i, ov) as (
             select 0, s.gallery_member_overrides
             union all
             select f.i + 1, public._eye_after(f.ov, addresses[f.i + 1], closed) from fold f where f.i < cardinality(addresses)
           )
           select ov from fold order by i desc limit 1)
   where s.id = target_id and s.user_id = auth.uid() and s.admin_deleted_at is null
     and s.access_state = 'active' -- a locked town is read-only until it is active again (102)
  returning s.gallery_member_overrides into out;
  if not found then raise exception 'Not found or not owned by caller'; end if;
  return out;
end;
$$;
revoke all on function public.press_dossier_eyes(uuid, text[], boolean) from public, anon;
grant execute on function public.press_dossier_eyes(uuid, text[], boolean) to authenticated;

-- ----------------------------------------------------------------------------
-- 229_share_any_saved_settlement.sql
--
-- ANY SAVED SETTLEMENT CAN BE LISTED IN THE GALLERY (MEND 1, unit (A); the twenty-fifth chair's ruling of 2026-12-21).
-- Written 2026-12-21.
--
-- APPLIED NOWHERE: the owner applies it by hand, after 228 and before 230.
--
-- -- WHAT THIS DOES
--   public.publish_settlement(uuid) no longer asks whether the settlement is canon. It is 225's body letter for letter
--   without the canon test (018, restored by 105) and without the variable that only the test read. Same signature, same
--   search_path; `create or replace` keeps the grants as they stand.
--
-- -- WHY
--   Every new save is written as a draft (src/lib/saves.js, migrateSaveToV2), and the page has no canon step before
--   sharing, so "Share" with "Public" was refused for a settlement as the site itself saves it.
--
-- -- WHAT THIS DOES NOT DO
--   Every other refusal stands: a caller who is not signed in, an account that is not active, a settlement of another
--   account, a locked settlement (225). One way of sharing at a time stands (222): the link is parked, the address is kept.
--   Nothing else of canon moves: what canon locks and starts, and the log of a shared map's member (216), which still asks
--   for canon by itself. The private link's functions are not touched. No table, column, policy or grant is added or
--   changed.
--
-- @rollback: apply 225's publish_settlement again (225_edit_mode_shared_copy.sql, section 9c); a settlement listed in
-- between stays listed until its maker stops sharing it.
-- ----------------------------------------------------------------------------

set local lock_timeout = '5s';

create or replace function public.publish_settlement(target_id uuid)
returns text                                          -- the slug
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  existing_slug text;
  new_slug      text;
  taken         text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  -- Trust-boundary gate (059): a banned/disabled/soft-deleted account cannot
  -- publish, even with a still-valid JWT.
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;

  -- Owner check: the row must belong to the calling user.
  select public_slug into existing_slug
    from public.settlements
    where id = target_id and user_id = auth.uid() and access_state = 'active';
  if not found then
    raise exception 'Not found or not owned by caller';
  end if;

  -- 222: one way at a time. A players' link is parked (it opens the public page), never ended.
  if existing_slug is null then
    -- Mint a fresh slug; retry on the (vanishingly rare) collision.
    loop
      new_slug := public._make_public_slug();
      begin
        update public.settlements
          set is_public = true,
              public_slug = new_slug,
              published_at = now(),
              parked_unlisted_slug = coalesce(unlisted_slug, parked_unlisted_slug),
              unlisted_slug = null,
              visibility = 'public'
          where id = target_id;
        existing_slug := new_slug;
        exit;
      exception when unique_violation then
        -- 222: only a taken public slug is cured by a new one; any other collision is raised, never looped on
        get stacked diagnostics taken = constraint_name;
        if taken is distinct from 'settlements_public_slug_unique' then raise; end if;
      end;
    end loop;
  else
    -- Re-publish (was unshared, now sharing again): keep the existing
    -- slug so old links continue to resolve.
    update public.settlements
      set is_public = true,
          published_at = now(),
          parked_unlisted_slug = coalesce(unlisted_slug, parked_unlisted_slug),
          unlisted_slug = null,
          visibility = 'public'
      where id = target_id;
  end if;

  return existing_slug;
end;
$$;

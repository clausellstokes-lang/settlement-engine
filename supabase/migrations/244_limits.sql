-- ----------------------------------------------------------------------------
-- 244_limits.sql
--
-- LIMITS (the second chair's order of 2026-12-22, under the twenty-fifth chair). Joins after 243.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 243.
--
-- Each function stands from its last body, with added lines alone (marked 244):
--   reactivate_free_settlement(uuid): 023's body.
-- No limit that a plan names moves, and no row is touched.
--
-- @rollback: restate each function from the file named beside it.
-- ----------------------------------------------------------------------------

-- -- 1. a free account's active settlements are counted one call after the other ------------------------------------
create or replace function public.reactivate_free_settlement(target_settlement_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  owner_id uuid;
  owner_tier text;
  active_count integer;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  select user_id into owner_id
    from public.settlements
    where id = target_settlement_id
      and user_id = auth.uid() -- 244
    for update;

  if owner_id is null or owner_id <> auth.uid() then
    raise exception 'settlement not found';
  end if;

  select tier into owner_tier from public.profiles where id = auth.uid();
  if owner_tier <> 'free' then
    raise exception 'reactivation is only needed for free accounts';
  end if;

  -- 244: the calls of one account are counted one after the other, with enforce_save_limit's own lock
  perform pg_advisory_xact_lock(hashtext('save_limit:' || auth.uid()::text));

  select count(*)::integer into active_count
    from public.settlements
    where user_id = auth.uid()
      and access_state = 'active';

  if active_count >= 3 then
    return jsonb_build_object('ok', false, 'reason', 'free_limit_reached', 'active_count', active_count);
  end if;

  update public.settlements
    set access_state = 'active',
        inactive_reason = null,
        inactive_since = null,
        retention_expires_at = null,
        reactivated_free_at = now()
    where id = target_settlement_id
      and user_id = auth.uid();

  return jsonb_build_object('ok', true, 'active_count', active_count + 1);
end;
$$;

revoke all on function public.reactivate_free_settlement(uuid) from public;
grant execute on function public.reactivate_free_settlement(uuid) to authenticated;

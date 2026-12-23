-- ----------------------------------------------------------------------------
-- 257_small_cures.sql
--
-- SMALL CURES (the second chair's order of 2026-12-22, under the twenty-fifth chair). Joins after 256.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 256.
--
--   bump_public_view(text, text): 029's body, with one line more (marked 257).
--   settlements: a picture's address that is no web address is emptied.
--   system_config: the numbers of the one count of everybody who forges without an account.
--
-- @rollback: restate bump_public_view from 029; delete the row engine_signed_out_rate_limit. The addresses emptied stay empty.
-- ----------------------------------------------------------------------------

-- -- 1. every view is counted ------------------------------------------------------------------------------
create or replace function public.bump_public_view(slug text, viewer_token text default null)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id  uuid;
  v_ua  text;
  v_key text;
begin
  -- Resolve the target public dossier; bail quietly if it isn't public.
  select id into v_id
    from public.settlements
    where public_slug = slug and is_public = true;
  if v_id is null then
    return;
  end if;

  -- Best-effort User-Agent (PostgREST exposes request headers as a JSON GUC).
  begin
    v_ua := nullif(current_setting('request.headers', true), '')::json ->> 'user-agent';
  exception when others then
    v_ua := null;
  end;

  -- Skip obvious bots/crawlers/scripts — they shouldn't inflate vanity counts.
  if v_ua is not null and v_ua ~* '(bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|preview|headless|monitor|uptime|curl|wget|python-requests|go-http|axios|node-fetch|libwww|okhttp)' then
    return;
  end if;

  -- Pick the most-trusted available identity.
  v_key := coalesce(
    case when auth.uid() is not null then 'u:' || auth.uid()::text end,
    case when viewer_token is not null and length(viewer_token) between 8 and 200
         then 't:' || viewer_token end,
    'a:' || md5(coalesce(v_ua, 'anon'))
  );

  -- 257: the settlement's row first, so that a view and a save of the same settlement wait for each other in turn
  perform 1 from public.settlements where id = v_id for no key update;

  -- New viewer/day → count it; repeat within the day → no-op.
  insert into public.gallery_views (settlement_id, viewer_key)
    values (v_id, v_key)
    on conflict (settlement_id, viewer_key, viewed_on) do nothing;

  if found then
    update public.settlements
      set view_count = coalesce(view_count, 0) + 1
      where id = v_id;
  end if;
end;
$$;

-- -- 2. a settlement whose picture's address is no web address can be saved again -----------------------------
update public.settlements set gallery_image_url = null where gallery_image_url !~* '^https?://';

-- -- 3. forging without an account has one count for everybody together ----------------------------------------
-- Read by engine-generate, service role only: how many at once, and how many more a second. The same numbers stand in the
-- function for the day this row can't be read. A capacity of 0 closes forging without an account within a minute.
insert into public.system_config (key, value)
values ('engine_signed_out_rate_limit', '{"capacity": 1200, "refill_per_sec": 20}'::jsonb)
on conflict (key) do nothing;

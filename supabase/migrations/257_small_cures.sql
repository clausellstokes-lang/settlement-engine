-- ----------------------------------------------------------------------------
-- 257_small_cures.sql
--
-- SMALL CURES (the second chair's order of 2026-12-22, under the twenty-fifth chair). Joins after 256.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 256.
--
--   bump_public_view(text, text): 029's body, with two changes (marked 257): the settlement's row is held first, and a visitor without
--     an account is known by a keyed hash of the address the edge names. No address is stored, and the token a page sends is not read.
--   settlements: a picture's address that is no web address is emptied.
--   system_config: the numbers of the one count of everybody who forges without an account, and the key of the views' hash. Both rows
--     are read by the server alone (058).
--
-- @rollback: restate bump_public_view from 029; delete the rows engine_signed_out_rate_limit and gallery_view_key. The addresses emptied stay empty.
-- ----------------------------------------------------------------------------

-- -- 1. every view is counted ------------------------------------------------------------------------------
-- The key of the views' hash: made here once, at random. Another key only starts the day's count of views again.
insert into public.system_config (key, value)
values ('gallery_view_key', to_jsonb(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')))
on conflict (key) do nothing;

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
  v_headers json;   -- 257
  v_address inet;   -- 257: the address the edge names
  v_secret  text;   -- 257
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
    v_headers := nullif(current_setting('request.headers', true), '')::json;
    v_ua := v_headers ->> 'user-agent';
  exception when others then
    v_ua := null;
  end;

  -- Skip obvious bots/crawlers/scripts — they shouldn't inflate vanity counts.
  if v_ua is not null and v_ua ~* '(bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|preview|headless|monitor|uptime|curl|wget|python-requests|go-http|axios|node-fetch|libwww|okhttp)' then
    return;
  end if;

  -- 257: the account; else the address the edge names (of the newer kind its first 64 bits), as a keyed hash that holds for this day
  -- and this settlement alone.
  if auth.uid() is not null then
    v_key := 'u:' || auth.uid()::text;
  else
    begin
      v_address := (v_headers ->> 'cf-connecting-ip')::inet;
      if family(v_address) = 6 and not v_address <<= inet '::ffff:0:0/96' then
        v_address := network(set_masklen(v_address, 64));
      end if;
    exception when others then
      v_address := null;
    end;
    select value #>> '{}' into v_secret from public.system_config where key = 'gallery_view_key';
    if v_address is not null and length(v_secret) >= 32 then
      v_key := 'h:' || encode(sha256(convert_to(
        concat_ws('|', v_secret, (now() at time zone 'utc')::date, v_id, host(v_address)), 'UTF8')), 'hex');
    end if;
  end if;

  -- 257: the settlement's row first, so that a view and a save of the same settlement wait for each other in turn
  perform 1 from public.settlements where id = v_id for no key update;

  -- 257: with no address, twenty views of a settlement are counted a day, for everybody together
  if v_key is null then
    select 'n:' || (count(*) + 1) into v_key from public.gallery_views
      where settlement_id = v_id and viewed_on = (now() at time zone 'utc')::date and viewer_key like 'n:%'
      having count(*) < 20;
    if v_key is null then return; end if;
  end if;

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
comment on function public.bump_public_view(text, text) is
  'The count of views: one view of a settlement per visitor and UTC day, the account or a keyed hash of the address the edge names; well-known programs are skipped. viewer_token is not read (257).';

-- -- 2. a settlement whose picture's address is no web address can be saved again -----------------------------
update public.settlements set gallery_image_url = null where gallery_image_url !~* '^https?://';

-- -- 3. forging without an account has one count for everybody together ----------------------------------------
-- Read by engine-generate, service role only: how many at once, and how many more a second. The same numbers stand in the
-- function for the day this row can't be read. A capacity of 0 closes forging without an account within a minute.
insert into public.system_config (key, value)
values ('engine_signed_out_rate_limit', '{"capacity": 1200, "refill_per_sec": 20}'::jsonb)
on conflict (key) do nothing;

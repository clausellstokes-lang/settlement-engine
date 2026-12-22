-- ----------------------------------------------------------------------------
-- 257_small_cures.sql
--
-- SMALL CURES (the second chair's order of 2026-12-22, under the twenty-fifth chair). Joins after 256.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 256.
--
--   bump_public_view(text, text): 029's body, with one line more (marked 257).
--   settlements: a picture's address that is no web address is emptied.
--   _page_door_cut(jsonb, text[], boolean, text[]): 227's body, with one line more;
--   _shared_veil_whole(jsonb, jsonb, jsonb, settlements): 226's body, its two answers through the same step (the import's road);
--   _shares_of_printed(jsonb, text) and _served_shares(jsonb), new, for no role.
--
-- @rollback: restate bump_public_view from 029 and _page_door_cut from 227,
--   _shared_veil_whole from 226; drop functions public._served_shares(jsonb), public._shares_of_printed(jsonb, text). The addresses emptied stay empty.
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

-- -- 3. a share that is served is a share of the rows that are served ----------------------------------------------
-- The page's own rule (src/domain/display/wholeShares.js): the largest remainder over the rows that are served, a tie to the earlier row;
-- rows that add to 100 already stay as they are; where a row's figure cannot be read, or they add to nought, the figures leave the rows.
create or replace function public._shares_of_printed(list jsonb, figure text)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  total numeric;
begin
  if jsonb_typeof(list) is distinct from 'array' or jsonb_array_length(list) = 0 then return list; end if;
  if not exists (select 1 from jsonb_array_elements(list) as r(v) where jsonb_typeof(r.v) is distinct from 'object' or jsonb_typeof(r.v -> figure) is distinct from 'number') then
    select case when min((r.v ->> figure)::numeric) >= 0 then sum((r.v ->> figure)::numeric) end into total from jsonb_array_elements(list) as r(v);
  end if;
  if total = 100 then return list; end if;
  if total is null or total = 0 then
    return (select jsonb_agg(case when jsonb_typeof(r.v) = 'object' then r.v - figure else r.v end order by r.n) from jsonb_array_elements(list) with ordinality as r(v, n));
  end if;
  return (
    select jsonb_agg(jsonb_set(s.v, array[figure], to_jsonb((s.whole + case when s.place <= 100 - s.given then 1 else 0 end)::integer)) order by s.n)
      from (select p.v, p.n, p.whole, sum(p.whole) over () as given, row_number() over (order by p.rest desc, p.n) as place
              from (select r.v, r.n, div((r.v ->> figure)::numeric * 100, total) as whole, mod((r.v ->> figure)::numeric * 100, total) as rest
                      from jsonb_array_elements(list) with ordinality as r(v, n)) as p) as s);
end;
$$;
revoke all on function public._shares_of_printed(jsonb, text) from public, anon, authenticated;

-- A record that is served, with both families of shares taken over the rows it carries; the old save shape's powers pass as stored.
create or replace function public._served_shares(rec jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out jsonb := rec;
  l jsonb := rec #> '{powerStructure,factions}';
begin
  if jsonb_typeof(out #> '{economicState,incomeSources}') = 'array' then
    out := jsonb_set(out, '{economicState,incomeSources}', public._shares_of_printed(out #> '{economicState,incomeSources}', 'percentage'));
  end if;
  if jsonb_typeof(l) = 'array' and exists (select 1 from jsonb_array_elements(l) as f(v)
                                            where not coalesce(jsonb_typeof(f.v) = 'object' and jsonb_typeof(f.v -> 'power') = 'string', false)) then
    out := jsonb_set(out, '{powerStructure,factions}', public._shares_of_printed(l, 'power'));
  end if;
  return out;
end;
$$;
revoke all on function public._served_shares(jsonb) from public, anon, authenticated;

create or replace function public._shared_veil_whole(served jsonb, stored jsonb, record jsonb, s public.settlements)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  out jsonb := served;
begin
  -- a row read as stored is not cut again; nor one whose joined hides are the copy's own, word for word (no hide written
  -- since the press, or none at all), nor one whose joined hides take nothing back (each hide of the copy is then one of
  -- theirs, by the joining above), which the reads have already applied
  if (s.shared_copy -> '$laid') is distinct from 'true'::jsonb
     or jsonb_typeof(s.shared_copy -> 'gallery_member_overrides') is distinct from 'object' or jsonb_typeof(out) is distinct from 'object'
     or (s.gallery_member_overrides #> '{$veil,deltas}') is not distinct from (s.shared_copy #> '{gallery_member_overrides,$veil,deltas}')
     or not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(s.gallery_member_overrides #> '{$veil,deltas}') = 'array'
                                                            then s.gallery_member_overrides #> '{$veil,deltas}' else '[]'::jsonb end) as d(v)
                     where jsonb_typeof(d.v) = 'object' and (d.v -> 'hidden') = 'false'::jsonb) then
    return public._served_shares(public._closed_cards_cut(out || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s), (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb)); -- 257
  end if;
  out := public._gallery_veil_fields(out, stored,
           public._gallery_veil_drawn((s.shared_copy -> 'gallery_member_overrides') #- '{$veil,snapshot}', record, out, null), false);
  -- (F2-B) on a copy pressed under the new rules, placed; (5) (EDIT MODE 16) the gone houses laid for the cut alone
  return public._served_shares(public._closed_cards_cut(out || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s), (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb)); -- 257
end;
$$;
revoke all on function public._shared_veil_whole(jsonb, jsonb, jsonb, public.settlements) from public, anon, authenticated;

create or replace function public._page_door_cut(j jsonb, closed text[], whole boolean, kept text[])
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  out jsonb := j;
  l jsonb;
  k text;
  hp text[];
begin
  if jsonb_typeof(out) is distinct from 'object' then
    return out;
  end if;
  -- (1) a power's row: no figure but the printed share (a roster whose every row holds its share as a word is the old shape)
  l := out #> '{powerStructure,factions}';
  if jsonb_typeof(l) = 'array'
     and exists (select 1 from jsonb_array_elements(l) as f(v)
                  where not coalesce(jsonb_typeof(f.v) = 'object' and jsonb_typeof(f.v -> 'power') = 'string', false)) then
    out := jsonb_set(out, '{powerStructure,factions}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(f.v) = 'object' then f.v - 'rawPower' else f.v end order by f.n), '[]'::jsonb)
        from jsonb_array_elements(l) with ordinality as f(v, n)));
  end if;
  -- (2) a person's standing rides only beside a house the page may name (217's house_is_public, read after the veil)
  if whole is not true and jsonb_typeof(out -> 'npcs') = 'array' then
    out := jsonb_set(out, '{npcs}', (
      select coalesce(jsonb_agg(
               case when jsonb_typeof(p.v) = 'object' and (p.v -> 'memberships') is not null
                         and not coalesce(jsonb_typeof(p.v -> 'institution') = 'object'
                                          and (p.v -> 'institution' ->> 'kind') in ('house', 'power')
                                          and coalesce(nullif(p.v -> 'institution' ->> 'key', ''), nullif(p.v -> 'institution' ->> 'name', '')) is not null
                                          and (p.v -> 'institution' -> 'veiled') = 'false'::jsonb, false)
                         and not coalesce(public._gallery_veil_card_id('npc', p.v) = any(kept), false)
                    then p.v - 'memberships' else p.v end order by p.n), '[]'::jsonb)
        from jsonb_array_elements(out -> 'npcs') with ordinality as p(v, n)));
  end if;
  -- (2) and a person on a power's roster likewise (the page's door reads a roster's member as a person)
  if whole is not true then
    foreach k in array array['powerStructure.factions', 'factions'] loop
      hp := string_to_array(k, '.');
      continue when jsonb_typeof(out #> hp) is distinct from 'array';
      out := jsonb_set(out, hp, (
        select coalesce(jsonb_agg(
                 case when jsonb_typeof(f.v) = 'object' and jsonb_typeof(f.v -> 'members') = 'array'
                      then jsonb_set(f.v, '{members}', (
                             select coalesce(jsonb_agg(
                                      case when jsonb_typeof(m.v) = 'object' and (m.v -> 'memberships') is not null
                                  and not coalesce(jsonb_typeof(m.v -> 'institution') = 'object'
                                                   and (m.v -> 'institution' ->> 'kind') in ('house', 'power')
                                                   and coalesce(nullif(m.v -> 'institution' ->> 'key', ''), nullif(m.v -> 'institution' ->> 'name', '')) is not null
                                                   and (m.v -> 'institution' -> 'veiled') = 'false'::jsonb, false)
                                  and not coalesce(public._gallery_veil_card_id('npc', m.v) = any(kept), false)
                                           then m.v - 'memberships' else m.v end order by m.n), '[]'::jsonb)
                               from jsonb_array_elements(f.v -> 'members') with ordinality as m(v, n)))
                      else f.v end order by f.n), '[]'::jsonb)
          from jsonb_array_elements(out #> hp) with ordinality as f(v, n)));
    end loop;
  end if;
  -- (3) the stamped prose of a grouping held back leaves with it
  if 'block:defense.criminalStructure' = any(closed) and jsonb_typeof(out #> '{publicProse,blocks}') = 'object' then
    out := out #- array['publicProse', 'blocks', 'defense:criminal'];
  end if;
  if 'block:power.criminalUnderside' = any(closed) and jsonb_typeof(out #> array['publicProse', 'blocks', 'power:desk']) = 'object' then
    out := jsonb_set(out, array['publicProse', 'blocks', 'power:desk'],
             (out #> array['publicProse', 'blocks', 'power:desk']) - 'legitimacyReading' - 'captureReading' - 'operationReading' - 'gmAdvisory');
  end if;
  -- (3) an income row: no figure but the printed share
  if jsonb_typeof(out #> '{economicState,incomeSources}') = 'array' then
    out := jsonb_set(out, '{economicState,incomeSources}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(r.v) = 'object' then r.v - 'weight' else r.v end order by r.n), '[]'::jsonb)
        from jsonb_array_elements(out #> '{economicState,incomeSources}') with ordinality as r(v, n)));
  end if;
  out := public._served_shares(out); -- 257
  -- 227 (F1, the rows (ix) and (xii)): a shown power's row from the listed keys alone (not on the Reveal DM share, which loses
  -- the carried figure alone); and no house's line of pushes, on every road
  l := out #> '{powerStructure,factions}';
  if jsonb_typeof(l) = 'array' then
    out := jsonb_set(out, '{powerStructure,factions}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(f.v) is distinct from 'object' then f.v
                                     when whole is true then f.v - 'backsShift'
                                     else (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
                                             from jsonb_each(f.v) as e where e.key = any(public._reader_power_keys())) end
                                order by f.n), '[]'::jsonb)
        from jsonb_array_elements(l) with ordinality as f(v, n)));
  end if;
  if position('"backs"' in out::text) > 0 then
    out := public._without_push_lines(out, array(
      select lower(coalesce(nullif(btrim(f.v ->> 'faction'), ''), nullif(btrim(f.v ->> 'name'), '')))
        from jsonb_array_elements(case when jsonb_typeof(out #> '{powerStructure,factions}') = 'array'
                                       then out #> '{powerStructure,factions}' else '[]'::jsonb end) as f(v)
       where jsonb_typeof(f.v) = 'object'
         and coalesce(nullif(btrim(f.v ->> 'faction'), ''), nullif(btrim(f.v ->> 'name'), '')) is not null));
  end if;
  return out;
end;
$$;
revoke all on function public._page_door_cut(jsonb, text[], boolean, text[]) from public, anon, authenticated;

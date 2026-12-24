-- -----------------------------------------------------------------------------
-- 264_a_house_unsaid_has_no_price.sql
--
-- A HOUSE THAT A READER ISN'T TOLD OF IS NOT TOLD BY ITS PRICES OR ITS WANTS EITHER. Joins after 263.
--
-- WRITTEN 2026-12-24, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   A new settlement stores two lists by house: `economicState.offerSteps` (what an entry the page derives costs at that house) and
--   `economicState.supplyMarks` (what the house lacks). Where a reader's copy doesn't list a house, because the reader's face or the
--   maker's closed eye took it, the rows of both lists that name it go with it. And a price stands only beside a service of the same
--   house that the copy serves, a criminal entry's only beside a criminal service, since a reader's page derives the entry by that rule.
--
--   public._priced_houses_here does it (new; the page's twins are domain/seat/pricedHousesHere.js and domain/display/offerStepsServed.js,
--   and the page's veil drops such a row whole). public._reader_houses_unsaid and public._closed_cards_cut(jsonb, text[], boolean) are 260's bodies with this one step more.
--   A settlement that has neither list is read as before.
--
-- -- THE BLIND ORDER: before or after the page; a page that is older doesn't read these lists.
--
-- @rollback: run 260's create or replace of public._reader_houses_unsaid(jsonb, text[]) and of
--   public._closed_cards_cut(jsonb, text[], boolean) again; then drop function public._priced_houses_here(jsonb).
-- -----------------------------------------------------------------------------

-- The rows of a house's prices and wants, only for the houses this copy still lists; the prices only beside a service it serves.
create or replace function public._priced_houses_here(rec jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  p text[];
  here text[];
  list text;
  house text;
begin
  if jsonb_typeof(rec) is distinct from 'object' or jsonb_typeof(rec -> 'economicState') is distinct from 'object' then return rec; end if;
  for list, house in select v.l, v.h from (values ('offerSteps', 'institution'), ('supplyMarks', 'house')) as v(l, h) where jsonb_typeof(rec -> 'institutions') = 'array' loop
    p := array['economicState', list];
    continue when jsonb_typeof(rec #> p) is distinct from 'array';
    here := coalesce(here, array(select i.v ->> 'name' from jsonb_array_elements(rec -> 'institutions') as i(v)
                                  where jsonb_typeof(i.v) = 'object' and jsonb_typeof(i.v -> 'name') = 'string' and i.v ->> 'name' <> ''));
    rec := jsonb_set(rec, p, (select coalesce(jsonb_agg(r.v order by r.n), '[]'::jsonb) from jsonb_array_elements(rec #> p) with ordinality as r(v, n)
                               where jsonb_typeof(r.v) = 'object' and jsonb_typeof(r.v -> house) = 'string' and r.v ->> house = any(here)));
  end loop;
  -- townOffers.js: the one entry it derives among the criminal services is 'Thief hire' (pinned by hiddenPowersUnsaid.pglite.test.js)
  p := array['economicState', 'offerSteps'];
  if rec #> p is not null then
    rec := jsonb_set(rec, p, (
      with served as (select c.key as category, x.v ->> 'institution' as house
                        from jsonb_each(case when jsonb_typeof(rec -> 'availableServices') = 'object' then rec -> 'availableServices' else '{}'::jsonb end) as c(key, rows)
                       cross join lateral jsonb_array_elements(case when jsonb_typeof(c.rows) = 'array' then c.rows else '[]'::jsonb end) as x(v)
                       where jsonb_typeof(x.v) = 'object' and jsonb_typeof(x.v -> 'institution') = 'string' and x.v ->> 'institution' <> '')
      select coalesce(jsonb_agg(r.v order by r.n), '[]'::jsonb)
        from jsonb_array_elements(case when jsonb_typeof(rec #> p) = 'array' then rec #> p else '[]'::jsonb end) with ordinality as r(v, n)
       where jsonb_typeof(r.v) = 'object' and jsonb_typeof(r.v -> 'institution') = 'string'
         and exists (select 1 from served s where s.house = r.v ->> 'institution' and (s.category = 'criminal' or r.v ->> 'name' is distinct from 'Thief hire'))));
  end if;
  return rec;
end;
$$;
revoke all on function public._priced_houses_here(jsonb) from public, anon, authenticated;

-- 260's body, and after it the prices and the wants
create or replace function public._reader_houses_unsaid(rec jsonb, names text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  p text[];
  l jsonb;
begin
  if jsonb_typeof(rec) is distinct from 'object' then return rec; end if;
  if cardinality(names) > 0 then
  for p in select array['institutions'] union all select array['goneInstitutions']
           union all select array['defenseProfile', 'institutions', b.key] from jsonb_object_keys(case when jsonb_typeof(rec #> '{defenseProfile,institutions}') = 'object' then rec #> '{defenseProfile,institutions}' else '{}'::jsonb end) as b(key)
           union all select array['availableServices', b.key] from jsonb_object_keys(case when jsonb_typeof(rec -> 'availableServices') = 'object' then rec -> 'availableServices' else '{}'::jsonb end) as b(key)
           union all select array['powerStructure', 'crisisMoves']
           union all select array['economicState', 'compound', 'inst', 'names'] union all select array['economicState', 'safetyProfile', 'compound', 'inst', 'names']
           union all select array['spatialLayout', 'quarters', (q.n - 1)::text, 'landmarks']
             from jsonb_array_elements(case when jsonb_typeof(rec #> '{spatialLayout,quarters}') = 'array' then rec #> '{spatialLayout,quarters}' else '[]'::jsonb end) with ordinality as q(v, n) loop
    continue when jsonb_typeof(rec #> p) is distinct from 'array';
    l := (select coalesce(jsonb_agg(i.v order by i.n), '[]'::jsonb) from jsonb_array_elements(rec #> p) with ordinality as i(v, n)
           cross join lateral (select case when jsonb_typeof(i.v) = 'object' then i.v -> case p[1] when 'availableServices' then 'institution' when 'powerStructure' then 'house' else 'name' end else i.v end as said) as s
           where not (jsonb_typeof(s.said) = 'string' and public._gallery_fold_case(s.said #>> '{}') = any(names)) or s.said is null);
    if l is distinct from (rec #> p) then rec := case when p[1] = 'powerStructure' and l = '[]'::jsonb then rec #- p else jsonb_set(rec, p, l) end; end if;
  end loop;
  end if;
  return public._priced_houses_here(rec); -- 264
end;
$$;
revoke all on function public._reader_houses_unsaid(jsonb, text[]) from public, anon, authenticated;

-- the cut every road runs for what a maker closed (260's body), and after it the same: a row whose house was struck out names nobody
create or replace function public._closed_cards_cut(served jsonb, closed text[], placed boolean)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select public._priced_houses_here(public._closed_notes_cut(public._closed_moves_cut(public._closed_texts_cut(public._closed_cards_cut_as_laid(served, closed, placed), served, closed), served, closed), closed)); -- 264
$$;
revoke all on function public._closed_cards_cut(jsonb, text[], boolean) from public, anon, authenticated;

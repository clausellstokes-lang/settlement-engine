-- ----------------------------------------------------------------------------
-- 273_typed_by_the_maker.sql
--
-- WHICH OF THE MAKER'S WORDS THEY TYPED THEMSELVES (the owner's order of 2026-12-26). Joins after 271 and 272 and reads nothing of either.
--
-- WRITTEN 2026-12-26, APPLIED NOWHERE: the owner applies it by hand, in its place in the chain.
--
-- -- WHAT THIS DOES
--   1. _dossier_edits_check(): 259's body. An entry may say `typed`, yes or no and nothing else.
--   2. _dossier_edits_unsaid(edits): a list of entries without that word.
--   3. A trigger on public.settlements, run after the copy for the reader's face is taken and moved: the copy never holds the word, whichever
--      write made it.
--   4. shared_page_status(target_id): 225's body. The maker's entries are held against the copy's with that word aside on both, so that it alone
--      never asks for another press.
--
-- -- WHAT HOLDS
--   The reader's face is given the words of an entry and never the entry, so nothing of it was served before this and nothing is after it. What the
--   record itself notes of a typed line stands under the maker's notes, which leave every copy for the reader's face whole.
--   No entry that stands is judged again and none is changed: every one was written before the word was known, and is as it was without it.
--
-- -- THE BLIND ORDER: before the page. A page that saves the word against 259's check is refused the save.
--
-- @rollback: supabase/rollback/273_typed_by_the_maker.down.sql, run whole: it takes the word off the entries that have it, drops the trigger and its
--   two functions, and restates 259's _dossier_edits_check and 225's shared_page_status. The words themselves stand.
-- ----------------------------------------------------------------------------

-- -- 1. the write: 259's check, the two lines marked 273 more ---------------------------------------------------------------
create or replace function public._dossier_edits_check()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  e jsonb;
  k text;
  rest text;
begin
  if tg_op = 'UPDATE' and new.dossier_edits is not distinct from old.dossier_edits then return new; end if;
  if jsonb_typeof(new.dossier_edits) is distinct from 'array' or jsonb_array_length(new.dossier_edits) > 500 then
    raise exception 'The edits are not a list of at most 500' using errcode = '22023';
  end if;
  for e in select x from jsonb_array_elements(new.dossier_edits) x loop
    if jsonb_typeof(e) <> 'object' then raise exception 'An edit is not an object' using errcode = '22023'; end if;
    for k in select jsonb_object_keys(e) loop
      if k not in ('part', 'field', 'html', 'font', 'size', 'ink', 'typed') then -- 273: typed
        raise exception 'An edit carries an unknown field' using errcode = '22023';
      end if;
    end loop;
    if jsonb_typeof(e -> 'part') is distinct from 'string'
       or not ((e ->> 'part') ~ '^card:(npc|institution|faction|event|tension|conflict|relationship):[^[:cntrl:]]{1,200}$'
               or (e ->> 'part') ~ '^part:[A-Za-z_][A-Za-z0-9_]{0,79}(\.[A-Za-z_][A-Za-z0-9_]{0,79}){0,7}$'
               or (e ->> 'part') ~ '^item:[A-Za-z_][A-Za-z0-9_]{0,79}(\.[A-Za-z_][A-Za-z0-9_]{0,79}){0,7}:[0-9a-f]{8}$') then
      raise exception 'An edit names no part' using errcode = '22023';
    end if;
    if jsonb_typeof(e -> 'field') is distinct from 'array'
       or jsonb_array_length(e -> 'field') not between 1 and 8
       or jsonb_typeof(e -> 'field' -> 0) is distinct from 'string'
       or exists (select 1 from jsonb_array_elements(e -> 'field') p
                   where not (jsonb_typeof(p) = 'string' and (p #>> '{}') ~ '^[A-Za-z_][A-Za-z0-9_]{0,79}$'
                              or jsonb_typeof(p) = 'number' and (p #>> '{}') ~ '^[0-9]{1,5}$')) then
      raise exception 'An edit names no field' using errcode = '22023';
    end if;
    -- THE REFUSAL (Y-11 point 4 (f)): an institution's card is the Compendium's, whole
    if (e ->> 'part') like 'card:institution:%' then
      raise exception 'An edit names a part that cannot be edited' using errcode = '22023';
    end if;
    -- 259: an address the table does not name is refused, so that no words are taken that no reader gets
    if public._edit_part_fields(e ->> 'part') is null
       and not (tg_op = 'UPDATE' and exists (select 1 from jsonb_array_elements(old.dossier_edits) o where o = e)) then
      raise exception 'An edit names a part that cannot be edited' using errcode = '22023';
    end if;
    -- 242: an entry the row already holds, word for word, was judged when it was written
    if not (tg_op = 'UPDATE' and exists (select 1 from jsonb_array_elements(old.dossier_edits) o where o = e))
       and public._edit_part_at(new.data, e ->> 'part') is not null and public._edit_field_path(new.data, e ->> 'part', e -> 'field') is null then
      raise exception 'An edit names a field that holds no words' using errcode = '22023';
    end if;
    if (select count(*) from jsonb_array_elements(new.dossier_edits) x
         where x -> 'part' = e -> 'part' and x -> 'field' = e -> 'field') > 1 then
      raise exception 'An edit names a field twice' using errcode = '22023';
    end if;
    if jsonb_typeof(e -> 'html') is distinct from 'string' then
      raise exception 'An edit carries no words' using errcode = '22023';
    end if;
    if coalesce(e ->> 'font', 'lora') not in ('lora', 'nunito')
       or coalesce(e ->> 'size', 'body') not in ('small', 'body', 'large')
       or coalesce(e ->> 'ink', 'ink') not in ('ink', 'sepia', 'red', 'slate')
       or jsonb_typeof(coalesce(e -> 'font', '"lora"')) <> 'string'
       or jsonb_typeof(coalesce(e -> 'size', '"body"')) <> 'string'
       or jsonb_typeof(coalesce(e -> 'ink', '"ink"')) <> 'string' then
      raise exception 'An edit carries a font, a size or an ink outside the set' using errcode = '22023';
    end if;
    -- 273: whether the maker typed the words, yes or no and nothing else
    if e ? 'typed' and jsonb_typeof(e -> 'typed') <> 'boolean' then
      raise exception 'An edit says neither yes nor no of who typed it' using errcode = '22023';
    end if;
    -- 242: a link as the Description's cleaner writes it: its address, if it is one the Description allows, and the two marks the
    -- cleaner lays on every link
    rest := regexp_replace(e ->> 'html',
      '</?(b|strong|i|em|u|p|ul|ol|li|h3|h4|span)>|<br ?/?>|</a>|<a( href="(https?://|mailto:)[^"]*")?( target="_blank" rel="noopener noreferrer nofollow")?>', '', 'gi');
    if position('<' in rest) > 0 then
      raise exception 'An edit carries markup the Description does not allow' using errcode = '22023';
    end if;
    -- 248: an entry's words, markup and all, and a link's address, each to a length
    if char_length(e ->> 'html') > 40000 or exists (select 1 from regexp_matches(e ->> 'html', '<a [^>]*href="([^"]*)"', 'gi') as l(m) where char_length(l.m[1]) > 2000) then
      raise exception 'An edit is longer than 40,000 characters with its markup, or holds a link longer than 2,000' using errcode = '22001';
    end if;
    -- 222's visible count, inline
    if char_length(regexp_replace(regexp_replace(e ->> 'html', '<[^>]*>', '', 'g'),
         '&(#[0-9]+|#[xX][0-9a-fA-F]+|[A-Za-z][A-Za-z0-9]*);', '_', 'g')) > 4000 then
      raise exception 'An edit is longer than 4,000 characters' using errcode = '22001';
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public._dossier_edits_check() from public, anon, authenticated;

-- -- 2. a list of entries without the word ------------------------------------------------------------------------------------
create or replace function public._dossier_edits_unsaid(edits jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(edits) = 'array'
              then (select coalesce(jsonb_agg(case when jsonb_typeof(x.v) = 'object' then x.v - 'typed' else x.v end order by x.n), '[]'::jsonb)
                      from jsonb_array_elements(edits) with ordinality as x(v, n))
              else edits end;
$$;
revoke all on function public._dossier_edits_unsaid(jsonb) from public, anon, authenticated;

-- -- 3. the copy never holds it ---------------------------------------------------------------------------------------------------
create or replace function public._dossier_typed_unsaid()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if jsonb_typeof(new.shared_copy -> 'dossier_edits') = 'array'
     and exists (select 1 from jsonb_array_elements(new.shared_copy -> 'dossier_edits') as x(v) where jsonb_typeof(x.v) = 'object' and x.v ? 'typed') then
    new.shared_copy := jsonb_set(new.shared_copy, '{dossier_edits}', public._dossier_edits_unsaid(new.shared_copy -> 'dossier_edits'));
  end if;
  return new;
end;
$$;
revoke all on function public._dossier_typed_unsaid() from public, anon, authenticated;

-- named to run after 225's guard, which takes the copy, and 259's step, which moves its entries
drop trigger if exists trg_dossier_typed_unsaid on public.settlements;
create trigger trg_dossier_typed_unsaid
  before insert or update on public.settlements
  for each row execute function public._dossier_typed_unsaid();

-- -- 4. what is not yet in the copy: 225's body, the two lines marked 273 changed -------------------------------------------
create or replace function public.shared_page_status(target_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r public.settlements;
  way text;
  now_read jsonb;
  next_read jsonb;
  unsent jsonb;
  switch_differs boolean;
  fields_differ boolean;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then raise exception 'account is not active'; end if;
  select * into r from public.settlements where id = target_id and user_id = auth.uid() and admin_deleted_at is null;
  if not found then raise exception 'Not found or not owned by caller'; end if;
  way := case when r.is_public then 'gallery' when r.unlisted_slug is not null then 'link' end;
  if way is null or r.shared_copy is null then
    return jsonb_build_object('shared', false, 'way', null, 'shared_at', r.shared_at, 'up_to_date', null,
                              'unsent_edits', '[]'::jsonb, 'switch_differs', false, 'pressed', null);
  end if;
  -- what readers are sent now, and what they would be sent after a press now, times aside
  if way = 'gallery' then
    select to_jsonb(d) into now_read from public.get_gallery_dossier(r.public_slug) as d;
  else
    now_read := public.get_unlisted_dossier(r.unlisted_slug) || '{"is_owner": false}'::jsonb;
  end if;
  next_read := public.preview_shared_page(target_id, way);
  -- the maker's edits that readers are not yet sent as they stand: each entry now that the copy does not hold as it is, and
  -- each part the copy holds an edit of that now holds none
  select coalesce(jsonb_agg(u.e order by u.o), '[]'::jsonb) into unsent
    from (select e.v - 'typed' as e, e.n as o -- 273: the copy says nothing of who typed them
            from jsonb_array_elements(coalesce(r.dossier_edits, '[]'::jsonb)) with ordinality as e(v, n)
           where not exists (select 1 from jsonb_array_elements(coalesce(r.shared_copy -> 'dossier_edits', '[]'::jsonb)) as c(v) where c.v - 'typed' = e.v - 'typed') -- 273
          union all
          select jsonb_build_object('part', c.v -> 'part', 'field', c.v -> 'field', 'removed', true), 100000 + c.n
            from jsonb_array_elements(coalesce(r.shared_copy -> 'dossier_edits', '[]'::jsonb)) with ordinality as c(v, n)
           where not exists (select 1 from jsonb_array_elements(coalesce(r.dossier_edits, '[]'::jsonb)) as e(v)
                              where e.v -> 'part' = c.v -> 'part' and e.v -> 'field' = c.v -> 'field')) as u;
  switch_differs := coalesce((r.shared_copy -> 'gallery_share_dm') = 'true'::jsonb, false) is distinct from coalesce(r.gallery_share_dm, false);
  fields_differ := coalesce(r.shared_copy -> 'gallery_title', 'null'::jsonb) is distinct from coalesce(to_jsonb(r.gallery_title), 'null'::jsonb)
                or coalesce(r.shared_copy -> 'gallery_summary', 'null'::jsonb) is distinct from coalesce(to_jsonb(r.gallery_summary), 'null'::jsonb)
                or coalesce(r.shared_copy -> 'gallery_description', 'null'::jsonb) is distinct from coalesce(to_jsonb(r.gallery_description), 'null'::jsonb)
                or coalesce(r.shared_copy -> 'gallery_image_url', 'null'::jsonb) is distinct from coalesce(to_jsonb(r.gallery_image_url), 'null'::jsonb)
                or coalesce(r.shared_copy -> 'gallery_image_alt', 'null'::jsonb) is distinct from coalesce(to_jsonb(r.gallery_image_alt), 'null'::jsonb)
                or coalesce(r.shared_copy -> 'gallery_tags', 'null'::jsonb) is distinct from coalesce(to_jsonb(r.gallery_tags), 'null'::jsonb);
  return jsonb_build_object(
    'shared', true,
    'way', way,
    'shared_at', r.shared_at,
    'up_to_date', (now_read - 'updated_at' - 'published_at') is not distinct from (next_read - 'updated_at' - 'published_at')
                  and jsonb_array_length(unsent) = 0 and not switch_differs and not fields_differ,
    'unsent_edits', unsent,
    'switch_differs', switch_differs,
    -- (B4 (f), EDIT MODE 10) whether the copy readers are served was taken under the new rules; false: a copy from before
    'pressed', (r.shared_copy -> 'pressed') is not distinct from 'true'::jsonb);
end;
$$;
revoke all on function public.shared_page_status(uuid) from public, anon;
grant execute on function public.shared_page_status(uuid) to authenticated;

-- ----------------------------------------------------------------------------
-- 242_kept_as_written_and_as_removed.sql
--
-- WHAT A MAKER WRITES IS KEPT AS WRITTEN; WHAT A PERSON REMOVED STAYS REMOVED
-- (the twenty-fifth chair's order of 2026-12-22). Joins after 241.
--
-- AUTHORED, NEVER APPLIED BY A BUILDER: the owner applies it by their own hands, after 226 to 241.
--
--   sync_profile_email(): 064's body. A closed account's name and address stay removed; a picture or a name its owner removed stays
--     removed; a first link still fills an empty one, and a change of address is still followed.
--   _gallery_text_limits(): 222's body. An empty Summary is kept as empty text.
--   _dossier_edits_check(): 225's body. An edit keeps its link; an entry the row already holds is not judged again.
--   purge_expired_plan_inactive_settlements(): dropped; nothing calls it (165's purge is the one in use).
--
-- @rollback: restate sync_profile_email from 064, _gallery_text_limits from 222, _dossier_edits_check from 225 and
--   purge_expired_plan_inactive_settlements from 023 with 212's grants. The profiles cleared below stay cleared.
-- ----------------------------------------------------------------------------

-- -- 1. a closed account's name and address stay removed; a picture its owner removed stays removed -------
create or replace function public.sync_profile_email()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  -- 242: an empty name or picture is filled where the sign-in brings one for the first time, never by a later write of the same sign-in
  update public.profiles
     set email = new.email,
         display_name = coalesce(
           public.profiles.display_name,
           case when coalesce(old.raw_user_meta_data->>'full_name', old.raw_user_meta_data->>'name') is null
                then coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name') end
         ),
         avatar_url = coalesce(
           public.profiles.avatar_url,
           case when coalesce(old.raw_user_meta_data->>'avatar_url', old.raw_user_meta_data->>'picture') is null
                then coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture') end
         ),
         updated_at = now()
   where id = new.id and deleted_at is null; -- 242: never on a closed account
  return new;
end;
$$;

update public.profiles set display_name = null, email = null
 where deleted_at is not null and (display_name is not null or email is not null);

-- -- 2. an empty Summary is kept as empty text ------------------------------------------------------------
create or replace function public._gallery_text_limits()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  new.gallery_summary := coalesce(new.gallery_summary, ''); -- 242
  if (tg_op = 'INSERT' or new.gallery_summary is distinct from old.gallery_summary)
     and char_length(coalesce(new.gallery_summary, '')) > 160 then
    raise exception 'The summary is longer than 160 characters' using errcode = '22001';
  end if;
  if (tg_op = 'INSERT' or new.gallery_description is distinct from old.gallery_description)
     and public._gallery_visible_length(new.gallery_description) > 4000 then
    raise exception 'The description is longer than 4,000 characters' using errcode = '22001';
  end if;
  return new;
end;
$$;
revoke all on function public._gallery_text_limits() from public, anon, authenticated;

-- -- 3. an edit keeps its link; an entry the row already holds is not judged again ------------------------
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
      if k not in ('part', 'field', 'html', 'font', 'size', 'ink') then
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
    -- 242: a link as the Description's cleaner writes it: its address, if it is one the Description allows, and the two marks the
    -- cleaner lays on every link
    rest := regexp_replace(e ->> 'html',
      '</?(b|strong|i|em|u|p|ul|ol|li|h3|h4|span)>|<br ?/?>|</a>|<a( href="(https?://|mailto:)[^"]*")?( target="_blank" rel="noopener noreferrer nofollow")?>', '', 'gi');
    if position('<' in rest) > 0 then
      raise exception 'An edit carries markup the Description does not allow' using errcode = '22023';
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

-- -- 4. a purge that nothing calls ------------------------------------------------------------------------
drop function if exists public.purge_expired_plan_inactive_settlements();

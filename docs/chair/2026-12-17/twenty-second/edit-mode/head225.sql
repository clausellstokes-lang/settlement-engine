-- ════════════════════════════════════════════════════════════════════════════
-- 225: EDIT MODE: the maker's edited words, and the SHARED COPY a press writes
-- ════════════════════════════════════════════════════════════════════════════
-- EDIT MODE 1 (the twenty-second chair's seating of 2026-12-17, on the owner's order of 2026-12-16: free accounts get Edit
-- mode, and nothing reaches a shared page until "Update shared page"). WRITTEN, NOT APPLIED: the owner applies it after 224.
--
-- THE STORED SHAPES (granted by the owner's order), all on public.settlements:
--   dossier_edits  jsonb, a list: the maker's own words for an edited part of the dossier. Each entry names the
--                  part by its path in the saved record and carries the words (the Description's markup alone),
--                  and a font, a size and an ink from fixed sets. The list is also the mark of which parts were
--                  edited. The saved record itself is not changed by an edit. Checked on every write (section 2).
--   shared_copy    jsonb: what the shared pages serve, written ONLY by update_shared_page (section 4): the saved
--                  record, the narrated copy and its switch, the maker's hides, the secrets switch, the chronicle and
--                  the edits, as they stood at the press. No client write reaches it (section 2).
--   shared_at      timestamptz: the time of the last press.
-- The maker's hides keep the store they have (gallery_member_overrides); no column is added for them.
--
-- THE READS. The listed read (get_gallery_dossier), the players' read (get_unlisted_dossier), the import read and the
-- Gallery's tiles read the row THROUGH ONE FUNCTION, _shared_row, which lays the copy over the row: every projection, the
-- sanitizer and the veil then run on the copy exactly as they ran on the row. A row with no copy serves nothing and is
-- listed nowhere. The copy's frozen page of X-24 ($veil.snapshot) is never laid over: the copy is the page.
-- An edit is served only where the thing it replaces is served, unchanged, by the same read (_served_edits): a part
-- the maker hid, a secret the switch keeps back and a name the veil masks take their edits with them.
--
-- @rollback: re-run 223's get_gallery_dossier (after a drop of this one), 217's _party_link_served, import_gallery_dossier
-- and _gallery_public_tile_rows, 215's get_unlisted_dossier and _party_live_stamp; drop function public.update_shared_page,
-- public._served_edits, public._shared_row, public._dossier_edits_guard; drop trigger trg_dossier_edits_guard on
-- public.settlements; alter table public.settlements drop column shared_at, drop column shared_copy, drop column
-- dossier_edits.

set local lock_timeout = '5s';

-- ── 1. the columns ─────────────────────────────────────────────────────────────────────────────────
alter table public.settlements add column if not exists dossier_edits jsonb not null default '[]'::jsonb;
alter table public.settlements add column if not exists shared_copy jsonb;
alter table public.settlements add column if not exists shared_at timestamptz;

-- ── 2. every write: the edits' shape and words checked; the copy written by the press alone ───────────────
-- An entry: {"path": [1 to 12 keys or positions], "html": the words, "font": null|"lora"|"nunito",
-- "size": null|"small"|"body"|"large", "ink": null|"ink"|"sepia"|"red"|"slate"}, nothing else. The words hold the
-- Description's tags alone (b strong i em u p br ul ol li h3 h4 span, a with an http, https or mailto address and no other
-- attribute); any other tag, any attribute, any style is refused. At most 4,000 visible characters an entry, 500 entries.
create or replace function public._dossier_edits_guard()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  e jsonb;
  k text;
  rest text;
begin
  if current_user in ('anon', 'authenticated')
     and (tg_op = 'INSERT' and (new.shared_copy is not null or new.shared_at is not null)
          or tg_op = 'UPDATE' and (new.shared_copy is distinct from old.shared_copy or new.shared_at is distinct from old.shared_at)) then
    raise exception 'The shared copy is written by Update shared page alone' using errcode = '42501';
  end if;
  -- the first share is a press: a row that comes to be shared with no copy takes it in the same write, on every path
  if (new.is_public or new.unlisted_slug is not null) and new.shared_copy is null then
    new.shared_copy := jsonb_build_object(
      'data', new.data,
      'ai_data', new.ai_data,
      'gallery_share_narrated', coalesce(new.gallery_share_narrated, false),
      'gallery_share_dm', coalesce(new.gallery_share_dm, false),
      'gallery_member_overrides', coalesce(new.gallery_member_overrides, '{}'::jsonb)
                                    #- '{$veil,snapshot}' #- '{$veil,at}' #- '{$veil,mode}',
      'campaign_state', case when new.campaign_state ? 'eventLog'
                             then jsonb_build_object('eventLog', new.campaign_state -> 'eventLog') end,
      'dossier_edits', coalesce(new.dossier_edits, '[]'::jsonb));
    new.shared_at := now();
  end if;
  if tg_op = 'UPDATE' and new.dossier_edits is not distinct from old.dossier_edits then return new; end if;
  if jsonb_typeof(new.dossier_edits) is distinct from 'array' or jsonb_array_length(new.dossier_edits) > 500 then
    raise exception 'The edits are not a list of at most 500' using errcode = '22023';
  end if;
  for e in select x from jsonb_array_elements(new.dossier_edits) x loop
    if jsonb_typeof(e) <> 'object' then raise exception 'An edit is not an object' using errcode = '22023'; end if;
    for k in select jsonb_object_keys(e) loop
      if k not in ('path', 'html', 'font', 'size', 'ink') then
        raise exception 'An edit carries an unknown field' using errcode = '22023';
      end if;
    end loop;
    if jsonb_typeof(e -> 'path') is distinct from 'array'
       or jsonb_array_length(e -> 'path') not between 1 and 12
       or exists (select 1 from jsonb_array_elements(e -> 'path') p
                   where not (jsonb_typeof(p) = 'string' and char_length(p #>> '{}') between 1 and 80
                              or jsonb_typeof(p) = 'number' and (p #>> '{}') ~ '^[0-9]{1,5}$')) then
      raise exception 'An edit names no part' using errcode = '22023';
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
    rest := regexp_replace(e ->> 'html',
      '</?(b|strong|i|em|u|p|ul|ol|li|h3|h4|span)>|<br ?/?>|</a>|<a href="(https?://|mailto:)[^"<>[:space:]]*">', '', 'gi');
    if position('<' in rest) > 0 then
      raise exception 'An edit carries markup the Description does not allow' using errcode = '22023';
    end if;
    -- 222's visible count, inline: the guard runs as the writer, who may not call 222's helper
    if char_length(regexp_replace(regexp_replace(e ->> 'html', '<[^>]*>', '', 'g'),
         '&(#[0-9]+|#[xX][0-9a-fA-F]+|[A-Za-z][A-Za-z0-9]*);', '_', 'g')) > 4000 then
      raise exception 'An edit is longer than 4,000 characters' using errcode = '22001';
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public._dossier_edits_guard() from public, anon, authenticated;

drop trigger if exists trg_dossier_edits_guard on public.settlements;
create trigger trg_dossier_edits_guard
  before insert or update on public.settlements
  for each row execute function public._dossier_edits_guard();

-- ── 3. the one place a shared page's row is read: the copy laid over the row ──────────────────────────────
create or replace function public._shared_row(s public.settlements)
returns public.settlements
language sql
stable
set search_path = public, pg_temp
as $$
  select jsonb_populate_record(s, jsonb_build_object(
    'data', s.shared_copy -> 'data',
    'ai_data', s.shared_copy -> 'ai_data',
    'gallery_share_narrated', coalesce(s.shared_copy -> 'gallery_share_narrated', 'false'::jsonb),
    'gallery_share_dm', coalesce(s.shared_copy -> 'gallery_share_dm', 'false'::jsonb),
    'gallery_member_overrides', coalesce(s.shared_copy -> 'gallery_member_overrides', '{}'::jsonb),
    'campaign_state', s.shared_copy -> 'campaign_state',
    'dossier_edits', coalesce(s.shared_copy -> 'dossier_edits', '[]'::jsonb)));
$$;
revoke all on function public._shared_row(public.settlements) from public, anon, authenticated;

-- An edit is served only where the read serves the part it replaces, a word or a number, unchanged, and never within a
-- person the maker hid whole.
create or replace function public._served_edits(edits jsonb, raw jsonb, served jsonb, overrides jsonb)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_agg(e.v order by e.n), '[]'::jsonb)
    from jsonb_array_elements(case when jsonb_typeof(edits) = 'array' then edits else '[]'::jsonb end)
         with ordinality as e(v, n)
   cross join lateral (select array(select jsonb_array_elements_text(e.v -> 'path')) as p) at
   where jsonb_typeof(e.v -> 'path') = 'array'
     and jsonb_typeof(served #> at.p) in ('string', 'number')
     and (served #> at.p) = (raw #> at.p)
     -- nor within a person the maker hid whole (a person's eye closed is kept as revealDm false, 092)
     and not (at.p[1] = 'npcs' and at.p[2] ~ '^[0-9]{1,5}$'
              and coalesce(overrides -> public._gallery_npc_key(raw -> 'npcs' -> (at.p[2]::int)) ->> 'revealDm', '') = 'false');
$$;
revoke all on function public._served_edits(jsonb, jsonb, jsonb, jsonb) from public, anon, authenticated;

-- ── 4. the press: Update shared page (and the first Share) ───────────────────────────────────────────
create or replace function public.update_shared_page(target_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  stamp timestamptz := now();
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then raise exception 'account is not active'; end if;
  update public.settlements s
     set shared_copy = jsonb_build_object(
           'data', s.data,
           'ai_data', s.ai_data,
           'gallery_share_narrated', coalesce(s.gallery_share_narrated, false),
           'gallery_share_dm', coalesce(s.gallery_share_dm, false),
           -- the frozen page and its mode of X-24 retire: the copy is the page
           'gallery_member_overrides', coalesce(s.gallery_member_overrides, '{}'::jsonb)
                                         #- '{$veil,snapshot}' #- '{$veil,at}' #- '{$veil,mode}',
           'campaign_state', case when s.campaign_state ? 'eventLog'
                                  then jsonb_build_object('eventLog', s.campaign_state -> 'eventLog') end,
           'dossier_edits', s.dossier_edits),
         shared_at = stamp
   where s.id = target_id and s.user_id = auth.uid()
     and (s.is_public or s.unlisted_slug is not null)
     and s.admin_deleted_at is null;
  if not found then raise exception 'Not found, not shared or not owned by caller'; end if;
  return stamp;
end;
$$;
revoke all on function public.update_shared_page(uuid) from public, anon;
grant execute on function public.update_shared_page(uuid) to authenticated;

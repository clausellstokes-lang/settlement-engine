-- ════════════════════════════════════════════════════════════════════════════
-- 225: EDIT MODE: the maker's edited words, and the SHARED COPY a press writes
-- ════════════════════════════════════════════════════════════════════════════
-- EDIT MODE 1 (the twenty-second chair's seating of 2026-12-17, on the owner's order of 2026-12-16: free accounts get Edit
-- mode, and nothing reaches a shared page until "Update shared page"). WRITTEN, NOT APPLIED: the owner applies it after 224.
--
-- THE STORED SHAPES (granted by the owner's order), all on public.settlements:
--   dossier_edits  jsonb, a list: the maker's own words for an edited part of the dossier. Each entry names the
--                  part by its own address (never by a number in a list) and the field by its keys inside the part,
--                  and carries the words (the Description's markup alone), and a font, a size and an ink from fixed
--                  sets. The list is also the mark of which parts were edited. The saved record itself is not changed
--                  by an edit. Checked on every write (section 2); one part's words saved by save_dossier_part (2a).
--   shared_copy    jsonb: what the shared pages serve, written ONLY by update_shared_page (section 4): the saved
--                  record, the narrated copy and its switch, the maker's hides, the secrets switch, the chronicle and
--                  the edits, as they stood at the press. No client write reaches it (section 2).
--   shared_at      timestamptz: the time of the last press.
-- The maker's hides keep the store they have (gallery_member_overrides); no column is added for them.
--
-- THE READS. The listed read (get_gallery_dossier), the players' read (get_unlisted_dossier), the import read and the
-- Gallery's tiles read the row THROUGH ONE FUNCTION, _shared_row, which lays the copy over the row: every projection, the
-- sanitizer and the veil then run on the copy exactly as they ran on the row. A row with no copy serves nothing and is
-- listed nowhere. The copy keeps the maker's hides as stored, the retiring frozen page of X-24 ($veil.snapshot, its time and
-- its mode) included: a row in that mode is served as it was served before 225 until the maker's Sharing writes the mode away.
-- WHAT ACTS AT ONCE (section 3): a thing is sent only if the last press sent it and its eye is open now.
-- (5b) (EDIT MODE 17) a finding sent by message, cured under the guarantee of the server's held unit (B): the copy keeps the
-- maker's edits as they stood at the press, and the maker's own read holds them, as the chair ruled by message.
--
-- @rollback: re-run 223's get_gallery_dossier (after a drop of this one), 217's _party_link_served, import_gallery_dossier
-- and _gallery_public_tile_rows and get_gallery_map, 222's get_gallery_summaries, publish_settlement and share_settlement_unlisted, 209's rotate_settlement_unlisted_slug, 215's get_unlisted_dossier and _party_live_stamp; drop function public.update_shared_page,
-- public.set_dossier_eye, public._eye_after, public._veil_write, public._veil_read, public._veil_clamp, public._veil_address_ok, public.save_dossier_part, public._dossier_edits_check, public._edit_item_mark, public._edit_field_path, public._edit_part_fields, public._edit_part_at, public._closed_addresses_cut, public._closed_ids_cut, public._closed_houses_cut, public._runs_pattern, public._house_runs, public._catalog_names, public._custom_house, public._secrets_by_eye, public._secret_shown_keys, public._reveals_off, public._people_by_key, public._people_kept, public._dossier_people_kept, public.preview_shared_page, public.shared_page_status, public._without_frozen_page, public._closed_kinds_cut, public._closed_income_words, public._crime_house_spellings, public._closed_house_forms, public._page_fold, public._closed_chronicle_cut, public._closed_names_cut, public._closed_cards_cut, public._name_order_key, public._closed_cards, public._default_veil, public._page_house_forms, public._closed_strings_cut, public._hideable_house, public._shared_veil_now, public._shared_veil_frozen, public._shared_row, public._shared_overrides, public._dossier_edits_guard;
-- drop trigger trg_dossier_carry_people on public.settlements; drop trigger trg_dossier_edits_guard on
-- public.settlements; drop trigger trg_dossier_edits_check on public.settlements; alter table public.settlements drop column shared_at, drop column shared_copy, drop column
-- dossier_edits.

set local lock_timeout = '5s';

-- ── 1. the columns ─────────────────────────────────────────────────────────────────────────────────
alter table public.settlements add column if not exists dossier_edits jsonb not null default '[]'::jsonb;
alter table public.settlements add column if not exists shared_copy jsonb;
alter table public.settlements add column if not exists shared_at timestamptz;

-- ── 2. every write: the edits' shape and words checked; the copy written by the press alone ───────────────
-- An entry (the chair's ruling of 17:39 UTC on 2026-12-18, D1: THE MAKER'S WORDS ARE NAMED BY THE PART): {"part": the part's
-- own address, "field": [1 to 8 keys, a position only after the first], "html": the words, "font": null|"lora"|"nunito",
-- "size": null|"small"|"body"|"large", "ink": null|"ink"|"sepia"|"red"|"slate"}, nothing else; one entry a field. A part is
-- a card by the address the veil gives it ("card:<kind>:<id>"), a single part by a fixed name ("part:<keys>"), or an item of a
-- list with no id of its own by its list and a mark of its own words ("item:<keys>:<mark>", _edit_item_mark). THE REFUSAL (Y-11
-- point 4 (f)): a part that cannot be edited takes no entry (an institution's card); where the part is in the record, a field
-- that is not words there takes none. An entry whose part is not in the record is kept: it applies nowhere and is sent to no
-- one. The words hold the Description's tags alone (b strong i em u p br ul ol li h3 h4 span, a with an http, https or mailto
-- address and no other attribute); any other tag, any attribute, any style is refused. At most 4,000 visible characters an
-- entry, 500 entries.
--
-- THE PARTS THE RECORD IS SEARCHED FOR (the kit's `PART_KINDS`, src/domain/editKit/partFields.js and its `kinds/` on
-- lane/edit-tabs-2026-12-18, name for name: the founding, an event, a tension, a person, a tie, the arrival, the origin): a single part at its home; a card in its home list, by the veil's id, found only where exactly one answers.
-- Returns the part's path in the record, or null.
create or replace function public._edit_part_at(rec jsonb, part text)
returns text[]
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  kind text;
  home text[];
  found bigint[];
begin
  if jsonb_typeof(rec) is distinct from 'object' or part is null then
    return null;
  end if;
  if part = 'part:history.founding' then
    return case when jsonb_typeof(rec #> '{history,founding}') = 'object' then array['history', 'founding'] end;
  end if;
  -- (L4, EDIT MODE 12) the arrival and the origin: single parts whose home is the record itself
  if part = 'part:overview.arrival' then
    return case when jsonb_typeof(rec #> '{}') = 'object' then array[]::text[] end;
  end if;
  if part = 'part:overview.origin' then
    return case when jsonb_typeof(rec #> '{}') = 'object' then array[]::text[] end;
  end if;
  kind := case when part like 'card:event:_%' then 'event' when part like 'card:tension:_%' then 'tension'
               when part like 'card:npc:_%' then 'npc' when part like 'card:relationship:_%' then 'relationship' end;
  if kind is null then
    return null;
  end if;
  home := case kind when 'event' then array['history', 'historicalEvents'] when 'npc' then array['npcs']
                    when 'relationship' then array['relationships'] else array['history', 'currentTensions'] end;
  select array_agg(t.n) into found
    from jsonb_array_elements(case when jsonb_typeof(rec #> home) = 'array' then rec #> home else '[]'::jsonb end) with ordinality as t(v, n)
   where jsonb_typeof(t.v) = 'object' and ('card:' || kind || ':' || coalesce(public._gallery_veil_card_id(kind, t.v), '')) = part;
  return case when cardinality(found) = 1 then home || (found[1] - 1)::text end;
end;
$$;
revoke all on function public._edit_part_at(jsonb, text) from public, anon, authenticated;

-- The fields a part's kind lists (the kit's `PART_KINDS`, key for key); null for a part of no kind.
create or replace function public._edit_part_fields(part text)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when part = 'part:history.founding' then array['reason', 'foundedBy', 'initialChallenge', 'overcoming', 'stressNote']
              when part like 'card:event:_%' then array['name', 'description', 'lastingEffects']
              when part like 'card:tension:_%' then array['description']
              when part like 'card:npc:_%' then array['activeConstraint']
              when part like 'card:relationship:_%' then array['description', 'tension']
              when part = 'part:overview.arrival' then array['arrivalScene']
              when part = 'part:overview.origin' then array['settlementReason'] end;
$$;
revoke all on function public._edit_part_fields(text) from public, anon, authenticated;

-- An entry's words in the record: the path of its field, where its part is in the record, its kind lists the field, and the
-- field holds words (a string with a letter or a figure); else null.
create or replace function public._edit_field_path(rec jsonb, part text, field jsonb)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when p.at is not null and jsonb_typeof(field) = 'array' and jsonb_array_length(field) >= 1
                   and (field ->> 0) = any(coalesce(public._edit_part_fields(part), '{}'::text[]))
                   and jsonb_typeof(rec #> (p.at || f.keys)) = 'string' and btrim(rec #>> (p.at || f.keys)) <> ''
              then p.at || f.keys end
    from (select public._edit_part_at(rec, part) as at) as p,
         (select array(select x #>> '{}' from jsonb_array_elements(case when jsonb_typeof(field) = 'array' then field else '[]'::jsonb end) as x)
                 as keys) as f;
$$;
revoke all on function public._edit_field_path(jsonb, text, jsonb) from public, anon, authenticated;

-- The mark of an item of a list with no id of its own: FNV-1a over the UTF-16 units of its words, eight hex figures, as the page's
-- `fnv1a32` (src/kernel/proseHash.js) writes it.
create or replace function public._edit_item_mark(words text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  h bigint := 2166136261;
  c integer;
  u integer;
begin
  foreach c in array array(select ascii(ch) from regexp_split_to_table(coalesce(words, ''), '') as ch where ch <> '') loop
    for u in select x from unnest(case when c > 65535 then array[55296 + ((c - 65536) >> 10), 56320 + ((c - 65536) & 1023)] else array[c] end) as x loop
      h := ((h # u) * 16777619) % 4294967296;
    end loop;
  end loop;
  return lpad(to_hex(h), 8, '0');
end;
$$;
revoke all on function public._edit_item_mark(text) from public, anon, authenticated;
create or replace function public._dossier_edits_guard()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if current_user in ('anon', 'authenticated')
     and (tg_op = 'INSERT' and (new.shared_copy is not null or new.shared_at is not null)
          or tg_op = 'UPDATE' and (new.shared_copy is distinct from old.shared_copy or new.shared_at is distinct from old.shared_at)) then
    -- (EDIT MODE 14, THE CENSUS) the words of 212's refusal too: these columns are written by the server alone
    raise exception 'The shared copy is written by Update shared page alone (settlements.shared_copy and shared_at are written by the server alone)'
      using errcode = '42501';
  end if;
  -- (the chair's ruling S4 of 19:47 UTC) the edits are written by save_dossier_part alone
  if current_user in ('anon', 'authenticated')
     and (tg_op = 'INSERT' and coalesce(new.dossier_edits, '[]'::jsonb) <> '[]'::jsonb
          or tg_op = 'UPDATE' and new.dossier_edits is distinct from old.dossier_edits) then
    raise exception 'The edits are written by the save of a part alone (settlements.dossier_edits is written by the server alone)' using errcode = '42501';
  end if;
  -- a share that begins is a press: a row that comes to be shared (with no copy, or not shared before this write) takes a
  -- fresh copy in the same write, on every path
  if (new.is_public or new.unlisted_slug is not null)
     and (new.shared_copy is null
          or tg_op = 'UPDATE' and not coalesce(old.is_public, false) and old.unlisted_slug is null) then
    new.shared_copy := jsonb_build_object(
      'data', new.data,
      'ai_data', new.ai_data,
      'gallery_share_narrated', coalesce(new.gallery_share_narrated, false),
      'gallery_share_dm', coalesce(new.gallery_share_dm, false),
      'gallery_member_overrides', coalesce(new.gallery_member_overrides, '{}'::jsonb),
      'campaign_state', case when new.campaign_state ? 'eventLog'
                             then jsonb_build_object('eventLog', new.campaign_state -> 'eventLog') end,
      'dossier_edits', coalesce(new.dossier_edits, '[]'::jsonb),
      -- the Sharing fields (Y-7 point 6): readers see them as they stood at the press
      'gallery_title', new.gallery_title,
      'gallery_summary', new.gallery_summary,
      'gallery_description', new.gallery_description,
      'gallery_image_url', new.gallery_image_url,
      'gallery_image_alt', new.gallery_image_alt,
      'gallery_tags', to_jsonb(new.gallery_tags),
      -- (B1, EDIT MODE 10) the positive mark of a copy taken under the new rules: only a press or a share that begins writes it
      'pressed', true);
    new.shared_at := now();
  end if;
  return new;
end;
$$;
revoke all on function public._dossier_edits_guard() from public, anon, authenticated;

-- The edits' own check, a trigger of its own that runs as its owner (it reads the record's parts through helpers no writer
-- may call); it changes nothing of the row.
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
    if public._edit_part_at(new.data, e ->> 'part') is not null and public._edit_field_path(new.data, e ->> 'part', e -> 'field') is null then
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
    rest := regexp_replace(e ->> 'html',
      '</?(b|strong|i|em|u|p|ul|ol|li|h3|h4|span)>|<br ?/?>|</a>|<a href="(https?://|mailto:)[^"<>[:space:]]*">', '', 'gi');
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

drop trigger if exists trg_dossier_edits_guard on public.settlements;
create trigger trg_dossier_edits_guard
  before insert or update on public.settlements
  for each row execute function public._dossier_edits_guard();
drop trigger if exists trg_dossier_edits_check on public.settlements;
create trigger trg_dossier_edits_check
  before insert or update on public.settlements
  for each row execute function public._dossier_edits_check();

-- ── 2a. ONE PART'S WORDS SAVED (G-P11's second half, the chair's ruling of 17:28 UTC on 2026-12-18): for the signed-in maker
-- alone. `entries` is the part's fields as they stand after the save, each {field, html, font, size, ink}; a field put back is
-- absent; an empty list puts the whole part back. On the row as it stands, in one statement, exactly that part's entries are
-- replaced and no other's; the guard judges the result. Returns the row's whole list of edits after the write.
create or replace function public.save_dossier_part(target_id uuid, part text, entries jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  out jsonb;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then raise exception 'account is not active'; end if;
  if part is null or jsonb_typeof(entries) is distinct from 'array'
     or exists (select 1 from jsonb_array_elements(entries) x where jsonb_typeof(x) <> 'object' or x ? 'part') then
    raise exception 'The part''s entries are a list of fields' using errcode = '22023';
  end if;
  update public.settlements s
     set dossier_edits = coalesce((select jsonb_agg(x.v order by x.n) from jsonb_array_elements(s.dossier_edits) with ordinality as x(v, n)
                                    where (x.v ->> 'part') is distinct from part), '[]'::jsonb)
                         || coalesce((select jsonb_agg(jsonb_build_object('part', part) || x.v order by x.n)
                                        from jsonb_array_elements(entries) with ordinality as x(v, n)), '[]'::jsonb)
   where s.id = target_id and s.user_id = auth.uid() and s.admin_deleted_at is null
     and s.access_state = 'active' -- a locked town is read-only until it is active again (102)
  returning s.dossier_edits into out;
  if not found then raise exception 'Not found or not owned by caller'; end if;
  return out;
end;
$$;
revoke all on function public.save_dossier_part(uuid, text, jsonb) from public, anon;
grant execute on function public.save_dossier_part(uuid, text, jsonb) to authenticated;

-- ── 2b. ONE EYE MOVED (G-P11's first half, the chair's ruling of 17:28 UTC on 2026-12-18): for the signed-in maker alone. On the
-- row as it stands, in one statement, it writes exactly what the kit's `overridesAfterEye` (src/components/editKit/editKitState.js
-- on lane/edit-kit-2026-12-18) writes when it moves that eye that way, through the veil's own reader, clamp and writer
-- (galleryVeil.js :: readShareVeil, clampVeilDeltas, writeShareVeil): a card closed is written hidden; opened, its writing is taken
-- away (a person's through the person's own entry, as the veil writes it), so nothing the share's defaults hide is opened. `closed`
-- is never a toggle: the same call twice changes nothing. A SECRET'S OWN EYE (E3b) is the field address `field:npc:<key>:secret`,
-- a mark of its own beside the person's card eye: closed, it is written hidden; opened, it is written shown. Returns the row's hides.

-- An address in the veil's grammar (galleryVeil.js :: parseVeilAddress).
create or replace function public._veil_address_ok(a text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select a is not null and char_length(a) between 1 and 300
     and (a ~ '^(tab|block):.+$' or a ~ '^class:[^:]+:.+$' or a ~ '^card:[^:]+:.+$' or a ~ '^field:[^:]+:.+:[^:]+$');
$$;
revoke all on function public._veil_address_ok(text) from public, anon, authenticated;

-- A delta list clamped (clampVeilDeltas): grammar-valid addresses, a boolean hidden, the last write of each address kept where
-- it last stood, the last 2,000.
create or replace function public._veil_clamp(raw jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_agg(jsonb_build_object('address', z.a, 'hidden', z.h) order by z.n), '[]'::jsonb)
    from (select * from (select distinct on (d ->> 'address') d ->> 'address' as a, d -> 'hidden' as h, n
                           from jsonb_array_elements(case when jsonb_typeof(raw) = 'array' then raw else '[]'::jsonb end) with ordinality as t(d, n)
                          where jsonb_typeof(d) = 'object' and jsonb_typeof(d -> 'hidden') = 'boolean'
                            and jsonb_typeof(d -> 'address') = 'string' and public._veil_address_ok(d ->> 'address')
                          order by d ->> 'address', n desc) as l
           order by n desc limit 2000) as z;
$$;
revoke all on function public._veil_clamp(jsonb) from public, anon, authenticated;

-- The share's deltas as the veil reads them (readShareVeil): none for an unmarked share; else each person's entry that reveals
-- nothing as a card hide, then the stored list clamped.
create or replace function public._veil_read(ov jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(ov) = 'object' and jsonb_typeof(ov -> '$veil') = 'object' then
           coalesce((select jsonb_agg(jsonb_build_object('address', 'card:npc:' || e.key, 'hidden', true))
                       from jsonb_each(ov) as e
                      where e.key <> '$veil' and jsonb_typeof(e.value) = 'object' and (e.value -> 'revealDm') = 'false'::jsonb), '[]'::jsonb)
           || public._veil_clamp(ov #> '{$veil,deltas}')
         else '[]'::jsonb end;
$$;
revoke all on function public._veil_read(jsonb) from public, anon, authenticated;

-- A delta list written into the overrides (writeShareVeil, with no change of mode): each object entry kept; a person's card delta
-- written to the person's own entry; every other delta into the reserved key, with the share's mode record clamped as the veil
-- clamps it.
create or replace function public._veil_write(ov jsonb, deltas jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out jsonb := '{}'::jsonb;
  rest jsonb := '[]'::jsonb;
  d jsonb;
  id text;
  entry jsonb;
  prior jsonb := case when jsonb_typeof(ov) = 'object' and jsonb_typeof(ov -> '$veil') = 'object' then ov -> '$veil' else '{}'::jsonb end;
  m jsonb := '{}'::jsonb;
begin
  if jsonb_typeof(ov) = 'object' then
    select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into out
      from jsonb_each(ov) as e where e.key <> '$veil' and jsonb_typeof(e.value) = 'object';
  end if;
  for d in select x from jsonb_array_elements(public._veil_clamp(deltas)) as x loop
    if (d ->> 'address') ~ '^card:npc:.+$' then
      id := substr(d ->> 'address', char_length('card:npc:') + 1);
      entry := coalesce(case when jsonb_typeof(out -> id) = 'object' then out -> id end, '{}'::jsonb);
      if (d -> 'hidden') = 'true'::jsonb then
        entry := entry || '{"revealDm": false}'::jsonb;
      elsif (entry -> 'revealDm') = 'false'::jsonb then
        entry := entry - 'revealDm';
      end if;
      out := case when entry = '{}'::jsonb then out - id else out || jsonb_build_object(id, entry) end;
    else
      rest := rest || jsonb_build_array(d);
    end if;
  end loop;
  -- the mode record (clampShareMode): a known mode; a time that reads as a time; a frozen page only in the frozen mode
  if (prior ->> 'mode') in ('snapshot', 'live') and jsonb_typeof(prior -> 'mode') = 'string' then
    m := m || jsonb_build_object('mode', prior -> 'mode');
  end if;
  if jsonb_typeof(prior -> 'at') = 'string' and char_length(prior ->> 'at') <= 40
     and (prior ->> 'at') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}(T[0-9]{2}:[0-9]{2}(:[0-9]{2}(\.[0-9]{1,9})?)?(Z|[+-][0-9]{2}:[0-9]{2})?)?$' then
    m := m || jsonb_build_object('at', prior -> 'at');
  end if;
  if (m ->> 'mode') = 'snapshot' and jsonb_typeof(prior -> 'snapshot') = 'object' and char_length((prior -> 'snapshot')::text) <= 1000000 then
    m := m || jsonb_build_object('snapshot', prior -> 'snapshot');
  end if;
  return out || jsonb_build_object('$veil', jsonb_build_object('v', 1, 'deltas', rest) || m);
end;
$$;
revoke all on function public._veil_write(jsonb, jsonb) from public, anon, authenticated;

-- The overrides after one eye is moved that way; unchanged where the eye already stands so.
create or replace function public._eye_after(ov jsonb, address text, closed boolean)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  ds jsonb := public._veil_read(ov);
  now_closed boolean;
  lw jsonb;
  rest jsonb;
  k text;
begin
  if address ~ '^field:npc:.+:secret$' then
    -- (S3 (iv), the chair's ruling of 22:01 UTC) one eye, one write: the old per-person reveal on the person's own entry, the
    -- secret's other spelling, is taken out in the same write, whatever state is written
    k := substr(address, char_length('field:npc:') + 1, char_length(address) - char_length('field:npc:') - char_length(':secret'));
    if k <> '$veil' and jsonb_typeof(ov) = 'object' and jsonb_typeof(ov -> k) = 'object'
       and (ov -> k -> 'revealDm') is not null and (ov -> k -> 'revealDm') <> 'false'::jsonb then
      ov := case when ((ov -> k) - 'revealDm') = '{}'::jsonb then ov - k else jsonb_set(ov, array[k], (ov -> k) - 'revealDm') end;
    end if;
    -- a secret's own eye has three states (the chair's ruling S2 of 19:47 UTC): written shown, written hidden, not written (it
    -- follows the switch). Opened, it is written shown unless its last writing is shown; closed, hidden unless it is hidden.
    lw := (select d -> 'hidden' from jsonb_array_elements(public._veil_clamp(ov #> '{$veil,deltas}')) as d where d ->> 'address' = address);
    if lw is not distinct from to_jsonb(closed) then
      return ov;
    end if;
  else
    -- a card's eye, as the kit reads it (closedCardAddresses): the last writing of the address among the share's deltas; and (E-R,
    -- the server reads a card's eye as the maker's page reads it, on every row) on a row the veil never marked, closed where the
    -- address is a person's card and that person's own entry hides the person
    now_closed := coalesce((select (x.d -> 'hidden') = 'true'::jsonb from jsonb_array_elements(ds) with ordinality as x(d, n)
                             where x.d ->> 'address' = address order by x.n desc limit 1), false)
                  or coalesce(address ~ '^card:npc:.+$' and jsonb_typeof(ov) = 'object' and jsonb_typeof(ov -> '$veil') is distinct from 'object'
                      and substr(address, char_length('card:npc:') + 1) <> '$veil'
                      and jsonb_typeof(ov -> substr(address, char_length('card:npc:') + 1)) = 'object'
                      and (ov -> substr(address, char_length('card:npc:') + 1) -> 'revealDm') = 'false'::jsonb, false);
    if now_closed = closed then
      return ov;
    end if;
  end if;
  rest := coalesce((select jsonb_agg(d order by n) from jsonb_array_elements(public._veil_clamp(ds)) with ordinality as t(d, n)
                     where d ->> 'address' <> address), '[]'::jsonb);
  return public._veil_write(ov, rest || case when closed then jsonb_build_array(jsonb_build_object('address', address, 'hidden', true))
                                             when address ~ '^(card:npc|field:npc):' then jsonb_build_array(jsonb_build_object('address', address, 'hidden', false))
                                             else '[]'::jsonb end);
end;
$$;
revoke all on function public._eye_after(jsonb, text, boolean) from public, anon, authenticated;

create or replace function public.set_dossier_eye(target_id uuid, address text, closed boolean)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  out jsonb;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then raise exception 'account is not active'; end if;
  if closed is null or address is null or not (address ~ '^card:[^:]+:.+$' and public._veil_address_ok(address) or address ~ '^field:npc:.+:secret$' and public._veil_address_ok(address)) then
    raise exception 'An eye is a card''s address or a secret''s, closed or open' using errcode = '22023';
  end if;
  update public.settlements s
     set gallery_member_overrides = public._eye_after(s.gallery_member_overrides, address, closed)
   where s.id = target_id and s.user_id = auth.uid() and s.admin_deleted_at is null
     and s.access_state = 'active' -- a locked town is read-only until it is active again (102)
  returning s.gallery_member_overrides into out;
  if not found then raise exception 'Not found or not owned by caller'; end if;
  return out;
end;
$$;
revoke all on function public.set_dossier_eye(uuid, text, boolean) from public, anon;
grant execute on function public.set_dossier_eye(uuid, text, boolean) to authenticated;

-- ── 3. the one place a shared page's row is read: the copy laid over the row ──────────────────────────────
-- WHAT ACTS AT ONCE (the chair's Y-4 point 2, as the owner's word of Y-5 amends it): a thing is sent only if the last
-- press sent it and its eye is open now. Between presses exactly two things act at once: "Stop sharing"
-- and the eye of one single thing closed. An edit, an opening and the secrets switch, either way, wait for the press. So
-- the row laid over carries the copy's record, words and switch, and the maker's hides as _shared_overrides joins them;
-- _shared_veil_now then cuts the served record by the copy's own hides once more, so that no order of the hides written
-- since the press opens what the press hid.
create or replace function public._shared_overrides(c jsonb, l jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out jsonb := '{}'::jsonb;
  k text;
  ce jsonb;
  le jsonb;
  e jsonb;
  rc jsonb;
  rl jsonb;
  cv jsonb;
  lv jsonb;
  cd jsonb;
  ld jsonb;
  c_last jsonb;
  l_last jsonb;
  l_kept jsonb;
  l_drop text[];
  c_drop text[];
  veil jsonb;
begin
  c := case when jsonb_typeof(c) = 'object' then c else '{}'::jsonb end;
  l := case when jsonb_typeof(l) = 'object' then l else '{}'::jsonb end;
  -- a person's entry: closed (revealDm false) where it is closed in the copy or now; otherwise as the copy holds it (an
  -- opening waits for the press); withheld from import where it is withheld in either
  for k in select x from jsonb_object_keys(c) as x union select x from jsonb_object_keys(l) as x loop
    continue when k = '$veil';
    ce := c -> k;
    le := l -> k;
    if jsonb_typeof(ce) is distinct from 'object' and jsonb_typeof(le) is distinct from 'object' then
      if le is not null then out := out || jsonb_build_object(k, le); end if;
      continue;
    end if;
    e := case when jsonb_typeof(le) = 'object' then le else '{}'::jsonb end;
    rc := case when jsonb_typeof(ce) = 'object' then ce -> 'revealDm' end;
    rl := case when jsonb_typeof(le) = 'object' then le -> 'revealDm' end;
    e := e - 'revealDm';
    if rc = 'false'::jsonb or rl = 'false'::jsonb then
      e := e || '{"revealDm": false}'::jsonb;
    elsif rc is not null then
      e := e || jsonb_build_object('revealDm', rc);
    end if;
    if jsonb_typeof(ce) = 'object' and (ce -> 'allowImport') = 'false'::jsonb then
      e := e || '{"allowImport": false}'::jsonb;
    end if;
    if le is not null or e <> '{}'::jsonb then
      out := out || jsonb_build_object(k, e);
    end if;
  end loop;
  -- the hides of the share veil: each address's last word in the copy and now. An opening the copy holds and that does not
  -- hold now leaves; an opening made since the press of a thing the copy hid leaves, and so does one of a tab or a block
  -- the copy did not open (the page reads those alone); every other hide stands, now's after the copy's
  cv := c -> '$veil';
  lv := l -> '$veil';
  if cv is null and lv is null then
    return out;
  end if;
  cd := case when jsonb_typeof(cv -> 'deltas') = 'array' then cv -> 'deltas' else '[]'::jsonb end;
  ld := case when jsonb_typeof(lv -> 'deltas') = 'array' then lv -> 'deltas' else '[]'::jsonb end;
  select coalesce(jsonb_object_agg(z.a, z.h), '{}'::jsonb) into c_last
    from (select distinct on (d ->> 'address') d ->> 'address' as a, d -> 'hidden' as h
            from jsonb_array_elements(cd) with ordinality as t(d, o)
           where jsonb_typeof(d) = 'object' and jsonb_typeof(d -> 'address') = 'string' and jsonb_typeof(d -> 'hidden') = 'boolean'
           order by d ->> 'address', o desc) as z;
  select coalesce(jsonb_object_agg(z.a, z.h), '{}'::jsonb) into l_last
    from (select distinct on (d ->> 'address') d ->> 'address' as a, d -> 'hidden' as h
            from jsonb_array_elements(ld) with ordinality as t(d, o)
           where jsonb_typeof(d) = 'object' and jsonb_typeof(d -> 'address') = 'string' and jsonb_typeof(d -> 'hidden') = 'boolean'
           order by d ->> 'address', o desc) as z;
  select coalesce(array_agg(x.key), '{}') into l_drop
    from jsonb_each(l_last) as x
   where x.value = 'false'::jsonb
     and ((c_last -> x.key) = 'true'::jsonb or (x.key ~ '^(tab|block):' and (c_last -> x.key) is null));
  select coalesce(jsonb_agg(d order by o), '[]'::jsonb) into l_kept
    from jsonb_array_elements(ld) with ordinality as t(d, o)
   where not (jsonb_typeof(d) = 'object' and (d ->> 'address') = any(l_drop));
  select coalesce(array_agg(x.key), '{}') into c_drop
    from jsonb_each(c_last) as x
   where (x.value = 'false'::jsonb and (l_last -> x.key) is distinct from 'false'::jsonb)
      or (l_last ? x.key and not (x.key = any(l_drop)));
  veil := case when jsonb_typeof(lv) = 'object' then lv when jsonb_typeof(cv) = 'object' then cv else '{}'::jsonb end
          - 'snapshot' - 'at' - 'mode';
  if jsonb_typeof(cv) = 'object' then
    veil := veil || (cv - array(select x from jsonb_object_keys(cv) as x where x not in ('snapshot', 'at', 'mode')));
  end if;
  if jsonb_typeof(cv -> 'deltas') = 'array' or jsonb_typeof(lv -> 'deltas') = 'array' then
    veil := veil || jsonb_build_object('deltas', (
      select coalesce(jsonb_agg(d order by g, o), '[]'::jsonb)
        from (select 0 as g, o, d from jsonb_array_elements(cd) with ordinality as t(d, o)
               where jsonb_typeof(d) = 'object' and jsonb_typeof(d -> 'address') = 'string' and jsonb_typeof(d -> 'hidden') = 'boolean'
                 and not ((d ->> 'address') = any(c_drop))
              union all
              select 1, o, d from jsonb_array_elements(l_kept) with ordinality as t(d, o)) as z));
  end if;
  return out || jsonb_build_object('$veil', veil);
end;
$$;
revoke all on function public._shared_overrides(jsonb, jsonb) from public, anon, authenticated;

-- (S3 (iii)) The keys whose secret's eye reads shown in a share's overrides: the writing at the secret's own address where one
-- stands (its last); else, with `entries`, shown where the person's own entry carries the old reveal (217 (15) reads any
-- reveal that is not false as one); else not written.
create or replace function public._secret_shown_keys(ov jsonb, entries boolean)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  with w as (
    select distinct on (d ->> 'address') d ->> 'address' as a, d -> 'hidden' as h
      from jsonb_array_elements(case when jsonb_typeof(ov #> '{$veil,deltas}') = 'array' then ov #> '{$veil,deltas}' else '[]'::jsonb end) with ordinality as t(d, n)
     where jsonb_typeof(d) = 'object' and jsonb_typeof(d -> 'hidden') = 'boolean' and (d ->> 'address') ~ '^field:npc:.+:secret$'
     order by d ->> 'address', n desc)
  select coalesce(array_agg(distinct k), '{}'::text[]) from (
    select substr(w.a, char_length('field:npc:') + 1, char_length(w.a) - char_length('field:npc:') - char_length(':secret')) as k
      from w where w.h = 'false'::jsonb
    union all
    select e.key from jsonb_each(case when entries and jsonb_typeof(ov) = 'object' then ov else '{}'::jsonb end) as e
     where e.key <> '$veil' and jsonb_typeof(e.value) = 'object' and (e.value -> 'revealDm') is not null and (e.value -> 'revealDm') <> 'false'::jsonb
       and not exists (select 1 from w where w.a = 'field:npc:' || e.key || ':secret')) as z;
$$;
revoke all on function public._secret_shown_keys(jsonb, boolean) from public, anon, authenticated;

-- (S3 (ii)) A share's overrides with every person's old reveal taken off the person's own entry (an entry left empty leaves).
create or replace function public._reveals_off(ov jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(ov) = 'object' then coalesce((
    select jsonb_object_agg(e.key, case when r then e.value - 'revealDm' else e.value end)
      from jsonb_each(ov) as e
     cross join lateral (select e.key <> '$veil' and jsonb_typeof(e.value) = 'object' and (e.value -> 'revealDm') is not null
                                and (e.value -> 'revealDm') <> 'false'::jsonb as r) as x
     where not (r and (e.value - 'revealDm') = '{}'::jsonb)), '{}'::jsonb)
  else ov end;
$$;
revoke all on function public._reveals_off(jsonb) from public, anon, authenticated;

-- `hides` false: the hides are laid as the copy holds them, unjoined, for a read that reads no hide (the Gallery's tiles).
create or replace function public._shared_row(s public.settlements, hides boolean default true)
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
    -- (S3 (ii), the chair's ruling of 22:01 UTC) under a copy a press took, no read restores a person whole by an entry's old
    -- reveal (217 (15) is off there): the reveal is read as the secret's eye written shown, by _secrets_by_eye alone
    'gallery_member_overrides', case when (s.shared_copy -> 'before_225') = 'true'::jsonb
                                  then case when hides
                                            then public._shared_overrides(s.shared_copy -> 'gallery_member_overrides', s.gallery_member_overrides)
                                            else coalesce(s.shared_copy -> 'gallery_member_overrides', '{}'::jsonb) end
                                  else public._reveals_off(case when hides
                                            then public._shared_overrides(s.shared_copy -> 'gallery_member_overrides', s.gallery_member_overrides)
                                            else coalesce(s.shared_copy -> 'gallery_member_overrides', '{}'::jsonb) end) end,
    'campaign_state', s.shared_copy -> 'campaign_state',
    'dossier_edits', coalesce(s.shared_copy -> 'dossier_edits', '[]'::jsonb),
    -- the Sharing fields (Y-7 point 6), as they stood at the press
    'gallery_title', s.shared_copy -> 'gallery_title',
    'gallery_summary', s.shared_copy -> 'gallery_summary',
    'gallery_description', s.shared_copy -> 'gallery_description',
    'gallery_image_url', s.shared_copy -> 'gallery_image_url',
    'gallery_image_alt', s.shared_copy -> 'gallery_image_alt',
    'gallery_tags', s.shared_copy -> 'gallery_tags',
    -- the mark of a laid row, which _shared_veil_now alone reads (a row read as stored is not cut again)
    -- and the hides as they stand now, which _secrets_by_eye reads beside the copy's (never served)
    'shared_copy', s.shared_copy || jsonb_build_object('$laid', true, '$now_overrides', coalesce(s.gallery_member_overrides, '{}'::jsonb))));
$$;
revoke all on function public._shared_row(public.settlements, boolean) from public, anon, authenticated;

-- A house the veil may hide whole (galleryVeil.js X-21e; cardVeil.js :: isHideableHouse): criminal by its category, clandestine
-- by a declared facet, or an illegal brokerage. A house the reads keep whole while its eye is open; closed, nothing of it is
-- sent, its name included (the chair's ruling by message, E1 card by card).
create or replace function public._hideable_house(j jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select jsonb_typeof(j) = 'object' and (
    coalesce(lower(case when jsonb_typeof(j -> 'category') = 'string' then j ->> 'category' end), '') = 'criminal'
    or coalesce(lower(case when jsonb_typeof(j -> 'priorityCategory') = 'string' then j ->> 'priorityCategory' end), '') = 'criminal'
    or exists (select 1 from (values ('clandestine', 'clandestine'), ('institutionFunction', 'clandestine'), ('subterranean', 'subterranean')) as f(k, v)
                where coalesce(case when jsonb_typeof(j #> array['facets', f.k]) = 'string' and (j #>> array['facets', f.k]) <> ''
                                    then j #>> array['facets', f.k]
                                    else (select substr(t.v #>> '{}', char_length('facet:' || f.k || ':') + 1)
                                            from jsonb_array_elements(case when jsonb_typeof(j -> 'tags') = 'array' then j -> 'tags' else '[]'::jsonb end)
                                                 with ordinality as t(v, n)
                                           where jsonb_typeof(t.v) = 'string' and starts_with(t.v #>> '{}', 'facet:' || f.k || ':')
                                             and char_length(t.v #>> '{}') > char_length('facet:' || f.k || ':')
                                           order by t.n limit 1) end, '') = f.v)
    or (exists (select 1 from jsonb_array_elements(case when jsonb_typeof(j -> 'serviceKeys') = 'array' then j -> 'serviceKeys' else '[]'::jsonb end) as k(v)
                 where (case when jsonb_typeof(k.v) = 'string' then k.v #>> '{}' else coalesce(k.v::text, '') end)
                       in ('info_calibration', 'info_query', 'info_feed', 'info_plant'))
        and jsonb_typeof(j -> 'tags') = 'array'
        and exists (select 1 from jsonb_array_elements(j -> 'tags') as t(v) where jsonb_typeof(t.v) = 'string' and (t.v #>> '{}') = 'brokerage')
        and exists (select 1 from jsonb_array_elements(j -> 'tags') as t(v) where jsonb_typeof(t.v) = 'string' and (t.v #>> '{}') = 'criminal')));
$$;
revoke all on function public._hideable_house(jsonb) from public, anon, authenticated;

-- (B) (EDIT MODE 15) WHAT A SHARE HOLDS BACK TO START WITH: the page's one default set (galleryVeil.js :: defaultVeilFor), address
-- for address, over a record: the static tabs and blocks; each house the veil may hide whole, its card and its depth (a criminal
-- one also its people); a criminal power's depth; people's secrets and corruption; the hooks of each kind that holds one; a tie of
-- debt or of leverage whole; every tie's line of tension. Held equal to the page's function by its parity case.
create or replace function public._default_veil(rec jsonb)
returns text[]
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out text[] := array['tab:plot_hooks', 'block:services.criminal', 'block:defense.criminalStructure', 'block:power.criminalUnderside',
    'block:defense.vulnerabilities', 'block:rumors.dmTruth', 'block:war.truthVsBelief', 'block:housekeeping.structuralIssues',
    'block:housekeeping.coherenceNotes', 'block:housekeeping.firstSurvey', 'block:housekeeping.receipt', 'block:housekeeping.decrees'];
  c jsonb;
  id text;
  a text;
  adds text[];
  kind text;
begin
  if jsonb_typeof(rec) is distinct from 'object' then
    return out;
  end if;
  -- the houses of the roster the veil may hide whole: the card and its depth; a criminal house also its people
  for c in
    select i.v from jsonb_array_elements(case when jsonb_typeof(rec -> 'institutions') = 'array' then rec -> 'institutions' else '[]'::jsonb end)
                    with ordinality as i(v, n)
     where public._hideable_house(i.v) order by i.n
  loop
    id := public._gallery_veil_card_id('institution', c);
    continue when id is null or id = '';
    adds := array['card:institution:' || id, 'field:institution:' || id || ':description', 'field:institution:' || id || ':function',
                  'field:institution:' || id || ':services']
            || case when coalesce(lower(case when jsonb_typeof(c -> 'category') = 'string' then c ->> 'category' end), '') = 'criminal'
                      or coalesce(lower(case when jsonb_typeof(c -> 'priorityCategory') = 'string' then c ->> 'priorityCategory' end), '') = 'criminal'
                    then array['field:institution:' || id || ':people'] else '{}'::text[] end;
    foreach a in array adds loop
      if char_length(a) + (select count(*) from regexp_split_to_table(a, '') as ch(v) where ascii(ch.v) > 65535) <= 300 and not a = any(out) then
        out := out || a;
      end if;
    end loop;
  end loop;
  -- a criminal power's depth
  for c in
    select f.v from unnest(array['{powerStructure,factions}', '{factions}']::text[]) with ordinality as h(path, o)
     cross join lateral jsonb_array_elements(case when jsonb_typeof(rec #> h.path::text[]) = 'array' then rec #> h.path::text[] else '[]'::jsonb end)
           with ordinality as f(v, ord)
     where jsonb_typeof(f.v) = 'object' and coalesce(lower(case when jsonb_typeof(f.v -> 'category') = 'string' then f.v ->> 'category' end), '') = 'criminal'
     order by h.o, f.ord
  loop
    id := public._gallery_veil_card_id('faction', c);
    continue when id is null or id = '';
    foreach a in array array['field:faction:' || id || ':members', 'field:faction:' || id || ':goals', 'field:faction:' || id || ':conflicts',
                             'field:faction:' || id || ':description'] loop
      if char_length(a) + (select count(*) from regexp_split_to_table(a, '') as ch(v) where ascii(ch.v) > 65535) <= 300 and not a = any(out) then
        out := out || a;
      end if;
    end loop;
  end loop;
  -- people's secrets; their corruption
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(rec -> 'npcs') = 'array' then rec -> 'npcs' else '[]'::jsonb end) as n(v)
              where jsonb_typeof(n.v) = 'object' and coalesce(jsonb_typeof(n.v -> 'secret') <> 'null', false)) then
    out := out || 'class:npc:secret'::text;
  end if;
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(rec -> 'npcs') = 'array' then rec -> 'npcs' else '[]'::jsonb end) as n(v)
              where jsonb_typeof(n.v) = 'object'
                and exists (select 1 from unnest(array['allegiance', 'corrupt', 'corruptionVector', 'corruptTies']) as k(k)
                             where coalesce(jsonb_typeof(n.v -> k.k) <> 'null', false))) then
    out := out || 'class:npc:corruption'::text;
  end if;
  -- the hooks of each kind that holds one, in the page's order of kinds
  foreach kind in array array['npc', 'event', 'tension', 'conflict', 'relationship'] loop
    if exists (
      select 1 from (
        select v from jsonb_array_elements(case when kind = 'npc' and jsonb_typeof(rec -> 'npcs') = 'array' then rec -> 'npcs' else '[]'::jsonb end) as v
        union all
        select m.v from jsonb_array_elements(case when kind = 'npc' and jsonb_typeof(rec #> '{powerStructure,factions}') = 'array' then rec #> '{powerStructure,factions}' else '[]'::jsonb end
                                             || case when kind = 'npc' and jsonb_typeof(rec -> 'factions') = 'array' then rec -> 'factions' else '[]'::jsonb end) as f(v)
         cross join lateral jsonb_array_elements(case when jsonb_typeof(f.v) = 'object' and jsonb_typeof(f.v -> 'members') = 'array' then f.v -> 'members' else '[]'::jsonb end) as m(v)
        union all
        select e.v from unnest(case kind when 'event' then array['{history,historicalEvents}', '{history,eventsTimeline}']
                                         when 'tension' then array['{history,currentTensions}']
                                         when 'conflict' then array['{conflicts}', '{powerStructure,conflicts}']
                                         when 'relationship' then array['{relationships}'] else '{}'::text[] end) as l(path)
         cross join lateral jsonb_array_elements(case when jsonb_typeof(rec #> l.path::text[]) = 'array' then rec #> l.path::text[] else '[]'::jsonb end) as e(v)) as x(v)
       where jsonb_typeof(x.v) = 'object' and coalesce(jsonb_typeof(x.v -> 'plotHooks') <> 'null', false)) then
      out := out || ('class:' || kind || ':hooks');
    end if;
  end loop;
  -- a tie of debt or of leverage, whole; every tie's line of tension
  for c in
    select r.v from jsonb_array_elements(case when jsonb_typeof(rec -> 'relationships') = 'array' then rec -> 'relationships' else '[]'::jsonb end)
           with ordinality as r(v, ord)
     where jsonb_typeof(r.v) = 'object' and (r.v -> 'type') = any(array['"debtor_creditor"'::jsonb, '"political"'::jsonb])
     order by r.ord
  loop
    id := public._gallery_veil_card_id('relationship', c);
    continue when id is null or id = '';
    a := 'card:relationship:' || id;
    if char_length(a) + (select count(*) from regexp_split_to_table(a, '') as ch(v) where ascii(ch.v) > 65535) <= 300 and not a = any(out) then
      out := out || a;
    end if;
  end loop;
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(rec -> 'relationships') = 'array' then rec -> 'relationships' else '[]'::jsonb end) as r(v)
              where jsonb_typeof(r.v) = 'object' and coalesce(jsonb_typeof(r.v -> 'tension') <> 'null', false)) then
    out := out || 'class:relationship:tension'::text;
  end if;
  return out;
end;
$$;
revoke all on function public._default_veil(jsonb) from public, anon, authenticated;

-- (B) (EDIT MODE 15) Every form the page prints for a house (veilWithheld.js :: houseFormsOf, the line rule's forms): its stored name,
-- its name less the catalogue's machinery bracket, its label and its names in each culture (a table the generator reads from the
-- page's own functions, pageForms.mjs), and the label the event registry prints for its id, else its name.
create or replace function public._page_house_forms(h jsonb)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct f.t) filter (where f.t is not null and btrim(f.t) <> ''), '{}'::text[])
    from (select case when jsonb_typeof(h -> 'name') = 'string' and (h ->> 'name') <> '' then h ->> 'name' end as nm,
                 case when jsonb_typeof(h -> 'id') = 'string' and (h ->> 'id') <> '' then h ->> 'id' end as id) as x
   cross join lateral (
     select x.nm as t
     union all
     select btrim(regexp_replace(x.nm, '\s*\((\d[^)]*|high magic|if walled|word of mouth|commercial|powerful|[a-z]+, \d+(st|nd|rd|th) level)\)\s*$', '', 'i'))
     union all
     select unnest(p.forms) from (values ('Access to parish church', array['Access to a house of worship', 'Access to a temple', 'Access to a prayer hall']),
           ('Advanced water infrastructure', array['Stepwells and great tanks', 'Great waterworks', 'Aqueducts', 'Waterworks', 'Aqueducts and cisterns', 'Town wells']),
           ('Airship docking (high magic)', array['Airship docking']),
           ('Ale house', array['Wine house']),
           ('Alehouse', array['Wine house']),
           ('Almshouse', array['Feeding house']),
           ('Annual fair', array['Temple fair']),
           ('Aqueduct or water system', array['Tanks and water channels', 'Water channels and cisterns', 'Aqueduct', 'Conduits and fountains']),
           ('Bakers (5-15)', array['Bakers']),
           ('Bardic college', array['College of music', 'Skalds'' school']),
           ('Barge and river transport company', array['Canoe transport company']),
           ('Barracks', array['Warriors'' hall']),
           ('Black market bazaar', array['Great black market']),
           ('Blacksmiths (3-10)', array['Blacksmiths']),
           ('Brothel (red light district)', array['Brothel (pleasure quarter)', 'Brothel (courtesans'' quarter)', 'Brothel quarter', 'Brothels']),
           ('Burial ground', array['Cremation ground']),
           ('Burial grounds and charnel house', array['Great burial grounds']),
           ('Butchers (3-8)', array['Butchers']),
           ('Caravanserai', array['Merchants'' hostel', 'Merchants'' inn']),
           ('Carpenters (5-15)', array['Carpenters']),
           ('Cartographer''s guild', array['Surveyors'' guild']),
           ('Cartographer''s workshop', array['Surveyor''s workshop']),
           ('Cathedral (10,000+ only)', array['Great temple', 'Great sanctuary']),
           ('Cemetery network', array['Cremation and burial grounds']),
           ('Citadel', array['Castle', 'Acropolis', 'Stronghold', 'Hillfort']),
           ('Citizen militia', array['Village militia']),
           ('City granaries', array['Charity granaries']),
           ('City hall', array['Governor''s palace', 'Great council house', 'Governor''s hall', 'Great council hall', 'Assembly hall']),
           ('City walls and gates', array['Ramparts and gates']),
           ('City-state government', array['Republic', 'Free city council']),
           ('Coaching inn', array['Relay inn']),
           ('Cobbler', array['Sandal-maker']),
           ('Cobbler''s guild', array['Sandal-makers'' guild']),
           ('Colosseum/arena', array['Amphitheatre', 'Great arena']),
           ('Courthouse', array['Judge''s court']),
           ('Craft guilds (100-150+)', array['Craft guilds']),
           ('Craft guilds (30-80)', array['Craft guilds']),
           ('Craft guilds (5-15)', array['Craft guilds']),
           ('Daily markets', array['Daily bazaars']),
           ('Democratic assembly', array['Great assembly', 'People''s assembly', 'Burghers'' assembly', 'Freemen''s assembly', 'Open assembly']),
           ('District markets (5-10)', array['District markets', 'District bazaars']),
           ('Docks/port facilities', array['Docks and wharves', 'Landing and boat sheds']),
           ('Dream parlors (high magic)', array['Dream parlors']),
           ('Druid Circle', array['Grove Circle']),
           ('Dwellings (1-8)', array['Dwellings', 'Longhouses', 'Roundhouses']),
           ('Dwellings (15-100)', array['Dwellings', 'Longhouses', 'Roundhouses']),
           ('Dwellings (5-25)', array['Dwellings', 'Longhouses', 'Roundhouses']),
           ('Fence (word of mouth)', array['Fence']),
           ('Free company hall', array['Mercenary hall']),
           ('Garrison', array['Retinue', 'Warband']),
           ('Gates (if walled)', array['Town gates']),
           ('Gladiatorial school', array['School of arms', 'Wrestling school']),
           ('Graveyard', array['Burning ground', 'Burial mounds']),
           ('Great cathedral', array['Grand temple', 'Grand sanctuary']),
           ('Great library', array['House of knowledge', 'House of books']),
           ('Guild consortium', array['Council of guilds']),
           ('Healer (divine, 1st level)', array['Healer']),
           ('Hedge wizard', array['Village seer']),
           ('Housing (3500+ households)', array['Housing']),
           ('Housing (500-4000 households)', array['Housing']),
           ('Housing (75-650 households)', array['Housing']),
           ('Inn (multiple)', array['Inns', 'Hostels']),
           ('Inns and taverns (district)', array['Inns and wine houses (district)']),
           ('International trade center', array['Office of foreign trade', 'Foreign merchants'' exchange', 'Foreign merchants'' hall', 'Merchants'' house', 'Emporium', 'Merchants'' court', 'Trading hall', 'Strangers'' market']),
           ('Jeweller', array['Goldsmith', 'Silversmith']),
           ('Lord''s appointee', array['County office', 'Emir''s appointee', 'Khan''s appointee', 'Lord''s bailiff', 'Jarl''s appointee']),
           ('Lord''s reeve', array['Lord''s overseer', 'Estate overseer', 'Emir''s overseer', 'Tribute collector', 'Khan''s overseer']),
           ('Lord''s steward', array['Estate steward', 'Emir''s steward', 'Tribute steward', 'Khan''s steward', 'Jarl''s steward']),
           ('Major annual fairs', array['Temple fairs']),
           ('Major monasteries (5-10)', array['Major monasteries', 'Major priests'' schools']),
           ('Market square', array['Forum', 'Agora']),
           ('Massive walls and fortifications', array['Great ramparts']),
           ('Mayor and council', array['Council of ward heads', 'Council of five', 'Magistrates and council', 'Burgomaster and council', 'Chieftain and assembly', 'Council of the kindreds']),
           ('Merchant guilds (15-40)', array['Merchant guilds']),
           ('Merchant guilds (3-8)', array['Merchant guilds']),
           ('Merchant guilds (50-100+)', array['Merchant guilds']),
           ('Message network (high magic)', array['Message network']),
           ('Mills (2-5)', array['Mills']),
           ('Monastery or friary', array['Monastic house', 'Priests'' school']),
           ('Multiple court buildings', array['Chief judges'' courts', 'High courts']),
           ('Multiple courthouses', array['Judges'' courts']),
           ('Multiple criminal factions', array['Rival gangs']),
           ('Multiple garrisons', array['Retinues', 'Warbands']),
           ('Multiple market squares', array['Forums', 'Agoras']),
           ('Multiple monasteries', array['Priests'' schools']),
           ('Multiple water sources', array['Wells and tanks']),
           ('Noble governor', array['Prefecture', 'Sultan''s governor', 'Khan''s governor', 'King''s jarl']),
           ('Opera house', array['Hall of music and dance', 'Hall of music', 'Hall of dance', 'Skalds'' hall', 'Harpers'' hall']),
           ('Palace/government complex', array['Imperial city', 'Palace', 'Palace and chancery', 'Great hall']),
           ('Parish burial grounds', array['Burial grounds', 'Cremation grounds', 'Grave fields', 'Kin burial grounds']),
           ('Parish church', array['House of worship', 'Temple', 'Prayer hall', 'Sacred enclosure']),
           ('Parish churches (10-30)', array['Houses of worship', 'Temples', 'Prayer halls']),
           ('Parish churches (2-5)', array['Houses of worship', 'Temples', 'Prayer halls', 'Sacred enclosures']),
           ('Parish churches (50-100+)', array['Houses of worship', 'Temples', 'Prayer halls', 'Sacred enclosures']),
           ('Printing house', array['Copying house']),
           ('Professional city watch', array['Cohorts of the watch']),
           ('Public bathhouse', array['Sweat bath', 'Public baths', 'Steam bathhouse']),
           ('Red light district', array['Pleasure quarter', 'Courtesans'' quarter', 'Brothel quarter']),
           ('Rookery', array['Message loft']),
           ('Royal seat', array['Palace city', 'Khan''s court', 'Sovereign''s court', 'King''s hall']),
           ('Sawmill (commercial)', array['Sawmill']),
           ('Sewage system', array['Sewers']),
           ('Shepherd collective', array['Common flock', 'Summer pasture']),
           ('Small hospital', array['Healing temple']),
           ('Small prison/stocks', array['Small prison']),
           ('State granary complex', array['Ever-normal granaries', 'Tribute granaries']),
           ('Taverns (5-20)', array['Taverns', 'Wine houses']),
           ('Thieves'' guild (powerful)', array['Thieves'' guild']),
           ('Town council', array['Council of elders', 'Town notables', 'Ward heads'' council', 'Clan council']),
           ('Town hall', array['Governor''s hall', 'Council house', 'Overseer''s hall', 'Council hall', 'Assembly ground', 'Assembly green']),
           ('Town walls', array['Earthen ramparts']),
           ('Travelers'' inn', array['Travelers'' rest house', 'Hostel']),
           ('Traveling hedge wizard', array['Wandering seer']),
           ('Village headman', array['Head of kindred']),
           ('Village reeve', array['Village overseer']),
           ('Wayside inn', array['Wayside rest house', 'Wayside hostel']),
           ('Wayside shrine', array['Wayside cairn', 'Holy well']),
           ('Weekly market', array['Five-day market']),
           ('Workhouse', array['Labour house'])) as p(k, forms)
      where x.nm is not null and (p.k = x.nm or lower(p.k) = lower(x.nm))
     union all
     select btrim(replace(translate(left(l.last, 1), 'abcdefghijklmnopqrstuvwxyz', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') || substr(l.last, 2), '_', ' '))
       from (values (regexp_replace(coalesce(x.id, x.nm), '^.*\.', ''))) as l(last)
      where coalesce(x.id, x.nm) is not null) as f(t);
$$;
revoke all on function public._page_house_forms(jsonb) from public, anon, authenticated;

-- (B) (EDIT MODE 15) THE LINE RULE (veilWithheld.js :: withholdStringsNamingHiddenHouses): every string of a record in which one of
-- `hidden` (a withheld house's forms) stands as whole words, the exact form, at a place no form of `longer` (a shown house's longer
-- forms) covers, is withheld whole: a record's key by its absence, a list's string by its leaving; the row that held it stays.
create or replace function public._closed_strings_cut(j jsonb, hidden text[], longer text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  s text;
  h text;
  f text;
  p integer;
  q integer;
  hit boolean;
  cover int4range[];
begin
  if cardinality(hidden) = 0 or j is null then
    return j;
  end if;
  if jsonb_typeof(j) = 'string' then
    s := j #>> '{}';
    if not exists (select 1 from unnest(hidden) as x(t) where position(x.t in s) > 0) then
      return j;
    end if;
    cover := '{}';
    foreach f in array longer loop
      continue when position(f in s) = 0;
      p := 1;
      loop
        q := regexp_instr(s, '(?<![[:alnum:]])' || regexp_replace(f, '([.^$*+?()\[\]{}|\\-])', '\\\1', 'g') || '(?![[:alnum:]])', p);
        exit when q = 0;
        cover := cover || int4range(q, q + char_length(f));
        p := q + 1;
      end loop;
    end loop;
    foreach h in array hidden loop
      continue when position(h in s) = 0;
      p := 1;
      loop
        q := regexp_instr(s, '(?<![[:alnum:]])' || regexp_replace(h, '([.^$*+?()\[\]{}|\\-])', '\\\1', 'g') || '(?![[:alnum:]])', p);
        exit when q = 0;
        if not exists (select 1 from unnest(cover) as c(r) where c.r @> int4range(q, q + char_length(h))) then
          return null; -- withheld whole
        end if;
        p := q + 1;
      end loop;
    end loop;
    return j;
  end if;
  if jsonb_typeof(j) not in ('object', 'array') or not exists (select 1 from unnest(hidden) as x(t) where position(x.t in j::text) > 0) then
    return j;
  end if;
  if jsonb_typeof(j) = 'object' then
    return (select coalesce(jsonb_object_agg(e.key, v.v), '{}'::jsonb)
              from jsonb_each(j) as e
             cross join lateral (select public._closed_strings_cut(e.value, hidden, longer) as v) as v
             where v.v is not null);
  end if;
  return (select coalesce(jsonb_agg(v.v order by x.n), '[]'::jsonb)
            from jsonb_array_elements(j) with ordinality as x(e, n)
           cross join lateral (select public._closed_strings_cut(x.e, hidden, longer) as v) as v
           where v.v is not null);
end;
$$;
revoke all on function public._closed_strings_cut(jsonb, text[], text[]) from public, anon, authenticated;

-- E1 CARD BY CARD (Y-7 point 4): the cards whose eye is closed, now or at the last press, as 'kind:id'. A card's eye is a
-- card address whose last writing hides it, or a person's entry that reveals nothing. Beside them, as 'whole:institution:id',
-- every house of the record or the copy that the veil may hide whole: closed, it is not sent at all. (B) (EDIT MODE 15) On a copy
-- pressed under the new rules, also what the share holds back to start with (_default_veil): its houses as closed cards, its blocks
-- by their addresses.
create or replace function public._closed_cards(s public.settlements)
returns text[]
language sql
stable
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct c.x), '{}'::text[]) from (
    select substr(l.a, 6) as x
      from unnest(array[s.gallery_member_overrides, s.shared_copy -> 'gallery_member_overrides']) as o(v)
     cross join lateral (
       select distinct on (x.d ->> 'address') x.d ->> 'address' as a, (x.d -> 'hidden') = 'true'::jsonb as h
         from jsonb_array_elements(case when jsonb_typeof(o.v #> '{$veil,deltas}') = 'array' then o.v #> '{$veil,deltas}' else '[]'::jsonb end)
              with ordinality as x(d, n)
        where jsonb_typeof(x.d) = 'object' and jsonb_typeof(x.d -> 'address') = 'string' and jsonb_typeof(x.d -> 'hidden') = 'boolean'
        order by x.d ->> 'address', x.n desc) as l
     where l.h and l.a ~ '^card:(npc|institution|faction|event|tension|conflict|relationship):.'
    union all
    select 'npc:' || e.key
      from unnest(array[s.gallery_member_overrides, s.shared_copy -> 'gallery_member_overrides']) as o(v)
     cross join lateral jsonb_each(case when jsonb_typeof(o.v) = 'object' then o.v else '{}'::jsonb end) as e
     where e.key <> '$veil' and jsonb_typeof(e.value) = 'object' and (e.value -> 'revealDm') = 'false'::jsonb
    union all
    select 'whole:institution:' || public._gallery_veil_card_id('institution', i.v)
      from unnest(array[s.data, s.shared_copy -> 'data']) as r(j)
     cross join lateral (select r.j -> 'institutions' as l
                         union all
                         -- (5) (EDIT MODE 16) a house removed from the town, kept for the veil alone
                         select r.j -> 'goneInstitutions'
                         union all
                         select b.value from jsonb_each(case when jsonb_typeof(r.j #> '{defenseProfile,institutions}') = 'object'
                                                             then r.j #> '{defenseProfile,institutions}' else '{}'::jsonb end) as b) as h
     cross join lateral jsonb_array_elements(case when jsonb_typeof(h.l) = 'array' then h.l else '[]'::jsonb end) as i(v)
     where public._hideable_house(i.v) and public._gallery_veil_card_id('institution', i.v) is not null
    -- (B) (EDIT MODE 15) on a copy pressed under the new rules, what the share holds back to start with is closed, whatever eye is
    -- written: each house of the default set, beside its 'whole:', and the default set's blocks, which the cut takes as the page does
    union all
    select case when d.a like 'card:institution:%' then 'institution:' || substr(d.a, char_length('card:institution:') + 1) else d.a end
      from unnest(array[s.data, s.shared_copy -> 'data']) as r(j)
     cross join lateral unnest(public._default_veil(r.j)) as d(a)
     where (s.shared_copy -> 'pressed') = 'true'::jsonb and (d.a like 'card:institution:%' or d.a like 'block:%')
    -- (5) (EDIT MODE 16) a house removed from the town is held back to start with exactly as if it stood: its card as the default
    -- set's card of a house of its class
    union all
    select 'institution:' || public._gallery_veil_card_id('institution', g.v)
      from unnest(array[s.data, s.shared_copy -> 'data']) as r(j)
     cross join lateral jsonb_array_elements(case when jsonb_typeof(r.j -> 'goneInstitutions') = 'array' then r.j -> 'goneInstitutions' else '[]'::jsonb end) as g(v)
     where (s.shared_copy -> 'pressed') = 'true'::jsonb and public._hideable_house(g.v)
       and public._gallery_veil_card_id('institution', g.v) is not null) as c;
$$;
revoke all on function public._closed_cards(public.settlements) from public, anon, authenticated;

-- (5) (EDIT MODE 16) REMOVING A HOUSE FROM A TOWN FREES NOTHING THAT WAS HELD BACK WHILE IT STOOD: the houses the town editor's
-- removal keeps (`goneInstitutions`, each house's record as it stood), of the stored record and of the copy, which the cut reads as
-- houses that stand for the veil alone (a read lays them on the record it cuts; the cut takes them off; no read sends them).
create or replace function public._gone_houses(s public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_agg(g.v order by r.o, g.n), '[]'::jsonb)
    from unnest(array[s.data, s.shared_copy -> 'data']) with ordinality as r(j, o)
   cross join lateral jsonb_array_elements(case when jsonb_typeof(r.j -> 'goneInstitutions') = 'array' then r.j -> 'goneInstitutions' else '[]'::jsonb end)
         with ordinality as g(v, n)
   where jsonb_typeof(g.v) = 'object';
$$;
revoke all on function public._gone_houses(public.settlements) from public, anon, authenticated;

-- (EDIT MODE 14, THE CHRONICLE WIDENED) The page's own letter folding (a regular expression with the `i` flag compares each code
-- unit by its upper case where that is one code unit, never folding a letter past ASCII into ASCII), as one map read from the
-- page's own runtime by the generator (pageFold.mjs): the database's own letter rules never change what is withheld.
create or replace function public._page_fold(t text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select translate(t, 'abcdefghijklmnopqrstuvwxyzµàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿāăąćĉċčďđēĕėęěĝğġģĥħĩīĭįĳĵķĺļľŀłńņňŋōŏőœŕŗřśŝşšţťŧũūŭůűųŵŷźżžƀƃƅƈƌƒƕƙƚƛƞơƣƥƨƭưƴƶƹƽƿǅǆǈǉǋǌǎǐǒǔǖǘǚǜǝǟǡǣǥǧǩǫǭǯǲǳǵǹǻǽǿȁȃȅȇȉȋȍȏȑȓȕȗșțȝȟȣȥȧȩȫȭȯȱȳȼȿɀɂɇɉɋɍɏɐɑɒɓɔɖɗəɛɜɠɡɣɤɥɦɨɩɪɫɬɯɱɲɵɽʀʂʃʇʈʉʊʋʌʒʝʞͅͱͳͷͻͼͽάέήίαβγδεζηθικλμνξοπρςστυφχψωϊϋόύώϐϑϕϖϗϙϛϝϟϡϣϥϧϩϫϭϯϰϱϲϳϵϸϻабвгдежзийклмнопрстуфхцчшщъыьэюяѐёђѓєѕіїјљњћќѝўџѡѣѥѧѩѫѭѯѱѳѵѷѹѻѽѿҁҋҍҏґғҕҗҙқҝҟҡңҥҧҩҫҭүұҳҵҷҹһҽҿӂӄӆӈӊӌӎӏӑӓӕӗәӛӝӟӡӣӥӧөӫӭӯӱӳӵӷӹӻӽӿԁԃԅԇԉԋԍԏԑԓԕԗԙԛԝԟԡԣԥԧԩԫԭԯաբգդեզէըթժիլխծկհձղճմյնշոչպջռսվտրցւփքօֆაბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰჱჲჳჴჵჶჷჸჹჺჽჾჿᏸᏹᏺᏻᏼᏽᲀᲁᲂᲃᲄᲅᲆᲇᲈᲊᵹᵽᶎḁḃḅḇḉḋḍḏḑḓḕḗḙḛḝḟḡḣḥḧḩḫḭḯḱḳḵḷḹḻḽḿṁṃṅṇṉṋṍṏṑṓṕṗṙṛṝṟṡṣṥṧṩṫṭṯṱṳṵṷṹṻṽṿẁẃẅẇẉẋẍẏẑẓẕẛạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹỻỽỿἀἁἂἃἄἅἆἇἐἑἒἓἔἕἠἡἢἣἤἥἦἧἰἱἲἳἴἵἶἷὀὁὂὃὄὅὑὓὕὗὠὡὢὣὤὥὦὧὰάὲέὴήὶίὸόὺύὼώᾰᾱιῐῑῠῡῥⅎⅰⅱⅲⅳⅴⅵⅶⅷⅸⅹⅺⅻⅼⅽⅾⅿↄⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩⰰⰱⰲⰳⰴⰵⰶⰷⰸⰹⰺⰻⰼⰽⰾⰿⱀⱁⱂⱃⱄⱅⱆⱇⱈⱉⱊⱋⱌⱍⱎⱏⱐⱑⱒⱓⱔⱕⱖⱗⱘⱙⱚⱛⱜⱝⱞⱟⱡⱥⱦⱨⱪⱬⱳⱶⲁⲃⲅⲇⲉⲋⲍⲏⲑⲓⲕⲗⲙⲛⲝⲟⲡⲣⲥⲧⲩⲫⲭⲯⲱⲳⲵⲷⲹⲻⲽⲿⳁⳃⳅⳇⳉⳋⳍⳏⳑⳓⳕⳗⳙⳛⳝⳟⳡⳣⳬⳮⳳⴀⴁⴂⴃⴄⴅⴆⴇⴈⴉⴊⴋⴌⴍⴎⴏⴐⴑⴒⴓⴔⴕⴖⴗⴘⴙⴚⴛⴜⴝⴞⴟⴠⴡⴢⴣⴤⴥⴧⴭꙁꙃꙅꙇꙉꙋꙍꙏꙑꙓꙕꙗꙙꙛꙝꙟꙡꙣꙥꙧꙩꙫꙭꚁꚃꚅꚇꚉꚋꚍꚏꚑꚓꚕꚗꚙꚛꜣꜥꜧꜩꜫꜭꜯꜳꜵꜷꜹꜻꜽꜿꝁꝃꝅꝇꝉꝋꝍꝏꝑꝓꝕꝗꝙꝛꝝꝟꝡꝣꝥꝧꝩꝫꝭꝯꝺꝼꝿꞁꞃꞅꞇꞌꞑꞓꞔꞗꞙꞛꞝꞟꞡꞣꞥꞧꞩꞵꞷꞹꞻꞽꞿꟁꟃꟈꟊꟍ꟏ꟑꟓꟕꟗꟙꟛꟶꭓꭰꭱꭲꭳꭴꭵꭶꭷꭸꭹꭺꭻꭼꭽꭾꭿꮀꮁꮂꮃꮄꮅꮆꮇꮈꮉꮊꮋꮌꮍꮎꮏꮐꮑꮒꮓꮔꮕꮖꮗꮘꮙꮚꮛꮜꮝꮞꮟꮠꮡꮢꮣꮤꮥꮦꮧꮨꮩꮪꮫꮬꮭꮮꮯꮰꮱꮲꮳꮴꮵꮶꮷꮸꮹꮺꮻꮼꮽꮾꮿａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ', 'ABCDEFGHIJKLMNOPQRSTUVWXYZΜÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞŸĀĂĄĆĈĊČĎĐĒĔĖĘĚĜĞĠĢĤĦĨĪĬĮĲĴĶĹĻĽĿŁŃŅŇŊŌŎŐŒŔŖŘŚŜŞŠŢŤŦŨŪŬŮŰŲŴŶŹŻŽɃƂƄƇƋƑǶƘȽꟜȠƠƢƤƧƬƯƳƵƸƼǷǄǄǇǇǊǊǍǏǑǓǕǗǙǛƎǞǠǢǤǦǨǪǬǮǱǱǴǸǺǼǾȀȂȄȆȈȊȌȎȐȒȔȖȘȚȜȞȢȤȦȨȪȬȮȰȲȻⱾⱿɁɆɈɊɌɎⱯⱭⱰƁƆƉƊƏƐꞫƓꞬƔꟋꞍꞪƗƖꞮⱢꞭƜⱮƝƟⱤƦꟅƩꞱƮɄƱƲɅƷꞲꞰΙͰͲͶϽϾϿΆΈΉΊΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΣΤΥΦΧΨΩΪΫΌΎΏΒΘΦΠϏϘϚϜϞϠϢϤϦϨϪϬϮΚΡϹͿΕϷϺАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯЀЁЂЃЄЅІЇЈЉЊЋЌЍЎЏѠѢѤѦѨѪѬѮѰѲѴѶѸѺѼѾҀҊҌҎҐҒҔҖҘҚҜҞҠҢҤҦҨҪҬҮҰҲҴҶҸҺҼҾӁӃӅӇӉӋӍӀӐӒӔӖӘӚӜӞӠӢӤӦӨӪӬӮӰӲӴӶӸӺӼӾԀԂԄԆԈԊԌԎԐԒԔԖԘԚԜԞԠԢԤԦԨԪԬԮԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖᲐᲑᲒᲓᲔᲕᲖᲗᲘᲙᲚᲛᲜᲝᲞᲟᲠᲡᲢᲣᲤᲥᲦᲧᲨᲩᲪᲫᲬᲭᲮᲯᲰᲱᲲᲳᲴᲵᲶᲷᲸᲹᲺᲽᲾᲿᏰᏱᏲᏳᏴᏵВДОСТТЪѢꙊᲉꝽⱣꟆḀḂḄḆḈḊḌḎḐḒḔḖḘḚḜḞḠḢḤḦḨḪḬḮḰḲḴḶḸḺḼḾṀṂṄṆṈṊṌṎṐṒṔṖṘṚṜṞṠṢṤṦṨṪṬṮṰṲṴṶṸṺṼṾẀẂẄẆẈẊẌẎẐẒẔṠẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼẾỀỂỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪỬỮỰỲỴỶỸỺỼỾἈἉἊἋἌἍἎἏἘἙἚἛἜἝἨἩἪἫἬἭἮἯἸἹἺἻἼἽἾἿὈὉὊὋὌὍὙὛὝὟὨὩὪὫὬὭὮὯᾺΆῈΈῊΉῚΊῸΌῪΎῺΏᾸᾹΙῘῙῨῩῬℲⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫⅬⅭⅮⅯↃⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏⰀⰁⰂⰃⰄⰅⰆⰇⰈⰉⰊⰋⰌⰍⰎⰏⰐⰑⰒⰓⰔⰕⰖⰗⰘⰙⰚⰛⰜⰝⰞⰟⰠⰡⰢⰣⰤⰥⰦⰧⰨⰩⰪⰫⰬⰭⰮⰯⱠȺȾⱧⱩⱫⱲⱵⲀⲂⲄⲆⲈⲊⲌⲎⲐⲒⲔⲖⲘⲚⲜⲞⲠⲢⲤⲦⲨⲪⲬⲮⲰⲲⲴⲶⲸⲺⲼⲾⳀⳂⳄⳆⳈⳊⳌⳎⳐⳒⳔⳖⳘⳚⳜⳞⳠⳢⳫⳭⳲႠႡႢႣႤႥႦႧႨႩႪႫႬႭႮႯႰႱႲႳႴႵႶႷႸႹႺႻႼႽႾႿჀჁჂჃჄჅჇჍꙀꙂꙄꙆꙈꙊꙌꙎꙐꙒꙔꙖꙘꙚꙜꙞꙠꙢꙤꙦꙨꙪꙬꚀꚂꚄꚆꚈꚊꚌꚎꚐꚒꚔꚖꚘꚚꜢꜤꜦꜨꜪꜬꜮꜲꜴꜶꜸꜺꜼꜾꝀꝂꝄꝆꝈꝊꝌꝎꝐꝒꝔꝖꝘꝚꝜꝞꝠꝢꝤꝦꝨꝪꝬꝮꝹꝻꝾꞀꞂꞄꞆꞋꞐꞒꟄꞖꞘꞚꞜꞞꞠꞢꞤꞦꞨꞴꞶꞸꞺꞼꞾꟀꟂꟇꟉꟌ꟎Ꟑ꟒꟔ꟖꟘꟚꟵꞳᎠᎡᎢᎣᎤᎥᎦᎧᎨᎩᎪᎫᎬᎭᎮᎯᎰᎱᎲᎳᎴᎵᎶᎷᎸᎹᎺᎻᎼᎽᎾᎿᏀᏁᏂᏃᏄᏅᏆᏇᏈᏉᏊᏋᏌᏍᏎᏏᏐᏑᏒᏓᏔᏕᏖᏗᏘᏙᏚᏛᏜᏝᏞᏟᏠᏡᏢᏣᏤᏥᏦᏧᏨᏩᏪᏫᏬᏭᏮᏯＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺ');
$$;
revoke all on function public._page_fold(text) from public, anon, authenticated;

-- (EDIT MODE 13, the chair's ruling of 09:26 UTC) ONE MORE CONSEQUENCE THE SERVER MATCHES, THE CHRONICLE: a read's chronicle drops
-- each line naming a house the cut removes. (EDIT MODE 14, THE CHRONICLE WIDENED) On every road the server drops at least every line
-- the page drops (galleryVeil.js :: veilChronicle): the spellings are read from THE ONE GATHERING the house cut also reads
-- (_closed_house_forms), over every list of houses of every record the read serves or forges from (`rec`, a record or an array of
-- them: the stored record or the pressed copy, and the narrated copy where the share is narrated); a line whose summary holds one of
-- them as whole words, in any case by the page's own folding (_page_fold), is withheld. `closed` is the read's closed cards.
create or replace function public._closed_chronicle_cut(chron jsonb, rec jsonb, closed text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  names text[];
begin
  if jsonb_typeof(chron) is distinct from 'array' or cardinality(closed) = 0 then
    return chron;
  end if;
  select coalesce(array_agg(distinct public._page_fold(f.t)), '{}'::text[]) into names
    from jsonb_array_elements(case jsonb_typeof(rec) when 'array' then rec when 'object' then jsonb_build_array(rec) else '[]'::jsonb end) as r(j)
   cross join lateral public._closed_house_forms(r.j, closed) as f
   where jsonb_typeof(r.j) = 'object' and f.t is not null and btrim(f.t) <> ''
     and (f.form <> 'slug' or char_length(f.t) >= 3);
  if cardinality(names) = 0 then
    return chron;
  end if;
  return (select coalesce(jsonb_agg(e.v order by e.n), '[]'::jsonb)
            from jsonb_array_elements(chron) with ordinality as e(v, n)
           where not (jsonb_typeof(e.v) = 'object' and jsonb_typeof(e.v -> 'narrativeSummary') = 'string'
                      and exists (select 1 from unnest(names) as m(t)
                                   where public._page_fold(e.v ->> 'narrativeSummary')
                                         ~ ('(^|[^A-Za-z0-9])(' || regexp_replace(m.t, '([.^$*+?()\[\]{}|\\-])', '\\\1', 'g') || ')($|[^A-Za-z0-9])'))));
end;
$$;
revoke all on function public._closed_chronicle_cut(jsonb, jsonb, text[]) from public, anon, authenticated;

-- (F2-B, EDIT MODE 11) The sort key of a name, as the page's own order of names reads it (src/design/organic/lookOrder.js ::
-- compareNames), compared under collate "C".
create or replace function public._name_order_key(name text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(string_agg(case when m[1] ~ '^[0-9]+$' then lpad(regexp_replace(m[1], '^0+(?=[0-9])', ''), 40, '0') else m[1] end, '' order by n), '')
    from regexp_matches(regexp_replace(btrim(regexp_replace(lower(regexp_replace(normalize(coalesce(name, ''), NFD), '[\u0300-\u036f]', '', 'g')),
                                                            '\s+', ' ', 'g'), ' '), '^(the|an|a) (?=\S)', ''),
                        '([0-9]+|[^0-9]+)', 'g') with ordinality as x(m, n);
$$;
revoke all on function public._name_order_key(text) from public, anon, authenticated;

-- A served record with every closed card cut to its name, in every home of its kind: the card's own id is kept, and
-- nothing else of it. A card with no name is not sent at all; nor is a house the veil may hide whole. A person's id is
-- not kept (the chair's ruling by message, D.3).
-- (F2-B and F2-B2, EDIT MODE 11) `placed`, on a copy pressed under the new rules: while any power's card is closed, the read
-- sends no power's share and no power's standing word, and the powers stand A to Z; in every other list a card sent by its name
-- alone stands after the others.
create or replace function public._closed_cards_cut(served jsonb, closed text[], placed boolean)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out jsonb := served;
  kind text;
  p text[];
  lst jsonb;
  c jsonb;
  keep jsonb;
  names text[];
  k text;
  i integer;
  pid text[];
  pname text[];
  hslug text[];
  hname text[];
  hspell text[];
  pwr boolean;
  tail jsonb;
  hp text[];
  hforms text[];
  sforms text[];
  fx text[];
  blk text;
  wdrop boolean := false;
begin
  if jsonb_typeof(served) is distinct from 'object' or cardinality(closed) = 0 then
    return case when jsonb_typeof(served) = 'object' then served - 'goneInstitutions' else served end; -- (5) (EDIT MODE 16) sent on no road
  end if;
  -- (5) (EDIT MODE 16) the houses removed from the town (`goneInstitutions`, laid on the record by the read): read below as houses
  -- that stand for the veil alone; never sent
  out := served - 'goneInstitutions';
  -- (the chair's message of 20:44 UTC, (r) for a closed power) a closed power of the counted category, as the served record holds it
  -- before its card is cut
  pwr := exists (select 1 from jsonb_array_elements(case when jsonb_typeof(served #> '{powerStructure,factions}') = 'array' then served #> '{powerStructure,factions}' else '[]'::jsonb end
                                                    || case when jsonb_typeof(served -> 'factions') = 'array' then served -> 'factions' else '[]'::jsonb end) as f(v)
                  where jsonb_typeof(f.v) = 'object' and (f.v -> 'category') = '"criminal"'::jsonb
                    and ('faction:' || coalesce(public._gallery_veil_card_id('faction', f.v), '')) = any(closed));
  -- (E) the closed people as the served record holds them, before their cards are cut: their own ids and names
  select coalesce(array_agg(distinct x.id) filter (where x.id is not null), '{}'::text[]),
         coalesce(array_agg(distinct x.nm) filter (where x.nm is not null), '{}'::text[])
    into pid, pname
    from (select case when jsonb_typeof(h.c -> 'id') = 'string' and (h.c ->> 'id') <> '' then h.c ->> 'id' end as id,
                 case when jsonb_typeof(h.c -> 'name') = 'string' and btrim(h.c ->> 'name') <> '' then h.c ->> 'name' end as nm
            from (select v from jsonb_array_elements(case when jsonb_typeof(served -> 'npcs') = 'array' then served -> 'npcs' else '[]'::jsonb end) as v
                  union all
                  select m.v from jsonb_array_elements(case when jsonb_typeof(served #> '{powerStructure,factions}') = 'array' then served #> '{powerStructure,factions}' else '[]'::jsonb end
                                                       || case when jsonb_typeof(served -> 'factions') = 'array' then served -> 'factions' else '[]'::jsonb end) as f(v)
                   cross join lateral jsonb_array_elements(case when jsonb_typeof(f.v -> 'members') = 'array' then f.v -> 'members' else '[]'::jsonb end) as m(v)) as h(c)
           where jsonb_typeof(h.c) = 'object' and ('npc:' || coalesce(public._gallery_veil_card_id('npc', h.c), '')) = any(closed)) as x;
  -- (G, the chair's ruling by message) the ids withheld with a closed house of crime or hidden house leave as a closed
  -- person's do; (the chair's ruling by message of 16:02 UTC on 2026-12-18) the other spellings of a closed house of crime: its
  -- catalogue name and its label in the safety list, which a maker's rename does not change. (EDIT MODE 14) All read from THE ONE
  -- GATHERING (_closed_house_forms), which the chronicle cut reads too.
  select coalesce(array_agg(distinct f.t) filter (where f.form = 'slug' and char_length(f.t) >= 3), '{}'::text[]),
         coalesce(array_agg(distinct f.t) filter (where f.form = 'lname' and f.t <> ''), '{}'::text[]),
         coalesce(array_agg(distinct f.t) filter (where f.form = 'crime' and f.home in ('roster', 'gone')), '{}'::text[])
    into hslug, hname, hspell
    from public._closed_house_forms(served, closed) as f;
  if cardinality(hslug) > 0 then
    select pid || coalesce(array_agg(distinct x.id), '{}'::text[]) into pid
      from (select h.c ->> 'id' as id
              from (select v from jsonb_array_elements(case when jsonb_typeof(served -> 'npcs') = 'array' then served -> 'npcs' else '[]'::jsonb end) as v
                    union all
                    select m.v from jsonb_array_elements(case when jsonb_typeof(served #> '{powerStructure,factions}') = 'array' then served #> '{powerStructure,factions}' else '[]'::jsonb end
                                                         || case when jsonb_typeof(served -> 'factions') = 'array' then served -> 'factions' else '[]'::jsonb end) as f(v)
                     cross join lateral jsonb_array_elements(case when jsonb_typeof(f.v -> 'members') = 'array' then f.v -> 'members' else '[]'::jsonb end) as m(v)) as h(c)
             where jsonb_typeof(h.c) = 'object' and jsonb_typeof(h.c -> 'id') = 'string'
               and exists (select 1 from unnest(hslug) as g where position(g in lower(h.c ->> 'id')) > 0)) as x;
  end if;
  for kind, p in
    select h.kind, h.path from (
      select 1 as o, 0 as o2, 'npc' as kind, array['npcs'] as path
      union all select 2, f.ord::integer, 'npc', array['powerStructure', 'factions', (f.ord - 1)::text, 'members']
        from jsonb_array_elements(case when jsonb_typeof(served #> '{powerStructure,factions}') = 'array' then served #> '{powerStructure,factions}' else '[]'::jsonb end) with ordinality as f(v, ord)
      union all select 3, f.ord::integer, 'npc', array['factions', (f.ord - 1)::text, 'members']
        from jsonb_array_elements(case when jsonb_typeof(served -> 'factions') = 'array' then served -> 'factions' else '[]'::jsonb end) with ordinality as f(v, ord)
      union all select 4, 0, 'institution', array['institutions']
      union all select 5, 0, 'institution', array['defenseProfile', 'institutions', b.key]
        from jsonb_object_keys(case when jsonb_typeof(served #> '{defenseProfile,institutions}') = 'object' then served #> '{defenseProfile,institutions}' else '{}'::jsonb end) as b(key)
      union all select 6, 0, 'faction', array['powerStructure', 'factions']
      union all select 7, 0, 'faction', array['factions']
      union all select 8, 0, 'event', array['history', 'historicalEvents']
      union all select 9, 0, 'event', array['history', 'eventsTimeline']
      union all select 10, 0, 'tension', array['history', 'currentTensions']
      union all select 11, 0, 'conflict', array['conflicts']
      union all select 12, 0, 'conflict', array['powerStructure', 'conflicts']
      union all select 13, 0, 'relationship', array['relationships']) as h
     order by h.o, h.o2
  loop
    lst := out #> p;
    continue when jsonb_typeof(lst) is distinct from 'array';
    keep := '[]'::jsonb;
    tail := '[]'::jsonb;
    for i in 0 .. jsonb_array_length(lst) - 1 loop
      c := lst -> i;
      if jsonb_typeof(c) = 'object' and (kind || ':' || coalesce(public._gallery_veil_card_id(kind, c), '')) = any(closed) then
        names := case kind when 'npc' then array['name'] when 'institution' then array['name', 'label']
                           when 'faction' then array['faction', 'name'] when 'event' then array['name', 'title', 'label']
                           when 'tension' then array['name'] else array[]::text[] end;
        -- the card's name: the first of its kind's name keys it holds (a power keeps both of its two)
        names := array(select n.k from unnest(names) with ordinality as n(k, o)
                        where jsonb_typeof(c -> n.k) = 'string' and btrim(c ->> n.k) <> ''
                          and (kind = 'faction' or n.o = (select min(m.o) from unnest(names) with ordinality as m(k, o)
                                                            where jsonb_typeof(c -> m.k) = 'string' and btrim(c ->> m.k) <> '')));
        continue when cardinality(names) = 0
          or (kind = 'institution' and ('whole:institution:' || coalesce(public._gallery_veil_card_id(kind, c), '')) = any(closed));
        c := (select jsonb_object_agg(e.key, e.value) from jsonb_each(c) as e
               where e.key = any(names) or (kind <> 'npc' and e.key = 'id' and jsonb_typeof(e.value) = 'string' and (e.value #>> '{}') <> ''));
        -- (F2-B) in every other list a card sent by its name alone stands after the others
        if placed then
          tail := tail || jsonb_build_array(jsonb_build_object('k', public._name_order_key(c ->> names[1]), 'n', i, 'c', c));
          continue;
        end if;
      end if;
      keep := keep || jsonb_build_array(c);
    end loop;
    out := jsonb_set(out, p, keep || coalesce((select jsonb_agg(x.v -> 'c' order by (x.v ->> 'k') collate "C", (x.v ->> 'n')::integer)
                                                 from jsonb_array_elements(tail) as x(v)), '[]'::jsonb));
  end loop;
  -- (7) (EDIT MODE 17) WHAT THE RULE OF WEIGHT WRITES IS HELD BACK AS THE HOUSE IS: for a house the cut holds back whole, the power
  -- entry that names it (its own power, its person included) is not sent, and the power rule below engages as for a closed power's
  -- card; the income line written for it is not sent, as a held house's forged income line is not. (7b) (EDIT MODE 17) a small
  -- widening of (7), by message: every form the line rule holds a house by (its name and its other spellings)
  if cardinality(hname) > 0 or cardinality(hspell) > 0 then
    foreach k in array array['powerStructure.factions', 'factions'] loop
      hp := string_to_array(k, '.');
      continue when jsonb_typeof(out #> hp) is distinct from 'array';
      if exists (select 1 from jsonb_array_elements(out #> hp) as f(v)
                  where jsonb_typeof(f.v) = 'object'
                    and (lower(btrim(case when jsonb_typeof(f.v -> 'faction') = 'string' then f.v ->> 'faction' else '' end)) = any(hname || hspell)
                         or lower(btrim(case when jsonb_typeof(f.v -> 'institution') = 'string' then f.v ->> 'institution' else '' end)) = any(hname || hspell))) then
        wdrop := true;
        out := jsonb_set(out, hp, (
          select coalesce(jsonb_agg(f.v order by f.n), '[]'::jsonb)
            from jsonb_array_elements(out #> hp) with ordinality as f(v, n)
           where not (jsonb_typeof(f.v) = 'object'
                      and (lower(btrim(case when jsonb_typeof(f.v -> 'faction') = 'string' then f.v ->> 'faction' else '' end)) = any(hname || hspell)
                           or lower(btrim(case when jsonb_typeof(f.v -> 'institution') = 'string' then f.v ->> 'institution' else '' end)) = any(hname || hspell)))));
      end if;
    end loop;
    if jsonb_typeof(out #> '{economicState,incomeSources}') = 'array' then
      out := jsonb_set(out, '{economicState,incomeSources}', (
        select coalesce(jsonb_agg(r.v order by r.n), '[]'::jsonb)
          from jsonb_array_elements(out #> '{economicState,incomeSources}') with ordinality as r(v, n)
         where not coalesce(jsonb_typeof(r.v) = 'object'
                            and (lower(btrim(case when jsonb_typeof(r.v -> 'institution') = 'string' then r.v ->> 'institution' else '' end)) = any(hname || hspell)
                                 or lower(btrim(case when jsonb_typeof(r.v -> 'source') = 'string' then r.v ->> 'source' else '' end)) = any(hname || hspell)), false)));
    end if;
  end if;
  -- (B) (EDIT MODE 15) a service a house cut whole offers (its row names the house by its stored name) leaves whole, as the page's
  -- services eye takes it (galleryVeil.js :: applyVeil, servicesOf)
  if jsonb_typeof(out -> 'availableServices') = 'object' and exists (select 1 from unnest(closed) as x where x like 'whole:%') then
    select coalesce(array_agg(distinct h.v ->> 'name'), '{}'::text[]) into names
      from (select v from jsonb_array_elements(case when jsonb_typeof(served -> 'institutions') = 'array' then served -> 'institutions' else '[]'::jsonb end) as v
            union all
            select v from jsonb_array_elements(case when jsonb_typeof(served -> 'goneInstitutions') = 'array' then served -> 'goneInstitutions' else '[]'::jsonb end) as v -- (5) (EDIT MODE 16)
            union all
            select i.v from jsonb_each(case when jsonb_typeof(served #> '{defenseProfile,institutions}') = 'object' then served #> '{defenseProfile,institutions}' else '{}'::jsonb end) as b
             cross join lateral jsonb_array_elements(case when jsonb_typeof(b.value) = 'array' then b.value else '[]'::jsonb end) as i(v)) as h(v)
     where jsonb_typeof(h.v) = 'object' and jsonb_typeof(h.v -> 'name') = 'string' and (h.v ->> 'name') <> ''
       and ('whole:institution:' || coalesce(public._gallery_veil_card_id('institution', h.v), '')) = any(closed)
       and ('institution:' || coalesce(public._gallery_veil_card_id('institution', h.v), '')) = any(closed);
    if cardinality(names) > 0 then
      out := jsonb_set(out, '{availableServices}', (
        select coalesce(jsonb_object_agg(e.key, case when jsonb_typeof(e.value) = 'array'
                 then (select coalesce(jsonb_agg(r.v order by r.n), '[]'::jsonb) from jsonb_array_elements(e.value) with ordinality as r(v, n)
                        where not coalesce(jsonb_typeof(r.v) = 'object' and jsonb_typeof(r.v -> 'institution') = 'string' and (r.v ->> 'institution') = any(names), false))
                 else e.value end), '{}'::jsonb)
          from jsonb_each(out -> 'availableServices') as e));
    end if;
  end if;
  -- (the chair's ruling by message on EDIT MODE 5's find) a closed house of crime or hidden house is withheld wherever the
  -- served record's economy copies it, and a kind it alone gives is not told
  if cardinality(hname) > 0 or cardinality(hspell) > 0 or pwr then
    -- a spelling an open house also gives stays (the open houses are those the cut above kept)
    hspell := array(select x from unnest(hspell) as x
                     where not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(out -> 'institutions') = 'array' then out -> 'institutions' else '[]'::jsonb end) as i(v)
                                        where x = any(public._crime_house_spellings(i.v))
                                           or x = lower(btrim(coalesce(case when jsonb_typeof(i.v -> 'name') = 'string' then i.v ->> 'name' end, '')))));
    -- (B) (EDIT MODE 15) the houses the read sends are judged as the page keeps them: a card closed by its eye keeps its floor
    -- (its catalogue id) there, so it runs only what it runs open; the cut cards are laid back after
    tail := out -> 'institutions';
    out := public._closed_houses_cut(
      case when jsonb_typeof(tail) = 'array' and jsonb_typeof(served -> 'institutions') = 'array'
           then jsonb_set(out, '{institutions}', (
                  select coalesce(jsonb_agg(i.v order by i.n), '[]'::jsonb)
                    from jsonb_array_elements(served -> 'institutions') with ordinality as i(v, n)
                   where not coalesce(jsonb_typeof(i.v) = 'object'
                                      and ('whole:institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed)
                                      and ('institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed), false)))
           else out end, hname, hspell, pwr,
      (select coalesce(jsonb_agg(i.v), '[]'::jsonb)
         from jsonb_array_elements(case when jsonb_typeof(served -> 'institutions') = 'array' then served -> 'institutions' else '[]'::jsonb end
                                   || case when jsonb_typeof(served -> 'goneInstitutions') = 'array' then served -> 'goneInstitutions' else '[]'::jsonb end) as i(v) -- (5) (EDIT MODE 16)
        where jsonb_typeof(i.v) = 'object'
          and ('whole:institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed)
          and ('institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed)));
    if jsonb_typeof(tail) = 'array' and jsonb_typeof(served -> 'institutions') = 'array' then
      out := jsonb_set(out, '{institutions}', public._closed_names_cut(tail, hname));
    end if;
  end if;
  -- (B) (EDIT MODE 15) THE LINE RULE: a string that names a house of the roster cut whole, in any form the page prints for it, is
  -- withheld whole wherever it stands, as the page withholds it; a form a shown house also carries is the shown house's, and a
  -- shown house's longer name keeps its place
  select coalesce(array_agg(distinct f.t), '{}'::text[]) into hforms
    from jsonb_array_elements(case when jsonb_typeof(served -> 'institutions') = 'array' then served -> 'institutions' else '[]'::jsonb end
                              || case when jsonb_typeof(served -> 'goneInstitutions') = 'array' then served -> 'goneInstitutions' else '[]'::jsonb end) as i(v) -- (5) (EDIT MODE 16)
   cross join lateral unnest(public._page_house_forms(i.v)) as f(t)
   where jsonb_typeof(i.v) = 'object'
     and ('whole:institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed)
     and ('institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed);
  if cardinality(hforms) > 0 then
    select coalesce(array_agg(distinct f.t), '{}'::text[]) into sforms
      from jsonb_array_elements(case when jsonb_typeof(out -> 'institutions') = 'array' then out -> 'institutions' else '[]'::jsonb end) as i(v)
     cross join lateral unnest(public._page_house_forms(i.v)) as f(t)
     where jsonb_typeof(i.v) = 'object';
    hforms := array(select x from unnest(hforms) as x where not x = any(sforms));
    sforms := array(select y from unnest(sforms) as y where exists (select 1 from unnest(hforms) as x where char_length(y) > char_length(x) and position(x in y) > 0));
    out := public._closed_strings_cut(out, hforms, sforms);
  end if;
  -- (c1) (EDIT MODE 17) a finding sent by message, cured under the line rule's guarantee, as the chair ruled it by message (its table
  -- read by the generator, kindLines.mjs)
  if jsonb_typeof(out #> array['publicProse', 'blocks', 'defense:criminal']) = 'object' and jsonb_typeof(served -> 'name') = 'string'
     and btrim(served ->> 'name') <> '' then
    select coalesce(array_agg(distinct replace(f.line, '{settlement}', btrim(served ->> 'name'))), '{}'::text[]) into fx
      from (values ('black market', 'Nothing sold at {settlement}''s black market reaches the toll book, so the thorp loses the dues on every load of contraband and stolen goods.'),
                 ('black market', 'Nothing sold at {settlement}''s black market reaches the toll book, so the hamlet loses the dues on every load of contraband and stolen goods.'),
                 ('black market', 'Nothing sold at {settlement}''s black market reaches the toll book, so the village loses the dues on every load of contraband and stolen goods.'),
                 ('black market', 'Nothing sold at {settlement}''s black market reaches the toll book, so the town loses the dues on every load of contraband and stolen goods.'),
                 ('black market', 'Nothing sold at {settlement}''s black market reaches the toll book, so the city loses the dues on every load of contraband and stolen goods.'),
                 ('black market', 'Nothing sold at {settlement}''s black market reaches the toll book, so the metropolis loses the dues on every load of contraband and stolen goods.'),
                 ('black market bazaar', 'Nothing sold at {settlement}''s black market reaches the toll book, so the thorp loses the dues on every load of contraband and stolen goods.'),
                 ('black market bazaar', 'Nothing sold at {settlement}''s black market reaches the toll book, so the hamlet loses the dues on every load of contraband and stolen goods.'),
                 ('black market bazaar', 'Nothing sold at {settlement}''s black market reaches the toll book, so the village loses the dues on every load of contraband and stolen goods.'),
                 ('black market bazaar', 'Nothing sold at {settlement}''s black market reaches the toll book, so the town loses the dues on every load of contraband and stolen goods.'),
                 ('black market bazaar', 'Nothing sold at {settlement}''s black market reaches the toll book, so the city loses the dues on every load of contraband and stolen goods.'),
                 ('black market bazaar', 'Nothing sold at {settlement}''s black market reaches the toll book, so the metropolis loses the dues on every load of contraband and stolen goods.'),
                 ('black market', 'Anyone at {settlement} who knows whom to ask can buy contraband or stolen goods at the black market.'),
                 ('black market bazaar', 'Anyone at {settlement} who knows whom to ask can buy contraband or stolen goods at the black market.'),
                 ('black market', 'Nothing marks {settlement}''s black market to a stranger, yet the goods sold there are the kind no lawful stall would show.'),
                 ('black market bazaar', 'Nothing marks {settlement}''s black market to a stranger, yet the goods sold there are the kind no lawful stall would show.'),
                 ('black market', 'Nothing marks {settlement}''s black market to a visitor, yet the goods sold there are the kind no lawful stall would show.'),
                 ('black market bazaar', 'Nothing marks {settlement}''s black market to a visitor, yet the goods sold there are the kind no lawful stall would show.'),
                 ('black market', 'Whatever the place''s law forbids to be sold, {settlement}''s black market has not stopped selling.'),
                 ('black market bazaar', 'Whatever the place''s law forbids to be sold, {settlement}''s black market has not stopped selling.'),
                 ('black market', 'Contraband and stolen goods keep changing hands at {settlement}''s black market, out of sight of the place''s lawful trade.'),
                 ('black market bazaar', 'Contraband and stolen goods keep changing hands at {settlement}''s black market, out of sight of the place''s lawful trade.'),
                 ('black market', 'The black market at {settlement} sits just out of the law''s sight: a known thing in the place, and not quite an open one.'),
                 ('black market bazaar', 'The black market at {settlement} sits just out of the law''s sight: a known thing in the place, and not quite an open one.'),
                 ('thieves'' guild chapter', 'Few thefts at {settlement} are ever written into the thorp''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild chapter', 'Few thefts at {settlement} are ever written into the hamlet''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild chapter', 'Few thefts at {settlement} are ever written into the village''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild chapter', 'Few thefts at {settlement} are ever written into the town''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild chapter', 'Few thefts at {settlement} are ever written into the city''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild chapter', 'Few thefts at {settlement} are ever written into the metropolis''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild (powerful)', 'Few thefts at {settlement} are ever written into the thorp''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild (powerful)', 'Few thefts at {settlement} are ever written into the hamlet''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild (powerful)', 'Few thefts at {settlement} are ever written into the village''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild (powerful)', 'Few thefts at {settlement} are ever written into the town''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild (powerful)', 'Few thefts at {settlement} are ever written into the city''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild (powerful)', 'Few thefts at {settlement} are ever written into the metropolis''s books: a thieves'' guild settles them first, and the losses go uncounted.'),
                 ('thieves'' guild chapter', 'The thieves at {settlement} answer to a guild, and the guild decides who works which streets.'),
                 ('thieves'' guild (powerful)', 'The thieves at {settlement} answer to a guild, and the guild decides who works which streets.'),
                 ('smuggling network', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the thorp does not collect.'),
                 ('smuggling network', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the hamlet does not collect.'),
                 ('smuggling network', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the village does not collect.'),
                 ('smuggling network', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the town does not collect.'),
                 ('smuggling network', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the city does not collect.'),
                 ('smuggling network', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the metropolis does not collect.'),
                 ('smuggling operation', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the thorp does not collect.'),
                 ('smuggling operation', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the hamlet does not collect.'),
                 ('smuggling operation', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the village does not collect.'),
                 ('smuggling operation', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the town does not collect.'),
                 ('smuggling operation', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the city does not collect.'),
                 ('smuggling operation', 'Goods moved by smuggling never pass through {settlement}''s toll book, and every load that slips past is a due the metropolis does not collect.'),
                 ('smuggling network', 'A smuggling network runs through {settlement}, and some of what is sold in the thorp never paid a toll.'),
                 ('smuggling network', 'A smuggling network runs through {settlement}, and some of what is sold in the hamlet never paid a toll.'),
                 ('smuggling network', 'A smuggling network runs through {settlement}, and some of what is sold in the village never paid a toll.'),
                 ('smuggling network', 'A smuggling network runs through {settlement}, and some of what is sold in the town never paid a toll.'),
                 ('smuggling network', 'A smuggling network runs through {settlement}, and some of what is sold in the city never paid a toll.'),
                 ('smuggling network', 'A smuggling network runs through {settlement}, and some of what is sold in the metropolis never paid a toll.'),
                 ('smuggling operation', 'A smuggling network runs through {settlement}, and some of what is sold in the thorp never paid a toll.'),
                 ('smuggling operation', 'A smuggling network runs through {settlement}, and some of what is sold in the hamlet never paid a toll.'),
                 ('smuggling operation', 'A smuggling network runs through {settlement}, and some of what is sold in the village never paid a toll.'),
                 ('smuggling operation', 'A smuggling network runs through {settlement}, and some of what is sold in the town never paid a toll.'),
                 ('smuggling operation', 'A smuggling network runs through {settlement}, and some of what is sold in the city never paid a toll.'),
                 ('smuggling operation', 'A smuggling network runs through {settlement}, and some of what is sold in the metropolis never paid a toll.'),
                 ('multiple criminal', 'Criminal gangs keep a footing at {settlement}, through the streets they hold or the businesses they front.'),
                 ('street gang', 'Criminal gangs keep a footing at {settlement}, through the streets they hold or the businesses they front.'),
                 ('multiple criminal', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the thorp is poorer by what they collect.'),
                 ('multiple criminal', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the hamlet is poorer by what they collect.'),
                 ('multiple criminal', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the village is poorer by what they collect.'),
                 ('multiple criminal', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the town is poorer by what they collect.'),
                 ('multiple criminal', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the city is poorer by what they collect.'),
                 ('multiple criminal', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the metropolis is poorer by what they collect.'),
                 ('street gang', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the thorp is poorer by what they collect.'),
                 ('street gang', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the hamlet is poorer by what they collect.'),
                 ('street gang', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the village is poorer by what they collect.'),
                 ('street gang', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the town is poorer by what they collect.'),
                 ('street gang', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the city is poorer by what they collect.'),
                 ('street gang', 'Whatever {settlement}''s gangs take in never appears on the tax lists, and the metropolis is poorer by what they collect.'),
                 ('multiple criminal', 'Criminal gangs at {settlement} keep a footing in the thorp, through the streets they hold or the businesses they front.'),
                 ('multiple criminal', 'Criminal gangs at {settlement} keep a footing in the hamlet, through the streets they hold or the businesses they front.'),
                 ('multiple criminal', 'Criminal gangs at {settlement} keep a footing in the village, through the streets they hold or the businesses they front.'),
                 ('multiple criminal', 'Criminal gangs at {settlement} keep a footing in the town, through the streets they hold or the businesses they front.'),
                 ('multiple criminal', 'Criminal gangs at {settlement} keep a footing in the city, through the streets they hold or the businesses they front.'),
                 ('multiple criminal', 'Criminal gangs at {settlement} keep a footing in the metropolis, through the streets they hold or the businesses they front.'),
                 ('street gang', 'Criminal gangs at {settlement} keep a footing in the thorp, through the streets they hold or the businesses they front.'),
                 ('street gang', 'Criminal gangs at {settlement} keep a footing in the hamlet, through the streets they hold or the businesses they front.'),
                 ('street gang', 'Criminal gangs at {settlement} keep a footing in the village, through the streets they hold or the businesses they front.'),
                 ('street gang', 'Criminal gangs at {settlement} keep a footing in the town, through the streets they hold or the businesses they front.'),
                 ('street gang', 'Criminal gangs at {settlement} keep a footing in the city, through the streets they hold or the businesses they front.'),
                 ('street gang', 'Criminal gangs at {settlement} keep a footing in the metropolis, through the streets they hold or the businesses they front.')) as f(pattern, line)
     where exists (select 1
                     from jsonb_array_elements(case when jsonb_typeof(served -> 'institutions') = 'array' then served -> 'institutions' else '[]'::jsonb end
                                               || case when jsonb_typeof(served -> 'goneInstitutions') = 'array' then served -> 'goneInstitutions' else '[]'::jsonb end) as i(v)
                    where jsonb_typeof(i.v) = 'object'
                      and ('whole:institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed)
                      and ('institution:' || coalesce(public._gallery_veil_card_id('institution', i.v), '')) = any(closed)
                      and public._house_runs(i.v, f.pattern, true));
    -- (EDIT TABS 9, the agreement row of a finding sent by message, cured under the line rule's guarantee) where a house is held back whole, no line of its kind
    -- is sent, whatever size word the settlement speaks (both tables: kindLines.mjs)
    if cardinality(fx) > 0 and exists (select 1 from unnest(array['town']::text[]) as w(t)
                                        where position(w.t in lower(btrim(served ->> 'name'))) > 0) then
      out := out #- array['publicProse', 'blocks', 'defense:criminal'];
    elsif cardinality(fx) > 0 then
      blk := (out #> array['publicProse', 'blocks', 'defense:criminal'])::text;
      foreach k in array fx loop
        k := substr(to_jsonb(k)::text, 2, char_length(to_jsonb(k)::text) - 2); -- the line as the block's text writes it
        blk := replace(replace(blk, ' ' || k, ''), k, '');
      end loop;
      out := jsonb_set(out, array['publicProse', 'blocks', 'defense:criminal'], blk::jsonb);
    end if;
  end if;
  if cardinality(pid) > 0 or cardinality(pname) > 0 then
  -- (E) an open tie keeps itself and a closed person's name, and loses at that end the person's id and every other field
  -- copied from them (its role, its title); a tie's own id made from that person's id goes with it
  if jsonb_typeof(out -> 'relationships') = 'array' then
    out := jsonb_set(out, '{relationships}', (
      select coalesce(jsonb_agg(
               case when jsonb_typeof(t.v) <> 'object' then t.v
                    else (t.v
                          - case when e.one then array['from'] || array(select o.x from jsonb_object_keys(t.v) as o(x) where o.x ~ '^npc1' and o.x <> 'npc1Name') else '{}'::text[] end
                          - case when e.two then array['to'] || array(select o.x from jsonb_object_keys(t.v) as o(x) where o.x ~ '^npc2' and o.x <> 'npc2Name') else '{}'::text[] end
                          - case when jsonb_typeof(t.v -> 'id') = 'string' and exists (select 1 from unnest(pid) as u(x) where position(u.x in t.v ->> 'id') > 0)
                                 then array['id'] else '{}'::text[] end) end
               order by t.n), '[]'::jsonb)
        from jsonb_array_elements(out -> 'relationships') with ordinality as t(v, n)
       cross join lateral (
         select jsonb_typeof(t.v) = 'object' and ((t.v ->> 'from') = any(pid) or (t.v ->> 'npc1Id') = any(pid) or (t.v ->> 'npc1Name') = any(pname)) as one,
                jsonb_typeof(t.v) = 'object' and ((t.v ->> 'to') = any(pid) or (t.v ->> 'npc2Id') = any(pid) or (t.v ->> 'npc2Name') = any(pname)) as two) as e));
  end if;
  -- (E) and every other home that copies a closed person's id (a cast's role, a lever's holder) loses it
  out := public._closed_ids_cut(out, pid);
  end if;
  -- (F2-B, F2-B2) while any power's card is closed, the read sends no power's share and no power's standing word, and the
  -- powers stand A to Z
  if placed and (wdrop or exists (select 1 from unnest(closed) as x where x like 'faction:%')) then -- (7) (EDIT MODE 17) wdrop
    foreach k in array array['powerStructure.factions', 'factions'] loop
      hp := string_to_array(k, '.');
      continue when jsonb_typeof(out #> hp) is distinct from 'array';
      out := jsonb_set(out, hp, (
        select coalesce(jsonb_agg(case when jsonb_typeof(f.v) = 'object' then f.v - 'power' - 'rawPower' - 'powerLabel' else f.v end
                                  order by public._name_order_key(coalesce(case when jsonb_typeof(f.v -> 'faction') = 'string' and (f.v ->> 'faction') <> '' then f.v ->> 'faction' end,
                                                                           case when jsonb_typeof(f.v -> 'name') = 'string' then f.v ->> 'name' end)) collate "C", f.n), '[]'::jsonb)
          from jsonb_array_elements(out #> hp) with ordinality as f(v, n)));
    end loop;
    if jsonb_typeof(out #> '{powerStructure,factionRelationships}') = 'array' then
      out := jsonb_set(out, '{powerStructure,factionRelationships}', (
        select coalesce(jsonb_agg(case when jsonb_typeof(r.v) = 'object' then r.v - 'ratio' else r.v end order by r.n), '[]'::jsonb)
          from jsonb_array_elements(out #> '{powerStructure,factionRelationships}') with ordinality as r(v, n)));
    end if;
  end if;
  -- (B) (EDIT MODE 15) the blocks a share holds back to start with, last, as the page's removers take them (galleryVeil.js ::
  -- GROUPING_REMOVERS); the defence's vulnerabilities are rows of the structural issues, which leave whole with their block
  if 'block:services.criminal' = any(closed) and jsonb_typeof(out -> 'availableServices') = 'object' then
    out := out #- '{availableServices,criminal}';
  end if;
  if 'block:defense.criminalStructure' = any(closed) and jsonb_typeof(out #> '{economicState,safetyProfile}') = 'object' then
    out := out #- '{economicState,safetyProfile,criminalInstitutions}' #- '{economicState,safetyProfile,crimeTypes}';
  end if;
  if 'block:power.criminalUnderside' = any(closed) then
    if jsonb_typeof(out -> 'powerStructure') = 'object' then
      out := out #- '{powerStructure,criminalCaptureState}';
      foreach k in array array['factions', 'factionRelationships'] loop
        continue when jsonb_typeof(out -> 'powerStructure' -> k) is distinct from 'array';
        out := jsonb_set(out, array['powerStructure', k], (
          select coalesce(jsonb_agg(case when jsonb_typeof(f.v) = 'object' then f.v - 'captureState' else f.v end order by f.n), '[]'::jsonb)
            from jsonb_array_elements(out -> 'powerStructure' -> k) with ordinality as f(v, n)));
      end loop;
    end if;
    if jsonb_typeof(out #> '{economicState,safetyProfile}') = 'object' then
      out := out #- '{economicState,safetyProfile,blackMarketCapture}';
    end if;
    if jsonb_typeof(out #> '{economicState,incomeSources}') = 'array' then
      out := jsonb_set(out, '{economicState,incomeSources}', (
        select coalesce(jsonb_agg(r.v order by r.n), '[]'::jsonb)
          from jsonb_array_elements(out #> '{economicState,incomeSources}') with ordinality as r(v, n)
         where not coalesce(jsonb_typeof(r.v) = 'object' and (r.v -> 'isCriminal') = 'true'::jsonb, false)));
    end if;
  end if;
  if 'block:housekeeping.structuralIssues' = any(closed) then
    out := out - 'structuralViolations' - 'structuralSuggestions';
  end if;
  if 'block:housekeeping.coherenceNotes' = any(closed) then
    out := out - 'coherenceNotes';
  end if;
  if 'block:housekeeping.receipt' = any(closed) then
    out := out - 'generationCoherenceReceipt';
  end if;
  if 'block:housekeeping.decrees' = any(closed) then
    out := out - 'decrees' - 'dmLayer';
  end if;
  return out;
end;
$$;
revoke all on function public._closed_cards_cut(jsonb, text[], boolean) from public, anon, authenticated;

-- The cut as every read before the new rules sends it (the shared campaign map's member read among them).
create or replace function public._closed_cards_cut(served jsonb, closed text[])
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select public._closed_cards_cut(served, closed, false);
$$;
revoke all on function public._closed_cards_cut(jsonb, text[]) from public, anon, authenticated;

-- A served record with the closed houses (`names`, each lower case) taken out of its economy and its copies: a chain named
-- for one, or worked by them alone, leaves; every entry and every field anywhere whose words are one's name leaves; each kind of crime that only they give
-- reads as absent, and the crime it alone gives leaves with it. Figures stand as served (the chair's word awaited).
create or replace function public._closed_houses_cut(served jsonb, names text[], spellings text[] default '{}', power_closed boolean default false,
                                                    closed_houses jsonb default '[]'::jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  es jsonb := served -> 'economicState';
  p text[];
  inst jsonb;
  f record;
  gone text[] := '{}';
  open_crime boolean;
  quarter boolean;
  houses boolean := cardinality(names) > 0 or cardinality(spellings) > 0;
begin
  if not houses and not power_closed then
    return served;
  end if;
  if jsonb_typeof(es) is distinct from 'object' then
    return public._closed_names_cut(served, names);
  end if;
  -- (the chair's message of 20:44 UTC, the running chains, (a); THE JOIN AS THE ENGINE'S, the chair's find of 22:33 UTC, A1) a house
  -- runs a chain's pattern as the engine joins them (processorMatch.js :: institutionMatchesProcessor; _runs_pattern): a chain whose
  -- patterns a closed house runs and no house the same read sends runs leaves; one an open house also runs stays
  if houses and jsonb_typeof(es -> 'activeChains') = 'array' then
    es := jsonb_set(es, '{activeChains}', (
      select coalesce(jsonb_agg(c.v order by c.n), '[]'::jsonb)
        from jsonb_array_elements(es -> 'activeChains') with ordinality as c(v, n)
       where not (jsonb_typeof(c.v) = 'object' and jsonb_typeof(c.v -> 'processingInstitutions') = 'array'
                  and exists (select 1 from jsonb_array_elements(c.v -> 'processingInstitutions') as x(v)
                               where jsonb_typeof(x.v) = 'string'
                                 and (exists (select 1 from unnest(names) as nm(n) where public._runs_pattern(nm.n, x.v #>> '{}'))
                                      or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(closed_houses) = 'array' then closed_houses else '[]'::jsonb end) as hc(v)
                                                  where public._house_runs(hc.v, x.v #>> '{}', true))))
                  and not exists (select 1 from jsonb_array_elements(c.v -> 'processingInstitutions') as x(v)
                                   cross join jsonb_array_elements(case when jsonb_typeof(served -> 'institutions') = 'array' then served -> 'institutions' else '[]'::jsonb end) as i(v)
                                   where jsonb_typeof(x.v) = 'string' and jsonb_typeof(i.v) = 'object'
                                     and public._house_runs(i.v, x.v #>> '{}', false)))));
    -- (A2) in a chain that stays, a pattern a closed house runs and no open house runs leaves its list; a pattern no closed house
    -- runs is not touched
    es := jsonb_set(es, '{activeChains}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(c.v) = 'object' and jsonb_typeof(c.v -> 'processingInstitutions') = 'array'
                                     then jsonb_set(c.v, '{processingInstitutions}', (
                                            select coalesce(jsonb_agg(x.v order by x.n), '[]'::jsonb)
                                              from jsonb_array_elements(c.v -> 'processingInstitutions') with ordinality as x(v, n)
                                             where not (jsonb_typeof(x.v) = 'string'
                                                        and (exists (select 1 from unnest(names) as nm(n) where public._runs_pattern(nm.n, x.v #>> '{}'))
                                      or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(closed_houses) = 'array' then closed_houses else '[]'::jsonb end) as hc(v)
                                                  where public._house_runs(hc.v, x.v #>> '{}', true)))
                                                        and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(served -> 'institutions') = 'array' then served -> 'institutions' else '[]'::jsonb end) as i(v)
                                                                         where jsonb_typeof(i.v) = 'object'
                                                                           and public._house_runs(i.v, x.v #>> '{}', false)))))
                                     else c.v end order by c.n), '[]'::jsonb)
        from jsonb_array_elements(es -> 'activeChains') with ordinality as c(v, n)));
    -- a chain named for a closed house leaves
    es := jsonb_set(es, '{activeChains}', (
      select coalesce(jsonb_agg(c.v order by c.n), '[]'::jsonb)
        from jsonb_array_elements(es -> 'activeChains') with ordinality as c(v, n)
       where not (jsonb_typeof(c.v) = 'object'
                  and lower(coalesce(case when jsonb_typeof(c.v -> 'label') = 'string' then c.v ->> 'label' end, '')) = any(names))));
  end if;
  -- in the economy, the closed houses' other spellings leave too (the safety list's labels, a catalogue name)
  es := public._closed_names_cut(es, names || spellings);
  -- (the chair's ruling A by message, 16:30 UTC on 2026-12-18) the criminal income row, where it is sent, keeps its figure and
  -- reads the words the engine gives over the labels left in the safety list (economicState.js; domain/criminalIncome.js)
  if houses and jsonb_typeof(es -> 'incomeSources') = 'array' then
    es := jsonb_set(es, '{incomeSources}', (
      select coalesce(jsonb_agg(case when jsonb_typeof(r.v) = 'object' and (r.v -> 'isCriminal') = 'true'::jsonb
                                      and (r.v ->> 'source') in ('Criminal Syndicate Revenue', 'Thieves'' Guild Revenue', 'Smuggling Network Revenue',
                                                                 'Shadow Economy (untaxed)', 'Black Market Revenue')
                                     then r.v || public._closed_income_words(
                                            array(select lower(x #>> '{}')
                                                    from jsonb_array_elements(case when jsonb_typeof(es #> '{safetyProfile,criminalInstitutions}') = 'array'
                                                                                   then es #> '{safetyProfile,criminalInstitutions}' else '[]'::jsonb end) as x
                                                   where jsonb_typeof(x) = 'string'),
                                            case when jsonb_typeof(es #> '{safetyProfile,blackMarketCapture}') = 'number'
                                                 then (es #>> '{safetyProfile,blackMarketCapture}')::numeric end)
                                     else r.v end order by r.n), '[]'::jsonb)
        from jsonb_array_elements(es -> 'incomeSources') with ordinality as r(v, n)));
  end if;
  -- the kinds of crime the institutions' names give (priorityHelpers.js :: getInstitutionNames), read again over the names
  -- left: a kind the closed houses alone gave reads false, as in a town without it
  for p in select array['compound', 'inst'] union all select array['safetyProfile', 'compound', 'inst'] loop
    inst := es #> p;
    continue when not houses or jsonb_typeof(inst) is distinct from 'object';
    for f in select * from (values
        ('hasCriminalInst', array['thieves'' guild', 'black market', 'smuggling', 'assassins', 'street gang', 'front business', 'gambling den', 'underground city', 'multiple criminal']),
        ('hasThievesGuild', array['thieves'' guild chapter', 'thieves'' guild (powerful)']),
        ('hasBlackMarket', array['black market', 'black market bazaar']),
        ('hasSmuggling', array['smuggling network', 'smuggling operation']),
        ('hasGangInfra', array['multiple criminal', 'street gang'])) as v(flag, pats) loop
      if (inst -> f.flag) = 'true'::jsonb
         and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(inst -> 'names') = 'array' then inst -> 'names' else '[]'::jsonb end) as nm(v)
                          cross join unnest(f.pats) as pt(x)
                          where jsonb_typeof(nm.v) = 'string' and position(pt.x in (nm.v #>> '{}')) > 0) then
        inst := jsonb_set(inst, array[f.flag], 'false'::jsonb);
        gone := gone || f.flag;
      end if;
    end loop;
    es := jsonb_set(es, p, inst);
  end loop;
  -- the crime a kind alone gives (safetyProfile.js): smuggling, and a gang's activity
  if jsonb_typeof(es #> '{safetyProfile,crimeTypes}') = 'array' and cardinality(gone) > 0 then
    es := jsonb_set(es, '{safetyProfile,crimeTypes}', (
      select coalesce(jsonb_agg(c.v order by c.n), '[]'::jsonb)
        from jsonb_array_elements(es #> '{safetyProfile,crimeTypes}') with ordinality as c(v, n)
       where not (jsonb_typeof(c.v) = 'object'
                  and ((c.v ->> 'type') = 'Smuggling' and 'hasSmuggling' = any(gone)
                       or (c.v ->> 'type') = 'Street gang activity' and 'hasGangInfra' = any(gone)))));
  end if;
  -- (the chair's ruling by message of 16:02 UTC on 2026-12-18) a line the closed houses alone decide reads as in a town
  -- without them: a house of crime that still stands open keeps the network line; a town keeps its quarter
  open_crime := exists (select 1 from jsonb_array_elements(case when jsonb_typeof(served -> 'institutions') = 'array' then served -> 'institutions' else '[]'::jsonb end) as i(v)
                         where jsonb_typeof(i.v) = 'object'
                           and (lower(coalesce(case when jsonb_typeof(i.v -> 'category') = 'string' then i.v ->> 'category' end, '')) = 'criminal'
                                or lower(coalesce(case when jsonb_typeof(i.v -> 'priorityCategory') = 'string' then i.v ->> 'priorityCategory' end, '')) = 'criminal'
                                or (jsonb_typeof(i.v -> 'tags') = 'array' and (i.v -> 'tags') @> '["criminal"]'::jsonb)))
  -- (the chair's ruling S5 (2) of 19:47 UTC) THE LINE STANDS ON WHAT READERS ARE SENT: a criminal power the same read sends counts,
  -- as the engine's signal reads a seat (crimeSignal.js :: crimeSignalOf); a closed power is sent by its name alone and counts not
               or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(served #> '{powerStructure,factions}') = 'array' then served #> '{powerStructure,factions}' else '[]'::jsonb end
                                                            || case when jsonb_typeof(served -> 'factions') = 'array' then served -> 'factions' else '[]'::jsonb end) as pw(v)
                           where jsonb_typeof(pw.v) = 'object' and (pw.v -> 'category') = '"criminal"'::jsonb);
  quarter := lower(coalesce(case when jsonb_typeof(served -> 'tier') = 'string' then served ->> 'tier' end,
                            served #>> '{config,tier}', served #>> '{config,settType}', '')) in ('town', 'city', 'metropolis');
  -- and every other copy of a closed house's name in the record (a service it offers, a field that names it)
  return public._closed_kinds_cut(public._closed_names_cut(jsonb_set(served, '{economicState}', es), names), gone, quarter, open_crime);
end;
$$;
revoke all on function public._closed_houses_cut(jsonb, text[], text[], boolean, jsonb) from public, anon, authenticated;

-- Does a house of this name run a chain's pattern, as the engine joins them (processorMatch.js :: institutionMatchesProcessor, its
-- name path; its id path is built from the same rule): the name, lower case, holds the pattern's first twelve letters, lower case.
create or replace function public._runs_pattern(name text, pattern text)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select position(left(lower(coalesce(pattern, '')), 12) in lower(coalesce(name, ''))) > 0;
$$;
revoke all on function public._runs_pattern(text, text) from public, anon, authenticated;

-- (the chair's ruling of 22:54 UTC, the stamped join) The catalogue's names with their catalogue ids, written by the generator from
-- the simulator's own functions (catalogIds.mjs: ALL_CATALOG_NAMES, catalogIdForName): a pattern's id set is every id one of whose
-- names runs it by the twelve-letter rule (processorMatch.js :: processorPatternIdSet).
create or replace function public._catalog_names()
returns table (id text, name text)
language sql
immutable
set search_path = public, pg_temp
as $$
  select t.id, t.name from (values ('subsistence_farming', 'Subsistence farming'),
                 ('communal_root_cellar', 'Communal root cellar'),
                 ('fishing_community', 'Fishing community'),
                 ('shepherd_collective', 'Shepherd collective'),
                 ('woodcutter_s_camp', 'Woodcutter''s camp'),
                 ('access_to_external_mill', 'Access to external mill'),
                 ('wayside_shrine', 'Wayside shrine'),
                 ('access_to_parish_church', 'Access to parish church'),
                 ('burial_ground', 'Burial ground'),
                 ('informal_elder_consensus', 'Informal elder consensus'),
                 ('head_of_household_consensus', 'Head-of-household consensus'),
                 ('lord_s_reeve', 'Lord''s reeve'),
                 ('household_elder', 'Household elder'),
                 ('dwellings_1_8', 'Dwellings (1-8)'),
                 ('water_source', 'Water source'),
                 ('palisade', 'Palisade'),
                 ('household_levy', 'Household levy'),
                 ('local_fence', 'Local fence'),
                 ('outlaw_shelter', 'Outlaw shelter'),
                 ('common_grazing_land', 'Common grazing land'),
                 ('fisher_s_landing', 'Fisher''s landing'),
                 ('shepherd', 'Shepherd'),
                 ('dairy_farmer', 'Dairy farmer'),
                 ('charcoal_burner', 'Charcoal burner'),
                 ('peat_cutter', 'Peat cutter'),
                 ('mine_open_cast', 'Mine (open cast)'),
                 ('stone_quarry', 'Stone quarry'),
                 ('salt_works', 'Salt works'),
                 ('hunter_s_lodge', 'Hunter''s lodge'),
                 ('periodic_market', 'Periodic market'),
                 ('pawnbroker', 'Pawnbroker'),
                 ('wayside_inn', 'Wayside inn'),
                 ('alehouse', 'Alehouse'),
                 ('caravanserai', 'Caravanserai'),
                 ('pack_animal_trader', 'Pack animal trader'),
                 ('stable_yard', 'Stable yard'),
                 ('maltster', 'Maltster'),
                 ('resident_smith_part_time', 'Resident smith (part-time)'),
                 ('carpenter_part_time', 'Carpenter (part-time)'),
                 ('lord_s_steward', 'Lord''s steward'),
                 ('village_headman', 'Village headman'),
                 ('dwellings_5_25', 'Dwellings (5-25)'),
                 ('palisade_or_earthworks', 'Palisade or earthworks'),
                 ('citizen_militia', 'Citizen militia'),
                 ('traveling_hedge_wizard', 'Traveling hedge wizard'),
                 ('adventurers_charter_hall', 'Adventurers'' charter hall'),
                 ('fence_word_of_mouth', 'Fence (word of mouth)'),
                 ('bandit_affiliate', 'Bandit affiliate'),
                 ('smuggling_waypoint', 'Smuggling waypoint'),
                 ('farmland', 'Farmland'),
                 ('fishmonger', 'Fishmonger'),
                 ('fish_market', 'Fish market'),
                 ('beekeeper', 'Beekeeper'),
                 ('wildfowler', 'Wildfowler'),
                 ('mine', 'Mine'),
                 ('weekly_market', 'Weekly market'),
                 ('travelers_inn', 'Travelers'' inn'),
                 ('ale_house', 'Ale house'),
                 ('waystation', 'Waystation'),
                 ('carriers_hiring_hall', 'Carriers'' hiring hall'),
                 ('stable_master', 'Stable master'),
                 ('river_ferry', 'River ferry'),
                 ('river_boatyard', 'River boatyard'),
                 ('toll_bridge', 'Toll bridge'),
                 ('mill', 'Mill'),
                 ('blacksmith', 'Blacksmith'),
                 ('carpenter', 'Carpenter'),
                 ('thatcher', 'Thatcher'),
                 ('cooper', 'Cooper'),
                 ('apothecary', 'Apothecary'),
                 ('bowyer_fletcher', 'Bowyer & fletcher'),
                 ('sawmill', 'Sawmill'),
                 ('brewer', 'Brewer'),
                 ('tannery', 'Tannery'),
                 ('fuller', 'Fuller'),
                 ('dyer', 'Dyer'),
                 ('potter', 'Potter'),
                 ('brickmaker', 'Brickmaker'),
                 ('cobbler', 'Cobbler'),
                 ('tailor', 'Tailor'),
                 ('midwife', 'Midwife'),
                 ('woodcarver', 'Woodcarver'),
                 ('village_scribe', 'Village scribe'),
                 ('cartographer_s_workshop', 'Cartographer''s workshop'),
                 ('parish_church', 'Parish church'),
                 ('graveyard', 'Graveyard'),
                 ('priest_resident', 'Priest (resident)'),
                 ('druid_circle', 'Druid Circle'),
                 ('village_reeve', 'Village reeve'),
                 ('village_elder', 'Village elder'),
                 ('dwellings_15_100', 'Dwellings (15-100)'),
                 ('multiple_water_sources', 'Multiple water sources'),
                 ('village_watch', 'Village watch'),
                 ('veteran_s_lodge', 'Veteran''s lodge'),
                 ('hedge_wizard', 'Hedge wizard'),
                 ('healer_divine_1st_level', 'Healer (divine, 1st level)'),
                 ('underground_network', 'Underground network'),
                 ('village_musician', 'Village musician'),
                 ('market_square', 'Market square'),
                 ('annual_fair', 'Annual fair'),
                 ('merchant_guilds_3_8', 'Merchant guilds (3-8)'),
                 ('money_changers', 'Money changers'),
                 ('inn_multiple', 'Inn (multiple)'),
                 ('taverns_5_20', 'Taverns (5-20)'),
                 ('coaching_inn', 'Coaching inn'),
                 ('caravaneer_s_post', 'Caravaneer''s post'),
                 ('carriers_guild', 'Carriers'' guild'),
                 ('stable_district', 'Stable district'),
                 ('beast_trainers', 'Beast trainers'),
                 ('post_relay_station', 'Post relay station'),
                 ('shipyard', 'Shipyard'),
                 ('barge_and_river_transport_company', 'Barge and river transport company'),
                 ('docks_port_facilities', 'Docks/port facilities'),
                 ('harbour_master_s_office', 'Harbour master''s office'),
                 ('customs_house', 'Customs house'),
                 ('town_granary', 'Town granary'),
                 ('merchant_warehouses', 'Merchant warehouses'),
                 ('public_bathhouse', 'Public bathhouse'),
                 ('slave_market', 'Slave market'),
                 ('auction_house', 'Auction house'),
                 ('assay_office', 'Assay office'),
                 ('mint', 'Mint'),
                 ('listening_post', 'Listening post'),
                 ('mills_2_5', 'Mills (2-5)'),
                 ('blacksmiths_3_10', 'Blacksmiths (3-10)'),
                 ('jeweller', 'Jeweller'),
                 ('carpenters_5_15', 'Carpenters (5-15)'),
                 ('apothecary_established', 'Apothecary (established)'),
                 ('bowyers_fletchers_guild', 'Bowyers & fletchers (guild)'),
                 ('sawmill_commercial', 'Sawmill (commercial)'),
                 ('brewery', 'Brewery'),
                 ('vintner', 'Vintner'),
                 ('tanners', 'Tanners'),
                 ('tanner_established', 'Tanner (established)'),
                 ('weavers_textile_workers', 'Weavers/Textile workers'),
                 ('cobbler_s_guild', 'Cobbler''s guild'),
                 ('tailor_s_guild', 'Tailor''s guild'),
                 ('butchers_3_8', 'Butchers (3-8)'),
                 ('bakers_5_15', 'Bakers (5-15)'),
                 ('smelter', 'Smelter'),
                 ('chandler', 'Chandler'),
                 ('glassblower', 'Glassblower'),
                 ('ropemaker', 'Ropemaker'),
                 ('printing_house', 'Printing house'),
                 ('craft_guilds_5_15', 'Craft guilds (5-15)'),
                 ('alchemist_shop', 'Alchemist shop'),
                 ('parish_churches_2_5', 'Parish churches (2-5)'),
                 ('parish_burial_grounds', 'Parish burial grounds'),
                 ('monastery_or_friary', 'Monastery or friary'),
                 ('small_hospital', 'Small hospital'),
                 ('almshouse', 'Almshouse'),
                 ('foundling_home', 'Foundling home'),
                 ('elder_grove_council', 'Elder Grove Council'),
                 ('lord_s_appointee', 'Lord''s appointee'),
                 ('town_council', 'Town council'),
                 ('mayor_and_council', 'Mayor and council'),
                 ('guild_governance', 'Guild governance'),
                 ('merchant_oligarchy', 'Merchant oligarchy'),
                 ('town_crier', 'Town crier'),
                 ('housing_75_650_households', 'Housing (75-650 households)'),
                 ('town_hall', 'Town hall'),
                 ('courthouse', 'Courthouse'),
                 ('small_prison_stocks', 'Small prison/stocks'),
                 ('workhouse', 'Workhouse'),
                 ('town_walls', 'Town walls'),
                 ('gates_if_walled', 'Gates (if walled)'),
                 ('town_watch', 'Town watch'),
                 ('barracks', 'Barracks'),
                 ('citadel', 'Citadel'),
                 ('free_company_hall', 'Free company hall'),
                 ('warden_s_lodge', 'Warden''s Lodge'),
                 ('wizard_s_tower', 'Wizard''s tower'),
                 ('mages_guild', 'Mages'' guild'),
                 ('scroll_scribe', 'Scroll scribe'),
                 ('teleportation_circle', 'Teleportation circle'),
                 ('hireling_hall', 'Hireling hall'),
                 ('hired_blades', 'Hired blades'),
                 ('smuggling_operation', 'Smuggling operation'),
                 ('street_gang', 'Street gang'),
                 ('front_businesses', 'Front businesses'),
                 ('rookery', 'Rookery'),
                 ('traveling_performers', 'Traveling performers'),
                 ('theaters', 'Theaters'),
                 ('gambling_den', 'Gambling den'),
                 ('brothel', 'Brothel'),
                 ('fighting_pits', 'Fighting pits'),
                 ('gladiatorial_school', 'Gladiatorial school'),
                 ('charlatan_fortune_tellers', 'Charlatan fortune tellers'),
                 ('furrier_s_district', 'Furrier''s district'),
                 ('daily_markets', 'Daily markets'),
                 ('multiple_market_squares', 'Multiple market squares'),
                 ('major_annual_fairs', 'Major annual fairs'),
                 ('merchant_guilds_15_40', 'Merchant guilds (15-40)'),
                 ('banking_houses', 'Banking houses'),
                 ('inns_and_taverns_district', 'Inns and taverns (district)'),
                 ('caravan_masters_exchange', 'Caravan masters'' exchange'),
                 ('city_granaries', 'City granaries'),
                 ('warehouse_district', 'Warehouse district'),
                 ('slave_market_district', 'Slave market district'),
                 ('mint_official', 'Mint (official)'),
                 ('chroniclers_exchange', 'Chroniclers'' exchange'),
                 ('specialized_metalworkers', 'Specialized metalworkers'),
                 ('luxury_goods_quarter', 'Luxury goods quarter'),
                 ('apothecary_district', 'Apothecary district'),
                 ('glassmakers', 'Glassmakers'),
                 ('cartographer_s_guild', 'Cartographer''s guild'),
                 ('craft_guilds_30_80', 'Craft guilds (30-80)'),
                 ('alchemist_quarter', 'Alchemist quarter'),
                 ('parish_churches_10_30', 'Parish churches (10-30)'),
                 ('burial_grounds_and_charnel_house', 'Burial grounds and charnel house'),
                 ('multiple_monasteries', 'Multiple monasteries'),
                 ('cathedral_10_000_only', 'Cathedral (10,000+ only)'),
                 ('major_hospital', 'Major hospital'),
                 ('noble_governor', 'Noble governor'),
                 ('city_administration', 'City administration'),
                 ('guild_consortium', 'Guild consortium'),
                 ('city_state_government', 'City-state government'),
                 ('democratic_assembly', 'Democratic assembly'),
                 ('royal_seat', 'Royal seat'),
                 ('housing_500_4000_households', 'Housing (500-4000 households)'),
                 ('aqueduct_or_water_system', 'Aqueduct or water system'),
                 ('city_hall', 'City hall'),
                 ('multiple_courthouses', 'Multiple courthouses'),
                 ('large_prison', 'Large prison'),
                 ('sewage_system', 'Sewage system'),
                 ('city_walls_and_gates', 'City walls and gates'),
                 ('professional_city_watch', 'Professional city watch'),
                 ('garrison', 'Garrison'),
                 ('mercenary_quarter', 'Mercenary quarter'),
                 ('enchanter_s_shop', 'Enchanter''s shop'),
                 ('multiple_adventurers_guilds', 'Multiple adventurers'' guilds'),
                 ('dungeon_delving_supply_district', 'Dungeon delving supply district'),
                 ('sage_s_quarter', 'Sage''s quarter'),
                 ('smuggling_network', 'Smuggling network'),
                 ('multiple_criminal_factions', 'Multiple criminal factions'),
                 ('thieves_guild_chapter', 'Thieves'' guild chapter'),
                 ('whisper_market', 'Whisper market'),
                 ('black_market', 'Black market'),
                 ('contract_killer', 'Contract killer'),
                 ('kidnapping_ring', 'Kidnapping ring'),
                 ('human_trafficking_network', 'Human trafficking network'),
                 ('bardic_college', 'Bardic college'),
                 ('gambling_halls', 'Gambling halls'),
                 ('brothel_red_light_district', 'Brothel (red light district)'),
                 ('red_light_district', 'Red light district'),
                 ('golem_workforce', 'Golem workforce'),
                 ('undead_labor', 'Undead labor'),
                 ('district_markets_5_10', 'District markets (5-10)'),
                 ('international_trade_center', 'International trade center'),
                 ('merchant_guilds_50_100', 'Merchant guilds (50-100+)'),
                 ('banking_district', 'Banking district'),
                 ('state_granary_complex', 'State granary complex'),
                 ('craft_guilds_100_150', 'Craft guilds (100-150+)'),
                 ('parish_churches_50_100', 'Parish churches (50-100+)'),
                 ('cemetery_network', 'Cemetery network'),
                 ('major_monasteries_5_10', 'Major monasteries (5-10)'),
                 ('great_cathedral', 'Great cathedral'),
                 ('hospital_network', 'Hospital network'),
                 ('housing_3500_households', 'Housing (3500+ households)'),
                 ('advanced_water_infrastructure', 'Advanced water infrastructure'),
                 ('palace_government_complex', 'Palace/government complex'),
                 ('multiple_court_buildings', 'Multiple court buildings'),
                 ('massive_prison', 'Massive prison'),
                 ('great_library', 'Great library'),
                 ('massive_walls_and_fortifications', 'Massive walls and fortifications'),
                 ('multiple_garrisons', 'Multiple garrisons'),
                 ('mages_district', 'Mages'' district'),
                 ('academy_of_magic', 'Academy of magic'),
                 ('planar_embassy', 'Planar embassy'),
                 ('thieves_guild_powerful', 'Thieves'' guild (powerful)'),
                 ('underground_city', 'Underground city'),
                 ('black_market_bazaar', 'Black market bazaar'),
                 ('assassins_guild', 'Assassins'' guild'),
                 ('multiple_theaters', 'Multiple theaters'),
                 ('opera_house', 'Opera house'),
                 ('gambling_district', 'Gambling district'),
                 ('colosseum_arena', 'Colosseum/arena'),
                 ('planar_traders', 'Planar traders'),
                 ('dragon_resident', 'Dragon resident'),
                 ('dream_parlors_high_magic', 'Dream parlors (high magic)'),
                 ('airship_docking_high_magic', 'Airship docking (high magic)'),
                 ('message_network_high_magic', 'Message network (high magic)')) as t(id, name);
$$;
revoke all on function public._catalog_names() from public, anon, authenticated;

-- A house of materialized custom content, by the simulator's own marks (customContentSemanticAuthority.js ::
-- isMaterializedCustomContent).
create or replace function public._custom_house(h jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_typeof(h) = 'object'
     and ((h -> 'isCustom') = 'true'::jsonb or (h -> 'custom') = 'true'::jsonb or (h -> 'source') = '"custom"'::jsonb
          or jsonb_typeof(h -> 'customDefinitionId') = 'string' or jsonb_typeof(h -> 'customDefinitionCategory') = 'string'), false);
$$;
revoke all on function public._custom_house(jsonb) from public, anon, authenticated;


-- The criminal income row's label and sentence over the safety list's labels (each lower case) and the capture share, as the
-- engine writes them (domain/criminalIncome.js :: criminalIncomeFlags, criminalIncomeLabel, criminalIncomeDesc).
create or replace function public._closed_income_words(labels text[], bmc numeric)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
           'source', case when f.g and f.m then 'Criminal Syndicate Revenue'
                          when f.g then 'Thieves'' Guild Revenue'
                          when f.sm then 'Smuggling Network Revenue'
                          when coalesce(bmc >= 20, false) then 'Shadow Economy (untaxed)'
                          else 'Black Market Revenue' end,
           'desc', case when f.g then 'Guild-run fencing, extortion and black-market trade'
                        when f.sm then 'Smuggling, contraband and protection rackets'
                        else 'Untaxed trade, fencing and theft' end
                   || ' bring money in here, '
                   || case when coalesce(cardinality(labels), 0) > 0 then 'but it goes to the criminals who run them and the treasury sees none of it'
                           else 'but none of it reaches the treasury' end || '.')
    from (select exists (select 1 from unnest(labels) as l where position('guild' in l) > 0 or position('thieves' in l) > 0) as g,
                 exists (select 1 from unnest(labels) as l where position('black market' in l) > 0 or position('underground' in l) > 0) as m,
                 exists (select 1 from unnest(labels) as l where position('smuggl' in l) > 0) as sm) as f;
$$;
revoke all on function public._closed_income_words(text[], numeric) from public, anon, authenticated;

-- The two other spellings of a house of crime (safetyProfile.js :: CRIMINAL_INST_LABELS, matched by catalogue id first and by
-- name only where no id is stamped, as institutionClassify.js :: institutionMatchesNativeName): its catalogue name and its
-- label in the safety list, each lower case. Any other house: none.
create or replace function public._crime_house_spellings(h jsonb)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct x.sp), '{}'::text[])
    from (values ('thieves_guild_chapter', 'thieves'' guild chapter', 'thieves'' guild chapter'),
                 ('thieves_guild_powerful', 'thieves'' guild (powerful)', 'thieves'' guild (powerful)'),
                 ('assassins_guild', 'assassins'' guild', 'assassins'' guild'),
                 ('multiple_criminal_factions', 'multiple criminal factions', 'rival gangs'),
                 ('black_market', 'black market', 'black market'),
                 ('black_market_bazaar', 'black market bazaar', 'black market bazaar'),
                 ('smuggling_operation', 'smuggling operation', 'smuggling operation'),
                 ('smuggling_network', 'smuggling network', 'smuggling network'),
                 ('street_gang', 'street gang', 'street gang'),
                 ('front_businesses', 'front businesses', 'front businesses'),
                 ('underground_city', 'underground city', 'underground city'),
                 ('gambling_den', 'gambling den', 'gambling den'),
                 ('gambling_halls', 'gambling halls', 'gambling halls'),
                 ('gambling_district', 'gambling district', 'gambling district'),
                 ('red_light_district', 'red light district', 'red light district')) as t(id, canon, label)
   cross join lateral (values (t.canon), (t.label)) as x(sp)
   where jsonb_typeof(h) = 'object'
     and case when jsonb_typeof(h -> 'catalogId') = 'string' and (h ->> 'catalogId') <> '' then (h ->> 'catalogId') = t.id
              else lower(coalesce(case when jsonb_typeof(h -> 'name') = 'string' then h ->> 'name' end, '')) = t.canon end;
$$;
revoke all on function public._crime_house_spellings(jsonb) from public, anon, authenticated;

-- (EDIT MODE 14, THE CHRONICLE WIDENED) THE ONE GATHERING: every spelling of each house of a record that the cut removes whole (its
-- eye closed and the veil may hide it whole), read by the house cut (_closed_cards_cut) and the chronicle cut (_closed_chronicle_cut)
-- alike, so the two cannot drift. The houses: the record's list of houses (`roster`; a house inside an array inside it, `nested`)
-- and its defence lists (`defense`). The forms: `lname` the name in lower case and `slug` the name (else the label) as a slug, which
-- the house cut withholds; `crime` the catalogue's spellings (_crime_house_spellings); `print` the stored name, the name less a
-- trailing bracket (veilWithheld.js :: nameLessTier) and the id, each also as the event registry prints it (galleryVeil.js ::
-- printedAsTarget: after the last full stop, the first letter raised by an explicit map from a to z, underscores to spaces).
create or replace function public._closed_house_forms(rec jsonb, closed text[])
returns table (home text, form text, t text)
language sql
immutable
set search_path = public, pg_temp
as $$
  with h as (
    select case when jsonb_typeof(i0.v) = 'array' then 'nested' else 'roster' end as home, i.v
      from jsonb_array_elements(case when jsonb_typeof(rec -> 'institutions') = 'array' then rec -> 'institutions' else '[]'::jsonb end) as i0(v)
     cross join lateral jsonb_array_elements(case when jsonb_typeof(i0.v) = 'array' then i0.v else jsonb_build_array(i0.v) end) as i(v)
    union all
    select 'defense', i.v
      from jsonb_each(case when jsonb_typeof(rec #> '{defenseProfile,institutions}') = 'object' then rec #> '{defenseProfile,institutions}' else '{}'::jsonb end) as b
     cross join lateral jsonb_array_elements(case when jsonb_typeof(b.value) = 'array' then b.value else '[]'::jsonb end) as i(v)
    -- (5) (EDIT MODE 16) a house removed from the town, kept for the veil alone, as if it stood
    union all
    select 'gone', i.v
      from jsonb_array_elements(case when jsonb_typeof(rec -> 'goneInstitutions') = 'array' then rec -> 'goneInstitutions' else '[]'::jsonb end) as i(v)
  ), c as (
    select h.home, h.v,
           case when jsonb_typeof(h.v -> 'name') = 'string' then h.v ->> 'name' end as nm,
           case when jsonb_typeof(h.v -> 'label') = 'string' then h.v ->> 'label' end as lb,
           case when jsonb_typeof(h.v -> 'id') = 'string' then h.v ->> 'id' end as id
      from h
     where jsonb_typeof(h.v) = 'object'
       and ('whole:institution:' || coalesce(public._gallery_veil_card_id('institution', h.v), '')) = any(closed)
       and ('institution:' || coalesce(public._gallery_veil_card_id('institution', h.v), '')) = any(closed)
  )
  select c.home, 'lname', lower(btrim(coalesce(c.nm, ''))) from c
  union all
  select c.home, 'slug', lower(btrim(regexp_replace(coalesce(c.nm, c.lb, ''), '[^a-zA-Z0-9]+', '_', 'g'), '_')) from c
  union all
  select c.home, 'crime', x.sp from c cross join lateral unnest(public._crime_house_spellings(c.v)) as x(sp)
  union all
  select c.home, 'print', p.t
    from c
   cross join lateral unnest(array[c.nm, regexp_replace(c.nm, '\s*\([^)]*\)\s*$', ''), c.id]) as b(x)
   cross join lateral (values (regexp_replace(b.x, '^.*\.', ''))) as l(last)
   cross join lateral (values (replace(translate(left(l.last, 1), 'abcdefghijklmnopqrstuvwxyz', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') || substr(l.last, 2), '_', ' '))) as r(pr)
   cross join lateral unnest(array[b.x, btrim(r.pr), regexp_replace(r.pr, '^\s+|\s+$', '', 'g')]) as p(t)
   where b.x is not null;
$$;
revoke all on function public._closed_house_forms(jsonb, text[]) from public, anon, authenticated;

-- Does this house run a chain's pattern (processorMatch.js :: institutionMatchesProcessor)? A stamped house (a catalogue id) by its
-- id alone, where the id is in the pattern's id set; a house of custom content, none; any other by its stored name. WHERE THE SERVER
-- CANNOT TELL IT TAKES AWAY: on the closed side (`closed`), a house runs a pattern also by its stored name and its catalogue
-- spellings, so a closed house the maker renamed, or whose id the migration does not know, still takes its pattern away; on the
-- open side an id the migration does not know runs nothing.
create or replace function public._house_runs(h jsonb, pattern text, closed boolean)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when jsonb_typeof(h) is distinct from 'object' then false
    when case jsonb_typeof(h -> 'catalogId') when 'string' then (h ->> 'catalogId') <> '' when 'number' then (h ->> 'catalogId')::numeric <> 0
              when 'boolean' then (h -> 'catalogId') = 'true'::jsonb when 'object' then true when 'array' then true else false end
      then (jsonb_typeof(h -> 'catalogId') = 'string'
            and exists (select 1 from public._catalog_names() as c where c.id = (h ->> 'catalogId') and public._runs_pattern(c.name, pattern)))
        or (closed and (public._runs_pattern(case when jsonb_typeof(h -> 'name') = 'string' then h ->> 'name' end, pattern)
                        or exists (select 1 from unnest(public._crime_house_spellings(h)) as s(sp) where public._runs_pattern(s.sp, pattern))))
    when public._custom_house(h)
      then closed and public._runs_pattern(case when jsonb_typeof(h -> 'name') = 'string' then h ->> 'name' end, pattern)
    else public._runs_pattern(case when jsonb_typeof(h -> 'name') = 'string' then h ->> 'name' else '' end, pattern)
  end;
$$;
revoke all on function public._house_runs(jsonb, text, boolean) from public, anon, authenticated;

-- The lines the closed houses alone decide (safetyProfile.js), as a town without them reads them, wherever the record holds
-- them: with no thieves' guild left, the guild's lead and its row read "Organized crime", its hook names whoever holds the
-- place, and its own row of crime leaves; with no smuggling house left, a smuggling hook leaves; with no house of crime left
-- open, the survival line is the one with no network.
-- (EDIT TABS 10, the third agreement row of a finding sent by message, cured under the line rule's guarantee) a line stored before
-- its wording changed is cut as the present one is: the former texts come from veilHeldHouseFormerLines.js by the generator
-- (kindLines.mjs --cut), add, never replace; every present and former text holds one of the gate's markers.
create or replace function public._closed_kinds_cut(j jsonb, gone text[], quarter boolean, open_crime boolean)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  guild boolean := 'hasThievesGuild' = any(gone);
  smug boolean := 'hasSmuggling' = any(gone);
  t text;
  lead text := 'The criminals are the government here. The thieves'' guild keeps its own kind of order: ';
  -- the guild's line where a criminal seat governs, and where none does (safetyLineTruth.js :: settleRosterCrimeLines)
  vacuums text[] := array['The thieves'' guild has filled the power vacuum', 'The thieves'' guild keeps its own order where'];
  hooks text[] := array['Someone is looking for a legitimate authority to settle a dispute. The only "authority" here is the guild.', 'Someone approached the party seeking legitimate authority to settle a dispute. The only "authority" here is the guild.', 'Someone approached the party seeking legitimate authority to settle a dispute. The only "authority" here is the local syndicate.'];
  -- the gate's markers, each of a kind's lines holding one (the guard's arm proves it)
  guild_marks text[] := array['The thieves'' guild', 'Organized guild crime', 'here is the guild', 'The thieves'' guild has filled the power vacuum left by absent or failed civil authority. They provide a form of order and extract a price for it.', 'Someone approached the party seeking legitimate authority to settle a dispute. The only '];
  smug_marks text[] := array['smuggl', ' not the normal contraband. Someone wants to know what it is before it arrives.', 'The smuggling network is moving something unusual this week - not the normal contraband. Someone wants to know what it is before it arrives.'];
  net_marks text[] := array['Hunger-driven theft', 'Theft of food, livestock'];
  -- (the chair's message of 20:44 UTC, every form of the line) the forms the engine writes beside a network (safetyProfile.js ::
  -- DESPERATION_THEFT_DESC; safetyLineTruth.js :: THEFT_NETWORK_DESC), each also without its enforcement clause where no force stands
  nets text[] := array['Hunger-driven theft of food, livestock, and stored goods. Enforcement struggles to distinguish survival crime from organised theft.',
                       'Hunger-driven theft of food, livestock, and stored goods.',
                       'Theft of food, livestock, and stored goods by people with too little. Enforcement struggles to distinguish survival crime from organised theft.',
                       'Theft of food, livestock, and stored goods by people with too little.'];
begin
  -- only a part whose text holds such a line is walked
  if not (guild and exists (select 1 from unnest(guild_marks) as m(x) where position(m.x in j::text) > 0)
          or smug and exists (select 1 from unnest(smug_marks) as m(x) where position(lower(m.x) in lower(j::text)) > 0)
          or not open_crime and exists (select 1 from unnest(net_marks) as m(x) where position(m.x in j::text) > 0)) then
    return j;
  end if;
  if jsonb_typeof(j) = 'string' then
    t := j #>> '{}';
    if guild then
      if starts_with(t, lead) then
        return to_jsonb('The criminals are the government here. Organized crime keeps its own kind of order: ' || substr(t, char_length(lead) + 1));
      elsif exists (select 1 from unnest(vacuums) as x(p) where starts_with(t, x.p)) then
        return to_jsonb('Organized crime' || substr(t, char_length('The thieves'' guild') + 1));
      elsif t = any(hooks) then
        return to_jsonb('Someone is looking for a legitimate authority to settle a dispute. The only "authority" here is '
                        || case when quarter then 'whoever holds this quarter' else 'whoever holds this stretch of road' end || '.');
      end if;
    end if;
    return j;
  end if;
  if jsonb_typeof(j) = 'object' then
    if not open_crime and (j ->> 'type') = 'Survival crime' and (j ->> 'desc') = any(nets) then
      j := jsonb_set(j, '{desc}', to_jsonb('Theft driven by economic desperation rather than organization. No criminal infrastructure: just too many people with too little, doing what they must to survive.'::text));
    end if;
    return (select coalesce(jsonb_object_agg(e.key, public._closed_kinds_cut(e.value, gone, quarter, open_crime)), '{}'::jsonb)
              from jsonb_each(j) as e);
  end if;
  if jsonb_typeof(j) = 'array' then
    return (select coalesce(jsonb_agg(public._closed_kinds_cut(x.v, gone, quarter, open_crime) order by x.n), '[]'::jsonb)
              from jsonb_array_elements(j) with ordinality as x(v, n)
             where not (guild and jsonb_typeof(x.v) = 'object' and coalesce(x.v ->> 'type', '') = 'Organized guild crime')
               and not (smug and jsonb_typeof(x.v) = 'string' and (x.v #>> '{}') in (
                 'The smuggling network is moving something unusual this week, not the normal contraband. Someone wants to know what it is before it arrives.',
                 'A smuggler wants one crate moved quietly and will pay well, but will not say what is in it.',
                 'The smugglers have stopped moving their usual goods this week, and nobody can say why.',
                 'A smuggled load went missing on the way in, and the people who paid for it are asking questions.',
                 'The smugglers have gone quiet since the siege closed the roads, and someone wants to know what their last load was.',
                 'The last smuggled load before the siege went missing, and the people who paid for it are asking questions.', 'The smuggling network is moving something unusual this week ' || chr(8212) || ' not the normal contraband. Someone wants to know what it is before it arrives.', 'The smuggling network is moving something unusual this week - not the normal contraband. Someone wants to know what it is before it arrives.')));
  end if;
  return j;
end;
$$;
revoke all on function public._closed_kinds_cut(jsonb, text[], boolean, boolean) from public, anon, authenticated;

-- Every entry of a list, and every field, whose words are one of the given names (any case) leaves, wherever it sits.
create or replace function public._closed_names_cut(j jsonb, names text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  if cardinality(names) = 0 or jsonb_typeof(j) not in ('object', 'array')
     or not exists (select 1 from unnest(names) as i where position(i in lower(j::text)) > 0) then
    return j;
  end if;
  if jsonb_typeof(j) = 'object' then
    return (select coalesce(jsonb_object_agg(e.key, public._closed_names_cut(e.value, names)), '{}'::jsonb)
              from jsonb_each(j) as e
             where not (jsonb_typeof(e.value) = 'string' and lower(e.value #>> '{}') = any(names)));
  end if;
  return (select coalesce(jsonb_agg(public._closed_names_cut(x.v, names) order by x.n), '[]'::jsonb)
            from jsonb_array_elements(j) with ordinality as x(v, n)
           where not (jsonb_typeof(x.v) = 'string' and lower(x.v #>> '{}') = any(names)));
end;
$$;
revoke all on function public._closed_names_cut(jsonb, text[]) from public, anon, authenticated;

-- (E) Every field whose value is one of the given ids leaves its object, and every such entry its list, wherever it sits.
-- Only a part whose text holds one of the ids is walked.
create or replace function public._closed_ids_cut(j jsonb, ids text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
begin
  if cardinality(ids) = 0 or jsonb_typeof(j) not in ('object', 'array')
     or not exists (select 1 from unnest(ids) as i where position(i in j::text) > 0) then
    return j;
  end if;
  if jsonb_typeof(j) = 'object' then
    return (select coalesce(jsonb_object_agg(e.key, public._closed_ids_cut(e.value, ids)), '{}'::jsonb)
              from jsonb_each(j) as e
             where not (jsonb_typeof(e.value) = 'string' and (e.value #>> '{}') = any(ids)));
  end if;
  return (select coalesce(jsonb_agg(public._closed_ids_cut(x.v, ids) order by x.n), '[]'::jsonb)
            from jsonb_array_elements(j) with ordinality as x(v, n)
           where not (jsonb_typeof(x.v) = 'string' and (x.v #>> '{}') = any(ids)));
end;
$$;
revoke all on function public._closed_ids_cut(jsonb, text[]) from public, anon, authenticated;

-- The served list of hides, with every address that names a closed card the served record does not hold taken out, and
-- every person's entry keyed so: no address or key that reaches readers names a card that is not sent.
create or replace function public._closed_addresses_cut(ov jsonb, closed text[], served jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  held text[] := '{}';
  kind text;
  p text[];
  lst jsonb;
  i integer;
begin
  if jsonb_typeof(ov) is distinct from 'object' then
    return ov;
  end if;
  -- (F) every person's entry, closed or not, whose key names no person the read sends (in the served record or the served
  -- frozen page, by the person's own id or by their name) leaves: a key is a name or an id, and it names that person
  ov := ov - array(
    select e.key from jsonb_object_keys(ov) as e(key)
     where left(e.key, 1) <> '$'
       and not exists (
         select 1
           from (values (served), (ov #> '{$veil,snapshot}')) as r(j)
          cross join lateral (
            select v from jsonb_array_elements(case when jsonb_typeof(r.j -> 'npcs') = 'array' then r.j -> 'npcs' else '[]'::jsonb end) as v
            union all
            select m.v from jsonb_array_elements(case when jsonb_typeof(r.j #> '{powerStructure,factions}') = 'array' then r.j #> '{powerStructure,factions}' else '[]'::jsonb end
                                                 || case when jsonb_typeof(r.j -> 'factions') = 'array' then r.j -> 'factions' else '[]'::jsonb end) as f(v)
             cross join lateral jsonb_array_elements(case when jsonb_typeof(f.v -> 'members') = 'array' then f.v -> 'members' else '[]'::jsonb end) as m(v)) as h(c)
          where jsonb_typeof(h.c) = 'object'
            and e.key in (public._gallery_veil_card_id('npc', h.c), public._gallery_veil_card_id('npc', h.c - 'id'))));
  if cardinality(closed) = 0 then
    return ov;
  end if;
  for kind, p in
    select h.kind, h.path from (
      select 'npc' as kind, array['npcs'] as path
      union all select 'npc', array['powerStructure', 'factions', (f.ord - 1)::text, 'members']
        from jsonb_array_elements(case when jsonb_typeof(served #> '{powerStructure,factions}') = 'array' then served #> '{powerStructure,factions}' else '[]'::jsonb end) with ordinality as f(v, ord)
      union all select 'npc', array['factions', (f.ord - 1)::text, 'members']
        from jsonb_array_elements(case when jsonb_typeof(served -> 'factions') = 'array' then served -> 'factions' else '[]'::jsonb end) with ordinality as f(v, ord)
      union all select 'institution', array['institutions']
      union all select 'institution', array['defenseProfile', 'institutions', b.key]
        from jsonb_object_keys(case when jsonb_typeof(served #> '{defenseProfile,institutions}') = 'object' then served #> '{defenseProfile,institutions}' else '{}'::jsonb end) as b(key)
      union all select 'faction', array['powerStructure', 'factions']
      union all select 'faction', array['factions']
      union all select 'event', array['history', 'historicalEvents']
      union all select 'event', array['history', 'eventsTimeline']
      union all select 'tension', array['history', 'currentTensions']
      union all select 'conflict', array['conflicts']
      union all select 'conflict', array['powerStructure', 'conflicts']
      union all select 'relationship', array['relationships']) as h
  loop
    lst := served #> p;
    continue when jsonb_typeof(lst) is distinct from 'array';
    for i in 0 .. jsonb_array_length(lst) - 1 loop
      continue when jsonb_typeof(lst -> i) is distinct from 'object';
      held := held || (kind || ':' || coalesce(public._gallery_veil_card_id(kind, lst -> i), ''));
    end loop;
  end loop;
  -- (D.3) a person's entry keyed by a closed person the served record does not hold
  ov := ov - array(select e.key from jsonb_object_keys(ov) as e(key)
                    where e.key <> '$veil' and ('npc:' || e.key) = any(closed) and not ('npc:' || e.key) = any(held));
  if jsonb_typeof(ov #> '{$veil,deltas}') is distinct from 'array' then
    return ov;
  end if;
  return jsonb_set(ov, '{$veil,deltas}', (
    select coalesce(jsonb_agg(d.v order by d.n), '[]'::jsonb)
      from jsonb_array_elements(ov #> '{$veil,deltas}') with ordinality as d(v, n)
     cross join lateral (
       select split_part(d.v ->> 'address', ':', 2) as kind,
              case when (d.v ->> 'address') like 'card:%'
                   then substr(d.v ->> 'address', char_length('card:' || split_part(d.v ->> 'address', ':', 2) || ':') + 1)
                   when (d.v ->> 'address') like 'field:%'
                   then regexp_replace(substr(d.v ->> 'address', char_length('field:' || split_part(d.v ->> 'address', ':', 2) || ':') + 1), ':[^:]*$', '')
              end as id) as a
     where not (jsonb_typeof(d.v) = 'object' and jsonb_typeof(d.v -> 'address') = 'string' and a.id is not null
                and (a.kind || ':' || a.id) = any(closed) and not (a.kind || ':' || a.id) = any(held))));
end;
$$;
revoke all on function public._closed_addresses_cut(jsonb, text[], jsonb) from public, anon, authenticated;

-- The served record of a laid row, cut once more by the copy's own hides, read at the addresses the page draws: what the
-- press hid is not sent, whatever the joined hides above resolve to (they hold every hide made since, now's after the
-- copy's). `record` is the record the hides are read against (null under the switch's "No", as the reads pass it).
create or replace function public._shared_veil_now(served jsonb, stored jsonb, record jsonb, s public.settlements)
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
    return public._closed_cards_cut(out || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s), (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb);
  end if;
  out := public._gallery_veil_fields(out, stored,
           public._gallery_veil_drawn((s.shared_copy -> 'gallery_member_overrides') #- '{$veil,snapshot}', record, out, null), false);
  -- (F2-B) on a copy pressed under the new rules, placed; (5) (EDIT MODE 16) the gone houses laid for the cut alone
  return public._closed_cards_cut(out || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s), (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb);
end;
$$;
revoke all on function public._shared_veil_now(jsonb, jsonb, jsonb, public.settlements) from public, anon, authenticated;

-- The retiring frozen page a laid row's hides carry (X-24), cut once more by the copy's own hides as the served record is,
-- read at the addresses the page draws. `record` and `served` are what the listed read passes the hides it draws.
create or replace function public._shared_veil_frozen(frozen jsonb, record jsonb, served jsonb, s public.settlements)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
begin
  if jsonb_typeof(frozen) is distinct from 'object'
     or (s.shared_copy -> '$laid') is distinct from 'true'::jsonb
     or jsonb_typeof(s.shared_copy -> 'gallery_member_overrides') is distinct from 'object'
     or (s.gallery_member_overrides #> '{$veil,deltas}') is not distinct from (s.shared_copy #> '{gallery_member_overrides,$veil,deltas}')
     or not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(s.gallery_member_overrides #> '{$veil,deltas}') = 'array'
                                                            then s.gallery_member_overrides #> '{$veil,deltas}' else '[]'::jsonb end) as d(v)
                     where jsonb_typeof(d.v) = 'object' and (d.v -> 'hidden') = 'false'::jsonb) then
    return public._closed_cards_cut(frozen || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s), (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb);
  end if;
  return public._closed_cards_cut(public._gallery_veil_fields(frozen, null,
           public._gallery_veil_drawn((s.shared_copy -> 'gallery_member_overrides') #- '{$veil,snapshot}', record, served, frozen), true)
           || jsonb_build_object('goneInstitutions', public._gone_houses(s)),
           public._closed_cards(s), (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb);
end;
$$;
revoke all on function public._shared_veil_frozen(jsonb, jsonb, jsonb, public.settlements) from public, anon, authenticated;

-- (the chair's ruling S2 (b) of 19:47 UTC) A SECRET SERVED BY ITS OWN EYE while the switch says Yes, on the listed way and the import
-- read alone (never the players' read): a person's secret, and nothing else the switch withholds, is laid into the served person
-- exactly when, at the last press, the person's card was open and the secret's eye was written shown, and that eye has not been closed
-- since (the laid row's joined hides read it shown) and the card is open now. The words are read from the masked source 217 (15)
-- reads for a revealed person. Every cut after it (the copy's own hides, the closed cards and houses) runs over the result. On the
-- import read a person whose entry withholds import takes none.
create or replace function public._secrets_by_eye(served jsonb, stored jsonb, s public.settlements, for_import boolean)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  shown text[];
  closed text[];
  src jsonb;
begin
  if s.gallery_share_dm is true or (s.shared_copy -> '$laid') is distinct from 'true'::jsonb
     or jsonb_typeof(served -> 'npcs') is distinct from 'array' then
    return served;
  end if;
  -- the keys whose secret's eye reads shown both in the copy and in the hides as they stand now (closed in either wins); (S3 (iii))
  -- under a copy a press took, an entry's old reveal is the eye's other spelling, read where no writing of the eye stands
  shown := array(select unnest(public._secret_shown_keys(s.shared_copy -> 'gallery_member_overrides', (s.shared_copy -> 'before_225') is distinct from 'true'::jsonb))
                 intersect
                 select unnest(public._secret_shown_keys(coalesce(s.shared_copy -> '$now_overrides', s.gallery_member_overrides), (s.shared_copy -> 'before_225') is distinct from 'true'::jsonb)));
  if cardinality(shown) = 0 then
    return served;
  end if;
  closed := public._closed_cards(s);
  src := public._gallery_dm_full_unseen(stored);
  return jsonb_set(served, '{npcs}', (
    select coalesce(jsonb_agg(
             case when jsonb_typeof(t.v) = 'object' and k.key = any(shown) and not ('npc:' || k.key) = any(closed)
                       and not (for_import and (s.gallery_member_overrides #> array[k.key, 'allowImport']) is not distinct from 'false'::jsonb)
                       and jsonb_typeof(sec.v) in ('string', 'object') -- as the source holds it (the chair's find of 22:01 UTC)
                  then t.v || jsonb_build_object('secret', sec.v) else t.v end order by t.n), '[]'::jsonb)
      from jsonb_array_elements(served -> 'npcs') with ordinality as t(v, n)
     cross join lateral (select public._gallery_veil_card_id('npc', t.v) as key) as k
     left join lateral (select public._gallery_bare_user_edits(e, true) -> 'secret' as v
                          from jsonb_array_elements(case when jsonb_typeof(src -> 'npcs') = 'array' then src -> 'npcs' else '[]'::jsonb end) as e
                         where jsonb_typeof(e) = 'object' and public._gallery_veil_card_id('npc', e) = k.key
                         limit 1) as sec on true));
end;
$$;
revoke all on function public._secrets_by_eye(jsonb, jsonb, public.settlements, boolean) from public, anon, authenticated;

-- (K6-S) A record's people by key, as the veil keys them (_gallery_veil_card_id), each with its name (null where it has none);
-- the first person of a key holds it.
create or replace function public._people_by_key(rec jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_object_agg(z.k, z.nm), '{}'::jsonb)
    from (select distinct on (k) public._gallery_veil_card_id('npc', p) as k,
                 case when jsonb_typeof(p -> 'name') = 'string' then p -> 'name' else 'null'::jsonb end as nm
            from jsonb_array_elements(case when jsonb_typeof(rec -> 'npcs') = 'array' then rec -> 'npcs' else '[]'::jsonb end) with ordinality as t(p, n)
           where jsonb_typeof(p) = 'object'
           order by k, n) as z
   where z.k is not null;
$$;
revoke all on function public._people_by_key(jsonb) from public, anon, authenticated;

-- (K6-S, the chair's ruling of 21:32 UTC) When a write moves a town's people to other keys, the overrides after it, so that:
-- G1 A SHOWING NEVER PASSES: a secret shown at a key (either spelling, S3 (v)) stands only where the person at that key bears the
--    same name before and after, or where the overrides before held a showing on a person of that name at another key (a kept
--    person who moved, carried by the page); else that one writing is taken out (the secret then follows the switch).
-- G2 A HIDDEN PERSON STAYS HIDDEN: a person hidden before (as the veil reads the overrides) who sits at another key after, and no
--    longer at its own, is hidden there after. A person at the same key is not touched: an opening by the maker stays the maker's.
-- Read through the veil's reader and written through its writer, as one eye is (_eye_after).
create or replace function public._people_kept(old_rec jsonb, new_rec jsonb, old_ov jsonb, new_ov jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  po jsonb := public._people_by_key(old_rec);
  pn jsonb := public._people_by_key(new_rec);
  was text[] := public._secret_shown_keys(old_ov, true);
  out jsonb := new_ov;
  bad text[];
  ds jsonb;
  add jsonb := '[]'::jsonb;
  k text;
begin
  if po = pn then
    return new_ov;
  end if;
  -- G1: the keys whose showing does not stand
  select coalesce(array_agg(x.k), '{}'::text[]) into bad
    from (select unnest(public._secret_shown_keys(new_ov, false)) as k
          union
          select e.key from jsonb_each(case when jsonb_typeof(new_ov) = 'object' then new_ov else '{}'::jsonb end) as e
           where e.key <> '$veil' and jsonb_typeof(e.value) = 'object' and (e.value -> 'revealDm') is not null
             and (e.value -> 'revealDm') <> 'false'::jsonb) as x
   where not (pn ? x.k
              and ((po ? x.k and (po -> x.k) = (pn -> x.k))
                   or exists (select 1 from unnest(was) as j(k) where j.k <> x.k and po ? j.k and (po -> j.k) = (pn -> x.k))));
  if cardinality(bad) > 0 then
    foreach k in array bad loop
      if jsonb_typeof(out -> k) = 'object' and (out -> k -> 'revealDm') is not null and (out -> k -> 'revealDm') <> 'false'::jsonb then
        out := case when ((out -> k) - 'revealDm') = '{}'::jsonb then out - k else jsonb_set(out, array[k], (out -> k) - 'revealDm') end;
      end if;
    end loop;
    if exists (select 1 from unnest(public._secret_shown_keys(out, false)) as b(k) where b.k = any(bad)) then
      ds := (select coalesce(jsonb_agg(d order by n), '[]'::jsonb) from jsonb_array_elements(public._veil_clamp(public._veil_read(out))) with ordinality as t(d, n)
              where not ((d ->> 'address') = any(array(select 'field:npc:' || b || ':secret' from unnest(bad) as b))));
      out := public._veil_write(out, ds);
    end if;
  end if;
  -- G2: a person hidden before, now at another key and not at its own. (the chair's word of 00:19 UTC, A2) a member's entry that
  -- hides the person is a hide on every row, marked by the veil or not
  select coalesce(jsonb_agg(distinct m.key), '[]'::jsonb) into add
    from (select substr(d ->> 'address', char_length('card:npc:') + 1) as k
            from (select distinct on (d ->> 'address') d
                    from jsonb_array_elements(public._veil_read(old_ov)) with ordinality as t(d, n)
                   where (d ->> 'address') ~ '^card:npc:.+$'
                   order by d ->> 'address', n desc) as l
           where (d -> 'hidden') = 'true'::jsonb
          union
          select e.key from jsonb_each(case when jsonb_typeof(old_ov) = 'object' then old_ov else '{}'::jsonb end) as e
           where e.key <> '$veil' and jsonb_typeof(e.value) = 'object' and (e.value -> 'revealDm') = 'false'::jsonb) as h
    cross join jsonb_each(pn) as m
   where po ? h.k and jsonb_typeof(po -> h.k) = 'string'
     and not (pn ? h.k and (pn -> h.k) = (po -> h.k))
     and m.key <> h.k and m.value = (po -> h.k)
     and not coalesce(jsonb_typeof(out -> m.key) = 'object' and (out -> m.key -> 'revealDm') = 'false'::jsonb, false)
     and not coalesce((select (d -> 'hidden') = 'true'::jsonb from jsonb_array_elements(public._veil_read(out)) with ordinality as t(d, n)
                        where d ->> 'address' = 'card:npc:' || m.key order by n desc limit 1), false);
  if jsonb_array_length(add) > 0 then
    if jsonb_typeof(out) = 'object' and jsonb_typeof(out -> '$veil') = 'object' then
      out := public._veil_write(out, public._veil_clamp(public._veil_read(out))
                                     || (select jsonb_agg(jsonb_build_object('address', 'card:npc:' || (x #>> '{}'), 'hidden', true)) from jsonb_array_elements(add) as x));
    else
      -- a row the veil never marked: the hide carried in the entry's own spelling, and no reserved key written
      for k in select x #>> '{}' from jsonb_array_elements(add) as x loop
        out := coalesce(case when jsonb_typeof(out) = 'object' then out end, '{}'::jsonb)
               || jsonb_build_object(k, coalesce(case when jsonb_typeof(out -> k) = 'object' then out -> k end, '{}'::jsonb) || '{"revealDm": false}'::jsonb);
      end loop;
    end if;
  end if;
  return out;
end;
$$;
revoke all on function public._people_kept(jsonb, jsonb, jsonb, jsonb) from public, anon, authenticated;

-- (K6-S) The two rules before every write of a row, for the client's roles, on an update. A trigger of its own beside the guard,
-- running as its owner as the edits' check does (it reads through helpers no writer may call), named to run before the guard so a
-- share that begins copies what it leaves. An eye moved by set_dossier_eye changes no person, so it is not touched.
create or replace function public._dossier_people_kept()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'UPDATE' and current_setting('role', true) in ('anon', 'authenticated')
     and new.data is distinct from old.data then
    new.gallery_member_overrides := public._people_kept(old.data, new.data, old.gallery_member_overrides, new.gallery_member_overrides);
  end if;
  return new;
end;
$$;
revoke all on function public._dossier_people_kept() from public, anon, authenticated;

drop trigger if exists trg_dossier_carry_people on public.settlements;
create trigger trg_dossier_carry_people
  before update on public.settlements
  for each row execute function public._dossier_people_kept();


-- ── 4. the press: Update shared page (and the first Share) ───────────────────────────────────────────
-- THE PRESS OPENS NOTHING (the chair's message of 17:12 UTC on 2026-12-18): the press writes the retiring frozen page (X-24:
-- its mode, its time and its copy) away from the maker's hides in its own write, and keeps every hide; the copy it takes holds
-- none. Only an eye's own press and the switch's own press change what is hidden.
create or replace function public._without_frozen_page(ov jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(ov -> '$veil') = 'object'
              then jsonb_set(ov, '{$veil}', (ov -> '$veil') - 'snapshot' - 'at' - 'mode')
              else coalesce(ov, '{}'::jsonb) end;
$$;
revoke all on function public._without_frozen_page(jsonb) from public, anon, authenticated;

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
     set gallery_member_overrides = public._without_frozen_page(s.gallery_member_overrides),
         shared_copy = jsonb_build_object(
           'data', s.data,
           'ai_data', s.ai_data,
           'gallery_share_narrated', coalesce(s.gallery_share_narrated, false),
           'gallery_share_dm', coalesce(s.gallery_share_dm, false),
           'gallery_member_overrides', public._without_frozen_page(s.gallery_member_overrides),
           'campaign_state', case when s.campaign_state ? 'eventLog'
                                  then jsonb_build_object('eventLog', s.campaign_state -> 'eventLog') end,
           'dossier_edits', s.dossier_edits,
           -- the Sharing fields (Y-7 point 6): readers see them as they stood at the press
           'gallery_title', s.gallery_title,
           'gallery_summary', s.gallery_summary,
           'gallery_description', s.gallery_description,
           'gallery_image_url', s.gallery_image_url,
           'gallery_image_alt', s.gallery_image_alt,
           'gallery_tags', to_jsonb(s.gallery_tags),
           -- (B1, EDIT MODE 10) the positive mark of a copy taken under the new rules: only a press or a share that begins writes it
           'pressed', true),
         shared_at = stamp
   where s.id = target_id and s.user_id = auth.uid()
     and (s.is_public or s.unlisted_slug is not null)
     and s.admin_deleted_at is null
     and s.access_state = 'active'; -- a locked town is read-only until it is active again (102)
  if not found then raise exception 'Not found, not shared or not owned by caller'; end if;
  return stamp;
end;
$$;
revoke all on function public.update_shared_page(uuid) from public, anon;
grant execute on function public.update_shared_page(uuid) to authenticated;

-- ── 4a. THE PREVIEW (the chair's message of 16:16 UTC on 2026-12-18, S1): for the maker alone, exactly what a reader on the
-- given way ('gallery', the Gallery's page; 'link', the private link's page) would be sent if the maker pressed now, and
-- nothing more. It shares (where the town is not shared that way) and presses inside a subtransaction, reads as a reader
-- reads, and undoes every write before it returns: it writes nothing and moves no stamp. A never-shared town previews its
-- first share.
create or replace function public.preview_shared_page(target_id uuid, way text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  out jsonb;
  slug text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then raise exception 'account is not active'; end if;
  if way is null or way not in ('gallery', 'link') then raise exception 'The way is gallery or link' using errcode = '22023'; end if;
  perform 1 from public.settlements where id = target_id and user_id = auth.uid() and admin_deleted_at is null;
  if not found then raise exception 'Not found or not owned by caller'; end if;
  begin
    if way = 'gallery' then
      update public.settlements
         set is_public = true,
             public_slug = coalesce(public_slug, 'preview-' || replace(id::text, '-', '')),
             parked_unlisted_slug = coalesce(unlisted_slug, parked_unlisted_slug),
             unlisted_slug = null,
             visibility = 'public',
             access_state = 'active' -- a locked town still previews (it is read-only, not hidden from its maker); undone below
       where id = target_id
      returning public_slug into slug;
      perform public.update_shared_page(target_id);
      select to_jsonb(d) into out from public.get_gallery_dossier(slug) as d;
    else
      update public.settlements
         set is_public = false,
             visibility = 'unlisted',
             unlisted_slug = coalesce(unlisted_slug, parked_unlisted_slug, 'preview-' || replace(id::text, '-', '')),
             parked_unlisted_slug = null,
             access_state = 'active' -- as above; undone below
       where id = target_id
      returning unlisted_slug into slug;
      perform public.update_shared_page(target_id);
      -- a reader is not the maker
      out := public.get_unlisted_dossier(slug) || '{"is_owner": false}'::jsonb;
    end if;
    raise exception 'the preview is undone' using errcode = 'PV225';
  exception when sqlstate 'PV225' then
    null;
  end;
  return out;
end;
$$;
revoke all on function public.preview_shared_page(uuid, text) from public, anon;
grant execute on function public.preview_shared_page(uuid, text) to authenticated;

-- ── 4b. THE STATUS (the chair's messages of 16:16 and 17:12 UTC on 2026-12-18, S2): for the maker alone.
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
    from (select e.v as e, e.n as o
            from jsonb_array_elements(coalesce(r.dossier_edits, '[]'::jsonb)) with ordinality as e(v, n)
           where not exists (select 1 from jsonb_array_elements(coalesce(r.shared_copy -> 'dossier_edits', '[]'::jsonb)) as c(v) where c.v = e.v)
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

-- ── 5. the listed read: 223's body, through the copy, and the served edits ──────────────────────────────────────
drop function if exists public.get_gallery_dossier(text);

create function public.get_gallery_dossier(dossier_slug text)
returns table (
  id uuid,
  public_slug text,
  name text,
  tier text,
  data jsonb,
  published_at timestamptz,
  updated_at timestamptz,
  view_count integer,
  is_curated boolean,
  gallery_description text,
  gallery_image_url text,
  gallery_image_alt text,
  gallery_tags text[],
  gallery_share_dm boolean,
  gallery_importable boolean,
  gallery_member_overrides jsonb,
  population integer,
  terrain text,
  government_type text,
  magic_level text,
  stability text,
  primary_resource text,
  threat_level text,
  net_votes integer,
  comment_count integer,
  chronicle jsonb,
  author_name text,
  aliveness integer,
  maker_name text,
  maker_avatar text,
  pressed boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    r.id,
    r.public_slug,
    r.name,
    r.tier,
    fin.data,
    r.published_at,
    r.updated_at,
    r.view_count,
    r.is_curated,
    r.gallery_description,
    r.gallery_image_url,
    r.gallery_image_alt,
    r.gallery_tags,
    s.gallery_share_dm,
    s.gallery_importable,
    -- 217 (10): each address of a maker's hide names a card the page draws, or leaves the served copy (the one rule)
    -- 225 (E1 card by card): no address that reaches readers names a closed card that is not sent
    public._closed_addresses_cut(public._gallery_unseen_veil_addresses(fin.ov, case when s.gallery_share_dm then null else base.j end, fin.data),
      public._closed_cards(s), fin.data),
    r.population,
    r.terrain,
    r.government_type,
    r.magic_level,
    r.stability,
    r.primary_resource,
    r.threat_level,
    r.net_votes,
    r.comment_count,
    -- 225 (EDIT MODE 13; EDIT MODE 14, THE CHRONICLE WIDENED): the chronicle drops each line naming a house the cut removes, over the
    -- served record and the narrated copy where the share is narrated
    public._closed_chronicle_cut(public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', case when s.gallery_share_dm then null else base.j end),
      jsonb_build_array(s.data, base.j), public._closed_cards(s)) as chronicle,
    ap.external_name as author_name,
    r.aliveness,
    -- 220: the maker's public name, only when the maker has opted in to a public identity; only the public name
    case when ap.public_identity_opt_in is true then nullif(btrim(ap.external_name), '') end as maker_name,
    -- 223: the maker's picture, only when the maker opted in and the stored address is a picture the maker uploaded on the
    -- Account page: a Supabase storage address of the avatars bucket, under the maker's OWN key, a content-named master. Only
    -- the object's name is served (the key and the file); a visitor's page builds the address from its own project.
    case when ap.public_identity_opt_in is true
          and ap.avatar_url ~ ('^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/avatars/'
                               || ap.avatar_key::text || '/[0-9a-f]{16}\.webp$')
         then ap.avatar_key::text || '/' || substring(ap.avatar_url from '([0-9a-f]{16}\.webp)$') end as maker_avatar,
    -- (B1, EDIT MODE 10) whether the copy served was taken under the new rules (a press, or a share that began); false for a copy from before
    (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb as pressed
  from public.settlements s0
  cross join lateral public._shared_row(s0) s
  join public._gallery_public_tile_rows() r on r.id = s.id
  left join public.profiles ap on ap.id = s.user_id
  cross join lateral (
    select case
      when s.gallery_share_narrated
        and s.ai_data is not null
        and jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object'
      -- 217 (12): a narrated copy taken before the hide is read with the stored town's hidden powers marked
      then case when s.gallery_share_dm then s.ai_data -> 'aiSettlement'
                else public._gallery_unseen_powers(s.ai_data -> 'aiSettlement', s.data) end
      else s.data
    end as j
    -- 217 (15): the share is not Reveal DM and an entry of the maker's carries a reveal
    , (s.gallery_share_dm is not true and jsonb_typeof(s.gallery_member_overrides) = 'object'
       and exists (select 1 from jsonb_each(s.gallery_member_overrides) as e(k, v)
                    where jsonb_typeof(e.v) = 'object' and e.v -> 'revealDm' is not null
                      and e.v -> 'revealDm' <> 'false'::jsonb)) as reveals
  ) base
  -- 217 (11): the served record and the served overrides, each read once (the record as 216 serves it)
  cross join lateral (
    select public._gallery_apply_member_overrides(
             case when s.gallery_share_dm then public._gallery_dm_full_json(base.j) else public._gallery_sanitize_public_json(base.j) end,
             -- 217 (15): a revealed person's source masked (not under Reveal DM, and only where an entry carries a reveal)
             case when base.reveals then public._gallery_dm_full_unseen(base.j) else public._gallery_dm_full_json(base.j) end,
             s.gallery_member_overrides, s.gallery_share_dm, s.gallery_importable, false
           ) as data,
           -- 217 (12): a share's frozen copy is read with the town's hidden powers marked (not under Reveal DM)
           case when base.reveals and jsonb_typeof(s.gallery_member_overrides #> '{$veil,snapshot}') = 'object'
                -- 217 (15): 204's public read of the frozen copy, its revealed person's source masked
                then (select jsonb_set(m.o, '{$veil,snapshot}', public._gallery_apply_member_overrides(
                               public._gallery_sanitize_public_json(m.o #> '{$veil,snapshot}'),
                               public._gallery_dm_full_unseen(m.o #> '{$veil,snapshot}'),
                               m.o, false, false, false))
                        from (select jsonb_set(s.gallery_member_overrides, '{$veil,snapshot}',
                                       public._gallery_unseen_powers(s.gallery_member_overrides #> '{$veil,snapshot}', base.j)) as o
                               offset 0) as m) -- a fence: the marked copy read once
                else public._gallery_public_member_overrides(
             case when s.gallery_share_dm is not true and jsonb_typeof(s.gallery_member_overrides #> '{$veil,snapshot}') = 'object'
                  then jsonb_set(s.gallery_member_overrides, '{$veil,snapshot}',
                         public._gallery_unseen_powers(s.gallery_member_overrides #> '{$veil,snapshot}', base.j))
                  else s.gallery_member_overrides end,
             s.gallery_share_dm) end as ov
    -- 217 (L, SERVER-VEIL 16): a fence, so the served record is computed once per read though two columns read it
    offset 0
  ) srv
  -- 217 (18; SERVER-VEIL 24, D2): the maker's hides at the addresses the page reads them by, read once
  cross join lateral (
    select public._gallery_veil_drawn(s.gallery_member_overrides, case when s.gallery_share_dm then null else base.j end,
             srv.data, srv.ov #> '{$veil,snapshot}') as o
    offset 0
  ) hides
  -- 217 (17; SERVER-VEIL 21, C17): a field the maker hid leaves the served record and a share's frozen copy, on every card
  -- kind, as the page withholds it
  cross join lateral (
    -- 225: what the copy's hides or the hides as they stand now hide is not sent (protective changes act at once)
    -- 225 (S2 (b)): a secret served by its own eye while the switch says Yes
    select public._shared_veil_now(public._secrets_by_eye(public._gallery_veil_fields(srv.data, base.j, hides.o, false), base.j, s, false), base.j,
             case when s.gallery_share_dm then null else base.j end, s) as data,
           case when jsonb_typeof(srv.ov #> '{$veil,snapshot}') = 'object'
                -- a frozen copy is read by its own keys, never by a list's position
                then jsonb_set(srv.ov, '{$veil,snapshot}', public._shared_veil_frozen(
                       public._gallery_veil_fields(srv.ov #> '{$veil,snapshot}', null, hides.o, true),
                       case when s.gallery_share_dm then null else base.j end, srv.data, s)) -- 225: the copy's own hides once more
                else srv.ov end as ov
    offset 0
  ) fin
  where s.public_slug = dossier_slug
    and s.is_public = true
    and s0.public_slug = dossier_slug and s0.is_public -- 225 (3b): the row's own columns beside the laid ones, so a read of one row computes one row
    and s0.shared_copy is not null -- 225: nothing is served before the first press
  limit 1;
$$;

revoke execute on function public.get_gallery_dossier(text) from public;
grant execute on function public.get_gallery_dossier(text) to authenticated, anon;

-- ── 6. the players' read: 217's served record and 215's read, through the copy, and the served edits ──────────────
create or replace function public._party_link_served(s public.settlements)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    -- R8 (the re-review of 2026-11-10): nothing but what HIDES travels. A gallery export in
    -- snapshot mode stores its frozen public copy at $veil.snapshot, and with Reveal DM (or a
    -- revealDm member) that copy is the DM projection; it never leaves on the link. 215: nor do the
    -- copy's time and the gallery page's mode ($veil.at, $veil.mode): the link always serves the
    -- saved row, and its page reads neither.
    -- 217 (10): each address of a maker's hide names a card the page draws, or leaves the served copy (the one rule)
    -- 225 (E1 card by card): no address that reaches readers names a closed card that is not sent
    'gallery_member_overrides', public._closed_addresses_cut(public._gallery_unseen_veil_addresses(
      s.gallery_member_overrides #- '{$veil,snapshot}' #- '{$veil,at}' #- '{$veil,mode}', base.j, fin.j), public._closed_cards(s), fin.j),
    'dossier', fin.j
  )
  from (
    select case
      when s.gallery_share_narrated
        and s.ai_data is not null
        and jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object'
      -- 217 (12): a narrated copy taken before the hide is read with the stored town's hidden powers marked
      then public._gallery_unseen_powers(s.ai_data -> 'aiSettlement', s.data)
      else s.data
    end as j
  ) base
  -- R12 (the re-review of 2026-11-10): the sanitizer runs ONCE per read on the whole document;
  -- its result is both the splice's base and its only source.
  cross join lateral (select public._gallery_sanitize_public_json(base.j) as j) pub
  -- 217 (11): the dossier served, read once
  cross join lateral (select public._gallery_apply_member_overrides(
      pub.j, pub.j,
      s.gallery_member_overrides, false, s.gallery_importable, false
    ) as j offset 0) page -- (SERVER-VEIL 25, F8) a fence: the served record computed once a read, though read twice below
  -- 217 (16; SERVER-VEIL 20, R4): a hide of an event without an id or a name leaves the served record as absent
  -- 225: what the copy's hides or the hides as they stand now hide is not sent (protective changes act at once)
  cross join lateral (select public._shared_veil_now(public._gallery_veil_fields(page.j, base.j,
      public._gallery_veil_drawn(s.gallery_member_overrides, base.j, page.j, null), false), base.j, base.j, s) as j
    offset 0) fin; -- (17); (18; SERVER-VEIL 24, D2); (SERVER-VEIL 26, G3) a fence: the veil's work done once a read, though read twice above
$$;
revoke all on function public._party_link_served(public.settlements) from public, anon, authenticated;

create or replace function public.get_unlisted_dossier(p_slug text)
returns jsonb
language sql stable security definer set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'id', s.id,
    'name', s.name,
    'tier', s.tier,
    'slug', s.unlisted_slug,
    'unlisted', true,
    'author_name', ap.external_name,
    'is_owner', coalesce(s.user_id = auth.uid(), false),
    'gallery_share_dm', false,
    -- 215: whether the game master has turned "Update open pages live" on (the page polls only then).
    'live', s.party_live,
    -- (B1, EDIT MODE 10) whether the copy served was taken under the new rules (a press, or a share that began); false for a copy from before
    'pressed', (s.shared_copy -> 'pressed') is not distinct from 'true'::jsonb
  ) || public._party_link_served(s)
  from public.settlements s0
  cross join lateral public._shared_row(s0) s
  left join public.profiles ap on ap.id = s.user_id
  where s.unlisted_slug = p_slug
    and s0.unlisted_slug = p_slug -- 225 (3b): the row's own column beside the laid one, so a read of one row computes one row
    and s0.shared_copy is not null -- 225: nothing is served before the first press
  limit 1;
$$;

-- ── 7. the players' stamp: 215's writer, moved by a save as before, by a press and by a hide ──────────────────────────────────────
create or replace function public._party_live_stamp()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_move boolean := false;
begin
  if not new.party_live or new.unlisted_slug is null then
    delete from public.settlement_party_live where settlement_id = new.id;
    return null;
  end if;
  if tg_op = 'INSERT'
     or not old.party_live
     or old.unlisted_slug is distinct from new.unlisted_slug
     or old.name is distinct from new.name
     or old.tier is distinct from new.tier
     or old.user_id is distinct from new.user_id
     or not exists (select 1 from public.settlement_party_live where settlement_id = new.id) then
    v_move := true;
  elsif old.data is distinct from new.data
     or old.ai_data is distinct from new.ai_data
     or old.gallery_member_overrides is distinct from new.gallery_member_overrides
     or old.gallery_share_narrated is distinct from new.gallery_share_narrated
     or old.gallery_importable is distinct from new.gallery_importable then
    -- outside the bounds (6), on what the link would serve from OLD or NEW, nothing is compared and the stamp stays
    if public._party_live_within_bounds(public._party_live_base(old))
       and public._party_live_within_bounds(public._party_live_base(new)) then
      begin
        -- both by the chain as it stands, in this statement: nothing stored to go stale
        v_move := public._party_link_served(old) is distinct from public._party_link_served(new);
      exception when others then
        v_move := false; -- a caught error leaves the stamp; the save goes on
      end;
    end if;
  end if;
  -- 225: what the link serves is the copy, which a press writes, cut by the hides as they stand, which act at once: at a
  -- press or a hide, the copy laid over OLD and over NEW is compared. Outside the bounds, on what the link serves from OLD
  -- or NEW, nothing is compared.
  if not v_move and tg_op = 'UPDATE' and old.party_live and old.unlisted_slug is not distinct from new.unlisted_slug
     and (old.shared_copy is distinct from new.shared_copy or old.gallery_member_overrides is distinct from new.gallery_member_overrides)
     and public._party_live_within_bounds(public._party_live_base(public._shared_row(old)))
     and public._party_live_within_bounds(public._party_live_base(public._shared_row(new))) then
    begin
      v_move := public._party_link_served(public._shared_row(old)) is distinct from public._party_link_served(public._shared_row(new));
    exception when others then
      v_move := false; -- a caught error leaves the stamp; the press goes on
    end;
  end if;
  if v_move then
    insert into public.settlement_party_live as pl (settlement_id, version)
      values (new.id, gen_random_uuid())
    on conflict (settlement_id) do update set version = excluded.version;
  end if;
  return null;
end;
$$;
revoke all on function public._party_live_stamp() from public, anon, authenticated;

-- ── 8. the import read: 217's body, through the copy ──────────────────────────────────────────────────────────
create or replace function public.import_gallery_dossier(dossier_slug text)
returns table (
  id uuid,
  name text,
  tier text,
  data jsonb
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select
    s.id,
    s.name,
    s.tier,
    -- 225: what the copy's hides or the hides as they stand now hide is not sent (protective changes act at once)
    -- 225 (S2 (b)): a secret served by its own eye while the switch says Yes
    public._shared_veil_now(public._secrets_by_eye(public._gallery_veil_fields(imp.j, base.j,
      -- 217 (18; SERVER-VEIL 24, D2): the maker's hides at the addresses the page reads them by
      public._gallery_veil_drawn(s.gallery_member_overrides, case when s.gallery_share_dm then null else base.j end, imp.j, null),
      false), base.j, s, true), base.j, case when s.gallery_share_dm then null else base.j end, s) as data -- 217 (17): a field the maker hid leaves, as the page withholds it
  from public.settlements s0
  cross join lateral public._shared_row(s0) s
  cross join lateral (
    select case
      when s.gallery_share_narrated
        and s.ai_data is not null
        and jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object'
      -- 217 (14): a narrated copy taken before the hide is read with the stored town's hidden powers marked (12)
      then case when s.gallery_share_dm then s.ai_data -> 'aiSettlement'
                else public._gallery_unseen_powers(s.ai_data -> 'aiSettlement', s.data) end
      else s.data
    end as j
    -- 217 (15): the share is not Reveal DM and an entry of the maker's carries a reveal
    , (s.gallery_share_dm is not true and jsonb_typeof(s.gallery_member_overrides) = 'object'
       and exists (select 1 from jsonb_each(s.gallery_member_overrides) as e(k, v)
                    where jsonb_typeof(e.v) = 'object' and e.v -> 'revealDm' is not null
                      and e.v -> 'revealDm' <> 'false'::jsonb)) as reveals
  ) base
  -- the copy the import serves, read once (131's, with 217 (15))
  cross join lateral (
    select public._gallery_apply_member_overrides(
      case when s.gallery_share_dm then public._gallery_dm_full_json(base.j) else public._gallery_sanitize_public_json(base.j) end,
      -- 217 (15): a revealed person's source masked (not under Reveal DM, and only where an entry carries a reveal)
      case when base.reveals then public._gallery_dm_full_unseen(base.j) else public._gallery_dm_full_json(base.j) end,
      s.gallery_member_overrides, s.gallery_share_dm, s.gallery_importable, true
    ) as j
    offset 0
  ) imp
  where s.public_slug = dossier_slug
    and s.is_public = true
    and s.gallery_importable = true
    and s0.public_slug = dossier_slug and s0.is_public -- 225 (3b): the row's own columns beside the laid ones, so a read of one row computes one row
    and s0.shared_copy is not null -- 225: nothing is served before the first press
    and auth.uid() is not null
    -- ── mig 120: IMPORT is premium (server-authoritative). Free/anon → 0 rows. ──
    and public.current_user_has_premium_access()
  limit 1;
$$;

-- ── 9. the tiles: 217's body, through the copy ────────────────────────────────────────────────────────────────
create or replace function public._gallery_public_tile_rows()
returns table (
  id uuid,
  public_slug text,
  name text,
  tier text,
  published_at timestamptz,
  updated_at timestamptz,
  view_count integer,
  is_curated boolean,
  gallery_description text,
  gallery_image_url text,
  gallery_image_alt text,
  gallery_tags text[],
  population integer,
  terrain text,
  government_type text,
  magic_level text,
  stability text,
  primary_resource text,
  threat_level text,
  culture text,
  prosperity text,
  primary_deity text,
  at_war boolean,
  net_votes integer,
  comment_count integer,
  owner_id uuid,
  importable boolean,
  aliveness integer,
  reactions jsonb
)
-- SERVER-VEIL 6 (L): it runs with its caller's rights and carries no SET clause, so the planner inlines this body into the
-- reader's own query: a reader that reads one row (the dossier) computes and masks that row alone, and a reader that keeps a
-- page computes the rows its own plan keeps. Every name it reads is schema-qualified or built in; no client role executes it
-- (the revoke below): it runs only inside the gallery's readers that run with their owner's rights, as their owner, as before.
language sql
stable
as $$
  select
    s0.id as id, -- 225 (3b): the row's own id, which a reader's join reaches by its index
    s.public_slug,
    -- 148: the sharer's display title (147), falling back to the settlement
    -- name: the ONE fallback chokepoint for every gallery surface.
    coalesce(nullif(btrim(s.gallery_title), ''), s.name) as name,
    s.tier,
    s.published_at,
    coalesce(s.gallery_updated_at, s.updated_at, s.published_at) as updated_at,
    s.view_count,
    s.is_curated,
    s.gallery_description,
    s.gallery_image_url,
    s.gallery_image_alt,
    s.gallery_tags,
    case
      when (s.data->>'population') ~ '^[0-9]+$' then (s.data->>'population')::integer
      else null
    end as population,
    case when cardinality(hn.names) = 0 then col.terrain else public._gallery_mask_text(col.terrain, hn.names) end as terrain,
    case when cardinality(hn.names) = 0 then col.government_type else public._gallery_mask_text(col.government_type, hn.names) end as government_type,
    case when cardinality(hn.names) = 0 then col.magic_level else public._gallery_mask_text(col.magic_level, hn.names) end as magic_level,
    case when cardinality(hn.names) = 0 then col.stability else public._gallery_mask_text(col.stability, hn.names) end as stability,
    case when cardinality(hn.names) = 0 then col.primary_resource else public._gallery_mask_text(col.primary_resource, hn.names) end as primary_resource,
    case when cardinality(hn.names) = 0 then col.threat_level else public._gallery_mask_text(col.threat_level, hn.names) end as threat_level,
    case when cardinality(hn.names) = 0 then col.culture else public._gallery_mask_text(col.culture, hn.names) end as culture,
    case when cardinality(hn.names) = 0 then col.prosperity else public._gallery_mask_text(col.prosperity, hn.names) end as prosperity,
    case when cardinality(hn.names) = 0 then col.primary_deity else public._gallery_mask_text(col.primary_deity, hn.names) end as primary_deity,
    coalesce(s.gallery_facet_at_war, false) as at_war,
    coalesce(v.vote_count, 0)::integer as net_votes,
    coalesce(c.comment_count, 0)::integer as comment_count,
    s.user_id as owner_id,
    coalesce(s.gallery_importable, false) as importable,
    -- 148: the publish-time aliveness snapshot (147). RAW + nullable: null is
    -- "never stamped" (pre-phase-2 share / no owning campaign), which sorts
    -- nulls-last under most_alive instead of masquerading as a zero score.
    s.gallery_facet_aliveness as aliveness,
    -- 148: per-key reaction counts (146), '{}' when none: the card digest
    -- rides the tile row instead of N+1 state RPCs.
    coalesce(rx.reactions, '{}'::jsonb) as reactions
  from public.settlements s0
  cross join lateral public._shared_row(s0, false) s -- the tiles read no hide
  -- the columns cut from the record, as 147 cuts them
  cross join lateral (
      select
        coalesce(
          nullif(s.data #>> '{config,terrainType}', ''),
          nullif(s.data #>> '{config,terrainOverride}', ''),
          nullif(s.data #>> '{geography,terrain}', ''),
          nullif(s.data->>'terrain', '')
        ) as terrain,
        coalesce(
          nullif(s.data #>> '{powerStructure,government}', ''),
          nullif(s.data #>> '{powerStructure,governingName}', ''),
          nullif(s.data #>> '{powerStructure,governmentType}', ''),
          nullif(s.data #>> '{government,type}', ''),
          nullif(s.data->>'governmentType', '')
        ) as government_type,
        coalesce(
          nullif(s.data #>> '{config,magicLevel}', ''),
          nullif(s.data->>'magicLevel', '')
        ) as magic_level,
        coalesce(
          nullif(s.data #>> '{powerStructure,stability}', ''),
          nullif(s.data #>> '{viability,stability}', ''),
          nullif(s.data #>> '{systemState,stability}', ''),
          nullif(s.data->>'stability', '')
        ) as stability,
        coalesce(
          nullif(s.data #>> '{config,nearbyResources,0}', ''),
          nullif(s.data #>> '{nearbyResources,0}', '')
        ) as primary_resource,
        coalesce(
          nullif(s.data #>> '{threatProfile,level}', ''),
          nullif(s.data #>> '{defense,threatLevel}', ''),
          nullif(s.data->>'threatLevel', '')
        ) as threat_level,
        coalesce(
          nullif(s.gallery_facet_culture, ''),
          nullif(s.data #>> '{config,culture}', '')
        ) as culture,
        coalesce(
          nullif(s.gallery_facet_prosperity, ''),
          nullif(s.data #>> '{economicState,prosperity}', '')
        ) as prosperity,
        coalesce(
          nullif(s.gallery_facet_deity, ''),
          nullif(s.data #>> '{config,primaryDeitySnapshot,name}', '')
        ) as primary_deity
  ) as col
  -- 217 (SERVER-VEIL 3, B1): the record's hidden powers' names, read once per row by the one helper the record's and the
  -- log's masks read (each hidden row's name by _gallery_power_name). SERVER-VEIL 6 (L): a record none of whose powers is
  -- stamped hidden (the helper's own test, as a containment) has no names and pays for no helper and no mask; `offset 0`
  -- keeps the names one evaluation per row.
  cross join lateral (
      select case when (s.data -> 'powerStructure' -> 'factions') @> '[{"hidden": true}]'::pg_catalog.jsonb
                  then public._gallery_hidden_power_names(s.data)
                  else '{}'::pg_catalog.text[] end as names
      offset 0
  ) as hn
  left join (
    select settlement_id, count(*)::integer as vote_count
    from public.gallery_votes
    group by settlement_id
  ) v on v.settlement_id = s.id
  left join (
    select settlement_id, count(*)::integer as comment_count
    from public.gallery_comments
    where deleted_at is null
    group by settlement_id
  ) c on c.settlement_id = s.id
  left join (
    select settlement_id, jsonb_object_agg(reaction_key, cnt) as reactions
    from (
      select settlement_id, reaction_key, count(*)::integer as cnt
      from public.gallery_reactions
      group by settlement_id, reaction_key
    ) rk
    group by settlement_id
  ) rx on rx.settlement_id = s.id
  where s.is_public = true
    and s0.shared_copy is not null; -- 225: nothing is listed before the first press
$$;
revoke execute on function public._gallery_public_tile_rows() from public, anon, authenticated;

-- ── 9a. the summaries read: 222's body, through the copy ──────────────────────────────────────────────────────
create or replace function public.get_gallery_summaries(p_slugs text[])
returns table (public_slug text, gallery_summary text)
language sql stable security definer set search_path = public, pg_temp
as $$
  select s.public_slug, s.gallery_summary
    from public.settlements s0
  cross join lateral public._shared_row(s0, false) s
   where s.public_slug = any (p_slugs[1:200])
     and s.is_public = true
     and s0.shared_copy is not null; -- 225: the summary as it stood at the press
$$;

-- ── 9b. the shared campaign map's member read: 217's body, its closed cards cut ────────────────────────────────
create or replace function public.get_gallery_map(p_slug text)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  row      public.saved_maps;
  v_camp   jsonb;
  v_members jsonb;
begin
  select * into row from public.saved_maps where public_slug = p_slug and is_public = true;
  if not found then return null; end if;
  update public.saved_maps set view_count = view_count + 1 where id = row.id;

  if row.share_kind = 'map_with_campaign' and row.gallery_share_campaign then
    v_camp := coalesce(row.map_data->'campaign', row.map_data);
    -- Member dossiers: public-safe via the SAME sanitizers as the settlement
    -- gallery. settlementIds that aren't cloud rows (local-only) simply drop out.
    -- 088: also project each member's public_slug so the client can cross-link a
    -- member to its public gallery dossier (null when that member isn't published).
    select jsonb_agg(jsonb_build_object(
      'old_id',      s.id::text,
      'name',        s.name,
      'tier',        s.tier,
      'public_slug', case when s.is_public then s.public_slug else null end,
      -- 217 (17; SERVER-VEIL 21, C17): the share's hides read and applied as the page reads them
      -- (18; SERVER-VEIL 24, D2): at the addresses the page reads them by
      -- 225 (E1 card by card): a closed card is sent by its name alone, as on every read
      -- (5) (EDIT MODE 16) the gone houses laid for the cut alone, which takes them off
      'settlement',  (select public._closed_cards_cut(public._gallery_veil_fields(p.j, s.data, public._gallery_veil_drawn(s.gallery_member_overrides, s.data, p.j, null), false) || jsonb_build_object('goneInstitutions', public._gone_houses(s)), public._closed_cards(s))
                        from (select public._gallery_sanitize_public_json(s.data) as j offset 0) as p),
      'chronicle',   case when not (state is not null
     and coalesce(state->>'phase', '') <> 'canon'
     and coalesce(state->>'canonizedAt', '') = ''
     and coalesce(state->'worldState'->>'canonizedAt', '') = '')
                     -- 225 (EDIT MODE 13): the chronicle drops each line naming a house the cut removes, by the page's own rule
                     then public._closed_chronicle_cut(public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', s.data), s.data, public._closed_cards(s)) else '[]'::jsonb end
    )) into v_members
    from public.settlements s
    cross join lateral (select s.campaign_state as state) as member_state
    where s.id::text in (
      select jsonb_array_elements_text(coalesce(v_camp->'settlementIds', '[]'::jsonb))
    )
      -- CRITICAL (IDOR guard, 046): the owner may only ever expose their OWN
      -- settlements. settlementIds is owner-controlled free-form jsonb and this
      -- fn is SECURITY DEFINER (bypasses settlements RLS), so without this an
      -- owner could list another user's settlement UUIDs and leak their dossiers.
      and s.user_id = row.user_id
      and s.access_state = 'active';

    return jsonb_build_object(
      'slug', row.public_slug, 'name', row.name, 'kind', row.share_kind,
      'description', row.gallery_description, 'tags', to_jsonb(row.gallery_tags),
      -- 088: cover image + realm-arc summary projected for the detail header.
      'imageUrl', row.gallery_image_url, 'imageAlt', row.gallery_image_alt,
      'realmArcSummary', row.gallery_realm_arc_summary,
      -- ALLOWLIST the mapState fields the importer actually consumes (backdrop +
      -- placements + the sharer's published annotations). layers/viewport (which
      -- include GM display filters) are deliberately dropped; worldState /
      -- regionalGraph are siblings under v_camp and NEVER included.
      'mapState', (
        select jsonb_strip_nulls(jsonb_build_object(
          'fmgSnapshot',    ms->'fmgSnapshot',
          'seed',           ms->'seed',
          'customBackdrop', ms->'customBackdrop',
          'placements',     ms->'placements',
          'labels',         ms->'labels',
          'markers',        ms->'markers',
          'forests',        ms->'forests'
        )) from (select v_camp->'mapState' as ms) x
      ),
      -- 088: the shared-world panel is the STORED, pre-sanitized publish-time
      -- artifact (gallery_world_snapshot / _sections): projected ONLY on the
      -- owner's gallery_share_world opt-in, and NEVER a live read of
      -- v_camp->'worldState' / 'regionalGraph' (those stay un-projected, per 046).
      'world', case when row.gallery_share_world then jsonb_strip_nulls(jsonb_build_object(
        'snapshot', row.gallery_world_snapshot,
        'sections', coalesce(row.gallery_world_sections, '[]'::jsonb)
      )) else null end,
      'members', coalesce(v_members, '[]'::jsonb)
    );
  end if;

  -- Default / kind='map' = blank-canvas backdrop only (Phase 1). 088: still carry
  -- the cover image + rich description so a plain map share has a header too.
  return jsonb_build_object(
    'slug', row.public_slug, 'name', row.name, 'kind', row.share_kind,
    'description', row.gallery_description, 'tags', to_jsonb(row.gallery_tags),
    'imageUrl', row.gallery_image_url, 'imageAlt', row.gallery_image_alt,
    'realmArcSummary', row.gallery_realm_arc_summary,
    'backdrop', public._gallery_map_backdrop(row.map_data)
  );
end $$;

-- ── 9c. L5: a locked town begins no share and changes no way of sharing; a share can always be ended ──────────────
-- 222's and 209's bodies, each changed by the test of the town's access alone; the three that end a share take none.
create or replace function public.publish_settlement(target_id uuid)
returns text                                          -- the slug
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  existing_slug text;
  new_slug      text;
  state         jsonb;
  taken         text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  -- Trust-boundary gate (059): a banned/disabled/soft-deleted account cannot
  -- publish, even with a still-valid JWT.
  if not public.account_is_active(auth.uid()) then
    raise exception 'account is not active';
  end if;

  -- Owner check: the row must belong to the calling user.
  select public_slug, campaign_state into existing_slug, state
    from public.settlements
    where id = target_id and user_id = auth.uid() and access_state = 'active';
  if not found then
    raise exception 'Not found or not owned by caller';
  end if;

  -- Canon gate (018, restored by 105): a settlement with a campaign lifecycle
  -- may only be shared once canonized. Mirrors the client's isCampaignCanonized:
  -- NULL campaign_state = no lifecycle = publishable.
  if state is not null
     and coalesce(state->>'phase', '') <> 'canon'
     and coalesce(state->>'canonizedAt', '') = ''
     and coalesce(state->'worldState'->>'canonizedAt', '') = ''
  then
    raise exception 'Only canonized settlements can be shared publicly';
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

create or replace function public.share_settlement_unlisted(target_id uuid)
returns text
language plpgsql security definer set search_path = public, pg_temp
as $$
declare new_slug text; existing_slug text; parked_slug text; owns boolean;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then raise exception 'account is not active'; end if;
  select true, unlisted_slug, parked_unlisted_slug into owns, existing_slug, parked_slug
    from public.settlements where id = target_id and user_id = auth.uid() and access_state = 'active';
  if owns is null then raise exception 'Not found or not owned by caller'; end if;

  -- (c) The link the players hold stands: an existing slug is returned unchanged,
  -- with no write (222: a settlement with a players' link is not Public, by the constraint).
  if existing_slug is not null then return existing_slug; end if;

  -- 222: from Public, the settlement leaves the Gallery and the link it had comes back.
  if parked_slug is not null then
    update public.settlements
      set is_public = false, visibility = 'unlisted',
          unlisted_slug = parked_slug, parked_unlisted_slug = null
      where id = target_id and user_id = auth.uid();
    return parked_slug;
  end if;

  -- 222: one way at a time; nothing else of the listing is touched (is_featured, public_slug and every
  -- share choice stay). Mint, retrying on the (astronomically unlikely) unique collision.
  loop
    new_slug := public._make_unlisted_slug();
    if exists (select 1 from public.settlements where parked_unlisted_slug = new_slug) then continue; end if;
    begin
      update public.settlements
        set is_public = false, visibility = 'unlisted', unlisted_slug = new_slug,
            published_at = coalesce(published_at, now())
        where id = target_id and user_id = auth.uid();
      exit;
    exception when unique_violation then
      -- retry with a new slug
    end;
  end loop;
  return new_slug;
end;
$$;

create or replace function public.rotate_settlement_unlisted_slug(target_id uuid)
returns text
language plpgsql security definer set search_path = public, pg_temp
as $$
declare new_slug text; has_link boolean;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not public.account_is_active(auth.uid()) then raise exception 'account is not active'; end if;
  select (unlisted_slug is not null) into has_link
    from public.settlements where id = target_id and user_id = auth.uid() and access_state = 'active';
  if has_link is null then raise exception 'Not found or not owned by caller'; end if;
  if not has_link then raise exception 'Settlement is not shared as unlisted'; end if;

  loop
    new_slug := public._make_unlisted_slug();
    begin
      update public.settlements set unlisted_slug = new_slug
        where id = target_id and user_id = auth.uid();
      exit;
    exception when unique_violation then
    end;
  end loop;
  return new_slug;
end;
$$;

-- ── 10. a row shared before 225 keeps its page: its copy is taken once, from the row as it stands ────────────
update public.settlements s
   set shared_copy = jsonb_build_object(
         'data', s.data,
         'ai_data', s.ai_data,
         'gallery_share_narrated', coalesce(s.gallery_share_narrated, false),
         'gallery_share_dm', coalesce(s.gallery_share_dm, false),
         'gallery_member_overrides', coalesce(s.gallery_member_overrides, '{}'::jsonb),
         'campaign_state', case when s.campaign_state ? 'eventLog'
                                then jsonb_build_object('eventLog', s.campaign_state -> 'eventLog') end,
         'dossier_edits', s.dossier_edits,
         'gallery_title', s.gallery_title,
         'gallery_summary', s.gallery_summary,
         'gallery_description', s.gallery_description,
         'gallery_image_url', s.gallery_image_url,
         'gallery_image_alt', s.gallery_image_alt,
         'gallery_tags', to_jsonb(s.gallery_tags),
         -- (S3 (i)) the mark of a copy taken here, before any press: its people are served as before 225
         'before_225', true),
       shared_at = now()
 where (s.is_public or s.unlisted_slug is not null)
   and s.shared_copy is null;

-- ── 10b. THE CROSSING (B4; EDIT MODE 10): what a share's readers could not see before the new rules, they cannot see after them
-- until the maker, on the new site, opens it and then updates the shared page. Once, after section 10, on every row that holds
-- it, shared or not: the secrets switch goes to Yes, every entry's old reveal is taken out and every written show of a secret is
-- taken out. Every hide stays; no word, card or other column is touched (the time of the row's last change included); the copy
-- section 10 took is not touched. Run again, it finds no row.
alter table public.settlements disable trigger set_updated_at_settlements;
with closed as (
  select s.id,
         case when jsonb_typeof(r.o #> '{$veil,deltas}') = 'array'
              then jsonb_set(r.o, '{$veil,deltas}', coalesce((
                     select jsonb_agg(t.d order by t.n)
                       from jsonb_array_elements(r.o #> '{$veil,deltas}') with ordinality as t(d, n)
                      where not (jsonb_typeof(t.d) = 'object' and (t.d ->> 'address') ~ '^field:npc:.+:secret$'
                                 and (t.d -> 'hidden') = 'false'::jsonb)), '[]'::jsonb))
              else r.o end as o
    from public.settlements s
   cross join lateral (select public._reveals_off(s.gallery_member_overrides) as o) as r)
update public.settlements s
   set gallery_share_dm = false,
       gallery_member_overrides = c.o
  from closed c
 where c.id = s.id
   and (s.gallery_share_dm is true or s.gallery_member_overrides is distinct from c.o);
alter table public.settlements enable trigger set_updated_at_settlements;

comment on column public.settlements.dossier_edits is
  '225: the maker''s edited words, a list of {part, field, html, font, size, ink}, named by the part; checked on every write by _dossier_edits_check; one part saved by save_dossier_part. Also the mark of which parts were edited.';
comment on column public.settlements.shared_copy is
  '225: what the shared pages serve, as it stood at the last press; written only by update_shared_page; read only through _shared_row.';
comment on function public.update_shared_page(uuid) is
  '225: the press (Share, then Update shared page): the maker of a shared settlement copies the record, the narrated copy, the hides, the secrets switch, the chronicle, the edits and the Sharing fields into shared_copy.';

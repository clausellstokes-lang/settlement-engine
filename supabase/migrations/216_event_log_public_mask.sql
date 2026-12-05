-- ════════════════════════════════════════════════════════════════════════════
-- 216 — the event log is served with the same mask as the record
-- ════════════════════════════════════════════════════════════════════════════
-- THE GUARANTEE: the event log is served with the same mask as the record: a hidden power's name is
-- replaced by the same phrase in every line. A hidden power is a powerStructure.factions[] row stamped
-- `hidden` true; its names are the list the public sanitizer's root branch reads from the row's own
-- record (214 :: _gallery_sanitize_public_json; a blank name masks nothing); the phrase is the record's,
-- 'an unseen interest' (the client's publicSafe.js :: HIDDEN_POWER_MASK). The log is projected beside the
-- record by _gallery_chronicle_json (032), which this file leaves as it stands.
-- THE CHANGE:
--   (1) public._gallery_power_event_types(): the events whose line names a power by its raw `event.targetId`: the
--       four whose target roster is the powers (CHANGE_RULING_POWER, EXPOSE_CORRUPTION, IMPAIR_FACTION,
--       RESTORE_FACTION) and ADD_FACTION, which names the power it creates. Pinned to the registry by a test.
--   (2) public._gallery_power_label(text): the form a writer prints a power's target in (the client's
--       events/registry.js :: labelOf: the last "."-segment, a leading a to z upper-cased, "_" to a space).
--   (3) public._gallery_hidden_power_names(jsonb): the root branch's list of a record's hidden powers' names
--       (each row stamped `hidden` true, its `faction` a string that is not blank by the root branch's class).
--   (4) public._gallery_mask_forms(text[]): each name and its printed form, a blank form left out, each once,
--       longest first and then by code point (so a longer form is masked whole before a shorter one inside it,
--       and the client twin replaces in the same order).
--   (5) public._gallery_mask_strings(jsonb, text[]): every string leaf of a value but an `id` (as the record
--       keeps its ids), each form replaced by the phrase; a key is never touched.
--   (6) public._gallery_public_chronicle_json(entries jsonb, record jsonb): 032's projection of the log, entry by
--       entry (the same newest 50 objects, in order), each entry masked with the forms of the record's hidden
--       names, and an entry of a power event (1) whose raw target names no power the public record shows also
--       with that target's forms (a former name of a hidden power included). A record that is not an object
--       returns 032's projection unchanged.
--       (1) to (6) are closed to every client role (they run inside the SECURITY DEFINER readers below).
--   (7) public.get_gallery_dossier: 204's body (the latest), by create or replace, but for ONE line: its
--       `chronicle` column is (6) over the log with the record the row's `data` projection is built from when
--       that projection is the public sanitizer's (`gallery_share_dm` false); when the owner shares the DM view
--       the record is served unmasked and so is the log (null record). Grants kept.
--   (8) public.get_gallery_map: 088's body (the latest), by create or replace, but for each member's `chronicle`:
--       (6) over its log with the member's own `data` (its sanitizer's input), served only for a member that is
--       canon by 105's own condition (publish_settlement's canon gate, copied verbatim and pinned equal by a
--       test; a NULL state counts as 105 counts it), else an empty list; and one line naming the member's
--       campaign state `state` for that condition. Grants kept.
--   The client twin: src/domain/display/publicSafe.js :: maskChronicleHiddenNames (the same forms, the same order,
--   the same phrase).
-- NOTHING ELSE: no table, column, policy, row or stored data; the sanitizer and every other function
--   stand as they are. The party link, its live read and the import serve no line of the log.
-- APPLYING THIS FILE IS THE OWNER'S HAND, at the deploy: `supabase db push` (after 205..215).
-- Depends on: 032 (_gallery_chronicle_json, _gallery_chronicle_entry), 105 (the canon condition), 204
--   (get_gallery_dossier), 088 (get_gallery_map).
-- Re-runnable (`create or replace`, no signature change; the revokes are idempotent).
-- @rollback: re-apply 204's body of get_gallery_dossier and 088's body of get_gallery_map verbatim, then
--   drop function if exists public._gallery_public_chronicle_json(jsonb, jsonb); drop function if exists
--   public._gallery_mask_strings(jsonb, text[]); drop function if exists public._gallery_mask_forms(text[]);
--   drop function if exists public._gallery_hidden_power_names(jsonb); drop function if exists
--   public._gallery_power_label(text); drop function if exists public._gallery_power_event_types().
--   Nothing is destroyed on reversal: no function holds state and no row was written.
-- Guarded by: tests/security/logMask.pglite.test.js (the real chain beside 215, as anon; the client twin).
-- ════════════════════════════════════════════════════════════════════════════

-- ── (1) to (6): the helpers ───────────────────────────────────────────────────

create or replace function public._gallery_power_event_types()
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select array['ADD_FACTION', 'CHANGE_RULING_POWER', 'EXPOSE_CORRUPTION', 'IMPAIR_FACTION', 'RESTORE_FACTION']::text[];
$$;

revoke execute on function public._gallery_power_event_types() from public, anon, authenticated;

comment on function public._gallery_power_event_types() is
  '216: the events whose log line names a power by its raw event.targetId (the client twin: publicSafe.js POWER_EVENT_TYPES).';

create or replace function public._gallery_power_label(name text)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select replace(case when t.tail ~ '^[a-z]'
                      then translate(left(t.tail, 1), 'abcdefghijklmnopqrstuvwxyz', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') || substr(t.tail, 2)
                      else t.tail end, '_', ' ')
    from (select regexp_replace(name, '^.*[.]', '') as tail) as t;
$$;

revoke execute on function public._gallery_power_label(text) from public, anon, authenticated;

comment on function public._gallery_power_label(text) is
  '216: the form a writer prints a power''s target in (events/registry.js :: labelOf).';

create or replace function public._gallery_hidden_power_names(value jsonb)
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(n.nm order by char_length(n.nm) desc, n.nm collate "C"), '{}')
    from (
      select distinct f.row ->> 'faction' as nm
        from jsonb_array_elements(case when jsonb_typeof(value -> 'powerStructure' -> 'factions') = 'array'
                                       then value -> 'powerStructure' -> 'factions' else '[]'::jsonb end) as f(row)
       where jsonb_typeof(f.row) = 'object' and (f.row -> 'hidden') = 'true'::jsonb
         and jsonb_typeof(f.row -> 'faction') = 'string'
         -- blank is ONE explicit class, the root branch's own (a no-break space included)
         and (f.row ->> 'faction') ~ '[^ \t\n\r\f\v   -     　﻿]'
    ) as n;
$$;

revoke execute on function public._gallery_hidden_power_names(jsonb) from public, anon, authenticated;

comment on function public._gallery_hidden_power_names(jsonb) is
  '216: the names of a record''s hidden powers (powerStructure.factions[] rows stamped hidden true; a blank name masks nothing).';

create or replace function public._gallery_mask_forms(names text[])
returns text[]
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(array_agg(f.form order by char_length(f.form) desc, f.form collate "C"), '{}')
    from (
      select distinct v.form
        from unnest(coalesce(names, '{}'::text[])) as n(nm)
        cross join lateral (values (n.nm), (public._gallery_power_label(n.nm))) as v(form)
       where v.form is not null and v.form ~ '[^ \t\n\r\f\v   -     　﻿]'
    ) as f;
$$;

revoke execute on function public._gallery_mask_forms(text[]) from public, anon, authenticated;

comment on function public._gallery_mask_forms(text[]) is
  '216: each name and its printed form (_gallery_power_label), a blank form left out, each once, longest first then by code point.';

create or replace function public._gallery_mask_strings(value jsonb, forms text[])
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  out jsonb := value;
  txt text;
  leaf_path text[];
  leaf_text text;
  masked text;
begin
  if value is null or coalesce(array_length(forms, 1), 0) = 0 then
    return value;
  end if;
  -- every string leaf, at any depth, by its path; a key is never touched
  for leaf_path, leaf_text in
    with recursive walk(p, v) as (
      select array[]::text[], out
      union all
      select w.p || e.k, e.v
        from walk w
        cross join lateral (
          select o.key as k, o.value as v
            from jsonb_each(case when jsonb_typeof(w.v) = 'object' then w.v else '{}'::jsonb end) as o
          union all
          select (a.ord - 1)::text, a.el
            from jsonb_array_elements(case when jsonb_typeof(w.v) = 'array' then w.v else '[]'::jsonb end)
                 with ordinality as a(el, ord)
        ) as e
    )
    select p, v #>> '{}' from walk
     where jsonb_typeof(v) = 'string'
       -- an identifier is never text to mask (the record's rule, 211 R11)
       and p[cardinality(p)] is distinct from 'id'
  loop
    masked := leaf_text;
    foreach txt in array forms loop
      masked := replace(masked, txt, 'an unseen interest');
    end loop;
    if masked is distinct from leaf_text then
      out := jsonb_set(out, leaf_path, to_jsonb(masked));
    end if;
  end loop;
  return out;
end;
$$;

revoke execute on function public._gallery_mask_strings(jsonb, text[]) from public, anon, authenticated;

comment on function public._gallery_mask_strings(jsonb, text[]) is
  '216: every string leaf of a value but an id, each form replaced by ''an unseen interest'' in order.';

create or replace function public._gallery_public_chronicle_json(entries jsonb, record jsonb)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  hidden_names text[];
  global_forms text[];
  public_names text[];
  power_types text[] := public._gallery_power_event_types();
begin
  if jsonb_typeof(record) is distinct from 'object' or jsonb_typeof(entries) is distinct from 'array' then
    return public._gallery_chronicle_json(entries);
  end if;
  hidden_names := public._gallery_hidden_power_names(record);
  global_forms := public._gallery_mask_forms(hidden_names);
  -- the powers the public record shows: the rows the root branch keeps (not stamped hidden, not named as a hidden one)
  select coalesce(array_agg(f.row ->> 'faction'), '{}') into public_names
    from jsonb_array_elements(case when jsonb_typeof(record -> 'powerStructure' -> 'factions') = 'array'
                                   then record -> 'powerStructure' -> 'factions' else '[]'::jsonb end) as f(row)
   where jsonb_typeof(f.row) = 'object' and jsonb_typeof(f.row -> 'faction') = 'string'
     and not coalesce((f.row -> 'hidden') = 'true'::jsonb, false)
     and not ((f.row ->> 'faction') = any(hidden_names));
  -- 032's projection, entry by entry: the same newest 50 objects, in order
  return coalesce((
    select jsonb_agg(public._gallery_mask_strings(public._gallery_chronicle_entry(elem.value),
             case when (elem.value #>> '{event,type}') = any(power_types)
                       and jsonb_typeof(elem.value #> '{event,targetId}') = 'string'
                       and not ((elem.value #>> '{event,targetId}') = any(public_names))
                  then public._gallery_mask_forms(hidden_names || (elem.value #>> '{event,targetId}'))
                  else global_forms end) order by elem.ord)
      from jsonb_array_elements(entries) with ordinality as elem(value, ord)
     where elem.ord > jsonb_array_length(entries) - 50
       and jsonb_typeof(elem.value) = 'object'
  ), '[]'::jsonb);
end;
$$;

revoke execute on function public._gallery_public_chronicle_json(jsonb, jsonb) from public, anon, authenticated;

comment on function public._gallery_public_chronicle_json(jsonb, jsonb) is
  '216: the public chronicle (032''s projection of the event log), each entry masked with the forms of the record''s hidden powers'' names and, for a power event whose raw target names no public power, that target''s forms. A record that is not an object returns the projection unchanged. Called only inside get_gallery_dossier and get_gallery_map (both SECURITY DEFINER).';

-- ── (3) the gallery dossier: 204's body, its chronicle column masked ─────────

create or replace function public.get_gallery_dossier(dossier_slug text)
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
  aliveness integer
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
    public._gallery_apply_member_overrides(
      case when s.gallery_share_dm then public._gallery_dm_full_json(base.j) else public._gallery_sanitize_public_json(base.j) end,
      public._gallery_dm_full_json(base.j),
      s.gallery_member_overrides, s.gallery_share_dm, s.gallery_importable, false
    ) as data,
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
    public._gallery_public_member_overrides(s.gallery_member_overrides, s.gallery_share_dm),
    r.population,
    r.terrain,
    r.government_type,
    r.magic_level,
    r.stability,
    r.primary_resource,
    r.threat_level,
    r.net_votes,
    r.comment_count,
    public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', case when s.gallery_share_dm then null else base.j end) as chronicle,
    ap.external_name as author_name,
    r.aliveness
  from public.settlements s
  join public._gallery_public_tile_rows() r on r.id = s.id
  left join public.profiles ap on ap.id = s.user_id
  cross join lateral (
    select case
      when s.gallery_share_narrated
        and s.ai_data is not null
        and jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object'
      then s.ai_data -> 'aiSettlement'
      else s.data
    end as j
  ) base
  where s.public_slug = dossier_slug
    and s.is_public = true
  limit 1;
$$;

-- ── (4) a shared campaign map: 088's body, each member's chronicle masked, and served only for a canon member ──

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
    -- Member dossiers — public-safe via the SAME sanitizers as the settlement
    -- gallery. settlementIds that aren't cloud rows (local-only) simply drop out.
    -- 088: also project each member's public_slug so the client can cross-link a
    -- member to its public gallery dossier (null when that member isn't published).
    select jsonb_agg(jsonb_build_object(
      'old_id',      s.id::text,
      'name',        s.name,
      'tier',        s.tier,
      'public_slug', case when s.is_public then s.public_slug else null end,
      'settlement',  public._gallery_sanitize_public_json(s.data),
      'chronicle',   case when not (state is not null
     and coalesce(state->>'phase', '') <> 'canon'
     and coalesce(state->>'canonizedAt', '') = ''
     and coalesce(state->'worldState'->>'canonizedAt', '') = '')
                     then public._gallery_public_chronicle_json(s.campaign_state -> 'eventLog', s.data) else '[]'::jsonb end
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
      -- artifact (gallery_world_snapshot / _sections) — projected ONLY on the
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

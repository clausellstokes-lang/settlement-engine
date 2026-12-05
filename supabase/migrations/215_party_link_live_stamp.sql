-- ════════════════════════════════════════════════════════════════════════════
-- 215 — the party link's live stamp: "Update open pages live" (the owner's request of 2026-12-05)
-- ════════════════════════════════════════════════════════════════════════════
-- THE OWNER'S WORDS: "if the game master edits his page, the player page (if toggled update it real
-- time) updates in real time even if the player has it open". The chair's ruling LIVE (2026-12-05):
-- shape A, the stamp poll, the party link only; a switch the game master turns on, OFF by default.
-- A players' page open on a party link asks for an opaque stamp every few seconds while it is
-- visible, and only when the stamp moves does it re-read the town through get_unlisted_dossier,
-- the same guarded read it opens with. The stamp carries no content.
-- THE CHANGE:
--   (1) public.settlements.party_live boolean not null default false: the switch (a constant
--       default: no table rewrite). The owner writes it like any other column of their row (the
--       row's existing owner-update rule); every row starts off.
--   (2) public.settlement_party_live: one private row per live town holding its stamp, a random
--       uuid drawn by gen_random_uuid(). Row level security on and NO policy, every grant revoked
--       from public, anon and authenticated: the stamp leaves only through (5).
--   (3) public._party_link_served(settlements): what the party link serves from a row: the member
--       overrides less the gallery's frozen copy, its time and its mode (`$veil.snapshot`, `$veil.at`,
--       `$veil.mode`; the link always serves the saved row and its page reads none of them) and the dossier
--       (the public sanitizer once, then the member-override splice, as 209 composed them). ONE
--       function, called by the reader (4) and by the stamp's writer (7); it copies no sanitizer
--       body. Closed to every client role (it runs inside the two SECURITY DEFINER callers).
--   (4) public.get_unlisted_dossier: `create or replace` (its grants kept): 209's object, built from
--       (3), plus the one key `live` (the switch), so an open page learns whether to poll from the
--       read it already makes. Its answer is 209's but for `live` and the absent `$veil.at` and `$veil.mode`.
--   (5) public.get_unlisted_dossier_version(p_slug): the stamp of a live party link, else null. One
--       lookup by the unique unlisted slug and no projection, whatever the save was. anon and
--       authenticated execute it.
--   (6) public._party_live_base(settlements) and public._party_live_within_bounds(jsonb): the document
--       the link serves its dossier from (the shared narration, else the town) and the bounds the
--       comparison runs within. Closed to every client role.
--   (7) public._party_live_stamp(), AFTER INSERT/UPDATE on public.settlements, SECURITY DEFINER: on a
--       row that is live with a link, a new stamp when the switch turns on, the link changes, or what
--       (3) serves differs between OLD and NEW (both computed by the chain as it stands, in the same
--       statement; skipped when no column it reads changed). Nothing is stored to compare against,
--       so a later change to the chain cannot make a save that serves nothing new move the stamp.
--       Switched off or unlinked: the private row is deleted, so the next on draws a fresh stamp.
--       An error the comparison raises that PL/pgSQL can catch leaves the stamp as it was and the save
--       goes on (it is not failed by that error). Outside the bounds (6) the comparison is skipped and
--       the stamp stays: an open page follows at its next reload.
-- APPLYING THIS FILE IS THE OWNER'S HAND, at the deploy: `supabase db push` (after 205..214).
-- Depends on: 168 (the unlisted slug and its unique index), 209 (get_unlisted_dossier), 001's
--   settlements, and the public sanitizer and member-override splice at the chain's head (called).
-- Re-runnable (`if not exists`, `create or replace`, `drop trigger if exists`).
-- @rollback: drop trigger if exists trg_party_live_stamp_insert on public.settlements; drop trigger
--   if exists trg_party_live_stamp_update on public.settlements; drop function if exists
--   public._party_live_stamp(); drop function if exists public._party_live_within_bounds(jsonb);
--   drop function if exists public._party_live_base(public.settlements); drop function if exists
--   public.get_unlisted_dossier_version(text);
--   re-apply 209's body of get_unlisted_dossier verbatim; drop function if exists
--   public._party_link_served(public.settlements); drop table if exists public.settlement_party_live;
--   alter table public.settlements drop column if exists party_live. Nothing a town holds is
--   destroyed: the switch and the stamps are the only state, and every page then behaves as before
--   215 (no poll).
-- Guarded by: tests/security/partyLiveVersion.pglite.test.js (the real chain, as anon, a signed-in
--   user and the owner, and under the hosted default privileges).
-- ════════════════════════════════════════════════════════════════════════════

-- ── (1) the switch ────────────────────────────────────────────────────────────

alter table public.settlements add column if not exists party_live boolean not null default false;

comment on column public.settlements.party_live is
  '215: "Update open pages live". When true and the row has a party link, an open players'' page re-reads the town each time what the link serves changes. Off by default.';

-- ── (2) the private stamp row ─────────────────────────────────────────────────

create table if not exists public.settlement_party_live (
  settlement_id uuid primary key references public.settlements(id) on delete cascade,
  version uuid not null
);

alter table public.settlement_party_live enable row level security;
revoke all on table public.settlement_party_live from public, anon, authenticated;

comment on table public.settlement_party_live is
  '215: one row per town whose party link is live: the stamp an open players'' page compares. RLS on and no policy: written only by the trigger _party_live_stamp; read only through get_unlisted_dossier_version.';

-- ── (3) what the party link serves from a row ─────────────────────────────────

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
    'gallery_member_overrides', s.gallery_member_overrides #- '{$veil,snapshot}' #- '{$veil,at}' #- '{$veil,mode}',
    'dossier', public._gallery_apply_member_overrides(
      pub.j, pub.j,
      s.gallery_member_overrides, false, s.gallery_importable, false
    )
  )
  from (
    select case
      when s.gallery_share_narrated
        and s.ai_data is not null
        and jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object'
      then s.ai_data -> 'aiSettlement'
      else s.data
    end as j
  ) base
  -- R12 (the re-review of 2026-11-10): the sanitizer runs ONCE per read on the whole document;
  -- its result is both the splice's base and its only source.
  cross join lateral (select public._gallery_sanitize_public_json(base.j) as j) pub;
$$;

revoke all on function public._party_link_served(public.settlements) from public, anon, authenticated;

comment on function public._party_link_served(public.settlements) is
  '215: what the party link serves from a settlements row (the overrides less $veil.snapshot, $veil.at and $veil.mode, and the sanitized, spliced dossier). Called only inside get_unlisted_dossier and _party_live_stamp (both SECURITY DEFINER).';

-- ── (4) the served read: 209's object from (3), plus `live` ──────────────────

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
    'live', s.party_live
  ) || public._party_link_served(s)
  from public.settlements s
  left join public.profiles ap on ap.id = s.user_id
  where s.unlisted_slug = p_slug
  limit 1;
$$;

-- ── (5) the version read ──────────────────────────────────────────────────────

create or replace function public.get_unlisted_dossier_version(p_slug text)
returns uuid
language sql stable security definer set search_path = public, pg_temp
as $$
  select pl.version
  from public.settlements s
  join public.settlement_party_live pl on pl.settlement_id = s.id
  where s.unlisted_slug = p_slug
    and s.party_live
  limit 1;
$$;

revoke all on function public.get_unlisted_dossier_version(text) from public;
grant execute on function public.get_unlisted_dossier_version(text) to authenticated, anon;

comment on function public.get_unlisted_dossier_version(text) is
  '215: the opaque stamp of a live party link (a random uuid, drawn anew when what the link serves changes), else null. One lookup by the unique unlisted slug; it returns nothing else.';

-- ── (6) the comparison's bounds, on what the link would serve ────────────────
-- The base (7) compares: the narration's settlement when the link serves the narration, else the town.
-- The bounds (measured 2026-12-05 against every town the generator makes; the receipts are in
-- docs/chair/2026-12-04/fifteenth/live/LIVE-REPORT.md): each is at least twice the largest born
-- town's figure, and the costliest shape within all of them costs about twice the largest born town.

create or replace function public._party_live_base(s public.settlements)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when s.gallery_share_narrated
      and s.ai_data is not null
      and jsonb_typeof(s.ai_data -> 'aiSettlement') = 'object'
    then s.ai_data -> 'aiSettlement'
    else s.data
  end;
$$;

revoke all on function public._party_live_base(public.settlements) from public, anon, authenticated;

comment on function public._party_live_base(public.settlements) is
  '215: the document the party link serves its dossier from (the shared narration''s settlement, else the town). Called only inside _party_live_stamp.';

create or replace function public._party_live_within_bounds(j jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  -- in order, cheapest first; the count of every value runs last
  select case
    when j is null then true
    when octet_length(j::text) > 1500000 then false
    when jsonb_typeof(j -> 'npcs') = 'array' and jsonb_array_length(j -> 'npcs') > 182 then false
    when jsonb_typeof(j -> 'relationships') = 'array' and jsonb_array_length(j -> 'relationships') > 182 then false
    when jsonb_typeof(j -> 'institutions') = 'array' and jsonb_array_length(j -> 'institutions') > 200 then false
    when jsonb_typeof(j #> '{powerStructure,factions}') = 'array' and jsonb_array_length(j #> '{powerStructure,factions}') > 100 then false
    when jsonb_typeof(j #> '{economicState,activeChains}') = 'array' and jsonb_array_length(j #> '{economicState,activeChains}') > 100 then false
    else (select count(*) from jsonb_path_query(j, 'strict $.**')) <= 31000
  end;
$$;

revoke all on function public._party_live_within_bounds(jsonb) from public, anon, authenticated;

comment on function public._party_live_within_bounds(jsonb) is
  '215: whether the comparison runs on this base: at most 1,500,000 bytes as text, 182 cards, 182 ties, 200 institutions, 100 factions, 100 supply chains and 31,000 values. Called only inside _party_live_stamp.';

-- ── (7) the stamp's writer ────────────────────────────────────────────────────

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
  if v_move then
    insert into public.settlement_party_live as pl (settlement_id, version)
      values (new.id, gen_random_uuid())
    on conflict (settlement_id) do update set version = excluded.version;
  end if;
  return null;
end;
$$;

revoke all on function public._party_live_stamp() from public, anon, authenticated;

comment on function public._party_live_stamp() is
  '215: AFTER trigger on settlements (SECURITY DEFINER). On a live row with a party link, draws a new stamp when the switch turns on, the link, name, tier or owner change, or _party_link_served differs between OLD and NEW (compared only within _party_live_within_bounds on _party_live_base of each; outside, the stamp stays); switched off or unlinked, deletes the private row.';

drop trigger if exists trg_party_live_stamp_insert on public.settlements;
create trigger trg_party_live_stamp_insert
  after insert on public.settlements
  for each row
  when (new.party_live)
  execute function public._party_live_stamp();

drop trigger if exists trg_party_live_stamp_update on public.settlements;
create trigger trg_party_live_stamp_update
  after update of data, ai_data, gallery_member_overrides, gallery_share_narrated, gallery_importable,
    name, tier, unlisted_slug, party_live, user_id
  on public.settlements
  for each row
  when (new.party_live or old.party_live)
  execute function public._party_live_stamp();

# LIVE — "Update open pages live" for the party link (report, 2026-12-05 03:32 UTC)

The owner's request (2026-12-05): "can you make it so that if the game master edits his page, the player
page (if toggled update it real time) updates in real time even if the player has it open". The chair's
ruling LIVE: shape A, the stamp poll, the party link only (the gallery page out of scope), migration 215
joining the owner's push; amended by the security reader's design read (A–H, by message).

Built on `lane/live-page-2026-12-05` from `fa91ca02`. Three units, one commit each.

## What a player sees

- The game master turns **"Update open pages live"** on, on the party link's bar (off by default).
- A players' page opened after that, while it is visible, asks every 5 s for an opaque stamp. When the stamp
  moves, the page re-reads the town through the party link's own read (`get_unlisted_dossier`, then
  `gallery.js :: fetchPartyLinkDossier`, the same road the first open takes) and takes the new copy in place:
  no loading state, no remount; the open tab, an open card and a search stay; a polite status says
  **"Updated just now."** for 8 s.
- A hidden tab asks nothing. Becoming visible or coming back online asks at once. A failed ask waits 10, 20,
  40, then 60 s; a good answer restores 5 s. A failed re-read keeps the page. A link that no longer resolves
  shows today's "This settlement is not available." A re-read that says the switch is now off ends the poll.
- A page opened BEFORE the switch was turned on does not poll (it learns the switch from its open read); one
  reload picks it up.

## Unit 1 — migration 215 and its proofs

`supabase/migrations/215_party_link_live_stamp.sql`:
- `settlements.party_live boolean not null default false` (a constant default: no rewrite).
- `settlement_party_live (settlement_id, version)`: RLS on, no policy, every grant revoked from public, anon,
  authenticated. The stamp is a `gen_random_uuid()`.
- `_party_link_served(settlements)`: what the link serves from a row (the overrides less `$veil.snapshot` and
  `$veil.at`; the sanitized, spliced dossier). Called by the reader and the trigger; copies no sanitizer body;
  closed to every client role.
- `get_unlisted_dossier`: `create or replace` (grants kept): 209's object built from the row function, plus
  the one key `live`, without `$veil.at`.
- `get_unlisted_dossier_version(text)`: the stamp or null; one lookup; anon and authenticated execute it.
- `_party_live_stamp()`: AFTER INSERT/UPDATE, SECURITY DEFINER, `search_path = public, pg_temp`. A new stamp
  when the switch turns on, the link, name, tier or owner change, or what the row function serves differs
  between OLD and NEW (both by the chain as it stands, in the same statement; skipped when no column it reads
  changed). Nothing is stored to compare against. A failure inside the comparison leaves the stamp and never
  fails the save. Switched off or unlinked: the private row is deleted (a later on draws a fresh stamp).

Proof: `tests/security/partyLiveVersion.pglite.test.js` (22 arms; the whole chain as anon, a signed-in user
and the owner, and under the hosted default privileges).
- Red first: the test's first version 16 of 16 red with no 215; this version against the first draft (a
  stored digest) 7 red, among them the arm that re-creates a chain function between two saves.
- Mutants run (each restored byte-identical): no digest guard (draft) 4 red; a digest of the raw row (draft)
  4 red; move on any input change 7 red; the snapshot's time served 2 red.
- Registers by their doors: `scripts/ops/migrationRehearsalCore.mjs` (wave `party-link-live-stamp`, head 215),
  `tests/ops/migrationRehearsal.test.js` (head 214 → 215, pending 93 → 94, 14 → 15),
  `tests/security/functionGrantClasses.js` (+1 ANYONE, +1 NOBODY, +1 TRIGGER),
  `tests/security/serverOwnedColumns.pglite.test.js` (`party_live`: OWNER), `docs/DEPLOY.md` (head line and
  215's paragraph), `docs/CURRENT_STATE.md` (head 214 → 215, 10 → 11 ahead), `ARCHITECTURE.md` (214 → 215).

## Unit 2 — the players' page

`src/lib/partyLiveStamp.js` (the poll), `src/hooks/usePartyLiveRefresh.js`,
`src/hooks/useGalleryPageState.js :: refreshDossier`, `src/lib/gallery.js :: fetchPartyLinkDossier` (the one
party-link read, now named), `src/lib/galleryUnlisted.js :: fetchUnlistedDossierVersion`.
Tests: `tests/lib/partyLiveStamp.test.js` (9), `tests/lib/partyLiveRead.test.js` (8),
`tests/hooks/partyLiveRefresh.test.jsx` (7), `tests/ui/partyLiveInPlace.test.jsx` (1: a pin of the page's
existing no-remount, green on base as well).
- Red first: the poll's arms with the source absent; 11 of the read and hook arms red on the base sources (the
  switch-off arms pass on base: they pin today's behaviour).
- Mutants: no visibility guard 1 red; refresh through the loading open 5 red; no quiet stop 1 red.
- Switch off: the open makes exactly `get_gallery_dossier` then `get_unlisted_dossier`; no stamp read, no timer.
- Before 215 is pushed: no `live` key, so no page polls; a server without the stamp read stops a poll quietly.

## Unit 3 — the game master's switch

`src/hooks/usePartyLiveSwitch.js`, `src/components/gallery/UnlistedShareBar.jsx`,
`src/components/ShareToGallery.jsx`, `src/lib/gallery.js :: fetchPartyLiveUpdates, setPartyLiveUpdates` (in
gallery.js because it and saves.js are the settlements table's only touchers, `tests/lib/savesColumnParity.test.js`).
The switch is read and written APART from every other query (the library's list read never names the column),
so before 215 the bar works as today and the switch's write fails visibly; a read that throws reads as off.
Registers: `tests/components/phoneChromeFloor.census.test.js` (/create 623 -> 625, /settlements 868 -> 870,
/gallery 668 -> 670: the switch's two floored lines).
Test: `tests/ui/partyLiveSwitch.test.jsx` (8). Red with the source absent; mutant "on by default" 2 red.

## Words for the owner's veto list

| where | words |
|---|---|
| the switch | Update open pages live |
| under it | Players with the link open see your changes within a few seconds. |
| a refused change | Live updates could not be changed. Try again later. |
| the players' notice | Updated just now. |

## Stored figures (named, not refreshed)

- `src/lib/gallery.js` stands at 800 of its layer's 800 effective lines (`tests/lint/sizeBaseline.test.js`; it
  was 784): zero slack, reached by tightening this lane's own lines, no ceiling raised.

- `PARTY_LIVE_POLL_MS` 5000, `PARTY_LIVE_MAX_BACKOFF_MS` 60000 (`src/lib/partyLiveStamp.js`).
- `LIVE_NOTICE_MS` 8000 (`src/hooks/useGalleryPageState.js`).

## Cost (measured under PGlite, WASM, on the whole chain)

One run of the served read: village 69k chars 95 ms, town 159k 233 ms, city 344k 509 ms, metropolis 385k
575 ms; the trigger runs it twice on a save of a live town that changed a column it reads; a plain update
1–8 ms; the stamp lookup 0.25–0.34 ms. Only live towns pay. The trigger runs inside the save's statement: a
slow comparison makes the save take longer, and a save that outlasts the role's statement timeout fails as any
slow save does (the timeout is not caught). The hosted timeout is unverified (owner's read below).

## For the owner's post-deploy proof (read-only, after `supabase db push`)

- Body md5s (`select p.oid::regprocedure, md5(p.prosrc) from pg_proc p join pg_namespace n on n.oid =
  p.pronamespace where n.nspname = 'public' and p.proname in ('get_unlisted_dossier',
  'get_unlisted_dossier_version', '_party_live_stamp', '_party_link_served');`):
  `get_unlisted_dossier(text)` 574418e3a6e6a39e392da3729b67ad6b · `get_unlisted_dossier_version(text)`
  fb011e770598dd4ed78ecdb437137648 · `_party_live_stamp()` 4f3d6e2e751dcf110a4c4059b840b933 ·
  `_party_link_served(settlements)` 662b56a93b49517e75b0933aa935c43c.
- `select has_function_privilege('anon', 'public.get_unlisted_dossier_version(text)', 'execute');` → true;
  the same for `public._party_link_served(public.settlements)` → false.
- `select count(*) from public.settlements where party_live;` → 0.
- `select tgname, (tgtype & 2) <> 0 as before from pg_trigger where tgrelid = 'public.settlements'::regclass
  and not tgisinternal;` → `trg_party_live_stamp_insert` and `trg_party_live_stamp_update` are AFTER triggers,
  so they run after `trg_guard_server_owned_columns` (BEFORE) on every write.
- `set role authenticated; show statement_timeout; reset role;` → the bound a live town's save runs under.
- No hosted setting.

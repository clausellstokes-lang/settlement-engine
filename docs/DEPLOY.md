# SettlementForge — Deploy guide

Deployment has two halves: the **client app** (Vite SPA on Vercel) and the
**backend** (Supabase Postgres + Edge Functions). A production client deployment
may start only after the required CI jobs are green for the exact source commit;
the backend pieces need attended commands with Supabase + Stripe credentials.

## Quick status check (post-push)

After pushing to `origin/master`:

1. **CI**: `.github/workflows/ci.yml` runs the same `npm run check` gate you run
   locally (validate data/migration-head/edge/map → typecheck [full + domain-strict]
   → lint → the full test suite → build → verify:dist). Watch:
   <https://github.com/clausellstokes-lang/settlement-engine/actions>

2. **Vercel deployment**: the push-time build is deliberately skipped while CI
   is pending. The post-CI deploy/retrigger jobs proceed only after every required
   check is green. `vercel.json` points at **`NODE_OPTIONS=--max-old-space-size=4096 npm run build`** → `dist/` — the npm
   script, not a bare `npx vite build`. That matters: only the npm script runs
   `prebuild` (`generate-sitemap.mjs`) and `postbuild` (`prerender-routes.mjs`),
   and the sitemap/prerender section of this runbook depends on both.
   Since 2026-11-18 a push to a `lane/*` branch creates no Vercel deployment at all
   (`vercel.json`'s `git.deploymentEnabled`), because every push to any branch spent
   one deployment of the host's daily allowance and the working lanes had used it up; `master` deploys as before.

3. **Supabase**: nothing happens automatically. Run the manual steps
   below.

4. **Release proof**: after the client, database, and functions are all live,
   run `npm run ops:post-deploy` with the production health/database
   configuration. It verifies source identity, both sides of the app/map CSP,
   public health, contiguous migration history, and combined
   obligation/application-command health before writing a release receipt. See
   `docs/ops/POST_DEPLOY_VERIFICATION_RUNBOOK.md`.

If the client app's already up but a new feature is missing, the cause
is almost always **a) missing migration** or **b) stale edge-function
bundle**. Check the two manual sections.

## Gating production on CI

**In-repo half — DONE (finding F35).** `.github/workflows/ci.yml` now:
- runs on **every branch push** (not just `master`/`main`), so feature branches
  get the gate before a PR even exists;
- runs the **domain strict-type ratchet** (`typecheck:domain:strict`) that the
  local `npm run check` runs — CI and the local gate no longer diverge;
- has **`deploy` and `redeploy` jobs** gated on the code/build, functional E2E,
  production-build performance, Deno execution, security-coverage, and
  hostile-locale determinism jobs. Both are `master`-only and safely no-op when
  their respective secret is absent.

**Dashboard half — still required to make CI governance complete** (cannot be
done from the repo). The checked-in ignore command fails closed while CI is
pending, but repository code cannot configure branch protection, Vercel tokens,
deploy-hook secrets, or disable a dashboard-side bypass. Complete one of the
following operating models:

1. **Branch protection + PR flow (minimum).** GitHub → Settings → Branches
   → add a rule for `master`: *Require status checks to pass before
   merging* → select **Validate, test, build**, **Chromium end-to-end**,
   **Production-build browser performance**, **Edge function execution tests
   (Deno)**, **Coverage floors (money / security)**, and **Golden master under
   tr_TR + Chatham TZ**; then enable *Require a pull request before merging*.
   Stop pushing straight to `master`; land work through reviewed PRs.

2. **Deploy from CI (strongest).** Turn OFF Vercel's production auto-deploy
   on push (Vercel → Settings → Git), then add the **`VERCEL_TOKEN`** secret
   (GitHub → Settings → Secrets → Actions). The `deploy` job already in
   `ci.yml` then activates automatically after the same complete required-check
   set passes, on `master` only. No green gate, no deploy.

Until one of these is in place, **always let the `pre-push` hook run** (never
`--no-verify` to `master`) and watch the Actions tab after pushing.

## Client app (Vercel) — CI-gated

```bash
# A push starts CI; the gated deploy/retrigger runs only after required checks.
# Vercel then runs `npx vite build`.
# Output: dist/ uploaded to the Vercel CDN.
```

No manual command needed. The only Vercel-side gotcha: **environment
variables**. The client needs:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_STRIPE_PUBLISHABLE_KEY=...     # for Stripe.js
VITE_GENERATE_NARRATIVE_URL=...      # the edge function URL
VITE_PURCHASES_OPEN=true             # opens purchases on the page; set it and the functions' secret PURCHASES_OPEN on the same day
VITE_CREDITS_OPEN=false              # only to close credits on the page, with the functions' secret CREDITS_OPEN; unset, they are open ("Credits" below)
```

**The engine service's client switch (docs/DESIGN_ENGINE_SERVICE.md, ENGINE-2):**

```
VITE_ENGINE_REMOTE=true              # generate through engine-generate; CLOSED unless exactly 'true'
VITE_ENGINE_GENERATE_URL=...         # optional; default VITE_SUPABASE_URL + /functions/v1/engine-generate
VITE_ENGINE_ADVANCE_URL=...          # reserved for engine-advance (not built; read by src/lib/engineRemote.js :: engineFunctionUrl)
```

`VITE_ENGINE_REMOTE` is read by `src/lib/engineRemote.js :: engineRemoteOpen` (and by
`src/lib/generationClient.js`, same rule): a missing, empty or misspelled value keeps
generation in the browser. Open, a generation the service cannot make (an imported
neighbour, reviewed homebrew, content tunables) is REFUSED with a typed error, never
made locally instead; leave it off until `engine-generate` is deployed and proven.

### Turning the engine service on

The owner's steps (docs/DESIGN_ENGINE_SERVICE.md "What the owner does"), once:

1. **Supabase:** confirm edge functions are enabled on the project, and read the plan's
   invocation allowance before launch (the plan page is the authority).
2. **GitHub:** the Supabase access token as a repository secret for the deploy job, so the
   functions ship from CI at a green commit rather than by hand.
3. **Vercel:** `VITE_ENGINE_REMOTE` — off until the service is proven, `true` at launch.
4. **The dials:** the rate limits in `supabase/functions/engine-generate/index.ts ::
   ENGINE_GENERATE_RATE_LIMITS` (20 a minute per account or IP; 200 a day per account, 40 a day
   per IP without one; staff unlimited), and the veto on any rule in the design. Forging without an account has one count for everybody
   together besides, in `system_config` under `engine_signed_out_rate_limit`
   (`{"capacity": 1200, "refill_per_sec": 20}`): a change holds within a minute without a deploy,
   and a capacity of 0 closes forging without an account. An account is never counted there.
   The changes of a saved settlement have a count of their own, `TOWN_CHANGE_RATE_LIMITS` in the
   same file (90 a minute and 1,000 a day per account; staff unlimited): it never touches the count
   of forgings, and one change may take more than one request (`WORK_BUDGET_MS`, 1,000 ms of
   working a request).

The order, every time it is turned on:

1. **Deploy the functions from a green commit:** `engine-generate` and `engine-version`
   (see "Edge function — manual" below; clean tree, pushed, CI-green commit only).
2. **Verify `engine-version`:** `GET <VITE_SUPABASE_URL>/functions/v1/engine-version` answers
   `{ engineVersion, builtFromCommit, deployedAt }`; `engineVersion` must equal
   `supabase/functions/_shared/engineBundle.meta.json :: engineVersion` at the commit Vercel
   will build (same engine on both sides; otherwise a pinned caller is answered 409
   `engine_version_retired`). `builtFromCommit` is the commit the bundle was BUILT from, not
   necessarily the one deployed; `deployedAt` is the bundle's build stamp.
3. **Set `VITE_ENGINE_REMOTE=true`** in Vercel → Project → Settings → Environment Variables
   (Production).
4. **Redeploy** (the value is baked in at build time). A build with the flag on also LEAVES
   THE GENERATOR OUT of the client (`vite.config.js :: engineAbsentWhenRemote`;
   `tests/build/engineAbsentWhenRemote.test.js`): no generation worker, no pipeline, no step
   registry in `dist/`.
5. **Watch:** generations today and this month by op and outcome — the first line of
   Admin → Analytics ("Engine generations (today / this month)"), read from the
   `engine_generate` rows engine-generate writes to `analytics_events` through
   `report_engine_generations` (migration 205, which must be applied for the line to load;
   until then it says so). The function's own invocations and errors stay in the Supabase
   dashboard (Edge Functions → engine-generate → Logs). Rotating the service-role key
   re-buckets every caller (`caller_hash` is an HMAC under that key), so per-caller counts
   restart from zero on rotation: harmless by design, expect it.

**What the engine service serves with the flag on:** a fresh generation, the DM
re-derivation and the surveyor's settlement preview (`engine-generate`'s `derive` op),
section regeneration of NPCs and history (its `regenSection` op), and the changes of a saved
settlement that work it over: an institution, a crisis, an export and an import, added or removed
(its `townChange` op; every other change of the town editor is worked in the browser). **What still does not, by
design, and what each says instead of crashing** (`src/lib/engineAbsentPaths.js`): the
surveyor's REALM preview says "Realm previews are not available in this build. Settlement
previews still are."; and three paths are launch-gated — the campaign content-binding review,
instant world (the realm builder and a shared world's page) and the custom-content sample.
For a non-staff account each shows the "Available at launch" teaser on its control (a shared
world's page shows the teaser's words), and for a staff account one plain sentence ("Content
change reviews are not available in this build." · "Instant worlds are not available in this
build." · "Custom content samples are not available in this build."). Try them on a Preview
deployment with the flag on before flipping Production.

**Rollback:** set `VITE_ENGINE_REMOTE` to anything but `true` (or delete it) → **Redeploy**.
The local engine is back in the next build; saved towns are unaffected either way.

**What stays in the browser regardless of the flag:** the world pulse
(`src/domain/worldPulse/`, the advance interval) runs client-side for this program (the
chair's ruling, 2026-11-04: campaign-scoped, saves larger than the request cap), and the
display prose pools and the dossier readers remain in the client — the known exposure the
design records for a later server-rendering step.

Set these in Vercel's dashboard → Project → Settings → Environment
Variables. Redeploy after changing them so the new values bake into the
client bundle.

**Sitemap (GALLERY-2 phase 2, 2026-07-17):** the gallery per-slug fan-out is
ON BY DEFAULT — `prebuild` (scripts/generate-sitemap.mjs) appends every public
`/gallery/:slug` whenever `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` exist
in the build env, which they do on Vercel per the block above (no extra flag
to set; `SITEMAP_INCLUDE_GALLERY=0` suppresses it). The COMMITTED
`public/sitemap.xml` is the offline artifact — static routes + the 15 gallery
facet hubs — and stays byte-pinned by tests/build/sitemap.test.js; the
deployed `dist/sitemap.xml` is the superset with slugs.

## Local preview — the DEV-only admin persona (ODQ §934.35)

**THE ORDER (the owner):** *"give me a dummy admin account for our preview
purposes only."* No account exists and no password is involved — the chair
creates neither. What exists is a **view**: one dev-server environment variable
seats the ROLE the client's own gates read, so the preview renders the admin
surface while the session stays exactly what it really is.

Put it in the preview worktree's `.env.local` (gitignored — `.gitignore:5` — and
loaded by Vite's default env handling, since `vite.config.js` sets no `envDir` or
`envPrefix`), then restart the dev server:

```
VITE_PREVIEW_ROLE=admin      # or: developer. Any other value is ignored.
```

What it does: `src/store/authSlice.js` resolves every auth writer's role through
it, so `isStaffRole` / `staffUnlocksPaidFeatures` answer true — the **Developer
Admin Panel** row appears in the account menu, `/admin` renders instead of
refusing, and every tier gate opens. The account menu wears a
`PREVIEW PERSONA · admin` marker the whole time, so a screenshot can never be
mistaken for a real session.

**What it deliberately does NOT do, and why that makes it safe:**

- **It sends nothing.** No header, no body field, no JWT claim, no profiles
  write. The Supabase client is built from the anon key alone. Every server gate
  — RLS, `current_user_is_privileged()`, the audited `admin-actions` function,
  `has_surveyor_entitlement()` — judges the REAL caller and refuses a persona
  exactly as it refuses a stranger. A preview admin SEES the admin chrome; it
  cannot read or write one row it was not already entitled to. Admin panels that
  fetch will therefore come back empty or 403 — that is correct, not a bug.
- **It cannot reach production.** The guard is
  `import.meta.env.DEV && import.meta.env.VITE_PREVIEW_ROLE`; Vite folds `DEV` to
  the literal `false` in a production build and Rollup drops the body, so the
  shipped bundle contains neither the mechanism nor the variable's name. Never
  set `VITE_PREVIEW_ROLE` in Vercel — it would do nothing, and
  `tests/build/previewPersonaAbsent.test.js` (VERIFY_DIST-gated) reds if the fold
  ever stops holding.
- **It is fail-closed.** Only `admin` and `developer` are honoured;
  `owner`, `staff`, `ADMIN` and anything else read as no persona at all.

Proofs: `tests/store/previewPersona.test.js` (active / inert / never-claimed) and
`tests/build/previewPersonaAbsent.test.js` (the dist scan).

## Database migrations (Supabase) — manual

Migrations live in `supabase/migrations/*.sql`. Each new migration is
applied on top of the current schema.

**Rehearse before production.** The current production-ledger gap is divided
into reviewed, bounded waves and must first pass on an isolated
production-shaped clone:

```bash
npm run ops:migrations:rehearse
# Then follow docs/ops/MIGRATION_REHEARSAL_RUNBOOK.md for the attended clone run.
```

The runner refuses local/unattested targets, stages no migration above the
current wave, records pre/post integrity queries, and emits a source-bound
receipt. A clone pass is required release evidence; it does not perform or
authorize a production write by itself.

For the attended production push:

Every Supabase command in this runbook names the CLI version (`npx supabase@2.122.0`), the same pin `scripts/deploy.sh` carries in `SUPABASE_CLI_VERSION`. A bare `npx supabase` resolves npm's `latest` tag, which became CLI 3.0.0 on 2026-11-02: it rejects this repository's `supabase/config.toml` (`[inbucket]`) and no longer takes `--project-ref`. Raise the pin deliberately, in both places, after checking the new CLI against the config and those flags.

```bash
# Link the local repo to your Supabase project (one-time):
npx supabase@2.122.0 login
npx supabase@2.122.0 link --project-ref <your-project-ref>

# Apply every pending migration:
npx supabase@2.122.0 db push

# Optional: verify the migration ran without errors:
npx supabase@2.122.0 db diff
```

**SECURITY — MUST APPLY.** Migrations **057, 059, 060** enforce account-status
writes and RLS (a disabled/banned account must not be able to write), **058**
scopes `system_config` public reads, **061** locks profile moderation columns,
and **062** closes three authz gaps (RLS on the analytics tables, drops the
un-audited privileged `profiles`-UPDATE bypass, column-locks owner
support-ticket edits). Migration **066** (Auth Phase 2) adds the
server-write-only `security_answers` bcrypt table. **128–130** strip the latent
pantheon from every public projection, **135** revokes the PUBLIC grant on the
role/tier RPC, and **136** lifts the world-snapshot deny census. A by-the-book
operator must never under-apply this trust-boundary set.

**Apply every file in `supabase/migrations/` in lexical order — do not stop at a
remembered number.** Migration numbers grow every release, so this guide
deliberately does NOT pin a "latest" number that would rot and cause an operator
to under-apply.

**Current migration head: `271_enhancements.sql`** (this
filename is kept current by a freshness pin — `tests/docs/deployRunbookFreshness.test.js`
derives the head from `supabase/migrations/` and fails the gate if this line drifts).
<!-- @enforced-by tests/docs/deployRunbookFreshness.test.js -->

This line records the head **on disk**, not a clearance to apply it: `195` carries its
own owner-gated, dark header (`AUTHORED, NOT DEPLOYED`), so whether it ships in a given
cutover is the owner's call — read that file's preamble before pushing.

`211_public_prose_text_projection.sql` (SW-B7b, STYLE-RULINGS-2 B10(a)) is additive: it restates
208's `_gallery_sanitize_public_json` with ONE more top-level token, `publicProse`. It needs 209
and 210 applied before it (both on their own lanes until STYLE-2-MERGE). A shared town shows its
composed blocks on the gallery and party pages only after its first save once the client that
stamps `publicProse` has shipped, so one save per shared town is owed. Name it to the owner; it
is never scripted.

`212_close_visitor_reach.sql` (GRANTS-1, the tenth chair's ruling G1) changes grants only: it
revokes execute from `public`, `anon` and `authenticated` on every function the migrations meant
for the server alone, by exact signature (a hosted project grants every new function to the two
roles by name). No table, column or row changes. Its page for the owner, with a read-only check
before and after: `docs/chair/2026-11-24/tenth/grants/` on the lane branch.

`213_close_staff_comment_seat_bucket_paths.sql` (SEC-BUILD, the fourteenth chair's point 130)
closes five paths: `set_featured`, `set_featured_map` and `set_curated` are revoked from `public`
and `anon` and refuse a caller with no role; the direct UPDATE rules of `gallery_comments` and
`founder_seats` are removed; the read rules of the `gallery-images`, `map-backdrops` and `avatars`
buckets are scoped to the caller's own folder (the buckets stay public); `ai_request_claims` gains
`request_fingerprint` and `claim_ai_request` takes it as a fourth argument. Every end-user write
rule on the seven tables pages write only through functions (comments, founder seats, votes,
reactions, the three report tables) is dropped by property, each named in a NOTICE; the direct
INSERT rule of `support_messages` requires a new ticket's defaults in the columns staff own, its
trigger checks a user's insert before taking a number and mints it, and the ticket owner's direct
UPDATE rule is removed. If the role applying it may not change `storage.objects`, the bucket part
prints a WARNING and the rest applies: set those three rules in the dashboard. No row changes. Deploy
the `generate-narrative` edge function with it: the function passes the fingerprint and refuses a
repeated request key. The owner's read-only checks come by message from the chair.
On 2026-12-02 the owner ran the statements of 213 that need no deploy by hand in the SQL editor
(its function replacements, its rule changes on the tables and its storage read rules, each
written to be safe twice); 213 is written to run cleanly over a database that already holds
them (rehearsed under PGlite on production's road at THE CLOSE). The parts that need the
release's deploy (the `generate-narrative` function above) are not done by that step.

`271_enhancements.sql` gives an enhancement its own charge (`spend_credits_at`) and keeps the finished
ones (`settlement_enhancements`). ORDER: 271 first, then the `generate-narrative` and `create-checkout`
edge functions, then the page. The function without 271 charges nothing and runs nothing ("unavailable
for now"); a page from before it names no price and is answered with the price instead of a run. An
enhancement is served by Claude alone, on the models its table names (`_shared/enhancePrice.ts`), and
reads no model override.

`204_bare_user_edit_ledgers_public.sql` (master's ledger-leak cure) is APPLIED in production
(the owner's push of 2026-12-02; `supabase/applied-head.json`). The working line's own
migrations, written as 204–212, were renumbered 205–213 at THE CLOSE so production's 204 keeps
its number.

`214_close_ledger_leak_cure_over_line_sanitizer.sql` (THE CLOSE) re-lays 204's cure over the
line's public sanitizer: 206, 207, 208 and 211 each re-create `_gallery_sanitize_public_json`
from 189's lineage without 204's root cure, and the last wins, so without 214 the chain
205..213 would serve every DM edit ledger whole again. It re-states that function (211's body,
the root return ending in 204's cure after the line's root pass) and 204's
`_gallery_carry_tie_role` (reading a directed tie's `from`/`to` before `npc1Id`/`npc2Id`).
Read projections only; no table, column, rule, row or stored data. It must be pushed in the
same act as 205..213, never left behind them.

`215_party_link_live_stamp.sql` (LIVE, the owner's request of 2026-12-05: "Update open pages live")
adds `settlements.party_live` (false for every row), a private table `settlement_party_live`
(row level security on, no rule, no client grant), `_party_link_served` (what the link serves from
a row; no client may call it), a SECURITY DEFINER trigger that keeps a stamp there for a live town,
the read `get_unlisted_dossier_version(text)` (the stamp or null), and re-states
`get_unlisted_dossier` (create or replace, its grants kept) to build 209's object from the row
function plus the one key `live`, without the gallery snapshot's time. No stored data is
rewritten; every town starts off. Push it after 205..214. A client shipped before it is pushed keeps every page as
today (the switch's write fails visibly and the key `live` is absent, so no page polls).

`216_event_log_public_mask.sql` (LOG-MASK) makes the event log served with the same mask as the
record: a hidden power's name is replaced by the same phrase in every line. It adds six helper
functions no client may call and re-states `get_gallery_dossier` and `get_gallery_map` (create or
replace, their grants kept; a shared map serves a member's log only when the member is canon by
105's own condition). Read projections only; no table, column, rule, row or stored data. Push it
after 205..215.

`217_hidden_power_any_case.sql` (SERVER-VEIL) masks a hidden power's name in any letter case, in the
served record and in the served event log alike, and reads a hidden power's name from a save of the
old roster shape (keyed `name`), each power's name by one rule on both sides. It adds four helper functions no client may call and re-states the
public sanitizer and three of 216's helpers (create or replace, their grants kept). Read projections
only; no table, column, rule, row or stored data. Push it after 205..216.

`218` to `224` are authored, never applied by a builder: the owner applies each by hand.

`218_gallery_comment_votes.sql` (GALLERY VISITOR 1, unit 2) adds one up vote on a live Gallery comment, given and taken
back by a signed-in reader through one function that re-checks sign-in and account status under its own rate key. The
read gives each live comment's count and whether the caller voted, and names no voter. There is no down vote. Additive.
Push it after 125, 169 and 172; until it is pushed the client's switch `GALLERY_COMMENT_VOTES_ON` stays off.

`219_gallery_reaction_one_pick.sql` (GALLERY VISITOR 1, unit (48)) makes "Readers say" one pick per signed-in account per
settlement: another phrase moves the pick, the same phrase takes it off, and the settlement's maker cannot pick on it.
Where an account holds several rows on one settlement, its newest is kept and the rest removed (its rollback does not
restore them). Push it after 145, 125 and 213, before the deploy.

`220_gallery_maker_identity.sql` (GALLERY VISITOR 1, units (52) and (53)) re-creates `get_gallery_dossier` with one more
column, `maker_name`: the maker's public name only when the maker opted in to a public identity, else null. Its grants
stand as 204 left them; nothing else is served or changed.

`221_gallery_comment_replies.sql` (COMMUNITY REPLIES 1) adds one level of replies to a live Gallery comment, written under
the same gates as a comment; @names that make a notice only for an account that may be named on that settlement; notices
read, marked read and cleared only by their own account, through functions alone; the maker's one pin; and comments
paged 20 at a time. Additive. Push it after 220, and after 125, 169, 172, 195 and 218.

`222_share_one_way.sql` (SHARE MODEL 1) shares a saved settlement one way at a time: Public, a private link, or not shared,
never two at once. A private link made Public is parked and comes back when the settlement is made a private link again.
No switch deletes anything of the community, and nothing of it is served or written while the settlement is not Public.
It adds the Summary (160 characters) beside the Description (4,000 visible characters), each limit held on every write.
Push it after 220 and 221; its rollback is by hand, in the file's order.

`223_gallery_maker_picture.sql` (GALLERY VISITOR 1, unit (54)) adds `profiles.avatar_key`, a random key per profile that
no user can write, keys the avatars bucket's four rules to the caller's own key, and re-creates `get_gallery_dossier` with
one more column, `maker_avatar`, served only when the maker opted in and the picture is the maker's own upload. It grants
nothing new. Push it with or after 222.

`224_gallery_from_the_maker.sql` (GALLERY VISITOR 1) adds `list_gallery_from_maker`: the maker's other settlements listed in
the Gallery, 20 a page, most liked and viewed first, each only while listed and in good standing. It serves no maker name
and no field the older read does not serve; its execute grant is the older read's. Push it after 223.

**Read these preambles before the push, whatever the head number says.** Most
migrations are additive and need no separate reading; these are the pending ones whose
posture an operator has to know, and they stay listed here after they are applied
because the fact does not expire:

- `188_reviewed_supply_chain_persistence.sql` — the one migration in the train that acts
  **at push time**: its `DO $$` block runs during `db push` itself and quarantines every
  legacy `custom_content_definitions` row with `category = 'supplyChains'`, deleting, per
  owner, the pack activations, environment revisions, environments, pack versions, packs
  and the definition itself — real users' custom content. It is a **receipted quarantine**,
  not raw deletion: the content is serialised into `public.application_command_journal`
  under command kind `content.reviewed-supply-chain.legacy-quarantine` before any delete,
  and the block raises rather than proceeds if the receipt does not verify — recoverable
  from the journal in principle, but there is no down script. Read its preamble before
  pushing: the later migration labelled DESTRUCTIVE (198) acts only when its scheduled
  jobs run, while this one acts during the push itself.
- `197_consent_person_adjacent_default.sql` — a **DATA** migration. It rewrites existing
  `profiles.telemetry_consent` rows under a provenance predicate. It creates nothing, so
  a schema diff will not show you what it did; the preamble states which rows it touches
  and why the reversal is manual rather than scripted.
- `198_retention_numbers.sql` — the first **DESTRUCTIVE** migration in the train. Once
  the nightly and monthly jobs run under it, raw `analytics_events` are deleted past 90
  days and exported research rows past 400. Both prunes fail closed, and the 90-day
  window only activates after the cohort aggregate is backfilled — but deletion is not
  reversible by any down script, so PITR is the only recovery. Read its preamble and its
  `-- @rollback:` note before pushing it.

Do **not** hand-count from a fixed starting migration — `db push` applies EVERY
pending migration on top of the current schema, in order, and self-corrects
regardless of how far behind prod is. They must land before the corresponding
client and ordinary functions. The two durable workers are deliberately deployed
inert before migrations 175/180, and `stripe-webhook` is held until migration
181's lease RPC is visible through PostgREST; `scripts/deploy.sh` enforces that
two-phase exception. Confirm applied vs pending (don't trust any number written
here — ask the tooling):

```bash
npx supabase@2.122.0 migration list   # applied (local + remote) vs pending — the authority
npx supabase@2.122.0 db diff          # an empty diff means remote schema matches the tree
```

**Is prod actually at head?** Three in-repo checks answer this:

- `npm run validate:migration-head` reads the checked-in applied-head ledger
  (`supabase/applied-head.json`) and warns when prod is behind the repo head — the
  documented-normal commit→deploy window. Bump `appliedHead` only *after* a
  successful `db push`.
- The live probe: `SUPABASE_MIGRATION_HEAD=<live head number> npm run
  validate:migration-head` compares the live DB head against the repo head and
  fails hard on a mismatch (use it in the deploy pipeline, where a live DB exists).
- `npm run ops:post-deploy` independently reads the live history through a
  transaction-forced read-only connection, compares it with the filesystem
  head, and includes that result in the final release receipt.

**Edge functions are the one UNGATED path to production — deploy them by hand,
deliberately.** The client deploy is fail-closed CI-gated (`vercel-ignore-build.mjs`)
and the DB has the `applied-head.json` currency gate, but edge functions ship via a
bare `npx supabase@2.122.0 functions deploy` (or `scripts/deploy.sh`) straight from whatever
your **local working tree** contains. Nothing checks that CI is green, nothing checks
the tree is clean, and — unlike the migration ledger — nothing records which commit's
functions are live. This matters because the edge layer IS the money + auth trust
boundary (`stripe-webhook`, `create-checkout`, `auth-recovery`). Two consequences to
guard against by discipline:

- **Deploy only from a clean tree at a pushed, CI-green commit.** Before deploying any
  function, confirm `git status` is clean and the commit you're on is the one CI passed.
  Deploying with local edits present ships bytes that were never tested and that no
  reviewer saw. Note the deploying commit SHA in your deploy record (there is no
  automated ledger to consult later).
- **`npm run check:edge-behavior` is FAIL-OPEN on a missing toolchain.** It runs the
  edge behavioral suite when `deno` is on `PATH`, but **exits 0 (skips) when deno is
  absent** — so a green local run does NOT prove the edge functions were exercised.
  Install deno so the pre-push hook actually gates them, and never treat a "skipped"
  edge check as a pass. CI's separate `deno-tests` job is the real gate, which is
  exactly why you must only deploy from a commit that job passed.
  (`npm run check:full` = `check` + `check:edge-behavior` mirrors everything CI runs.)

There are 34 functions total — deploy all of them on a first cutover.

## Edge function — manual

The `generate-narrative` edge function depends on the bundled
aiGrounding contract at `supabase/functions/_shared/aiGroundingBundle.js`.
**Rebuild it BEFORE deploying** if anything under `src/domain/` has
changed since the last bundle:

```bash
npm run build:edge-shared
# Verify the freshness contract:
npm test -- tests/edgeFunctions/aiGroundingBundle.freshness.test.js
```

Deploy them. **The canonical path is `bash scripts/deploy.sh`** — it
auto-discovers every `supabase/functions/*` directory (skipping `_shared`) and
derives each one's `--no-verify-jwt` flag from `config.toml`, so a newly-added
function can never be silently left undeployed and the platform JWT gate can never
drift from config. It bootstraps the deletion/refund workers and their shared
secrets before `db push`, waits for both routes to answer their non-mutating
method probe, activates and verifies both migration-seeded dispatcher rows
immediately afterward, then readiness-probes the migration-181 lease RPC before
creating or deploying the Stripe webhook.

**On the project that already runs the site, answer 3 at its second question.** That
applies every migration still pending, deploys the functions, switches on the two timed
workers (closing accounts, returning payments) and leaves the prices, the payment
endpoint and the secrets as they are. Answer 2 makes new prices (the amounts of
`src/config/pricing.js`), a new payment endpoint and the payment secrets: for a project
set up from nothing, and once on the day purchases open, with the live payment key and
before the first plan is sold. A plan bought on an older price would renew without its
monthly credits, so the script stops where one is running. A secret left blank there
stays as it is set; the older endpoint is then taken away by hand.

To deploy by hand, preserve that ordering
and mirror what the script derives — the eighteen self-authenticating functions get
`--no-verify-jwt`, the sixteen authenticated ones get no flag:

```bash
# verify_jwt = false (self-authenticating — signature, shared secret, or anon path):
npx supabase@2.122.0 functions deploy stripe-webhook --no-verify-jwt          # Stripe posts a signature, not a JWT
npx supabase@2.122.0 functions deploy verify-single-dossier --no-verify-jwt   # Stripe session id, not auth
npx supabase@2.122.0 functions deploy ingest-events --no-verify-jwt           # anonymous analytics sink
npx supabase@2.122.0 functions deploy log-client-error --no-verify-jwt        # anonymous crash-report sink
npx supabase@2.122.0 functions deploy analytics-export --no-verify-jwt        # x-export-secret shared secret (cron)
npx supabase@2.122.0 functions deploy pricing-resync-cron --no-verify-jwt     # x-cron-secret shared secret (nightly)
npx supabase@2.122.0 functions deploy send-email --no-verify-jwt              # per-template self-auth + anon cap-warning
npx supabase@2.122.0 functions deploy auth-recovery --no-verify-jwt           # logged-out password recovery (no JWT)
npx supabase@2.122.0 functions deploy og-image --no-verify-jwt                # social-unfurl bots (no JWT), public data only
npx supabase@2.122.0 functions deploy health --no-verify-jwt                  # uptime liveness + deep DB probe (no JWT)
npx supabase@2.122.0 functions deploy founder-transfer --no-verify-jwt        # run_due cron x-cron-secret; user actions self-auth in-handler
npx supabase@2.122.0 functions deploy retention-warning-cron --no-verify-jwt  # nightly pg_net cron, x-cron-secret shared secret
npx supabase@2.122.0 functions deploy account-deletion-worker --no-verify-jwt # hourly durable deletion cleanup, x-cron-secret
npx supabase@2.122.0 functions deploy payment-refund-worker --no-verify-jwt   # five-minute durable Stripe refund recovery, x-cron-secret
npx supabase@2.122.0 functions deploy operator-message-worker --no-verify-jwt # disabled-by-default leased broadcast courier, x-cron-secret
npx supabase@2.122.0 functions deploy unsubscribe --no-verify-jwt             # public GET-confirm / POST opt-out token boundary
npx supabase@2.122.0 functions deploy engine-generate --no-verify-jwt         # the engine service: optional Bearer JWT resolved in-handler, anonymous metered per IP
npx supabase@2.122.0 functions deploy engine-version --no-verify-jwt          # public read of the engine bundle's version stamp (no user data)
# verify_jwt = true (require an authenticated user — no flag):
npx supabase@2.122.0 functions deploy create-checkout
npx supabase@2.122.0 functions deploy verify-checkout-session                 # account-bound checkout verification
npx supabase@2.122.0 functions deploy create-customer-portal                  # "Manage subscription" billing portal
npx supabase@2.122.0 functions deploy generate-narrative
npx supabase@2.122.0 functions deploy generate-chronicle
npx supabase@2.122.0 functions deploy ai-analyst                             # Surveyor S1 analyst (requires ANTHROPIC_API_KEY)
npx supabase@2.122.0 functions deploy surveyor-byok                          # Surveyor BYOK key verification + health
npx supabase@2.122.0 functions deploy interview                               # V-1 THE INTERVIEW — cited answers + conjecture register (JWT + entitlement, metered 'analysis')
npx supabase@2.122.0 functions deploy interpret-session                       # Surveyor S3 intent compiler (JWT + entitlement + kill-switch)
npx supabase@2.122.0 functions deploy parley                                  # Surveyor S3 in-character parley (JWT + entitlement + kill-switch)
npx supabase@2.122.0 functions deploy custom-content                          # Surveyor S4 custom-content compiler (JWT + entitlement + kill-switch)
npx supabase@2.122.0 functions deploy construct-settlement                    # Surveyor S5 settlement construction (JWT + entitlement + kill-switch)
npx supabase@2.122.0 functions deploy construct-realm                         # Surveyor S6 realm construction (JWT + entitlement + kill-switch)
npx supabase@2.122.0 functions deploy surveyor-autonomy                       # Surveyor S7 autonomy composer (JWT + entitlement + kill-switch)
npx supabase@2.122.0 functions deploy account-actions
npx supabase@2.122.0 functions deploy admin-actions
```

There are **34 deployable functions** (every `supabase/functions/*` dir except
`_shared`) — deploy all of them on a first cutover. The eighteen `verify_jwt = false`
and sixteen `verify_jwt = true` postures above are pinned in `config.toml`, the
single source of truth `deploy.sh` parses. The freshness pin
(`tests/docs/deployRunbookFreshness.test.js`) fails the gate if any function dir
stops being named here. <!-- @enforced-by tests/docs/deployRunbookFreshness.test.js -->

Set the required env vars in the Supabase dashboard → Project →
Functions → Secrets.

**⛔ EVERY NAME THE FUNCTIONS READ IS LISTED BELOW, AND THE LIST IS DERIVED.**
`tests/docs/deployRunbookFreshness.test.js` scans `supabase/functions/**` for
every environment name the deployed code actually consumes and requires each one
to appear in this section or in that file's allowlist with a written reason. The
scan has four arms because the code has four spellings — a literal
`Deno.env.get('NAME')`, a name held in a `const` and read through it (all three
durable-worker cron secrets are written that way), a name read through an
injected env getter (the mail adapter), and a name read through a RUNTIME-GUARDED
alias (`const deno = (globalThis as any).Deno` or a `readEnv('NAME')` helper),
which is how a module that vitest also imports under Node — where the `Deno`
global does not exist — is obliged to be written. `TURNSTILE_SECRET_KEY` below
was consumed by two live money-path doors in exactly that spelling while being
invisible to the first three arms. A one-arm scan reports a comfortable,
complete-looking subset and misses precisely the secrets a first cutover cannot
run without. <!-- @enforced-by tests/docs/deployRunbookFreshness.test.js -->

**Money — a first cutover cannot take payment without these.**

```
STRIPE_SECRET_KEY            # webhook, checkout, portal, and dossier verification
PURCHASES_OPEN               # exactly `true` lets a purchase start; anything else keeps every
                             #   checkout closed on the server, whatever the page says. Set it
                             #   on the day purchases open, with the page's VITE_PURCHASES_OPEN.
                             #   It opens the monthly plan, seats, transfers and automatic
                             #   reloading. Credits are not asked of it.
CREDITS_OPEN                 # leave it unset: packs of credits are sold and enhancements paid.
                             #   `false` closes both at the next press, whatever the page shows.
CREDITS_TESTERS              # account ids with commas between: while credits are closed, these
                             #   accounts may still buy and spend them, to try what was mended.
STRIPE_AUTOMATIC_TAX         # exactly `true` lets Stripe work out the tax and add it. First, on
                             #   Stripe's side: Tax switched on with the head office's address and a
                             #   preset tax code, and a registration for each place tax is owed in (without one it adds none).
STRIPE_WEBHOOK_SECRET        # stripe-webhook signature verification
STRIPE_PRICE_PREMIUM         # per the PRICE_MAP in create-checkout
STRIPE_PRICE_SINGLE_DOSSIER  # off sale; leave it as it is where it is set
STRIPE_PRICE_SURVEYOR        # ⛔ UNSET => '' => create-checkout THROWS "Price ID not
                             #   configured for surveyor" at the FIRST Surveyor purchase,
                             #   and stripe-webhook cannot match the Surveyor line item.
STRIPE_PRICE_SEAT_TRANSFER   # ⛔ founder-transfer's paid seat-transfer checkout; unset
                             #   means the transfer flow cannot price a session.
STRIPE_PRICE_CREDITS_5       # the credit packs, all nine; 25, 60 and 130 are sold. A pack whose price id is
STRIPE_PRICE_CREDITS_10      #   unset is refused ("The checkout did not open. Try again.") — deliberate
STRIPE_PRICE_CREDITS_15      #   (LAW 1: unset env => '' => no silent wrong charge), but
STRIPE_PRICE_CREDITS_25      #   silent. Set every pack you intend to sell.
STRIPE_PRICE_CREDITS_40
STRIPE_PRICE_CREDITS_50
STRIPE_PRICE_CREDITS_60
STRIPE_PRICE_CREDITS_130
STRIPE_PRICE_CREDITS_150
STRIPE_CONNECT_ENABLED       # truthy turns on founder-transfer's Connect payout arm;
                             #   absent (the default) keeps it off.
```

**Platform and identity.**

```
SUPABASE_URL                 # already set by Supabase
SUPABASE_ANON_KEY            # already set by Supabase
SUPABASE_SERVICE_ROLE_KEY    # required for admin operations
CLIENT_URL                   # e.g. https://settlementforge.com
ALLOWED_ORIGINS              # comma-separated CORS allowlist; the first entry is the
                             #   CLIENT_URL fallback for founder-transfer
APP_URL                      # auth-recovery's redirect base
PUBLIC_SITE_URL              # APP_URL's fallback, same purpose
OG_ASSET_ORIGIN              # og-image asset origin; defaults to the site origin
OWNER_EMAIL                  # the owner-only branch in account-actions + admin-actions
DELETION_GRACE_DAYS          # account-actions deletion grace window (integer)
RELEASE                      # release id echoed by health; VITE_RELEASE is its fallback
VITE_RELEASE
```

**AI providers.** Model names all carry an in-code default, so an unset model
override is safe; an unset **key** is not.

```
ANTHROPIC_API_KEY            # generate-narrative, generate-chronicle, ai-analyst and
                             #   every Surveyor compiler
# BYOK (ai-analyst): also set the pgcrypto passphrase for surveyor_byok_keys. The vault's
# entry `surveyor_byok_secret` is read first (migration 251), the DB setting
# `app.settings.byok_secret` second; where keys were already saved under the setting, give the
# entry that same word. BYOK is fail-closed/unavailable until one of them is configured.
OPENAI_API_KEY               # ⛔ generate-narrative's OpenAI arm (never an enhancement).
                             #   Unset => '' => that provider path cannot authenticate.
ANTHROPIC_CLAUDE_OPUS_4_8_MODEL     # optional per-deploy model overrides
ANTHROPIC_CLAUDE_SONNET_4_6_MODEL
ANTHROPIC_CLAUDE_SONNET_4_5_MODEL
ANTHROPIC_CLAUDE_HAIKU_4_5_MODEL
OPENAI_GPT_5_2_MODEL
OPENAI_GPT_5_MINI_MODEL
OPENAI_GPT_5_NANO_MODEL
OPENAI_GPT_4_1_MODEL
OPENAI_GPT_4_1_MINI_MODEL
SURVEYOR_CANARY_SECRET       # ⛔ seeds the per-account canary every Surveyor compiler
                             #   stamps. Unset => '' => every account shares one canary,
                             #   so a leaked prompt cannot be attributed.
```

**Mail.** The adapter is provider-neutral and reads its names through an injected
getter, which is why the census needs a third scan arm to see them at all.

```
EMAIL_PROVIDER               # 'resend' (default) or 'postmark'; unknown falls back
RESEND_API_KEY               # send-email + referral/auth/transfer mail (Resend)
RESEND_FROM_EMAIL            # verified sender address
POSTMARK_SERVER_TOKEN        # only when EMAIL_PROVIDER=postmark
POSTMARK_FROM_EMAIL          # only when EMAIL_PROVIDER=postmark
```

**Analytics and export.**

```
ANALYTICS_HASH_PEPPER        # ⛔ pepper for the device/actor hash in ingest-events and
                             #   log-client-error. Unset => '' => the hash degenerates and
                             #   DEVICE-ACTOR LINKAGE IS SILENTLY LOST. Nothing errors,
                             #   nothing is logged; the data is simply never joinable.
EXPORT_SHARED_SECRET         # ⛔ analytics-export's x-export-secret. Unset => '' => the
                             #   private research export cannot authenticate its caller.
```

**Human verification (Cloudflare Turnstile) — this secret stays UNSET.** Listed here
because the code reads it, not because the cutover sets it. The check on the sign-in roads
does not use it: that one is switched by `VITE_TURNSTILE_SITE_KEY` in the site's build and
by the protection at the sign-in service (docs/PERIMETER_RUNBOOK.md, "Turnstile human
verification"). Setting the secret below is a security-posture change on a paid surface and
is the owner's call, not the operator's.

```
TURNSTILE_SECRET_KEY         # ⚠ LEAVE UNSET: the payment pages send no token yet. Unset,
                             #   verifyTurnstile returns { ok:true, enforced:false } and
                             #   every legitimate flow is byte-identical. It gates two
                             #   doors — the checkout-session door (create-checkout) and the
                             #   single-dossier verification door (verify-single-dossier).
                             #   SETTING IT ENFORCES human verification: the first FAILS
                             #   CLOSED on a missing or unverified token, so the payment
                             #   pages must send one FIRST.
```

**Cron and durable-worker shared secrets.** Each is a high-entropy value shared
with a `pg_net` dispatcher row. The first two are also written by the canonical
deploy script; the last three are not, and are the ones a by-the-book manual
cutover has historically missed.

```
ACCOUNT_DELETION_CRON_SECRET # pg_net deletion worker (deploy.sh sets this)
PAYMENT_REFUND_CRON_SECRET   # pg_net refund worker (deploy.sh sets this)
PRICING_RESYNC_CRON_SECRET   # ⛔ nightly pricing-resync-cron; unset => the handler has no
                             #   expected secret and the nightly resync never runs.
RETENTION_WARNING_CRON_SECRET # ⛔ nightly retention-warning-cron, same shape.
FOUNDER_TRANSFER_CRON_SECRET # ⛔ founder-transfer's run_due sweep, same shape.
```

`OPERATOR_MESSAGE_CRON_SECRET` is intentionally **not** in the required-secret
list for this release, and it is the one consumed name the freshness pin carries
as an explicit allowlist row rather than a required secret. Deploying the function
is safe, but do not set that secret or activate its database dispatcher yet; the
broadcast courier is deliberately shipping dormant as described below.

⚠ **The pin now runs in BOTH directions:** every CONSUMED name must be
documented here, and every DOCUMENTED name must still be consumed. The reverse
arm was a **recorded deferral, not an oversight**, and it is now **discharged** —
this paragraph records that it closed. The worked example was this runbook's
own: with the founder purchase path abolished (ODQ §118, landed at §134.1) but
its price id still listed above, `STRIPE_PRICE_FOUNDER_LIFETIME` sat documented
and unconsumed and would have redded a bidirectional pin on that line alone.
WEB-8 struck the line (ODQ §473, "52 → 51 secrets"), the name is now neither
documented nor consumed, and the reverse direction measures zero.
<!-- @enforced-by tests/docs/deployRunbookFreshness.test.js -->

An undocumented secret nobody sets breaks a cutover. A documented secret nobody
reads is not merely inert: it is a standing instruction to set something that
does nothing, and an operator who finds one stale row trusts the next one less.
If a secret must ever be documented AHEAD of the code that will read it, add a
row to `REVERSE_ALLOWLIST` in the pin **naming the car that will consume it**,
and delete the row in the same commit that lands that code.

### Activate the durable account-deletion worker

Migration 175 deliberately replaces the old SQL-only deletion cron with an
inert-until-configured Edge dispatch. To minimize the paused window, set the
function secret and deploy `account-deletion-worker` before applying 175 (it
remains inert while the config row is absent). Applying 175 unschedules the old
cron immediately; apply it and update the database config in the same maintenance
window. Deletions safely remain queued meanwhile. Use one high-entropy value in
both places:

The canonical script performs and verifies this whole sequence. On a re-deploy it
reuses the secret already stored in the private dispatcher row; on first install
it generates one. The commands below are the manual equivalent.

```bash
npx supabase@2.122.0 secrets set ACCOUNT_DELETION_CRON_SECRET='<random-secret>'
```

```sql
-- Service-role/operator SQL only. system_config is not public-readable.
update public.system_config
   set value = value || jsonb_build_object(
     'url', 'https://<project-ref>.supabase.co/functions/v1/account-deletion-worker',
     'secret', '<the same random secret>'
   )
 where key = 'account_deletion_cron';
```

Until both `url` and `secret` are non-empty, the hourly dispatcher returns
`not_configured` and does no work. Set `enabled=false` in that row to pause
dispatch without losing queued jobs. `STRIPE_SECRET_KEY` is also required to
finish any queued account that still has billing linkage; without it the job
stays retryable and the deletion request remains `processing`. Completion
irreversibly soft-deletes the GoTrue user (replacing its id with a hash and
removing its login identities, credentials, and sessions), deletes linked
Stripe customers, and only then marks the request done.

### Activate the durable payment-refund worker

Migration 180 turns migration 177's durable refund records into an unattended
recovery queue. Deploy `payment-refund-worker` and set its secret before applying
180; it remains inert while the config row is absent. Then apply migrations and
set the same high-entropy secret in the private dispatcher row:

The canonical script performs this in the same two-phase bootstrap as account
deletion and refuses to finish unless the persisted row has `enabled=true`, the
deployed worker URL, and the exact function-side secret.

```bash
npx supabase@2.122.0 secrets set PAYMENT_REFUND_CRON_SECRET='<random-secret>'
```

```sql
-- Service-role/operator SQL only. system_config is not public-readable.
update public.system_config
   set value = value || jsonb_build_object(
     'url', 'https://<project-ref>.supabase.co/functions/v1/payment-refund-worker',
     'secret', '<the same random secret>'
   )
 where key = 'payment_refund_recovery_cron';
```

Until both values are non-empty, the five-minute dispatcher returns
`not_configured` and performs no claims. Set `enabled=false` to pause without
losing obligations. `STRIPE_SECRET_KEY` is required; when it is absent or Stripe
is transiently unavailable, the leased row is released into bounded durable
retry instead of being marked refunded. Recovery reuses the original
idempotency key and rebuilds Stripe metadata only from immutable obligation
identity; nullable user, auto-reload-attempt, and Checkout links stay
database-only so later fill/null transitions cannot change replay parameters.

### Keep the Operator Messages courier disabled

Deploy `operator-message-worker` and `unsubscribe` with the rest of the function
inventory, but leave the private `operator_message_delivery_cron` row exactly as
migration 194 seeds it: `enabled=false`, `url=null`, and `secret=null`. Do not set
`OPERATOR_MESSAGE_CRON_SECRET` in this rollout. Those three independent gates
make the service-role worker inert even though its route exists; queued broadcast
jobs remain durable and Account Messages remains the correctness path.

Activation is a separate, attended owner operation after provider throughput and
an end-to-end consent/unsubscribe drill have been reviewed. The drill must also
run two concurrent workers against one eligible recipient, expire a lease before
recipient claim, and crash after provider acceptance but before terminal receipt
write. Verify that only a lease-token-bound CAS claim can send and that an
abandoned `sending` attempt becomes terminal `delivery_outcome_unknown` rather
than eligible for resend. This change neither authorizes activation nor supplies
activation SQL. Direct notices and
warning/ban notices still attempt provider-neutral email immediately after the
authoritative database transaction; a missing mail provider is recorded as
`skipped` and never rolls back the in-account message.

Legacy SKU keys (`credits_5`, `credits_15`, `credits_40`, etc.) are
kept in the price map for refund/replay continuity — set them if you
want old refund links to resolve, otherwise leave them unset.

### Refreshing the vendored edge modules

The edge functions' remote imports (`https://esm.sh/…`, `https://deno.land/std@…`) are
**vendored**: `deno.json` carries `"vendor": true`, and the modules live under `vendor/`,
committed whole. CI's `deno-tests` job and the local `check:edge-behavior` leg read them from
there with the frozen lock and never fetch the hosts — esm.sh served two different builds of
one pinned URL within two days (ODQ §934.103), so a lock that only pinned hashes could never
be stable. Deno treats a vendored file as local and does not re-hash it, so
`tests/build/edgeVendorLock.test.js` is where the lock keeps its grip: every runtime module
the lock pins must be present in `vendor/` with exactly the locked bytes.

To bump or add a remote import, on a machine that reaches esm.sh:

```bash
# 1. edit the import URL(s) under supabase/functions/
# 2. re-vendor the whole graph and re-pin the lock to the bytes served now
deno install --entrypoint --frozen=false $(find supabase/functions -name '*.ts' | sort)
# 3. the type-check pulls the type declarations (X-TypeScript-Types) into vendor/ too
deno task check:edge && deno task test:edge
# 4. review the vendor/ diff like any other third-party change, then commit
git add -A vendor deno.lock && git commit
```

`vendor/**/dist/` is un-ignored in `.gitignore` on purpose (esm.sh paths carry `dist/`
directories the build-output pattern would otherwise hide). The production deploy
(`supabase functions deploy`) bundles from the sources as before; the vendored tree changes
nothing about what ships.

## Stripe webhook endpoint

Set the webhook destination in Stripe dashboard → Developers →
Webhooks → Add endpoint:

```
URL:    https://<your-supabase-project>.supabase.co/functions/v1/stripe-webhook
Events: checkout.session.completed,
        checkout.session.async_payment_succeeded,
        checkout.session.async_payment_failed,
        checkout.session.expired,
        payment_intent.succeeded,
        payment_intent.payment_failed,
        refund.created,
        refund.updated,
        refund.failed,
        invoice.paid,
        invoice.payment_succeeded,
        invoice.payment_failed,
        charge.refunded,
        charge.dispute.created,
        charge.dispute.funds_withdrawn,
        customer.subscription.updated,
        customer.subscription.deleted
```

Make the endpoint with API version `2023-10-16`, the version every function's calls are
pinned to (`scripts/deploy.sh` sends it as `api_version`). An endpoint that already stands
keeps the version it was made with: make it anew, and take the older one away.
`stripe-webhook` logs one `api_version` line for each notice in another version.

Copy the signing secret into `STRIPE_WEBHOOK_SECRET` (above).

Migration 181 retains its direct-table claim only as transitional compatibility
for an older webhook instance during a rolling deployment. It is not the canonical
cutover path: `scripts/deploy.sh` calls `claim_stripe_webhook_event` with an empty
event id and waits for the expected non-mutating `event id is required` response
before it creates the endpoint or deploys `stripe-webhook`. That response proves
PostgREST has reloaded the RPC schema; a lingering `PGRST202` aborts the cutover
instead of exposing the crash-weaker legacy claim. Retire the fallback/default
after every pre-181 webhook instance has been removed.

After cutover, monitor the two durable external-work queues:

```sql
select status, count(*) from public.account_deletion_cleanup_jobs group by status;
select status, count(*) from public.payment_refund_obligations group by status;
```

Deletion jobs in `retry` and refund obligations in `pending` or
`requires_action` should advance on later worker runs. A refund in `failed` or
`canceled` is terminal and requires operator review/manual reimbursement; never
delete the row to make the dashboard look green.

## Credits

Packs of credits are on sale, and enhancements are paid, as soon as the functions and the site are out; everything else stays closed.
No switch is set for it. What has to stand first is the payment side, in this order:

1. Keys and prices: `bash scripts/deploy.sh`, answer 2, with the live payment key. It makes the prices, the payment
   endpoint and the secrets. Until it has run, a pack is refused and nothing is charged. Take the older payment endpoint away by hand.
2. Your own purchase: on the live site buy the smallest pack, and see the credits arrive.
3. One enhancement looked at: with the same account, make one, read it, open its PDFs, and see what the credits' history says.
4. The refund of an untouched pack, tried once in the payment service's test mode: buy a pack, spend nothing, refund it whole,
   and see the credits go.

To close them for a fault: the secret `CREDITS_OPEN` = `false`. That holds at the next press, whatever the page shows; for the page
to say so too, `VITE_CREDITS_OPEN` = `false` and a new build. To try the cure before they open again, set `CREDITS_TESTERS` to the id
of your own account. To open them again, take all three away.

## Pre-deploy sanity check

Run locally before pushing:

```bash
npm run check        # the full 17-stage gate (validate → typecheck → lint → test → build → verify:dist)
npm run build:edge-shared   # regenerate bundle if src/domain/ changed
npm run ops:migrations:rehearse   # review the exact applied-head → repo-head waves
```

The code/build commands must pass exit code 0. The migration plan must match the
reviewed clone-rehearsal receipt. Any drift after that receipt invalidates it.

## Post-deploy release proof

After Vercel, migrations, dispatcher activation, and edge functions are live,
run the fail-closed verifier:

```bash
POST_DEPLOY_DATABASE_URL='postgresql://release_verifier:REDACTED@db.production-ref.supabase.co:5432/postgres?sslmode=verify-full' \
SF_PRODUCTION_DATABASE_HOST='db.production-ref.supabase.co' \
SUPABASE_URL='https://production-ref.supabase.co' \
SUPABASE_SERVICE_ROLE_KEY='REDACTED' \
npm run ops:post-deploy -- \
  --health 'edge=https://production-ref.functions.supabase.co/health?deep=1' \
  --receipt /secure/release/post-deploy.json
```

Run from the clean commit that should be deployed. A release receipt is written
only when both live `/api/release` identities, application/map CSP and pinned
map artifact, public deep health, contiguous migration history, and combined
external-obligation/application-command severity all pass. Full configuration,
evidence fields, and failure actions are in
`docs/ops/POST_DEPLOY_VERIFICATION_RUNBOOK.md`.

## Rollback

The simplest rollback is to revert the bad commit and push:

```bash
git revert <bad-sha>
git push origin master
```

Vercel will auto-deploy the revert. For an edge-function regression,
also re-deploy from the prior good commit:

```bash
git checkout <good-sha> -- supabase/functions/<name>/
npx supabase@2.122.0 functions deploy <name>
git checkout master
```

Database migrations CANNOT be rolled back automatically. The default is a
reviewed forward-fix; the few data-safe partial reversals and every migration
train rollback classification live under `supabase/rollback/`. The
`schemaVersion` + migration chain in `domain/settlementMigrations.js` covers
saved-settlement shapes, not the PostgreSQL schema. Follow
`docs/ops/DEPLOY_ROLLBACK_RUNBOOK.md` and never improvise a data/RLS reversal
during an incident.

## Common breakage modes

| Symptom | Likely cause | Fix |
|---|---|---|
| "Insufficient credits" but balance is fine | spend_credits RPC missing | Apply migration 009 |
| Webhook 400 on every event | Bad STRIPE_WEBHOOK_SECRET | Copy fresh secret from Stripe |
| Account deletion remains `processing` | Worker URL/secret or Stripe key is missing | Check `account_deletion_cron`, function logs, and `STRIPE_SECRET_KEY` |
| Refund remains `pending` | Refund worker is inert or Stripe is unavailable | Check `payment_refund_recovery_cron`, worker logs, and the obligation retry fields |
| AI narrative streams "Invalid JSON" repeatedly | Stale aiGroundingBundle | `npm run build:edge-shared` + redeploy |
| "Price ID not configured for X" | Missing STRIPE_PRICE_X env var | Set in Supabase Functions secrets |
| Bot guard rejects real traffic | Aggressive UA pattern | Update `_shared/requestMeta.ts` ALLOWED_BOT_PATTERNS |
| Premium feature shows for free user | Migration 009 didn't apply | Re-run `supabase db push` |

## Where to look when it breaks

- **Client-side errors**: the staff page, "What's wrong" (a production build sends them to `log-client-error` of its own
  `VITE_SUPABASE_URL`; `VITE_ERROR_REPORT_URL` overrides the address), then the browser console and the Vercel function logs
- **Edge-function errors**: Supabase dashboard → Functions → Logs
- **Database errors**: Supabase dashboard → Database → Logs
- **Stripe webhook errors**: Stripe dashboard → Developers → Webhooks →
  the endpoint → recent deliveries
- **CI failures**: GitHub Actions → the failing workflow run

# MEASURES (house bucket, 2026-12-06)

Build: `vite build --mode e2e` of /home/user/wt/third-join into `house/dist` (local data, mock auth), plus a second
copy `house/dist-configured` (mock Supabase URL, `VITE_E2E_LOCAL_DATA=false`, `VITE_PURCHASES_OPEN=true`) for the
gallery, public dossier and party link, whose data calls my Playwright script answered with stubs. Served by
`vite preview` (no compression), so every byte figure below is UNCOMPRESSED; a CDN with brotli would send roughly a
quarter to a third of the script and style bytes. Fonts, images and video are already compressed formats.

## (a) First load of each route: bytes by kind and request count

Recorded by `scripts/cap.cjs` in TELLS mode (every finished request from navigation until the page settled and the
capture's actions ran; `scripts/netload.jsonl`, all 103 rows with 390 in `scripts/netload-table.md`). KB = 1024
bytes. "other" = fetch/XHR and document (mostly the stubbed Supabase answers on the configured copy, 51-55).
Style is 6 KB everywhere (styles are inline in the components, so they sit inside the script bytes).

| # | route (state) | width | requests | script KB | style KB | font KB | image KB | video KB | other KB | total KB |
|---|---|---|---|---|---|---|---|---|---|---|
| 01 | / (anon; Welcome landing, anon) | 1440 | 120 | 1618 | 6 | 307 | 623 | 4378 | 3 | 6935 |
| 02 | /home (free; landing as a returning free account) | 1440 | 108 | 1583 | 6 | 307 | 623 | 39 | 3 | 2561 |
| 03 | /create (anon; Create first screen, anon) | 1440 | 105 | 1568 | 6 | 311 | 789 | 0 | 3 | 2676 |
| 04 | /create (free; Create, mode picker, free) | 1440 | 108 | 1584 | 6 | 307 | 789 | 0 | 3 | 2689 |
| 05 | /create (free; Create, Basic configuration) | 1440 | 108 | 1584 | 6 | 307 | 789 | 0 | 3 | 2689 |
| 06 | /create (free; Create, Advanced configuration) | 1440 | 108 | 1584 | 6 | 307 | 789 | 0 | 3 | 2689 |
| 07 | /create (anon; loading journey during generation) | 1440 | 105 | 1568 | 6 | 311 | 789 | 0 | 3 | 2676 |
| 09 | /settlements (free; Library with one saved settlement) | 1440 | 190 | 2130 | 6 | 262 | 317 | 0 | 3 | 2719 |
| 10 | /settlements (anon; Library, anon (empty / sample)) | 1440 | 191 | 2129 | 6 | 262 | 803 | 0 | 3 | 3204 |
| 11 | /realm (premium; Realm; at 390 the phone notice) | 1440 | 162 | 2020 | 6 | 214 | 253 | 0 | 3 | 2496 |
| 12 | /compendium (anon; Compendium overview) | 1440 | 89 | 1240 | 6 | 262 | 762 | 0 | 3 | 2274 |
| 13 | /compendium/institutions (anon; Compendium section page) | 1440 | 76 | 1240 | 6 | 214 | 293 | 0 | 3 | 1755 |
| 14 | /compendium/tier-village (anon; Compendium entry page) | 1440 | 76 | 1240 | 6 | 214 | 293 | 0 | 3 | 1755 |
| 15 | /compendium/custom (anon; Custom content, upsell gate, anon) | 1440 | 76 | 1240 | 6 | 214 | 293 | 0 | 3 | 1755 |
| 16 | /compendium/custom (premium; Content studio, paid) | 1440 | 108 | 1679 | 6 | 214 | 293 | 0 | 3 | 2195 |
| 17 | /gallery (anon; Gallery list (local data: empty)) | 1440 | 104 | 1597 | 6 | 262 | 334 | 0 | 3 | 2202 |
| 18 | /pricing (anon; Pricing) | 1440 | 56 | 484 | 6 | 262 | 209 | 0 | 3 | 964 |
| 20 | /checkout/success (anon; Checkout success (no session id)) | 1440 | 49 | 476 | 6 | 214 | 303 | 0 | 3 | 1002 |
| 21 | /create (anon; Auth modal) | 1440 | 105 | 1568 | 6 | 311 | 789 | 0 | 3 | 2676 |
| 22 | /signin (anon; Sign-in page) | 1440 | 54 | 997 | 6 | 214 | 303 | 0 | 3 | 1523 |
| 23 | /register (anon; Register page) | 1440 | 50 | 992 | 6 | 214 | 303 | 0 | 3 | 1518 |
| 24 | /reset-password (anon; Reset password) | 1440 | 50 | 992 | 6 | 214 | 303 | 0 | 3 | 1518 |
| 25 | /verify-email (anon; Verify email) | 1440 | 47 | 471 | 6 | 214 | 303 | 0 | 3 | 997 |
| 26 | /confirm-email (anon; Email confirmed) | 1440 | 47 | 471 | 6 | 214 | 303 | 0 | 3 | 997 |
| 27 | /set-new-password (anon; Set new password (no recovery token)) | 1440 | 47 | 472 | 6 | 214 | 303 | 0 | 3 | 998 |
| 28 | /create (free; Account menu open) | 1440 | 108 | 1584 | 6 | 307 | 789 | 0 | 3 | 2689 |
| 29 | /account (free; Account page, profile) | 1440 | 107 | 1608 | 6 | 262 | 268 | 0 | 3 | 2147 |
| 30 | /account?section=data (free; Account data + privacy settings) | 1440 | 111 | 1635 | 6 | 262 | 268 | 0 | 3 | 2174 |
| 31 | /account?section=subscription (premium; Account subscription, paid) | 1440 | 113 | 1637 | 6 | 262 | 268 | 0 | 3 | 2176 |
| 32 | /admin (admin; Admin panel, staff) | 1440 | 129 | 1745 | 6 | 262 | 268 | 0 | 3 | 2285 |
| 33 | /admin (free; Staff-only refusal) | 1440 | 89 | 1530 | 6 | 259 | 268 | 0 | 3 | 2066 |
| 34 | /about/what-this-is (anon; About: What this Is) | 1440 | 63 | 515 | 6 | 307 | 235 | 0 | 3 | 1067 |
| 35 | /about/guide (anon; Practical Guide) | 1440 | 55 | 485 | 6 | 311 | 806 | 0 | 3 | 1611 |
| 36 | /founders (anon; Founders' Hall) | 1440 | 51 | 475 | 6 | 307 | 303 | 0 | 3 | 1095 |
| 37 | /first-hundred (anon; First Hundred) | 1440 | 49 | 470 | 6 | 307 | 303 | 0 | 3 | 1090 |
| 38 | /roadmap (anon; Roadmap) | 1440 | 49 | 987 | 6 | 262 | 303 | 0 | 3 | 1561 |
| 39 | /terms (anon; Terms) | 1440 | 51 | 475 | 6 | 262 | 303 | 0 | 3 | 1049 |
| 40 | /privacy (anon; Privacy policy) | 1440 | 50 | 473 | 6 | 262 | 303 | 0 | 3 | 1048 |
| 41 | /covenant (anon; Portability Covenant) | 1440 | 49 | 471 | 6 | 262 | 303 | 0 | 3 | 1046 |
| 42 | /bounty (anon; Contradiction Bounty) | 1440 | 50 | 472 | 6 | 262 | 303 | 0 | 3 | 1046 |
| 43 | /screen (free; DM Screen) | 1440 | 96 | 1576 | 6 | 262 | 303 | 0 | 3 | 2151 |
| 44 | /no-such-page (anon; lands on Create, no notice shown) | 1440 | 106 | 1569 | 6 | 311 | 789 | 0 | 3 | 2677 |
| 45 | /compendium (anon; Command palette) | 1440 | 89 | 1240 | 6 | 262 | 762 | 0 | 3 | 2274 |
| 46 | /compendium (anon; Feedback widget open) | 1440 | 89 | 1240 | 6 | 262 | 762 | 0 | 3 | 2274 |
| 47 | /terms (anon; Footer (page end)) | 1440 | 51 | 475 | 6 | 262 | 303 | 0 | 3 | 1049 |
| 48 | /pricing (anon; Route chunk fails: error boundary) | 1440 | 55 | 475 | 6 | 214 | 209 | 0 | 6 | 910 |
| 49 | /home (anon; landing mid-journey (scroll-drawn plates) | 1440 | 74 | 1156 | 6 | 307 | 623 | 39 | 3 | 2134 |
| 50 | /create (anon; stale-deploy notice (chunk fails + newer) | 1440 | 105 | 1568 | 6 | 311 | 789 | 0 | 3 | 2676 |
| 51 | /gallery (anon configured; gallery list with stubbed listings (conf) | 1440 | 111 | 1660 | 6 | 262 | 1117 | 0 | 1172 | 4217 |
| 52 | /gallery/dunham (anon configured; public dossier frame (configured copy, s) | 1440 | 201 | 1905 | 6 | 262 | 597 | 0 | 1368 | 4138 |
| 53 | /gallery/party-dunham (anon configured; party link frame (configured copy, stubb) | 1440 | 197 | 1908 | 6 | 262 | 334 | 0 | 1367 | 3877 |
| 55 | /gallery/at-war (anon configured; gallery hub page (configured copy)) | 1440 | 111 | 1660 | 6 | 214 | 1117 | 0 | 2341 | 5337 |

Read-outs. The anonymous landing is the heaviest first load of the site: 6.9 MB, of which 4.4 MB is the
scroll-scrubbed film (3 video files) fetched before the visitor scrolls. The same route signed in (02) fetches
39 KB of video, and at 390 the landing fetches no video at all (the phone page has no journey). Every app route
ships 1.2 to 2.1 MB of script before compression; the Library (190 requests, 2.1 MB) and the public dossier frame
(201 requests, 1.9 MB) are the most fragmented. The lightest pages are Pricing, About, the legal pages and the
error states (about 0.5 MB script, 50 to 60 requests). Fonts: 214 to 311 KB on every route (six or seven files).

## (b) The four source scanners today, split dossier / everything else

Gate run in third-join: `sh scripts/gate-tail.sh npx vitest run tests/design/deepCraftKillList.test.js` exit 0,
4 passed (the gate wrote its own log at /tmp/gate-tail.4180.log). Ceilings in the test equal today's counts.
My split (`scripts/scan-split.cjs`, same four regexes and line rule over `src/components/**/*.{js,jsx}`; per
directory in `scripts/scan-split.tsv`) sums exactly to the ceilings.

| scanner | ceiling | dossier side | everything else |
|---|---|---|---|
| borderRadius (non-zero) | 82 | 15 | 67 |
| boxShadow | 59 | 19 | 40 |
| rgba( literals | 158 | 51 | 107 |
| tinted callouts (*_BG, successBg ...) | 160 | 65 | 95 |

Dossier side = directories `dossier/ settlement/ settlementDetail/ new/ edit/ interior/ tableLedger/ townMap/
session/ map/ region/ auspice/ temperament/` and top-level files `OutputContainer SettlementDetail TableView
TonightSheet ChroniclePanel InstitutionalGrid TradeDynamicsPanel ServicesTogglePanel MapOverlay InterviewPanel
AiAnalystPanel UndoHistoryPanel StaleNarrativeModal ProseParagraph ControlsStrip PipelineRail BuyThisDossier
EntityPicker ConfigurationPanel WorldMap` (.jsx). Borderline calls: `map/` (the Realm's map tools, 13 shadows and
40 callouts) and `region/` went to the dossier side because they render inside the dossier and the Realm's
settlement panels; move them and the "else" side gains 3/13/21/46. Everything else = all other directories
(`home/ primitives/ account/ gallery/ settlements/ library/ generate/ pricing/ compendium/ howto/ admin/ auth/
dev/ guidance/ surveyor/ footer/` and the remaining top-level files).

Largest non-dossier holders: `home/` (26 radius, 14 shadow, 27 rgba, 8 callouts), `primitives/` (17/8/20/20, shared
by both sides), `account/` (2/0/15/12), `gallery/` (15 callouts), `settlements/` (13 callouts), the top-level files
(5/1/9/8), `library/` (7 radius). The scanners count source lines; they do not see `src/styles`, CSS files, inline
colour strings built at run time, or anything in `src/pages`.

## (c) Keyboard (1440, `scripts/keys.cjs`, log `scripts/keys.log`)

Tab pressed until focus came back round; "mark" = a focus outline or box-shadow drawn on the focused element
(a weak test: any shadow counts). Every page starts with a working "Skip to content" link, then the logo and the
six ribbon items.

| page | all controls reachable | sensible order | visible focus | first failure |
|---|---|---|---|---|
| Home (/home) | yes (32 stops) | yes | yes | none found |
| Create (/create, anon) | yes (24) | yes | yes | none found |
| Library (free, one save) | yes (24) | yes | yes | none found |
| Gallery (/gallery, local) | yes (66) | no | yes | the filter sidebar (about 40 chips) comes before the search box; Search settlements is reached after the last filter, jumping back up the page |
| Pricing | yes (29) | yes | yes | none found |
| Sign in (/signin) | yes (28) | yes | no | Email address and Password inputs draw no focus mark (confirmed on the capture: no outline, no border change) |
| Account (free) | yes (29) | yes | yes | none found |

Not tested: phone keyboard, Escape and focus return on modals (auth modal, palette, feedback), focus inside the
dossier.

## (d) Title and description of each route

| route | title | description (first words) | changes from the route before? |
|---|---|---|---|
| /home, / | Welcome · SettlementForge | Forge a living tabletop-RPG settlement free, with no account: ... | own |
| /create (all states, also auth modal, account menu, not-found) | SettlementForge | Generate a living tabletop-RPG settlement in seconds: ... | own; title is the bare name |
| /settlements | Your Library · SettlementForge | SettlementForge generates living tabletop-RPG settlements ... (site default) | title only |
| /realm | Realm · SettlementForge | site default | title only |
| /compendium | The SettlementForge Compendium | Every catalog the deterministic engine renders ... | own |
| /compendium/institutions | Institutional catalog: SettlementForge Compendium | Every institution the simulator can generate ... | own |
| /compendium/tier-village | Village · SettlementForge Compendium | Village, a tier in the SettlementForge Compendium ... | own (per entry) |
| /compendium/custom | My Custom Content: SettlementForge Compendium | The SettlementForge compendium: settlement tiers ... | own |
| /gallery | Gallery · SettlementForge | Browse settlements and realms shared by the SettlementForge community. | own |
| /gallery/at-war | Settlements at War · SettlementForge | Public settlements published from campaigns whose realms are at war ... | own |
| /gallery/dunham and /gallery/party-dunham | Dunham · SettlementForge | Dunham, a town, on riverside terrain, with about 2,392 people. ... | own per dossier; the party link has the public page's title and description |
| /pricing | Pricing · SettlementForge | SettlementForge pricing. Generate and save settlements for free, or unlock the Realm, AI narration, ... | own |
| /checkout/success | Purchase Complete · SettlementForge | site default | title only; says "Purchase Complete" while the page says "We couldn't verify this dossier" |
| /signin, /register, /reset-password, /verify-email, /confirm-email, /set-new-password | Sign In / Create Your Account / Reset Password / Verify Your Email / Email Confirmed / Set a New Password · SettlementForge | site default | title only; Title Case here, sentence case elsewhere |
| /account (every section), /admin (also the staff-only refusal) | Account · / Admin · SettlementForge | site default | title only; does not change per section |
| /about/what-this-is | What this Is · SettlementForge | Why SettlementForge can be trusted ... | own |
| /about/guide | Practical Guide · SettlementForge | The Keeper's Handbook: how to drive SettlementForge day to day ... | own; title, heading and nav give three names |
| /howto (seo key) | n/a | the same description as /about/what-this-is (`src/lib/seo.js:83` and `:85`) | duplicate |
| /founders, /first-hundred, /roadmap, /terms, /privacy, /covenant, /bounty | each its own | each its own | own |
| /screen | The DM Screen · SettlementForge | site default | title only |
| error boundary on /pricing, stale deploy | Pricing · SettlementForge | the pricing description | the title stays the route's although the page shows an error |

So: titles change on every route (except Create's bare "SettlementForge" and the error states, which keep the
route's own); descriptions change on public marketing, compendium, gallery and legal routes, and fall back to one
site default on Library, Realm, Account, Admin, the auth pages, checkout and the DM screen.

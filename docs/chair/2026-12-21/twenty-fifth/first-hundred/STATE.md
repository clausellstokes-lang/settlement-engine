# FIRST HUNDRED: STATE (HUNDRED 1, seat of the twenty-fifth chair)

Lane: `lane/first-hundred-2026-12-21`, cut from `a94c5925a6a4a72ef85c49d2dc6f03ec3da96c5c` (tip of
`lane/long-pages-2026-12-21`, checked 16:31 UTC 2026-12-21). Order: SEAT-HUNDRED-1 on the record branch.

## BUILT (by sha)
- (c) the switch: `src/components/account/FirstHundredToggle.jsx` (new, the FounderCreditToggle form, dormant-safe),
  mounted after FounderCreditToggle in `src/components/account/AccountProfileSection.jsx`; `tests/ui/firstHundredToggle.test.jsx`
  (new, 5 cases: red on base (no component), green 5/5). HELD (consent words). Sha in RESUME PLAN line 3.
- (e) the page from the server's roll: `src/components/founders/FirstHundredPage.jsx`, `src/lib/firstHundredRoll.js`
  (new; the page's lazy read), `src/config/firstHundred.js` (the hand list gone; helpers and cap kept),
  `tests/components/firstHundredPage.test.jsx` (new, 7 cases: red 7/7 on base, green 7/7), the 2811 pin. HELD (sign-in
  words). Sha in RESUME PLAN line 2.
- (d) migration `supabase/migrations/230_first_hundred_roll.sql` (first pushed as 228) and `tests/security/firstHundredRoll.pglite.test.js`:
  commit named in the RESUME PLAN line 1 (HELD for a second reader). Red first (no migration: 1 failed, 8 skipped), green 9/9;
  plants that each red it: staff let in (6 red), unshown holders served (5 red), setter holder check removed (1 red),
  an id served (2 red); each plant taken out.

## PICTURES (g)
- `pictures/<name>-OLD.jpg` (base `a94c5925a6`) beside `pictures/<name>-NEW.jpg` (lane), 390 wide, device scale 2,
  full length, JPEG 85; names: `first-hundred-signed-out`, `first-hundred-three-holders`, `account-switch`.
- Each tree served by its own development server in e2e mode (local data, the mock sign-in) through a scratch config
  never committed. STALE: SAMPLE HOLDERS, NO LIVE ACCOUNTS: the database client of the First Hundred modules alone was
  swapped for a sample one (three holders, Ada of the Marches and Cerys Vale with a drawn sample image, Brannoc with
  none; places held 3); the OLD three-holder picture puts the same three names in the old hand list. The viewport is
  1700 tall so the phone's fixed bottom bar covers no row (at 844 it lay over the third row in a full-length capture).
- The Account pictures: signed in by the mock sign-in as a sample holder, switch off; OLD has no switch.

## READER 2, FINDING 1 (the chair's order)
- `public.account_is_active(h.id)` added to the SHOWN filter of first_hundred_roll only: an inactive holder (banned,
  disabled, deleted) keeps the place and the count and is never drawn. Cases added: a shown holder then banned, then
  deleted, absent from shown with the count at 100 (red 2 before the cure, green after); the 101st account refused by
  the setter (green on the cure; a plant of the setter's limit at 101 reds it, taken out). Security file 12/12. HELD.

## MEASURES
- First paint (`tests/build/vendorPdfLazy.test.js`, VERIFY_DIST=1, the existing budget cases; red on base, over budget):
  BEFORE (e) on the base: raw 4,914,009 / gzip 1,442,849 / Brotli 1,173,098. AFTER (e): raw 4,914,059 / gzip 1,442,844 /
  Brotli 1,173,067. The +50 raw bytes are the entry's lazy-import table naming one more chunk (`avatarUpload` split into
  its own chunk now that two lazy chunks import it); no module entered first paint (the closure's file list is the same
  file for file; only the entry's size moved). A first try passed two props from `src/AppViews.jsx` (+89 raw, eager
  code): taken out; the page reads the store itself.
- Migration numbers on every lane (git ls-remote, 2100 heads, each tip's `supabase/migrations`): highest 227
  (`227_readers_page_door_second.sql`, also 226, both on `lane/limits-cure-2026-12-21` alone); every other lane 225
  or lower. So 228 was taken first; THE NUMBER 230 WAS RESERVED BY THE CHAIR (HIDING 2 holds 226 to 229), and the file
  was renamed to `230_first_hundred_roll.sql` by git mv in a commit of its own.

## RED AND WHY
- Red on base, not mine, unchanged by (e): `tests/components/phoneChromeFloor.census.test.js` 2 of 9 (identical output
  on base and lane); `tests/build/vendorPdfLazy.test.js` 5 of 59 without dist verification, 3 budget cases with it.
- `phoneChromeFloor.census`: after (c) its tree count reads 605 where the base read 604 (one more file, the same
  failure, its floor 613); otherwise identical to base.
- Red by (e), cured by the (f) re-aims (their own commit): `tests/design/firstHundredGrammar.test.jsx` was 2 of 10 red
  (it mocked the hand list), now 10/10; `tests/config/firstHundred.test.js` was 1 of 5 red (it pinned the hand list
  empty), now 5/5.
- Red on base before any change: `profileColumnGrants.pglite` 6/6 green, `hostedDefaultGrants.pglite` 53/53 green.
- STOP (d) CLEARED by THE CHAIR'S NAMED CHANGE (one commit of its own, HELD with the migration): `first_hundred_shown:
  'SERVER'` in `tests/security/profileColumnGrants.pglite.test.js` (checked: that file's own case "no SERVER column can be
  changed by its owner" refuses a plain own-row update of it; only the setter writes it); `"first_hundred_roll()":
  'ANYONE'` and `"set_first_hundred_shown(boolean)": 'USER'` with the counts note in `tests/security/functionGrantClasses.js`.
  After it: profileColumnGrants 6/6, hostedDefaultGrants 53/53, as on base.

## NOT FOUND
- (none)

## NOT BUILT / CHOICES NOT BUILT
- (none yet)

## FOR STRIKING (old beside new, one line each)
- The read returns one jsonb object {taken, holder, shown[{name, avatar, mine}]}: old none / new this shape (one read
  must carry the count even when no holder is shown).
- A holder who chose but has no public name (external_name empty) is counted and not drawn: old none / new not drawn.
- Showing is gated by the new choice alone, not also by `public_identity_opt_in`: old none / new the switch is the consent.
- Places do not leave out inactive (banned, disabled, deleted) accounts; such a holder is not drawn (FINDING 1); the
  setter refuses an inactive account (as 170).
- While the read is out, the page draws neither roll, notice nor count: old the hand list at once / new nothing until
  the server answers.
- On a failed read the closing line keeps its first sentence and drops "Places remaining: N.": old none / new so.
- The image stands where the "Since" figure stood, at the right of the row (the roll form's second column), at the
  standard rung's own size (128 px): old name and year / new name and image.
- The switch learns that the caller holds a place from the read's `holder` and its value from the caller's own
  profile column (as FounderCreditToggle reads its own): old none / new so.
- The roll's rows no longer carry a note or a year (the server serves neither): old Honoree note/since / new gone.

## SIGNED BY THE SEAT
- (none)

## TESTS RE-AIMED
- `tests/copy/wordsBuildC.pins.test.js` row 2811: NEW '...the first hundred people to make a home in SettlementForge.'
  -> '...the first hundred people to sign in to SettlementForge.'; cause: the order's (e) sentence; in the (e) commit.
- (f) re-aims, one commit (sha in RESUME PLAN line 4), cause: the hand list left the config for the server's rows:
  - `tests/config/firstHundred.test.js` 'ships EMPTY': `FIRST_HUNDRED` is [] -> the config has no `FIRST_HUNDRED`, and
    `listedHonorees()` with no rows is [] (added beside it); count 0 and remaining 100 unchanged.
  - `tests/design/firstHundredGrammar.test.jsx`: the states were the config's mocked list -> the server's read mocked
    at the client, as a signed-in visitor, the page awaited; named rows 'Ada of the MarchesMapped the first river
    delta.Since 2026' / 'Brannoc' -> 'Ada of the MarchesA' / 'BrannocB' (the name and its letter circle; the server
    serves no note or year); (c)'s style walk sets aside the shared avatar primitive's root as it sets aside the shared
    Button (the word walk unchanged).

## RESUME PLAN
1. (d) `9b9a9d9a73`, migration + security file, HELD. (e) `41c445c008` HELD. (c) `e23e0197e4` HELD.
2. (f) re-aims `83dae7459d`. (g) pictures `1dd6d2d447`.
3. Rename 228 -> 230 (chair's reserved number) `e6fa20a311`. Chair's named registry rows `3c6633ee66`, HELD.
4. READER 2 FINDING 1 + the 101st setter case `47c0bba9c1`, HELD. Then the stale 228 in the switch test header made 230.
5. SEAT CLOSED by the chair: READER 2 found the rename, the rows and the cure STAND. Nothing to build.

# HUNDRED 2 (seat of the twenty-fifth chair; the window: "First 100 will only show for the first six months")

Base: `aac93bb3dc` (checked 18:20 UTC 2026-12-21). Order: SEAT-HUNDRED-2 on the record branch.

## CENSUS (every place that draws, links or names the First Hundred)
- The address `/first-hundred`: `src/lib/routes.js` (ROUTES row and resolveLocation; also the old `?view=first-hundred`).
- The page: `src/AppViews.jsx` (the lazy FirstHundredPage); its roll read `src/lib/firstHundredRoll.js`.
- The crawler's title and description: `src/lib/seo.js` (DESCRIPTIONS row, headForView), baked per route by
  `scripts/prerender-routes.mjs` (reads ROUTES).
- The site map: `public/sitemap.xml`, written by `scripts/generate-sitemap.mjs` from ROUTES at every build (prebuild).
- The link on the Founders' Hall page: `src/components/founders/FoundersHallPage.jsx`.
- The switch on the Account page: `src/components/account/FirstHundredToggle.jsx` (mounted in AccountProfileSection).
- NOT a surface: the footer (no link), the top and bottom bars (no nav row), `src/config/pageBackgrounds.js` (the
  page's painting key only), `src/config/firstHundred.js` (helpers).
- An unknown address: resolveLocation answers `notFound`; App draws NotFoundPage, address kept, noindex, no canonical.

## BUILT (by sha)
- (a) `firstHundredShown(env, now)` in `src/lib/launchGate.js`, no import; `tests/lib/firstHundredShown.test.js`
  (new, 8 cases: red 8/8 on base, green 8/8; launchGate and launchControlsShown tests green beside it). Sha `f1160c2866`.
- (b) every surface reads it: `src/lib/routes.js` (resolveLocation: the address and the old `?view=` answer as unknown
  ones; App then draws the page not found, so the page and its roll read are never reached),
  `scripts/generate-sitemap.mjs` (isIndexable; the prerender reads the same, so no baked head names it),
  `src/components/founders/FoundersHallPage.jsx` (the rule, the line and its link). Cases: `tests/lib/firstHundredWindow.test.js`
  (6) and `tests/components/firstHundredWindow.test.jsx` (4): red 5/10 on base (every outside case), green 10/10.
  Plants, each restored: routes gate off reds the address, the old link and the roll read; sitemap gate off reds the
  listing; Hall gate off reds the link. Existing cases green: foundersHallPage, foundersHallGrammar, firstHundredPage,
  firstHundredGrammar, config/firstHundred, lib/foundersHall, lib/routes, build/sitemap, build/prerenderRoutes, lib/seo,
  couplingInclusion and the two door walkers.
- (c) the Account switch outside the window (HELD: what a person chose to show): `src/components/account/FirstHundredToggle.jsx`
  (the roll not read; drawn only while the choice is on, words unchanged; gone once off). Cases:
  `tests/ui/firstHundredToggleWindow.test.jsx` (5): red 3/5 on base (the three outside cases), green 5/5; the existing
  `tests/ui/firstHundredToggle.test.jsx` and `tests/ui/foundersRoll.test.jsx` green, unchanged. Plants, each restored:
  the roll read forced reds all three outside cases; the choice-off hide removed reds "not drawn"; the once-off hide
  removed reds "gone". No database change, no file under `supabase` or `tests/security`.
- (c2) the chair's added unit, HELD for READER 1: a turn-off the server refuses (or that throws) keeps the switch drawn,
  its state unchanged, with "That change could not be saved. Try again." under it (the chair's word on the line), inside
  and outside the window. Cases: 2 added to `tests/ui/firstHundredToggleWindow.test.jsx`: red 2/2 before the cure, green;
  the file 7/7, `firstHundredToggle` and `foundersRoll` green, unchanged. Plant (the refused-turn-off branch removed)
  reds both by name; restored. Sha `2c4a6cad84`.
- (c2) READER 1's nit, the chair's order: one case, the failure line clears at the next press (inside the window, a
  refused turn-off then a successful one: line gone, switch off). Green at birth, file 8/8; plant (setFailed(false)
  taken out) reds it by name; restored. Its own commit, after `2c4a6cad84`.

## MEASURES (HUNDRED 2)
- (e) First paint, `tests/build/vendorPdfLazy.test.js` with VERIFY_DIST=1 after `npm run build`, each tree built alone:
  BEFORE (base `aac93bb3dc`): raw 4,914,059 / gzip 1,442,840 / Brotli 1,173,625.
  AFTER (lane at (c) `56aeeed361`): raw 4,914,555 / gzip 1,443,115 / Brotli 1,173,598.
  +496 raw, +275 gzip, -27 Brotli, all in the entry chunk (the function and the address gate); the closure's file list
  is the same file for file, every other file the same size: no module entered first paint.

## LAUNCH (f), the one line for the owner
- At launch, set VITE_LAUNCHED_ON beside VITE_PURCHASES_OPEN to the launch day written year-month-day (for example
  2027-01-15) and redeploy: the First Hundred then shows for six months from that day and is gone after. With none set
  (or a misspelled one) it shows as it does today, with no end. Build once more after the six months so the site map
  drops it.

## RED AND WHY (HUNDRED 2)
- `tests/build/vendorPdfLazy.test.js` with VERIFY_DIST=1: 10 of 59 red on base and the same 10 on the lane (the three
  budget cases, the engine and anchored-leaf closure cases, goods, roster and corpus cases); not mine, unchanged.

## STOPPED (HUNDRED 2)
- (c2) was stopped for want of a failure line; the chair said YES to the proposed line (built below).

## FOR STRIKING (HUNDRED 2)
- The Founders' Hall's rule above the line goes with the line: old drawn / new not drawn outside the window.
- The site map and the prerendered page are made at a build: old none / new a build made inside the window keeps
  `/first-hundred` in the site map and its baked head until the next build (the page itself answers not found at once).
- The title and description rows in `src/lib/seo.js` stay in the bundle; they are never drawn outside the window.

## CHOICES NOT BUILT (HUNDRED 2)
- A refused turn-ON still hides the switch, as before (the ruling names the turn-off alone).

## RESUME PLAN (HUNDRED 2)
1. (a) `f1160c2866` pushed. (b) `5bd3309fff` pushed.
2. (c) `56aeeed361` pushed, HELD, told to the chair. (e) and (f) written in this file (the commit after (c)).
3. (e)(f) `bb440fc576`. (c2) `2c4a6cad84` stands (READER 1); its clearing case is the commit after it.
4. The whole list is built. SEAT CLOSED.

# MAKERS 1, (Q) (the twenty-fifth chair's order to MAKERS 1, on this lane at `0559666813`, checked unmoved)

## THE OWNER'S WORDS (about 19:52 to 19:55 UTC on 2026-12-21)
- "For each user there's always a settlement page in gallery, what they choose to show is the settlements themselves. If
  there are no settlements that they have public. The page says there are no settlements. End of story" / "Basically
  anyone that makes an account can't hide that they have an account. They only hide the settlement builds they make by not
  sharing them or keeping them private." / "There's no privacy of "no one knows I have an account". Why would we do that?"
- So the roll shows every active holder with a public name, name and picture, with no show-me switch.

## MEASURE FIRST
- Readers of `profiles.first_hundred_shown` and `set_first_hundred_shown`: the switch (`FirstHundredToggle.jsx`), its two UI
  test files, `tests/security/firstHundredRoll.pglite.test.js` and the two registers. Nothing else (the `firstHundredShown`
  window function of `launchGate.js` is another thing). So both leave.

## BUILT (each HELD: READER 3 for 230 and the security files, READER 1 for the client)
- `f8008251b7` 230: no column, no setter; the roll draws every active holder with a public name (staff no place; banned,
  disabled, deleted keep the place, not drawn; no public name: counted, not drawn).
- `7d02009b28` the Account page's switch leaves (component removed, its mount with it).
- `1865fccd98` the closing line, the chair's words: "Names and images appear only when a member chooses to be shown, by
  their public name, never by their account." becomes "Members appear by their public name and picture, never by their
  account."; its pin in `tests/components/firstHundredPage.test.jsx` moves with it.

## RE-AIMED UNDER THE CHAIR'S NAMED CHANGE (a commit a file)
- `59406bd246` tests/security/firstHundredRoll.pglite.test.js: red 10/12 on the old 230, green 12/12; each case keeps its
  subject (the read draws every active holder; own row: no call hides a holder, setter and column absent; the 101st stays
  off; refusals: writes by anon, a non-holder or the holder change nothing the roll draws; banned and deleted arms).
- `35807358a0` tests/security/functionGrantClasses.js: the setter's USER row and its counts note leave.
- `050a589efa` tests/security/profileColumnGrants.pglite.test.js: the column's SERVER row leaves.
  After the three: firstHundredRoll 12/12, profileColumnGrants and hostedDefaultGrants green (71/71 together).
- `ac8aafd609` tests/ui/firstHundredToggle.test.jsx and `69b64dc6ee` tests/ui/firstHundredToggleWindow.test.jsx: every
  case a row of a table with its own setup, each asserting the Account page draws no First Hundred switch and none of its
  words; the presses went with the switch. Red 9/13 on the old page (four rows where the old switch hid itself pass),
  green 13/13.
- Neighbours green: firstHundredPage, firstHundredGrammar, config/firstHundred, firstHundredWindow, wordsBuildC pins
  (268), foundersRoll, uiMiscHardening, accountPage smoke.
- READER 1's nit, the chair's word: the closing line becomes "Members appear by their public name, never by their
  account." ("and picture" leaves: a holder with no picture shows a letter circle); its pin with it. HELD READER 1.
- READER 3's nit, the chair's named order: tests/security/firstHundredRoll gains the disabled holder's case (place kept, not
  drawn); green at birth, a plant dropping only the disabled check reds it. HELD READER 3.

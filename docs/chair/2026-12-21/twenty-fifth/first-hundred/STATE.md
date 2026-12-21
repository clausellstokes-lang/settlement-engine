# FIRST HUNDRED: STATE (HUNDRED 1, seat of the twenty-fifth chair)

Lane: `lane/first-hundred-2026-12-21`, cut from `a94c5925a6a4a72ef85c49d2dc6f03ec3da96c5c` (tip of
`lane/long-pages-2026-12-21`, checked 16:31 UTC 2026-12-21). Order: SEAT-HUNDRED-1 on the record branch.

## BUILT (by sha)
- (d) migration `supabase/migrations/228_first_hundred_roll.sql` and `tests/security/firstHundredRoll.pglite.test.js`:
  commit named in the RESUME PLAN line 1 (HELD for a second reader). Red first (no 228: 1 failed, 8 skipped), green 9/9;
  plants that each red it: staff let in (6 red), unshown holders served (5 red), setter holder check removed (1 red),
  an id served (2 red); each plant taken out.

## MEASURES
- Migration numbers on every lane (git ls-remote, 2100 heads, each tip's `supabase/migrations`): highest 227
  (`227_readers_page_door_second.sql`, also 226, both on `lane/limits-cure-2026-12-21` alone); every other lane 225
  or lower. So 228.

## RED AND WHY
- Red on base before any change: `profileColumnGrants.pglite` 6/6 green, `hostedDefaultGrants.pglite` 53/53 green.
- STOP (d), sent to the chair: with 228, `tests/security/profileColumnGrants.pglite.test.js` reds (1: the new column
  `first_hundred_shown` has no class) and `tests/security/hostedDefaultGrants.pglite.test.js` reds (31: the two new
  functions have no row in `tests/security/functionGrantClasses.js`). Proposed smallest answer: one class line
  `first_hundred_shown: 'SERVER'` and two register rows `first_hundred_roll()` ANYONE, `set_first_hundred_shown(boolean)`
  USER, with the counts line, on the chair's named order (guarded path).

## NOT FOUND
- (none)

## NOT BUILT / CHOICES NOT BUILT
- (none yet)

## FOR STRIKING (old beside new, one line each)
- The read returns one jsonb object {taken, holder, shown[{name, avatar, mine}]}: old none / new this shape (one read
  must carry the count even when no holder is shown).
- A holder who chose but has no public name (external_name empty) is counted and not drawn: old none / new not drawn.
- Showing is gated by the new choice alone, not also by `public_identity_opt_in`: old none / new the switch is the consent.
- Places do not leave out inactive (banned, disabled) accounts; the setter refuses an inactive account (as 170).

## SIGNED BY THE SEAT
- (none)

## TESTS RE-AIMED
- (none yet)

## RESUME PLAN
1. (d) pushed: migration 228 + security file, HELD; STOP on the two registry cases until the chair names the rows.
2. Next (e): `src/components/founders/FirstHundredPage.jsx` reads `first_hundred_roll` from its lazy chunk; words of (e).
3. Then (c): `FirstHundredToggle.jsx` beside `FounderCreditToggle` in `AccountProfileSection.jsx`.
4. Then (f) re-aims of `tests/config/firstHundred.test.js` and others, a commit of their own.
5. Then (g) pictures at 390 px, OLD beside NEW.
6. Measure first paint before (e) and after with the existing budget test.

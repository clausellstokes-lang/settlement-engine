# SEED-CUT (point 129) STATE (updated 2026-12-01, 21:36 UTC by `date -u`)

Branch `lane/seed-cut-129-2026-12-01`, started at the line `lane/join-2026-11-14` 08bbea4e7.

**Built and committed:**
- U3 727d31652: the exact-seed field (LayeredConfigurationPanel's card, "Forge seed", "Current draft seed" and Copy) and its mount are removed, with `REFUSAL_SURFACES.SEED_FIELD`. The realm's Seed knob is removed; Generate passes no seed, so the realm mints its own inside the action. The realm's hint reads "Surprise me rerolls every unpinned knob. Kept knobs hold."
  (Its commit trailer names the chair's session instead of this seat's; an amend to fix it was refused by the permission check and was not retried.)
- U4 d12674fcc: the realm's default name is plain "Instant Realm".

**CONFIRMED (executed):**
- U3: 6 tests red on the base, 47 of 47 green after the cure. Two mutants (a seed passed to the realm action; the register key re-added) each red. The import-graph slice of both components: 30 files, 746 tests green. Lint walkers that name the files: 117 of 117 green.
- U4: red on the base, green after, the mutant red.

**UNVERIFIED / in progress:**
- U4's import-graph slice (`vitest related` on the composer) is running.
- Written, not yet run or committed: U1's walker (`tests/lint/seedNeverRendered.walker.test.js`, red on the base with 16 sites), U2's strip and test, U5's route test, U6's PGlite test.
- D10: details asked of the chair by message (rule 13); not in this file.

**Next step:** U4's slice result; push; then U5, U6, U1, U2, U7 in that order (U1 after U5 so it does not touch the retired page).

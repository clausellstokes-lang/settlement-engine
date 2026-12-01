# SEED-CUT (point 129) STATE (updated 2026-12-01, 22:24 UTC by `date -u`)

Branch `lane/seed-cut-129-2026-12-01`, started at the line `lane/join-2026-11-14` 08bbea4e7.

**Committed:**
- U3 727d31652: the exact-seed field and its mount are removed, with `REFUSAL_SURFACES.SEED_FIELD`; the realm's Seed knob is removed (the realm mints its own); the realm's hint reads "Surprise me rerolls every unpinned knob. Kept knobs hold." (Its commit trailer names the chair's session; the amend to fix it was refused by the permission check and not retried.)
- U4 d12674fcc: the realm's default name is plain "Instant Realm".
- U6 9732464f1: the gallery's map import reads through the server's existing gate (`import_gallery_map`), so it consults the map's own "Allow import". No migration.
- U7 2e1affca4: the Bounty page asks for no seed; `docs/CREATOR_KIT.md` §1 and §2 (the chair's word); `OWNER-VETO-129.md`.

**Built, tested, held uncommitted (the order is U5, U4b, U1, U2):**
- U5: `/world/<code>` retired (route, page, code library, share card, host rewrite). HELD on the chair's signing: it moves two anti-vacuity floors in the phone-chrome census (routes 36 → 35, routes with a page 29 → 28).
- U4b: a stored default realm name prints plain, by exact comparison with the realm's own record, at every owner surface (one function, a census of print sites). The owner's two statements went to the chair by message.
- U1: every listed display shows no seed (D2, D4, D5, D6, F1; D1 and D9 went with U3; D3 with U5; D10 by message, with U4 and U4b); the walker `tests/lint/seedNeverRendered.walker.test.js` (shared JSX walker + a value arm).
- U2: both export files carry no seed (`src/lib/exportSeedStrip.js`).

**CONFIRMED (executed):**
- U3: 6 red on the base, 47 of 47 after; 2 mutants red; slice 30 files / 746 tests green.
- U4: red, green, mutant red. Its import-graph slice: 501 files, 4,537 passed, 8 failed; the same 8 fail on the base (engine bundle replay ×3, engine service parity ×4, safety reader bytes ×1): the line's own.
- U6: by execution on PGlite with the real client actions, a second account imported a map whose owner never allowed import. Red 4, green 6 of 6, mutant red 2; 14 files / 106 tests touching the import green.
- U7: red, green.
- U4b: 7 of 7 green; mutants (a prefix match; the World Book title unrouted) red. The owner's statements: rehearsed on PGlite (count 2/1/1, UPDATE moves 2, idempotent, a pattern mutant red); the rehearsal stays in scratch.
- U1: walker red on the base (16 sites), green after with 12 files / 111 tests; mutant red.
- U2: red on the base (3), green 5 of 5; mutant red; 9 files / 130 tests of export and import green.
- Cherry-pick onto master db832c892, each commit alone: U4, U6, U7 CLEAN; U3 CONFLICTS (the exact-seed card's styling differs on master; the resolution is "delete the card" on both sides).

**Running:** births on C and V against the line (base worktree).

**Next step:** the chair's signing on U5's floors; then commit U5, U4b, U1, U2; births at the tip; `tests/lint` whole; typechecks; first paint; registers by their doors, the lighting census last; TIP.

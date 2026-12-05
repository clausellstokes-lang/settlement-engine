# LOG-MASK — handoff (written 2026-12-05 21:13 UTC, by `date -u`)

**Guarantee:** the event log is served with the same mask as the record: a hidden power's name is replaced by the same phrase in every line.

**Commits** (`lane/log-mask-2026-12-05`, from `lane/live-page-2026-12-05` at 6967dfa2): d00b15be tests (red first) · 172bde25 cure · 1a93303c the gallery door (`src/lib/gallery.js :: sanitizeDossier`) applies the twin · 73865d59 tests (red first: two forms, former names, power events, the map's canon gate) · a534d4fd their cure · cb8f40a7 the guards' rows · this file.

**Migration `216_event_log_public_mask.sql`** (not stamped in `supabase/applied-head.json`): six helpers closed to every client role (`_gallery_power_event_types`, `_gallery_power_label`, `_gallery_hidden_power_names`, `_gallery_mask_forms`, `_gallery_mask_strings`, `_gallery_public_chronicle_json`); re-creates `get_gallery_dossier` (204's body) and `get_gallery_map` (088's body). Client twin: `src/domain/display/publicSafe.js :: maskChronicleHiddenNames`, `:: POWER_EVENT_TYPES`.

**Body diff** (CONFIRMED by `tests/security/logMask.pglite.test.js`, LCS over each statement): `get_gallery_dossier` moves its one chronicle line; `get_gallery_map` replaces its chronicle line (five lines carrying 105's canon condition verbatim, pinned equal to `publish_settlement`'s) and adds one line naming the member's campaign state. Nothing else moves.

**Pinned functions** unchanged between 215 and 216 by md5(prosrc) on this tree: `_gallery_sanitize_public_json` 2c19b94a…, `_gallery_carry_tie_role` 380c4460…, `_gallery_apply_member_overrides` 3d3152f7….

**Gates** against 6967dfa2, red by name: `tests/security` 0 → 0; `tests/lint` the same 11 names at base and tip; `tests/build` the same 8 names at base and tip. No new red.

| Road | Guarantee at 216 |
|---|---|
| Gallery dossier | log masked as the record is (both forms; a power event's target too); "Reveal DM" served as the record is |
| Shared map member | log served masked for a canon member (105's condition), empty for a draft |
| Players' page (`gallery.js`) | the same mask, byte-equal on served rows |
| Party link, live read, import, tiles | serve no line of the log |

**Named limits (safe side):** (1) on the in-session tombstone path a public power renamed in draft has its old lines masked; (2) a very short printed form over-masks a line; (3) text the owner types in another form than the name is not matched.

**NOT read** by the security reader. **NOT merged** with the third join.

**Open, in order:** (1) when accepted, merge `lane/third-join-2026-12-05` into this lane; (2) re-run `tests/security`, `tests/lint`, `tests/build` and the body diff on the joined chain, red by name against the join's base; (3) the security reader's read; (4) the owner's deploy order becomes twelve files, 205 to 216, and the stamp 216.

**Resume:**
```
git fetch origin lane/log-mask-2026-12-05 lane/third-join-2026-12-05
git switch lane/log-mask-2026-12-05 && git merge --no-ff origin/lane/third-join-2026-12-05
npm ci
sh scripts/gate-tail.sh npx vitest run tests/security/logMask.pglite.test.js
sh scripts/gate-tail.sh npx vitest run tests/security   # then tests/lint, tests/build
```

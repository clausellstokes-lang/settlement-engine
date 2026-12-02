# DEPS-WS — STATE (the fourteenth chair's seat; one governed dependency bump on production's tree)

Updated 2026-12-02 08:29 UTC (`date -u`). Branch `lane/deps-ws-osr-2026-12-02`, base `67e9ec480`
(the head of PR #76). CONFIRMED = executed here; UNVERIFIED = not.

## What moved

| commit | what |
|---|---|
| `066002723f` | act 1: `package-lock.json` (ws 8.21.0 -> 8.23.1, the `ws` record alone: version, resolved, integrity; 3+/3-) and the OSR **schema-29 rung** (`WS_ADVISORY_LOCKFILE_TARGET_SCHEMA = 29`, `RETIRED_TIER_COVERAGE_BASELINE_SCHEMA = 28`) in the six files 25's act 1 touched |
| `1e08a6777f` | act 2: `scripts/.observed-shape-readers-baseline.json` re-minted at schema 29 through the governed migration, reconciliation EMPTY |
| this commit | this file |

`package.json` byte-identical (sha256 `b7e943dc…` before and after; no override). No other dependency, no
product source, no test weakened, no detector change beyond the rung's bookkeeping.

## Proofs (all CONFIRMED)

| step | command | figure |
|---|---|---|
| D1 base | `npm audit --audit-level=high --omit=dev` | exit 1; one high: `ws` 8.0.0–8.22.2, GHSA-37g9-w4hg-h9qr, `ws@8.21.0` under `@supabase/realtime-js@2.103.0` |
| D1 base | walker `tests/lint/observedShapeReaders.walker.test.js` | 47/47 |
| D2 bump | `npm update ws --package-lock-only` | lockfile 3+/3-, ws record only; integrity = registry dist.integrity for 8.23.1 (published 2026-11-27) |
| D2 bumped, pre-rung | walker | 46/47; the one red the live-estate arm: `expected [ 'package-lock.json' ] to deeply equal []` |
| D2 bumped, pre-rung | `node scripts/check-observed-shape-readers.mjs` | exit 1, "DETECTOR SOURCE changed since the schema-28 instrument was governed (package-lock.json)" |
| D2 red first | Baseline + Migration + Sentinel tests, unedited, against the rung | 6 failed / 114 passed, every red a rung pin |
| D2 green | Baseline + Migration + Sentinel + Corpus.graph | 128/128 |
| D2 mutant | pairing `29: 27` (a skipped rung) | Migration test 2 failed; restored byte-identical |
| D2 | eslint on the six edited scripts/tests | exit 0 |
| D3 mint | scan-only → migrate (report, template) → review → bundle → `--write --migrate-schema=29` | predecessorSame 1450, New/Gone/Increased/Decreased 0, site rows 0, corpus keys moved [], unscanned digest unmoved, transition = exactly the 4 declared paths (7 retained, package.json among them); review 1,451 accepted; froze 2045 findings / 1450 identities / 400 files; bank 76/50, literal agrees |
| D3 negative control | review builder on a report with one row tampered `same` -> `new` | refused, exit 2, no review written |
| D3 register diff | object by object vs the schema-28 predecessor | inventory, rowTags, identities, corpusMeta, total BYTE-IDENTICAL |
| D4 | `npm ci` (after the bump) | exit 0; `npm ls ws` → ws@8.23.1 |
| D4 | `npm audit --audit-level=high --omit=dev` at the head | exit 0, "found 0 vulnerabilities" |
| D4 | `node scripts/check-observed-shape-readers.mjs` at `1e08a6777f` | exit 0, "2045 finding(s), exactly matching the frozen inventory" |
| D4 | `tests/lint/observedShape*` (5 files) | 175/175 |
| D4 | `npx vitest run tests/lint` | 198 files, 3,024/3,024 (= the base count; no title added, so the lighting census does not move) |
| D4 | `npm run typecheck:ratchet` / `npm run typecheck:domain:strict` | 167 (ceiling 167) / 1113 (ceiling 1113), both exit 0 |
| D4 | Supabase-client and lockfile readers (10 files: saves.smoke, founderTransferClient, galleryListErrorSurface, the 4 edgeFunctions Supabase files, ciGateHardening, thirdPartyNoticesPage, blastRadiusUnion) | 329/329 |

## Named, not changed

- **No test exercises the realtime path.** `grep realtime tests/` (case-sensitive) matches nothing; case-insensitive
  it matches only `useRealTimers`. No file under `src/` or `scripts/` imports `ws`. The 10 files above are the
  nearest readers (the Supabase client's importers and the lockfile's readers).
- **The register's provenance moved beyond the precedent's.** The predecessor was last frozen at `5190b96c57`;
  the 56 commits since changed 14 subject files and added 3 (`src/domain/criminalIncome.js`,
  `src/domain/display/veilWithheld.js`, `src/domain/servedEditRecords.js`), none yielding a finding. The re-mint
  restamps the scan/source/execution manifests and `scanStats` (files 2363 -> 2366, reads 136414 -> 136537,
  resolved 10521 -> 10543; `sentinel.resolvedReads` the same). No row moved.
- **The third-party notices still say `ws` 8.21.0** (`THIRD-PARTY-NOTICES.md`, `public/third-party-notices.html`),
  as they still say dompurify 3.4.12 and fflate 0.8.2 since the October bump. Product surface; untouched here.

## Next step

Push (the pre-push hook runs `npm run check` and `check:edge-behavior`, about 45 minutes); then ONE message to the
chair: `TIP? DEPS <sha>`. Then HOLD.

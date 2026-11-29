# READER 124b: notes as I go (the independent reader of point 124b, "a power's stored kind"; the tip 912d98302)

Started 18:51 UTC on 2026-11-29 (`date -u`). Branch `lane/reader-124b-2026-11-29`. CONFIRMED = executed by me; PLAUSIBLE = read.
The line is d41511438 (a worktree at `/home/user/wt-line`). My harnesses and raw rows live in my scratch; the ones that carry a
finding are copied under `tools/` here when the finding is filed.

## (f) The gates the TIP's claims rest on (first pass, 19:09 UTC)
- **Sizes, CONFIRMED on my own fresh dists** (`rm -rf dist && npm run build` on each tree, the builder's `tools/sizes.mjs`):
  first paint (entry + 7 modulepreloads) the line 1,199,290 / 382,633 / 321,364; the tip 1,202,617 / 383,793 / 322,364:
  **+3,327 / +1,160 / +1,000**, the TIP's figure exactly. The generation worker 2,744,088 -> 2,746,933 raw (+2,845 / +798 / +1,166).
- **`tests/build` whole under VERIFY_DIST=1 on those fresh dists, CONFIRMED:** the tip 13 failed / 609 passed / 6 skipped; the
  line 13 failed / 609 passed; the failing titles are the SAME 13 on both (engineBundleReplay 3, engineServiceCore 1,
  engineServiceStoreParity 4, generationWorkerLazy's ceiling 1, vendorPdfLazy 4).

## (a) First findings of the rename proof by the store's own action (19:05-19:15 UTC; the full 300 + 300 run is in flight)
How I run it: every power of the town renamed ONE AT A TIME through the store's `renameFaction(index, name)` (the settlement
slice under zustand + immer, as `powerKindKeepsOnRename.test.js` builds it), names "The <Adj> Compact"; the owner's page and the
shared page walked tab by tab (the builder's `rename-harness.jsx`); every power's old and new name mapped to ONE token per power,
so a line that names another power, or says anything else differently, counts. The store's record equals the writer's
(`applyFactionRenameToSettlement(..., { storeKind: true })`) byte for byte on the towns I diffed.

The builder's K3 page proof renamed the GOVERNING power only; its K3-2 (7) page proof compared two trees that both rename every
power. **Born against every-power-renamed was not page-walked by anyone** (K8-INVENTORY says so of the picks). The first rows:

1. **`display/governanceAccount.js :: lineOf` reads the occupier by its BORN NAME:** `e.tie === 'competitive' && e.name ===
   'Occupation Authority' ? 'tense' : e.tie`, and the consequence at line 491 (`estranged[0]?.name === 'Occupation Authority'`).
   C dp-thorp-1, the Occupation Authority renamed: "The hall is at odds with the Occupation Authority." becomes "The Ashen
   Compact takes its orders no longer." (the line the code's own comment says is untrue of an occupier), on the OWNER's page and
   on the SHARED page. CONFIRMED. The lane's walker cannot see it (receiver `e`, an equality, not a regex or a table), and the
   K3-2 (7) drop measure could not either: dropping `kind.occupier` moves nothing when the reader never reads it. So the ruling
   of 06:17 ("occupier prints nothing on a shared page", hence `dmOccupier` owner-only) rests on a measure blind to this reader:
   the shared page DOES state the occupier's nature, by the name.
2. **A30 on a non-governing power:** the occupier's person's honorific "Governor" becomes "Military Governor" (the pool
   `data/faceHonorifics.js` "the occupying governor", picked on `${card id}::${inst.name}`). K8's class, but not among the TIP's
   seven, which were counted for the governing power's rename only.
3. **A pre-existing gate, not 124b's (both trees alike):** a power name holding a DIGIT ("The Ashen Compact of P0") silences the
   Power tab's two desk blocks ("The shape of authority", "Rule and succession") and the coup chip then shows "Uncontested".
   Named for the prerelease list; I re-ran with digit-free names.

## (d) The coup (first pass)
- **Search, PLAUSIBLE:** every post-birth change of the seat I can find goes through `rulingPower.js :: transferRulingPower`
  (`events/mutateWorld.js :: changeRulingPower`, `worldPulse/applyWorldPulse.js`, `worldPulse/applyWorldPulseFactionRoster.js`).
  `generators/density/densityAscension.js :: planSeatAscension` mints a new governing row but has NO caller in `src`; the
  editor's `set-power-holder` op is declared (`edit/operations.js`) with no applier in `src`; `inferFactionCategory` runs only
  in generators. No second writer of `isGoverning: true`, `governingName` or `government` outside `rulingPower.js` and the
  rename cascade.
- **But the coup itself reads the seat's NAME (CONFIRMED on C dp-thorp-13):** `keepsForm(winner, fromGovernment, ...)` asks
  `seat/seatTable.js :: pairLicense` about the incumbent's FORM, which is its name. Born, the winner keeps "Elder Council" (2
  rows). With the Elder Council renamed "The Cobalt Compact", the form is in no table: not kept, so (forced demotion) the seat
  is re-formed and a fallen house row is added (3 rows). Pre-existing on the line; not in the TIP's limits ("a coup's new seat
  reads its ruler, body and office from its label" is a different site). Being counted on all 1,800 with the world pulse's own
  options.

## (e2) The stored kind on the owner's roads (first pass)
K3-1's condition (5) (`kindName` must survive every owner path) has no case in the lane. Trial on four C thorps, CONFIRMED: the
kinds survive the local save + reload, the cloud's admit, the JSON export and its import, `normalizeSettlement`, and the
gallery import keeps the served kinds. The 1,800 run is in flight.

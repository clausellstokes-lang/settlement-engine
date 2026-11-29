# READER 124b: notes (the independent reader of point 124b, "a power's stored kind"; the tip read is 912d98302)

Started 18:51 UTC on 2026-11-29 (`date -u`). Branch `lane/reader-124b-2026-11-29`. CONFIRMED = executed by me; PLAUSIBLE = read.
The line is d41511438 (a worktree). The raw rows and the harnesses that carry a finding are under `results/` and `tools/` here.
**The chair accepted the STOPPER (19:30 UTC) and reopened 124b; this file holds the counts the builder's red test needs.**

## THE LIST: every name-deciding reader of a power my runs found moving a line (the chair: "keep any further finding of this class in one list")
How the runs rename: EVERY power of the town, one at a time, through the store's own `renameFaction(index, name)` (the
settlement slice under zustand + immer, as `powerKindKeepsOnRename.test.js` builds it), to digit-free names "The <Adj> Compact";
the store's renamed record equals the writer's byte for byte on the towns I diffed. The owner's page and the shared page walked
tab by tab (`rename-harness.jsx`), born against renamed; every power's old and new name, in each display form the product
prints (`powerSentenceName` and its siblings), maps to ONE token per power, and agreement that follows a plural born name
("carry" -> "carries") is counted apart as the name's own effect. Rows: `results/A-list.tsv`.

**THE COUNTS (final, 20:00 UTC):** owner pages moving beyond the names, 300 + 300 small births: **C 27 towns (67 lines), V 31 (86)**;
shared pages C 31 (43), V 30 (43); every line attributed (`results/A-summary.txt`, rows `results/A-list.tsv`). Births, born pages
and born coup pages, tip against the line: 0 on all 600.

| # | reader | what it reads | what moves (owner and shared alike) | towns: pages 300 + 300 small; REACH by direct call on all 900 + 900 |
|---|---|---|---|---|
| R1 | `display/governanceAccount.js :: lineOf` and the consequence at its line 491 | `e.name === 'Occupation Authority'` | "The hall is at odds with the Occupation Authority." -> "The Ashen Compact takes its orders no longer." (the code's own comment: untrue of an occupier); "Nothing large is settled in the hall until the occupiers have approved it." -> "Even what the occupiers leave to the hall is not settled without bargaining with ..." | pages C 6, V 3; REACH C 12, V 9 (each a town with an Occupation Authority) |
| R2 | `facts/guild.js :: namesGuild` (by reading the same class: `summary/settlementQuickGuide.js :: powersNamed`, guild, estate and criminal by name) | `/\bguilds?\b/` on `f.faction` / `f.name` | the Overview (and the PDF's print prose): "The guilds are a power at X all the same." -> "Anyone with goods and the stall fee can sell at X's market without a guild's leave."; and every desk line marked `guild` (Systems/Economics: "Much of the work in X's workshops begins with unloading a cart." re-drawn) | pages C 19, V 20; REACH: the guild presence lost on C 34 of 484 towns that hold it, V 36 of 486 |
| R5 | `rulingPower.js :: keepsForm` -> `seat/seatTable.js :: pairLicense` (simulation time: the world pulse's coup) | the incumbent's NAME as the seat table's FORM key (`ownForms(r).includes(f)`, `r.licenses[f]`, `FORM_KIND.get(f)`) | a coup on a renamed seat never keeps the form: it is re-formed into another government ("Town Mayor" kept born, "Merchant City Council" renamed, 37 C towns; "Grand Council" -> "Grand Merchant Senate" 31; V "Ducal Governorship" -> "Royal Authority" 13) | all 1,800 with the world pulse's own options (cause 'coup', the seat circumstances' thunk): C kept born on 381 of 647 coup towns, renamed on 0; V 279 of 630, 0 |
| R6 | `dossier/powerStrata.js` (the seat chain: `const claimants = vacant ? factions.map((f) => nameOf(f)).filter((n) => /claimant/i.test(n)) : []`) | `/claimant/i` on each power's name | a vacant seat's claimants: the governance account's "The Senior Line and the Reform Line contend for it." is gone; the Power tab's "Stands empty; 2 claimants circle: ..." by the same list (by reading) | REACH: V dp-metropolis-128 (the governance account, by direct call); not in the small births |
| R7 | `seat/holderOfSeat.js :: holderOf` (`const form = nameOf(governing)`; then `formKindOf(form) ?? contestKindOf(governing)`; and `APPOINTED_SEAT_FORMS.includes(bareForm(form))` for R5) | the governing power's NAME as the seat table's form key (K3-3 (b)'s `formKindOf`, answered "no kind.form" on small births) | who holds the seat: C dp-metropolis-37's renamed Royal Authority loses its form's kind (noble), rule R3 is skipped, and "Seat held by Noble Houses holds the governing seat." / "Holds the seat of the Royal Authority." / the Ruler row go (owner's page) | the larger-birth sample (below): C dp-metropolis-37 |
| R8 | `causalState.js` (law and order: `LAWFUL_GOVERNMENT_PATTERN.test(governmentLabel)` +8, `ANARCHIC_GOVERNMENT_PATTERN` -8, on `powerStructure.government`) | the government LABEL, which the rename rewrites to the new name (the very fault K3 exists for, read outside `rulerKindOf`; page time, so not A5's world-pulse limit) | V dp-metropolis-74, the Grand Military Council renamed: Summary/Foundations "Law & order Surplus" -> "Adequate", and "Tense day to day; the law is strong." gone (owner's and shared) | the larger-birth sample: V dp-metropolis-74 |

**The larger-birth page sample** (every power renamed by the store; 10 towns, 6 cities, 4 metropolises of each corpus, and C's
R1 town and city; owner's and shared pages; `results/BIG-summary.txt`): C 22 births, 7 owner pages beyond the names; V 20, 5. Every
line attributed: R1 (C dp-town-32, dp-city-23), R7, R8, K8's A30 (the occupier's person; "Master of the Guild" on V dp-town-75's
renamed Thieves' Guild master), the name's grammar, and an IDENTITY JOIN of K8's inventory class: a power born with a HOUSE's
name ("Merchant oligarchy", "Democratic assembly") is joined to it by name, so after the rename the Power tab prints the power's
card line apart (V dp-town-120, dp-city-50, -100; C dp-city-50).

**Candidates by reading, not executed (PLAUSIBLE):** `summary/settlementQuickGuide.js :: powersNamed` (the rule clause's guild,
estate and criminal powers by name); `people/cardPowers.js :: DESCRIPTIVE_TITLES.Eldest` (`government === 'Household Council'`);
`coherence/crisisFactFindings.js :: isCriminal` (by name after the category); `worldPulse/militaryStrength.js` (martial and pacific
by the government label: simulation time, A5's ruled limit).

The lane's walker (`tests/architecture/powerKindNameReads.test.js`) sees none of the six: R1 is an equality on a receiver
`e`; R2 is a helper call, not `.test(` on a power's name spelled as the walker spells it; R5 reads the name into a variable
(`fromGovernment`) and keys three tables with it two calls away; R6 tests a mapped variable `n` (the `nameOf(` stands before
the `.test(`, and the walker's first form wants it after); R7 reads `const form = nameOf(governing)` and calls `formKindOf(form)`
on the next line (the scope its own head names); R8 tests a variable `governmentLabel`.

Beside the list, and NOT this class: K8's picks (A30 the honorific; A15 the conflict hook), the ruled leaderless limit, A5's
door id. **K8's A30 reaches a NON-governing power too:** the occupier's person "Governor" -> "Military Governor"
(`data/faceHonorifics.js` "the occupying governor"), on the R1 towns; the TIP's seven were counted for the governing power's
rename only. V's five A30 towns of the TIP (dp-thorp-2, -20, -68, dp-hamlet-25, -86) reproduce exactly; A15 on V dp-village-30.

## (a) the rename proof: see THE LIST; the counts in `results/A-summary.txt` (300 + 300 small births, the builder's plan)
The builder's governing-only page proof was NOT re-run whole by me (3 C thorps by its own harness at the tip: identical rows).
Its seven V towns reproduce inside my all-powers run: A30 on exactly dp-thorp-2, -20, -68, dp-hamlet-25, -86; A15 on
dp-village-30; dp-hamlet-83's hook differs there only by agreement under my names. The six shared leaderless losses of the ruled
list that fall in these births (C dp-thorp-19, -70, -94, dp-hamlet-83, -87, dp-village-5; V dp-hamlet-2, dp-village-97) reproduce
exactly: the two harnesses agree where they overlap.

## (b) the served record, every power of all 900 + 900 births renamed by the store (CONFIRMED)
- **Client and SQL agree:** `toPublicSafe` default and `_gallery_sanitize_public_json` (pglite, net-current across the tip's
  migrations, as the lane's pglite test extracts it): the served kinds equal on 900 of 900 C towns and 900 of 900 V towns
  (3,468 of 3,470 C powers and 3,202 of 3,208 V carry a served kind: the hidden rows leave whole); 0 `dm` keys and 0 keys off
  `TRAVELLING_KIND_KEYS` on either road. The DM share (`_gallery_dm_full_json`) keeps all 17,350 | 16,040 `dm` keys.
- **Values given by ONE born name, served** (by name, not position): `office ["headman"]` Headman's Authority (C 54 | V 38 towns);
  `office ["lord's steward"]` Feudal Stewardship (41 | 30); `office ["reeve"]` Elected Reeve (17 | 19); `office ["mayor"]` Town Mayor
  (47 | 9); `craftPower: true` Craft Guilds (128 | 207); `archetype "government"` Elected Reeve (V 19; C also The Grey Council 2);
  `ruler "mayor"` Elected Reeve or Town Mayor (64 | 28).
- **THE ATTACK THE CHAIR ASKED FOR, by execution (the drop test, per town, the one key dropped from its own power only, digit-free
  names; every small and town-sized birth that holds such a value, every third city and metropolis; final at 20:16 UTC, C 218
  towns and V 208, 0 errors, `results/B-drop-summary.txt`):

  | served value (the born names that give it) | C: printed / tried | V: printed / tried |
  |---|---|---|
  | `office ["headman"]` (Headman's Authority) | 1 / 54 | 0 / 38 |
  | `office ["lord's steward"]` (Feudal Stewardship) | 0 / 41 | 0 / 30 |
  | `office ["reeve"]` (Elected Reeve) | 1 / 17 | 1 / 19 |
  | `office ["mayor"]` (Town Mayor) | 3 / 47 | 0 / 9 |
  | `ruler "mayor"` (Elected Reeve, Town Mayor) | 0 / 64 | 0 / 28 |
  | `archetype "government"` (Elected Reeve) | 17 / 17 | 19 / 19 |
  | `craftPower: true` (Craft Guilds) | 69 / 69 | 116 / 116 |

  **On every town where a value is not printed, the served record names the born power and no shared line states it** (K3-2
  (7)'s rule of 04:18: "a served record holds no value from which the born name, or a born nature the page does not print, can be
  read back"). The 05:58 ruling's premise ("values given by one born name travel as natures a shared surface prints") holds for
  `archetype` and `craftPower` and is false for the four `office` values and `ruler "mayor"`. The control reds as it should: C
  dp-thorp-2's `office ["elders"]` dropped moves 2 shared Daily Life lines.
- **The builder's drop measure under-counts:** its harness renamed to "The Ashen Compact of P<i>", and a power name holding a
  DIGIT silences the Power tab's two desk blocks ("The shape of authority", "Rule and succession"; pre-existing, both trees), so a
  verdict printed only there reads as printed nowhere. And it cannot see a reader that ignores the stored key (R1).
- 80 | 86 served records hold a born power name as a HOUSE's own name (`institutions[].name` "Merchant oligarchy", "Democratic
  assembly"): the cascade's shield of another entity's name, point 124's class, not a kind value.

## (c) the `dm` rule, by plant (CONFIRMED, in a scratch worktree at the tip, each restored)
- P1, a plain key on EVERY kind (`kind.criminalGuild`): the guard `(i)` reds, as the builder said.
- **P2, a plain key written only for an occupier (`kind.occupiedBy`): the guard stays GREEN, and the key TRAVELS on both public
  roads** (C dp-thorp-1's renamed Occupation Authority serves `occupiedBy: "occupier"` through `toPublicSafe` default and through
  `_gallery_sanitize_public_json`). The guard reads its own 18 births only, and none of them holds an occupier, a creditor or a
  criminal archetype: it pins the rule only as far as those births reach (the same reason a33feb996 could not anchor (i)'s
  criminal-archetype negative).
- P3, a new `dm` key: stripped by both public roads, kept by `_gallery_dm_full_json`.
- **A full (DM) share cannot hide a power:** the curate eye `card:faction:<id>` on a renamed stress power leaves the row and its
  `dm` verdicts in the DM share: C dp-village-5's renamed Quarantine Council serves `dmFace [6, 8, 22]` (position 8 is that born
  name's alone), C dp-thorp-1's renamed occupier `dmOccupier: true`. By the 03:00 ruling the DM share keeps the DM layer; whether
  a card the DM hid should still carry the born name's positions is the chair's.

## (d) the coup (attack-first item 1)
- **Search, PLAUSIBLE:** every post-birth change of the seat goes through `transferRulingPower` (`events/mutateWorld.js ::
  changeRulingPower`, `worldPulse/applyWorldPulse.js`, `worldPulse/applyWorldPulseFactionRoster.js`); `densityAscension.js ::
  planSeatAscension` has no caller in `src`; the editor's `set-power-holder` is declared with no applier; `inferFactionCategory`
  runs in generators only. No second writer of `isGoverning: true`, `governingName` or `government`.
- **Executed on all 1,800, the world pulse's coup on every renamed town:** after it no row holds `ruler`, `body` or `office` (0 | 0):
  the re-formed seat drops its kind (A3) and no other row carries them. But R5 above: the coup's kept-form test reads the seat's
  name, so on a renamed town the seat is never kept.

## (e) nothing else moves (CONFIRMED)
- Births: tip against the line, 0 of 900 C and 0 of 900 V records differ; the world pulse's coup on the born town 0 | 0.
- Born pages, owner's and shared, and the born town's coup page: tip against the line, 0 lines on all 300 + 300 small births.
- **Renamed records, tip against the line** (every power renamed by the store on both trees): equal byte for byte once every `kind`
  is removed, 900 of 900 C and 900 of 900 V; the line stores no kind (`results/E-renamed-records-vs-line.txt`). So 124b moves the
  stored record by the kind alone.
- **(e2) K3-1's condition (5), which the lane carries no case for:** the stored kind survives every owner road on 900 of 900 C and
  900 of 900 V: the local save and reload, the cloud's admit, the JSON export and its import, `normalizeSettlement`; the gallery
  import keeps the served kind.

## (f) the gates (CONFIRMED)
- Sizes on fresh dists: first paint the line 1,199,290 / 382,633 / 321,364, the tip 1,202,617 / 383,793 / 322,364: +3,327 / +1,160 /
  +1,000 (the TIP's); the generation worker +2,845 / +798 / +1,166.
- `tests/build` whole under VERIFY_DIST=1 on those dists: the tip 13 failed / 609 passed, the line the same 13 titles.
- The lane push's hooks on this tip: typecheck:ratchet 167 (ceiling 167); typecheck:domain:strict 1113 (ceiling 1113); eslint 0
  errors. `check-observed-shape-readers` exit 0 (after unshallowing the clone: a shallow clone fails its history check);
  `check-writer-reach` exit 0. **The six dependents' reds, each file alone, on both trees: identical** (worldFactRederive 7 vs 0;
  hookThemeDraws 2144 vs 2145; institutionBudgetPromise all 60 seeds; editCorpusRatchet 328 vs 327, E8 10 vs 9, reaches [697, 282,
  2791] vs [695, 275, 2179]; espionageDormancyFence's received hash 21dd2753... the same on both; generatorGoldenMaster 525 configs
  on both): the line's (`results/F-dependents.txt`). NOT re-run: `tests/lint` whole and the 198 green dependents.

## THE VERDICT (20:25 UTC): 124b DOES NOT STAND at 912d98302 (the chair reopened it at 19:30 on the STOPPER)
It STANDS IF, re-proved by every power renamed against the born town, owner's and shared, C and V (the chair's R4):
1. THE LIST is routed (R1, R2, R6 at page time; R7 and R8 found only on larger births, so the proof needs them); the sweep
   (the chair's R2) takes the candidates by reading, and the walker is shown red on each form the list holds.
2. R5, the coup's kept form, is routed through a stored form kind, or ruled a named limit: the chair's own word of 01:11 was "a
   rename must not change what the world pulse or a coup takes a power for", and it does, on 381 | 279 coup towns.
3. The served one-born-name values that no shared line prints (`office` headman, lord's steward, reeve, mayor; `ruler "mayor"`)
   leave the served record or become the answer the page prints (the 04:18 rule), and the 05:58 limit is narrowed to `archetype`
   and `craftPower`, which the drop test shows printed.
4. The kind-key guard reaches past its 18 births (a planted plain key on a rare verdict passes it and travels today).
5. The DM share's hidden card: the chair says whether a card the DM hid may still carry its born name's positions.

## What I did NOT check
The builder's governing-only page proof re-run whole (3 towns only); pages of the larger births beyond a 42-town sample; the
whole suite; `tests/lint` whole; class-valued keys (`families`, `body`) per town (the drop test took the one-born-name values);
whether a combination of class values names a born power; the DM layer's tick re-derivation (K2-11's road); campaign surfaces;
PDF bytes and the Foundry zip; any hosted road (none was touched).

## (g) the TIP's three "attack first" items (the chair relayed them at 18:54 UTC; they are NOT in TIP-124b.md: a small finding)
1. The seat's one writer: (d) above.
2. a33feb996's two removed negatives: both harmless, CONFIRMED by reading. (i2)'s exact sorted list subsumes `not.toContain('face')`;
   (i)'s `"archetype":"criminal"` was vacuous on its births, and case (k) plants one and anchors the absence.
3. **writer-reach's cause, CONFIRMED by execution:** against the line's baseline the tip reds as the builder recorded ("noble on
   stocks is missing from the frozen surfaceReach"); with the leaf reading NO noble pool the identity goes DARK (no reader left):
   at the tip the leaf is the noble pool's only reader, so the widening is the move of the noble names into the leaf.

## Not this class, pre-existing, named for the prerelease list
- A DM's power name beginning "The" prints a doubled article in World/Faith and the PDF's print prose ("A voice in the village's
  affairs belongs to the The Cobalt Compact.", "The village is governed by the The Ashen Compact."); 124b does not touch that prose.
- A power name holding a digit silences the Power tab's desk blocks (both trees).

## AFTER THE FINAL (the chair's message read at 20:30 UTC, as received; for the read of the next "TIP? 124b")
- The FINAL is accepted as filed. Sent to RENAME-BUILD 3 (session_01ACmDYYgjD3RhSzQSNMVk38): R7 and R8 inside the `kind.form`
  routing (verdicts from one writer); R4 (every power renamed vs the born town) on EVERY larger birth, with word names (no digit);
  the guard by the writer's reach (red on a planted `occupiedBy`); proof that `kind` never reaches a road its row does not, with
  the DM-share case cured in 124b if it is the kind's alone, or listed for the share veil if it is the row's; my three items
  (the "attack first" list) into the TIP. Earlier (20:10): R5 and R6 ruled to route; K8's A30 routed or shown a ruled exception;
  (c) under R3 (plain keys travel, `dm` keys owner-only) as one line in the TIP.
- **(b) RULED: the `office` key travels; value-level pruning belongs to the share veil's allow-list** (so the drop table above
  goes to the share veil, not to 124b).
- What the next read checks first, from this read: the list R1, R2, R5 to R8 at 0 lines on small AND larger births (my harness
  `tools/r124b-harness.jsx` with the plans `plan-small-*` and a full larger-birth plan); the guard reds `occupiedBy`
  (`tools/c-plants.sh`, plant P2); the walker red on each of the six forms; births, born pages and renamed records less `kind`
  against the line (`tools/r124b-records.jsx`, `tools/r124b-renamedsha.jsx`); the owner roads; client = SQL (`tools/r124b-sql.mjs`).

# K3-2 (7) PROOF: a renamed power's served kind gives no born name away (the chair's rulings of 04:18, 05:34, 05:36 and 05:58 UTC on 2026-11-29)

RENAME-BUILD 2, 2026-11-29, 05:48-06:17 UTC; filed at 06:17 UTC on 2026-11-29. The cure is db469ade4 (red 9af13c52f); the base e8a81a49b. Every count here is a script's (CONFIRMED).

**The built shape.** The face's positions are `kind.dmFace` (owner-only); an archetype that would say "criminal" where the category does not is `kind.dmArchetype`; `face` left `TRAVELLING_KIND_KEYS`; no enum, no `dmLeaderless` (a stored key nobody reads); no legacy reader of a bare `face` (nothing released stored it).

## (1) The served record, ALL 900 + 900 births, every power renamed by the DM's writer

Script `tools/k327full-measure.test.js.txt`, analyser `tools/analyze-k327full.py`; rows `results/K3-2-7-full-{C,V}.jsonl.gz`; sums `results/K3-2-7-served-full.txt`. 0 errors.

| | C | V |
|---|---|---|
| owner kinds (each holds `dmFace`) | 3,470 | 3,208 |
| served kinds | 3,468 | 3,202 |
| served arrays of positions | 0 | 0 |
| served `dm` keys | 0 | 0 |
| served keys off `TRAVELLING_KIND_KEYS` | 0 | 0 |
| `dmArchetype` stored (a criminal archetype the category does not say) | 0 | 0 |
| owner's leaderless line differs from the born one | 0 | 0 |
| the shared page's leaderless line LOST (vs the base's served record) | **15 towns** (15 powers) | **9 towns** (9 powers) |
| any other leaderless move | 0 | 0 |

The lost lines (the chair's ruling 1 at 05:34: accepted): C dp-thorp-19, -70, -94, -117, -126, dp-hamlet-83, -87, -123, -133, dp-village-5, -111, dp-town-53, -89, -140, -142; V dp-thorp-122, -142, dp-hamlet-2, -117, -119, -133, dp-village-97, -128, dp-metropolis-132. The powers: War Council, Grain Holders, People's Council, Quarantine Council, Reform Congregation, Monster Hunters / Adventurers, Resistance Network.

**A served value given by ONE born name in these corpora** (a count over a corpus, not the catalogue; the chair's ruling of 05:58: NAMED LIMITS, each a nature a shared surface states): `ruler "occupier"` and `occupier: true` (Occupation Authority); `office` ["reeve"] Elected Reeve, ["mayor"] Town Mayor, ["headman"] Headman's Authority, ["lord's steward"] Feudal Stewardship; `craftPower: true` Craft Guilds; `creditor: true` Creditor's Representative (V); `archetype "government"` Elected Reeve (V).

## (2) The pages, base against cure, 150 + 150 (every 6th birth), every tab walked

Harness `tools/k327p-harness.jsx` (on `rename-harness.jsx` and `rboot-plain.mjs`, `baae9f1b7`'s `rename/tools/`), analyser `tools/analyze-k327p.mjs`; diffs `results/K3-2-7-pages-{C,V}.txt`. 0 errors.

| | C | V |
|---|---|---|
| OWNER page lines moved | **0** | **0** |
| SHARED page lines moved | 1 (dp-thorp-126, Systems/Power: the War Council's leaderless line GONE) | 1 (dp-metropolis-132: the Resistance Network's GONE) |
| the category label (dp-village-90; dp-village-114, -120) | unmoved | unmoved |

## (3) Each travelling key's shared surface (the chair's ask of 05:58)

Harness `tools/k327k-harness.jsx`: the shared page rendered as stored, then with ONE key dropped from every kind (its reader falls to the new name), on towns holding the key; rows `results/K3-2-7-keys-{C,V}.jsonl.gz`.

| key | the shared surface that prints its nature | towns moved / tried (C; V) | one rendered example (stored -> dropped) |
|---|---|---|---|
| `ruler` | World/Daily Life; Summary/Overview | 3/6; 6/6 | dp-thorp-0: "… little happens here without the Ashen Compact of P0. … M…" -> "… P…" |
| `body` | World/Daily Life | 1/20; 1/20 | dp-hamlet-2: "There is little trust here that the Ashen Compact of P1 will do right by ordinary people." -> "Commoners resent the council's indifference to ordinary complaints." |
| `families` | Systems/Defense (the guard line) | 4/6; 6/6 | dp-thorp-0: "There is no watch. The old families keep the peace …" -> "There is no watch. The neighbours keep the peace …" |
| `archetype` | Systems/Power, the ruler's category label | 1/1; 2/2 | dp-village-90: "Government" -> "Other" |
| `office` | World/Daily Life | 1/6; 2/6 | dp-thorp-2: "Matters of any weight are talked over at the elder's door …" -> "People meet in the fields …" |
| `craftPower` | Systems/Institutions; Systems/Power ("Backs …") | 6/6; 6/6 | dp-town-16: "Backs The Ashen Compact of P4" -> "Backs … P0 … P1" |
| `occupier` | **NONE FOUND** | **0/12; 0/9 (every town holding it)** | — |
| `creditor` | **NONE FOUND** | **0/6; 0/14 (every town holding it)** | — |

**THE FINDING (put to the chair at 06:18):** `occupier` and `creditor` are read by shared-page code (deciderOf, seatCircumstances) but no shared line moves by them on any town of C and V that holds them, so a served `occupier: true` / `creditor: true` says which renamed power is the occupier or the creditor, which the page does not say. Proposed: `kind.dmOccupier`, `kind.dmCreditor` (owner-only).

## The limits

- "government" is one born name today (Elected Reeve); it travels as the label the page prints.
- The values above given by one born name in these corpora travel as natures a shared surface prints (ruled 05:58).
- The shared page prints no leaderless line under a renamed stress power (ruled 05:34): 15 | 9 towns.

## (4) THE SHAPE COMPLETED (the chair's rulings of 06:17, 06:21 and 06:28 UTC; filed at 07:19 UTC)

- **`dmOccupier`, `dmCreditor`** (red 88d1f69b3, cure c309b0d1d): owner-only, as `dmGuild`; no shared surface printed them ((3) above). K3-2 (4)'s "read on the shared page" was true; "printed" was not.
- **`ruler`, `body`, `office` on the GOVERNING power alone** (red 47b4cbe89: 108 strays; cure c309b0d1d). The ruler measure (`tools/k327r-harness.jsx`, `results/K3-2-7-ruler-occupier.jsonl.gz`): `ruler: "occupier"` replaced by "council" on EVERY town holding it (12 | 9), before and after the stamp: **0 shared lines | 0**; on all 21 the Occupation Authority is not the governing power, and `rulerKindOf`, `rulingBodyOf`, `officesOf` read the governing row's kind alone.
- **The unseated house** (red 37c69f531: 26 strays; cure 1f41a63e8): a demoting coup's new house row copied the old governing kind whole; it now keeps its kind less ruler, body and office. PREDATES this lane's cure (identical on 88d1f69b3), closed here.
- **The coup case** (`tools/k327c-harness.jsx`): `transferRulingPower` re-forms the SEAT ROW (new label, kind dropped, A3); the winner stays non-governing with its kind. The new government's ruler, body and office are read from the seat's LABEL before and after alike: A5's limit as today, no worse anywhere.

| the final tree 1f41a63e8, CONFIRMED | C | V |
|---|---|---|
| owner kind key changes against db469ade4 (every renamed power) | -occupier -creditor +dmOccupier +dmCreditor 3,470; -ruler -body -office 2,570 (the non-governing) | 3,208; 2,308 |
| any other stored value moved | 0 | 0 |
| towns where a non-governing power holds ruler/body/office | 0 | 0 |
| served: dm keys / position arrays / keys off the list | 0 / 0 / 0 | 0 / 0 / 0 |
| demoting coups (900 + 900); unseated house rows; holding ruler/body/office, owner or served | 647; 647; 0 | 630; 630; 0 |
| lost leaderless lines (unchanged) | 15 towns | 9 towns |
| pages 150 + 150, 88d1f69b3 vs the final: owner / shared lines | 0 / 0 | 0 / 0 |
| the occupier and creditor towns (11 \| 17 beyond the sample): owner / shared | 0 / 0 | 0 / 0 |
| a coup after the renames (108 \| 104 coups in 150 + 150): owner / shared | 0 / 0 | 0 / 0 |

Births carry no kind (A2), so no birth moves. `results/K3-2-7-pages-final.txt`, `results/K3-2-7-served-full-final.txt`, `results/K3-2-7-full-final-{C,V}.jsonl.gz`.

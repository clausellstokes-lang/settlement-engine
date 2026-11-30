# READER 124e FINAL: DOES NOT STAND on 47a15c909

Seat: READER 124e, the independent reader of point 124e (the power rename: the doubling, the cascade, the voices' card key),
for the thirteenth chair (session_01FbPLbfwr9Z4QGmaBvzwqyi). Opus at max effort.
- Judged: `lane/stack-124e-power-cascade-2026-11-30` at exactly 47a15c909050d28f95c93fe94420deeb5a69040c, against the line
  `lane/join-2026-11-14` at 08bbea4e7.
- Every figure below is from a run of mine on 2026-11-30 (hours from `date -u`, 18:46 to 20:48 UTC). CONFIRMED means
  executed or rendered by me; PLAUSIBLE means read and not executed.
- Probes are under `tools/` (as `.txt`, see `tools/README.md`), figures under `results/`, running notes in `NOTES.md`.
- The builder's own account (TIP-124e.md and the three measures) I read as claims and re-derived.

## THE VERDICT AND WHY

DOES NOT STAND, decided by F1, which I sent as a STOPPER at about 19:10 UTC. U1's cure for the AI copy (cc40127c9, ruling
124e-2) writes a wrong NAME into a narrated save's AI copy, and the owner's narrated page prints it; the line prints the name
the DM typed. F2 and F3 come from the same over-wide rule (the record's prose substitution run over every string of an AI
copy) and should be cured with it.

Everything the builder claims for the RECORD, the births and the card key I re-derived and found as claimed, with the
named limits below:
- U1 in the record: 0 written twice; the four shapes' backs byte for byte but the builder's own 84.
- U2 as ruled.
- U3: 0 of 600 towns re-deal; births 1,800 of 1,800; the birth move to the quote.

## FINDINGS (numbered; most severe first)

**F1 (STOPPER, CONFIRMED by render and by execution). The AI copy's power names. `src/store/aiSlice.js :: applyCosmeticRename`,
`src/lib/narrativeMutations.js :: applyPowerRenameToAiData`, `src/domain/factionRename.js :: powerNameRewrite / substituteName`.**
The cure for the AI copy (cc40127c9, ruling 124e-2) runs the record's PROSE rule over EVERY string of the copy, name fields
included. The record moves a power's own name fields by exact key (`rewriteOwn` / `rewriteKey`), never by the prose rule.
Take a power born with its article whose new name has another body: a text that IS the old name matches the sentence-head
form first and becomes "The <new body>".
- Rendered, the narrated owner's page (store `showNarrative` with a full `aiSettlement`), Power tab:
  - C dp-hamlet-66: "The Independent Bloc" renamed "Ashen Hand" prints "ContenderThe Ashen HandOtherStrong" and "The Ashen Hand".
  - C dp-city-39: "The Mages' Compact" renamed "Q" prints "The Q".
  - The raw page and the record print "Ashen Hand" and "Q".
  - Base 08bbea4e7, same renames, narrated page: "Ashen Hand" and "Q".
- Executed through the real store (`useStore.renameFaction`; the save holds an AI copy). Sample: every power of 662 C births,
  1,699 powers. In 115 of those powers, every rename whose new body differs leaves the copy's `powerStructure.factions[].faction`
  unequal to the record's: "The Zyx" for "Zyx/Quorum", "The Q" for "Q", "The Guard" for "Military/Guard", "The Old The
  Independent Bloc" for "Old The Independent Bloc". On the neutral rename this is 3 to 12 leaves a rename, every leaf that
  IS the name: `factions[].faction` (115) and `.name` (84), `factionRelationships[].pair[]`, `conflicts[].parties[]`,
  `npcs[].institution.key`, `contestsNiche`. All 22 distinct powers affected are born with "The".
- Reach: powers born with "The" are 478 of 3,470 on C (321 of 900 towns) and 476 of 3,208 on V (316 of 900 towns).
- In fairness, the line's copy already failed these same powers, in another place. Store with AI copy, C hamlets, 3,003
  renames on both trees:
  - The base copy kept the name fields exact but left the article prose stale. C dp-hamlet-2, "The Highborn Circle"
    renamed "Q": "Bring the Headman's Authority under the sway of the Highborn Circle …" against the record's "… the Q …".
  - The tip renames that prose and breaks the label instead.
  - Overall the tip's copy follows the record far better: it diverges on 60 of 3,003 renames where the base's diverged on
    834. The 60 are F1.
  - So the cure trades stale prose for a wrong NAME, the one the DM just typed, printed on the roster and persisted into
    the save's ai_data. That trade is why I hold it decisive. The cure is small (the exact-name rule below).
- The line's own sibling, CONFIRMED on base and tip alike: the record's tension party roster `history.currentTensions[].factions[]`
  already becomes "The Q" / "The Ashen Hand" (C dp-hamlet-2, dp-hamlet-56). It is the same head form landing on a label.
- A cure, by reading only (the chair's to rule): a text that IS the old name takes the new name whole for every rename, not
  only the equal-body one. That would also cure the line's party-roster sibling.

**F2 (CONFIRMED by execution). The AI copy's rename back, when the new name's said form is a common word.** Same functions.
- Store sample: the copy's rename back is not byte for byte on 135 renames, every one "Military/Guard" to "Military/Guard II",
  "… of T", "… and …", "(Reformed)" or "/Watch" and back.
- The cause: the said form of the new name is "Military". On the way back every capitalised "Military" in the copy becomes
  "The Guard".
- Example, C dp-town-14, the copy after "Military/Guard" -> "Military/Guard II" -> back:
  `.availableServices.equipment[].name: Military supply => The Guard supply`. That is a SERVICE's name.
- Base copy: back byte for byte (it substituted the whole name only).
- The record's own 84 V backs are the line's (the builder's claim; see (2)). The copy's are new.

**F3 (CONFIRMED by execution). A NEIGHBOUR's AI copy. `src/store/settlementRenameHelpers.js :: renameFactionImpl`
(`cosmeticTargets` = the active save AND every partner save whose link moved, each with `kind: 'power'`);
`src/components/SettlementsPanel.jsx :: applyRename` the same.**
- The plant: host C dp-town-14 (Ripacolonia) renames its "Military/Guard" to "Iron Watch". Neighbour C dp-town-15 (Pengarth)
  holds its own "Military/Guard" and a link to the host's.
- Neighbour's AI copy "The Guard keeps the north gate of Pengarth; folk say the Guard answers to no one here. Trade with
  Ripacolonia runs through its Military/Guard.":
  - tip: "The Iron Watch keeps the north gate of Pengarth; folk say the Iron Watch answers to no one here. Trade with
    Ripacolonia runs through its Iron Watch."
  - base: only the last "Military/Guard" moves.
- The plain-name class ("Merchant Guilds") is rewritten on both trees (the line's own). The tip widens it to every said and
  article form, in another town's narrative.

**F4 (CONFIRMED by execution; reach PLAUSIBLE). A product road that REMOVES a power's row: the pulse's liberation.
`src/domain/worldPulse/applyWorldPulseOccupationAuthority.js :: liftOccupationAuthority`
(`applyWorldPulse.js`, `occupation.js :: occupationLiftTransfer`).** It drops every row whose modifiers hold 'occupier'. The
builder's U3 head says "no born row stores an id … no product road removes one today", and ruling 124e-4 names only "a DM's
REMOVAL".
- The plant, by the pulse's own appliers on C dp-metropolis-0: a conquest (`installOccupationAuthority` +
  `transferRulingPower(cause 'conquest')`), then the DM's ADD_FACTION "Harrow Lodge" through the store (row 10, after the
  occupier at 9), then the liberation.
- Harrow Lodge moves from 10 to 9. Its quote "npc_scroll_scribe | SAID.power.lesser-standing.5" is re-dealt (to none). The
  demoted "Occupation Authority" lands at 10.
- Without a row after the occupier, the liberation shifts nothing: the occupier is appended last.
- Gated behind `simulationRules.foreignSeatEnabled === true` (a virtual key). I did not check whether any live world sets it.

**F5 (CONFIRMED by mutants). Three arms of the new code are held by no test.** Each mutant survives its targeted files and a
wider set:
- M5: `factionRename.js :: substituteName` without its said-form arm. It survives 9 files and 129 tests, among them
  `powerProseNameInSentences`. The builder's oracle skips every slash or bracket name.
- M8: the whole-name form without its word-start boundary (the same 9 files).
- M12: `SettlementsPanel.jsx :: applyRename` passing no power kind (6 files, 39 tests). The library lane's road into the AI
  copy is untested.
- M19 (`findLastIndex`) is equivalent but for duplicate names, which collide on both trees.

**F6 (CONFIRMED; THE LINE'S OWN, named so the chair need not rule them into 124e).**
- The record's tension party roster writes "The <body>" for a power born with "The" renamed to another body (base and tip;
  C dp-hamlet-2, dp-hamlet-56). F1's sibling: the same cure would take both.
- A renamed power keeps its old plural possessive in stored prose: "The Ashen Hand' hold on Wuzhen is weaker than it looks
  from outside." (V dp-city-32, printed on both trees).
- A rename to a name another power still HOLDS: two cards share one id (80 of 80 plant towns on both trees); a quote is lost
  (28 tip / 30 base). The rename back renames both powers.
- The old name inside another power's name: the forward rename rewrites the other's prose on both trees (38 of 80 renames).


**F7 (CONFIRMED by execution). U2's new surface widens the line's person-name collision. `factionRename.js ::
applyFactionRenameToSettlement` (`relationships[].tension`, ruling 124e-3).**
- A relationship's tension line is almost always about PEOPLE.
- Rename a power to a person's printed name and back. The way back now rewrites that person in every tension line:
  - C dp-thorp-24: "Elder Council" renamed "Kisin Caan" and back turns "… room for only Kisin Caan or Xochitecatl Ahau at
    the next table" into "… room for only Elder Council or Xochitecatl Ahau …";
  - 1,204 of 6,678 such renames newly fail the back (2,274 leaves, every one in `relationships[].tension`);
  - 5,078 touch more leaves than on the base.
- The collision itself is the line's own: goals, secrets and the pressure line already turn on the base.
- Rare: it needs a power renamed to a person's exact name. Named, not decisive.

## (1) TO (10)

**(1) NOTHING ELSE MOVED: CONFIRMED for the records and the plan.**
- Births on both trees (`tools/births.mjs` + `births.census.jsx` from the record's rmeasure tools; my measure
  `tools/measure-voices.mjs`): records C 900 of 900 and V 900 of 900 byte-equal (sha256 of the born record).
- The voices plan at birth, every 3rd birth: C 238 of 300 towns, 596 quotes (513 on power cards, 83 on others); V 223 of 300,
  561 (476, 85). The denominators (1,782 / 1,703) are the union of cards that hold a quote on either tree. This is the signed
  table, to the quote.
- The printed plan (`printedQuotesOf` on the print record, as `generateSettlementPDF.js` builds it) moves identically.
- The whole corpus, beyond the signed sample: C 734 of 900 towns (1,871 quotes; 1,584 power, 287 other); V 677 of 900
  (1,709; 1,429, 280). The same class, and the ruling signs the move, not the sample.
- No move outside the class:
  - non-power card ids identical;
  - non-power outcomes change on C 195 and V 184 cards. The builder's account is that a re-dealt power card takes their
    speaker; I did not trace that card by card;
  - all 6,678 born power cards positional (no roster name outside `powerStructure.factions`);
  - the print record keeps the roster's order.
- The PDF: every power quote the plan deals reaches its PDF card through `PowerStructure.jsx`'s
  `powerCardId(f.name, settlement)`, on both trees (tip C 1,038 of 1,038, V 967 of 967).
- The owner's page and the players' page BY RENDER. 20 towns (C and V, birth indices 45 mod 90), every group, tab and
  disclosure walked by the tree's own `walkDossier`, on both trees:
  - The owner's page moves its printed quotes in 16 of 20 towns; the plan says the same 16 towns (39 cards).
  - Every other printed line is identical but one. A lazily loaded "Patron deity" teaser on C dp-thorp-45 shows or not
    between two renders of the SAME tree (base: absent, then present), so it is a render-timing flake.
  - The players' page (`toPublicSafe` -> `projectShareVeil`, readOnly + playerView) is identical on both trees, 20 of 20,
    and prints 0 quotes on either: the voices are the owner's alone.

**(2) U1 BY MY OWN RENAMES: CONFIRMED in the record. 0 written twice; the back byte for byte but the builder's 84, which
are the line's own.**
- The scale: every power of C and V (6,678), each renamed to 16 shapes and an oracle, then back. 111,321 renames on the tip,
  111,321 on the base, paired one for one.
- Through the store's own cascade (`applyFactionRenameToSettlement`, storeKind, the call `renameFactionImpl` makes in its
  producer). Its record hashes after the rename and after the back equal the REAL store's (`useStore.renameFaction`, with an
  AI copy on the save) on 28,354 of 28,354 paired renames (662 C births).
- The oracle: the same rename to "Zyx/Quorum" (said form "Zyx"), its printed forms swapped one pass for the new name's.
- The builder's four shapes: "Old P", "P II", "P of T", "The P"; 25,758 renames (13,402 C + 12,356 V).
  - wrong 0 by the oracle;
  - on the rename forward, other powers', persons' and houses' names never lose a mention;
  - the rename back byte for byte but 84: all V, all "Military/Guard" to "… II", "… of T" or "The …", whose said form
    "Military" opens other words ("Military commanders hold direct political authority" -> "The Guard commanders …");
  - all 84 also fail on the base, 74 with the same leaves and 10 with fewer: the line's own, as the builder said. They touch
    another power's name in prose ("Military Council", "Military City Council", "Grand Military Council"), on both trees.
- The base on the same four shapes: 5,240 "Old P" renames written twice and not back (51,397 leaves); "P II" and "P of T"
  4,566 wrong / 210 not back; "The P" 4,541 / 197.
- The neutral rename "Zyx Quorum", against the base: the record after the rename is equal 6,677 of 6,678; the one that
  differs is V dp-city-32 "Council of Syndics", U2's tension. After the back: equal 6,678 of 6,678.
- My shapes, tip, each against the base rename for rename (`results/cmp-u1dom.txt`):
  - "P and P": wrong 0; back 32, the same "Military" class. The base fails 5,448.
  - Case:
    - lower case: wrong 0; back not byte for byte in 2,082 renames (3,086 leaves). A born lower-case common noun ("the
      merchant guilds", "military conscription") is read as the name on the way back. Identical on the base, leaf for leaf
      (the line's own).
    - "the P" (or P without its article): 4 "wrong" are oracle artefacts. The equal-body rule gives the party-roster label
      "The Highborn Circle" the new name whole, where the oracle's neutral rename wrote "The Zyx". Back 198, against the
      base's 888: 691 cured, 197 the same, 1 REGRESSED. V dp-city-32: "the head of Council of Syndics" comes back as "the
      head of the Council of Syndics", because the equal-body rule keeps the "the" the forward rename added. This is the
      mid-sentence twin of the builder's named head case.
  - Bracket and slash ("P (Reformed)", "P/Watch"): wrong 0 but the same 4 artefacts; back 32 (the "Military" class). The
    base fails 209 and 207.
  - "Military/Guard" as the new name: back not byte for byte 3,713. In a town that already holds a "Military/Guard", the way
    back renames that power too, its own row included. Identical on the base (the line's own collision).
  - One word "Q": wrong 0, back 0.
  - "The": back 6,668. Every sentence-initial "The" becomes the power. The base fails 6,667, and in 5,629 the tip touches
    more leaves (a degenerate name; named only).
  - Another entity's printed form:
    - a person's name: back 6,338 against the base's 5,134 (the person's mentions become the power). 1,204 regress and
      5,078 touch more leaves: F7;
    - a house's name: 0 / 0;
    - another power's name: back 6,155 (both powers become one), as on the base.
  - The neutral "Zyx Quorum": back 0.
- The old name inside another power's name. No born town holds one (0 pairs in 1,800 rosters), so I planted it: power 1
  renamed "<P> Watch" through the store, then P renamed, 40 towns.
  - Both trees rewrite the inner name in the other power's prose, 38 of 80 renames, 405 leaves ("the Elder Council Watch" ->
    "the Zyx Quorum Watch"). That is the line's own; whole-word matching cannot tell.
  - The rename back: tip 80 of 80 byte for byte; base 38 of 80 not.

**(3) THE AI COPY: does NOT follow the record (F1, F2, F3). The town's and the person's paths are byte-equal to the base.**
- Through the store (`renameSettlement`, `renameNPC`) on every 15th birth of C and V: the copy after each path is
  byte-equal base against tip, 120 of 120 each. The copy moved in all 120, so the comparison is not vacuous.
- Store sample, 662 C births, 1,699 powers, 16 shapes. The copy holds the record's text on every leaf the record moves,
  except on 1,150 renames: EXACTLY the 115 powers born with "The" (115 of 115) × the 10 shapes whose new body differs (F1).
  0 for every other power.
- The copy also moves what the record does not: the simulation receipts, and houses that bear the power's name
  (`institutions[].name`, `availableServices.legal[].institution`). The line's copy did the same: both walk every string.
- The rename back: F2.

**(4) U2: CONFIRMED by render, as ruled (124e-3, A), with no stale home outside the ledger.**
- The 17 towns of the builder's census whose "Thieves' Guild" is named in a criminal label: renamed "The Ashen Hand" by the
  store's cascade, on both trees.
  - `criminalInstitutions[]` and every `incomeSources[].source` are unmoved, 17 of 17.
  - The owner's Defense view keeps "Thieves' Guild (Powerful)"; only the line naming the power ("Underworld: Thieves' Guild")
    follows it.
- THE MARK. No corpus town carries a Defense mark on a label a power is named in. My scan: 714 towns hold criminal labels,
  6 carry a mark, and none of those 6 has a power named in a label. So I rendered the mark under another power's rename:
  - C dp-city-53, "Military/Guard" renamed: "Smuggling Network" / "Stopped by the siege." stands;
  - V dp-town-89, "War Council" renamed: "Smuggling Operation" / "Stopped by the siege." stands;
  - the Defense view is equal before and after, on both trees.
- THE SHARE, the renamed power's card hidden (`writeShareVeil` -> `toPublicSafe` -> `projectShareVeil`, rendered readOnly +
  playerView). On the players' page the born name prints NOWHERE in 17 of 17 towns, by a case-folded search of every
  printed line. Five towns print a generic "… a thieves' guild settles them first" (a common noun, the same on the base).
  - The builder's "1 leaf" is the served record, by a case-sensitive search: the income row "Thieves' Guild Revenue" (C
    dp-metropolis-75, V dp-metropolis-129). No printed line carries it.
  - Case-folded, the served record also holds the HOUSE's own names in `economicState.compound.inst.names[]`,
    `safetyProfile.compound.inst.names[]` and `activeChains[].processingInstitutions[]`. They are identity, and none prints.
  - Base and tip give identical counts on all 17 towns.
- `relationships[].tension` follows: V dp-city-32, "Council of Syndics" renamed.
  - Tip prints "World/Relationships: Chang Hu has begun to count the debt Enlai Ma owes among the head of The Ashen Hand's
    assets, …".
  - The base keeps "Council of Syndics's assets" in the served record and PRINTS it on the players' page.
- Stale homes after every power's rename (tip, every power of 1,800 births renamed "Zyx/Quorum"). Each is in
  `NON_CASCADED_SURFACES`, 0 outside the ledger:
  - `simulationTrace[].causes[].reason` 2,129 leaves;
  - `simulationTrace[].downstreamEffects[].target` 818;
  - `availableServices.legal[].institution` 135;
  - `institutions[].name` 116;
  - `criminalInstitutions[]` 51;
  - `incomeSources[].source` 9;
  - `stress(ors).cast.levers[].institution` 1 + 1 (the `${home}` row).
- The line's own, not 124e's: "The Ashen Hand' hold on Wuzhen …". The old plural's possessive is kept by the substitution,
  and it prints on both trees.

**(5) U3: CONFIRMED. Every power of 600 births renamed through the store: 0 towns re-deal; the line, 469.**
- Through `useStore.renameFaction`, every 3rd birth of C and V, each power renamed to an unrelated name:
  - tip: 0 of 600 towns move a quote (by card position: speaker and line);
  - base: C 240 + V 229 = 469 towns (1,187 cards). The builder's 449 used other names; K8-17 said 240 | 228.
- The records after the renames: base = tip, 600 of 600.
- BY RENDER, the same 20 towns, every power renamed by the store's cascade: on the tip 0 of 20 owner's pages move a
  printed quote (the new names mapped back); on the base 14 of 20 (52 lines).
- Reload: hydrate twice after the renames. 0 towns move, on both trees. A town saved on the base is byte-equal to its tip
  birth (records 1,800 of 1,800), so on the tip its quotes move ONCE (the signed table) and not on later loads.
- THE PLANTS, every 15th birth (120 towns), tip / base:
  - a row removed:
    - the first: tip 80 towns, 134 power cards (+80 other) re-deal; base 70 towns, 71 (+64);
    - a middle row: tip 44 towns, base 24.
    - The named limit: as said.
  - a coup (`transferRulingPower`, demoting; 80 towns):
    - positions kept, with 43 towns renaming the seat row in place and appending a demoted row;
    - power quotes move 65 / 61 (the state change, on both trees).
  - a conquest then the liberation (the pulse's own appliers; 120 towns):
    - the occupier is appended last in 120 of 120;
    - the liberation moves power cards 70 / 71.
  - a DM's ADD_FACTION during an occupation, then the liberation:
    - the added row shifts in 120 of 120;
    - its card re-deals 46 / 23. The extra 23 are the position key: F4.
  - ADD_FACTION alone: appended at the end, 120 of 120; other power quotes move 4 / 4.
  - a rename to a name another power HOLDS: two cards with one id, 80 / 80; a quote lost 28 / 30. The line's own collision.
  - a rename to a name another power HELD: 0 / 65 towns move. The tip cures it.
  - odd names keep the position key: "the independent bloc", "merchant  guilds", "ELDER COUNCIL", "Q", "The Q", padded
    spaces, "Military/Guard", "Crown Creditors (Noble Coalition)".

**(6) THE RE-POINTED WITNESSES: the builder's reason is CONFIRMED and nothing is loosened.**
- Setup: 150 C cities; `voicePlan.js`'s speaker sort mutated on a plant tree.
- Control: 92 cities hold a Noble Families' card: 16 signed by a member, 16 by another power's person, 60 silent.
- variety-off: identical. No "a member signs" witness can red it: the mutant keeps the tier first.
- tier-order-off: 13 / 19 / 60. dp-city-39 flips (signed by "the customs collector"), so do dp-city-51 and dp-city-56.
- dp-city-26 stays MEMBER under all three, so it is not a witness. dp-city-32 is silent under all three.
- The committed block (`voicesRulesHeld.test.js -t "ruling 9"`):
  - control: 2 green;
  - variety-off: the sibling "the tier, then the variety key, every town" red;
  - tier-order-off: the sibling AND the dp-city-39 witness red.
- Ruling 9 is held by assertions that fail under both mutants; only the seed changed.
- The V-6-b (ii) re-point adds dp-city-34 and removes nothing.

**(7) TESTS AND REGISTERS: each register by its own door; no case dropped, no matcher loosened. 23 mutants, 19 killed.**
- `git diff 08bbea4e7 47a15c909 -- tests/`:
  - Four new files, 14 tests in 11 describes: powerRenameWritesOnce, powerRenameAiCopyOnce, powerRenameCascadeHomes,
    voices/powerCardKeyStable.
  - factionRename.test.js: the totality fixture gains a tension; no assertion changed.
  - voicePlan.test.js V-6-b: the sample gains C dp-city-34. Two assertion MESSAGES are re-worded; the thresholds (≥ 2, > 0)
    are unchanged.
  - voicesRulesHeld.test.js: the ruling-9 witness seed and title go dp-city-32 -> dp-city-39; the assertions are unchanged.
  - editCorpusRatchet A8: [21, 14] -> [22, 14], the added ledger row.
- The registers:
  - `.lighting-census-baseline.json` moved by its door (LIGHTING_CENSUS_REFREEZE through the walker) in its own commit
    95334cbc2: files +4, credited +4, titles +14, suiteTitles +11. My count of the new cases agrees (14 tests in 11
    describes). The walker (`sovereigntyLightingContract.walker.test.js`) is green on the tip with it, and green on the
    base with the base's own.
  - The A8 count moved in its own commit 8e166d9da, by import, as that count has always moved.
  - No golden, size budget or other stored figure is in the diff.
- My runs of the tests, each gate's own exit (`scripts/gate-tail.sh`):
  - the branch's 7 test files on the tip: 169 of 169 green;
  - the 4 new files on the base (copied aside, paths re-rooted): 9 of 14 red, the cure assertions. The 5 green on the base
    are keeps or anchors (labels left, the cross test, an unrelated name, the fallback key, the PDF join);
  - the line's three lint reds by name (proseComposed, proseCorpusBytes, siteCoherenceRatchet): the same 4 cases fail on
    base and tip, the assertion messages identical line for line.
- MUTANTS, on a plant tree, each alone and restored (`tools/mutants.py.txt`, `results/mutants.jsonl`). 19 killed, each by
  a named assertion:
  - `powerRenameWritesOnce` (a), "no doubled form; every leaf as the oracle; the rename back byte for byte":
    - M1 equal-body label rule off;
    - M2 articles only when bodies differ;
    - M3 / M4 the longer whole name never / always first;
    - M7 the head form written lower case;
    - M9 the said form as a second pass.
  - `powerRenameCascadeHomes`:
    - (a) the tension case: M6 the inside form writes the whole name, M14 the tension not cascaded;
    - (b): M15 criminal labels cascaded.
  - editCorpusRatchet A8: M16 the income ledger row dropped.
  - `powerRenameAiCopyOnce` (a): M10 aiSlice's power branch off, M11 the store passes no kind, M13 the AI rename plain.
  - `powerCardKeyStable`:
    - (a): M17 the card id by name, M18 the id read from `.name` only, M20 cardsOf without the record;
    - (c): M22 the PDF card without the record;
    - (b): M23 the position off by one.
  - `cardVoiceSites` "the power tab": M21 the screen's row without the record.
- SURVIVED, against the targeted files and again against wider sets:
  - M5, the said form dropped from `substituteName`. 9 files and 129 tests pass with it, `powerProseNameInSentences` among
    them: the said-form arm of the rewritten substitution is held by no test (the builder's oracle skips slash and bracket
    names);
  - M8, the whole name without its word-start boundary (the same 9 files);
  - M12, `SettlementsPanel.jsx :: applyRename` passing no power kind (6 files, 39 tests): the library lane's AI-copy path is
    untested;
  - M19, `findLastIndex` for `findIndex`: equivalent but for duplicate names, which collide either way.
  M5, M8 and M12 are holes in tests of new code. None changes my verdict.

**(8) THE COST: CONFIRMED to the byte.** Fresh dists, `npm run build` on each tree (exit 0 both).
- First paint (index.html's module script and its 7 modulepreloads, the same 8 files): 1,211,785 -> 1,212,060 raw (+275),
  gzip -9 386,830 -> 386,931 (+101), Brotli 324,619 -> 324,698 (+79).
- Generation worker +1,163 raw; PDF render worker +224; engine chunks 0 raw; advance worker 0; all JS +4,240 raw over 614
  files.

**(9) WHAT THE COMMITS CHANGE THAT THEIR MESSAGES DO NOT SAY.**
- cc40127c9 says the AI copy now "writes each form once and knows the article", and "the town's and the person's paths are
  untouched" (true: 120 of 120 each, (3)). It does not say three things:
  - the prose rule now runs on the copy's NAME fields (F1);
  - the new name's said form now runs over every string of the copy (F2);
  - partner saves get the same rule (F3; both lanes pass `kind: 'power'` for every modified save).
- 2172241b7 does not say two things:
  - the pulse's liberation removes a row (F4);
  - on the narrated page `PowerStrata.jsx :: FactionRow` keys its card on the AI copy's roster position, while the plan
    keys the record's. They agree while the two rosters keep one order; PLAUSIBLE only, not executed.
- d57e0dc5c pads `cardsOf.js`'s comments so a walker's line pin (`:410`) holds. It is said; it is a lint accommodation and
  no behaviour.
- Nothing else unsaid: the source diff is the ten files the messages name; births are byte-equal; the screen plan and the
  printed plan agree on all 1,800 births on both trees.

**(10) THE CHAIR'S RULINGS.**
- **124e-1: right.** Master's one-pass form ("the The P") is cured on the line by the equal-body rule. The shape "The P" gives
  0 wrong on every power; its back fails only on the 20 "Military/Guard" renames of the line's own class (see (2)).
- **124e-2: TOO WIDE as worded, and blind to three cases.** "The same substitution" over EVERY string of the copy:
  - turns the copy's NAME fields to "The <body>" (F1);
  - lets the new name's said form loose over the whole copy on the way back (F2);
  - reaches a NEIGHBOUR's copy (F3).
  Read by me, not ruled: the record moves name fields by exact key and prose by the substitution. The copy wants that split
  (or the exact-name rule of F1), and a partner's copy wants the host's whole name only, as the line had it.
- **124e-3 (A): right on the house labels** (rendered, (4)): the line's behaviour is kept, the mark stands, the tension
  follows. It is blind to one case: the tension is people's prose, so a power renamed to a person's name and back now
  rewrites that person there too (F7). A narrow named limit.
- **124e-4 (signed): the birth move is as signed, to the quote.** The NAMED LIMIT is too narrow:
  - the pulse's liberation is a product road that removes a row (F4), not a DM's act;
  - a rename to a name another power still HOLDS gives two cards one id on both trees (the line's own, F6). A name another
    power once HELD moves 0 towns on the tip and 65 on the base: cured.
- **124e-5: one clause asked the impossible.** "dp-city-26 only after BOTH mutants are red there": no "a member signs" witness
  can red variety-off, which keeps the tier first (150 C cities: 0 flip under it). The builder's dp-city-39 is right. The
  block reds under both mutants.


## WHAT I DID NOT CHECK
- The whole suite (the four shards run it), and tests/lint and tests/architecture whole. I ran the branch's own test files,
  its new tests on the base, the lighting walker and the line's three lint reds by name (see (7)).
- The PDF as bytes: I checked the PDF's card join and the printed plan, not a rendered PDF file. The Foundry zip.
- Master, and V on master (the builder's master measure stands unchecked by me).
- A live AI narrative: the AI copy in my runs is the born record cloned (as `runTemplateNarrative` builds it), plus a planted
  daily-life line. A real narration's prose may hold more forms.
- Whether any live world sets `simulationRules.foreignSeatEnabled` (F4's reach).
- The narrated page after a structural edit that leaves the AI copy's roster in another order than the record's. By reading
  (PLAUSIBLE): FactionRow keys its card on the AI copy's position while the plan keys the record's, so a quote could land on
  another power's card. Not executed.
- A house's rename (no product road: K7).
- My U1 at scale runs the store's own cascade (`applyFactionRenameToSettlement`, storeKind) rather than `useStore` for 1,800
  births. Its record hashes equal the store's on all 28,354 paired renames of my store sample (662 C births).

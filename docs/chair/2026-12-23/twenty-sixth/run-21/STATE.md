# RUN 21: STATE

REPORT
- In work. Findings below are pushed as they come; the re-keyed files follow.

FINDINGS

F1. A stored stake says a power "already carries more weight than whoever holds the seat" where the record's own shares say
it does not. (Crisis tab, print and journal: "The Rebels gain: already carry more weight than whoever holds the seat".)
- Seeds: r2s-slave_revolt-town-3 (The Rebels 19, the Artisans in the seat 20), r2s-slave_revolt-town-0 (19 and 19),
  r2s-slave_revolt-hamlet-1 (The Rebels 35, the Merchants in the seat 52). And the other way round: r2s-slave_revolt-city-1
  (The Rebels 26, the Officials in the seat 15) is told only that they lead the revolt.
- Measured: of 200 slave revolts (50 each of hamlet, village, town, city) 89 say it and 25 of those are untrue; of 300 r2r
  towns and cities, 3. It was so before the tuning too (79 and 26 at bfd3bae1dd).
- Written by: src/generators/steps/resolveCrisisCast.js (src/domain/crisis/crisisCast.js, deriveStakes) reads the shares;
  src/generators/power/crisisBonds.js (settleCrisisMoves) moves the shares after it.
- Smallest cure: the stakes alone are derived again on the shares settleCrisisMoves hands back. A forge writes it: not touched.

F2. Renaming the power that rules moves who every house backs, and in a town where a maker pushed a house it moves the
powers' shares.
- Seed: ts5-hamlet-0 of tests/domain/townEdit/powerRename.test.js, the Lord's steward pushed wholly to the Manor, then the
  Feudal Stewardship renamed: 44 becomes 50 and the Manor's 39 becomes 33, though a rename may move no figure.
- Where: only a place from before the law of the governments (the case forges one; saved places are such). 13 of 40 of those
  move; of 40 born today one house in one town moves by a point (ts5-town-6, the Vintner, 53 and 47 to 52 and 48: the odd
  point of a half goes by the A to Z order of the names).
- Written by: src/domain/institutions/backingBase.js, baseContextOf: the form of rule is read off the ruling row's NAME
  (ruleFormOf(ruleNameOf(...))), and a new name has none, so the part owed to the seat falls away.
- Smallest cure: read the stored verdict first, as the other readers do (the renamed row keeps kind.form; the family above,
  one kind or representation would stand beside it at the rename). The forge's readers read this file: not touched.
- tests/domain/townEdit/powerRename.test.js, "through the door, on towns plain and pushed", stays red for it.

F3. CURED. A person added by the drawn add could carry a tell another person of the town already has, though free ones were left.
- Seed: amend-m2-10 (metropolis, riverside, port): the new fishmonger "speaks of himself in the third person when angry", as another
  does; twelve lines were free.
- Written by: src/domain/townEdit/addPerson.js (heldLinesOf, heldSecrets): the drawn line says "themselves", the held ones "himself"
  or "herself", and they were compared letter for letter. Now both are read in one form (heldCardLine).

F4. CURED. Remove the only person who could handle a criminal power's secret agents, and the agents' cards still pointed at the
removed person; the list of what the removal left did not say so.
- Seeds: amend-m2-4 (Adelhart Krause, the gang boss: two agents), amend-m2-5 (Winbolt Wegdorfer, the gang boss: four agents).
- Written by: src/domain/townEdit/removePerson.js (R-4): the old handler was not taken off before the rule was asked, and where the
  rule has no one it writes nothing. Now it is taken off first, and the editor's own line for it ("who still answers to someone in
  secret, with nobody between them") is listed.

F5. A poor place at the onset of a plague has no line under its prosperity header: the page prints "Poor" and nothing that says how.
- Seeds: dp-village-13 (settType alone), and ten more of 1,800 (C dp-thorp-129, dp-city-5, dp-metropolis-65; with the form's own
  settings dp-hamlet-49, dp-village-13, -111, dp-town-28, -99, dp-city-10, -72). It was so before the tuning too (3 of 720).
- Written by: src/data/dossierStateProse/economy.generated.js, DS-ECO-1, "COMBINATION C4: a low rung on a working approach": five of
  its eight lines refuse the plague's onset, the other three need a siege.
- Smallest cure: one line more in that pool for `crisis: plague_onset`. The words are the chair's or the owner's: not built.

FOR THE CHAIR
- tests/domain/townEdit/removalLeavesNoWords.test.js, "a siege removed takes its words along" (rm-words-1) stays red. The siege
  leaves; the person whose siege secret leaves with it is dealt another from their own trade's lines, and that one says "In a siege,
  the stores would come up short, and the books would show where the weapons went"
  (src/data/people/titleSecretsPresentations.js, line 584: the citadel's armoury). The line is told in peace as well and is true
  there, but right after a maker removes a siege it reads as a word left behind. Either the line is said without the word
  ("If the stores were counted ..."; it is forged text) or the case is told that this one line is no siege's. I changed neither.

RE-KEYED
- (in work)

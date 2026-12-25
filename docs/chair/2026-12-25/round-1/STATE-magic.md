# Round 1, magic: STATE

Lane lane/r1-magic-2026-12-25. lane/join-7-2026-12-25 is merged in at be706a27. The list is magic.md beside this file.

## What stands

One reader says how much magic is at hand, for what, and who works it: src/domain/magicAtHand.js. It reads the houses that stand, the
services they sell and the people who practise; the world's setting says only that magic is possible. No draw moves: the same seed gives the
same people, houses, goods, powers and figures. Two stored lines come out in other words (a crime of magic, a house's description), and an
arrival scene takes the next line of its own table.

| Class | State | How, and where |
| --- | --- | --- |
| 1. Who works the magic is counted | cured | One person at one house is one caster. A card's own link to its house decides it (magicReliance.js, practisingPeople); the Defence row, the supply of the Magic page and the count all read it. A wizard's tower is "most of" the defence against magic, and nobody counts "a few practitioners". A crime of magic names several only where several work it (src/domain/crimeOfMagic.js), at the birth and at the print. |
| 2. Who governs magic | cured | Where mages hold the seat, Control is "Guild" and the law one step freer, never forbidden or restricted. In a thorp or a hamlet where nobody works magic, Control is "None" and the law lets it be, unless the faith there hunts magic as heresy: such a hunt is a rule, and the words stay as they were. Both words are derived, so a saved settlement prints them too (magicProfile.js). |
| 3. One reading of the magic at hand | cured | Availability, the four uses, the visitor's line, the arrival scene, the faith's view and the clergy's prayer ask the one reader. "Integral" needs a weight: 15% of the food or of the income (the only healing of a place is no part of the rule: no field says which house heals without magic, and a hospital may be the faith's); under it the line speaks of the whole place and not of one trade. On the joined copy the economy list says that a place leans on magic for its food from a twentieth of the need; the two marks stand together. |
| 4. Magic that is possible is not magic at hand | cured | A new fact, `caster` (somebody who is no healer works magic here), is asked by the gaming houses and the outfitter. The line of the learned asks for a tower, a school, a guild of mages or a scribe of spells; a library with a lone hedge wizard beside it is none, since the line calls magic a trained trade. |
| 5. Magic in the trade of a place with none | cured | By the one reader: a use is said only where something on the record serves it, and "Common" in trade or defence only where somebody works magic. |

Refuted members: the dream houses and the mooring towers of airships are houses of magic themselves, so the house is the ground of its own
line (class 4). src/data/defenceWeights.js line 104 is a note on a weight and prints nowhere.

Members the list had missed, cured with their class:
- 1: a wizard, a guild's head or the keeper of any house of magic had "a gift for magic that they have always hidden"; the next secret of
  the same list takes its place (domain/people/linesThatFit.js, one row; the file belongs to the people's list).
- 1: a golem's workshop and a circle that carries people kept the wards beside a mage: the mage is named.
- 2: "Spellcasting now requires a licence" stood where nobody governs magic. The place list cures the line on the joined copy
  (data/historySaidOfToday.js), so my own sentence for it is withdrawn; the sweep still asks for it.
- 4: "Magic is practised at home, or by people who travel" stood beside "Nobody here works arcane magic" (outlookShown.js).
- 4: "Nobody here works arcane magic" stood beside enchantment and forgery by magic under Services (magicProvisionShown.js, magicSpokenOfHere).
- 3: a scene saved before says "the air prickles" where little magic is at hand: at the print that line gives way to another of its own
  table (arrivalSceneShown.js, read by the page, the summary, the print, the realm's document, the Foundry page and the editing page). It
  reads the scene after the place list's cures of the same scene, so both hold. The four new lines of magic (12 to 15) stand on the side
  of the strange in domain/display/moodOfPlace.js, one row of the place list's file.
- 4: "Magic carries real weight" and its siblings spoke in a place with one hedge wizard: they ask for much magic at hand (economyStateProse.js,
  weighsHere). An arrival line about magic worked "inside its own houses" asks for somebody who works it (arrivalProse.js).
- 1: the thieves of a town did business with "its mages" where one person works magic (DS-ECO-6, arcaneBlackMarket 3).
- The page and the print now say a kind of crime through one reader (crimeKindsShown.js, crimeLineShown).

Left, with the reason:
- "The arcane orders are present" on the clergy's card where nobody works magic: it names the power of the arcane that the record holds, and
  the words of a power's card are the list of power's (generators/power/factionStanding.js).

## New sentences

1. "Magic is sold on the quiet: false faces, scrying and curses. Nobody will say who works it." [crimeOfMagic.js; Defence and its print]
2. "Forbidden components, illegal rituals and forgeries are for sale, and the forgeries pass for the real thing. Nobody will say who works the magic." [the same]
3. "{settlement} relies on the wizard's tower for most of its defence against magic." [DS-DEF-5, ARCANE: wizard's tower 2]
4. "When {settlement} is threatened, it calls on whoever works magic there." [DS-DEF-5, ARCANE: practitioners 1]
5. "Whoever works magic at {settlement} counts among its defenders, though nobody is bound to stay." [DS-DEF-5, ARCANE: practitioners 2]
6. "Spellwork is a trained trade at {settlement}, which few towns its size can afford." [DS-GEN-17, LETTERED 1]
7. "Somebody works magic, and it makes 15% or more of the food or of the income." [the Compendium, Reliance on magic, Integral; the figure is read]
8. Withdrawn: the place list's own words for the licence stand.
9. "Magic runs strong here, but a {size} is too small for an arcane house, and nobody lives by it." [Outlook; outlookShown.js]
10. "A visitor after arcane goods finds them here more easily than they should: the town's thieves do business with whoever works magic." [DS-ECO-6, arcaneBlackMarket 3]

11. "No sign in {name} offers enchanting by the hour." [an arrival line where nobody works magic; arrivalProse.js, the first half of the line beside it]
12. "A single sign offers enchanting by the hour." [an arrival line where magic is worked and there is not much of it; arrivalProse.js, as 13 to 15]
13. "Now and then a window lights up in a colour no lamp gives."
14. "Somebody has scrubbed a chalked circle off the ground, but the outline still shows."
15. "Talk stops for a moment when somebody mentions a spell."

## What my lane moves

- Words alone in what is stored: births on the Forge button's road, field by field against the merged start, differ in a house's description,
  a crime's line, a secret, and one sentence of an arrival scene. The later sentences of a scene stand as they were.
- Printed words of the Magic page: Control, Legality, the four uses, Reliance ("Integral" is rarer), the faith's view, and Availability
  ("Limited", no longer "Rare", where only the clergy work magic).
- One drawing follows the word "Integral": how many war mages a mustered army shows (domain/display/forceComposition.js reads the use of magic
  in defence). No force, mark or share moves.
- Recorded settlements and view models that hold these words (generator-golden-master, the prose manifest, the words of the dossier) were red
  on the merged start and are not recorded again. editCorpusRatchet (its cases A3 to A8) is on the list of old reds in
  docs/chair/2026-12-25/old-reds/STATE-people.md; I did not run it on the start commit.
- For the chair's registers: presumedThings holds two new texts of mine (sentences 3 and 5) and five rows of lines that are gone (DS-DEF-5
  ARCANE: wizard's tower 2 and ARCANE: practitioners 1 and 2; DS-GEN-17 LETTERED 1). Two new words of the fact vocabulary, vetoable by the
  owner: `caster`, and `magic at hand` with its four steps.
- vite.config.js pins magicAtHand.js and crimeOfMagic.js beside the facts they read. Without the two rows two lazy chunks wait for each other and
  the built site does not start (scripts/boot-smoke.mjs shows it). magicReliance.js imports nothing of src/domain/facts for the same reason.
- The two bundles of supabase/functions/_shared are not built again here, as the lanes before this one left them.

Tests set to the new truth, each with its reason beside it: slipsDefenceLines, wardedWeaponsNeedMagic, compendiumTrueLists, sheet10OutlookLines,
bar2MagicWords, bar3LabelWords, bar3LabelWords2, bar5MagicReliance, economyStateProseDesk, magicProfile, b07DomainSchemaFixes, forceComposition,
magicRoleFoodProvision, magicRoleRowsReadTheirHomes, bar8Scenes, textOf; arcaneClassifierCensus names the file a pattern moved to.

## How to run the proof again

npx vitest run tests/domain/coherence/round1Magic.test.js (about half a minute; seventeen of its tests are red on the merged start).
A test that names a file of this lane and is red here is red by name on the joined copy be706a27 too, but for editCorpusRatchet, which I did
not run there. The worker's size ceiling (tests/build/generationWorkerLazy.test.js) is red on both once both are built; this lane adds
about six thousand bytes to it.
By a slip of mine a run without a list of files started once and was stopped after about two minutes. It may have started some of the nine
closed files. Nothing of its output was read.

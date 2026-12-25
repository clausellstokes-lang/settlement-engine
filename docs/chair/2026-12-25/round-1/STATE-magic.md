# Round 1, magic: STATE

Lane lane/r1-magic-2026-12-25. lane/join-7-2026-12-25 is merged in at 0bde0185. The list is magic.md beside this file.

## What stands

One reader says how much magic is at hand, for what, and who works it: src/domain/magicAtHand.js. It reads the houses that stand, the
services they sell and the people who practise; the world's setting says only that magic is possible. No draw moves: the same seed gives the
same people, houses, goods, powers and figures. Two stored lines come out in other words (a crime of magic, a house's description), and an
arrival scene takes the next line of its own table.

| Class | State | How, and where |
| --- | --- | --- |
| 1. Who works the magic is counted | cured | One person at one house is one caster. A card's own link to its house decides it (magicReliance.js, practisingPeople); the Defence row, the supply of the Magic page and the count all read it. A wizard's tower is "most of" the defence against magic, and nobody counts "a few practitioners". A crime of magic names several only where several work it (src/domain/crimeOfMagic.js), at the birth and at the print. |
| 2. Who governs magic | cured | Where mages hold the seat, Control is "Guild" and the law one step freer, never forbidden or restricted. In a thorp or a hamlet where nobody works magic, Control is "None" and the law lets it be. Both words are derived, so a saved settlement prints them too (magicProfile.js). |
| 3. One reading of the magic at hand | cured | Availability, the four uses, the visitor's line, the arrival scene, the faith's view and the clergy's prayer ask the one reader. "Integral" needs a weight: 15% of the food or of the income, or the only healing here; under it the line speaks of the whole place and not of one trade. |
| 4. Magic that is possible is not magic at hand | cured | A new fact, `caster` (somebody who is no healer works magic here), is asked by the gaming houses and the outfitter. The line of the learned asks for a tower, a school, a guild of mages, a scribe or a library. |
| 5. Magic in the trade of a place with none | cured | By the one reader: a use is said only where something on the record serves it, and "Common" in trade or defence only where somebody works magic. |

Refuted members: the dream houses and the mooring towers of airships are houses of magic themselves, so the house is the ground of its own
line (class 4). src/data/defenceWeights.js line 104 is a note on a weight and prints nowhere.

## New sentences

1. "Magic is sold on the quiet: false faces, scrying and curses. Nobody will say who works it." [crimeOfMagic.js; Defence and its print]
2. "Forbidden components, illegal rituals and forgeries are for sale, and the forgeries pass for the real thing. Nobody will say who works the magic." [the same]
3. "{settlement} relies on the wizard's tower for most of its defence against magic." [DS-DEF-5, ARCANE: wizard's tower 2]
4. "When {settlement} is threatened, it calls on whoever works magic there." [DS-DEF-5, ARCANE: practitioners 1]
5. "Whoever works magic at {settlement} counts among its defenders, though nobody is bound to stay." [DS-DEF-5, ARCANE: practitioners 2]
6. "Magic is a trained trade at {settlement}, which few towns its size can afford." [DS-GEN-17, LETTERED 1]
7. "Somebody works magic, and it makes 15% or more of the food or of the income, or it is the only healing here." [the Compendium, Reliance on magic, Integral; the figure is read]

## How to run the proof again

npx vitest run tests/domain/coherence/round1Magic.test.js (under half a minute; most of it is red on 0bde0185).

## Next

The named tests of every file touched against the merged start, types, strict types, lint, the build, the boot smoke.

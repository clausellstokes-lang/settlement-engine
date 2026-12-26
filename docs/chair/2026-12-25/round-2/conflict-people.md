# Round 2: A conflict keeps a power that has left the list: for lane/conflict-people-2026-12-25

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. A quarrel keeps a power that has left the list (must)

- Rule: When a change takes a power off the list, everything lets go of it except a conflict: the step deliberately keeps the quarrel by its name alone, and nobody asks whether both parties are still powers of the place.
- Where: src/domain/townEdit/choiceWeighed.js:8 and :25 (conflicts: _asTheyStood, 'The conflicts stay as they stood (R82)'); src/domain/townEdit/gonePowers.js:13 withoutGonePowers ('ONE EXCEPTION, the standing rule: a conflict keeps it, by its name alone'); src/domain/townEdit/houseWorking.js:411-418 goesWithItsPower (only a crisis's or a hidden power is let go)
- Members:
  - choose-ruler (rulerChoose.js): Officials or Elders leave the list with the seat while they are a party to a conflict, and the conflict goes on without them
  - choose-government (governmentChoose.js) through the same weighedUnder of choiceWeighed.js
  - houseWorking.js:411-418: a change of house, size or place where the conflict is the maker's own or one the working cannot draw anew (wordedQuarrelsStay, makersQuarrelsAside)
  - houseKept.js: a restored house brings back a kept conflict whose party is gone
  - Overview, 'Officials against Gentry HIGH TENSION', and Power, Active conflicts: 'High tension Officials against Gentry, A boundary between their holdings'
  - The speakers' line beside it, with one side only
  - tests/domain/townEdit/goneFromEveryLine.test.js:62-63 and rulerChoose.test.js:100 assert the exception and move with the cure
- Seen (how two pages stood beside each other):
  - "HIGH TENSION Officials against Gentry | A boundary between their holdings" (power (Active conflicts); the same on overview: "Officials against Gentry HIGH TENSION"), beside "The powers (5): Merchants, Religion, Artisans, Military, Gentry. Merchants HOLDS THE SEAT| DOMINANT. No line on any page lists Officials as a power, a member or a backer. Record: powerStructure.factions has no Officials; conflicts[0].parties = ["Officials", "Gentry"]." (power, and the record after)
- Seen after: another ruler chosen.
- Cure proposed: At the end of the step, in gonePowers.js withoutGonePowers, a quarrel with a party that is no longer listed ends, unless the maker wrote words on it; where the lost party was the seat's own power, the quarrel may pass to the new holder of the seat. The exception and its two tests are struck. The rule was the chair's reading of R82, which speaks of the ruler and the government, so the chair should confirm it.
- THE CHAIR'S WORD: The chair's word on R82 now: a conflict ends when one of its parties is no longer a power of the place, by whatever change, unless its maker wrote words on it or chose it by hand. One that stays for the maker's sake says nothing that is not true today: no line calls the party that is gone a power of this place. A power that only goes by another name (another size, a maker's name) is not gone. Where the lost party held the seat, the conflict may pass to the new holder if its matter and its people still fit; else it ends.

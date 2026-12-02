# U3, THE VOICES' CARD KEY — THE MEASURE (sent to the chair before the build; the birth move is the chair's to sign)

KEY CHOSEN: the BORN POSITION in `powerStructure.factions`. MEASURED: no born power row stores an id (K8-INVENTORY (iv): a born
row holds category, desc, faction, isGoverning, modifier, power, powerLabel, rawPower, sometimes contestsNiche and name); a
DM-added power's `id` is minted from its name at the add (`faction.<slug>`), so it would be today's key again. A power the
roster does not hold (no position) KEEPS TODAY's KEY (`factionIdFromName(name)`).
Prototype: `tools/u3-prototype.patch.txt` (`powerCardId(name, settlement)` -> `power.<index>`; the three call sites pass the
record: `cardsOf.js`, `PowerStrata.jsx`, `pdf/sections/PowerStructure.jsx`).

## THE MOVE AT BIRTH (every 3rd birth, 300 + 300; owner's page plan and the printed plan; CONFIRMED, executed)
| | towns whose quotes move | quotes moved / dealt (page) | of them on a power card | on another card | printed plan moved |
|---|---|---|---|---|---|
| C | 238 of 300 | 596 of 1,782 | 513 | 83 | 596 of 1,676 (238 towns) |
| V | 223 of 300 | 561 of 1,703 | 476 | 85 | 561 of 1,621 (223 towns) |
Another card moves because a re-dealt power card takes a different speaker or line, and the plan gives each speaker one card.

## AFTER THE CURE (trial, 10 C births, every power renamed through the store): 0 of 10 towns move (line: 5 of 10).
Red first: `tests/domain/voices/powerCardKeyStable.test.js` (6 corpus births, every power renamed): line 2 of 3 red (30 power
cards re-deal), prototype 3 of 3 green (`results/u3-red-on-line.txt`).
Births byte-equal expected (a card id is not stored): to be confirmed over 1,800.

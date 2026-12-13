# People in the new look: two changes, old beside new

These pictures show the People sample pages of the city twice: as they stood before this sitting ("old") and as they stand
now ("new"). Both are the same town and the same person, Vergilius Tacitus, drawn in Chromium at two widths, a desk (1440)
and a phone (390), at twice the screen's resolution. Nothing in the app has changed; these are the sample pages only.

## 1. A row with "Pin" is no longer taller than its words

On the maker's page every person's row ends in the word "Pin". Before, that word kept a 44 px press target that also made
its whole line 44 px tall, so every row on the maker's page stood taller than the same row on the players' page, which has
no pin. Now the word keeps its press target without making the line taller.

| Width | Each row's first line on the maker's page, old | New | The same row on the players' page |
|---|---|---|---|
| 1440 | 44 px (all 63 rows) | 26.09 px (all 63) | 26.09 px |
| 390 | 44 to 90.56 px | 23.28 to 69.84 px | 23.28 to 69.84 px |

With every row shut, the maker's city page is about a quarter shorter at desk width (4,777 px to 3,649) and a fifth shorter at
phone width (6,617 px to 5,311).
- `city-1440-old-row.png` beside `city-1440-new-row.png`; `city-390-old-row.png` beside `city-390-new-row.png`: one row, shut.
- The players' rows do not move: `players-city-*-old-row.png` and `players-city-*-new-row.png` are the same picture, byte for byte.

## 2. Every label its words follow ends in a colon

Your word of 2026-12-12: "after want, temperment, outstanding, etc, please add a ":"". Opened, a person's card now reads
"FLAW: imperious", "TEMPERAMENT: magnanimous", "OUTSTANDING DEBT: Vibia Paullus", "CONSTRAINT: ...", "WANTS: ...",
"STANDING: ...", "HOW THEY DEAL: ...", "SECRET: ...". Before, the same labels stood bare. A tie someone else holds is a
sentence, not a label, and reads as before ("Dentatus Serranus holds a tie to them: Outstanding Debt").
- The maker's page: `city-1440-old-open.png` beside `city-1440-new-open.png`; `city-390-old-open.png` beside `city-390-new-open.png`.
- The players' page: `players-city-1440-old-open.png` beside `players-city-1440-new-open.png`, and the same at 390. A players'
  card shows only what the players' page gives them (here "FLAW:", "TEMPERAMENT:", "STANDING:", "HOW THEY DEAL:"); it shows no
  tie, no secret and no pin, as before.

No word was added or cut beyond the colons.

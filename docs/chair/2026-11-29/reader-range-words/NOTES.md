# READER RANGE-WORDS: NOTES

The reader of the 288 drafted lines of point 125 ("range"). Branch `lane/reader-range-words-2026-11-29`, cut from the
builder's tip 58bd0ae (the line 45e4e1f plus its plan). Nothing under `src` or `tests` is changed. Every hour here is
from `date -u`. CONFIRMED means I executed it; PLAUSIBLE means I read it.

The verdicts are in `VERDICTS.tsv` (one row a line, in the drafts' own order: n, rank, key, line, verdict, reason,
proposed words, proof). The scripts are in `tools/` as `.txt`.

## 1. What I ran (first written 2026-11-29 05:43 UTC)

- **The drafts:** `lane/range-lines-2026-11-28` at 93a1bc3fd (A, B, C, D-read, D-picks, STATE). All 288 rows read.
- **The corpora:** plan-C and plan-V of the chair's record (`rmeasure/tools/`), 900 births each, born again on this
  tree in plain node (`tools/births-all.mjs.txt`): 1,800 records, no error, kept in scratch. Every count below is over
  these 1,800 born towns.
- **The printed prose:** the tree's own `buildPrintProse` over each record (`tools/print-prose.mjs.txt`), and each
  key's own composer.
- **The scratch copy:** `git archive HEAD` unpacked in scratch, with drafted lines placed in their pools there
  (`tools/inject-dl.mjs.txt`). The product's tests and lints were run in that copy, each file named, read through
  `scripts/gate-tail.sh`. No register was moved, in the copy or here.

## 2. Daily Life (12 lines; verdicts rows 25-32 and 173-176)

**Counts: KEEP 5, FIX 3, DROP 4.**

Where each key prints (CONFIRMED, by the product's own `deriveDailyLife`):

| key | born pages of 1,800 | sizes | what fills the slot |
|---|---|---|---|
| `OUTSIDER_IMPRESSIONS.power` | 1,421 | all six | 46 power names; the top power is not the governing one on 154 pages |
| `RECENT_CHANGES.beat` | 1,359 | all six | 27 event names, two of them plural; the youngest event is 5 years old |
| `COMMONER_RESENTMENTS.legitimacy` | 688 | all six | 35 government names; the band is Contested 362, Legitimacy Crisis 213, Tolerated 113 |

With the 12 drafts placed: the new lines head the rank on 389, 434 and 193 of those pages. No other slot moves (1,016
slot texts move, all in the three slots).

**The gates on the scratch copy with the 12 placed (CONFIRMED):**

- Ten Daily Life test files: one red, `dailyLifeNewLines` (a) (the D5C-2 lines must end their branch).
- Nine line lints (presumed things, presumption classes, style law, stable pick ids, sameness hideable, voice
  mechanics, fact layers, prose numerics, shorthand and longhand): one red, `stablePickIds` "NOTHING UNBANKED"
  (the 12 new ids).
- Both are the reds the builder's plan names. No lint reads a fault in any of the 12 lines' words.

**The faults were all found by reading the page, not by a lint:**

1. **A line that says more than its key.** The power branch is drawn when one power leads the others. It does not say
   the people obey it. Row 25 says they do, and 309 of 1,421 reaching pages say otherwise in their own words.
2. **A line that another sentence of the same page denies.** Row 173 ("People pay what ... asks") prints beside "stop
   paying it their dues". Row 27 ("the first thing") prints in a slot whose next sentence may name another first thing.
3. **An age stated in a pool ruled to state none.** Row 29.
4. **A slot doing another slot's work.** Row 31 says what is not spoken of, which is the Unspoken topics slot's own
   matter, read there from the record.
5. **One thought said again.** Rows 26 and 28 are both P6's thought ("it pays to stay on good terms"). I keep one.

**A thing I checked and withdrew.** The record of 86 legitimacy towns holds "Little coin changes hands here; people
barter" (`economicState.situationDesc`). I first read this as a printed clash with row 173's "coin". It is not printed
today (the Economics tab no longer reads that field; the quick guide reads it only as a last fallback). It stays in the
proof as a fact of the record, not of the page.

**My three rewordings** were placed in the scratch pools and run as the drafts were: each fills in every name that
reaches it (46, 27 and 35 names), and the same tests and lints pass.

## 3. The seat sentence, the crisis marks and the two DM pools (16 lines; rows 1-4, 9-12, 17-20, 141-144; written 2026-11-29 06:03 UTC)

**Counts: KEEP 5, FIX 7, DROP 4.**

| key | born pages of 1,800 | what I found |
|---|---|---|
| the seat sentence | 1,751 named seats (49 empty) | 36 governing names, none plural. 112 are one person's office (Town Mayor 54, Elected Reeve 36, Feudal Appointee 22). 661 roles are six words or longer. 21 are occupied. |
| `MARK_LINES` | 113 pages, 1,507 marked rows | Median 7 marked rows a page, most 78. The famine's mark falls on 53 house rows, the outbreak's on rows where the people go out. |
| `CAPTURE_LINES.none` | 1,546 pages at this rung | Variant 0 on 1,326, variant 1 on 220. On 78 of them the same tab says the officials can be bought; on 10, "the danger is in the hall". |
| `PATRONAGE_LINES.open` | 790 open rows | Rank one 536, three 236, two 15, steward 3. No "small" or "quarter" share occurs. 5 of 741 boosted powers are at odds with the ruler. |

**Facts for the chair, not verdicts:**

1. **A one-person office reads oddly TODAY in every pool that says "its seat", "the head of" or "sit in".** The page prints
   "They are the ones who sit in the Town Mayor, and its word is theirs." (C:dp-town-1). The drafts inherit it; I fixed
   only where a draft made it worse.
2. **No second wording is drafted for the fifth mark, "Curtailed by the siege."** (371 marked rows). A besieged place on the
   second wording would print the new mark on its stopped rows and today's on its curtailed rows.
3. **The door chips keep one word a kind** (`crisisStoppedRow.js :: STOPPED_WORD`: stopped, curtailed, scarce). Under a
   second wording the chip beside a service's name and the mark before its row no longer share a word.
4. **The free rung holds one fact, said three ways already.** A new line either says it a fourth way or says more than the
   rung holds. Two of the four drafts said more (money, fair hearings) and the same tab denies both on 78 pages. My fix
   of row 17 states the rung's third fact (the ruler is not itself criminal), which no line states today.
5. **The seat pool and the two DM pools have no draw to place a line in** (they are picked by rule or by hash). So my fixes
   there were filled by the files' own helpers and read; they were not run through a pool.

## 4. The other birth pools (24 lines; rows 49-52, 113-116, 129-132, 161-164, 189-192, 285-288; written 2026-11-29 06:03 UTC)

**Counts: KEEP 5, FIX 10, DROP 9.**

| key | born pages of 1,800 | what I found |
|---|---|---|
| `STANDARD_PATROL` | 708 (town 238, metropolis 230, city 229, village 11) | The force is two bodies on 522. Its own card keeps it to the night on 183. The safety line beside it speaks of after-dark risk on 443. |
| `NO_WATCH_SMALL` | 739 (thorp 298, village 221, hamlet 220) | 133 distinct safety lines print beside it. 10 pages are occupied. 54 villages hold a market. |
| `SEAT_HOLDER_LINES.standing` | 787, under 32 forms | The relation row beside it prints "Whoever comes before the {form} comes before {holder}." on 108. |
| the iron hook | 422 | "Blacksmiths (3-10)" on 312, no smith house on 71. |
| `MIXED_CORNERS` | 661 | An organised criminal structure on 408; a crime wave on 122. |
| `MODERATE_WALLS` | 528 | Stone walls with a gate and a guard 451; palisades with no gate 77, of which 42 have no guard. |

**The kinds of fault here:**

1. **A frame of the guard line that drops what the line is for.** The slot is the place's judgment of its patrol. Row 49 keeps
   half of a standing frame and loses the judgment.
2. **A line true by day only, or with a guard only, drafted with no atom.** Rows 50, 51 and 288 are right once they carry
   the atoms their sisters already carry (`force walks by day`; `guardPresence`, no `palisade`).
3. **A line the pool cannot gate.** The safety line prints on shared pages, so no row may read a crime fact. Rows 189 and 190
   speak of how much crime there is; one is dropped and one loses its claim.
4. **A line the same tab already says** (rows 115, 131), or denies (rows 114, 286).
5. **Small things:** three seat-holder lines lack their full stop; "the smith" stands where three to ten forges do.

## 5. The nine state-prose pools (36 lines; rows 37-40, 73-76, 89-92, 97-100, 137-140, 149-152, 209-212, 261-264, 269-272; written 2026-11-29 06:31 UTC)

**Counts: KEEP 7, FIX 16, DROP 13.**

**How these were proved.** The 36 drafts were added to the receipt of a scratch copy of the tree and projected by the
projector's own door there (exit 0, 3,219 variants). The print prose of all 1,800 born towns was composed on that copy, so
each draft was read in the paragraph where it lands. DS-ECO-11 does not print in the print prose: it was run through the
desk's own caller (`economyDeskRead`). Then my own forms (the keeps, the fixes with their marks, no drops) went into a
second scratch copy, passed the same door (exit 0, 3,206 variants), and were composed again: every clash named in the
table was looked for again and is gone (`tools/prose-verify.mjs.txt`).

| pool | born pages of 1,800 | what I found |
|---|---|---|
| DS-ECO-10 `POSTURE: established` | 1,471 | 537 say on the same tab that one source carries the living; 265 already say a bad year in one trade would not ruin the place. 397 hold no craft house of their own. |
| DS-DEF-5 `arcane defense ABSENT` | 1,238 | The product's own census counts a practitioner on 23 (a healer who works by prayer 15, a teleportation circle 8). Every roster holds a house of prayer. |
| DS-ECO-11 `STRATEGIC VALUE` | 1,800 (Resources tab only) | One line of the pool on every page. The generator writes 14 assessments; none is printed on the screen any more. |
| DS-DEF-5 `FIXTURE: gates` | 832 (towns, cities, metropolises) | 170 hold a harbour, docks or a ferry. 13 are under a plague, 21 on no trade road. 107 already print "only as good as its gates". |
| DS-DEF-5 `charter hall PRESENT` | 722 | 83 say the country holds very few creatures. The safety line says "Not a police force." on 60. |
| DS-DEF-5 `charter hall ABSENT` | 894 | 72 hold a hunter's lodge, 17 a warden's lodge. 328 are walled; 86 hold a garrison, all of them towns or larger. |
| DS-DEF-9 `magicDependency false` | 1,136 | 47 count a practising house (a scroll scribe 18, an enchanter's shop 16, a healer 14, an academy 9). |
| DS-GEN-16 `LEGACY-UNRESOLVED` | 517 | 28 calamities fill the slot; two are plural ("heresy trials", "plague years": 24 pages). The same kind of trouble is live today on 81. |
| DS-ECO-9 `FOOD SOURCES: one source` | 628 | 310 are towns, cities or metropolises. Five fills: herds 192, grain harvest 188, fishing 149, hunting 95, mill 4. |

**The kinds of fault here:**

1. **A line that never prints** (row 37): its slot has no fill on any born town.
2. **A line the same tab denies** (rows 38, 97, 139, 151, 271, 272) **or has just said** (rows 38, 99, 150).
3. **A line that outruns what its pool knows.** The arcane pool knows there is no arcane defence; rows 75 and 76 say nobody
   in the place knows magic. The dependency pool knows the living does not rest on magic; rows 209, 210 and 212 say how
   magic is bought, priced and learned. The posture pool knows several things are sold; rows 39 and 40 invent a quarrel and
   workshops.
4. **A village picture drafted for every size** (rows 152, 269-272). Half of the food pool's pages are towns or larger.
5. **A general judgment said of this town** (rows 39, 90, 91, 92, 99). All four strategic-value drafts are general
   judgments; the ruling allows one in four, and I kept the one with a picture in it.
6. **Agreement with a plural fill** (rows 261-263). The pool's own two lines hang the age on "that legacy" to avoid it.

**Facts for the chair, not verdicts:**

1. **With my marks the four food lines print on 51 pages together** (9, 17, 16, 9), because most small places with one
   source also till their own plots and draw the own-plots lines. The key stays thin where it prints most: towns and
   cities, 310 of 628 pages. A line true of a city with one food source of its own is still to be written.
2. **The food pool's line 2 prints "its herds comes first" today** (59 born pages on the product tree).
3. **The strategic-value pool's line 6 points at "the assessment below"**, and the screen prints no assessment any more
   (the Resources tab's own note: the generator's rated line "LEFT"; the PDF prints the assessment and not the lens).
   PLAUSIBLE: read in `ResourcesTab.jsx` and the PDF section, not rendered.
4. **The gates pool's four standing lines carry no plague mark.** On the product tree today, C:dp-town-4 Langgate prints
   "Nobody comes into Langgate and nobody leaves." and, on the same tab, "Road traffic in and out of Langgate goes through
   its gates, and that is where anyone arriving by road is first seen." (13 born pages are under a plague with gates.)
5. **The marks I ask for are all in use in the receipt already**, except `magic reliance: none`. It is an atom of the
   vocabulary with a reader, and the projector took it (scratch, exit 0); no line carries it today.
6. **The legacy line and Daily Life can speak of one event on one page** (the writer found it at Niederbach). It is so
   today; the new lines do not make it worse and do not cure it.

**JUDGMENT (mine, vetoable):** the food lines are kept to `tier: ≤ village`. A market town's year may well turn on the
harvest; I chose the mark no born page can make false. The chair may loosen rows 270 and 271 to `tier: ≤ town`.

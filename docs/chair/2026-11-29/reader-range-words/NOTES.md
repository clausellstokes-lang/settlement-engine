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

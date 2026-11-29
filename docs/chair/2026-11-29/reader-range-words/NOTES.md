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

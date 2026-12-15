# JOIN WAIT 1: STATE (kept current at every push)

Seat: JOIN WAIT 1, a builder (SECURITY CLASS) seat of the twenty-first chair (the chair is session_019yED1Q88q87QZZumdG6rAK).
Session: session_019yED1QE7jjYc1nDCHNL6M9. Seated on 2026-12-15 by the chair's message (its point 5 is this seat's whole work).
Branch: `lane/join-wait-2026-12-15`, made at `997fec6966c65266c34c8b2279fd423162f2f9c0` (the join's pushed tip; the checkout
stood there clean, read letter for letter at 15:15 UTC). No merge into this branch; the base does not move.
Ruling words: T-43 point 3 (a) and (b), T-45 point 4 (b), FIFTH JOIN 12's paragraph FOR THE CURES' BUILDER and its point 6.
The record read at `d599d11fc46a4d2ba466676059eb0fac784fee0f` at seating, and again at `15b84bfc42d00b734c9734ce0cdf56dac9f2d908` before the push: X-1 point 2 (c) and (d) name this seat; nothing newer rules it otherwise.

## WHAT IS GUARANTEED

Two cases of the security folder, `tests/security/sessionNoticesReadThePage.test.jsx` and
`tests/security/dailyLifeReadsThePage.test.jsx`, take each tab's read after the page has settled. Their assertion and their
sight are unchanged: every print is taken whole and compared whole, nothing is stripped, no state is dropped, no timeout is
lengthened, no case is skipped, no retry is added, no setting of the runner moves. Nothing under `src` moves. No file changes
but the two case files and this STATE.

## (a) THE MEASURE AT THE BASE (`997fec6966c6`, after `npm ci`)

Both files read whole. Runs by name, one heavy run at a time, exit codes logged per run.

| file | alone | loaded | the load |
|---|---|---|---|
| `sessionNoticesReadThePage` | 4 green, 1 RED of 5 (15:16 to 15:19 UTC; the red the first run, with no other load) | not needed: red shown alone | none |
| `dailyLifeReadsThePage` | 5 green of 5 (15:19 to 15:22 UTC) | 20 green of 20: 10 under one loader (15:23 to 15:31 UTC), 10 under two (15:31 to 15:40 UTC, load average about 5.5 on 4 cores) | other files of the folder looped beside it: `campaignPartsReadThePage`, `cardFocusReadsThePage`, `openingTabReadsThePage`; with the second loader `openingPanelsReadThePage` and `sessionNoticesReadThePage` |

The red of `sessionNoticesReadThePage` was read by its diff: the race the ruling names by label (a part of the frame that
fills a moment after the page), the two prints otherwise equal. TWENTY LOADED RUNS OF `dailyLifeReadsThePage` SHOWED NO RED:
its wait is built from the reading of the file, the finding taken (T-43 point 3 (a)).

## (b) THE CURE, A FILE A COMMIT

| file | commit | sha256 after |
|---|---|---|
| `tests/security/sessionNoticesReadThePage.test.jsx` | `19404f5fb266671718d1ba9925a598166380df94` | `020267260fbf2ff53fe219eef4352d8a6ba16ef6346ff0d38967dc82d6ca603f` |
| `tests/security/dailyLifeReadsThePage.test.jsx` | `63040672f9aebb2bea52cd7216c7765cf683b181` | `ebd99c29d6ed3ea013be0faaa729c44e4568ae6babe975e47804c4f34ff6bdc7` |

EACH CHANGED LINE, OLD BESIDE NEW. Both files take the same two additions; no line of either file is changed or cut.

1. A helper added after the file's constants (OLD: no line):

```js
/** A read waits for the page to settle: two looks a beat apart print the same page (at most forty looks of 150 ms). @param {Element} container */
async function settled(container) {
  let before = container.innerHTML;
  for (let look = 0; look < 40; look++) {
    await act(async () => { await new Promise((r) => setTimeout(r, 150)); });
    const now = container.innerHTML;
    if (now === before) return;
    before = now;
  }
}
```

2. In `walked`, one line before each tab's print is pushed (OLD: no line; in `dailyLifeReadsThePage` it stands after the
file's own beat of 0 ms, which is kept):

```js
      await settled(container);
```

OLD, each tab's print taken once its panel showed text (or that wait ran out). NEW, the same, then the read waits until two
looks a beat apart print the same page, then the print is taken. A page that never settles in forty looks is read as it is,
as the panel's own wait already reads it.

THE POSITIVE CONTROL: each cured file green alone (sessionNotices 3 of 3 cases, dailyLife 4 of 4); eslint on each exit 0.
THE PLANT, a true difference in the held print: in `sessionNoticesReadThePage` the session's error appended to the held
print in the states that carry it: BOTH SHARED FACES RED, the maker's page green. In `dailyLifeReadsThePage` the narrated
account's first line appended to the held print of the page's own narrated save: ALL THREE FACES RED, the maker's page
green. Each plant out: sha256 equal to the cured file's above.

## (c) THE PROOF AT THE TIP (`63040672f9ae`, the two cures; this STATE changes no test)

| run | `sessionNoticesReadThePage` | `dailyLifeReadsThePage` |
|---|---|---|
| alone | 5 green of 5 (15:44 to 15:49 UTC) | 5 green of 5 (15:49 to 15:55 UTC) |
| under load (the two loaders of (a)) | 3 green of 3 (15:55 to 15:58 UTC) | 3 green of 3 (15:59 to 16:03 UTC) |

THE SECURITY FOLDER WHOLE, BY NAME, ONCE (234 files, 16:04 to 16:39 UTC): 230 files green, 1 skipped, 3 red; 2,893 of
2,897 cases green. Both cured cases GREEN. The join's own two red (`houseDescReadCensus` 1, `playerFilesAtRest` 1) AND ONE
MORE: `logMask.pglite` 1, its case "each way 105 calls a town canon serves the log masked" TIMED OUT at its 20,000 ms limit
(not an assertion). NO RED OF THE SIX FILES OF (d). THE CONDITION "NO RED BUT THE JOIN'S OWN TWO" IS THEREFORE NOT MET AS
WRITTEN, and the third red is the chair's to rule. What was measured of it, nothing changed: this branch's diff from the base
is the two case files alone (24 lines added), and no other file imports either. Run alone afterwards: at the tip RED once
(16:39 UTC, 20,084 ms, the machine just off the folder's load) then GREEN 3 of 3; at the base, in a scratch worktree outside
the repository, GREEN 4 of 4 (16:41 to 16:50 UTC, alternated with the tip's). Read: a case at the edge of its own timeout
under load, at both trees. No timeout moved, no run repeated to seek a green.

## (d) THE SIX OTHER FILES OF THAT NAME'S FORM (not changed; whether each takes its reads after the page has settled)

| file | takes its reads after the page has settled |
|---|---|
| `campaignPartsReadThePage` | no |
| `cardFocusReadsThePage` | no |
| `openingPanelsReadThePage` | no |
| `openingTabReadsThePage` | no |
| `relationshipsPartnerReadsThePage` | no |
| `simulationRailReadsThePage` | no |

## SIGNED BY THE SEAT (N-96)

| what | the choice | the cause |
|---|---|---|
| `dailyLifeReadsThePage`, its beat of 0 ms | kept; the wait added after it | nothing else moves |
| each look's beat | taken inside `act`, so an update the beat lets in is flushed before the look | the testing library's own form for a timed wait |

## FOR THE OWNER'S SIGNING

None: no figure, size, golden or pin moves.

## RESUME PLAN

BUILT AND PUSHED: both cures, a file a commit, with this STATE. The branch's tip is this STATE's commit; its parent chain is
`997fec6966c6` (the base), `19404f5fb266` (sessionNotices), `63040672f9ae` (dailyLife). What is left, for a successor alone:
(1) read the chair's file of the twenty-first chair (`docs/chair/2026-12-15/twenty-first/CHAIR-HANDOFF-TWENTY-FIRST.md` on
`lane/chair-2026-11-08`) for its ruling on the third red of (c), `logMask.pglite`; build nothing of it unless ruled, for the
file is not this seat's. (2) If the chair orders the folder read again, run it whole by name once, in the background, its
exit appended to its log, and write the figures here. (3) Close with `JOIN WAIT 1 CLOSED <sha>` to the chair. Nothing under
`src` moves; no other file of the folder is this seat's.

## CLOSE

JOIN WAIT 1 CLOSED on the chair's word (its message of 17:09 UTC on 2026-12-15): the work ACCEPTED at
`e6f443aee04d07da811d937fe86190e35bd2e670`; the three mergers take that tip as the first merge of their next batch. The
RESUME PLAN above is spent: nothing is left to this seat.

| case, by label | what this seat did | runs |
|---|---|---|
| `sessionNoticesReadThePage` | its wait BUILT (`19404f5fb266`), control and plant | base: 5 alone (1 red); tip: 5 alone, 3 loaded, the folder once, all green |
| `dailyLifeReadsThePage` | its wait BUILT (`63040672f9ae`), control and plant | base: 5 alone, 20 loaded, all green; tip: 5 alone, 3 loaded, the folder once, all green |
| `logMask.pglite`, the log's masking (the third red of (c)) | NOT BUILT, not this seat's: recorded by label, changed by no one (the chair's word) | tip: the folder once (timed out), 4 alone (1 timed out); base: 4 alone, all green |

The six other files of (d): not changed, none red in the folder's run.

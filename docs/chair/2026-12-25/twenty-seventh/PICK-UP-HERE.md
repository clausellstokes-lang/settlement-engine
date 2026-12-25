# Pick up here: the twenty-seventh chair's page (20:31 UTC on 2026-12-25)

Read `docs/OPERATING_STANDARD.md` on master, then the last entry of `CHAIR-HANDOFF-TWENTY-SEVENTH.md` beside this file. What is private is with the owner and
is never pushed. The page of the chair before stands at `docs/chair/2026-12-23/twenty-sixth/PICK-UP-HERE.md`.

## Where everything stands

THE JOINED COPY: `lane/join-7-2026-12-25`, 5a4a0a8f3f. Its own page `docs/chair/2026-12-25/join-7/STATE.md` says what clashed, how it was settled, what is red and why. It ends
with "JOIN 7 ENDS:". The tip the older lanes are cut from: `lane/coherence-2026-12-24` (= `lane/join-6-2026-12-24`, e604dbd5d4). Every lane keeps a page of its own.

| Lane (`-2026-12-25` unless said) | What it does | State at 20:31 UTC |
|---|---|---|
| `dark` | the dark look (AD-7, point 2) | done at df6640f8d8; goes in last |
| `edges` | the changing edges (AD-7, point 3) | 2f34a4e8c3; two points more, "EDGES END A SECOND TIME:"; goes in last |
| `reports` | the site tells its owner when a dossier breaks | 3c919b8268, "REPORTS END A SECOND TIME:" |
| `last-small` | the chair's last small cures (AD-7, point 6) | near its push |
| `conflict-people` | conflicts and the people behind them | fourth turn, "CONFLICT PEOPLE END A FOURTH TIME:" |
| `r1-voices` | round 1: rumours, quotes, what powers say | ended at de99fefb7c, read a second time, cures sent, "R1 VOICES END A SECOND TIME:" |
| `r1-ties`, `r1-crisis`, `r1-magic`, `r1-wealth` | round 1 | run, "R1 <AREA> END:" |
| `slips-place`, `slips-economy`, `slips-power`, `slips-defence`, `slips-people` | round 1's lists for these five areas, after their first lists | run, "R1 <AREA> END:" (PLACE, ECONOMY, POWER, DEFENCE, PEOPLE) |
| `r2-after`, `r2-road`, `r2-force`, `r2-trade`, `r2-persons` | round 2 (cut from 72c291af70) | run, "R2 <AREA> END:" |
| all the others of AD-1 to AD-7 | see there | ended, read a second time where large, joined |

Waiting for the forge's last change: `lane/dial-5-2026-12-23`, `lane/dial-6-2026-12-23`, `lane/dial-7-2026-12-23`. The release's head (merge request 75, open, a draft):
`lane/join-2026-11-14`. The checking branch for early runs is the one the chair's environment names.

## In this order

1. The lanes above end, are read a second time and go into the joined copy, each at the chair's word; the dark look and the edges last. Fresh births are read again after that.
2. The ranks of the powers are measured once more on the joined forge. What the powers say comes before the example settlements are forged again (the owner's order).
3. The three example settlements and the film's village are forged again on the joined forge, their prose enhanced without changing a fact; the home page's record with them.
4. Nothing new is built. The server's bundles, the example settlements, the landing fixture, the goldens and the size ceilings are made once (`scripts/close/oldRedsLists.sh` and the
   "For the close" table of each lane's page); one full run; what it finds is cured.
5. The lines on money, sign-in, consent and law that changed since bc09b96a62 are read by the chair (all before are read); the Privacy policy's version is raised once; the three signings,
   a commit each, last.
6. The opening-day page for the owner, with the steps that put the four settlements into the Gallery; the merge of request 75; the push and the deploy on the owner's own
   computer, the list of database changes shown first (205 to 270).

No other pull request is opened. Never master, never forced, never past the hooks. No session touches the live database or the live site.

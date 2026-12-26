# Reads: which lanes may be joined

STOPPED on 2026-12-26 at about 07:30 UTC, by the first chair's word. NO LANE OF THIS TABLE IS CLEARED. Nobody is reading now. Whoever goes on finds in each file what was found, marked "certain" (seen in a run) or "not yet checked".

A verdict stands for one commit id only. CLEARED: the chair of the join may merge that id. SENT BACK: the points stand in the file named in the row; cure them, end with your own end line, and the lane is read again for what is new.

## FOR THE CHAIR

- Nothing found would stop the release by itself. No draw moved on any lane where it was asked (conflict-people, r2-after, slips-power).
- r2-after needs two small cures. Both are made and not pushed to its lane: after-cure.patch in this folder applies on e7def957aa. One of its new cases is still red (after.md, point 2).
- r1-ties: its last cure loses a maker's typed words on the way to a successor (ties.md, point 1). This weighs most, since slips-people takes the lane in.
- The chair's word on a quarrel raised under another ruler is carried out on r2-after (e7def957aa) and not on conflict-people; the two rebuilt the same function, src/domain/townEdit/peaceEnds.js :: endAtPeace. conflict-people's form should stand, with r2-after's raisedUnderAnother asked first.

## The lanes

| lane (each lane/<name>-2026-12-25) | head | state | points | time (UTC) |
|---|---|---|---|---|
| r2-after | e7def957aa33bfc03e269712c7fd5d86cd6dac51 | READ, NOT CLEARED: two MUST points, cured in after-cure.patch, the lane's sweeps to run with it | after.md | 2026-12-26 07:30 |
| conflict-people | da6070c42db12e62d3f8c73e4e883ee505c7a6c6 | READ, NOT CLEARED: three MUST points, each a matter of lines; the cases of undo and redo were not run by a reader | conflict-people.md | 2026-12-26 07:30 |
| r2-force | | WAITING: it has not ended a fifth time; its newest head is a0b554bb46 | | |
| r1-ties | e1901f71fff61c11256efa53ef7949f605b27b20 | HALF READ, NOT CLEARED: one MUST point seen by two readers, nothing asked a second time | ties.md | 2026-12-26 07:30 |
| r1-voices | | WAITING: it has not ended a third time; its newest head is a77e9f98e5 | | |
| slips-people | | WAITING for the ids of r2-after, r1-voices and r1-ties; none is given yet | | |
| r1-wealth | | WAITING: it has not ended a third time; its newest head is 828e802fb3 | | |
| r2-trade | | WAITING: it has not ended a third time; its newest head is 11983dd69a | | |
| slips-economy | | WAITING for the ids of r1-wealth and r2-trade; none is given yet. Its eleven points stand cured on 85853c1828, unread | | |
| slips-defence | aecfbed100f3961603b61640c2d322b13751bb99 | HALF READ, NOT CLEARED: by its differences alone, nothing found, nothing run | defence.md | 2026-12-26 07:30 |
| slips-power | 33e7a59a7c8c1023bbe644cfc3ead3097381184d | READ AHEAD OF ITS END, NOT CLEARED: seven MUST points. It has ended since at a93d365d237a37eaf9a69a87b8684b18423a2db2, which is unread: ask each point there first | power.md | 2026-12-26 07:30 |
| r2-persons | 294b141953308e0c80573365d657efa395aebffe | HALF READ, NOT CLEARED: one reader of three; five MUST points, most of them a mark or a line | persons.md | 2026-12-26 07:30 |
| r3-crises (lane/r3-crises-2026-12-26) | | WAITING, after the older lanes; it has not ended | | |
| r3-lands (lane/r3-lands-2026-12-26) | | WAITING, after the older lanes; it has not ended | | |
| r3-copies (lane/r3-copies-2026-12-26) | | WAITING, after the older lanes; it has not ended | | |

Cleared before this board and in the joined copy or on their way there: r1-magic b4c925180c, r2-road 41754ee835, r1-crisis 0c94015961, slips-place db851423fe.

## What to read next, in this order

1. r1-ties: point 1 of ties.md, cured on the lane or sent back. slips-people waits for it.
2. r2-after: the patch, the red case, the three sweeps (tests/domain/coherence/round2After1 to 3), the build. Then its id into the row of slips-people.
3. conflict-people: points 1 to 3, cured by the reader on the lane or sent back. It is joined by itself.
4. slips-defence: what is left in defence.md is small.
5. r2-persons and slips-power at their end heads; the points of power.md are asked first.
6. r1-voices, r1-wealth and r2-trade when they end, then r2-force; slips-people and slips-economy after the lanes that they take in; the three of the third round last.

What was asked of whom: nobody outside this seat was asked for anything. No builder was sent a point; they find them here.

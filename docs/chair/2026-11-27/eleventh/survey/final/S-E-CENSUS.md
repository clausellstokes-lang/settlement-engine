# S-E CENSUS ON ALL 1,800 (SURVEY-FINAL, resumed seat; run 2026-11-29 00:02–00:30 UTC by `date -u`)

Base: 07b024fd8 (the pre-S-E tree, a worktree). Tip: the working tree at c1fe70df9 (code at 3e182ebc9: S-D-Y1-c, S-E-1, S-E-2,
S-E-4, S-E-5 and S-D-Y1-d). Each of the 900 C and 900 V plan rows re-born on both trees (`birthConfig(row.config)`, `{ seed,
customContent: {} }`), stamped (`withPublicProse(born, composePublicProse(born))`), and read; CONFIRMED by execution. Tools:
`tools/harness-se.jsx.txt` (this run's harness: the paused seat's, plus the Very Safe lines and the stamp-line watch),
`tools/run-se.sh.txt`, `tools/build2.mjs.txt`, `tools/boot.mjs.txt`, `tools/watch-lines.json.txt` (the 17 lines watched, drawn
from the corpora by `tools/lines.mjs.txt`), the analysis `tools/an-se.cjs.txt`. Run at `nice 10` beside push 3's hook (the
chair's leave of 00:03 UTC).

## The figures, as the analysis printed them

```
C: rows 900; errors 0; RECORDS MOVED 0
C: S-E-2 reader description lines moved: party link 0 in 0 towns; gallery 0
C: S-E-4 open threads the gate closes on the owner's History tab: 1 in 1 towns
C: S-E-5 Defense copies 3031, without a catalogue id 214; matched before 2817, after 3031
C: Very Safe stored 0 (with a wave 0); reader lines moved since 07b024fd8 (Y1-b/c/d together) 0; reader prints (i) [Y1-d] 0; owner prints (i) 0
V: rows 900; errors 0; RECORDS MOVED 0
V: S-E-2 reader description lines moved: party link 16 in 16 towns; gallery 16; towns: dp-metropolis-4 dp-metropolis-19 dp-metropolis-29 dp-metropolis-32 dp-metropolis-43 dp-metropolis-44 dp-metropolis-49 dp-metropolis-56 dp-metropolis-62 dp-metropolis-71 dp-metropolis-82 dp-metropolis-96 dp-metropolis-101 dp-metropolis-105 dp-metropolis-138 dp-metropolis-148
V: S-E-4 open threads the gate closes on the owner's History tab: 1 in 1 towns
V: S-E-5 Defense copies 2975, without a catalogue id 265; matched before 2710, after 2975
V: Very Safe stored 75 (with a wave 5); reader lines moved since 07b024fd8 (Y1-b/c/d together) 75; reader prints (i) [Y1-d] 5 (dp-city-8 dp-city-104 dp-city-143 dp-metropolis-8 dp-metropolis-89); owner prints (i) 5
STAMP LINES (Y2-c (i)/(ii)): line	C	V	beside a hideable criminal house	structure >= semi-organized	examples
DS-ECO-6|TIER: minor shadow activity (≥3)|v0	79	192	20	0	C:dp-thorp-19 C:dp-thorp-24 C:dp-thorp-38
DS-DEF-4|structure null (nothing organized recognized)|v2	154	149	0	0	
DS-ECO-6|TIER: minor shadow activity (≥3)|v5	240	112	337	352	C:dp-hamlet-76 C:dp-hamlet-84 C:dp-hamlet-112
DS-DEF-4|structure semi-organized|v7	21	13	29	34	C:dp-town-2 C:dp-town-21 C:dp-town-27
DS-DEF-4|structure null (nothing organized recognized)|v1	23	23	0	0	
DS-ECO-6|TIER: minor shadow activity (≥3)|v4	91	47	132	138	C:dp-town-17 C:dp-town-20 C:dp-town-32
DS-DEF-4|structure semi-organized|v3	37	28	65	65	C:dp-city-2 C:dp-city-32 C:dp-city-48
DS-DEF-4|structure semi-organized|v5	1	0	1	1	C:dp-city-23
DS-DEF-3|Very Safe|v2	0	14	3	5	V:dp-city-61 V:dp-metropolis-89 V:dp-metropolis-98
DS-DEF-3|Very Safe|v4	0	15	6	8	V:dp-city-82 V:dp-city-90 V:dp-city-126
DS-DEF-3|Very Safe|v3	0	3	0	0	
```

## Reading

- RECORDS MOVED: C 0, V 0 (of 900 each); errors 0.
- S-E-2: the reader's house descriptions moved on 16 V party links and 16 V gallery pages, the 16 metropolises READER SURVEY-1
  named (the Customs house "by road" beside the docks); C 0.
- S-E-4: the owner's History tab closes 1 open thread in 1 C town and 1 in 1 V town (C dp-hamlet-26, V dp-hamlet-106).
- S-E-5: every Defense copy without a catalogue id is now matched to its one roster house by name: C 214 (2,817 → 3,031 of
  3,031), V 265 (2,710 → 2,975 of 2,975).
- S-D-Y1-b/-c/-d: the 75 V Very Safe towns' reader lines all differ from the base's stored sentence (C has none); Y1-d's share:
  the 5 V wave towns (dp-city-8, dp-city-104, dp-city-143, dp-metropolis-8, dp-metropolis-89) print the owner's (i) on the
  reader's page, as the owner's page does.
- THE STAMP LINES (for S-D-Y2-c's measure (i)/(ii)), counted on the reader's stamp (`publicProse`): "beside a hideable criminal
  house" = the record holds a house `cardVeil.js :: isHideableHouse` admits (hidden by default, X-21e); "structure" =
  `criminalStructureKeyOf` on the full record. Sent to the chair with this file.

## The stress entry's `_userEdits.castRoles` (the chair's 23:03 question; CONFIRMED by execution, 3 planted towns)

A town born with a famine, a succession void and an infiltration; the DM's cast edit planted on the first role
(`applyUserEdit(entry, 'castRoles', …)`); the gallery payload and the party link of the stamped record read. The stress entry
travels with its `cast`, its `castRoles` and its ledger (`_userEdits.castRoles`: `value` and `editedAt`), so a reader's
page answers the cast by the DM's word (`crisisCast.js :: effectiveCastOf` reads the entry's own ledger, which travels), and
the DM's holder is named on the page. The entry's `crisisHook` does not travel (the projection's `hook` token strips it), so a
reader's page prints no crisis hook to re-answer. A reader's page re-answers NOTHING a DM edited there.

# READER 124d, THE SIXTH READING: NOTES (412d798ac)

- **Judged:** `lane/stack-124d-person-rename-2026-11-30` at 412d798ac2480925cf4af6729eba5a97436dfeeb (the remote tip, checked 05:34 UTC on 2026-12-02); its base for the CUT-3 work 20017cd49; the line `lane/join-2026-11-14` at 08bbea4e7; production's `master` at db832c8926 (an ancestor of the line, 9,652 commits behind it).
- **Worktrees (scratch, lost with the container):** `/home/user/wt/t6` (the tip), `/home/user/wt/line`, `/home/user/wt/master`, `/home/user/wt/mut` (the tip, for mutants and nothing else). Each one's node_modules is hard-linked from one install (the lockfile is the same on all four).
- **CONFIRMED** = executed by this seat (tools `sixth/tools/`, rows `sixth/results/`). **PLAUSIBLE** = read, not executed.

## §1 THE GUARD AS BUILT (read)
- **The domain function:** `personRename.js :: personRenameCollision(settlement, oldName, newName)` refuses where the new name, trimmed with case kept, is in `personShieldsOf`'s `held` or its `forms`:
  - **`held`:** another person's full name, a house, a power's name, label or article forms, a quarter, the town;
  - **`forms`:** another person's bare base, stripped possessive, given name or surname alone, and a power's sentence forms.
  - **Not asked:** the OLD name; services, traditions, history events, neighbours, or any stored name outside `held`; another entity's CURRENT name becoming a form of the NEW name.
- **Seams:**
  - `factionRename.js :: applyPersonRename`, the store's `renameNpcImpl`, which serves the card editor and a staged 'rename-npc';
  - `npcRenameChanges`, the Library;
  - `personNamingCollision`, a new person standing in the town: the add-person decree, plus `withNamingGuard`, which the composer, its cart and the Surveyor call.
  - The cascade `applyNpcRenameToSettlement` is unguarded on purpose, and so is the mutator (replay).

## §2 THE STOPPERS (each CONFIRMED; sent at once)
| # | sent (UTC) | class | the printed case |
|---|---|---|---|
| 1 | before 05:41:12 | a SERVICE's exact name taken (the guard holds no services; `personHoldsNameAlone` counts services as holders) | C dp-hamlet-139 "Fang Sun (the dairy farmer)" > "Hospitality" > put-back: 7 copy references stay "Hospitality", "Hospitality and Fang Sun (the stable keeper)", "Hospitality, Feudal Stewardship"; the line puts them back. The tip's own L8 names the class; it fails G3 as written |
| 2 | about 05:44 | a HISTORY EVENT's name taken (no holder anywhere) | C dp-hamlet-118 "Itzel Hau (the alewife)" > "The Religious Conflict" > put-back: the copy's `history.historicalCharacter` names the person where it named the event; the record keeps the event |
| 3 | about 05:46 | a CASE variant of another person's name taken (the guard keeps case; `entityLinks.js :: localNpcId` lower-cases, first card wins) | C dp-hamlet-139 > "fang sun (the stable keeper)": `localNpcId(index, "Fang Sun (the stable keeper)")` returns the dairy farmer's id (both roster orders, one or the other wrong); double space and no-break space pass too, with slugs equal |
| 4 | about 05:49 | THE REVERSE DOOR: another person renamed so that P's current name becomes a form of the new name (L3's born collision made by hand) | C dp-hamlet-139 "Wen Wang" > "Peiyun Yang (the smith)", then "Peiyun Yang" > "Odalric Venn": 6 of his 13 record leaves stay "Peiyun Yang" (now the smith's bare base); his born name then REFUSED. 4 of 4 C towns |

## §3 THE WALK (rows `results/walk/`; sums in `FINAL-6-READER-124D.md` (1))
- R1, the tip, length 3, every letter: 15 people; 10,920 refused acts, each byte-equal; 12,285 surviving nodes; no u-letter 5,985 nodes, 0 failing; u1 225 failing (every put-back), u3 720 (6 people), both 216.
- R2, the line, the same surviving chains: no u-letter 0 failing; u1 1,800, u3 1,800, both 750; nowhere the tip worse by leaf set; the u1 put-back 7 leaves at the tip against 1.
- R3, the tip, length 4 over {f, fr, b, P, x, h}: 1,200 refused, each byte-equal; 1,800 surviving, 0 failing; 450 put-backs back. R4, the line, the same chains: 0 failing; the tip better on 6,300 record and 1,170 copy leaf-nodes.

## §4 THE FOUR CLASSES (2a to 2d)

### (2a) THE KEYS A PERSON's NAME MAKES (the census, by search of `src`; CONFIRMED where executed)
| function | what it keys | case / spacing | met by a rename the guard lets through |
|---|---|---|---|
| `domain/dossier/entityLinks.js :: localNpcId` | a name to a card's id (the dossier's NPC-agency links, their rivals: `EngineSections.jsx` 348, 362; a neighbour's contact: `neighbourComponents.jsx` 81) | **lower-cased, the first card wins** | **STOPPER 3**: a case variant of another person's name makes two cards share the key, so one link opens the wrong card (CONFIRMED, `zz_r6_casekey`, C dp-hamlet-139, both roster orders) |
| `entityLinks.js :: entityIdFor`, `entityAnchor` (`slugifyEntity`, the kernel's slug) | a card's dossier id and anchor | id first; a card with no id is keyed by a lower-cased slug of its name | born cards hold ids: anchors stay distinct (CONFIRMED); a double space or no-break space slugs equal to the namesake (CONFIRMED), which matters only for an id-less card (L4's latent class) |
| `domain/dossier/linkMentions.js :: linkMentions` | the render's mention linker (every prose leaf) | exact current names; two entities of one exact name link neither | unmoved by every variant (CONFIRMED). After every put-back of the walk's C half (648), every record leaf links as at birth and the copy's id tokens are as at birth (CONFIRMED, R1) |
| `GalleryMemberVisibility.jsx :: galleryMemberKey` | a person in the public gallery | id, else a name slug | id-less only (PLAUSIBLE, read) |
| React keys from a name: `TonightSheet.jsx` `p.name`, `pdf/sections/TonightAtTheTable.jsx` `p.name`, `EventComposerTargetField.jsx` `o.name`; `SuccessorPrompt.jsx` and `PowerStrata.jsx` `npc.id \|\| npc.name` | list rows | exact | exact twins only, which the guard refuses for new acts (L1) |
| generators at birth only: `npcDisplayNames.js` (normalised names), `relationshipArchetypes.js` (`name>partner::…`), `historyGenerator.js` (`n:<name>`); the server's `wrapEntityRefsInProse` (names to ids at narration) | birth and narration | | never run by a rename |

## §5 THE DOORS AND THEIR WORDS (3)
- The batch door (a staged 'rename-npc' committed from the change dock) refuses rightly; record and copy are untouched (CONFIRMED, C dp-hamlet-139). It prints "Outcome Failed / Explanation Rename not applied" (`SettlementWorkbench.jsx :: receiptExplanation` through `words`): no reason, unnamed (L7 names only the Surveyor's code). PLAUSIBLE for the render; the receipt is CONFIRMED.
- The Surveyor's "Failed:" line prints `operationLabel(opType) (reason)` for every veto (`InterpretApplyPanel.jsx` line 422, unchanged by the delta): L7 as named.

## §6 THE TESTS (6)
- The converted set-ups (`personRenameHeldForms`, `personRenameAiCopyHomes`, `personRenameAiCopy`, `personRenameAiCopyBar`, `personRenameAiCopyServerBar`): 0 `expect` lines removed, 0 matchers changed, no skip, only, todo or fails added. Every refused act is now ASSERTED refused and byte-equal, then reached by the line's road (`tests/helpers/refusedRenameLegacyRoad.js`). `editSlice.test.js` A3's 7 becomes 8 by its own door, `name_taken` joining. No assertion weakened (CONFIRMED by diff, 20017cd49 to 412d798ac).

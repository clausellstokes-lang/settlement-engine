# FIX 9: the new words and the single eyes (259), the hidden powers (260), the Gallery's searches (261). STATE

LANE `lane/words-and-eyes-2026-12-22`, cut from the server lane at dd2bef52bb; its tip at 056bf9d0f3 is merged in.

BUILT, HELD for READER 4 and READER 1
- 1d0f8e7c34, 3224a8585a, d161561ab2, 59fc9e61c5, f407334687: `supabase/migrations/259_new_words_and_single_eyes.sql`: (a) to (e) of the order, one table read by the write, the reads, the eye's door and the cut.
- The cases: `newWordsEveryRoad`, `singleTextEyes`, `wordsFollowARename` (`.pglite.test.js`, 25 cases) with `newWordsBench.js`. `functionGrantClasses.js`: the new functions' rows, by the grants 259 states.
- db219c33fe: `supabase/migrations/260_hidden_powers_unsaid.sql` and its twin in `src/domain/seat/readerFace.js` (RIVAL_NOTES, HOLDERS_HOUSES): a hidden power is spoken of by no other power's line, and its house of government leaves with it. Cases: `tests/security/hiddenPowersUnsaid.pglite.test.js`, `tests/domain/seat/hiddenPowersUnsaid.test.js`.
- 160365fde7: `supabase/migrations/261_gallery_search_plain_letters.sql`: the Gallery's two searches read a name, a Summary and a tag by their plain letters. Case: `gallerySearchPlainLetters.pglite.test.js`.

MEASURED
- 261: a search over 400 listed settlements, two in three of them with a marked name or Summary: 9 thousandths of a second before, 17 after; an empty search 9 and 9. Plain searches answer row for row as before.
- 260, on 60 settlements, each power hidden in turn (205 readings): a row's line told the hidden one in 64 before, in none after; no other sentence moved in 868 rows. A house told the hidden holder in 15 of 24 before, in none after. The page and the server answered alike in all 155 compared. The listed read 894 before, 899 after; the players' read 864 and 915, with 259 and 260 both (thousandths of a second, a busier machine than above).
- The largest settlement (410,000 signs), median of 14 reads, the two chains asked in turn: the listed read 601 before, 604 after; the players' read 576 before, 580 after (thousandths of a second).
- The same with a settlement of 410,000 signs whose every one of 261 texts is reworded: 1.3 seconds beside 0.8 with none reworded.
- 28 random rounds (random hides at the press and after it, a random hidden power, random edits; four roads): the maker's words stand nowhere but where the forged words stood; no other line moves.
- Six forged settlements, thorp to metropolis, every text of the table reworded, then taken out, the whole share off and on: every text that was served is given in the maker's words; no forged one is left on the listed read, the import or the players' read.

THE TESTS RE-AIMED, each by the chair's named ruling, a commit a line or a file
- `galleryMapMemberCount.pglite.test.js:183`: one stand-in more. No assertion moves.
- `editModeSharedCopy.pglite.test.js`: 197 (the notes' edit is refused), 1945 (a list of the one table; the other is refused), 1978 to 1998 (no kind: refused, and sent by no read; a power's description: given), 3858 (the shared map gives the plain edit).
- `editTabsServerKinds.test.js`: reads the newest `_edit_parts`.
- `readersFaceNames.pglite.test.js`, its first case, four rows (the second chair's named word): the line leaves the row (260).

RED, WAITING FOR THE CHAIR'S WORD
- `galleryMapMemberCount.pglite.test.js`: runs the maps' list alone; needs one stand-in more, `_gallery_fold_case(t text)` returning lower(t), beside `_own_words_placed` (261). No assertion moves.

RED UNTIL THE PAGE'S HALF STANDS BESIDE IT
- `editTabsServerKinds.test.js`: this lane holds the kit without QUILLS 1's rows. Beside the kit of `lane/quills-1-2026-12-22` (dba03f9ad5) it is green.

RED, NOT SORTED (none names what 259 changes)
- `tests/ops/migrationRehearsal.test.js`: the wave manifest ends at 217, the chain at 259.
- `tests/lint/moduleScopeCwdRatchet.test.js` A4: tests/build, 30 beside 29 banked.
- `tests/lint/netCurrentExtractorAnchor.walker.test.js`: nine files under tests/security of other lanes.

FOR STRIKING (the smallest answer where the order left a gap)
- A line that repeats a text the maker wrote anew, or whose eye is closed, leaves with it: the prominent tie's three lines, the pressure line, the recent conflict, an issue's message, a line of effects, the stamped prose (the sentence alone, where a paragraph holds it).
- A quarrel's composed sentence leaves where its issue or its stakes are the maker's.
- A hook's line that stands in two places takes the same words in both, as the page's twin has it.
- A shared map gives the words as they stand saved, in plain words: its settlements are read as saved, with no press.
- Two things that answer to one address: neither the maker's words nor the forged ones they stand for are sent.
- Prose stamped at an older save: the places that hold a text again go with its closed eye and with the maker's words; the account that told the conflict goes whole where its stamp does not say so.
- 260: where another power of the hidden one's kind is shown, a line stands (it is that power's), as for crime. The kind's older name in any other single sentence of a row takes that sentence out; not for crime, whose older name is a house's own word.
- An item whose own words name a renamed power moves with it as a tie does.

SEEN
- 258's fold does not join a letter and a mark typed apart, so a search typed that way finds a marked name on neither list.
- The line at the head and the stamped history lines may name an event its maker renamed, by its forged name. As before 259.
- 260 is the powers' own rows and the houses, as ordered. Other lines of a record still use a kind's common word (the clergy, the merchants): what an old event left, an event's description, the founders.
- A narrated settlement: a closed text leaves in its narrated words; a line that repeats its forged words elsewhere is another text there.

WHERE THE PAGE'S TWIN DOES LESS (`withOwnWords`, QUILLS 1): it takes out a repeated line for a tie and for hooks alone; the server does for the rows under FOR STRIKING too.

RESUME PLAN
1. READER 4 read 259 whole at d161561ab2: one fault, cured at f407334687 (`_seat_edits_cut`). The second chair lays the same cure in 254 at about 11:00 UTC: merge that tip, take `_seat_edits_cut` out of 259 and of 260's copy of `_reader_faced_row` and out of the register, and run `newWordsEveryRoad` (its case of the power in the seat proves theirs).
2. READER 4 reads 260 and 261; cure what it finds. The stand-in above, once the chair says so.
3. At the end: merge the server lane's tip once more, run the three new files and `editTabsServerKinds` beside the page's half.

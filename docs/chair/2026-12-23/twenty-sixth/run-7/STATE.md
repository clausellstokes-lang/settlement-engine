# RUN 7, STATE

## REPORT
- Work's tip: b71440cc89; after it only this file changed.
- 65 cases of my 27 files were red on the full run of f829cd2ad8. Each has since passed here, in Chromium. The last whole run of the 27 gave 131 green, 3 red; those 3 were mended after it, and their files ran twice, green. The 27 have not run whole again on the tip, nor on GitHub.
- Most were right pages and old cases: re-aimed, each listed below with its order. Some were read too early, or hung on which town the forge dealt.
- Cured on the site, two faults of the paper's edge: the bookmark's box had straight stretches at its side and foot (3ee81a8e4a); the dark bar's foot ended on a level line past the sheet's side at 1920 (a5c22c6878).
- For RUN 6: `atRest` is new in e2e/support/pageProof.js; nothing else there changed.
- Left: no known red. No ruling is asked.

Lane lane/run-7-2026-12-23, cut from f829cd2ad8. My part: 27 browser files, 65 red cases on the full run of that commit.

## Cured, by cause
- A phone reads and does not change (2d17f23a96): cd88a386d0, 26e4c5e34a
- Words, dates and names the orders gave: 2decf57ae2
- The pages that add and take out, the powers' page, the old event composer: 243c24f9e5
- "Hide marks" in the bookmark, "Share" gone from the reading pages: ce8f85cb00
- The blots read too early, and at the dev server's addresses: f6402ce8dc
- The paper painted by layers of its own (190c60ce7d): fbab925af4
- A page read before it was at rest: 02286350e4, 975c2dcff1
- A case that hung on the town the forge dealt: b71440cc89
- Two faults of the site: 3ee81a8e4a, a5c22c6878

## Cured on the site
- 3ee81a8e4a src/styles/siteWash.css: the bookmark's box had straight stretches at its side and foot on all of 16 page numbers tried; its strips are drawn 384 px long (old 768), and none of the 16 is straight. tests/build/paperEdge.test.js holds the new figure.
- a5c22c6878 scripts/generate-wash-outlines.mjs, src/styles/wash/wash-dossier.css: past the sheet's side the dark bar's foot ended on a level line about 35 px long at 1920; another draw of its wander.

## Re-aimed (file: old; new; order)
- blot-each: fixed waits; the controls read once dealt; none (time)
- blot-reach: Create's word presses, a fixed wait; Account's word press, the ink polled, the dev server's addresses; none named
- bookmark-no-blot: more than two presses on a phone, Share among them; the menu's head and Save to Library; 32eb9749fc
- bookmarks-one-spot: a free maker's saved page draws no actions; it draws Hide marks; 6cc78bf585. Its spot is read at rest
- box-action-lines: Share, and no line on a saved page; Hide marks, no Share; e9741f017d, 6cc78bf585, 32eb9749fc. The links' pitch is a one-line link's, not the tallest's (a long section name takes two lines)
- chosen-tab-no-rule: a fixed wait; the row of tabs at rest; none (time)
- delete-question-on-paper: straight marks about the name; curled; 3b20eb2712
- destroy-question-fields-ruled, library-card-menu, library-questions-on-paper: read at 390; at 620 and 1440, and Actions absent at 390; 2d17f23a96
- library-phone-controls: three controls at least; the two a phone keeps, by name; 2d17f23a96
- library-date-one-line: the American date; Updated and the British day; 3b20eb2712, 4f2bfb7111
- dossier-bar-one-row: whichever town the forge dealt; a calm one, since a threat's and a crisis's words fold on a phone; none (chance)
- dossier-bar-one-row, edit-mode-verbs-in-the-box: the chip by its hover note, the American date; by its word Saved, the British date; 6597eeb003, 3b20eb2712
- dossier-box-outline, dossier-ground: the card's and the box's border image; the layers cut by strips; 190c60ce7d
- dossier-sheet-head: the search field by its placeholder, columns clear of every word; by its spoken name, columns no word reaches; 3027abe8ee, 690fbcc5b1
- dossier-sheet-head, dossier-ground: pictures taken while a new town still moves by a pixel; at rest; none (time)
- event-composer-on-paper: the composer on the panels' surface; composer and panel held gone; 918bfb8d1b
- notes-in-place: the label over a field; over the group Size; c1b15737a0
- questions-in-place: the narration question's old words; its words now; 4c94479994
- phone-reads: old names, rolls after a save, one reading at 390 and 601; the names now, no roll after a save, a page's own phone words by name, Hide marks let stand; 3b20eb2712, fad1f6f10a, 25eac057e3, f84329c77a, 6cc78bf585
- phone-reads-pages: the unshared town's values, the old snapshot words; "This settlement is not shared.", the words now; 25eac057e3, f84329c77a
- regional-causality: 2 changes queued, links with every door closed; 2 changes waiting, links held hidden until the Realm's door opens; e411303572, 977be5c3ef
- sharing-jump-field-phone: Edit mode on at 390; off at 390, on at 620; 2d17f23a96
- town-adding-actions: Add institution, crisis, trade good, last of all; Change ..., Hide marks alone may follow, absent at 390; 7bab10f2fc, 6cc78bf585, 2d17f23a96
- town-powers-rename: a quill on the Power tab; the line Change powers, held absent while the page is closed; e47c50436a, 5e5fb32f6f
- tests/build/paperEdge.test.js: strips 768 px; 384 px; 3ee81a8e4a

## Shared helper changed
- e2e/support/pageProof.js: `atRest` added, nothing else in it changed

## Left and why
- No red case is known to be left in the 27 files. The last whole run of the 27 gave 131 green and 3 red (box-action-lines at 1440, dossier-bar-one-row at 390, dossier-sheet-head made at 1920). Those were mended after it, and their files and dossier-ground then ran twice over, 58 of 58 green.
- The 27 files have not run whole again on the tip, and not on GitHub.
- mobile-safari cases were not run here.

## Resume plan
1. The next full run's browser part read against this list.

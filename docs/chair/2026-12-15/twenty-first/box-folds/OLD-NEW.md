# BOX FOLDS 1: old beside new

Every changed, added or cut line a reader sees or hears, for the owner's veto (COMMON point 9), and every case re-aimed under the
chair's signature for this unit (N-96, the seating message's point 5 (c)).

## What a reader sees or hears

| where | old | new |
|---|---|---|
| the box's head line, drawn | "Jump to" (or "Actions" with no list) and, at the right, "Hide" | "Jump to" over the list, with the kit's fold mark at the right; "Actions" over the actions, with the same mark at the right |
| the fold mark, drawn | none (the shut form was a ribbon, the owner's picture) | the kit's section fold's own: the down-pointing small triangle while a part stands open, the up-pointing one while it is folded (unit F2, the chair's correction of 18:41 UTC), the same size and ink as the dossier's section heads, which turn with it (one shared rule) |
| "Hide", drawn | "Hide" | cut |
| the shut ribbon, drawn | the owner's ribbon picture where the box would stand | cut (the two files and their register rows stand, drawn by nothing) |
| spoken names of the shut box | "Show sections and actions", "Show actions", "Show sections" | cut |
| "Jump to", spoken | not spoken (drawn and hidden from speech; the spoken name was the hidden phrase above) | spoken as the line's name, "Jump to", expanded or collapsed |
| "Actions" over the actions, spoken | not spoken (drawn and hidden from speech; the group's own name "Actions" stood) | spoken as the line's name, "Actions", expanded or collapsed; the group's name "Actions" stands as before |

No other word of the box, the list, the actions, the docked row or the phone changed.

## Cases re-aimed (old beside new)

| file | old case | new case |
|---|---|---|
| `tests/ui/dossierRailLive.test.jsx` | THE HEAD LINE: one native disclosure, "Jump to" or "Actions", and "Hide" | THE HEAD LINES: "Jump to" over the list and "Actions" over the actions, each a native disclosure ("Actions" alone with no list) |
| same | describe "THE RAIL SHUT (unit R2)", seven cases: the shut form and its three spoken names; the shut form in the sheet (ribbon box 108 by 48, the lift, reduced motion); the ribbon's two files and the part naming them; the device's memory on `sf:dossier:rail`; a press writes `shut`; a visitor's page; the phone | describe "THE FOLDS (BOX FOLDS 1)", nine cases: F1/F2 the parts (each a disclosure holding its line alone, no control inside, its name its words, the kit's two classes); F1/F3 each folds by itself (computed display of the list and the action lines); F2 the mark is the kit's (the kit's two rules read, the box's sheet draws no glyph, only places the mark); F3 one hairline; F4 the shut form gone (part and sheet), the part names no picture, the ribbon's two files and rows stand byte for byte as before; F5 the memory on `sf:dossier:folds` (every value, the old key read no more); F5 a press writes once; F5 a visitor's page; F6 the phone |
| `tests/ui/dossierBookmarks.test.jsx` | (f) "Hide" FOLDS THEM TO THE RIBBON; the key `sf:dossier:rail` writes `shut` then removes | (f) "Jump to" FOLDS THE SECTIONS; the key `sf:dossier:folds` writes `sections` then removes |
| same | (f) REMEMBERED: `shut` opens the page folded | (f) REMEMBERED: `both` opens the page with both parts folded |
| `tests/ui/dossierBookmarksSide.test.jsx` | the right side's hidden form (`left: -23px`) and the flipped ribbon pinned present | both pinned absent |
| `tests/ui/frameFloatingPanel.test.jsx` | OPEN AT REST: "Hide" shuts it and writes `shut` | OPEN AT REST: "Jump to" folds the sections and writes `sections` |
| same | A READER'S PAGE WITH A LIST: its spoken name "Show sections" | its one head line, "Jump to" |
| `tests/components/draftActionsInTheBox.test.jsx` | the lead opens the box hidden by "Hide" | the lead opens the actions folded by their own line |
| `e2e/dossier-bookmarks-box.spec.js` | (6) hidden, the ribbon alone (its box, its place); every "hidden" state reached by one press of the box's one head line; the stored choice `shut` under `sf:dossier:rail` | (6) folded, each part its line under the down mark, no entry or action drawn, the box as short as its lines and still outside the sheet and painted; open, the up mark; every folded state reached by a press of each part's line; the stored word under `sf:dossier:folds` names the parts folded |
| `e2e/frame-ribbon-shut.spec.js` (name kept) | THE SHUT RIBBON COVERS NO LETTER, by `sf:dossier:rail` = `shut` | THE FOLDED BOX COVERS NO LETTER, by `sf:dossier:folds` = `both`; on the desk the folded box stands, on the phone no box |
| `tests/ui/sectionFoldKit.test.js` (unit F2, commit 1) | the kit's mark: down folded, up open | up folded, down open |
| `tests/ui/dossierRailLive.test.jsx` and `e2e/dossier-bookmarks-box.spec.js` (unit F2, commit 2) | the box's mark: up open, down folded | down open, up folded |
| `tests/ui/dossierRailLive.test.jsx` (unit F2, commit 3) | (none) | ADDED: a made draft's page remembers its folds by the one key |

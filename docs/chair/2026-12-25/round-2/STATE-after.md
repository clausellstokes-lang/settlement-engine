# R2 AFTER: the state of the lane

Lane `lane/r2-after-2026-12-25`, cut from the joined copy at 72c291af. The list is `after.md` beside this file (11 classes), the way of working `ORDER.md`.

## What stands
- CLASS 11, cured. The pages named under "What changes" are the pages where the words stand.
  - One table says where each part of the record is printed, and each field that is printed elsewhere (`src/copy/townPages.js`: PART_PAGE, WORDS_PAGE, FIELD_PAGES,
    read through `pagesThatSay`): every hook stands on Plot hooks, a conflict and a tension on Overview too, the state of order on Defence, the notable connection on
    Overview. `src/domain/townEdit/namesStanding.js` tells a field from its part where it is asked to (`apart`).
  - Economics, Outlook and Resources print little of what their parts store (a price, a want, a check of the forge names a good no page says). Their words are read
    by the functions their own pages read: `src/components/townPages/saidOnPages.js`.
  - The pages of a new name ("Also renamed on", and an event's new name) read the same table: the door's line of a followed name says its field.
  - The names that still stand have the heading "Still named"; the lines that name nothing keep "What is left" (`WhatChanges.jsx`: `named` beside `left`).
  - Proof: `tests/ui/stillNamedPages.test.jsx`: sixty settlements, each with one thing taken out, every page that is named read as it is printed.

## What is next
Classes 1, 2, 3, 5, then 4, 6, 7, 8, 9, 10.

## New words, letter for letter
1. "Still named": the heading over the names that some words still say (`TOWN_PAGE_WORDS.stillNamed`).
2. "<name>, on <pages>": "Iron, on Economics, NPCs and Plot hooks" (`stillNamedLine`).

## Red, and why
Nothing known yet.

## How to run the proof
`npx vitest run --maxWorkers=1 tests/ui/stillNamedPages.test.jsx`

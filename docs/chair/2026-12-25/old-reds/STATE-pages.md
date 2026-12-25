# OLD REDS, PAGES: STATE (lane/old-reds-pages-2026-12-25, cut from lane/join-7-2026-12-25 at 073c3e9a)

The list is pages.md beside this file: 89 cases in 55 files. The first run on the lane as cut: 69 red in 47 files.

## Real faults, cured

1. The line that says who stands for each power in a conflict printed the powers as bare words ("Mara Vell for the Merchants"), where every
   other name on a settlement's page is a link. Cured in src/components/new/tabs/PointPeopleLine.jsx: the words go through the page's one
   linker (MentionText). No word moved. Settlements links-village and links-own; tests/ui/everyNameIsALink.test.jsx, both cases.

## Real faults left

(none so far)

## For the close

(being filled)

## The table

| file | case | kind | what was done |
|---|---|---|---|
| ui/everyNameIsALink | village; own | R | cured, above |

## Next

The rest of the list, file by file, in the order of pages.md.

## How to run the proof again

npx vitest run --maxWorkers=4 <the files named in pages.md>

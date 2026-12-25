# The chair's tests: STATE

Lane `lane/chair-tests-2026-12-25`, cut from `lane/wide-pages-2026-12-25` (95145dedf6). Its order: the tests of the
chair's five commits that came without them (ec91ec7c50, 8411cc85d7, 00175a4ada, 151bbf6777, 95145dedf6).

## What stands
- Unit tests set to the new truth: navFlowArrows, arrowHeader, sellingDoors, homeLanding, washOutlines (footerStripMask.css).
- New unit tests: tests/components/backToTop.test.jsx (the rule of nearness at its edges),
  tests/lint/builderModeName.walker.test.js ("Designer mode" in no source file; three files keep it in a comment).
- phoneChromeFloor.census and pinnedFooter.test.jsx read nothing of the corner's buttons and are green as they are.

## What is next
- The browser tests of the corner, the ribbon, the home page's lines, a town's opening and the columns of Economics.

## What is red, and why
- tests/ui/homeLanding.test.jsx: seven, all red at e604dbd5d4 too, by the same names. They look for the samples' old
  buttons ("Forge your own ..."), which that commit renamed "Visit ..."; its message lists the file as not yet set.

## Cured
- Nothing yet.

## How to run it again
    npx vitest run --maxWorkers=2 tests/components/backToTop.test.jsx tests/components/navFlowArrows.test.jsx \
      tests/components/arrowHeader.test.jsx tests/components/sellingDoors.test.jsx tests/build/washOutlines.test.js \
      tests/lint/builderModeName.walker.test.js tests/ui/homeLanding.test.jsx

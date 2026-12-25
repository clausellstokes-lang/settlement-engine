# WORDS REGISTERS: the registers and the walkers follow the words

Lane `lane/words-registers-2026-12-25`, cut at a923510b5d. The pass over the sentences is e604dbd5d4..a923510b5d.
Order: the tests of tests/lint, tests/docs, tests/copy, tests/architecture, tests/audit, tests/fixtures and the registers
that scripts keep are set to the new sentences. No sentence a person reads is changed here.

## What stands
- Read: the head notes of both doors, both rule books, both walkers.
- Measured, before any change:

| door | at e604dbd5d4 (before the pass) | at a923510b5d (after it) |
|---|---|---|
| scripts/presumption-classes-door.mjs --check | 2183 hits, 2165 banked, 28 fresh, 10 stale | 2123 hits, 2165 banked, 471 fresh, 513 stale |
| scripts/presumed-things-door.mjs --check | 91 fresh, 58 stale, 1 first-register stale | 1033 fresh, 941 stale, 209 first-register stale |

So 28 and 91 fresh lines stood before the pass; they are old, not the pass's.

## Next
1. The two registers of what a line presumes: the old row of every reworded line, with its proof, in CARRIED.tsv.
2. The other registers and walkers of tests/lint.
3. tests/docs, tests/copy, tests/architecture, tests/audit, tests/fixtures; then the red names the chair sends.

## Sentences of the pass that look wrong
None named yet.

## New sentences for a reader
None. This lane writes none.

## How to run the proof again
- `node scripts/presumption-classes-door.mjs --check` and `node scripts/presumed-things-door.mjs --check`
- `npx vitest run --maxWorkers=2 tests/lint/presumptionClasses.walker.test.js tests/lint/presumedThings.walker.test.js`

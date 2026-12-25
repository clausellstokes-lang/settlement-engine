# TRAIT CHOICES: STATE (lane/trait-choices-2026-12-25, from 3aa6058e)

The order: on an NPC's page several temperaments and several flaws can be chosen at once, and nothing contrary to a chosen one is suggested.

## WHAT STANDS

- src/data/people/contraryTraits.js: the traits that do not go together, the chair's list, vetoable by the owner. No imports.
- src/data/people/traitWords.js: a trait's line ("honest, pious") read by its words. No imports. One word reads as itself, so nothing born moves.
- Every rule that looks a trait up by its word reads every word of the line (corruption, officials in pay, how they deal, wants, rare secrets, a secret's fit, ties, voices, the war's
  books, the ladder, growth, disposition, momentum, the clergy's plane, roads and ransom, a crisis's cast, the bank's facet).

## WHAT IS NEXT

1. The door: a trait's line written whole, the other line never touched, what still fits left as it is; the lister leaves out what is contrary; the bound.
2. The page: the line with several words, the five that keep their places, the count, "What changes".
3. The Guide's sentence. 4. The walk at 1440 and 390, the breaking look. 5. Last, births by the new list, a commit of its own.

## RED AND WHY

Nothing known yet.

## THE PROOF

npx vitest run tests/data/traitWords.test.js tests/data/contraryTraits.test.js

## EVERY NEW SENTENCE FOR A READER

None yet.

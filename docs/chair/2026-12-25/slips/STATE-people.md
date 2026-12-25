# STATE: people, their ties, wants, secrets, hooks and rumours

Lane lane/slips-people-2026-12-25, cut from lane/join-7-2026-12-25 at ccb8a3b1. The list is people.md beside this file.

## What stands

- The look-up: who writes each line and which fact it reads.
  - A tie's kind, its two people and its strength are drawn (src/generators/people/ties.js). Its two sentences come from one index
    into the kind's list (src/generators/power/relationshipArchetypes.js; the lists: src/data/npcData.js, src/data/people/widenedTieLines.js,
    src/data/people/handlerTieLines.js). The index is stored on the tie, so a tie can say another line of its own list without a draw.
  - A person's years are npcs[].physical.age. Where they come from is worked out when a page is read (src/domain/voices/roots.js), and so
    is whom they are married to (src/domain/voices/bonds.js).
  - A hook comes from the list of a kind of person (src/data/npcData.js, NPC_FACTION_LOYALTY), a secret from a list by kind or by title.
  - A rumour's answer is written when a page is read (src/domain/rumors/rumorWords.js).

## What is next

1. The measure over 240 births, the most frequent fault first.
2. Ties: the line follows the trade, the post, the years and the arrival of the two.
3. Rumours, then secrets, hooks and wants, then looks and words.
4. The sweep tests/domain/coherence/slipsPeople.test.js and the full proof.

## What is red and why

Nothing is changed in the code yet.

## How to run the proof again

FORGE-AND-PRINT.md beside this file; the sweep and the named tests are added here as they come.

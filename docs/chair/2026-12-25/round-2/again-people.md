# Round 2: Met again, and wider: for lane/slips-people-2026-12-25

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. A person brought in by a crisis is dealt the ordinary hooks of a trade (should)

- Rule: The face of a power that a crisis raises draws hook, secret and manner from the common pool of its category, and the position the crisis has just given it is not read. So the one who alone holds the food has a rival who undercuts him.
- Where: src/generators/people/mintTitles.js:79 mints 'the grain factor' in category economy; the hook comes from src/data/npcData.js NPC_FACTION_LOYALTY.economy ('A new trader keeps undercutting them...', l.1508). src/domain/people/linesThatFit.js HOOK_ASKS admits the line for anyone who has customers.
- Members:
  - npcData.js:1508 'A new trader keeps undercutting them, and nobody can say where the money for it comes from.'
  - npcData.js economy: 'A business rival has offered them a partnership on terms that are too good, and they cannot find the trap.'
  - npcData.js economy: 'For a month a rival has matched their prices to the coin.'
  - npcData.js economy: 'A rival has hired away their two best hands in one week, on wages the rival cannot afford for long.'
  - npcData.js economy: 'A family they put out of business has opened again under a new name, two doors down.'
  - npcData.js economy: 'They can prove that prices are fixed across the whole market, but saying so would help their rivals too.'
  - npcData.js economy: 'A competitor has not noticed that they are buying it up piece by piece through other people.'
  - Persons: the other faces of src/data/stressPowerFaces.js that hold what the crisis made scarce or forbidden: the head of the Grain Holders where a granary or merchant house stands behind it, the head of the Quarantine Council, the occupation officer
  - class 9 of round-1/people.md is the same want of asking for ordinary posts
- Seen (how two pages stood beside each other):
  - "A new trader keeps undercutting them, and nobody can say where the money for it comes from." (plot_hooks ({person})), beside "They hold what is left of the food, and everyone else has to come to them for it." (power (the Grain Holders))
- Seen after: a salt works and a famine laid in a hamlet.
- Cure proposed: In HOOK_ASKS, refuse the rows that suppose an open rival in the same goods to the first of the Grain Holders (and to any power raised by a crisis that holds the scarce good). personHooks.js then deals the next true line of the pool.
- THE CHAIR'S WORD: Refused in HOOK_ASKS, so that the next true line of the pool is dealt. No draw moves.

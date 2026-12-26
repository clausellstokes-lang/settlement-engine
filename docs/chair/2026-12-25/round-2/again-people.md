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

## 2. A bad batch sold by somebody who sells nothing (should)

- Rule: Class 9 of round-1/people.md, met again: a hook that asks nothing of the trade.
- Where: src/domain/people/linesThatFit.js, HOOK_ASKS, the row that holds 'A customer who fell sick' (it asks for customers, and never for a ware); src/data/people/workOf.js.
- Members:
  - src/data/npcData.js, economy: 'A customer who fell sick from a batch they knew was bad is asking who supplied it.' at the keeper of a stable, who has customers and makes no batch
  - the other rows of the pool that suppose a ware made or sold (a batch, a consignment, a piece of their work, an order they signed), at a post that offers a service: stables, posts, ferries, baths, inns
- Seen (how two pages stood beside each other):
  - "A customer who fell sick from a batch they knew was bad is asking who supplied it." (plot_hooks), beside a stable and its master (institutions)
- Seen after: a birth brings it.
- Cure proposed: The row asks sellsWares as well as hasCustomers, and for the sickness a ware that is eaten, drunk or taken as a remedy.
- THE CHAIR'S WORD: Refused in HOOK_ASKS, so that the next true line of the pool is dealt. No draw moves.

## 3. Everybody who came here came by the river (small)

- Rule: How somebody came is read from the settlement's route alone: one river, and every newcomer came by it. The place itself is told as lying where roads meet.
- Where: src/domain/voices/roots.js:148, `how` is one word for the whole settlement ('sea', 'river' or 'road'), and HOW_WORDS puts it into nearly every wording of ROOTS_WORDINGS and CAME_FOR.
- Members:
  - 'came by the river' on every card of a grown newcomer, beside 'trade coming in by every road' on Overview
  - 'by sea' the same way at a port with a road into the country
- Seen (how two pages stood beside each other):
  - "Moved here years ago for work, and came by the river." (npcs, and the like on every such card), beside "A crossroads settlement, with trade coming in by every road" (overview)
- Seen after: a birth brings it.
- Cure proposed: Where the record has a road as well as water, the wordings that name no way are as good, and those that name one take 'by road' for a share of the newcomers, drawn on the settlement's key and the person's id as the wording itself is.
- THE CHAIR'S WORD: The wordings stay as you wrote them. Only the way is told apart where the place has more than one; a place with water alone keeps its one way. What a card says follows from the person's id as before, so a saved settlement prints one thing, and always the same.

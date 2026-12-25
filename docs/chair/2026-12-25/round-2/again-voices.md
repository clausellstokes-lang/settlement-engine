# Round 2: Met again, and wider: for lane/r1-voices-2026-12-25

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. Sayings of a nightly paid watch where nobody keeps watch (must)

- Rule: What a power says of the Military, and the Military of itself and others, is chosen by kind, weight and tie. The filter that asks the roster asks only for a church and for streets, never for a standing force.
- Where: src/domain/display/powerSays.js cellsAbout, about l.177-192; the only roster filter is src/domain/display/powerSaysNeeds.js:48-51 mayBeSaidIn
- Members:
  - Pool: every cell pairs.military of src/data/powerSays/*.js and all of src/data/powerSays/military.js, 666 lines, at least 143 of them about rounds, pay, patrols, arrests or orders. Ten follow.
  - powerSays/crime.js: 'They go the same way round every night, so we go the other. It saves everybody a conversation.'
  - powerSays/crime.js: 'They run after us. It keeps them warm.'
  - powerSays/crime.js: 'They've turned over our beds so often the dog doesn't get up.'
  - powerSays/merchants.js: 'The young ones come in the day they're paid and ask us what a girl might like.'
  - powerSays/artisans.js: 'At night they come past our door twice ...'
  - powerSays/elders.js: 'We can't get to sleep till they've gone past the window ...'
  - powerSays/nobility.js: 'If there's a noise at night it's them you're glad of, whoever your grandfather was.'
  - powerSays/mages.js: 'They always go past our house in twos.'
  - powerSays/military.js: 'Bring one of them in, and half the road swears he was home in bed.'
  - powerSays/military.js, a quiet place: 'Most nights we go all the way round and meet each other.'
  - The same gap in the power tie at {settlement}: 'The Military is making real arrests in the hunt for Organized Crime' beside 'No watch or patrol stands here' (known class 1 of round-1/power.md)
  - Religion without a church is already asked for (mayBeSaidIn reads hasChurch)
- Seen (how two pages stood beside each other):
  - "They go the same way round every night, so we go the other. It saves everybody a conversation." (power (The Hidden Hand on the Military)), beside "No watch or patrol stands here; those who would take up arms if trouble came speak for the settlement's defence." (power (Military's own description))
- Seen after: watch and garrison taken out.
- Cure proposed: A second need in powerSaysNeeds.js mayBeSaidIn: where the force that power/militaryForceLine.js already reads (defence facts) has no garrison, watch or hired company, pass over lines whose words name rounds, pay, arrests or posts, and fall to the next cell, as the church need does.
- THE CHAIR'S WORD: A second need beside the church's, in mayBeSaidIn: where no garrison, watch, militia or hired company stands, a line about rounds, pay, arrests or posts is passed over and the next cell speaks. No line is rewritten. Let a test read every line of the pools against what the need looks for.

## 2. The clerk's 'False' about two powers reads one table (small)

- Rule: A dead wrong rumour of bad blood is held only against the list of cold ties between powers. A pair with no tie on the list counts as friendly, although another page of the clerk's own truth says that the ruling faith is hostile to magic.
- Where: src/domain/rumors/townRumors.js:157-158 coldBetween, used at :473-479 for the matter 'cold-power'; words in src/data/rumors/rumorLines.js:395; against src/domain/magicProfile.js:533 deriveReligiousAcceptance
- Members:
  - rumorLines.js:395 'There is no bad blood between {power} and {otherPower}.' for Religion and the Arcane where the magic page says Hostile
  - the same line for two powers with an open quarrel on the list: coldBetween reads the ties and not powerStructure.conflicts
  - the same line for two powers whose sayings of each other are the hostile set
  - townRumors.js, half right: 'The bad blood is between ... and ..., not ...' clears a third power by the same one table
  - rumorLines.js 'so.false.trouble' '{trouble} does not profit {power}.' reads the stakes alone
  - rumorLines.js 'so.false.cold-tie' '{target} and {other} are not at odds.' reads the ties of the kind 'rival' alone, not their secrets or wants (known class 9 of round-1/voices.md)
- Seen (how two pages stood beside each other):
  - "False. There is no bad blood between Religion and the Arcane." (rumors), beside "RELIGION: Hostile outside the faith's own houses" (magic)
- Seen after: an import of food and a mill taken off. A birth brings it too.
- Cure proposed: coldBetween also answers yes for two powers with an open quarrel, and for Religion and the Arcane where the magic page prints Hostile. The draw already passes over such pairs and takes the next.
- THE CHAIR'S WORD: As proposed.

## 3. A debt rumour whose chip and verdict follow two different debts (small, a one-off)

- Rule: The half-true debt rumour names the creditor as the debtor and puts the true debtor on the chip. The verdict then looks for any debt of the person named, finds another one, says 'True', and the chip stays with the first debt.
- Where: src/domain/rumors/townRumors.js:372-374 (person = creditor, other and card = debtor of tie one) against src/domain/rumors/rumourEdits.js:182-196 :: debtTruthOf, which looks first at the named person's own debts.
- Seen (how two pages stood beside each other):
  - "NPCs: {person}" (rumors), beside "True. {person} owes {person} a favour." (rumors (same rumour: "{person} has a debt hanging over them and hopes nobody notices."))
- Seen after: a siege taken away. A birth brings it too.
- Cure proposed: Let the half-true debt rumour pass over a creditor who owes a debt himself; or let the chip take the person of the tie on which debtTruthOf settled.
- THE CHAIR'S WORD: Small, and a one-off: the half-true debt rumour passes over a creditor who owes a debt too.

## 4. The bracket of a house's catalogue name, printed where only one such house stands (small)

- Rule: Class 4 of round-1/voices.md, met again and wider: the bracket is cured in sentences. Lists keep it, because it tells two houses of one name apart, and they keep it where no second one stands.
- Where: src/domain/display/institutionDisplayNameShown.js and the label the page Institutions prints (institutionHouseLabelShownIn); the lists that read it.
- Members:
  - 'Apothecary (established)' as the head of the house on Institutions, on Services ('Via: Apothecary (established)'), under Economics, in a power's list of houses and on the master's card, where no other apothecary stands
  - the like: 'Tanner (established)', 'Bowyers and fletchers (guild)', 'Priest (resident)', 'Mint (official)'
- Seen: "Apothecary (established)" on five pages of one settlement that has one apothecary.
- Seen after: a birth brings it.
- Cure proposed: The bracket is printed only where two houses here would otherwise bear the same name. The label's one reader asks the roster.
- THE CHAIR'S WORD: At the print. The stored name is the key and stays. A bracket that says something the reader needs ('(transit)', '(for major construction)') is no part of this.

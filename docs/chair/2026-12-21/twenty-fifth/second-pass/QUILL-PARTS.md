# The texts a maker may write anew: the one table

The owner, 2026-12-22, 08:21 to 08:34 UTC: a quill stands beside the eye of every grouping of text that gives context in prose; it opens a page for exactly that piece, where one picks a ready text and names, writes one's own, or deletes it. Nothing of the engine's own sentences or of the Compendium's texts takes one, and institutions, trade goods and crises take none.

THE RULE. A quill stands beside prose that tells THIS settlement's story and that its saved record keeps as words. None stands beside a figure, a sentence that only says what a figure means, a sentence the page works out while it draws, or a text of the Compendium.

A maker's words are kept beside the record, never in it, each under the address of its part (`src/domain/editKit/partFields.js`). The page and the server read the same table; an address, a home or a field changes on both sides or on neither.

| | Text | Page | Address | Home in the record | Fields | Eye |
|---|---|---|---|---|---|---|
| 1 | The Founding | History | `part:history.founding` (stands) | `history.founding` | reason, foundedBy, initialChallenge, overcoming, stressNote | `block:history.founding` NEW |
| 2 | The line in quotes at the head | History, Overview | `part:history.character` NEW | `history` | historicalCharacter | `block:history.character` NEW |
| 3 | The arrival scene | Overview | `part:overview.arrival` (stands) | the record | arrivalScene | `block:overview.arrival` NEW |
| 4 | Settlement Origin | Overview | `part:overview.origin` (stands) | the record | settlementReason, by line | `block:overview.origin` NEW |
| 5 | The pressure line | Overview | `part:overview.pressure` NEW | the record | pressureSentence | `block:overview.pressure` NEW |
| 6 | Notable connection | Overview | the tie's own card (row 13) | | | the tie's |
| 7 | A past event | History | `card:event:<id>` (stands) | `history.historicalEvents` | name, description, lastingEffects by line, plotHooks by line NEW | the card's |
| 8 | A tension | History, Overview | `card:tension:<id>` (stands) | `history.currentTensions` | description, plotHooks by line NEW | the card's |
| 9 | A power's description | Power | `card:faction:<id>` NEW | `powerStructure.factions` | desc | the card's |
| 10 | The recent conflict | Power | `part:power.conflict` NEW | `powerStructure` | recentConflict | `block:power.conflict` NEW |
| 11 | A tie between two powers | Power | `item:powerStructure.factionRelationships:<mark>` NEW, the mark of its pair, `a|b` | that list | narrative | one for the section, `block:power.ties` NEW |
| 12 | A quarrel | Relationships, Overview | `card:conflict:<id>` NEW | `conflicts` AND `powerStructure.conflicts`, both together | issue, stakes, plotHooks by line | the card's |
| 13 | A tie between two NPCs | Relationships | `card:relationship:<id>` (stands) | `relationships` | description, tension | the card's |
| 14 | Guard assessment | Defence | `part:defense.guard` NEW | `economicState.safetyProfile` | guardEffectivenessDesc | `block:defense.guard` NEW |
| 15 | Public order | Defence | `part:defense.order` NEW | `economicState.safetyProfile` | safetyDesc | `block:defense.order` NEW |
| 16 | A crime pattern | Defence | `item:economicState.safetyProfile.crimeTypes:<mark>` NEW, the mark of its `type` | that list | desc | none of its own |
| 17 | An income source's words | Economics | `item:economicState.incomeSources:<mark>` NEW, the mark of its `source` | that list | desc | none |
| 18 | A hook of the Outlook | Plot Hooks | `item:economicViability.plotHooks:<mark>` NEW, the mark of its `hook` | that list | hook | none |
| 19 | A hook of Defence | Plot Hooks | `item:economicState.safetyProfile.plotHooks:<mark>` NEW, the mark of the line | that list; the item is a string | line (the item itself) | none |

THE MARK of an item of a list with no id: `fnv1a32` (`src/kernel/proseHash.js`) of the words named above AS THE RECORD KEEPS THEM, eight figures of base sixteen; the server's twin is `_edit_item_mark`. An item is found only where exactly one answers. Counted on 60 settlements of every size: no two items of one list ever share these words.

NOT IN THE TABLE, ON PURPOSE: an institution's description, a service, a supply chain, a resource, a trade good, a crisis's own texts (staples, and the Compendium's words); the government's own line (it comes with the government); the condition lines, the daily life, the quotes, the roots and bonds, the traditions and the faith (worked out while the page draws); the foodways, the drag of the underground economy, the failed venture (they say what a figure or a resource means); the neighbours (their door is closed); a narration. An NPC's own texts stand on the NPC's page, a rumour's on the rumour's.

NO EYE ON PLOT HOOKS: players do not see that page unless the maker opens it for them. NO EYE ON AN INCOME SOURCE: the shares would no longer add up on the page.

DELETE. For rows 7, 8, 12 and 13 the whole thing leaves the settlement, through the town's one door, with what hangs on it. For every other row the words alone leave; the power, the tie between two powers, the income source stay.

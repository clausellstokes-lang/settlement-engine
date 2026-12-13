# People in the new look: the four sample pages

LOOK PEOPLE 3, 2026-12-12. These pages show the People tab drawn in the new look, before it is switched on in the app.
Nothing in the app has changed: the live People tab is what visitors and the owner see today.

## The pages

| Page | Who it is for | Town |
|---|---|---|
| `docs/samples/organic-craft/look-people-roll-city.html` | the owner (the town's maker) | the city, Sanctamagnum |
| `docs/samples/organic-craft/look-people-roll-thorp.html` | the owner | the thorp, Kalidvor |
| `docs/samples/organic-craft/look-people-roll-players-city.html` | the players, as a shared page shows it at rest | the city |
| `docs/samples/organic-craft/look-people-roll-players-thorp.html` | the players | the thorp |

Each page is the new People tab itself, drawn from a frozen copy of its town (`src/components/organic/samples/towns/city.people.json`
and `thorp.people.json`), at first paint, with every person's card shut. Open a card to read it. The players' pages are drawn
from the record a players' page is handed, not from the owner's copy with things taken out. A card reads the record its page
is handed and nothing else.

## What a reader sees

**The owner's page of the city.** A head that reads "63 key figures" with its "?" help, the word "Reroll", and a search field
("Filter by name, role, or power…"). Then the people in groups, each group a label with its count: The Commercial Circle (3),
Merchant Guild Council (3), Merchant Guilds (3), Religious Authorities (3), Thieves' Guild (3), Unranked members (45), In no
power (3). Each person is one line: their name, their role, their house as a link, their standing, and the word "Pin" at the
end. Opened, a card shows the person's traits, whereabouts where they are away, their ties (a tie they hold is a line with its
kind and the other person's name; a tie another holds to them is a sentence), what they want, their standing, how they deal,
their secret, and the maker's tools.

**The owner's page of the thorp.** The same head, and one person, in the Elder Council. The thorp's one person holds no tie,
so no tie line prints.

**The players' page of the city.** The same head and search, without "Reroll". The groups the players are given: The Commercial
Circle (3), Merchant Guild Council (3), Merchant Guilds (3), Religious Authorities (3), Unranked members (44), In no power (7).
Each person's line has no pin. Opened, a card shows what the live players' page shows of that person.

**The players' page of the thorp.** The head, the search, and the one person, as the live players' page shows them.

## Old beside new, against today's live tab

| Today's live tab | These pages |
|---|---|
| groups that fold, each with a coloured label | each group a plain label with its count, never folded |
| groups in the module's order | groups A to Z, with "Unranked members" and "In no power" last |
| people by influence, then power, then name | people A to Z by name inside a group |
| a person's own ties in the order stored | by kind A to Z, "Tie" last, then by the other person's name |
| equal ranks in a person's line of powers as stored | A to Z by the power's name, after an office that leads the line |
| "↺ Reroll" | "Reroll" |
| a pin drawn as a picture | the word "Pin", or "Pinned" when pinned |
| some labels ending in a colon ("Secret:", "Constraint:", a trait's), others bare ("Wants", "Standing", a tie's kind) | every label its words follow ending in one colon ("Wants:", "Standing:", "Outstanding Debt:"), the owner's word of 2026-12-12 |
| Standing said in the line and again below | said once |
| Disposition beside an equal Temperament | Disposition dropped where it repeats Temperament |
| a byline under a person's own quote | no byline |
| a search field with a magnifier | the field without the magnifier |

No word is added or cut. Every other word is the live tab's own.

## What is not there on a players' page

The players' pages print what the live players' page prints and nothing more. On a players' page there is no "Reroll", no pin
and no tally of pins, no secret, none of the maker's tools, and a card prints no ties. A group the players are not given does
not appear; its people stand where the players' page places them, as the live tab places them.

## Two things to know when looking

- The sample tool draws without the voices module, so no person's quote prints on these pages; the tab prints the live quote
  in the app.
- A row whose lead line ends in the word "Pin" is as tall as a row without it: the kit's change K7, picked on 2026-12-12, keeps
  the word's press target without making its line taller.

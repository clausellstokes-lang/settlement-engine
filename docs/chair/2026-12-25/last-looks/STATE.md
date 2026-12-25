# LAST LOOKS: where it stands

Branch lane/last-looks-2026-12-25, cut from lane/join-7-2026-12-25 at a38767e1. No pull request, by the order.

## What stands, by the numbers of the order

- 1. "Visit" for every button, picture and name that leads to a settlement: GalleryCard, GalleryListCard, GalleryMoreByCreator, SettlementCard (the name;
  the button beside it said it already), en.js hero.welcomeBack.openCta.
- 2. "Magic" for "Magic in the world" everywhere. Stored keys stay.
- 4. EditableText: "Edit".
- 5. "cannot be published".
- 6. generators/narrativeText.js: six lines called the one who governs "it" or "its". See "Text of new settlements that moves".
- 8. "against" in new/SummaryTab.jsx.
- 9. The comments.

## What is next

3 ("and" for "&"), 7 (one title), then B, C, D.

## Text of new settlements that moves

The pressure sentence of six lines of generators/narrativeText.js (mass migration, two; insurgency, three; a losing war, one with two forms). No draw moves:
the same line is chosen, its words are new. Every recorded settlement that prints one of them is signed at the very end by the chair.

## New words for a reader

1. "Visit {name}": the spoken name of a settlement's picture and name in the Gallery and the Library. src/components/gallery/GalleryCard.jsx,
   GalleryListCard.jsx, GalleryMoreByCreator.jsx, src/components/settlements/SettlementCard.jsx.
2. "Visit {settlementName}": the card "Welcome back" on the first page of Forge. src/copy/en.js, hero.welcomeBack.openCta.
3. "Magic": the choice on the forms of Forge, its line in the recap, in the first entry of "What has changed" and in the Guide.
4. "Edit", and "Your words. Revert brings the first ones back.": src/components/primitives/EditableText.jsx.
5. "Some of that wording cannot be published. If this is wrong, write to Support.": src/copy/en.js, errors.civilityShareText.
6. "The newcomers camp where they can, and {ruler} is counting heads without a plan for them.": src/generators/narrativeText.js, mass_migration.
7. "and {ruler} has not decided whether to govern it; until that is settled, the outer town keeps its own rules.": the same.
8. "{Ruler} still holds the buildings and the official seal, but orders go unanswered,": the same file, insurgency.
9. "{Ruler} gives orders that are not obeyed, and looks weaker with every one of them.": the same.
10. "{Ruler} is being held up by rules that the clerks know better than anyone.": the same.
11. "{Ruler} signed a requisition order last week that could not be refused, and has paid it.": the same file, wartime.
12. "{Ruler} signed a requisition order last week that could not be refused, and that the place cannot afford.": the same.

## What is red and why

tests/components/createAdvancedCensus.test.jsx (2) and tests/ui/homeLanding.test.jsx, "the exact forge" (2): red over the start commit too.

## How to run the proof again

`npx vitest run --maxWorkers=2 <file>` for the files named in each commit; the start commit in a second worktree with node_modules linked.

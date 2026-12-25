# The style guide made true: where it stands

Branch `lane/guide-2026-12-25`, cut from the join (dab53c80d9) with part two of the guide on top (460438f7).

## What stands

- A and B: part one of docs/BRAND_AND_STYLE.md says what the site is, with the lanes that are not joined yet in it. The two places marked
  "To be filled" are filled. The twelve things part one did not name have their place and their measures.
- C: tests/docs/brandAndStyle.test.js holds a size that grows with the window by both its ends, by what it comes to at a named width, and
  for a phone by the one size a phone has. No check is looser. A file that is not there yet makes its rows red by name and no longer stops the test.
- D: docs/VOICE_AND_TONE.md is a short page (3, 6, 7) that points to part two. docs/UIUX_PRINCIPLES.md, docs/CREATOR_KIT.md,
  docs/email-lifecycle.md, docs/README.md and three head comments in the code say the same as the guide. Fifteen older documents on looks or
  words carry a line at their head that says the guide decides.
- E: the four small cures, with their tests.

## What is next

When the rest of the release is joined: run the guide's test, and make true what moved.

## What is red and why

`tests/docs/brandAndStyle.test.js`, three of twelve:
- "quotes rules that stand in the files it names": seven rows that wait for a lane (below).
- "names only files that exist": four files that wait for a lane (below).
- "gives as an example only what the site says": five examples of part two whose wording is joined later (general.generated.js, tensions.js,
  income.js, narrativeText.js, defense.generated.js; the wording stands on lane/words-registers).
Proved: with those files laid over this lane in a folder of its own, each as its lane has it, all twelve are green.

Every other red in the files that were run is red over the start commit too, by the same names: 35 in the 150 files that name what this lane
touched and in all of tests/docs and tests/copy, 20 in the word and count walkers of tests/lint that were run (23 files).
tests/property/espionageRiderDormancyFence.test.js is green, its number unmoved.

## Rows that wait for a lane, by name

| Row of the guide, or file | Lane |
|---|---|
| "1 rem on a dossier page" | wide-dossier |
| "The paper of a dossier, at most" | wide-dossier |
| "The same beside the words of a tie or an event" | wide-dossier |
| "Between the two words" | account |
| "The text beside them, at least" | account |
| "Leave without saving?" once the page is scrolled | leaving-create |
| "The leaving question's button beside its words, 32 px away" | leaving-create |
| the file src/styles/dossierFrame.css | wide-dossier |
| the file src/components/account/OnOff.jsx | account |
| the file src/components/generate/LeaveQuestion.jsx | leaving-create |
| the file src/components/townPages/TraitField.jsx | trait-choices |

## Written from a lane that is not joined

No test holds these sentences. If a lane changes before it is joined, read them again.
- From leaving-create: section 6, "Leaving a settlement that is not saved".
- From account: section 6, "On" and "Off"; "Account" has no switch and no radio button for a setting; "Left side" and "Right side" as two words.
- From trait-choices: section 6, "Several at once in one row".
- From wide-dossier: section 4, the dossier grows as a whole; section 7, "Actions" at the end of the search's line, docked when the page is
  scrolled, and at the end of the heading's line on a page that changes the settlement; the lines of a page of one thing run full while the column
  at the right is empty.
- From chair-cures: section 5, a dossier whose bookmark is longer than its text; section 11, `CHROME.mainPadMobile` only where a page has no paper.
- From chair-tests: section 7, "Back to top" fades when the mouse leaves; section 10, a press that leads to another place on the page is at once for a
  reader who asked for less movement.
- From search-ideas: section 7, "Related", and "by another word for it" in every search.

## Where this lane meets another in the same line

- src/components/primitives/InPlaceQuestion.jsx, the red answer: keep `variant={ACT_OF[tone] ?? 'primary'}` in the line as
  lane/leaving-create has it (`ref={one ? firstRef : undefined}`).
- src/components/account/mail/MailConversation.jsx, the question before blocking: keep `tone="plain"`; `tall` is gone on lane/account.

## Where the order and the code differ

1. "The spoken name of the card too": a card of the home page's strip has no spoken name of its own. Its button's words are what is spoken, and they
   say "Visit" now.
2. "vs" was not on the Relationships page: that page prints "against" already. The word stood on a card (ConflictCard in new/npcComponents.jsx) that
   only a test draws. It says "against" now.
3. The foot of a sheet on a phone: the sheet keeps its 48 px, and 40 px of paper follow before the foot of the site. Both stand in the guide.
4. The home page's own title does not grow (58 px). Its headings and its text do.
5. The guide does not name the page of the Compendium that is not shown: a reader finds nothing there.
6. In lane/wide-dossier the paper of a dossier is at most as wide as a page's, not wider.

## New words for a reader

1. "Visit {name}" on the button of each settlement in the home page's strip (src/copy/landing.js, commons.open). It was "Open {name}".
Nothing else that a reader sees was written or changed. "Against" stands on no page a reader can open.

## FOR THE CHAIR: what breaks the guide on the site, and was left as it is

1. The Gallery's list, and the Library: the picture and the name of a settlement are spoken "Open {name}", beside a button "Visit {name}" in the
   Library. Rule: section 16, "Visit". Cure: the word in GalleryListCard.jsx and SettlementCard.jsx, and about ten tests that find a row by it.
2. The card "Welcome back" on the first page of Forge has "Open {settlementName}" (en.js, hero.welcomeBack.openCta). Rule: the same. Cure: the word.
3. Reporting a settlement or a comment: names of fields 11 px, what one types 12 px at a desk; a filled box round the fields. Rule: section 4 and 7.
   Cure: the sizes in GalleryReportDialog.jsx and GalleryComments.jsx.
4. The line that says that saving or exporting failed: 12 px (generate/SaveToLibraryButton.jsx, generate/ExportDraftButton.jsx). Cure: 14.
5. "Close" on the shared pop-up: 13 px (primitives/DialogClose.jsx). Cure: 14.
6. The brass plate: 12 px, its letter 9 px on a phone.
7. Support: the message stands in a white box. Rule: section 5, a field is a line. Cure: the line every other field has.
8. Support: "Remove" under a picture is red, though the picture can be added again. Rule: section 6. Cure: brown.
9. History in a dossier has a second title (h1, "85 years old"). Rule: one title to a page. Cure: a heading of a section.
10. Two pages of a dossier and the closed Realm page have no title; the guide says so already.
11. The words for a state in the Library and in some places of a dossier carry the red of the print. Cure: the one red.
12. "vs" still stands in new/SummaryTab.jsx, which no page draws. Cure: "against", or the file goes.
13. The chosen tab of the sign-in form is gold on paper at 14 px, 4.35 to 1. Rule: section 3 asks 4.5 for words. Cure: the deepest ink.
14. Comments in the code of EmptyState.jsx, DesktopOnlyGate.jsx and scripts/track-voice-overhaul.mjs still name the old voice.
15. src/config/pageBackgrounds.js: a comment over the Compendium still speaks of narrow and long pages.

## How it was looked at

Thirty addresses at 1440 by 900 and 390 by 844, signed out and signed in by the mock sign-in, each with its measures and a whole picture; the pop-up for
signing in; the seven parts of the Account; the Gallery, a collection and a shared settlement with a stand-in for the server; a settlement forged and saved
over lane/wide-dossier, on each of its 24 pages, at both sizes and its measures at 1100 and 2560 too; the pages that change institutions, crises, trade
goods, resources, the settlement, and that add an NPC and a rumour; Builder mode; the Library of a free account with no room left.
Not looked at in a browser: the shared pop-up, "Block" in a conversation (a test holds its ink), the pages that edit words, and the lanes account,
leaving-create, trait-choices and search-ideas, which were read in the code.

## How to run it again

- `GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 tests/docs/brandAndStyle.test.js`
- The rows that wait: `git show origin/lane/<name>-2026-12-25:<file>` over a second worktree of this lane, then the same test there.
- The named tests: tests/docs, tests/copy (without the closed file), tests/ui/questionsInPlace.test.jsx, tests/ui/homeLanding.test.jsx,
  tests/ui/accountMessages.test.jsx, tests/components/saveQuotaMeter.test.jsx, tests/components/npcCardAllegianceHandler.test.jsx.

# WIDE FORMS: every page with a form, fitted to the wide paper

Lane `lane/wide-forms-2026-12-25`, cut from `lane/wide-pages-2026-12-25` at 95145dedf6.

The order: the forge page's first screen and its long form (Builder mode), the pages that add or edit a thing in a
settlement, Account, sign-in and sign-up, Support, Messages. Explaining lines and fields for long text run the paper's
full length in one column; a field for a short choice is as wide as what it holds needs; no page gets more columns than
it had before 2026-12-25 (commit e604dbd5d4).

## What stands

- The forge's first screen: the hero and its lines take the paper; at 320 px a size's figure no longer runs into the next
  (HomeHero.jsx, WizardEmptyState.jsx).
- The long form (createForms.css): the lists of choices fill the paper, five columns at the most, as before, and three on a
  tablet; the sliders, the search, the folds and the line of outcome run to the paper's end; a name's line is 460 px, a
  number's 144.
- The adding and editing pages (townPages.css, AddingNames.jsx): beside the list "What changes" keeps its place; on a narrow
  page it stands above the list, near the press, as before; a page that adds or changes ends with its last line, its paper no
  taller for a tall window (editKitPage.css, the least height of a window is gone); a settlement's name has a line of 460 px; the two states of a resource are written at 14 px (13 before).
- Account: its lines grow with the paper, 14 px to 18 at 2560, by one shared size (account/accountTheme.js, FS); a
  password, a name, a code and the phrase that confirms a deletion have fields of 460 px at the most (SHORT_FIELD); under
  900 px the menu stands above the panel, its lines one after another, and the panel has the whole paper; a name's field and
  its two presses wrap on a phone (they ran past the screen).
- The Sharing page's form (gallery/makerSharing.css): its lines and long fields run on, the title's field keeps 640 px, the
  mark that copies the address stands beside the address, and no empty room is left under the form.
- Support: the page /feedback writes its lines, its answer after a send and its line of failure in Account's growing size, 14 px
  at the least (two of them were 12). A ticket's category and priority are 256 px each, side by side as before; its long fields run on; "Send" on the
  page /feedback is as wide as its word.
- Messages (accountMail.css), and the subscription's list (accountSheet.css): every line grows with the paper; the writing, the report and the blocked list lose their caps; no row runs past the paper at
  720 px any more.
- The three pages a mail leads to stand on the one wide sheet, their fields in the middle, 460 px at the most; the sign-in
  pop-up keeps its width, its two tabs are written at 14 px (12 before).
- No word, state or logic was changed; every line on money, sign-in and consent stands as it stood.

## Shared files changed, as little as could be

- src/styles/siteGrammar.css: the caps of `.sg-field` and `.sg-filters` are gone; a select is as wide as what it holds, 256
  px at the least; `.sg-help-line` grows with the paper, never under 14 px. The Gallery's, the Library's, Pricing's and the
  Founders' Hall's fields read this file, and stand whole at 390, 768, 1440 and 2560 px (pictures).
- tests/helpers/sheetReader.js: reads a product written with spaces, `calc(1.75 * var(--sg-text))`.
- src/styles/siteWash.css and src/config/pageBackgrounds.js: not touched.

## Left to the join

The empty column at the right of the pages where one writes goes (the chair's answer). lane/wide-dossier-2026-12-25 does it for the
page that edits a text and for a rumour's page (564e1be090), and takes the cap off `.tp-find__input`. The two pages of an NPC keep
an aside that always holds an element, which lane/what-changes-2026-12-25 fills: that one is for the join. Nothing of it is done
here. makerSharing.css, editKitPage.css and townPages.css are changed on lane/wide-dossier-2026-12-25 too, on other lines.

## What is red and why

Red at 95145dedf6 as well, by the same names:
- createFirstScreen.guards (22), sampleCardSignIn (2), sampleSignInFirst (1), lookSiteLibrarySample (3): they name the old
  words "Forge your own"; the cure stands on lane/visit-tests-2026-12-25.
- createAdvancedCensus (2, opened form) and sectionSearch (3): the stored list of services lacks "Household levy", which the
  forge's data gained. Not this lane's.
- lookSiteLibraryFinds (1): the Library's row. deepCraftKillList (2): two counts fell, their ceilings wait to be lowered.
  dossierPhoneFloorAllViews (2): the dossier's counted lines. None of them this lane's.
- e2e/page-widths-rule.spec.js still holds the rule of 2026-12-19 for narrow and wide pages, every page of the site at once. It was
  not run and not changed here: lane/wide-site-2026-12-25 names it as its own. That lane may also touch
  tests/design/siteGrammarSheet.test.js, which is set to the new law here.
- The committed supabase/functions/_shared/engineBundle.js is older than the function that reads it (it has no
  `applyTownChange`), so e2e/support/engineServer.mjs does not start on a fresh checkout. `npm run build:edge-shared` cures
  it; the built file is not in this lane.

Cured here: createFormFrame (2) and createHeadersOnPlates (1), whose ground was "Place in a campaign" (8305b15db3 hid "New
campaign", so a member with no campaign sees nothing there); createFirstOneControl (2, the word "Visit", the same change as
on lane/visit-tests-2026-12-25); siteGrammarSheet (3), signinSheet (3), routeSheetFloors (1), the pin of create-search-held.

## How to run the proof again

`npm run build:edge-shared` (do not commit what it writes), then
`npx playwright test e2e/wide-forms.spec.js --project chromium --trace off`. It reads each page at 2560, 1440, 1024, 768,
720 (a zoom of 200 percent), 390 and 320 px with e2e/support/formFaults.js and e2e/support/paperSpace.js: the forge's two screens,
Account's sections, Messages (the list, a conversation, a message being written), Support before and after a send, sent and failed;
and over 600 px every page that adds or changes and the page that edits a text, with where their paper ends.
NOT READ BY IT: the page of the powers (closed by its one constant), the page of an NPC who is already there (the page of a new one
is), the Sharing page, the sign-in pop-up and the three pages a mail leads to. Those were measured and looked at by hand.
e2e/support/mailServer.js is the stand-in server of e2e/private-messages.spec.js, moved whole so that both read it.

## New words for a reader

None.

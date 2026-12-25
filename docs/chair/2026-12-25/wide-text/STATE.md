# WIDE TEXT: the pages of running text, fitted to the wide paper

Lane: lane/wide-text-2026-12-25, cut from lane/wide-pages-2026-12-25 at 95145dedf6.
Pages: Terms, Refunds, Privacy, About, the Guide, the Roadmap. (There is no page of the changelog in the routes; the Chronicle of a
settlement is the dossier's.)

## What stands

1. The row "Jump to" stands under the title and its one opening line on Terms, Refunds, Privacy, About, the Guide and the Roadmap.
2. The Roadmap has its row. Each state's word is now the heading of its group (h2) and each entry a smaller heading (h3) under it. The word
   no longer stands beside every entry, where on a phone it pressed the titles into four lines.
3. Each button has one to three words. A page keeps its section's heading; only the button is shorter.
4. About's drawing of the loop is drawn no wider than 45 of the text's size (720 px beside a text of 16 px), in the middle. Its plate takes
   back 48 px a side, the wide paper's padding. Under 768 px the stacked drawing stands, never wider than 360 px.
5. About's page of a dossier grows with the text; at 320 px its last tab is no longer cut off.
6. The Guide's lists of a name and its line: the name's column grows with the letters.

7. Looked at in pictures and measured at 320, 360, 390, 600, 768, 820, 1024, 1280, 1440, 1920, 2560, 3440 and at a zoom of 200 percent: no
   text ends short of the paper, nothing is cut off, no page scrolls sideways. The Guide's section "The living world", behind the closed door
   of the Realm, was looked at too, at 390, 768, 1440 and 2560; it needed no cure.
8. A press on "Jump to" lands on its section with the heading clear of the bar, writes the address, and the keyboard goes on from there; Back
   returns to the row. It is the browser's own work: no script was needed.
9. Tests: tests/components/jumpTo.test.jsx and e2e/jump-to.spec.js are new (thirteen pages, 320, 768, 1440 and 3440, every link). With an id
   taken away and a heading's room taken away the browser test goes red, as it should. e2e/about-schematics-phone.spec.js holds the drawing's
   size. The tests that named the two old widths are set to the one paper. The legal texts are held by the same pins as before: not one
   character moved; the tests read the page without its row of buttons.

## What is next

Nothing on these pages. At the join:
- e2e/page-widths-rule.spec.js: lane/wide-site-2026-12-25 names it as its own too. If it is set there, take that one.
- The Compendium's row stands after the search field and the opening text, not under the title: that is lane/wide-compendium-2026-12-25's page.
- src/config/pageBackgrounds.js, the comment over WASH_WIDTHS, still says that a page that is read sets its text in columns. It does not.

## What is red and why

- e2e/page-widths-rule.spec.js, four pages of other lanes, whose words or box do not fill the paper yet: /compendium/institutions,
  /compendium/economy, /compendium/tier-thorp (the Compendium's lane) and /verify-email (the forms' lane). Its two Gallery cases were not run
  here: they need the second server.
- e2e/phone-horizontal-overflow.spec.js, NEGATIVE CONTROL 2: red at 95145dedf6 too. It waits for a button of the old corner.
- Unit tests red at 95145dedf6 too, by name, and not touched: tests/components/createFirstScreen.guards, kindClaimNotFlat and
  lookSiteLibraryFinds; tests/copy/wordsBuildC.pins; tests/design/deepCraftKillList; tests/lint/appVoice, oneList, partyPlacingLines and
  sourceCitationIntegrity; tests/ui/aboutManifesto (it looks for the button's old words), aboutTown, dossierPagesEntry, dossierRailLive and
  newCampaignSwitch.
- Of these, tests/ui/aboutTown is about what a reader sees: About's page of a dossier prints "Food security", and the real "Economics" page of
  the same town no longer has it in that place. The drawing's words were not changed here.

## New words a reader sees (letter for letter)

All are on the buttons of the row "Jump to"; each leads to the section named after it.

Terms and Refunds
1. "Not allowed" (What is not allowed)
2. "Liability and rights" (Our liability and your rights)

Privacy
3. "Account and work" (Your account and your work)
4. "Usage" (How you use the site)
5. "Your choices" (What you can turn on and off)
6. "What stays out" (What usage and research leave out, and what we do not sell)
7. "AI" (What goes to an AI)
8. "Other companies" (Who else handles your data)
9. "Cookies" (Cookies and your browser)
10. "Exporting and deleting" (Exporting and deleting your data)
11. "When plans end" (If a paid plan ends)

About
12. "How it's forged", with the curly apostrophe (How a settlement is forged)
13. "Yours to keep" (Yours to keep and to change)

The Guide
14. "Your first settlement" (Forge your first settlement)
15. "Change a settlement" (Change a saved settlement)
16. "Design a settlement" (Design your next settlement)
17. "Keep in order" (Keep your settlements in order)
18. "At the table" (Take a settlement to the table)
19. "Your account" (Look after your account)

The Roadmap: no new word. "Available", "Available at launch", "Under development" and "Exploring" stood beside the entries.

## Shared files changed

- src/styles/siteGrammar.css: the word "Jump to" on a phone's fold is 14 px, the floor of a word that is pressed.
- src/lib/aboutMapping.js: `short`, a section's name on its button.
- tests/design/siteGrammarSheet.test.js: it reads a size given as a multiple of the running text, and holds the one width; no line is capped.

## How to run the proof

npx vite --port 5191 --mode e2e, then
E2E_BASE_URL=http://localhost:5191 npx playwright test jump-to about-schematics-phone --project chromium --trace off
npx vitest run tests/components/jumpTo.test.jsx tests/components/aboutSplit.test.jsx tests/components/guideGrammar.test.jsx tests/components/washWrapper.test.jsx tests/config/viewGrounds.test.js tests/config/viewPages.test.js tests/design/roadmapGrammar.test.jsx tests/design/aboutGrammar.test.jsx tests/design/siteGrammarSheet.test.js tests/design/legalLinkInk.test.jsx tests/copy/legalTextPin.test.jsx

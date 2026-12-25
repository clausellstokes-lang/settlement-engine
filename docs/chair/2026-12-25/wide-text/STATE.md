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

## What is next

The tests that name the old widths; tests/components/jumpTo.test.jsx; e2e/jump-to.spec.js; every page looked at again at every width.

## What is red and why

The unit tests that name the narrow sheet and the old place of the row are not yet set to the new law.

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

## How to run the proof

npx vite --port 5191 --mode e2e, then
E2E_BASE_URL=http://localhost:5191 npx playwright test e2e/jump-to.spec.js --trace off

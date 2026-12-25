# STATE: one search for the whole website

Lane: lane/site-search-2026-12-25, cut from lane/join-6-2026-12-24 at e604dbd5.

The order (the owner, 2026-12-25): "at the bottom of the page in the bottom ribbon should be a search page. the search
page opens up to a page where there is at the top a search bar. You type things in there it filters options in the whole
website to help you find if you are looking for some things (minus what's specifically in a dossier)."

## What stands

- The footer's link "Search" on every page (A to Z in the row) and the page /search: not indexed, not in the site map,
  on the wide paper with the outline of Terms, loaded with its own chunk (97 kB, 34 kB packed; nothing in the first paint
  but the route's row and the link's word).
- The field at the top in the Compendium search's look and label form, ready to type in. Results from the second letter on.
- The groups in the ordered order: Pages (with the parts of the Account), Guide and About, Compendium, Your settlements,
  "Terms, Privacy and Roadmap"; up to five of each, then "Show all" with the number; then the line to the Gallery's search.
- Before a word is typed: the site's pages and the parts of the Account, each with one short line.
- Keys, speech, Back, reload, phone: as ordered, held by `e2e/site-search.spec.js` (nine cases, all green).
- No request holds a typed word: every request's address, headers and body are read on the build that talks to a server; a
  leak planted by hand turned that case red.
- A key press shows its results in 17 to 62 ms on the built site here; the first key of a visit took 98 ms.
- The proof list: over a hundred searches, `tests/lib/siteSearchProof.test.js`.

NOTHING IS LEFT TO BUILD in this lane.

## Where things are

- `scripts/generate-site-search.mjs` draws the Guide, About, Terms, Privacy and the Roadmap and writes
  `src/lib/siteSearch/siteSections.generated.js`. After a change to one of those pages: `npm run gen:site-search`.
  `tests/lib/siteSearchFreshness.test.js` is red until it is done. AT THE JOIN: run it once after the lanes that lay those
  pages out are in; a section that gets a new id or heading there is then found by itself.
- `src/lib/siteSearch/siteSwitches.js`: the switches a part may wait for. Each part or line that comes and goes with one
  carries its name, and the search asks the switch itself. A new switch used by one of the five pages gets a row there and
  its file in the script.
- `src/lib/siteSearch/siteIndex.js` (what is found), `siteMatch.js` (how), `siteWords.js` (the everyday words, one table).
- `src/lib/searchHash.js`: the words after the # of the address.
- New lasting ids: the Guide's sub-headings and the rows of "Keep your settlements in order" and "Look after your account",
  three parts of Terms (terms-cancel, terms-narration, terms-pdf), the Roadmap's entries (the ledger's own ids).
- Moved, nothing changed in what they draw: the Account's list of parts to `account/accountSections.js`; an institution's
  printed text to `compendium/institutionSearchEntries.js` (`institutionText`).

## Decisions of this lane, for striking

1. When an everyday word has its answer, or something is called just what is typed, a group whose results only mention the
   word shows one of them before "Show all", so that the right place stands near the top ("refund", "ai", "pub").
2. A slip of the finger is forgiven only for a word the site does not have. So "cancel" never brings "counsel".
3. A whole word of the site is not found inside the text's longer words: "pub" does not find every "public".
4. The Founders' Hall and the First Hundred (while its window is open) are listed among the pages; "Create account" and
   "Reset password" too, for a signed-out reader.
5. The parts of the Account are found signed out as well: the press leads to signing in.
6. The line to the Gallery hands the words over after a #. The Gallery's own search then asks the server for them, as it
   does for words typed there; it happens only when the reader presses that line.
7. The page's lines come from the descriptions in `lib/seo.js` where a page has one.
8. The line of a result an everyday word leads to is the first sentence of its part that holds a typed word; of any other
   result, the sentence that holds the most of them.

## New sentences, for the chair's reading

On the page: "Search" / "Search the whole site" / "Search the whole site: hide a secret" / "Pages" / "Guide and About" /
"Compendium" / "Your settlements" / "Terms, Privacy and Roadmap" / "Your account" / "Show all 9" /
"Search the Gallery for (the words)" / "Nothing here matches (the words)." / "Ask Support" /
"Your settlements did not load, so they are not searched." / spoken: "1 result", "9 results", "No results".

The lines of pages that had none:
- Library: "Your saved settlements: open one, or delete it."
- Realm: "The map your settlements share, where time passes." (with the mark)
- Support: "Ask a question, or say what went wrong."
- Sign in: "Sign in with your email address, Google or Discord."
- Create account: "A free account, to save the settlements you forge."
- Reset password: "Get a link by email to choose a new password."
- Account: "Your profile, your plan, your messages and your settings."
- Profile: "Your public name, your picture and your display name."
- AI provider and keys (hidden today): "Your own AI key, for the Surveyor."
- Data and privacy: "Download your work, bring it back, or delete your account."
- Messages: "What other people and SettlementForge write to you."
- Preferences: "The side the bookmark is on, and the email about new features."
- Security: "Your password, your recovery questions and the devices signed in."
- Subscription: "Your plan, your credits and your receipts."
- Support, in the Account: "Your tickets, and the answers to them."

In the Guide, "Look something up": "To search the whole site, press (Search) at the foot of any page."

## What is red and why

Of 563 test files near this change (the walkers, the documents, the copy, the design, the pages, the routes), 61 are red here
and at the start commit alike, by the same test names. None is this lane's. Among them: `tests/build/sitemap.test.js` (the
committed site map is older than the Compendium's list; a fresh one does not hold /search), `appVoice.walker`,
`oneSpelling.walker`, `siteCoherenceRatchet`, `sourceCitationIntegrity.walker`, `poolDominance.walker`.

`npm run verify:dist` is red at its engine files, its worker's size and two data chunks' sizes: the committed engine bundle
is older than its sources at the start commit, and those chunks have the same size to the byte in a build of the start
commit. The first paint is within its budget; the entry grew by about 0.8 kB. For the same reason the browser suite's engine
server does not start from this tree; no case of this lane forges.

Set to the new page, the reason in each: the footer's tests (`landingFooterMigration`, `pricingP9`, `e2e/pinned-footer`), the
grounds (`viewPages.today.json`), the widths (`e2e/page-widths-rule`), the phone's floor census.

## How to run the proof again

- `npx vitest run tests/lib/siteSearchProof.test.js tests/lib/siteSearchIndex.test.js tests/lib/siteSearchMatch.test.js
  tests/lib/siteSearchFreshness.test.js`
- `npx playwright test e2e/site-search.spec.js --trace off` (an engine server must answer on port 5180: run
  `npm run build:edge-shared` in a copy of the tree and `node e2e/support/engineServer.mjs` there).

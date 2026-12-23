# MESSAGES 3: STATE (2026-12-23 12:49 UTC)

NOT ENDED: 667e76747 ended the page as it stood at 11:57 UTC. The page of 12:07 UTC was read at 12:40; its A7 to A10 are in this commit
(the pause, its ticket, the opening words of every ticket; the automatic row in the list of reports is gone). B5, the words of B7 and C follow.
What stands below is of the first page until the last commit writes it anew.

One context ended with a summary between parts A and B; the common page, the seat's page and this file were read again first.

## BUILT
- 677af644e part A, the server: file 263 changed in place, its tests and the lists that read it.
- d178914a9 part B, the pages: writing by public name or account ID, a person's page, a conversation's two lines, the foot, the staff's queue, the reasons, the Guide.
- efda15dcb part C, HELD LINES ALONE: "Private messages" on the Privacy page, with its pins. Every ordered paragraph was compared with the order's own text by a script: letter for letter.
- Part D: the look, below. e2e/private-messages.spec.js holds the road from a person's page to the sent message at 390 and at 1280 (4 cases, green).

## HELD
- tests/security/privateMessages.pglite.test.js: 93 cases. galleryByMakerName.pglite.test.js: 20 cases.
- Ten plants on scratch copies, each red by name: a name that finds whatever the choice; "No one" still open; the wait not asked for a new message; the wait not asked in the conversation; a wait that never ends; no flag; a dismissed flag that keeps its copy; a staff reading open to anyone; "Write a message" offered for everybody; a block not asked.
- Signed out, on the configured client in a browser at 1440 and 390: the press opens the sign-in, and after it the writing page stands with the name found and nothing sent.

## WHAT I SAW (1440 and 390 wide; no state scrolls sideways, every press measured is 44 px or more)
- A person's page: the link under the title, in the form of "Back to the Gallery"; on one's own page none.
- Writing: the hint; the name filled in and the found name in its true spelling under it; nobody found, the line in red and Send pale; mail_wait over Send, the words kept.
- A conversation: one's own wait, the line and no Reply; the other's, the line over Reply.
- The foot: three choices in one row at 1440, two rows at 390, the chosen one black, its line under them; with "No one" the press of "Write a message" says the ordered line.
- The staff's queue at 1440: "Repeated message", and both automatic lines with count and date. At 390 the staff's page shows its figures alone, as before.
- Seen and left: a choice that scrolls under a resting mouse shows its hover ink before its blot is drawn (every choice of the site; a phone has no hover).

## RED AND WHY (none is of this lane; each is red in the same cases on a copy without parts B and C, and the lint files but the last two also on the seat's base)
- tests/lint: oneSpelling (2), contractTestAntiVacuity (1), economyReadModelCoverage (1), negativeAssertionAnchor (1), presumptionClasses (2), sourceCitationIntegrity (2), presumedThings (3), pageClashCensus (1).
- tests/components: doorSites.walker (1: admin/usage/PeopleTab.jsx is in no table), landingFooterMigration (1).
- tests/ui: homeLanding (44: Funnel.homepageView is missing from the test's stand-in), dossierRailLive (3).
- tests/security/staffsDoors.pglite.test.js (1): 262's report_usage is not in its list of bodies that read a role.

## NOT FOUND
- Another page or test that says only reported messages are read. The two sentences found (the Privacy page, its parity test) say both cases now.

## NOT BUILT
- Two sessions at once on a real PostgreSQL: not run. The locks and the one row for a flag are held on the one-connection test database only.

## FOR STRIKING (gaps in the order closed with the smallest thing)
- One who waits hears mail_wait whatever the other person has chosen or done since.
- An automatic row takes the count and the kind of the latest send; dismissed, it lets go of the message's ID too.
- The staff's list prints "Repeated message" with a capital beside the other reasons in small letters; an automatic line's date stands after its sentence.
- The name in the address is kept in the address; the browser's entry holds which screen stands, so loaded again after Cancel the list stands.
- Arrived by the address with "No one" chosen: the line of mail_off, where the lookup found nobody.
- The waiting line stands in place of the lines on who may write; in a blocked conversation neither wait is said.
- Signed out: what follows the sign-in is a new kept intent ('write-message'), let go when the sign-in is closed. A settlement that waits to be saved at the same sign-in goes first, and then the person's page stays.
- One's own page is known by reading one's own public name; until it is read, no link.
- The Guide's two sentences take that file's curled apostrophe (person's).

## TESTS RE-AIMED (each by the order's own words or shapes)
- tests/helpers/mailBox.js, tests/ui/privateMessages.test.jsx, tests/lib/privateMessages.test.js, e2e/private-messages.spec.js: the switch to the three choices; "Account ID" to "Public name or account ID"; the old sentences of nobody found and mail_off to the new.
- tests/components/privacyPolicyParity.test.js, tests/copy/pins/legal-privacy.txt, tests/design/legalLinkInk.test.jsx: the Privacy page's old paragraphs to the new; the text's sum 04bc128f to 4ca79b3b.
- tests/security/galleryByMakerName.pglite.test.js, galleryListsReadATile.pglite.test.js: the read of a person's settlements is taken from 263, one key more (takes_messages).
- tests/lib/operatorMessageExport.test.js, functionGrantClasses, hostedDefaultGrants, profileColumnGrants: the export's who_can_write and 263's functions and column by their new names.
- New: tests/store/writeAfterSignIn.test.js.

## RESUME PLAN
- Nothing is left of the order. A next seat starts from this tip.

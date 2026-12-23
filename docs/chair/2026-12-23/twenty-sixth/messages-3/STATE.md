# MESSAGES 3: STATE (2026-12-23 13:16 UTC)

Contexts that began with a summary: two (between parts A and B of the first page; in part A of the changed page). The seat's page and this file were read again each time.

## BUILT
- 677af644e part A of the page of 11:57 UTC: file 263 changed in place, its tests and the lists that read it.
- d178914a9 part B: writing by public name or account ID, a person's page, a conversation's two lines, the foot, the reasons, the Guide.
- efda15dcb part C, HELD LINES ALONE, superseded in its two cases by 500d8ddcf.
- 667e76747 the end of the page of 11:57 UTC. The page of 12:07 UTC was read at 12:40.
- 7316fd4c7 part A of the changed page, A7 to A10: the key of the same words, the pause and its ticket, a thread's opening words, the comments a pause hides, the export's paused. The first A7 (an automatic row in the list of reports) is gone from the server.
- 2bb568582 B5 and B7: the pause on Messages and under a comment or a reply; the first A7 is gone from the staff's list, both files as on the base.
- 500d8ddcf part C, HELD LINES ALONE: the Privacy page's three paragraphs, the Terms' two places, their pins. Each paragraph compared with the order's own text by a script: letter for letter.
- d5de6c36f after the look: the ticket's number is not broken at its hyphen; the way back stands over the heading.

## HELD
- tests/security: sendingPause.pglite (new, 29 cases), privateMessages.pglite, galleryByMakerName.pglite (20); eighteen more server files that read these tables and functions, green but for the one row below.
- tests/ui, tests/lib, tests/copy, tests/design, tests/components: the sixteen files of these pages, 211 cases, green.
- e2e/private-messages.spec.js: the whole road, and the road from a person's page to the sent message, at 390 and at 1280 (4 cases, green).
- Fourteen plants of the pause on scratch copies, each red by name: a send not refused; a comment not refused; people who answered counted; the last pause forgotten; the copy left in the ticket after its end, after the account is gone, after the writer of what was forwarded is gone; Closed that brings comments back; staff's own hide undone; one's own settlement counted; another ticket that ends the pause; the internal note shown to the person; a thread open to another person; names not taken out of the words. Of the first page's ten plants eight still stand (red before); the two on automatic rows went with them.
- Types 167 of 167, the strict set 1113 of 1113, lint without an error.

## WHAT I SAW (1440 and 390 wide; no state scrolls sideways, every press measured on Messages is 44 px or more)
- A person's page: the link under the title; on one's own page none. Signed out: the press opens the sign-in, after it the writing page with the name found and nothing sent.
- Writing: the hint; the name filled in, the found name in its true spelling under it; nobody found, the line in red and Send pale; mail_wait over Send, the words kept.
- A conversation: one's own wait, the line and no Reply; the other's, the line over Reply.
- The foot: three choices in one row at 1440, two rows at 390, the chosen one black, its line under them; with "No one" the press of "Write a message" says the ordered line.
- The pause on Messages, from the answer of the send that began it: "Sent.", the line, "Open the ticket"; no Reply, no Forward; Report, Mark unread, Archive, Delete and Block stand. On the writing page the line and the press alone. Back from the ticket is the line again.
- The pause under a comment and under a reply: the line in red where a refusal stands, the words kept in the field.
- The ticket in the person's account: its number, its subject, "New", then the opening words in paragraphs with the message and the forwarded one.
- The ticket in the staff's queue at 1440: the same words, then the internal note. At 390 the staff's page shows its figures alone, as before.
- Seen and left: a choice that scrolls under a resting mouse shows its hover ink before its blot is drawn (every choice of the site).

## RED AND WHY (none is of this lane; each is red in the same cases on the seat's base or on a copy without these parts)
- tests/lint: oneSpelling (2), contractTestAntiVacuity (1), economyReadModelCoverage (1), negativeAssertionAnchor (1), presumptionClasses (2), sourceCitationIntegrity (2), presumedThings (3), pageClashCensus (1).
- tests/components: doorSites.walker (1), landingFooterMigration (1). tests/ui: homeLanding (44), dossierRailLive (3), supportQueuePanel (1: the whole admin page does not find "Support Queue").
- tests/security/staffsDoors.pglite.test.js (1): 262's report_usage is not in its list.

## NOT FOUND
- Another page or test that says only reported messages are read.

## NOT BUILT
- An e-mail for the ticket the check opens: the sender of e-mails is in supabase/functions, not this seat's.
- Two sessions at once on a real PostgreSQL: not run. The locks are held on the one-connection test database only.

## FOR STRIKING (gaps in the order closed with the smallest thing)
- "@" and the letters after it leave the words before they are compared, whatever their length.
- A pause keeps who wrote what was forwarded; when that person closes their account the whole copy leaves the ticket, the pause stands.
- A comment hidden by a pause carries the pause's own time, the reason "The same comment many times (automatic)" and no name; hidden or shown by staff since, it is theirs.
- With "No one" chosen and a pause open, the server says mail_off first; the page shows the pause's line.
- The settings and the export name the pause of messages; the pause of comments is told by the refusal alone.
- While paused, the line of one's own wait is not said beside it. The line over Reply about the other's wait stands.
- "Open the ticket" opens Account, Support, where the ticket is in the list; not the ticket itself.
- A send refused by a pause the page did not know of asks for the settings again; what was being written goes with the writing area.
- On the writing page "Back to messages" stands while paused, for Cancel goes with the writing area.
- One who waits hears mail_wait whatever the other person has chosen or done since.
- The name in the address is kept in the address; loaded again after Cancel the list stands. Arrived by it with "No one" chosen: the line of mail_off.
- In a blocked conversation neither wait is said.
- Signed out: what follows the sign-in is a new kept intent ('write-message'), let go when the sign-in is closed; a settlement that waits to be saved goes first.
- One's own page is known by reading one's own public name; until it is read, no link.
- The Guide's two sentences take that file's curled apostrophe.

## TESTS RE-AIMED (each by the order's own words or shapes)
- tests/helpers/mailBox.js, tests/ui/privateMessages.test.jsx, tests/lib/privateMessages.test.js, e2e/private-messages.spec.js: the three choices; the new hint and lines; `paused` in two answers.
- tests/components/privacyPolicyParity.test.js, tests/copy/pins/legal-privacy.txt and legal-terms.txt, tests/design/legalLinkInk.test.jsx: Privacy 04bc128f to 4ca79b3b to a8cb834d; Terms a35a816f to 1058b075.
- tests/security/registerClassesMadeTrue.pglite.test.js (2 cases), tests/ui/accountTickets.test.jsx, tests/ui/supportQueuePanel.test.jsx: a thread begins with the ticket's opening words.
- tests/security/privateMessages.pglite.test.js: the same words many times moved to sendingPause.pglite.test.js.
- tests/security/galleryByMakerName.pglite.test.js, galleryListsReadATile.pglite.test.js: the read of a person's settlements is taken from 263, one key more.
- tests/lib/operatorMessageExport.test.js, functionGrantClasses, hostedDefaultGrants, profileColumnGrants, scripts/ops/migrationRehearsalCore.mjs: 263's functions, table, column and the export by their names.
- New: tests/store/writeAfterSignIn.test.js, tests/security/sendingPause.pglite.test.js.

## RESUME PLAN
- Nothing is left of the order. A next seat starts from this tip.

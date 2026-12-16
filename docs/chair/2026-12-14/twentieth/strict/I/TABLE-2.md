# STRICT I: the Guide against the latest changes, the table (Phase A; STRICT I 1, 2026-12-16)

The chair's order of 10:09 UTC on 2026-12-16, on the owner's word of about 10:07 UTC ("update guide now ... keeping to
[the maker]'s rules with all of our latest changes"). PHASE A: this table alone; NO SOURCE CHANGE. Phase B is built only
on the chair's word, after the merges that hold the controls the new lines name.

Read against the tree of `828f1782537257e76503406fe31445884ffd9e7e` (the seventh merge; the join had not moved past it
at 10:12 UTC) with this lane's own commits upon it, and against the chair's ten changes. Each row: the Guide's line as
it stands (on `c7f1bca4`), what makes it WRONG, MISSING or STALE, the line as it will stand by the first pass's rules
(T-48 3 (h); START-STRICT-PASS C), the control or page it names, and MERGED (printed by `828f1782` today) or COMING
(ruled, not yet printed there). A quoted word marked COMING is built only once its file prints it, so that the guard
(`tests/lint/guideControls.guard.test.js`) stays honest; each such word is listed in part 2.

## Counts

| | rows |
|---|---|
| Rows | 24 |
| WRONG (untrue once the change lands) | 5 (rows 1, 3, 8, 10, 12) |
| STALE (a word the page no longer prints) | 4 (rows 9, 19, 20, 23) |
| MISSING (a task the reader now has and the Guide does not name) | 9 (rows 4, 7, 11, 13, 14, 15, 16, 18, 21) |
| CHECKED, NO CHANGE (named by a change, still true) | 5 (rows 2, 5, 6, 17, 22) |
| NO LINE (a look the Guide does not describe) | 1 (row 24) |
| HELD (of those above) | 6 (rows 12, 13, 14, 15, 18, 23) |
| MERGED / COMING | 9 / 15 |

## Part 1: the rows

| # | Section, line | As it stands | Why | Verdict | As it will stand | Names | Change | State |
|---|---|---|---|---|---|---|---|---|
| 1 | Forge your first settlement, step 1 | Open "Create" and press "Forge a town". Without an account, every settlement is a Town. | signed out, the size control and "Forge a town" leave; the title "Forge a settlement" becomes the one gold button | WRONG | Open "Create" and press "Forge a settlement". Without an account, every settlement is a town. | Create (signed out) | 1 | COMING |
| 2 | step 2 | Signed in, choose any size first, or press "Designer mode" to set the details yourself. | "Forge a {tier}" and "Designer mode" on one row; the line "Set the details yourself." gone | CHECKED, NO CHANGE | (same) | Create (signed in) | 2 | MERGED |
| 3 | step 7 | Press "Save to Library". | the press moves into the bookmark's "Actions", with the word "Save to library" | WRONG | Open "Actions" and press "Save to library". | a settlement's page, its bookmark | 3 | COMING |
| 4 | Read a dossier (a new first line) | (none) | the bookmark beside every settlement's page: "Top", a link to each section, "Actions"; "Top" and "Actions" fold | MISSING | Use the bookmark to go to a section; "Top" returns to the head. | a settlement's page, its bookmark | 3 | MERGED ("Top": `SectionList.jsx`) |
| 5 | Read a dossier, the Notes group, "DM Notes" | Your notes on the settlement. | DM Notes hold up to 100,000 characters and grow with their text | CHECKED, NO CHANGE | (same) | Notes | 8 | COMING |
| 6 | Read a dossier, the Notes group, "AI Notes" | What narration should know about your campaign. | Campaign Context, up to 4,000 characters | CHECKED, NO CHANGE | (same; the field says its own limit: C7, a count kept true by hand is not said twice) | Notes | 8 | COMING |
| 7 | Read a dossier, a new tab row | (none) | the last main tab of a listed settlement's page is "Community": Description, Comments, From the maker | MISSING | Community / On a Gallery settlement: its description, its comments and a word from its maker. | a listed settlement's page | 6 | COMING (the list mirrors the dossier's groups, pinned both ways; built when the tab joins them) |
| 8 | Use the Library and the Gallery, "Share" (its first sentence, ruled 05:49 UTC) | To share a saved settlement, press "Share" on its page. | "Share" moves into the bookmark's "Actions"; once shared, "Edit share" | WRONG | To share a saved settlement, open "Actions" on its page and press "Share". Once it is shared, "Edit share" changes it. | a settlement's page, its bookmark | 3, 7 | COMING |
| 9 | "Gallery listing" | To change a listed settlement or remove it from the Gallery, open "Manage gallery" from its dossier or its gallery page. There you set its cover image, description, tags and visibility. Drop a cover image on its box or choose a file; it is cropped to landscape. | one Share panel; "Edit share" once shared; Summary and Description in place of one description | STALE | To change a shared settlement, open "Actions" and press "Edit share". There you set its cover image, its Summary (up to 160 characters, shown on its card), its Description (up to 4,000, shown under "Community") and its tags. Drop a cover image on its box or choose a file; it is cropped to landscape. | the Share panel | 7 | COMING |
| 10 | "Reports" | On a gallery page or beside a comment, "Report" sends your reason and any notes for review. | on a listed settlement's page "Report" is in "Actions" | WRONG | On a Gallery settlement, open "Actions" and press "Report". Beside a comment, press "Report". It sends your reason and any notes for review. | a listed settlement's page | 6 | COMING |
| 11 | a new row, "Import" | (none) | "Actions" on a listed settlement's page holds "Import" | MISSING | Import / On a Gallery settlement, open "Actions" and press "Import" to copy it into your Library. | a listed settlement's page | 6 | COMING (`GalleryDetail.jsx` prints "Import" today, outside "Actions") |
| 12 | "Share", the panel's sentences (ruled 05:49 UTC: word for word, as the panel prints them) | Public dossiers appear in the gallery. ... A settlement can be listed in the gallery and have an unlisted link at the same time. | a Public or a Private link, one at a time: the last sentence becomes untrue | WRONG, HELD | DRAFT: the new panel's own sentences, word for word, once it prints them; nothing of my own | the Share panel | 7 | COMING |
| 13 | a new row, "Like" | (none) | Like, an outline thumbs-up, the net count only | MISSING, HELD | DRAFT: Like / On a Gallery settlement, open "Actions" and press "Like". | a listed settlement's page | 5, 6 | COMING (`GalleryDetail.jsx` prints "Like" today). HELD only for any line on what the count shows; the draft says none |
| 14 | a new row, "Comments" | (none) | comments sort Top or Newest; one level of replies with @names; the maker pins one; likes on comments; notices in Messages | MISSING, HELD | DRAFT: Comments / Under "Community", sort comments by "Top" or "Newest". Reply to a comment, and write @ and a name to address someone. The maker can pin one comment or reply. Replies and mentions reach you in Messages. | a listed settlement's page; the Account's "Messages" | 6 | COMING. HELD: who is told of a mention says what a page shows of a person |
| 15 | a new row, the maker on a listed page | (none) | the dark bar carries shared, views, and the maker's name and picture when the maker consents | MISSING, HELD | DRAFT: none of my own: a line on what a shared page shows of its maker is the chair's to rule; I offer none | a listed settlement's page | 6 | COMING |
| 16 | a new row, "Readers say" | (none) | the Gallery's phrases that readers vote on | MISSING | Readers say / On a Gallery settlement, the phrases its readers chose most. | the Gallery | 5 | MERGED (`ReadersSay.jsx`); the act a reader takes to vote is to be proved from the code before its words are built |
| 17 | Find each page, "Gallery" | Settlements other DMs have listed. | two across with no boxes; no "Forge your own"; no living-world figure | CHECKED, NO CHANGE | (same) | the Gallery | 5 | MERGED |
| 18 | Read a dossier, the Notes group (a line under its label) | (none) | a shared page shows no Notes tab; a Chronicle tab only when it has entries | MISSING, HELD | DRAFT: Notes are yours alone; a shared page shows none of them. | a settlement's page, shared | 8 | COMING. HELD: what a shared page shows |
| 19 | Manage your account, row label | AI & keys | the Account's tab now prints "AI provider and keys" (STRICT G 1) | STALE | AI provider and keys | the Account | (G) | MERGED (`AccountNav.jsx`) |
| 20 | Manage your account, row label | Redeem a code | the Account prints "Redeem code" (STRICT G 1) | STALE | Redeem code (its line as ruled at row 111 of the first table) | the Account | (G) | MERGED (`en.js` `account.redeemLabel`) |
| 21 | Manage your account, a new row | (none) | model preferences under Data | MISSING | Data and privacy / Choose the AI model narration uses. | the Account, "Data and privacy" | 9 | MERGED (`AccountNav.jsx` "Data and privacy"; `AccountModelPreferenceField.jsx` in `AccountDataPrivacySection.jsx`); its exact words to be read from the field before built |
| 22 | Find each page, "Library" | Your saved settlements. With Cartographer, group them into campaigns, link them as neighbors, edit, rename and export without limit. | the Library's "New settlement" and "Sign in" buttons gone (the Guide names neither) | CHECKED, NO CHANGE | (same) | the Library | 4 | MERGED |
| 23 | Use the Library and the Gallery, "Gallery listing" (its old remedy) | ... or remove it from the Gallery ... | with one Share panel, withdrawing a listing is the panel's act: what it now prints is not yet read | STALE, HELD | DRAFT: the panel's own word for withdrawing, once printed (part of row 9's line when ruled) | the Share panel | 7 | COMING. HELD: what a share shows |
| 24 | Read a dossier, the tab rows' look | (no line) | main tabs in a three-sided box; the chosen sub tab a black blot; Crisis drawn like the rest; Rumors not purple; every button an ink blot; a hover sign | NO LINE | (none: the Guide says nothing of how a part of the screen looks, COMMON 15) | a settlement's page; every page | 3, 10 | MERGED |

## Part 2: the guard's registry, when Phase B is built

Every quoted word below joins `GUIDE_CONTROLS` with the file that prints it, at the build, and only once that file
prints it (the register stays empty: Phase B waits for the merges):

| word | from row | today on `828f1782` |
|---|---|---|
| Forge a settlement (signed out: the hero's) | 1 | printed by the designer form (`GenerateWizard.jsx`) only; the signed-out button not yet |
| Actions (the bookmark's) | 3, 8, 9, 10, 11, 13 | `SectionList.jsx` names it in its notes; to be read at the build |
| Save to library | 3 | not printed (`SaveToLibraryButton.jsx` prints "Save to Library") |
| Edit share | 8, 9 | not printed |
| Community | 7, 9, 14 | not printed |
| Top, Newest (the comments' sort) | 14 | to be read at the build |
| Import, Like, Report (on a listed page's "Actions") | 10, 11, 13 | `GalleryDetail.jsx` prints each today |
| Top (the bookmark's) | 4 | `SectionList.jsx` `TOP_LABEL` |
| Forge a town | (leaves) | leaves the registry with row 1 |
| Manage gallery | (leaves, if row 9 is built) | `ShareToGallery.jsx` |

## Part 3: for the chair

- HELD: rows 12, 13 (only for a count's meaning), 14, 15, 18 and 23. Row 15 carries no draft of mine.
- Row 1 keeps the limit "every settlement is a town" only if the signed-out forge still makes a town once the size
  control leaves that state: to be proved from the code when change 1 lands.
- Row 7: a "Community" row joins the Guide's tab list only when the tab joins the dossier's groups that the list
  mirrors (its pin reads both ways).
- Rows 16 and 21: the words are drafts until the act (a vote; a model's choice) is read from the code.
- Nothing in this table says how anything is protected.

## Part 4: the chair's rulings (message of 10:19 UTC on 2026-12-16)

Phase B builds each row only once the merged tree prints every word it quotes: B1 after the ninth merge (the
Community tab and the signed-out Create), B2 after the share panel's words and the comments' words are ruled and
merged. The chair names each when it lands.

| row | ruling | phase |
|---|---|---|
| 1 | as drafted; the signed-out forge still makes a town | B1 |
| 2, 5, 6, 17, 22, 24 | unchanged | none |
| 3 | as drafted | B1 |
| 4 | Use the bookmark to go to any section. "Top" goes back to the tabs. | B1 |
| 7 | Community / On a Gallery settlement: its description, its comments and more settlements by its maker. | B1 |
| 8 | To share a saved settlement, open "Actions" on its page and press "Share". Once it is shared, press "Edit share" to change it. | B1 |
| 9, 23 | wait for the share panel's own words; the line names no tags. Held draft: To change a shared settlement, open "Actions" and press "Edit share". There you set its cover image, a Summary of up to 160 characters for its card and a Description of up to 4,000 for its Community tab. | B2 |
| 10, 11 | as drafted | B1 |
| 12 | held; the panel's sentences word for word | B2 |
| 13 | as drafted | B1 |
| 14 | the shape approved; its control words wait for the comments' words: Under "Community", sort comments by "Top" or "Newest". Reply to any comment, or type @ and a name to mention someone. The maker can pin one comment. Replies and mentions reach you in Messages. | B2 |
| 15 | no line | none |
| 16 | Readers say / On a Gallery settlement, the phrases its readers picked most. Signed in, you can pick one. (The pick proved from the code first; a difference is a stop.) | B1 |
| 18 | held | none |
| 19, 20, 21 | as drafted; row 21's exact words from the field at the build | B1 |
| (w4) | "Founding settlements" to "Sample settlements": the Guide quotes neither; no row moves | none |

## Part 5: B1 as built on the ninth merge (`6dcff43a`), and the rows the chair's order of 13:03 UTC adds

BUILT: rows 4, 7, 10, 11, 13, 19, 20 and 21, each as part 4 rules it. Row 21's words are the field's own
(`AccountModelPreferenceField.jsx`: the label "AI model", the button "Save"): "Data and privacy / Choose your "AI
model", then press "Save"." ("narration uses" left out: not proved from the field). Row 7 stands as its own group after
the dossier's four, as the page draws it (`OutputContainer.jsx` COMMUNITY_GROUP, apart from TAB_GROUPS).
WAITING, named with the file that will print their words: row 3 ("Save to library": `SaveToLibraryButton.jsx` prints
"Save to Library"; the rail's save line) and row 8 ("Edit share": no file prints it yet; the share panel's lane).
STOPPED, to the chair: row 16. The code differs from the ruled line: a maker cannot pick on their own settlement
(`ReadersSay.jsx`: the picks are offered to a signed-in reader who is not the maker, under "Add yours"); and whether a
reader holds one pick or several is decided by the server's toggle, which I do not read, so "you can pick one" is not
proved. Offered: "Readers say / On a Gallery settlement, the phrases its readers picked most. Signed in, press "Add
yours" to pick." Not built.
Row 1 RE-RULED (13:03 UTC) and moved to B2: Open "Create" and press "Forge a settlement". Without an account, you can
forge one town a day. Built once the signed-out Create prints that limit (the tenth merge).

The Guide searched whole for a line that says or implies more than one forge a day without an account (the order's
point 4): none says it; three touch it, each for the chair's ruling, none built.

| # | Line as it stands | Why | Offered |
|---|---|---|---|
| 25 | No account is needed until you save. (the first section's opening) | read beside step 1 it can read as unbounded forging signed out | KEEP once row 1 lands: step 1 then states the limit, and the line stays true (saving is the first act that needs an account) |
| 26 | Create / Forge a settlement in Basic or Advanced. (Find each page) | "Basic" and "Advanced" are signed in alone; signed out, one town a day | Create / Forge a settlement. Signed in, choose Basic or Advanced. |
| 27 | Forced institutions stay, and excluded ones stay out, when the settlement is forged again. | the designer is signed in alone; no signed-out reroll is implied | KEEP (checked) |

## Part 6: the chair's rulings of 13:15 UTC

B1 at `1b7e966d` accepted. Row 16 RULED and BUILT: "Readers say / On a Gallery settlement, the phrases its readers
picked most. Signed in, press "Add yours" to pick." ("Add yours" joins the guard, printed by `ReadersSay.jsx`). Row 26
RULED and BUILT: "Create / Forge a settlement. Signed in, choose Basic or Advanced." Rows 25 and 27: KEEP. Rows 1 and 25
go with B2 once the tenth merge is in the lane.

## Part 7: the sharing entry for B2 (the chair's message of 13:18 UTC; SHARE MODEL 1's rows 58 to 60)

Ruled word for word, built with B2 only once the merge that carries the share panel's new words is in the lane (the
chair names it); no other word of the entry changes:

| sentence as it stands | as it will stand |
|---|---|
| Public dossiers appear in the gallery. | Public dossiers appear in the Gallery. (held, ruled) |
| Your name and email stay private. | Your email stays private. (held, ruled) |
| An unlisted link is for your players. | A private link is for your players. |
| It stays the same for as long as this settlement exists, and it always shows your latest changes. | It stays the same until you make a new link, and it shows the settlement as it changes. (held, ruled) |
| A settlement can be listed in the gallery and have an unlisted link at the same time. | GONE |

## Part 8: rows 1 and 25 on the tenth merge (`bee38c69`; the chair's messages of 14:42 and 17:43 UTC)

Row 1 BUILT, the Guide's first step, each word from the source the signed-out page reads: Open "Create" and press
"Forge a settlement". Without an account, you get 1 town a day, kept in this browser. ("Forge a settlement" is what the
signed-out title button renders, `t('hero.v2.headline')` in `HomeHero.jsx`; "1" is `DEFAULT_DAILY_FULL_CAP` of
`anonGenCounter.js`, and "town" `hero.v2.townOne`, the sources `hero.ctaSubline` reads.) Row 25 KEPT as ruled: "No
account is needed until you save." The guard's "Forge a town" entry, which checked a template string no page reads any
more, is gone; an entry may name a copy key its file renders, and one pin reds if the step's word and the signed-out
button's word ever differ (plant: the step back to "Forge a town", red 3 of 9, out, sha256 equal).

## Part 9: the page "Create" renamed "Forge" (the owner's ruling; the chair's message of 17:57 UTC)

STRICT L 1's unit (F) renames the page; the Guide's first section is mine. Drafted, NOT BUILT: on this lane's tree the
header still prints "Create" (`src/lib/routes.js`), and a quoted word joins the guard only once its file prints it (the
register's ceiling is 0 and does not rise). Built on the merge that carries STRICT L 1's (F), the chair naming it.

| where | as it stands | as it will stand |
|---|---|---|
| Forge your first settlement, step 1 | Open "Create" and press "Forge a settlement". | Open "Forge" and press "Forge a settlement". |
| Shape a settlement, its first line | Signed in, press "Designer mode" on "Create", then "Advanced". | Signed in, press "Designer mode" on "Forge", then "Advanced". |
| Find each page, the row's label | Create | (follows the header's own label: the row reads it from `NAV`) |
| the guard | "Create" printed by `src/lib/routes.js`; its first-step pin reads `Open "Create"` | "Forge" printed by `src/lib/routes.js`; the pin reads `Open "Forge"` |

The act's words stay: "Forge a settlement", "Forge your first settlement". Point (1) of the same message, the step's
button as the page prints it, stands built at `5860624f` (part 8).

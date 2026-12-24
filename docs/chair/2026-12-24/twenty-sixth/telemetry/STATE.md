# TELEMETRY: STATE

STEP TWO STANDS, every button. Step one is in the base; its own STATE is this file one version earlier.
- The walk: 1280 presses as visitor, signed-in person and reader. 325 were counted as a tool or an ending, 233 more only as a page or
  another event. The pages that changed were walked again: of 807 presses made both times, 202 were counted before and 297 now.
  98 presses count that did not. With them 423 of the 1280 are counted.
- How it was walked: on the built site in its test mode, not in the development build, which was too slow, and against stand-ins for the
  database. Of buttons alike one was pressed; three presses deep; a limit of time for each page, so a few long pages were cut short.
- Laid: comments, shared_page, account, support, page_filter, founding_worlds; new acts of messages, town_page, eyes and gallery;
  the three lists of the Forge form. The two small things of step one are done as ordered.
- Left uncounted: what only opens, folds, scrolls or cancels, a field being typed in, a choice before its Save (the Save counts).
FOR THE PRIVACY POLICY, what an event says now that it did not before: that a person posted, answered, deleted, pinned, liked or reported
  a comment; liked, reported or passed on a shared settlement or picked a phrase for it; copied their own link or chose a cover image;
  changed name, public name, picture, password, recovery questions, sign-in methods, a kind of email (on or off, not which) or the side
  of the bookmarks; copied the account ID; signed out everywhere; asked for the account's deletion or deleted all settlements; wrote to
  Support, opened or answered a ticket; unblocked a person; used a filter or a die; forged from a Founding World; hid or showed a rumour;
  changed the institutions, services or exports of the form; that the highest price is below the usual. Never the words, name or choice.
RED AND WHY: tests/build/engineGenerateBodyCap.test.js (3), as the server's copies are built at the join; green in a copy where they
  were built. The walkers of tests/lint, tests/architecture and tests/design and sectionSearch, goodNamesPrinted and goodsExcludeHolds:
  the same cases as at the base; only sovereigntyLightingContract names three more test files in the estate. claimExclusions and
  pageClashCensus were not run to an end.
FOR YOU TO DECIDE: tests/ui/privateMessages.test.jsx holds a ruling that a refusal, reading, marking and deleting of a message are not
  counted. The order says a refused press is counted as refused. The test stands, so these stay uncounted.

## The table

A dash under "sent" is nothing. "Before" is the base, "now" is this lane.

| Page | Pressed | Sent before | Now, or why it is left |
|---|---|---|---|
| Every page | header and footer links, legal links | page count | left: the page count holds it |
| Every page | Scroll to top or bottom, folds, questions of a list | - | left: only opens or moves |
| Every page | Cancel, Close, Done, Try again, Reload, Show more | - | left: nothing is done, or the thing itself is counted |
| Landing page | the Forge buttons, the opened settlements | landing_funnel_used, gallery.open | as before |
| Sign-in | open, show password, stay signed in | - | left: opens or sets; the way and its ending are counted |
| Sign-in | Sign in | sign_in_way, sign_in | as before |
| Create page | size, culture and the other choices | forge_form.change, once a forge | as before; pressing what is chosen sends nothing |
| Create page | institutions, services, exports: a row, Force, Exclude, Clear | - | forge_form.change with the list as its part, once a forge |
| Create page | Expand all, Collapse all, search in a list, a filter of the list | - | left: only moves the view |
| Create page | Forge your own (Founding Worlds) | forge | founding_worlds.forged too, after the forge |
| Create page | Forge a settlement | forge | as before |
| Forged, not saved | Save signed out | save refused, signed_out | as before |
| Forged, not saved | Export dossier (closed until launch) | - | left: opens a notice |
| Dossier | tabs, sections, eyes, marks, search, bookmark | counted | as before |
| Dossier | Hide or show this rumour | - | eyes.hide, eyes.show, eyes.failed with the part rumour |
| Relationships | the filters, the other settlements | - | page_filter.relationships, page_filter.settlements |
| Economics | the filters of trade | - | page_filter.trade |
| Change pages | Regenerate name, Regenerate population | - | town_page.name_rolled, town_page.people_rolled |
| Change pages | a choice, a tool of the editor, a field | - | left: the Save counts, and says what changed |
| Notes, Versions | open, write, snapshot | counted | as before; yours to look at with the join |
| Sharing | On, Off, title, description before Share | - | left: the Share counts |
| Sharing | Copy link | - | shared_page.maker_copied |
| Sharing | cover image | - | shared_page.cover_set, shared_page.failed |
| Sharing | New link, Stop | sharing | as before; what fails is shared_page.failed |
| Gallery | filter, search, sort, open | gallery | as before |
| Gallery | Clear filters | - | gallery.filter |
| Gallery and shared page | Like, a phrase, Share, Send report | gallery_engagement, which the staff page does not show by act | shared_page.liked, phrase_picked, link_passed, reported, failed |
| Gallery and shared page | Like signed out, "Sign in to add yours" | - | left: opens the sign-in |
| Shared page | "Write to its maker" | page count | left: opens Messages, and the message sent is counted |
| Shared page | Import | gallery.import | as before |
| Comments | Post, Reply, Delete, Pin, Like, Report | gallery_engagement for some | comments.posted, replied, deleted, pinned, unpinned, liked, reported, refused, failed |
| Messages | Send, answer, forward, Block, Report | messages | as before |
| Messages | Unblock | - | messages.unblocked |
| Messages | folders, filters, Find | - | left: only moves the view |
| Messages | read, unread, archive, delete, a refusal | - | left: the ruling named above |
| Account, Profile | name, public name, picture | - | account.name_saved, public_name_saved, picture_saved, picture_removed, refused, failed |
| Account, Security | password, reset link, sign-in methods, questions, Sign out everywhere | sign_out for the last | account, one act for each |
| Account, Messages | Copy the account ID | - | account.id_copied |
| Account, Data | download, import | export, import | as before |
| Account, Data | Delete all settlements, Delete account | - | account.all_settlements_deleted, account.deletion_asked, account.failed |
| Account, Data | the two consents | - | left: a press that says no to counting should not be counted |
| Account, Preferences | emails, side of the bookmarks | - | account.email_on, email_off, bookmarks_side |
| Account, Subscription | Manage subscription, credits | - | left: purchases are closed |
| Account, AI | model, own key | - | left: the AI narration is under development |
| Support | Send, Create ticket, answer a ticket | - | support.message_sent, ticket_opened, ticket_answered, failed |
| Compendium, Guide, Pricing, legal, not found | links, search | page count, compendium_search | as before |

## Notes
- One press of the bookmark on a shared page (Like, Share) sends two events: that the bookmark was used, as every line of it does, and
  what was done, once it is done. Change pages do the same with Save. Neither is a double count within one tool.
- Seen in the tests and not in the walk: pin, like and refusal of a comment, cover image, picture, sign-in methods, recovery questions,
  kinds of email, deletion of the account, tickets, the filter of other settlements. The stand-ins hold nothing to press there.
- The acts of `versions` after a snapshot and the reset and register pages could not be pressed to their end against the stand-ins.
- Not there for the maker of the settlement walked: the compass, the description and the maker's page in Community.
- Found and not touched: in the development build the queue's own list for looking at events (`analyticsQueue.js`) is never filled, as the
  build does not recognize the way the file asks for the development mode. The walk read the queue through a copy where this was cured.
- The first page did not grow: its files hold the same number of bytes as at the base. The lists of the form count
  through a small file of their own in the late part (src/components/generate/formListCount.js).
- The branch is the one of step one. This session may push to that one only; the new name in the order needs no more than a merge.

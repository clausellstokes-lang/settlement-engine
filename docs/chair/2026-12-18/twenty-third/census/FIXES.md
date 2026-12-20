# THE TABLE OF FIXES (CENSUS 2, merge 21)

From the census of the built tip `c8a56b8eba371f1ec128360069815f864297a644` (merge 21 of `lane/fifth-join-2026-12-13`), taken and read by `census.mjs`, `report.mjs` and written here by `fixes.mjs` from `data/`. It PROPOSES by each class's own rule; nothing of the product changes; the chair rules each row. THE OLD TABLE is the merge 17 table at `46e94ce55622` on this lane (286 rows), read by identity: a row is the same row when its class and its "old" cell (component, look, line) are the same.

EVERY ROW HAS ONE STATE. CURED: a row of the old table that the take no longer measures (listed in its own section, counted by class and by who took it). STILL THERE: a row the old table marks TAKEN that the take still measures (listed first in its class). PROPOSED: a new row, or an old NOT NOW row, with its fix by its class's rule. HELD: a row in a file that an open lane has changed (`git diff --name-only c8a56b8eba37...origin/<lane>` after a fetch by name; the lane named). NOT A FIX and NO FIX PROPOSED: each with its reason. OUT (counted, never rows): the legal pages, the money pages, the sign-in, account and purchase messages and the consent line for their WORDS (their look is measured as any page's); the Account AI lines; the town's own words and the catalogue's entries.

THE RULES SINCE CENSUS 1, as `rules.mjs` and this script hold them: (N1) the British spelling for every printed word, a stored word never a row; (N2) the curly form of the marks of writing; (N3) a settlement's page is in for the app's own words, the town's prose out and counted; (N4) a row at 390 alone is marked PHONE'S ALONE and its fix touches the phone's width alone; (N5) every ink blot its own outline, no blot in the bookmark, no straight paper edge, the sign-in pop-up the one geometric place (its boxes NOT A FIX), the dark bar, the chosen tab; (N6) one search field in the dossier (a second one is HELD for SEARCH 2).

THE OPEN LANES, each with the tip read and the count of files it changed against its merge base with merge 21:

| lane | branch | tip | files changed (all, under src) |
|---|---|---|---|
| TOWN HOUSE | `lane/town-house-2026-12-18` | `792a7dd090e4` | 63, 16 under src |
| TOWN PAGES | `lane/town-pages-2026-12-19` | `f55417f99791` | 366, 50 under src |
| TOWN WEIGHT | `lane/town-weight-2026-12-18` | `b958f360e5eb` | 51, 6 under src |
| EDIT TABS 9 | `lane/edit-tabs-2026-12-18` | `cdf4afcb672c` | 13, 1 under src |
| CURES AFTER 19 | `lane/cures-after-2026-12-17` | `c4c88e427278` | 2, 1 under src |
| SEARCH 2 | `lane/search-words-2026-12-19` | `a5c2d6c9e761` | 11, 3 under src |
| SPELLING 3 | `lane/fixes-2-2026-12-19` | `f4eca528257d` | 28, 12 under src |
| FIXES 6 | `lane/fixes-2026-12-19` | `c2c8bc3e75ae` | 42, 13 under src |
| PAPER 8 | `lane/paper-2026-12-19` | `5461a79c3100` | 11, 3 under src |

The three town lanes have not joined merge 21: their changed files are read against their own merge base with it (three dots), so that a file the lane has not changed is not held by it.

## (i) THE FLOORS (R3): ink or size only, to the floor

### The site's own pages: 24 rows

The rule: the strict pass, F 14, and T-49 point 3 (a): a sentence at 14 px or larger, on a page that is read at 16; a small capitals label at 12 or larger; nothing under 12; the quiet ink at 4.5 to 1 or better on its ground. NEW names the size at the floor, and the lightest of the house's inks (#6B5340, #4A3B22, #2C2210, #1B1408) that reaches 4.5 to 1 on the ground measured. The money pages and the legal pages are measured as any page is: their look is in, their words are out.

| row | answers (R3, where) | breaks | old (kind, component, size, ink on ground; example) | new | files | state |
|---|---|---|---|---|---|---|
| i-1 | 6 el.: library-anon@1440, library-empty@1440 | a sentence under 14 | prose, `p`, 12.5 px, #4a3b22 on #fbf5e6; (words not written) | 14 px | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | STILL THERE (taken by FIXES 1) |
| i-2 | 3 el.: screen@1440 | a sentence under 14 | prose, `p`, 12.5 px, #4a3b22 on #fbf5e6; (words not written) | 16 px | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | STILL THERE (taken by FIXES 1) |
| i-3 | 3 el.: screen@390 | a read page's prose under 16 | prose, `p`, 14 px, #4a3b22 on #fbf5e6; (words not written) | 16 px | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | STILL THERE (taken by FIXES 1) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-4 | 2 el.: account-subscription@1440, account-subscription@390 | contrast 2.2 | prose, `div.acct-list__value`, 22 px, #c9a24c on #fbf5e6; "Wanderer" | ink #6b5340 (6.57 to 1) | `src/components/account/AccountSubscriptionSection.jsx` `src/styles/accountSheet.css` | STILL THERE (taken by FIXES 1) |
| i-5 | 2 el.: account-subscription@1440, account-subscription@390 | contrast 3.39 | prose, `div`, 14 px, #9c8068 on #fbf5e6; "No purchases." | ink #6b5340 (6.57 to 1) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | STILL THERE (taken by FIXES 1) |
| i-6 | 2 el.: checkout-success@1440, checkout-success@390 | a sentence under 14 | prose, `p`, 13 px, #4a3b22 on #fbf5e6; "Send support the session ID from your payment rece" | 16 px | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` `src/styles/siteLate.css` | STILL THERE (taken by FIXES 1) |
| i-7 | 2 el.: screen@1440, screen@390 | a read page's prose under 16 | prose, `p`, 14 px, #2c2210 on #fbf5e6; "Save a settlement you forge, or forge your own fro" | 16 px | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | STILL THERE (taken by FIXES 1) |
| i-8 | 1 el.: map@1440 | contrast 2.42 | prose, `div`, 33 px, #c8a23a on #ffffff; "SettlementForge" | ink #6b5340 (7.15 to 1) | (the component's own inline style: its file is found by the component named, before the build) | STILL THERE (taken by FIXES 1) |
| i-9 | 1 el.: map@1440 | contrast 2.42 | prose, `div`, 77 px, #c8a23a on #ffffff; "Map" | ink #6b5340 (7.15 to 1) | (the component's own inline style: its file is found by the component named, before the build) | STILL THERE (taken by FIXES 1) |
| i-10 | 1 el.: map@1440 | contrast 2.42 | prose, `p`, 22 px, #c8a23a on #ffffff; "LOADING ." | ink #6b5340 (7.15 to 1) | (the component's own inline style: its file is found by the component named, before the build) | STILL THERE (taken by FIXES 1) |
| i-11 | 1 el.: map@390 | contrast 2.42 | prose, `div`, 24 px, #c8a23a on #ffffff; "SettlementForge" | ink #6b5340 (7.15 to 1) | (the component's own inline style: its file is found by the component named, before the build) | STILL THERE (taken by FIXES 1) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-12 | 1 el.: map@390 | contrast 2.42 | prose, `div`, 56 px, #c8a23a on #ffffff; "Map" | ink #6b5340 (7.15 to 1) | (the component's own inline style: its file is found by the component named, before the build) | STILL THERE (taken by FIXES 1) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-13 | 1 el.: map@390 | contrast 2.42 | prose, `p`, 16 px, #c8a23a on #ffffff; "LOADING ." | ink #6b5340 (7.15 to 1) | (the component's own inline style: its file is found by the component named, before the build) | STILL THERE (taken by FIXES 1) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-14 | 12 el.: library-anon@1440, library-anon@390, library-empty@1440, library-empty@390 | a sentence under 14 | prose, `span`, 12 px, #6b5340 on #fbf5e6; "village · mountain" | 14 px | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | PROPOSED |
| i-15 | 6 el.: library-chrome@1440, library-chrome@390, library-empty@1440, library-empty@390 +2 | a sentence under 14 | prose, `span[data-testid=quota-label]`, 12 px, #1b1408 on #fbf5e6; "Room for 2 more saved settlements on Wanderer." | 14 px | `src/components/settlements/SaveQuotaMeter.jsx` | PROPOSED |
| i-16 | 6 el.: screen@1440, screen@390 | a sentence under 14 | prose, `span`, 12 px, #6b5340 on #fbf5e6; "village · mountain" | 16 px | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | PROPOSED |
| i-17 | 6 el.: screen@1440, screen@390 | a read page's prose under 16 | prose, `p[data-testid=sample-tags]`, 14 px, #2c2210 on #fbf5e6; "Mountain road · Exhausted timber · Farms and grazi" | 16 px | `src/components/settlements/SampleCard.jsx` | PROPOSED |
| i-18 | 2 el.: account-data@1440, account-data@390 | contrast 1.94 | action, `button`, 13.3 px, #101010 on #e8dcc8; "(no printed words)" | ink #6b5340 (5.28 to 1) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | PROPOSED |
| i-19 | 2 el.: screen@1440, screen@390 | a sentence under 14 | prose, `span[data-testid=quota-label]`, 12 px, #1b1408 on #fbf5e6; "Room for 3 more saved settlements on Wanderer." | 16 px | `src/components/settlements/SaveQuotaMeter.jsx` | PROPOSED |
| i-20 | 1 el.: library-chrome@1440 | under 12; contrast 3.57 | prose, `div`, 11 px, #9c8068 on #fffbf5; "Sent with your account's ID and email address." | 14 px; ink #6b5340 (6.94 to 1) | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | PROPOSED |
| i-21 | 1 el.: library-chrome@390 | contrast 3.57 | prose, `div`, 14 px, #9c8068 on #fffbf5; "Sent with your account's ID and email address." | ink #6b5340 (6.94 to 1) | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-22 | 5 el.: reader-report@1440 | contrast 1.92 | prose, `span`, 14 px, #c0ae8a on #f7f0e4; "population 141" | ink #6b5340 (6.31 to 1) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) |
| i-23 | 1 el.: reader-report@1440 | contrast 1.92 | prose, `span.lk-db__tier`, 14 px, #c0ae8a on #f7f0e4; "Village ·" | ink #6b5340 (6.31 to 1) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) |
| i-24 | 1 el.: reader-report@1440 | contrast 1.72 | prose, `div.lk-db__name`, 18 px, #d9b566 on #f7f0e4; (words not written) | ink #6b5340 (6.31 to 1) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) |

### A settlement's page (N3: in, for the app's own words; the rule above applied; the page keeps its own rows' scale where the chair rules it so): 46 rows

| row | answers (R3, where) | breaks | old (kind, component, size, ink on ground; example) | new | files | state |
|---|---|---|---|---|---|---|
| i-25 | 11 el.: draft-member@1440, draft-search@1440, draft@1440, edit@1440 +7 | a sentence under 14 | prose, `span`, 12 px, #f4ead0 on image; (words not written) | 14 px | `src/components/footer/LegalRibbonRow.jsx` | PROPOSED (again: the old table marked it NOT NOW) |
| i-26 | 10 el.: draft@390, edit@390, reader-party@390, reader-public@390 +1 | a sentence under 14 | prose, `span.lk-comma__item`, 12 px, #6b5340 on #f7f0e4; "Magical" | 14 px | `src/components/organic/Devices.jsx` `src/styles/organicChronicle.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-27 | 4 el.: edit@1440, edit@390, saved@1440, saved@390 | a sentence under 14; contrast 3.25 | prose, `span`, 12 px, #9c8068 on #f7f0e4; (words not written) | 14 px; ink #6b5340 (6.31 to 1) | `src/components/gallery/GalleryDetail.jsx` `src/components/gallery/MakerCommunity.jsx` | PROPOSED |
| i-28 | 3 el.: draft@390, edit@390, saved@390 | a sentence under 14 | state line, `p.lk-notes-count`, 12 px, #435463 on #f7f0e4; "0 / 4000" | 14 px | `src/components/new/tabs/NotesTab.jsx` `src/styles/organicNotes.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-29 | 3 el.: edit@390, reader-public@390, saved@390 | a sentence under 14 | prose, `span.gv-comments__count`, 13.6 px, #6b5340 on #f7f0e4; (words not written) | 14 px | `src/components/gallery/GalleryComments.jsx` `src/components/gallery/galleryVisit.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-30 | 2 el.: draft-search@1440, saved-search@1440 | under 12 | action, `button[data-entity-type=npc]`, 11 px, #1c1409 on #faf8f4; (words not written) | 12 px | `src/components/primitives/EntityLink.jsx` | PROPOSED |
| i-31 | 2 el.: draft-search@1440, saved-search@1440 | under 12 | action, `button[data-entity-type=faction]`, 11 px, #1c1409 on #faf8f4; (words not written) | 12 px | `src/components/primitives/EntityLink.jsx` | PROPOSED |
| i-32 | 2 el.: draft-search@1440, saved-search@1440 | under 12 | action, `button[data-entity-type=institution]`, 11 px, #6b5340 on #faf8f4; (words not written) | 12 px | `src/components/primitives/EntityLink.jsx` | PROPOSED |
| i-33 | 2 el.: edit@390, saved@390 | a sentence under 14 | prose, `span.lk-versions-count`, 12 px, #6b5340 on #f7f0e4; (words not written) | 14 px | `src/components/settlement/VersionsTab.jsx` `src/styles/organicVersions.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-34 | 2 el.: reader-party@1440, reader-party@390 | contrast 3.47 | action, `button.oc-m-press.sf-btn`, 14 px, #9c8068 on #faf8f4; (words not written) | ink #6b5340 (6.74 to 1) | `src/components/PartyLinkView.jsx` | PROPOSED (again: the old table marked it NOT NOW) |
| i-35 | 2 el.: saved-openers@1440 | under 12; contrast 3.57 | prose, `div`, 11 px, #9c8068 on #fffbf5; "This note includes a reference to the settlement y" | 14 px; ink #6b5340 (6.94 to 1) | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | PROPOSED |
| i-36 | 1 el.: saved-openers@390 | a sentence under 14 | hint, `span.lk-pill.lk-pill--running.lk-pill--open`, 12 px, #6b5340 on #f7f0e4; (words not written) | 14 px | `src/components/organic/ActionLine.jsx` `src/components/organic/Devices.jsx` `src/components/organic/samples/look/look-institutions.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-37 | 29 el.: edit@390, reader-party@390, reader-public@390, saved-docked@390 +6 | a sentence under 14; contrast 1.92 | prose, `span`, 12 px, #c0ae8a on #f7f0e4; "Raw" | 14 px; ink #6b5340 (6.31 to 1) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-38 | 23 el.: edit@1440, reader-party@1440, reader-public@1440, saved-openers@1440 +4 | contrast 1.92 | prose, `span`, 14 px, #c0ae8a on #f7f0e4; "Raw" | ink #6b5340 (6.31 to 1) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) |
| i-39 | 22 el.: draft@390, edit@390, reader-party@390, reader-public@390 +1 | a sentence under 14 | prose, `span.lk-word`, 12 px, #8b2e2e on #f7f0e4; "Running" | 14 px | `src/components/edit/DecreeRegistryPage.jsx` `src/components/organic/Devices.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-40 | 20 el.: draft@390, edit@390, reader-party@390, reader-public@390 +1 | a sentence under 14 | prose, `p.lk-entry__line`, 12 px, #6b5340 on #f7f0e4; (words not written) | 14 px | `src/components/new/tabs/CrisisTab.jsx` `src/components/new/tabs/HistoryTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN PAGES, FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-41 | 14 el.: edit@1440, edit@390, saved-docked@390, saved-menu@390 +10 | a sentence under 14 | prose, `span`, 12 px, #6a511f on #f7f0e4; "Saved" | 14 px | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) |
| i-42 | 10 el.: edit@390, reader-party@390, reader-public@390, saved-docked@390 +6 | a sentence under 14; contrast 1.92 | prose, `span.lk-db__tier`, 12 px, #c0ae8a on #f7f0e4; (words not written) | 14 px; ink #6b5340 (6.31 to 1) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-43 | 8 el.: draft-search@1440, draft-search@390, saved-search@1440, saved-search@390 | a sentence under 14; contrast 3.47 | prose, `span`, 12 px, #9c8068 on #faf8f4; "Religious" | 14 px; ink #6b5340 (6.74 to 1) | `src/components/new/tabs/InstitutionsTab.jsx` | HELD (TOWN PAGES) |
| i-44 | 8 el.: edit@1440, reader-party@1440, reader-public@1440, saved-openers@1440 +4 | contrast 1.92 | prose, `span.lk-db__tier`, 14 px, #c0ae8a on #f7f0e4; (words not written) | ink #6b5340 (6.31 to 1) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) |
| i-45 | 8 el.: edit@390, saved-docked@390, saved-menu@390, saved-openers@390 +4 | contrast 1.72 | action, `span`, 16.1 px, #d9b566 on #f7f0e4; (words not written) | ink #6b5340 (6.31 to 1) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-46 | 7 el.: draft@390, edit@390, reader-party@390, reader-public@390 +1 | a sentence under 14 | prose, `span.lk-history-era`, 12 px, #6b5340 on #f7f0e4; "Recent" | 14 px | `src/components/new/tabs/HistoryTab.jsx` `src/components/organic/samples/look/LookHistory.jsx` `src/components/organic/samples/look/look-history.css` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-47 | 6 el.: edit@1440, saved-openers@1440, saved-search-none@1440, saved-search@1440 +2 | contrast 1.72 | action, `span`, 18 px, #d9b566 on #f7f0e4; (words not written) | ink #6b5340 (6.31 to 1) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) |
| i-48 | 5 el.: draft@390, edit@390, reader-party@390, reader-public@390 +1 | a sentence under 14 | prose, `div.lk-entry__key`, 12 px, #6b5340 on #f7f0e4; (words not written) | 14 px | `src/components/new/tabs/HistoryTab.jsx` `src/components/organic/Devices.jsx` `src/components/organic/samples/look/look-history.css` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-49 | 4 el.: draft-search@1440, draft-search@390, saved-search@1440, saved-search@390 | a sentence under 14 | prose, `span`, 13 px, #1c1409 on #faf8f4; (words not written) | 14 px | `src/components/new/tabs/InstitutionsTab.jsx` | HELD (TOWN PAGES) |
| i-50 | 4 el.: draft-search@1440, draft-search@390, saved-search@1440, saved-search@390 | a sentence under 14; contrast 3.47 | prose, `div[data-testid=npc-role]`, 12 px, #9c8068 on #faf8f4; (words not written) | 14 px; ink #6b5340 (6.74 to 1) | `src/components/new/npcComponents.jsx` | HELD (TOWN PAGES) |
| i-51 | 3 el.: draft-member@1440, draft-search@1440, draft@1440 | contrast 1.72 | prose, `div`, 18 px, #d9b566 on #f7f0e4; (words not written) | ink #6b5340 (6.31 to 1) | `src/components/OutputContainer.jsx` `src/components/generate/WizardOutputToolbar.jsx` | HELD (TOWN PAGES, SPELLING 3, FIXES 6) |
| i-52 | 3 el.: draft-member@1440, draft-search@1440, draft@1440 | contrast 1.92 | prose, `div`, 14 px, #c0ae8a on #f7f0e4; (words not written) | ink #6b5340 (6.31 to 1) | `src/components/OutputContainer.jsx` `src/components/generate/WizardOutputToolbar.jsx` | HELD (TOWN PAGES, SPELLING 3, FIXES 6) |
| i-53 | 3 el.: draft-member@390, draft-search@390, draft@390 | contrast 1.72 | prose, `div`, 16.1 px, #d9b566 on #f7f0e4; (words not written) | ink #6b5340 (6.31 to 1) | `src/components/OutputContainer.jsx` `src/components/generate/WizardOutputToolbar.jsx` | HELD (TOWN PAGES, SPELLING 3, FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-54 | 3 el.: draft-member@390, draft-search@390, draft@390 | a sentence under 14; contrast 1.92 | prose, `div`, 12 px, #c0ae8a on #f7f0e4; (words not written) | 14 px; ink #6b5340 (6.31 to 1) | `src/components/OutputContainer.jsx` `src/components/generate/WizardOutputToolbar.jsx` | HELD (TOWN PAGES, SPELLING 3, FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-55 | 3 el.: draft@390, reader-party@390, reader-public@390 | a sentence under 14 | prose, `span`, 12 px, #2c2210 on #f7f0e4; (words not written) | 14 px | `src/components/new/tabs/HistoryTab.jsx` `src/styles/organicHistory.css` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-56 | 3 el.: draft@390, edit@390, saved@390 | a sentence under 14 | prose, `span.lk-history-open`, 12 px, #1b1408 on #f7f0e4; (words not written) | 14 px | `src/components/new/tabs/HistoryTab.jsx` `src/styles/organicHistory.css` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-57 | 3 el.: draft@1440 | contrast 3.62 | action, `button[data-entity-type=faction]`, 18 px, #a0762a on #f7f0e4; "Military/Guard" | ink #6b5340 (6.31 to 1) | `src/components/dossier/NameOnlyCard.jsx` `src/components/new/tabs/DefenseTab.jsx` `src/styles/organicDevices.css` | HELD (FIXES 6) |
| i-58 | 3 el.: draft@390 | contrast 3.62 | action, `button[data-entity-type=faction]`, 16.1 px, #a0762a on #f7f0e4; "Military/Guard" | ink #6b5340 (6.31 to 1) | `src/components/dossier/NameOnlyCard.jsx` `src/components/new/tabs/DefenseTab.jsx` `src/styles/organicDevices.css` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-59 | 2 el.: draft-search@1440, saved-search@1440 | under 12 | prose, `p[data-testid=institution-desc]`, 11 px, #6b5340 on #faf8f4; (words not written) | 14 px | `src/components/new/tabs/InstitutionsTab.jsx` | HELD (TOWN PAGES) |
| i-60 | 2 el.: draft-search@1440, saved-search@1440 | under 12 | prose, `span`, 11 px, #6b5340 on #faf8f4; (words not written) | 14 px | `src/components/new/tabs/InstitutionsTab.jsx` | HELD (TOWN PAGES) |
| i-61 | 2 el.: draft-search@1440, draft-search@390 | a sentence under 14 | prose, `span[data-entity-type=service]`, 12.5 px, #4a3b22 on #faf8f4; (words not written) | 14 px | `src/components/new/tabs/InstitutionsTab.jsx` | HELD (TOWN PAGES) |
| i-62 | 2 el.: reader-party@1440, reader-public@1440 | contrast 1.72 | prose, `div.lk-db__name`, 18 px, #d9b566 on #f7f0e4; (words not written) | ink #6b5340 (6.31 to 1) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) |
| i-63 | 2 el.: reader-party@390, reader-public@390 | contrast 1.72 | prose, `div.lk-db__name`, 16.1 px, #d9b566 on #f7f0e4; (words not written) | ink #6b5340 (6.31 to 1) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-64 | 1 el.: draft-search@1440 | under 12 | prose, `div[data-testid=institution-face]`, 11 px, #6b5340 on #faf8f4; (words not written) | 14 px | `src/components/new/tabs/InstitutionsTab.jsx` | HELD (TOWN PAGES) |
| i-65 | 1 el.: draft-search@1440 | under 12 | prose, `div`, 11 px, #6b5340 on #faf8f4; (words not written) | 14 px | `src/components/new/npcComponents.jsx` | HELD (TOWN PAGES) |
| i-66 | 1 el.: draft@390 | a sentence under 14 | prose, `span.lk-account__name`, 12 px, #8b2e2e on #f7f0e4; (words not written) | 14 px | `src/components/organic/Devices.jsx` `src/styles/organicDevices.css` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-67 | 1 el.: reader-public@1440 | contrast 1.92 | prose, `span.lk-db__dot`, 14 px, #c0ae8a on #f7f0e4; (words not written) | ink #6b5340 (6.31 to 1) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) |
| i-68 | 1 el.: reader-public@390 | a sentence under 14; contrast 1.92 | prose, `span.lk-db__dot`, 12 px, #c0ae8a on #f7f0e4; (words not written) | 14 px; ink #6b5340 (6.31 to 1) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-69 | 1 el.: saved-openers@390 | contrast 3.25 | prose, `div`, 16 px, #9c8068 on #f7f0e4; "Loading..." | ink #6b5340 (6.31 to 1) | `src/components/SettlementDetail.jsx` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-70 | 1 el.: saved-search@1440 | under 12 | prose, `span[data-testid=institution-face-label]`, 11 px, #6b5340 on #faf8f4; (words not written) | 14 px | `src/components/new/tabs/InstitutionsTab.jsx` | HELD (TOWN PAGES) |

### CURED in class (i): 47 rows of the old table that the take no longer measures

Taken by FIXES 1: 29; by FIXES 2: 0; marked otherwise in the old table (HELD, NOT NOW) and gone with a merge or a lane: 18. Proved by reading the page's own element: 32; by the row's absence alone: 15. NOT COUNTED AS CURED: 21 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): i-4 (FIXES 1), i-5 (FIXES 1), i-12 (FIXES 1), i-14 (FIXES 1), i-15 (FIXES 1), i-22 (FIXES 1), i-26 (FIXES 1), i-30 (FIXES 1), i-33 (FIXES 1), i-44 (FIXES 1), i-59 (FIXES 1), i-72 (other), i-73 (other), i-75 (other), i-79 (other).

THREE PROVED (the page's own element read in this take, not the row's absence): i-3, i-16, i-17.

| old row | taken by | proof: the page's own element, read now |
|---|---|---|
| i-3 | FIXES 1 | about@1440, `button` "About": was 14 px #c9a24c on #f1e7d2; the element now reads 14 px #2c2210 on #f7f0e4 (13.8:1) |
| i-16 | FIXES 1 | forge-anon-cap@1440, `li` "· Forge any size, from thorpe ": was 11 px #4a3b22 on #fbf5e6; the element now reads 14 px #4a3b22 on #fbf5e6 (9.95:1) |
| i-17 | FIXES 1 | library-anon@1440, `div` "Samples": was 12 px #9c8068 on #fbf5e6; the element now reads 12 px #6b5340 on #fbf5e6 (6.57:1) |

## (ii) ONE WORD FOR ONE THING (R1 a and b)

### One word for one thing (R1 a and b), by the one list (T-49 point 4): 10 rows

Each hit of a word T-49 point 4 puts out, read in its place. Where the word names another thing than the one the list rules (the seat of power is not a Founder's chair; the campaign's world is not the settlement), the row says NOT THE LIST'S THING and proposes nothing.

| row | answers (R1, where) | breaks | old | new | files | state |
|---|---|---|---|---|---|---|
| ii-1 | edit@1440, saved@1440 (a settlement's page, Summary) | T-49 point 4 (a): the act is "Forge"; out: "Generation" | Generation receipt: coherent | Forge receipt: coherent | `src/components/settlement/versionsView.js` `src/domain/trace.js` | PROPOSED (again: the old table marked it NOT NOW) |
| ii-2 | guide@1440 and @390 (the Guide, a step naming a control) | T-49 point 4 (e): "Canonize" (out: "Mark Canon"); T-49 point 3 (j) | "Mark Canon" (in the Guide, and on Edit mode's control of the bookmark) | "Canonize", on the control and in the Guide, moved together | `src/copy/en.js` | NO FIX PROPOSED (the chair's ruling of 12:59 UTC on 2026-12-19: the control is hidden and its Guide step waits with it) |
| ii-3 | draft, edit, reader-party, reader-public (Systems, Power: "The seat", "Could contest the seat") | T-49 point 4 (c) | The seat: / The seat and its contenders / Could contest the seat | NOT THE LIST'S THING: the seat of power of a town, not a Founder's chair. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
| ii-4 | compendium-institutions, compendium-magic-and-religion ("seat of government", "settlement seats") | T-49 point 4 (c) | seat of government / settlement seats | NOT THE LIST'S THING: a seat of government and a god's seats. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
| ii-5 | every settlement's page (the group of tabs "World") | T-49 point 4 (b) | World (a group of tabs) | NOT THE LIST'S THING: names a group of tabs, not the settlement. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
| ii-6 | forge-basic (the field "Magic in the world?") | T-49 point 4 (b) | Magic in the world? | NOT THE LIST'S THING: the campaign's world. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
| ii-7 | compendium, compendium-living-world, guide ("The world", "Living world") | T-49 point 4 (b) | The world / Living world | NOT THE LIST'S THING: the region the settlement lives in, and a Compendium section's name. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
| ii-8 | about@1440 and @390 ("A canvas to build on and a world to explore") | T-49 point 4 (b) | A canvas to build on and a world to explore | NOT THE LIST'S THING: the campaign's world. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
| ii-9 | about@1440 and @390 ("they guarantee none") | T-49 point 4 (f) | The five priorities make an institution more or less likely; they guarantee none. | NOT THE LIST'S THING: a plain verb. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
| ii-10 | edit, saved, sharing (the editing page's tool "Clear formatting") | T-49 point 4 (b) | Clear formatting | NOT THE LIST'S THING: a tool of the text, not a draft. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |

### CURED in class (ii): 0 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; marked otherwise in the old table (HELD, NOT NOW) and gone with a merge or a lane: 0. Proved by reading the page's own element: 0; by the row's absence alone: 0. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): none.

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (iii) ONE CASE PER KIND (R1 c, R4 a), and every spoken name that does not begin with its printed words

### Title Case in a kind that is sentence case: 18 rows

The rule: T-48 point 2 (a) and T-49 point 3 (c): sentence case on every heading and control; a small capitals label stays a label. NEW is the line in sentence case, the site's own names kept in capitals (Forge, Library, Gallery, Realm, Compendium, Chronicle, Surveyor, Wanderer, Cartographer, Founder, the DM, NPC, AI, SettlementForge, Pantheon, Pulse) and a name of the catalogue kept as the catalogue writes it.

| row | answers (R4 a, where) | breaks | old | new | files | state |
|---|---|---|---|---|---|---|
| iii-1 | action: map@1440, map@390 | T-48 2 (a) | Exit Customization | Exit customization | (the component's own inline style: its file is found by the component named, before the build) | STILL THERE (taken by FIXES 2) |
| iii-2 | action: not-found@1440, not-found@390 | T-48 2 (a) | Go to Home | Go to home | `src/components/AccountPage.jsx` `src/components/AuthModal.jsx` `src/components/gallery/galleryVisit.css` | STILL THERE (taken by FIXES 2) |
| iii-3 | heading, link: first-hundred@1440, first-hundred@390, founders@1440, founders@390 | T-48 2 (a) | The First Hundred | The first hundred | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` `src/styles/siteLate.css` | STILL THERE (taken by FIXES 2) |
| iii-4 | heading: founders@1440, founders@390 | T-48 2 (a) | The Founders’ Covenant | The founders’ covenant | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` `src/styles/siteLate.css` | STILL THERE (taken by FIXES 2) |
| iii-5 | heading: founders@1440, founders@390 | T-48 2 (a) | The Founders’ Hall | The founders’ hall | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` `src/styles/siteLate.css` | STILL THERE (taken by FIXES 2) |
| iii-6 | heading: compendium-entry@1440, compendium-entry@390, compendium-powers@1440, compendium-powers@390 | T-48 2 (a) | Criminal Capture | Criminal capture | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumRoll.jsx` | PROPOSED |
| iii-7 | heading: compendium-magic-and-religion@1440, compendium-magic-and-religion@390 | T-48 2 (a) | Magic Legality | Magic legality | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumRoll.jsx` | PROPOSED |
| iii-8 | heading: compendium-magic-and-religion@1440, compendium-magic-and-religion@390 | T-48 2 (a) | Magic Level | Magic level | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumRoll.jsx` | PROPOSED |
| iii-9 | heading: compendium-entry@1440, compendium-entry@390, compendium-powers@1440, compendium-powers@390 | T-48 2 (a) | Public Legitimacy | Public legitimacy | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumRoll.jsx` | PROPOSED |
| iii-10 | section link: draft@1440, draft@390, edit@1440, edit@390 +6 | T-48 2 (a) | Rumours & News | Rumours & news | `src/components/organic/Devices.jsx` `src/components/gallery/galleryVisit.css` | PROPOSED |
| iii-11 | action: draft@1440, draft@390 | T-48 2 (a) | Beasts & Monsters · Adequate | Beasts & monsters · adequate | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN PAGES) |
| iii-12 | action: edit@1440, edit@390, reader-party@1440, reader-party@390 +4 | T-48 2 (a) | Beasts & Monsters · Critical | Beasts & monsters · critical | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN PAGES) |
| iii-13 | action: draft@1440, draft@390 | T-48 2 (a) | Disasters & Famine · Adequate | Disasters & famine · adequate | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN PAGES) |
| iii-14 | action: edit@1440, edit@390, reader-party@1440, reader-party@390 +4 | T-48 2 (a) | Disasters & Famine · Weak | Disasters & famine · weak | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN PAGES) |
| iii-15 | action: reader-party@1440, reader-party@390, reader-public@1440, reader-public@390 | T-48 2 (a) | Economic Survival · Weak | Economic survival · weak | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN PAGES) |
| iii-16 | action: reader-party@1440, reader-party@390, reader-public@1440, reader-public@390 | T-48 2 (a) | Internal Security · Critical | Internal security · critical | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN PAGES) |
| iii-17 | action: draft@1440, draft@390 | T-48 2 (a) | Invasion & War · Adequate | Invasion & war · adequate | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN PAGES) |
| iii-18 | action: reader-party@1440, reader-party@390, reader-public@1440, reader-public@390 | T-48 2 (a) | Invasion & War · Weak | Invasion & war · weak | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN PAGES) |

### About's machinery words (the chair, 12:59 UTC on 2026-12-19: they join (iii)): 1 rows

| row | answers (point 4, where) | breaks | old | new | files | state |
|---|---|---|---|---|---|---|
| iii-19 | about@1440 and @390 | the strict pass C 8 | State, never fate | no new words are the census's | `src/components/organic/HouseColophon.jsx` `src/styles/aboutPage.css` | NO FIX PROPOSED (the word is the colophon's motto, not the store's: is it a word of the pass? the chair rules) |

### Spoken names that do not begin with their printed words: 23 rows

NEW begins the spoken name with the printed words, as printed, and keeps what the old name added. Where the old spoken name holds the printed words in another case, the case is the printed one.

| row | answers (R1 c, where) | breaks | old (printed / spoken) | new spoken name | files | state |
|---|---|---|---|---|---|---|
| iii-20 | forge-basic@1440, forge-basic@390 | T-48 2 (a) | Forge / Back to Forge | Forge, Back to | `src/components/AccountPage.jsx` `src/components/AuthModal.jsx` `src/components/gallery/galleryVisit.css` | STILL THERE (taken by FIXES 2) |
| iii-21 | reader-public@1440, reader-report@1440 | T-48 2 (a) | Like / Sign in to like (0 likes) | Like, Sign in to (0 likes) | `src/components/organic/ActionLine.jsx` `src/components/gallery/galleryVisit.css` | PROPOSED |
| iii-22 | draft@1440, draft@390 | T-48 2 (a) | Military/Guard / Go to Military/Guard | Military/Guard, Go to | `src/components/new/tabs/PlotHooksTab.jsx` `src/styles/organicPlotHooks.css` | PROPOSED (again: the old table marked it NOT NOW) |
| iii-23 | reader-party@1440, reader-party@390, reader-public@1440, reader-public@390 | T-48 2 (a) | Contested / Coup risk: Contested | Contested, Coup risk: | `src/components/new/tabs/PowerTab.jsx` `src/styles/organicPowerRegister.css` | HELD (TOWN PAGES) |
| iii-24 | draft@1440, draft@390 | T-48 2 (a) | Inns / Go to Inns | Inns, Go to | `src/components/new/tabs/NPCsTab.jsx` `src/components/organic/samples/look/LookPeople.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN PAGES, FIXES 6) |
| iii-25 | draft@1440, draft@390 | T-48 2 (a) | Mine / Go to Mine | Mine, Go to | `src/components/new/tabs/NPCsTab.jsx` `src/components/organic/samples/look/LookPeople.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN PAGES, FIXES 6) |
| iii-26 | edit@1440, edit@390 | T-48 2 (a) | Aa / Lora | (none by the rule) | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-27 | edit@1440, edit@390 | T-48 2 (a) | Aa / Nunito | (none by the rule) | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-28 | edit@1440, edit@390 | T-48 2 (a) | A / Body | (none by the rule) | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-29 | edit@1440, edit@390 | T-48 2 (a) | A / Large | A, Lrge | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-30 | edit@1440, edit@390 | T-48 2 (a) | A / Small | A, Smll | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-31 | edit@1440, edit@390, saved@1440, saved@390 +2 | T-48 2 (a) | Gallery title Left blank, it takes the settlement’s name. / Gallery title | (none by the rule) | `src/components/gallery/MakerSharing.jsx` `src/components/gallery/makerSharing.css` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-32 | palette@1440, palette@390 | T-48 2 (a) | Go to a page, a settlement or an NPC… / Go to a page, a settlement or an NPC | (none by the rule) | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-33 | account-ai@1440, account-ai@390 | T-48 2 (a) | No cap / Daily cost estimate ($) | (none by the rule) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-34 | account-ai@1440, account-ai@390 | T-48 2 (a) | No cap / Daily tokens | (none by the rule) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-35 | account-ai@1440, account-ai@390 | T-48 2 (a) | No cap / Weekly cost estimate ($) | (none by the rule) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-36 | account-ai@1440, account-ai@390 | T-48 2 (a) | No cap / Weekly tokens | (none by the rule) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-37 | account-menu@1440, account-menu@390, library-chrome@1440, library-chrome@390 +2 | T-48 2 (a) | Plan & credits 0 credits / Plan & credits, 0 credits left | (none by the rule) | `src/components/AccountMenu.jsx` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-38 | forge-basic@1440, forge-basic@390 | T-48 2 (a) | Random name / Name | (none by the rule) | `src/components/generate/CharacterPresetCard.jsx` `src/components/generate/LayeredConfigurationPanel.jsx` `src/styles/createForms.css` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-39 | draft@1440, edit@1440, reader-party@1440, reader-public@1440 +1 | T-48 2 (a) | Search services, "healing", "horse", "fence", "wizard"… / Search services | (none by the rule) | `src/components/dossier/DossierSearchBar.jsx` `src/components/new/tabs/NPCsTab.jsx` `src/styles/organicChrome.css` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-40 | draft@390, edit@390, reader-party@390, reader-public@390 +1 | T-48 2 (a) | Search services, "healing", "horse"… / Search services | (none by the rule) | `src/components/dossier/DossierSearchBar.jsx` `src/components/new/tabs/NPCsTab.jsx` `src/styles/organicChrome.css` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-41 | edit@1440, edit@390, saved-search@1440, saved-search@390 +2 | T-48 2 (a) | Temple / Go to House of worship | (none by the rule) | `src/components/new/tabs/NPCsTab.jsx` `src/components/organic/samples/look/LookPeople.jsx` `src/components/organic/samples/look/look-people.css` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |
| iii-42 | library-chrome@1440, library-chrome@390, library@1440, library@390 | T-48 2 (a) | Vulnerable ? / Vulnerable, what is “Vulnerable”? | (none by the rule) | `src/components/settlements/HealthPip.jsx` | NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules) |

### CURED in class (iii): 18 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 17; marked otherwise in the old table (HELD, NOT NOW) and gone with a merge or a lane: 1. Proved by reading the page's own element: 14; by the row's absence alone: 4. NOT COUNTED AS CURED: 7 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): iii-22 (other), iii-24 (FIXES 2), iii-61 (FIXES 2), iii-64 (FIXES 2).

THREE PROVED (the page's own element read in this take, not the row's absence): iii-1, iii-4, iii-10.

| old row | taken by | proof: the page's own element, read now |
|---|---|---|
| iii-1 | FIXES 2 | palette@1440: was "About Page", now reads "About page" |
| iii-4 | FIXES 2 | palette@1440: was "Compendium Page", now reads "Compendium page" |
| iii-10 | FIXES 2 | palette@1440: was "Forge Page", now reads "Forge page" |

## (iv) THE MARKS (R4): the stops, the ellipsis, THE CURLY FORM (N2), THE BRITISH SPELLING (N1)

### A full stop on a label or an action: 0 rows

The rule: T-48 point 3 (a) and T-49 point 3: a control names its act; a label is the name of a thing; neither ends in a stop.

(none in this take)

### A colon after a label: 30 rows

The rule: a label is the name of a thing (T-49 point 3, the strict pass C 8); the colon is the mark that says a label again. FOR STRIKING: where a label stands in a table row beside its value, the colon may be the chair's to keep; every such row is listed.

| row | answers (R4, where) | old | new | files | state |
|---|---|---|---|---|---|
| iv-1 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Access: | Access | `src/components/new/tabs/dailyLifeView.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-2 | label: draft@1440, draft@390, edit@1440, edit@390 +2 | Criminal opportunity: | Criminal opportunity | `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` `src/domain/compendium/generated/compendiumData.generated.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-3 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Culture: | Culture | `src/components/map/PlacementDetailCard.jsx` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-4 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Defence readiness: | Defence readiness | `src/components/dossier/EngineSections.jsx` `src/components/new/tabs/SubstrateTab.jsx` | PROPOSED |
| iv-5 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Economic capacity: | Economic capacity | `src/components/dossier/EngineSections.jsx` `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-6 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Food: | Food | `src/components/new/tabs/SubstrateTab.jsx` `src/components/new/tabs/dailyLifeView.js` `src/data/supplyGoods.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-7 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Healing capacity: | Healing capacity | `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` `src/domain/compendium/generated/compendiumData.generated.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-8 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Infrastructure condition: | Infrastructure condition | `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` `src/domain/compendium/generated/compendiumData.generated.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-9 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Institutional control: | Institutional control | `src/components/new/tabs/magicView.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-10 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Labour capacity: | Labour capacity | `src/components/new/tabs/SubstrateTab.jsx` | PROPOSED |
| iv-11 | label: draft@1440, draft@390, edit@1440, edit@390 +2 | Law & order: | Law & order | `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` `src/domain/compendium/generated/compendiumData.generated.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-12 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Legality: | Legality | `src/components/new/tabs/magicView.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-13 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Magical stability: | Magical stability | `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` `src/domain/coherence/magicWordsFindings.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-14 | label: draft-member@1440, draft-member@390, draft@1440, draft@390 +13 | Prosperity: | Prosperity | `src/components/admin/AdminTrendsPanel.jsx` `src/components/gallery/GallerySidebar.jsx` `src/components/map/HeraldGazetteer.jsx` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-15 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Religious acceptance: | Religious acceptance | `src/components/new/tabs/magicView.js` `src/domain/facts/heresyStance.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-16 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Risk: | Risk | `src/components/new/tabs/magicView.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-17 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Ruling authority: | Ruling authority | `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` `src/domain/compendium/generated/compendiumData.generated.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-18 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Service cost: | Service cost | `src/components/new/tabs/magicView.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-19 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Strength of the powers: | Strength of the powers | `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` `src/domain/compendium/generated/compendiumData.generated.js` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-20 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Terrain: | Terrain | `src/components/map/PlacementDetailCard.jsx` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-21 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Trade: | Trade | `src/components/map/HeraldCommandBody.jsx` `src/components/map/RealmInspector.jsx` `src/components/map/SimulationRulesAxes.jsx` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-22 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Availability: | Availability | `src/components/new/NpcLifecycleControls.jsx` `src/components/new/tabs/magicView.js` | HELD (TOWN PAGES) |
| iv-23 | label: draft-member@1440, draft-member@390, draft@1440, draft@390 +13 | Defense: | Defense | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/new/SummaryTab.jsx` | HELD (TOWN PAGES, SPELLING 3, FIXES 6) |
| iv-24 | label: draft-member@1440, draft-member@390, draft@1440, draft@390 +13 | Monster Defence: | Monster Defence | `src/components/new/tabs/OverviewTab.jsx` | HELD (TOWN PAGES, SPELLING 3, FIXES 6) |
| iv-25 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Origin: | Origin | `src/domain/coherence/pageCensusFindings.js` `src/domain/worldPulse/eventProse.js` `src/generators/narrative/foundingRowAdmits.js` | HELD (SPELLING 3) |
| iv-26 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Outputs: | Outputs | `src/components/new/tabs/EconomicsTab.jsx` `src/components/organic/Devices.jsx` `src/components/organic/samples/look/LookEconomics.jsx` | HELD (TOWN PAGES) |
| iv-27 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Public legitimacy: | Public legitimacy | `src/components/new/tabs/PowerTab.jsx` `src/components/new/tabs/SubstrateTab.jsx` `src/components/new/labelLadder.js` | HELD (TOWN PAGES) |
| iv-28 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | Stability: | Stability | `src/components/new/tabs/PowerTab.jsx` `src/foundry/journalPages.js` `src/lib/shareImage.js` | HELD (TOWN PAGES) |
| iv-29 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | The power: | The power | `src/components/new/tabs/PowerTab.jsx` | HELD (TOWN PAGES) |
| iv-30 | label: draft@1440, draft@390, edit@1440, edit@390 +6 | The seat: | The seat | `src/components/new/tabs/PowerTab.jsx` `src/domain/dossier/powerStrata.js` `src/domain/worldPulse/informationReceiptPools.js` | HELD (TOWN PAGES) |

### The ellipsis in its other form: 2 rows

The ellipsis: three dots in 7 rows, the mark in 18 rows. ONE FORM, the more common (the mark), FOR STRIKING.

| row | answers (R4, where) | old | new | files | state |
|---|---|---|---|---|---|
| iv-31 | field placeholder: draft@1440, draft@390, edit@1440, edit@390 +2 | How does this settlement fit your campaign? e.g. an orc warband hold with a militarized culture; the baron her | How does this settlement fit your campaign? e.g. an orc warband hold with a militarized culture; the baron her | `src/components/new/tabs/NotesTab.jsx` `src/components/organic/samples/look/LookNotes.jsx` | PROPOSED |
| iv-32 | prose: saved-openers@390 | Loading... | Loading… | `src/components/settlementDetail/SettlementDossierHero.jsx` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |

### A straight quote or apostrophe in a line a person reads (N2): 7 rows

THE RULE (N2, the twenty-third chair's Z-28 point 2): the marks of writing take the curly form, and a straight quote or apostrophe in a line a person reads is a row. In the take: straight in 20 rows, curly in 118 rows (the form that stands). A spoken name and a hover note are lines a person hears or reads: they are in. A key, a selector or a value the code compares is not a printed line and is not here.

| row | answers (R4, where) | old | new | files | state |
|---|---|---|---|---|---|
| iv-33 | prose: reader-report@1440 | " Apart from the Siege, little has happened here worth writing down, and the people here are proud of it: keep | “ Apart from the Siege, little has happened here worth writing down, and the people here are proud of it: keep | `src/components/new/tabs/HistoryTab.jsx` `src/components/new/tabs/OverviewTab.jsx` `src/styles/organicDevices.css` | STILL THERE (taken by FIXES 2; the file is also changed on TOWN PAGES, SPELLING 3, FIXES 6) |
| iv-34 | action: forge-basic@1440, forge-basic@390 | Monster hunters' lodge | Monster hunters’ lodge | `src/components/generate/characterPresets.js` | STILL THERE (taken by FIXES 2) |
| iv-35 | field placeholder: draft@1440, edit@1440, reader-party@1440, reader-public@1440 +1 | Search services, "healing", "horse", "fence", "wizard"… | Search services, “healing”, “horse”, “fence”, “wizard”… | `src/components/new/tabs/ServicesTab.jsx` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-36 | field placeholder: draft@390, edit@390, reader-party@390, reader-public@390 +1 | Search services, "healing", "horse"… | Search services, “healing”, “horse”… | `src/components/new/tabs/ServicesTab.jsx` | PROPOSED (again: the old table marked it NOT NOW) [PHONE'S ALONE: the fix touches the phone's width alone] |
| iv-37 | prose: library-chrome@1440, library-chrome@390, saved-openers@1440 | Sent with your account's ID and email address. | Sent with your account’s ID and email address. | `src/components/FeedbackWidget.jsx` | PROPOSED |
| iv-38 | hover note: draft@1440, draft@390 | View Harbour master's office profile | View Harbour master’s office profile | `src/components/new/tabs/ServicesTab.jsx` `src/styles/organicServicesBill.css` | PROPOSED (again: the old table marked it NOT NOW) |
| iv-39 | spoken name: draft@1440, draft@390 | Go to Harbour master's office | Go to Harbour master’s office | `src/components/new/tabs/NPCsTab.jsx` `src/components/organic/samples/look/LookPeople.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN PAGES, FIXES 6) |

### An American spelling printed (N1): 4 rows

THE RULE (N1, the owner's word of 2026-12-19, turning over R4's spelling rule): one spelling, the British one, for every word a person reads, the -ize forms kept. A STORED word (a key, a saved town's own word, a string compared or matched) is never a row: only its print is, and the fix is at the PRINT STEP (a map from the stored word to the printed one, as SPELLING 2 built `printedGroupingOf` for "Defense"), never in the stored word. SPELLING 3 is seated on this class at `lane/fixes-2-2026-12-19`: a row whose file that lane has changed is HELD.

| row | answers (R4, where) | old | new | files | state |
|---|---|---|---|---|---|
| iv-40 | prose: about@1440, about@390 | The five priorities make an institution more or less likely; they guarantee none. They also interact, so high  | The five priorities make an institution more or less likely; they guarantee none. They also interact, so high  (at the print step; the stored word stays letter for letter) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | PROPOSED |
| iv-41 | prose: about@1440, about@390 | Your priorities, trade route, terrain, stresses, the institutions you force or exclude and your neighbors are  | Your priorities, trade route, terrain, stresses, the institutions you force or exclude and your neighbours are (at the print step; the stored word stays letter for letter) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | PROPOSED |
| iv-42 | heading: compendium-institutions@1440, compendium-institutions@390, draft@1440, draft@390 +10 | Defense | Defence (at the print step; the stored word stays letter for letter) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/new/SummaryTab.jsx` | HELD (TOWN PAGES, SPELLING 3, FIXES 6) |
| iv-43 | label: draft-member@1440, draft-member@390, draft@1440, draft@390 +13 | Defense: | Defence: (at the print step; the stored word stays letter for letter) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/new/SummaryTab.jsx` | HELD (TOWN PAGES, SPELLING 3, FIXES 6) |

### CURED in class (iv): 8 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 6; marked otherwise in the old table (HELD, NOT NOW) and gone with a merge or a lane: 2. Proved by reading the page's own element: 3; by the row's absence alone: 5. NOT COUNTED AS CURED: 1 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): iv-5 (other), iv-12 (other), iv-32 (FIXES 2), iv-34 (FIXES 2), iv-39 (FIXES 2).

THREE PROVED (the page's own element read in this take, not the row's absence): iv-35, iv-40, iv-41.

| old row | taken by | proof: the page's own element, read now |
|---|---|---|
| iv-35 | FIXES 2 | forge-basic@1440: was "Merchants' haven", now reads "Merchants’ haven" |
| iv-40 | FIXES 2 | guide@1440: was "…, the people's standing, and the politics between th", now reads "…, the people’s standing, and the politics between th" |
| iv-41 | FIXES 2 | guide@1440: was "…h the region's Pulse, Chronicle and Pantheon beside ", now reads "…h the region’s Pulse, Chronicle and Pantheon beside " |

## (v) CONTROLS DRAWN AS BOXES (R5 a and b), and words on controls of more than one kind (R1 d)

### Controls drawn as boxes (R5 a and b): 17 rows

The owner's rule (Z-14 point 1 and point 3 (f)): no button shows its box; the area that turns black is the area that reacts. NEW: the control drawn by the site's own blot (`sf-blot` on the shared Button), its line and its fill taken off; nothing moves. A tab of a settlement's page keeps its three-sided box of lines (the style guide, TABS) and is listed NOT A FIX; so is a field (an underline is the field's own rule). THE SIGN-IN POP-UP IS THE ONE PLACE ALLOWED TO BE GEOMETRIC, with boxes and regular buttons by the owner's word (N5, Z-34): its boxes are NOT A FIX.

| row | answers (R5, where) | old (component, what it shows; example) | new | files | state |
|---|---|---|---|---|---|
| v-1 | 78 el.: about@390, account-ai@390, account-data@390, account-menu@390 +74 | `button`, line L; "Compendium" | drawn as a blot; line and fill off | `src/components/settlements/SettlementCard.jsx` `src/lib/chromeInsets.js` | STILL THERE (taken by FIXES 1) [PHONE'S ALONE: the fix touches the phone's width alone] |
| v-2 | 22 el.: reader-report@1440, reset-password@1440, reset-password@390, signin-next@1440 +3 | `button.oc-m-press.sf-btn`, line TRBL, fill #f4ead0; "Reset password" | drawn as a blot; line and fill off | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | STILL THERE (taken by FIXES 1) |
| v-3 | 11 el.: reader-party@1440, reader-party@390, reader-report@1440, register@1440 +7 | `button.oc-m-press.sf-btn`, line TRBL; "Close" | drawn as a blot; line and fill off | `src/components/PartyLinkView.jsx` | STILL THERE (taken by FIXES 1) |
| v-4 | 10 el.: draft@1440, draft@390, edit@1440, edit@390 +6 | `button.oc-m-press.sf-btn.lk-ledger-filter`, line B; "All (22)" | drawn as a blot; line and fill off | `src/components/new/tabs/EconomicsTab.jsx` `src/styles/a11y.css` | STILL THERE (taken by FIXES 1; the file is also changed on TOWN PAGES) |
| v-5 | 9 el.: reader-report@1440, register@1440, register@390, reset-password@1440 +5 | `button.oc-m-press.sf-btn`, line TRBL, fill #c9a24c; "Sign in" | drawn as a blot; line and fill off | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | STILL THERE (taken by FIXES 1) |
| v-6 | 7 el.: reader-report@1440, register@1440, register@390, signin-next@1440 +3 | `button`, line B; "Sign in" | drawn as a blot; line and fill off | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | STILL THERE (taken by FIXES 1) |
| v-7 | 4 el.: account-data@1440, account-data@390 | `button`, line TRBL, fill #e8dcc8; "(words not written)" | drawn as a blot; line and fill off | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | STILL THERE (taken by FIXES 1) |
| v-8 | 2 el.: account-data@1440, account-data@390 | `button`, line TRBL, fill #c9a24c; "(words not written)" | drawn as a blot; line and fill off | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | STILL THERE (taken by FIXES 1) |
| v-9 | 2 el.: map@1440, map@390 | `button`, line TRBL, fill #efefef; "Exit Customization" | drawn as a blot; line and fill off | (the component's own inline style: its file is found by the component named, before the build) | STILL THERE (taken by FIXES 2) |
| v-10 | 6 el.: edit@1440, edit@390, saved@1440, saved@390 +2 | `div`, line TRBL, fill #fffbf5; "(words not written)" | drawn as a blot; line and fill off | `src/components/gallery/MakerSharing.jsx` `src/components/gallery/makerSharing.css` | PROPOSED |
| v-11 | 12 el.: draft-member@1440, draft-search@1440, draft@1440, edit@1440 +8 | `summary.lk-secfold__summary`, line B; "(words not written)" | drawn as a blot; line and fill off | `src/components/organic/Devices.jsx` `src/components/organic/DossierRail.jsx` `src/components/organic/dossierRail.css` | HELD (TOWN PAGES) |
| v-12 | 57 el.: draft-member@1440, draft-member@390, draft-search@1440, draft-search@390 +21 | `button.oc-m-press.sf-btn.lk-tabs__group`, line TRL, fill #fbf5e6; "Summary" | NOT A FIX: a tab's three-sided box of lines (the style guide, TABS) | `src/components/organic/Devices.jsx` `src/styles/blot.css` | NOT A FIX |
| v-13 | 10 el.: auth-modal@1440, auth-modal@390 | `button.oc-m-press.sf-btn`, line TRBL, fill #f4ead0; "Sign in" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX |
| v-14 | 6 el.: auth-modal@1440, auth-modal@390 | `button.oc-m-press.sf-btn`, line TRBL, fill #c9a24c; "Create account" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX |
| v-15 | 4 el.: auth-modal@1440, auth-modal@390 | `button`, line B; "Create account" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX |
| v-16 | 2 el.: auth-modal@1440, auth-modal@390 | `button.oc-m-press.sf-btn`, line TRBL; "Close" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/organic.css` | NOT A FIX |
| v-17 | 1 el.: auth-modal@390 | `button`, line L; "Compendium" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/settlements/SettlementCard.jsx` `src/lib/chromeInsets.js` | NOT A FIX |

### Words on controls of more than one kind (R1 d): 16 rows

The rule: T-48 point 3 (a): one word for one thing; a mark with two meanings is never (the style guide, section 10). Each set of words that stands on two kinds of control (an action and a link, an action and a tab) is listed; where both name the same act or place it is NOT A FIX; where they name two things, NO FIX PROPOSED: the chair names which keeps the word.

| row | words | the controls (kind, component, where) | reading | state |
|---|---|---|---|---|
| v-18 | Comments | section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: edit, reader-public / section link a: edit, reader-p | FOR STRIKING: the chair reads whether the two name one thing | NO FIX PROPOSED (the chair reads whether the two name one thing) |
| v-19 | Defense | section link a: draft / section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft, edit | FOR STRIKING: the chair reads whether the two name one thing | NO FIX PROPOSED (the chair reads whether the two name one thing) |
| v-20 | Economy | link a: compendium, guide / section link a: draft, edit | FOR STRIKING: the chair reads whether the two name one thing | NO FIX PROPOSED (the chair reads whether the two name one thing) |
| v-21 | Forge your first settlement | action button.oc-m-press.sf-btn.sf-blot: first-hundred / section link a: guide | FOR STRIKING: the chair reads whether the two name one thing | NO FIX PROPOSED (the chair reads whether the two name one thing) |
| v-22 | Foundations | section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft-member, draft-search / section link a: draft,  | FOR STRIKING: the chair reads whether the two name one thing | NO FIX PROPOSED (the chair reads whether the two name one thing) |
| v-23 | History | section link a: draft, edit / section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft, edit | FOR STRIKING: the chair reads whether the two name one thing | NO FIX PROPOSED (the chair reads whether the two name one thing) |
| v-24 | Institutions | section link a: draft-search, saved-search / action button.oc-m-press.sf-btn.lk-verb: draft-search, saved-sear | FOR STRIKING: the chair reads whether the two name one thing | NO FIX PROPOSED (the chair reads whether the two name one thing) |
| v-25 | Magic | section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft, edit / action summary: gallery-empty, gallery | FOR STRIKING: the chair reads whether the two name one thing | NO FIX PROPOSED (the chair reads whether the two name one thing) |
| v-26 | Messages | link a: account-ai, account-messages / action button.oc-m-press.sf-btn: account-menu, library-chrome | FOR STRIKING: the chair reads whether the two name one thing | NO FIX PROPOSED (the chair reads whether the two name one thing) |
| v-27 | Military/Guard | action button: draft / section link a: draft | FOR STRIKING: the chair reads whether the two name one thing | NO FIX PROPOSED (the chair reads whether the two name one thing) |
| v-28 | NPCs | section link a: draft-search, draft / action button.oc-m-press.sf-btn.lk-verb: draft-search, saved-search / se | FOR STRIKING: the chair reads whether the two name one thing | NO FIX PROPOSED (the chair reads whether the two name one thing) |
| v-29 | Outlook | section link a: draft, edit / section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft, edit | FOR STRIKING: the chair reads whether the two name one thing | NO FIX PROPOSED (the chair reads whether the two name one thing) |
| v-30 | Relationships | section link a: draft / section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft, edit | FOR STRIKING: the chair reads whether the two name one thing | NO FIX PROPOSED (the chair reads whether the two name one thing) |
| v-31 | Summary | section link (tab) button.oc-m-press.sf-btn.lk-tabs__group: draft-member, draft-search / section link a: edit, | FOR STRIKING: the chair reads whether the two name one thing | NO FIX PROPOSED (the chair reads whether the two name one thing) |
| v-32 | Compendium | action button.oc-m-press.sf-btn: about, account-ai / link a: about, compendium-a-z / action button: about, acc | NOT A FIX: one place, reached by a link and by the phone's bar | NOT A FIX |
| v-33 | Sign in | action button.oc-m-press.sf-btn: about, auth-modal / link a: auth-modal, feedback / action button: auth-modal, | NOT A FIX: one place, reached by a link and by the phone's bar | NOT A FIX |

### CURED in class (v): 4 rows of the old table that the take no longer measures

Taken by FIXES 1: 2; by FIXES 2: 1; marked otherwise in the old table (HELD, NOT NOW) and gone with a merge or a lane: 1. Proved by reading the page's own element: 3; by the row's absence alone: 1. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): v-12 (FIXES 1).

THREE PROVED (the page's own element read in this take, not the row's absence): v-3, v-5, v-15.

| old row | taken by | proof: the page's own element, read now |
|---|---|---|
| v-3 | FIXES 1 | about@1440, `button` "About": was line T, fill #c9a24c; the element now shows no box (box none) |
| v-5 | HELD (CURES AFTER 16) | compendium-a-z@1440, `button` "Compendium": was line TL, fill #c9a24c; the element now shows no box (box none) |
| v-15 | FIXES 2 | palette@1440, `button.oc-m-press.sf-btn` "Forge Page": was fill #fbf5e6; the element now is a blot (outline own) |

## (vi) PAPER (R5 c): no paper has a straight edge

### Paper layers with no mask at the edge (R5 c): no paper has a straight edge (N5, Z-14): 22 rows

A layer whose edge wears no mask. PAPER 8 is seated on the edges (`lane/paper-2026-12-19`): a layer whose file it has changed is HELD. The fix by the class's rule: the layer takes the paper's own edge.

| row | paper layer (component) | times | where (first five) | files | state |
|---|---|---|---|---|---|
| vi-1 | `div.parchment-bg.page-painted.scrim-busy[data-wash=dossier]` | 187 | edit@1440, edit@390, reader-party@1440, reader-party@390, reader-public@1440 +14 | `src/styles/wash/wash-dossier.css` | PROPOSED |
| vi-2 | `div.sg-plate-ring` | 152 | about@1440, about@390, account-menu@1440, account-menu@390, auth-modal@1440 +29 | `src/styles/aboutPage.css` `src/styles/siteGrammar.css` | PROPOSED |
| vi-3 | `div.parchment-bg.page-bg.is-flow[data-wash=dossier]` | 48 | draft-member@1440, draft-member@390, draft-search@1440, draft-search@390, draft@1440 +3 | `src/styles/wash/wash-dossier.css` | PROPOSED |
| vi-4 | `div.parchment-bg.page-painted.scrim-dark[data-wash=compendium]` | 44 | compendium-a-z@1440, compendium-a-z@390, compendium-calamity@1440, compendium-calamity@390, compendium-custom@ +23 | `src/styles/wash/wash-compendium.css` | PROPOSED |
| vi-5 | `div.gv-ground` | 37 | reader-public@1440, reader-public@390, reader-report@1440 | `src/components/gallery/galleryVisit.css` | PROPOSED |
| vi-6 | `div.parchment-bg.page-painted.scrim-busy[data-wash=library]` | 18 | library-anon@1440, library-anon@390, library-chrome@1440, library-chrome@390, library-empty@1440 +5 | `src/styles/wash/wash-library.css` | PROPOSED |
| vi-7 | `div.parchment-bg.page-painted.scrim-calm[data-wash=account]` | 16 | account-ai@1440, account-ai@390, account-data@1440, account-data@390, account-messages@1440 +11 | `src/styles/wash/wash-account.css` | PROPOSED |
| vi-8 | `div.parchment-bg.page-painted.scrim-busy[data-wash=gallery]` | 12 | gallery-empty@1440, gallery-empty@390, gallery-hub-terrain@1440, gallery-hub-terrain@390, gallery-hub-tier@144 +5 | `src/styles/wash/wash-gallery.css` | PROPOSED |
| vi-9 | `div.parchment-bg.page-bg.page-wash[data-wash=signin]` | 6 | confirm-email@1440, confirm-email@390, set-new-password@1440, set-new-password@390, verify-email@1440 +1 | `src/styles/wash/wash-signin.css` | PROPOSED |
| vi-10 | `div.parchment-bg.page-painted.scrim-calm[data-wash=about]` | 4 | about@1440, about@390, not-found@1440, not-found@390 | `src/styles/wash/wash-about.css` | PROPOSED |
| vi-11 | `div.parchment-bg.page-bg.page-wash[data-wash=first-hundred]` | 4 | first-hundred@1440, first-hundred@390, founders@1440, founders@390 | `src/styles/wash/wash-first-hundred.css` | PROPOSED |
| vi-12 | `div.parchment-bg.page-painted.scrim-calm[data-wash=terms]` | 4 | refunds@1440, refunds@390, terms@1440, terms@390 | `src/styles/wash/wash-terms.css` | PROPOSED |
| vi-13 | `div.parchment-bg.page-painted.scrim-calm` | 2 | admin-refusal@1440, admin-refusal@390 | (the component's own inline style: its file is found by the component named, before the build) | PROPOSED |
| vi-14 | `div.pr-forge` | 2 | forge-forging@1440, forge-forging@390 | `src/components/generate/pipelineReveal.css` | PROPOSED |
| vi-15 | `div.parchment-bg.page-painted.scrim-calm[data-wash=guide]` | 2 | guide@1440, guide@390 | `src/styles/wash/wash-guide.css` | PROPOSED |
| vi-16 | `div.parchment-bg.page-painted.scrim-calm[data-wash=pricing]` | 2 | pricing@1440, pricing@390 | `src/styles/wash/wash-pricing.css` | PROPOSED |
| vi-17 | `div.parchment-bg.page-painted.scrim-calm[data-wash=privacy]` | 2 | privacy@1440, privacy@390 | `src/styles/wash/wash-privacy.css` | PROPOSED |
| vi-18 | `div.parchment-bg.page-bg` | 2 | realm@1440, realm@390 | (the component's own inline style: its file is found by the component named, before the build) | PROPOSED |
| vi-19 | `div.parchment-bg.page-bg.page-wash[data-wash=roadmap]` | 2 | roadmap@1440, roadmap@390 | `src/styles/wash/wash-roadmap.css` | PROPOSED |
| vi-20 | `div.parchment-bg.page-bg.page-wash[data-wash=create]` | 32 | account-menu@1440, account-menu@390, auth-modal@1440, auth-modal@390, checkout-success@1440 +21 | `src/styles/siteWash.css` `src/styles/wash/wash-create.css` | HELD (PAPER 8) |
| vi-21 | `div.ek-page__top` | 2 | edit@1440, edit@390 | `src/styles/editKitPage.css` | HELD (CURES AFTER 19) |
| vi-22 | `div.parchment-bg.page-bg.is-flow[data-wash=create]` | 2 | forge-basic@1440, forge-basic@390 | `src/styles/siteWash.css` `src/styles/wash/wash-create.css` | HELD (PAPER 8) |

### CURED in class (vi): 23 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; marked otherwise in the old table (HELD, NOT NOW) and gone with a merge or a lane: 23. Proved by reading the page's own element: 12; by the row's absence alone: 11. NOT COUNTED AS CURED: 1 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): vi-1 (other), vi-10 (other), vi-13 (other), vi-14 (other), vi-20 (other), vi-22 (other), vi-24 (other), vi-25 (other), vi-26 (other), vi-29 (other), vi-30 (other).

THREE PROVED (the page's own element read in this take, not the row's absence): vi-3, vi-11, vi-16.

| old row | taken by | proof: the page's own element, read now |
|---|---|---|
| vi-3 | HELD (PAPER 5: its contact sheet) | draft-member@1440: the page's own rows (inside `lk-sl`) stand on `aside.lk-dr::before` (masked true); the layer `div.oc-surface.lk-sl` is no longer listed as a paper in the take |
| vi-11 | HELD (PAPER 5: its contact sheet) | draft@1440: the page's own rows (inside `lk-ledger-page`) stand on `div.parchment-bg.page-bg.is-flow[data-wash=dossier]` (masked false); the layer `article.oc-surface.lk-page.lk-ledger-page` is no longer listed as a paper in the take |
| vi-16 | HELD (PAPER 5: its contact sheet) | draft@1440: the page's own rows (inside `lk-foundations-page`) stand on `div.parchment-bg.page-bg.is-flow[data-wash=dossier]` (masked false); the layer `article.oc-surface.lk-page.lk-foundations-page` is no longer listed as a paper in the take |

## (vii) THE LOOK SINCE (N5, N6)

### The look since (N5, N6), measured on merge 21: 5 rows

Each is a thing the owner ruled after the old table; each is measured in the take and none is invented. A thing built on another lane and not on merge 21 is HELD for that lane by name.

Ink blots read in the take: 774; by outline: own 774.

The bookmark (`.lk-dr`): 45 controls read, 0 of them ink blots.

| row | answers (where) | what the take measures | new (the owner's rule) | files | state |
|---|---|---|---|---|---|
| vii-1 | 56 el.: draft-member@1440, draft-member@390, draft-search@1440, draft-search@390 +20 | the chosen main tab (`lk-tabs__group`) draws its own box with sides "TRL" (L left, T top, R right, B bottom). THE ROW'S RULE under the tab is not an element the census reads; the lane's case `e2e/chosen-tab-no-rule.spec.js` holds it | the chosen main tab carries no line under it (AA-2 point 8 (h): the row's rule does not run between the chosen tab's two side lines): built on the FIXES 6 lane, so HELD | `src/components/organic/Devices.jsx` `src/styles/blot.css` | HELD (FIXES 6) |
| vii-2 | 20 el.: draft@1440, draft@390, edit@1440, edit@390 +6 | a second search field stands in the dossier: the Services page's "Search services" | the dossier holds one search field, at its top (N6); the lane builds it (SO), so the row is HELD for SEARCH 2 | `src/components/dossier/DossierSearchBar.jsx` `src/components/new/tabs/NPCsTab.jsx` `src/styles/organicChrome.css` | HELD (SEARCH 2, TOWN PAGES, FIXES 6) |
| vii-3 | 20 el.: draft@1440, draft@390, edit@1440, edit@390 +6 | a second search field stands in the dossier: the People page's filter "Filter by name, role, or power" (its words are held as unsure on a settlement's page | the dossier holds one search field, at its top (N6); the lane builds it (SO), so the row is HELD for SEARCH 2 | `src/components/dossier/DossierSearchBar.jsx` `src/components/new/tabs/NPCsTab.jsx` `src/styles/organicChrome.css` | HELD (SEARCH 2, TOWN PAGES, FIXES 6) |
| vii-4 | the dossier's dark bar at 1440: 11 pages | the text rows that stand in `.lk-db` span 48 to 53 px tall (the bar's own box stands taller: the chair measured 86 px at 1440, AA-2 point 8 (c)); its smallest type 12 px; "Raw" is still printed in the bar | ONE ROW at the desk and on the tablet (56 px at most; the phase's chip 14 px); TWO LINES on a phone where a date shows (AA-2 point 8 (c), the owner's word of 23:46 UTC) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) |
| vii-5 | the dossier's dark bar at 390: 13 pages | the text rows that stand in `.lk-db` span 44 to 79 px tall (the bar's own box stands taller: the chair measured 86 px at 1440, AA-2 point 8 (c)); its smallest type 12 px; "Raw" is still printed in the bar | ONE ROW at the desk and on the tablet (56 px at most; the phase's chip 14 px); TWO LINES on a phone where a date shows (AA-2 point 8 (c), the owner's word of 23:46 UTC) | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | HELD (FIXES 6) [PHONE'S ALONE: the fix touches the phone's width alone] |

### CURED in class (vii): 0 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; marked otherwise in the old table (HELD, NOT NOW) and gone with a merge or a lane: 0. Proved by reading the page's own element: 0; by the row's absence alone: 0. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): none.

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## NAMED TO THE CHAIR, NOT FIXED: the machinery's own names printed to a reader (the chair's point 4, unchanged)

Pages that print a word of the machinery, by word and page, NOT FIXED (point 4); the Compendium's Operations section and its A to Z entries are hidden by one switch, FOR STRIKING, the fix list's next builder builds it:

| word | pages (lines) |
|---|---|
| id | library-chrome (2), saved-openers (1) |
| state | about (2) |

## OUT, counted, never proposed

| what stands out | rows of the census (once each) |
|---|---|
| the Account AI lines (the chair, 13:12 UTC on 2026-12-19: nothing changes) | 8 |
| the catalogue's own entries (the rows that list them on the Compendium's section and entry pages) | 1932 |
| the catalogue's own entries | 892 |
| the consent line | 147 |
| the landing's lines (the owner ruled the landing's strict form, T-49 point 6: NOT NAMED in the 02:42 UTC list, a question to the chair) | 98 |
| the landing's sample drawn behind the sign-in pages (the landing's lines, counted with the landing) | 356 |
| the legal pages (their words) | 407 |
| the money pages: the subscription page, the checkout's page, the pricing page (their words) | 419 |
| the operation manifest's lines (hidden by one switch, the chair's point 4) | 112 |
| the town's own words (and lines held as unsure) | 3372 |
| the words of account messages | 4 |
| the words of sign-in messages | 14 |
| old rows now OUT by this take's rules (the element still stands as the old row described it): (i) 21, (ii) 0, (iii) 7, (iv) 1, (v) 0, (vi) 1, (vii) 0 | 30 |

## COUNTS PER CLASS AND STATE

| class | rows now | STILL THERE | PROPOSED | HELD | NOT A FIX | NO FIX PROPOSED | CURED (FIXES 1) | CURED (FIXES 2) | CURED (other) |
|---|---|---|---|---|---|---|---|---|---|
| (i) | 70 | 13 | 20 | 37 | 0 | 0 | 29 | 0 | 18 |
| (ii) | 10 | 0 | 1 | 0 | 8 | 1 | 0 | 0 | 0 |
| (iii) | 42 | 6 | 7 | 11 | 0 | 18 | 0 | 17 | 1 |
| (iv) | 43 | 2 | 28 | 13 | 0 | 0 | 0 | 6 | 2 |
| (v) | 33 | 9 | 1 | 1 | 8 | 14 | 2 | 1 | 1 |
| (vi) | 22 | 0 | 19 | 3 | 0 | 0 | 0 | 0 | 23 |
| (vii) | 5 | 0 | 0 | 5 | 0 | 0 | 0 | 0 | 0 |
| all | 225 | 30 | 76 | 70 | 16 | 33 | 31 | 24 | 45 |

A row marked STILL THERE whose file an open lane has also changed says so in its state; it counts as STILL THERE. HELD rows are those the lanes may cure; the lanes' own cases decide.

## THE SECOND TABLE: SURFACE BY SURFACE (for the chair to cut the pass into seats whose files do not meet)

For each page or family of pages: the PROPOSED rows and the STILL THERE rows per class (`P/S`: proposed / still there), by the page the row stands on (a row that stands on pages of two families counts in both; the last row says how many rows count once), and the files those rows touch. HELD, NOT A FIX and NO FIX PROPOSED rows are not in it.

| surface | PROPOSED | STILL THERE | (i) P/S | (ii) P/S | (iii) P/S | (iv) P/S | (v) P/S | (vi) P/S | (vii) P/S | of them the phone's alone | files touched |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A settlement's page: its maker (draft, saved, search, dock) | 43 | 2 | 11/0 | 1/0 | 2/0 | 26/0 | 1/2 | 2/0 | 0/0 | 7 | 48 |
| A settlement's page: Edit mode and Sharing (maker) | 34 | 2 | 6/0 | 1/0 | 1/0 | 24/0 | 1/2 | 1/0 | 0/0 | 6 | 38 |
| A settlement's page: a reader | 29 | 3 | 4/0 | 0/0 | 2/0 | 21/0 | 0/3 | 2/0 | 0/0 | 4 | 29 |
| The closed doors (Realm, map, Workshop) | 2 | 9 | 0/6 | 0/0 | 0/1 | 0/0 | 0/2 | 2/0 | 0/0 | 4 | 4 |
| About, Guide, Founders' Hall, Roadmap | 7 | 4 | 0/0 | 0/0 | 0/3 | 2/0 | 0/1 | 5/0 | 0/0 | 1 | 11 |
| Dialogs (palette, feedback, report) | 5 | 6 | 0/0 | 0/0 | 1/0 | 1/1 | 0/5 | 3/0 | 0/0 | 1 | 17 |
| Account | 3 | 5 | 1/2 | 0/0 | 0/0 | 0/0 | 0/3 | 2/0 | 0/0 | 1 | 9 |
| The Library | 6 | 2 | 4/1 | 0/0 | 0/0 | 1/0 | 0/1 | 1/0 | 0/0 | 2 | 10 |
| The DM Screen | 4 | 4 | 3/3 | 0/0 | 0/0 | 0/0 | 0/1 | 1/0 | 0/0 | 2 | 7 |
| Sign-in (pages and pop-up) | 2 | 5 | 0/0 | 0/0 | 0/0 | 0/0 | 0/5 | 2/0 | 0/0 | 1 | 9 |
| The Compendium | 5 | 1 | 0/0 | 0/0 | 4/0 | 0/0 | 0/1 | 1/0 | 0/0 | 1 | 5 |
| Forge | 3 | 3 | 0/0 | 0/0 | 0/1 | 0/1 | 0/1 | 3/0 | 0/0 | 1 | 10 |
| The refusal and the dead address | 2 | 2 | 0/0 | 0/0 | 0/1 | 0/0 | 0/1 | 2/0 | 0/0 | 1 | 6 |
| Pricing and checkout | 1 | 2 | 0/1 | 0/0 | 0/0 | 0/0 | 0/1 | 1/0 | 0/0 | 1 | 6 |
| The Gallery | 2 | 1 | 0/0 | 0/0 | 0/0 | 0/0 | 0/1 | 2/0 | 0/0 | 1 | 5 |
| The legal pages | 2 | 1 | 0/0 | 0/0 | 0/0 | 0/0 | 0/1 | 2/0 | 0/0 | 1 | 4 |
| ALL (each row once) | 76 | 30 | 20/13 | 1/0 | 7/6 | 28/2 | 1/9 | 19/0 | 0/0 | 12 | 80 |

### The files each surface's rows touch (the rows PROPOSED or STILL THERE)

| surface | files (a file marked * is touched by another surface too: those surfaces cannot be seated side by side) |
|---|---|
| A settlement's page: its maker (draft, saved, search, dock) | `src/components/AuthModal.jsx`* `src/components/CommandPalette.jsx`* `src/components/FeedbackWidget.jsx`* `src/components/admin/AdminTrendsPanel.jsx`* `src/components/dossier/EngineSections.jsx`* `src/components/footer/LegalRibbonRow.jsx`* `src/components/gallery/GalleryComments.jsx`* `src/components/gallery/GalleryDetail.jsx`* `src/components/gallery/GallerySidebar.jsx`* `src/components/gallery/MakerCommunity.jsx`* `src/components/gallery/MakerSharing.jsx`* `src/components/gallery/galleryVisit.css`* `src/components/gallery/makerSharing.css`* `src/components/map/HeraldCommandBody.jsx`* `src/components/map/HeraldGazetteer.jsx`* `src/components/map/PlacementDetailCard.jsx`* `src/components/map/RealmInspector.jsx`* `src/components/map/SimulationRulesAxes.jsx`* `src/components/new/tabs/EconomicsTab.jsx`* `src/components/new/tabs/NotesTab.jsx`* `src/components/new/tabs/PlotHooksTab.jsx` `src/components/new/tabs/ServicesTab.jsx`* `src/components/new/tabs/SubstrateTab.jsx`* `src/components/new/tabs/dailyLifeView.js`* `src/components/new/tabs/magicView.js`* `src/components/organic/ActionLine.jsx`* `src/components/organic/Devices.jsx`* `src/components/organic/samples/look/LookNotes.jsx`* `src/components/organic/samples/look/look-institutions.css` `src/components/primitives/EntityLink.jsx` `src/components/settlement/VersionsTab.jsx`* `src/components/settlement/versionsView.js`* `src/components/settlements/SettlementCard.jsx`* `src/data/supplyGoods.js`* `src/domain/causalState.js`* `src/domain/coherence/magicWordsFindings.js`* `src/domain/compendium/generated/compendiumData.generated.js`* `src/domain/facts/heresyStance.js`* `src/domain/trace.js`* `src/lib/chromeInsets.js`* `src/styles/a11y.css`* `src/styles/organicChronicle.css`* `src/styles/organicNotes.css`* `src/styles/organicPlotHooks.css` `src/styles/organicServicesBill.css` `src/styles/organicVersions.css`* `src/styles/paperPop.css`* `src/styles/wash/wash-dossier.css`* |
| A settlement's page: Edit mode and Sharing (maker) | `src/components/admin/AdminTrendsPanel.jsx`* `src/components/dossier/EngineSections.jsx`* `src/components/footer/LegalRibbonRow.jsx`* `src/components/gallery/GalleryComments.jsx`* `src/components/gallery/GalleryDetail.jsx`* `src/components/gallery/GallerySidebar.jsx`* `src/components/gallery/MakerCommunity.jsx`* `src/components/gallery/MakerSharing.jsx`* `src/components/gallery/galleryVisit.css`* `src/components/gallery/makerSharing.css`* `src/components/map/HeraldCommandBody.jsx`* `src/components/map/HeraldGazetteer.jsx`* `src/components/map/PlacementDetailCard.jsx`* `src/components/map/RealmInspector.jsx`* `src/components/map/SimulationRulesAxes.jsx`* `src/components/new/tabs/EconomicsTab.jsx`* `src/components/new/tabs/NotesTab.jsx`* `src/components/new/tabs/ServicesTab.jsx`* `src/components/new/tabs/SubstrateTab.jsx`* `src/components/new/tabs/dailyLifeView.js`* `src/components/new/tabs/magicView.js`* `src/components/organic/Devices.jsx`* `src/components/organic/samples/look/LookNotes.jsx`* `src/components/settlement/VersionsTab.jsx`* `src/components/settlement/versionsView.js`* `src/components/settlements/SettlementCard.jsx`* `src/data/supplyGoods.js`* `src/domain/causalState.js`* `src/domain/coherence/magicWordsFindings.js`* `src/domain/compendium/generated/compendiumData.generated.js`* `src/domain/facts/heresyStance.js`* `src/domain/trace.js`* `src/lib/chromeInsets.js`* `src/styles/a11y.css`* `src/styles/organicChronicle.css`* `src/styles/organicNotes.css`* `src/styles/organicVersions.css`* `src/styles/wash/wash-dossier.css`* |
| A settlement's page: a reader | `src/components/PartyLinkView.jsx`* `src/components/admin/AdminTrendsPanel.jsx`* `src/components/dossier/EngineSections.jsx`* `src/components/footer/LegalRibbonRow.jsx`* `src/components/gallery/GalleryComments.jsx`* `src/components/gallery/GallerySidebar.jsx`* `src/components/gallery/galleryVisit.css`* `src/components/map/HeraldCommandBody.jsx`* `src/components/map/HeraldGazetteer.jsx`* `src/components/map/PlacementDetailCard.jsx`* `src/components/map/RealmInspector.jsx`* `src/components/map/SimulationRulesAxes.jsx`* `src/components/new/tabs/EconomicsTab.jsx`* `src/components/new/tabs/ServicesTab.jsx`* `src/components/new/tabs/SubstrateTab.jsx`* `src/components/new/tabs/dailyLifeView.js`* `src/components/new/tabs/magicView.js`* `src/components/organic/ActionLine.jsx`* `src/components/organic/Devices.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/data/supplyGoods.js`* `src/domain/causalState.js`* `src/domain/coherence/magicWordsFindings.js`* `src/domain/compendium/generated/compendiumData.generated.js`* `src/domain/facts/heresyStance.js`* `src/lib/chromeInsets.js`* `src/styles/a11y.css`* `src/styles/organicChronicle.css`* `src/styles/wash/wash-dossier.css`* |
| Dialogs (palette, feedback, report) | `src/components/PartyLinkView.jsx`* `src/components/admin/AdminTrendsPanel.jsx`* `src/components/auth/AuthPanel.jsx`* `src/components/auth/ConfirmEmailPage.jsx`* `src/components/gallery/GallerySidebar.jsx`* `src/components/gallery/galleryVisit.css`* `src/components/map/HeraldGazetteer.jsx`* `src/components/new/tabs/HistoryTab.jsx` `src/components/new/tabs/OverviewTab.jsx` `src/components/organic/ActionLine.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/organicDevices.css` `src/styles/signinSheet.css`* `src/styles/siteGrammar.css`* `src/styles/wash/wash-dossier.css`* |
| About, Guide, Founders' Hall, Roadmap | `src/App.jsx`* `src/components/gallery/GalleryDetail.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* `src/styles/siteLate.css`* `src/styles/wash/wash-about.css`* `src/styles/wash/wash-first-hundred.css` `src/styles/wash/wash-guide.css` `src/styles/wash/wash-roadmap.css` |
| The Library | `src/App.jsx`* `src/components/AuthModal.jsx`* `src/components/CommandPalette.jsx`* `src/components/FeedbackWidget.jsx`* `src/components/gallery/GalleryDetail.jsx`* `src/components/settlements/SaveQuotaMeter.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/paperPop.css`* `src/styles/wash/wash-library.css`* |
| Forge | `src/components/AccountPage.jsx`* `src/components/AuthModal.jsx`* `src/components/gallery/galleryVisit.css`* `src/components/generate/characterPresets.js` `src/components/generate/pipelineReveal.css` `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* `src/styles/wash/wash-dossier.css`* |
| Account | `src/App.jsx`* `src/components/account/AccountSubscriptionSection.jsx` `src/components/gallery/GalleryDetail.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/accountSheet.css` `src/styles/siteGrammar.css`* `src/styles/wash/wash-account.css` |
| Sign-in (pages and pop-up) | `src/components/PartyLinkView.jsx`* `src/components/auth/AuthPanel.jsx`* `src/components/auth/ConfirmEmailPage.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/signinSheet.css`* `src/styles/siteGrammar.css`* `src/styles/wash/wash-signin.css` |
| The DM Screen | `src/App.jsx`* `src/components/gallery/GalleryDetail.jsx`* `src/components/settlements/SampleCard.jsx` `src/components/settlements/SaveQuotaMeter.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-library.css`* |
| Pricing and checkout | `src/App.jsx`* `src/components/gallery/GalleryDetail.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/siteLate.css`* `src/styles/wash/wash-pricing.css` |
| The refusal and the dead address | `src/components/AccountPage.jsx`* `src/components/AuthModal.jsx`* `src/components/gallery/galleryVisit.css`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-about.css`* |
| The Compendium | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumRoll.jsx` `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-compendium.css` |
| The Gallery | `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* `src/styles/wash/wash-gallery.css` |
| The closed doors (Realm, map, Workshop) | `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* |
| The legal pages | `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-privacy.css` `src/styles/wash/wash-terms.css` |

### The files that two or more surfaces touch

| file | surfaces | rows |
|---|---|---|
| `src/components/settlements/SettlementCard.jsx` | Account; Pricing and checkout; A settlement's page: its maker (draft, saved, search, dock); A settlement's pag | 1 |
| `src/lib/chromeInsets.js` | Account; Pricing and checkout; A settlement's page: its maker (draft, saved, search, dock); A settlement's pag | 1 |
| `src/components/gallery/GalleryDetail.jsx` | Account; Pricing and checkout; A settlement's page: its maker (draft, saved, search, dock); A settlement's pag | 17 |
| `src/styles/aboutPage.css` | Account; The closed doors (Realm, map, Workshop); About, Guide, Founders' Hall, Roadmap; Forge; Dialogs (palet | 1 |
| `src/styles/siteGrammar.css` | Account; The closed doors (Realm, map, Workshop); About, Guide, Founders' Hall, Roadmap; Forge; Dialogs (palet | 1 |
| `src/components/gallery/galleryVisit.css` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 6 |
| `src/App.jsx` | Account; Pricing and checkout; The Library; The DM Screen; About, Guide, Founders' Hall, Roadmap | 16 |
| `src/styles/wash/wash-dossier.css` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 2 |
| `src/components/AuthModal.jsx` | A settlement's page: its maker (draft, saved, search, dock); The Library; The refusal and the dead address; Fo | 5 |
| `src/components/admin/AdminTrendsPanel.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/gallery/GallerySidebar.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/map/HeraldGazetteer.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/footer/LegalRibbonRow.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/organic/Devices.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 3 |
| `src/styles/organicChronicle.css` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/gallery/GalleryComments.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/organic/ActionLine.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; Dialogs (palette,  | 2 |
| `src/components/new/tabs/dailyLifeView.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 2 |
| `src/components/new/tabs/SubstrateTab.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 11 |
| `src/domain/causalState.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 8 |
| `src/domain/compendium/generated/compendiumData.generated.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 6 |
| `src/components/map/PlacementDetailCard.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 2 |
| `src/components/dossier/EngineSections.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 2 |
| `src/data/supplyGoods.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/new/tabs/magicView.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 5 |
| `src/domain/coherence/magicWordsFindings.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/domain/facts/heresyStance.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/map/HeraldCommandBody.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/map/RealmInspector.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/map/SimulationRulesAxes.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/new/tabs/ServicesTab.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 3 |
| `src/components/new/tabs/EconomicsTab.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/styles/a11y.css` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/PartyLinkView.jsx` | A settlement's page: a reader; Dialogs (palette, feedback, report); Sign-in (pages and pop-up) | 2 |
| `src/styles/siteLate.css` | Pricing and checkout; About, Guide, Founders' Hall, Roadmap | 4 |
| `src/components/new/tabs/NotesTab.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 2 |
| `src/styles/organicNotes.css` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/gallery/MakerCommunity.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/settlement/VersionsTab.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/styles/organicVersions.css` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/CommandPalette.jsx` | A settlement's page: its maker (draft, saved, search, dock); The Library | 3 |
| `src/styles/paperPop.css` | A settlement's page: its maker (draft, saved, search, dock); The Library | 3 |
| `src/components/settlement/versionsView.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/domain/trace.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/organic/samples/look/LookNotes.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/FeedbackWidget.jsx` | A settlement's page: its maker (draft, saved, search, dock); The Library | 1 |
| `src/components/gallery/MakerSharing.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/gallery/makerSharing.css` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/settlements/SaveQuotaMeter.jsx` | The Library; The DM Screen | 2 |
| `src/styles/wash/wash-library.css` | The Library; The DM Screen | 1 |
| `src/components/AccountPage.jsx` | The refusal and the dead address; Forge | 2 |
| `src/styles/wash/wash-about.css` | The refusal and the dead address; About, Guide, Founders' Hall, Roadmap | 1 |
| `src/components/auth/AuthPanel.jsx` | Dialogs (palette, feedback, report); Sign-in (pages and pop-up) | 3 |
| `src/components/auth/ConfirmEmailPage.jsx` | Dialogs (palette, feedback, report); Sign-in (pages and pop-up) | 3 |
| `src/styles/signinSheet.css` | Dialogs (palette, feedback, report); Sign-in (pages and pop-up) | 3 |

Rows whose file the census could not name (an inline style, its file found by the component named): 10.


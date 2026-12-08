# The frame: what every page shares

SITE-WORDS 10, 2026-12-08, from SITE-WORDS 9's notes (`STATE-9.md`, read at 582b51b569, not ruled), each line checked
again at the fourth join, commit c0a157a5ce (`git show c0a157a5ce:<path>`). Nothing was built or run. Every changed line
is the owner's to veto: name its row. CONFIRMED means read in the code at the file and line named; the rest is
PLAUSIBLE and says so. The form is `PAGE-library-2.md`'s. Marks: kept, changed, cut, NEW, by message, door, listed,
ruled (a row an earlier ruling already holds, not tabled again). A changed line carries its kind: (a) printed by this
page today; (b) printed by another page today, named; (c) new words. Word counts are this seat's hand count, a
placeholder counted as one word.

Files are under `src/` unless named otherwise. Every file whose line is tabled was read whole, except the fifteen files
of section 7, which a helper of this seat read whole; this seat read again each line it marks changed or cut there.

## 0. For the owner first

| What | Row | Wrong today whatever he decides, or his word |
|---|---|---|
| The launch dialog tells a reader "your settlement is saved and will be ready". It opens from the draft's "Export PDF" on Create, whose own hover text says "Export this draft as a PDF without saving it", and from exports of a campaign and of many rows. "Will be ready" is a pledge | LD2 | wrong today |
| The root error card is headed "Render Error", and what it prints under the heading is a row given to the chair by message | RT1, RT2 | wrong today |
| The panel error card says "The rest of the realm stands" while the Realm is closed; it prints in the Surveyor's workshop, where its title "This page would not open" is also wrong (the page is open; one stage failed) | FE1, FE2 | wrong today |
| The account menu prints "1 credits" at a balance of one | AM6 | wrong today |
| The feedback panel says a note "reached the team" and "goes straight to the team"; the site's own lines say one person runs it (`RULED-2.md`, 1.2, his) | FW3, FW4 | his word on "the team" |
| ONE QUEUE, TWO DESKS, TWO NAMES. The footer's "Feedback & support" files a bare note with no thread; the Account page's "Customer Support" keeps tickets with replies. Both rows are kept: earlier rulings use both names (`RULED-4.md` X-1b; `RULED-8.md` PS5). Whether the footer's name should say less ("Feedback") is his | FT4 | his word |
| "Sign In" on the painted header keeps its capitals: the style sets it in capitals anyway, and the header is his painting | AM1 | his word, listed |

## 1. The navigation and the account menu

RT is `lib/routes.js`, AM `components/AccountMenu.jsx`, UB `components/account/UnreadMessageBadge.jsx`.

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| NV1 | RT:44, :66, :73, :82, :95 (`nav.label`) | Create; Library; Compendium; About; Gallery | 5 | the same | 5 | kept | the owner's painted header (roadmap 4.J1). The phone bar draws the same list less Realm (RT:266, `PHONE_NAV_EXCLUDED`) |
| NV2 | RT:71 | Realm | 1 | | | door | the painted word stays; what a click on it does while closed is census row 1 |
| AM1 | AM:306-307 (the slip and its accessible name, signed out) | Sign In | 2 | the same | 2 | kept; listed | W11 in the source only: the slip is set in capitals by its style (AM:288, `textTransform: 'uppercase'`), and a screen reader says both forms alike. RULED-3's S21 writes "Back to sign in" on the sign-in pages; one form across the site is his |
| AM2 | AM:253 (the slip when the account has no name) | Account / Developer | 2 | the same | 2 | kept | |
| AM3 | AM:359; UB:12-16 (the plate's name, read aloud) | Account menu, {name}[, {n} unread message(s)] | 6 | the same | 6 | kept | the plural is handled (UB:15) |
| AM4 | AM:438, :443 | Account; Messages | 2 | the same | 2 | kept | |
| AM5 | AM:450 | Manage subscription & credits | 4 | | | ruled | `RULED-8.md` SB1: the names are his |
| AM6 | AM:451-452 (the balance beside the row, and the row's name read aloud) | {n} credits; Manage subscription & credits, {n} credits remaining | 8 | {n} credit / {n} credits; the same with "credit remaining" at one | 8 | changed (a) | A DEFECT THE LINE PRINTS: no singular, so a balance of one reads "1 credits" (AM:451-452, a bare template). CONFIRMED |
| AM7 | AM:456-457 | Upgrade, with the pill "Available at launch" | 4 | | | listed | `RULED-8.md` SB7; the pill names the later launch and stays (the record, W-166) |
| AM8 | AM:461 (staff only) | Developer Admin Panel | 3 | the same | 3 | kept; listed | W11, but the owner asked for the tab by that name (AM:38-48, ODQ §934.28), and no visitor sees it |
| AM9 | AM:107-109 (development builds only) | PREVIEW PERSONA · {role} | 3 | | | listed | prints in no production build (AM:89-106; `tests/build/previewPersonaAbsent.test.js`) |

## 2. The footer and its feedback panel

LR is `components/footer/LegalRibbonRow.jsx`, FC `copy/footer.js`, FW `components/FeedbackWidget.jsx`.

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| FT1 | FC:31-42 by LR:12-20, :74 (a link the nav already shows at that width is left out, LR:23-26) | Pricing; Feedback & support; Terms; Privacy; About; Guide; Roadmap | 9 | the same | 9 | kept | "Guide" is `RULED-2.md` 1.3's name already. The bars between the links (LR:34) are drawn and hidden from a screen reader: navigation, kept as `SIGNS-gallery.md` row 5 kept them |
| FT2 | LR:81 (read aloud, the house mark) | SettlementForge home | 2 | the same | 2 | kept | |
| FT3 | LR:86-88; FC:30, :43 | © 2026 SettlementForge · Simulated, not AI-generated. | 6 | | | ruled | `RULED-1.md` row F. A builder's note: the year is typed in the component (LR:86, `year: 2026`) |
| FT4 | FC:42 against `components/AccountPage.jsx:394` | Feedback & support (the footer); Customer Support (the Account page) | 5 | the same | 5 | kept; listed | TWO DESKS. The footer's panel writes one row to the support queue with no thread (FW:89-95); the Account page's desk keeps tickets with replies (`components/account/AccountSupportSection.jsx:2-14`). CONFIRMED. For the owner (section 0) |
| FW1 | FW:132 (the panel's name, read aloud); FW:146 (its heading) | Send feedback; Feedback & support | 5 | the same | 5 | kept | |
| FW2 | FW:169 | Feedback, questions, comments, concerns, or troubleshooting. It goes straight to the team. | 13 | Tell us what you found, or ask a question. | 9 | changed (c) | W2 (five by reflex) in a fragment (W12). "The team": the site's lines say one person built and runs it (`RULED-2.md` 1.2, his). "Goes straight": the note is one row in the support queue (FW:89-95) |
| FW3 | FW:162 | Thank you. Your note reached the team. | 7 | Thank you. Your note was sent. | 6 | changed (c) | as FW2. CONFIRMED: the line follows a write that did not fail (FW:89-96). A DEFECT, NO WORDS: in a build with no server set up the panel prints this line with nothing sent (FW:88, `if (isConfigured && supabase)`); that the release's build is set up is PLAUSIBLE |
| FW4 | FW:164 | Send another | 2 | the same | 2 | kept | |
| FW5 | FW:102 | Could not send your feedback. Please try again. | 8 | the same | 8 | kept; defect | the line is kept. DEFECT, NO WORDS: the service's own message prints first (FW:102, `e?.message ||`), as `RULED-3.md` 1.3 found on the sign-in pages. A signed-out reader's note is refused by the server today: already on the defects list (`RULED-4.md`, X-1b) |
| FW6 | FW:180-182; FW:194-195 | Your email address; Your feedback; Your feedback… | 7 | the same | 7 | kept | the placeholder is each field's only visible label, so it stays (unlike `RULED-3.md` S9) |
| FW7 | FW:209 | This note will include a reference to the settlement you are viewing, so we can find it. | 17 | the same | 17 | kept | a disclosure of what is sent (WORDS-RULES 7.5) |
| FW8 | FW:219 (signed in) | Sent from your account, so we can follow up. | 9 | Sent with your account's ID and email address. | 8 | changed (c) | "so we can follow up" says a reply will come; the panel files no thread (FT4), as `RULED-8.md` SU2 cut "we will follow up". The new line is the disclosure the code describes: the note carries the account's id and address (FW:90-91, :211-216). CONFIRMED |
| FW9 | FW:224 | Sending… / Send feedback | 3 | the same | 3 | kept | |

## 3. The error cards and the two notices raised by the router

AP is `App.jsx`, FE `components/FeatureErrorBoundary.jsx`, MN `main.jsx`, DE `components/settlementDetail/DetailErrorBoundary.jsx`.

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| RB1 | AP:763 (the route's card) | This page couldn't be loaded. | 5 | the same | 5 | kept | |
| RB2 | AP:765 | This can happen after an update. Reload to pull the latest, or try again. | 14 | This can happen after an update. Reload the page, or try again. | 12 | changed (c) | "pull the latest" is a builder's phrase (W3) |
| RB3 | AP:768, :771 | Reload; Try again | 3 | the same | 3 | kept | |
| FE1 | FE:87 (the default title) | This page would not open. | 5 | This part of the page could not be shown. | 9 | changed (b) | THE ONE CALLER WITHOUT ITS OWN TITLE IS A STAGE OF THE SURVEYOR'S WORKSHOP (`components/surveyor/SurveyorWorkshop.jsx:268-275`; every other caller passes a title, searched), where the page is open and one stage failed. CONFIRMED. The form of the titles beside it ("... could not be shown.", `copy/en.js:1173-1175`) |
| FE2 | FE:107 | The rest of the realm stands. Try again, or turn elsewhere. | 11 | The rest of the page still works. | 7 | changed (c) | a figure, and "realm" names a page that is closed in this release; "Try again" says the button below it again (FE:110). CONFIRMED that the rest renders: the card replaces only the boundary's own children (FE:80-115) |
| FE3 | FE:110 | Try again | 2 | the same | 2 | kept | |
| FE4 | `copy/en.js:1173-1175`, `:1195` | This gallery collection could not be shown.; This gallery dossier could not be shown.; The gallery could not be shown.; This section of the dossier could not be displayed. | 29 | the same | 29 | kept | |
| FE5 | `copy/en.js:1209` (the world map's card) | The map could not be displayed. | 6 | | | door | the Realm's (`components/WorldMap.jsx:852-855`) |
| RT1 | MN:166 (the root card, when the whole app fails) | Render Error | 2 | This page could not be shown. | 6 | changed (c) | W11, and a builder's word (W3) |
| RT2 | MN:167 | what prints under the heading | | | | by message | one row by message |
| RT3 | NEW, under RT1 | | 0 | Reload the page to try again. | 6 | NEW (c) | the card offers no control (MN:163-170), so the reader is told the one thing that works |
| DE1 | DE:27 (the body of a saved settlement's page) | Error loading settlement output. | 4 | This settlement could not be shown. Reload the page to try again. | 11 | changed (c) | "output" is a builder's word (W3); the card has no control (DE:25-28) |
| NF1 | `copy/en.js:551-552`, shown by `AppViews.jsx:154` | No such page; There is no page at {path}, so this is the Create page instead. The address may be mistyped, or the link that sent you here may have gone stale. | 32 | the same | 32 | kept | |
| NF2 | `components/NotFoundNotice.jsx` (`common.close`) | Close | 1 | the same | 1 | kept | |
| AQ1 | `copy/en.js:544` (the sign-in page, reached from a page that needs an account) | Sign in to continue | 4 | the same | 4 | kept | |
| AQ2 | `copy/en.js:545` | {page} belongs to an account. Sign in below and you land there. | 11 | Sign in below, and the {page} page opens. | 8 | changed (c) | THE ONE PAGE IT NAMES IS ACCOUNT: Account is the only route that needs a session (RT:92, the only `guard: 'auth'`), so it prints "Account belongs to an account." CONFIRMED (`components/auth/SignInPage.jsx:46-55`). "You land there" is a figure |

## 4. The launch dialog, and the line while a page loads

LD is `components/primitives/AvailableAtLaunchDialog.jsx`, EA `lib/engineAbsentPaths.js`.

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| LD1 | LD:78 (the title; the pill's words, `primitives/AvailableAtLaunchPill.jsx:17`) | Available at launch | 3 | | | listed | it names the later launch and stays (the record, W-166) |
| LD2 | LD:34 (the one sentence, for every gated export) | Exports open when the site launches; your settlement is saved and will be ready. | 14 | Exports open at launch. Your saved work stays in your Library. | 11 | changed (c) | THE LINE SAYS MORE THAN THE CODE. The dialog opens from the draft's "Export PDF" on Create, whose hover text is "Export this draft as a PDF without saving it" (`components/generate/ExportDraftButton.jsx:92-99`), for a founder or a Cartographer who is not staff (`components/primitives/exportLaunchGate.js:29-31`); there nothing is saved. It also opens from exports that are not one settlement's (`settlements/CampaignFolder.jsx`, `settlements/BulkActionBar.jsx`, both import the wrapper). CONFIRMED. "Will be ready" is a pledge (rule C). That a saved settlement stays in the Library is what saving is |
| LD3 | LD:86 | OK | 1 | the same | 1 | kept | |
| LD4 | EA:32, :34, :36 (the dialog's sentence for three paths, in a build that runs the engine on a server) | Content change reviews are not available in this build.; Instant worlds are not available in this build.; Custom content samples are not available in this build. | 27 | | | door | the three paths are behind closed doors (a realm builder; custom content). "In this build" is a builder's word, named for the doors' reader. Whether the release is built that way: PLAUSIBLE |
| LO1 | `AppViews.jsx:118` | Loading... | 1 | the same | 1 | kept | |

## 5. The banners

SN is `components/StaleDeployNotice.jsx`, SE `components/SessionEvictedBanner.jsx`, CS `components/CampaignSyncBanner.jsx`.

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| SN1 | SN:29 | SettlementForge was updated while this page was open. Save anything you want to keep, then reload to continue. | 19 | the same | 19 | kept | |
| SN2 | SN:30-31 | Reload; Dismiss | 2 | the same | 2 | kept | |
| SE1 | SE:37-38 | Signed out because your account signed in on another device. Your work is saved. Sign in again to continue. | 19 | Signed out because your account signed in on another device. Your work on this page is kept. Sign in again to continue. | 22 | changed (c) | "Saved" is the Library's word; the banner means the work on screen, which stays behind it (SE:3-6). An unsaved draft is not in the Library. That it is kept through a reload: PLAUSIBLE (the persist named at SE:5 was not read) |
| SE2 | SE:41 | Dismiss | 1 | the same | 1 | kept | |
| CS1 | CS:46 | Saving your changes to the cloud… | 6 | Saving your changes… | 3 | changed (a) | "the cloud" (W3); the rest says it |
| CS2 | CS:45 | Some changes could not be saved to the cloud. | 9 | Some changes could not be saved to your account. | 9 | changed (c) | as CS1 |
| CS3 | CS:39-41 (after the message) | ({n} syncing · {m} failed) | 4 | ({n} saving, {m} not saved) | 5 | changed (c) | A8; "syncing" is a builder's word; one verb with CS1 |
| CS4 | `store/campaignEntryReporting.js:13-14` (printed by CS:43) | Some changes could not be saved to the cloud. They are applied locally but may not persist: check your connection, then reload to confirm. | 25 | Some changes could not be saved to your account. Check your connection, then press Retry. | 15 | changed (c) | W3 ("the cloud", "applied locally", "persist"); a colon that reveals (W5). The banner's own Retry (CS:89-96) sends the stopped changes again (CS:48-63); a reload is not the remedy. CONFIRMED |
| CS5 | `store/campaignLoadSession.js:13` (printed by CS:43) | Campaign data could not be safely loaded. Retry to validate it again before continuing. | 14 | Your campaigns could not be loaded. Press Retry. | 8 | changed (c) | W3 ("safely", "validate"). CONFIRMED: Retry loads the campaigns again (CS:52-54) |
| CS6 | CS:95; CS:101 (read aloud) | Retry; Dismiss cloud-sync warning | 4 | Retry; Dismiss this warning | 4 | changed (c) | W3 |

## 6. The pages' titles (the browser tab, `lib/routes.js`)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| T1 | RT:44 | Create a Settlement | 3 | | | listed | PRINTS NOWHERE: the default view gets the bare site name (RT:394), and the short label is read only for a page that needs a session (`components/auth/SignInPage.jsx:52-53`). CONFIRMED |
| T2 | RT:63, :73, :92, :94, :95, :117, :123 | Welcome; Compendium; Account; Pricing; Gallery; Roadmap; Refunds | 7 | the same | 7 | kept | |
| T3 | RT:66 | Your Library | 2 | | | ruled | `RULED-7.md`, N1 ("Library") |
| T4 | RT:71, :72 | Realm; World Map | 3 | | | door | |
| T5 | RT:82 | What this Is | 3 | About | 1 | changed (a) | ONE NAME: the nav (RT:82) and the footer (FC:31) call the page "About". The case is wrong by any rule (W11); the page's own small line reads "What this is" (`components/about/AboutWhatThisIs.jsx:41`). No test asserts the title (searched; two test names use the words) |
| T6 | RT:87 | Practical Guide | 2 | | | ruled | `RULED-2.md` 1.3 ("Guide") |
| T7 | RT:81, :90, :91, :149-152 | About; Workshop | 2 | the same | 2 | kept | each is an old address that forwards (RT:441-457); the title shows for one frame |
| T8 | RT:93 | Admin | 1 | the same | 1 | kept | staff only |
| T9 | RT:105, :112, :140, :121, :122 | The Founders' Hall; The First Hundred; The DM Screen; Terms of Service; Privacy Policy | 14 | the same | 14 | kept | names keep their capitals; the legal pages' names are theirs (WORDS-RULES 2.5) |
| T10 | RT:131, :132 | Portability Covenant; Contradiction Bounty | 4 | | | ruled | both pages retired (`RULED-4.md` 1.2); a builder's redirect |
| T11 | RT:153-155, :160-161 | Sign In; Create Your Account; Reset Password; Verify Your Email; Email Confirmed | 11 | | | ruled | `RULED-3.md` S1 to S5 |
| T12 | RT:159 | Set a New Password | 4 | Set a new password | 4 | changed (a) | W11; in step with `RULED-3.md` S1 to S5, which this title was left out of |
| T13 | RT:162 | Purchase Complete | 2 | Purchase complete | 2 | changed (a) | W11 |
| T14 | RT:395 (every title) | {title} · SettlementForge | 2 | the same | 2 | kept | a tab's title joins the page to the site; the other joints are a long dash (W10) or a bar. Every title ruled so far kept it |

## 7. The empty states

The search: `git grep -n -iE "no .* yet|nothing (here|to)|empty" c0a157a5ce -- src/components`, narrowed to printed
strings: 53 lines in 47 files. Code, comments and ids: 9. Already tabled: `PrivacySettings.jsx:197` (`PAGE-account-3.md`),
`BulkActionBar.jsx:110` (`RULED-7.md` B3), `TableLedgerPanel.jsx:204` (`PAGE-library.md`), `RegionalGraphSummary.jsx:104`
(`PAGE-library-2.md` G1), `AccountPurchaseHistoryPanel.jsx:81` (`PAGE-account-4.md`), `AccountTickets.jsx:231`
(`PAGE-account-4.md` TK6). Doors, not reworded: every file under `components/map/`, `UndoHistoryPanel.jsx` (the Realm's
toolbar), `compendium/SupplyChainsManager.jsx` (Custom Content), `edit/DecreeRegistryPage.jsx` (census row 4),
`generate/PlaceInRegionCard.jsx:103` (census row 10), `settlementDetail/CharterRoadCard.jsx:35` (census row 19),
`gallery/GalleryMaps.jsx:229` and `gallery/GalleryCampaigns.jsx:249` (the Gallery's Maps and Campaigns; not in the
census). Staff only, listed: `admin/AdminAnalyticsPanel.jsx:134`, `admin/AdminSimTuningPanel.jsx:81`,
`admin/SupportQueuePanel.jsx:302`. The rest are tabled here.

Files are under `components/`. Who sees each: the dossier's tabs, any reader, a gallery reader included
(`OutputContainer.jsx:705-761`); the gallery's collections, any reader; the settlement page's edit mode, its owner;
Account, a signed-in reader.

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| E1 | `new/tabs/ChronicleTab.jsx:67` | No chronicle yet. | 3 | the same | 3 | kept | |
| E2 | `ChroniclePanel.jsx:405-406` | No chronicle yet.; Narrate an advance and it opens the log. Each account is kept here in the order the realm lived it. | 23 | | | listed | PRINTS NOWHERE: the panel's one mount needs at least one entry (`SettlementDetail.jsx:752`). Read for a later seat: it says more than the code (the first entry is written at the first narration, and the list is newest first), and it is a second thing under E1's name |
| E3 | `new/tabs/PlotHooksTab.jsx:153` | This settlement has no plot hooks yet. | 7 | the same | 7 | kept | |
| E4 | `new/tabs/RelationshipsTab.jsx:266-267` | No neighbours or ties between people are recorded for this settlement.; No neighbours, ties between people or conflicts are recorded for this settlement. | 23 | the same | 23 | kept | the three are the three lists the condition reads (`:137`). PLAUSIBLE, for the dossier's seat: the condition leaves out two sections above it (`:155`, `:180`), so the line may print under them |
| E5 | `new/tabs/TraditionsTab.jsx:182` | No traditions are shared for {name}.; No traditions are recorded for {name} yet. | 13 | the same | 13 | kept | |
| E6 | `new/tabs/DailyLifeTab.jsx:189`; `new/tabs/WhoRunsThisTownPanel.jsx:59` | For the DM only. Nothing here appears on a player view or a shared page. | 15 | the same | 15 | kept | a present fact, not a pledge. CONFIRMED by the helper's trace: every shared or player render passes through one view that is always read-only (`PublicDossierView.jsx:118`; `OutputContainer.jsx:452`), and the panel mounts only off it (`new/tabs/PowerTab.jsx:448`) |
| E7 | `settlement/NarrativeArchivePanel.jsx:146` (heading) | No archived versions yet. | 4 | the same | 4 | kept | pinned: `tests/components/narrativeArchivePanel.test.jsx:86` |
| E8 | `settlement/NarrativeArchivePanel.jsx:73`, printed at `:146` | No archived versions yet. When a canon event lands while this save carries a settlement narrative, the version that stood before it is stamped here. | 25 | ~~the body~~ | 0 | cut | A10: its first sentence is the heading above it (E7), and the note printed over it in the same state already says what an entry is (`:70`, at `:143`). CONFIRMED (this seat read `:68-74`, `:140-148`). If he wants a body: "When a canon event lands, the narrative that stood before it is stamped here." (a) |
| E9 | `settlement/PhaseBadge.jsx:84` (hover text) | In draft: changes are authorial, no timeline yet. | 8 | the same | 8 | kept | |
| E10 | `settlement/Timeline.jsx:65` (beside the heading) | no events yet | 3 | ~~no events yet~~ | 0 | cut | said twice: E11 prints in the same state (both on no events, `:64`, `:89`). CONFIRMED |
| E11 | `settlement/Timeline.jsx:94` | Apply an in-world event to start the campaign timeline. Founding history lives in the History tab. | 16 | the same | 16 | kept | |
| E12 | `settlement/eventComposer/ComposerNavigator.jsx:50` | No actions here yet. | 4 | No actions here. | 3 | changed (a) | the list is fixed by a manifest, so "yet" points at actions that will not come (`domain/events/affordanceManifest.js:729-742`, by the helper). CONFIRMED that the line prints on an empty list (`:48-50`) |
| E13 | `dossier/WorkbenchFactionRename.jsx:93` | Not queued. The name may be empty or unchanged, this settlement may be canonized, or the world may be mid-advance. | 20 | the same | 20 | kept | the causes are the code's (helper's trace). PRINTS NOWHERE TODAY: the workbench is behind a switch that is off (`OutputContainer.jsx:1049`; `lib/flagRegistry.js:39`) |
| E14 | `dossier/WorkbenchProseEditor.jsx:101` | Not queued. The text may be empty or unchanged, or the world may be mid-advance. | 15 | Not queued. The text may be empty, unchanged or longer than 4,000 characters, or the world may be mid-advance. | 19 | changed (a+c) | a cause the line leaves out: a text over 4,000 characters is refused (`domain/pendingEditIntents.js:175`, `:727-728`, CONFIRMED). Prints nowhere today (E13) |
| E15 | `dossier/WorkbenchProseEditor.jsx:137` | Nothing recorded yet. | 3 | the same | 3 | kept | prints nowhere today (E13) |
| E16 | `gallery/GalleryHubPage.jsx:155` | No public settlements here yet. Share one to found this collection. | 11 | the same | 11 | kept | "found" is our subject's own verb. PLAUSIBLE that every share can land in a collection |
| E17 | `account/AccountTickets.jsx:316` | No replies yet. | 3 | the same | 3 | kept | |
| E18 | `copy/en.js:1180` (`errors.corpusEmpty`, `surveyor/CorpusFactoryPanel.jsx:94`) | The draft produced no usable prose to stage. | 8 | the same | 8 | kept | |
| E19 | `new/tabs/WatchPanel.jsx:194-195` | No one.; No one, as far as the record goes. | 10 | | | listed | prints nowhere: the panel is mounted by no file (searched) |

NAMED FOR LATER SEATS, found in these files, not tabled: `dossier/WorkbenchProseEditor.jsx:219` says the generated
version is "always kept" (rule C), and `:212-213` with `WorkbenchFactionRename.jsx:108-109` carry "rather than" (W1),
all behind the off switch; `surveyor/CorpusFactoryPanel.jsx:125-126`, `:188` print a builder's step ("commit + `npm run
gen:compendium-data`") to every account that can open the Surveyor (`lib/surveyorGate.js:19-25`), with A8 at `:141`,
`:166`, `:173`, `:181`; Title Case headings beside these lines (`NarrativeArchivePanel.jsx:132`, `ChroniclePanel.jsx:391`,
`Timeline.jsx:62`, `RelationshipsTab.jsx:148-251`).

## 8. The measure

### 8.1 Rows by section and by mark

| Section | Rows | kept | changed | cut | NEW | by message | door | listed | ruled | Words today | Words after |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1. Navigation, account menu | 11 | 6 (AM1, AM8 also listed) | 1 | 0 | 0 | 0 | 1 | 2 | 1 | 28 in the rows kept or changed | 28 |
| 2. Footer, feedback panel | 13 | 9 (FT4 also listed) | 3 | 0 | 0 | 0 | 0 | 0 | 1 | 87 | 81 |
| 3. Error cards, router notices | 16 | 7 | 6 | 0 | 1 | 1 | 1 | 0 | 0 | 123 in the rows kept or changed | 135 (the NEW line's 6 included) |
| 4. Launch dialog, loading | 5 | 2 | 1 | 0 | 0 | 0 | 1 | 1 | 0 | 16 | 13 |
| 5. Banners | 10 | 3 | 7 | 0 | 0 | 0 | 0 | 0 | 0 | 103 | 88 |
| 6. Titles | 14 | 5 | 3 | 0 | 0 | 0 | 1 | 1 | 4 | 35 in the rows kept or changed | 33 |
| 7. Empty states | 19 | 13 | 2 | 2 | 0 | 0 | 0 | 2 | 0 | 181 in the rows kept, changed or cut | 156 |
| TOTAL | 88 | 45 | 23 | 2 | 1 | 1 | 4 | 6 | 6 | 573 | 534 |

The frame prints the same at desk and phone width, but for two things: the phone's bar draws the nav without Realm
(NV1), and the footer leaves out a link the bar already shows (FT1).

### 8.2 Signs before and after, by letter (the rows tabled, not by message, not door)

| Sign | Before | After | Where |
|---|---|---|---|
| W3 builder's or stock words | 9 | 0 | RB2, RT1, DE1, CS1, CS2, CS3, CS4, CS5, CS6; LD4 is a door's |
| W11 Title Case | 4 | 0 | RT1, T5, T12, T13; AM1 and AM8 listed, not counted |
| A figure of speech | 2 | 0 | FE2, AQ2 |
| A line the code does not keep | 4 | 0 | LD2 (saved), FE1 (page), AQ2 (prints "Account belongs to an account"), E14 (a cause left out) |
| Rule C, a pledge | 2 | 0 | LD2 ("will be ready"), FW8 ("so we can follow up") |
| W2 three by reflex, W12 fragments | 1 | 0 | FW2 |
| A8 template chrome | 1 | 0 | CS3; T14's joint kept |
| W5 a colon that reveals | 1 | 0 | CS4 |
| A10 a line that repeats its heading, or says a thing twice | 3 | 0 | FE2, E8, E10 |
| One thing, two names | 2 | 1 | T5 (About); FT4 (two desks) kept for the owner |
| A defect in the line itself | 1 | 0 | AM6 ("1 credits") |
| Rule B | 0 | 0 | the footer's mark is `RULED-1.md` row F |
| W10 long dash | 0 | 0 | |

No new line carries a sign: each was read against WORDS-RULES section 3.

### 8.3 The pins that hold a line (listed, never changed)

Searched `tests`, `e2e` and `scripts` at c0a157a5ce for each changed line's distinctive words.

| Row | Test and line |
|---|---|
| AM1 (kept) | `tests/components/accountMenuRows.test.jsx:77-98` ("Sign In" as name and text); `tests/components/arrowHeader.test.jsx:248-255` (STATE-9's citation) |
| AM6 | `tests/components/accountMenuRows.test.jsx:154-155`, `:196`, `:284` (balances of 12 and 7: they hold with the plural); `e2e/arrow-header.spec.js:481` (`/credits remaining$/`: fails only if the test account holds one credit) |
| RB1 (kept) | `tests/components/appShellResilience.test.jsx:177` (`/couldn.t be loaded/i`) |
| FW1 (kept) | `tests/ui/dialogExit.test.jsx:164` (the panel's name "Send feedback") |
| FW2 | `tests/components/feedbackWidget.test.jsx:58` (`/Feedback, questions, comments, concerns, or troubleshooting\./`) |
| FT1, FT4 (kept) | `tests/components/feedbackWidget.test.jsx:56`; `tests/components/civilityBlockWiring.test.jsx:57` ("Feedback & support") |
| CS1 to CS6 | `tests/ui/campaignSyncChip.test.jsx:43`, `:49`, `:58`, `:65`, `:81`, `:93`, `:101`; `tests/store/campaignEntryParity.test.js:363` (`'could not be saved to the cloud'`) |
| E7 (kept) | `tests/components/narrativeArchivePanel.test.jsx:86` |
| E13, E14 | `tests/components/workbenchFactionRename.test.jsx:126`, `tests/components/workbenchProseEditor.test.jsx:169` (`/Not queued/`: they hold) |
| every other changed row | no test names its words (RB2, FE1, FE2, RT1, DE1, AQ2, LD2, SE1, FW3, FW8, T5, T12, T13, E8, E10, E12) |

## 9. For the builder, when the owner has passed the lines

The literals in the components named by row; the store's two messages (CS4, CS5); the copy keys in `src/copy/en.js`
(AQ2); the plural (AM6) in the row's two templates; RT3 under RT1; the cut rows' elements (E8's body, E10's span); the
pins of 8.3 move in the same commit as their line. StaleDeployNotice and SessionEvictedBanner keep their words as
literals on purpose (`StaleDeployNotice.jsx:16-20`): the eager first paint cannot load the copy register.

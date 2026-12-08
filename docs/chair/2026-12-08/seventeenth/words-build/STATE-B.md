# WORDS-BUILD B: STATE

Base: `e5ce0621e7a1f9fb1fdc9df0f41f68d2bd96fc40` (`git rev-parse HEAD` at seating; the tip of `lane/fourth-join-2026-12-06`).
Branch: `lane/words-build-b-2026-12-08`. No pull request.

## The list (COMMON-WORDS-BUILD point 2)

`ROWS-B.tsv` beside this file: 439 rows, made by `tools/rowlist.mjs` (command at its head) over the ruled tables on the
chair's record (d1b65ae638) and `PAGE-frame.md` / `PAGE-early-access.md` from `lane/site-words-9-2026-12-06` (4b75e67c13),
then filtered to my pages. Sent to the chair at about 16:52 UTC with its count.

| Ruling | Table | Rows |
|---|---|---|
| RULED-1 | NOT-AI.md (rows 5 to 17, 22) | 14 |
| RULED-2 | PAGE-about.md section 2; PAGE-guide.md sections 1, 2 | 97; 61 |
| RULED-3 | PAGE-guide-2.md sections 1 to 3; PAGE-account.md sections 2, 3; SY4n (NEW, RULED-3 1.5) | 80; 50 |
| RULED-4 | PLEDGES.md sections 2.1, 3, 4, 5 (HC0 to HC7), 8 (RM1, RM2, SD1), 9 | 60 |
| RULED-5 | PAGE-legal.md sections 1.1 to 1.3, 2.2 | 69 |
| RULED-6 | C6 (About) | 1 |
| RULED-9 | PAGE-frame.md AQ1, AQ2, T5, T6, T10, T11, T12 | 7 |

ON TWO LISTS, sent to the chair: the tab titles of my pages in `src/lib/routes.js` (T-20 gives "the pages' titles" to
WORDS-BUILD C; the rows name my pages: built here unless the chair rules otherwise); `AccountFAQ.jsx` (prints on the
Guide and on Account; the rows name the Guide: built here).

## Built on this lane (CONFIRMED = executed; gates by name, logs in the seat's scratch)

| Commit | Ruling, page | Rows | Gates (exit 0 unless named) |
|---|---|---|---|
| 376a3136eb | RULED-5, the legal pages: Terms T2, T4, L1, L5; Privacy P6, P12, L7h; search description S2. Nothing else but their pins | 8 sentences | termsRefundsSection (re-pinned: Account and Privacy links, no /covenant; a plant of the old link reds it, restored sha256 equal), privacyPolicyParity, founderPurchasePathAbsent, legalLinkInk (re-pinned), covenantNames.census, prerenderRoutes, metaShell, sitemap, sellingDoors + doorSites.walker (the selling door table names seo.js). presumedThings walker: the Privacy row re-keyed 0542a2e18869fdbc to 70b2fc8bffc0c89b with its line |
| 4b28a1d971 | RULED-4, the Founders' Hall | HC1, HC2, HC3, HC4 (with its condition), HC5, HC6, HC7, HC13 (the Hall's description) built; HC0 MOVED | foundersHallPage (two new arms for HC4, both red on base; two plants red, restored sha256 equal), founderChairBio, covenantNames.census, rawButtonBaseline, bottomAnchoredChrome.walker, foundersHall (lib), founderPurchasePathAbsent, prerenderRoutes, metaShell |
| 8bcf3b5837, 5f241f41f2 | RULED-3 and RULED-9, the sign-in family (cherry-picked from the seat's worktree branch) | `parts/SIGNIN.md` | `parts/SIGNIN.md` |
| 675f541c6d | RULED-4, the Roadmap | RM1, RM2 | roadmapLedger, prerenderRoutes, metaShell, sitemap |
| ce0cef41be | RULED-2, the Guide's title and description | G1, G2 | routeTitleContract, prerenderRoutes, metaShell, sitemap, aboutSplit, howToUseLivingWorld, routeErrorTitleContract |
| 1437a2c08e | RULED-9, About's title | T5 | as above |

| (from wb/about) 2cf9d4fc90, f7c1003149, 1f1dcad3db, 50b24f8ff0 | RULED-1, RULED-2, RULED-4, RULED-6: About | 51 built (6 + 36 + 8 + 1), 24 standing, 5 not built (the walker STOP); `parts/ABOUT.md` whole | `parts/ABOUT.md`; About's printed words 2,779 to 1,578 (jsdom, signed out) |
| 94eacdcbf9 | About's phone-floor row (floored 7 to 6, a figure that fell) | | phoneChromeFloor.census: only the base's own mismatches remain |
| (from wb/guide) a0f470717c, 44b1008178, 8aa68a4b69 | RULED-1, RULED-2, RULED-3: the Guide | 78 built (5 + 33 + 40), 12 kept, 7 standing, 14 not built; `parts/GUIDE.md` whole | `parts/GUIDE.md`; the Guide's printed words 2,324 to 2,013 |
| (the Hall's test) | three negatives anchored for the anchor walker | | negativeAssertionAnchor.walker: only the base's own five files remain |
| (retirement) | RULED-4 1.2, PC0 to PC7, BY0 to BY5, SD1; RULED-9 T10: `/covenant` to the Privacy page, `/bounty` to About; noindex; out of the sitemap and the prerender list; the two pages deleted | | aboutSplit and seo.test (two new arms each, red on base), covenantClaimsParity (export and import arms kept), covenantNames, phoneChromeFloor (two rows to the retired set; live-route floor 28 to 26), negativeAssertionAnchor (the covenant test's row of 1 goes), prerenderRoutes, metaShell, sitemap, termsRefundsSection, routeTitleContract, landingClaimsParity, sellingDoors, doorSites.walker |
| b7e1100560 | T-29: S34's one new line, an unconfirmed address | 1 NEW | authPanelSignInErrorWords (two arms; a plant reds both, restored sha256 equal); tests/copy; copyKeyResolution; errorCopyBaseline; samenessCensus |
| 120eadd405 | RULED-10: the Guide | Q2, Q5, P2s3's verb, LW1 built; P2p, RF6, A22, LW3, P1s1, N2 held | pricingP9 (LW1's pin moved); howToUseLivingWorld; aboutCurrent; handbook tests; tests/copy |
| (merge) | the join's tip 1aeee92d6a (D-debts 1 and 2) merged into the lane, no conflict | | see "Gates on the merged tree" |
| (after the merge) | the Guide's tests: seven new bare negatives anchored; handbookVoice's frozen row 2 goes (0 left); /about/guide's phone-floor row 13 to 9 | | negativeAssertionAnchor.walker green |

## Gates on the merged tree (40 files by name: tests/copy whole, the door walker, the anchor walker, the phone-floor
census, About's, the Guide's, the Hall's, the legal and the sign-in tests, prerenderRoutes, metaShell, sitemap,
seo.test, copyKeyResolution, samenessCensus, errorCopyBaseline, routeTitleContract)

Red only where the base is red by the same name: voiceMechanics (2, `CampaignStatePanel.jsx`); phoneChromeFloor's
/create, /settlements, /realm, /map, /gallery rows (the base's, run at e5ce0621e7). Red from this lane, waiting on
the chair: presumedThings.walker (Privacy P12's row; the retired Bounty's stale row), beside the base's own
PlaceInRegionCard row. observedShapeReaders: red at base and tip with the same figures (About's and the Guide's seats).

STANDING (already the new text, by wave 0's P30): S1 to S5, T11, T12 (the sign-in family's tab titles).

THE LEGAL PIN (start prompt point 4): no message from REBUILD-GUARD 1 has reached this seat. The pin that stood on the
base, wave 0's `tests/design/legalLinkInk.test.jsx` (the sha256 of each page's printed text), was re-pinned in the
legal commit: Terms 5167421c…ce48 to 9fcb169a…43bc, Privacy 22b8bb90…d834 to f8b31871…3463. The printed text of the two
pages, base beside tip, differs in exactly the seven sentences below (`tools/legalText.dump.test.jsx`, run in each tree).

## The owner's list (old beside new), for the rows built by this seat directly

The sign-in family's rows are in `parts/SIGNIN.md`; About's and the Guide's in `parts/ABOUT.md` and `parts/GUIDE.md`.

| Page | Row | Old | New |
|---|---|---|---|
| Terms | RULED-5 T2 | Settlements are simulated from constraints, not generated by AI. | Settlements are simulated from constraints. |
| Terms | RULED-5 T4 | You can generate and save settlements without an account. Some features require one. | You can generate settlements without an account. Saving them requires one, and so do some other features. |
| Terms | RULED-5 L1 | What that ownership means in practice is set out in the Portability Covenant: generating without an account, exporting everything you have made as one file, importing it back, and deletion that deletes. Every promise on that page is bound to the capability that keeps it. | From the Data and privacy section of your Account page you can export your saved work as one file, import such a file within your plan's limits, and delete saved work. You can also ask there for your account to be deleted; the Privacy page sets out what that removes and what is kept. ("Account page" links /account, "Privacy page" links /privacy) |
| Terms | RULED-5 L5 | … a Founder chair is given, never sold, and it has never been for sale (see Founder chairs above). | … a Founder chair is given and is not for sale (see Founder chairs above). |
| Privacy | RULED-5 P6 | … This tier is on by default (opt-out) and reversible at any time. | … This tier is off by default (opt-in) and reversible at any time. |
| Privacy | RULED-5 P12 | The research contribution is on by default and the opt-out is silent, with no pop-up, so you are never nagged. | The research contribution is off by default. |
| Privacy | RULED-5 L7h | If a paid plan lapses, settlements and maps created under it enter a three-month retention window. Export or delete them … permanently cleared. | If a paid plan lapses, the free tier's {3} saves stay active and the rest enter a three-month retention window. Export or delete them … permanently cleared. A settlement whose PDF you bought is kept. ({3} prints from `FREE_SAVE_LIMIT`) |
| Privacy, search | RULED-5 S2 | … consent-gated and opt-out, … | … consent-gated and opt-in, … |
| Hall | RULED-4 HC1 | There are 30 chairs in this Hall, and there will never be more. Every one of them is given, never sold. A chair is held by one founder, permanently: the line that reads "Seat IX" beside a name is a sentence that will not change. | The Hall has 30 chairs. They are given by invitation and are not for sale. Each is held by one founder. |
| Hall | RULED-4 HC2 | A founder holds everything Cartographer runs, for as long as SettlementForge runs. No renewal, no tier to climb back up, nothing to keep paying for. | A founder has the paid Cartographer tier’s features, with no renewal. |
| Hall | RULED-4 HC3 | Chairs are offered by invitation. They cannot be bought, traded, inherited, or transferred, and a founder is shown by the name they chose to be shown by, never by their account. | A founder is shown only by the display name they chose. |
| Hall | RULED-4 HC4 | No chair has been taken yet. The Hall opens with its covenant, and the first name will be written into it by invitation. (printed whenever the list was empty, server or no server) | No chair has been taken yet. (printed only when the server answers with no chair; with no answer, no count and no such line) |
| Hall, a plate | RULED-4 HC5 | A chair is held by one founder, permanently. Nothing on this plate is shown without its holder’s consent. | Nothing on this plate is shown without its holder’s consent. |
| Hall, letterbox | RULED-4 HC6 | Chairs are few and invitations are rare. A letter may not be answered with a chair. Every letter is read. | A letter may not be answered with a chair. |
| Hall, letterbox | RULED-4 HC7 | Your letter is in. There is nothing to track and nothing more to do. If a chair is ever offered, it will come to you. | Your letter is in. There is nothing to track. |
| Hall, search | RULED-4 HC13 | The Founders' Hall: thirty chairs, given by invitation and never sold, to the people … | The Founders' Hall: thirty chairs, given by invitation, to the people … |
| Roadmap | RULED-4 RM1 | (subtitle) … what we are still weighing. Honest status, no promised dates. / (search) … what is being explored. No promised dates. | … what we are still weighing. / … what is being explored. |
| Roadmap | RULED-4 RM2 | A new direction never disturbs an old world. Everything here arrives dormant, so a world you saved today reads the same tomorrow. What ships, ships when it is ready. | What ships, ships when it is ready. |
| Guide, tab | RULED-2 G1 | Practical Guide | Guide |
| Guide, search | RULED-2 G2 | The Keeper’s Handbook: how to drive SettlementForge day to day, quick start, power use, the living world, and the reference spine. | How to use SettlementForge, from a first town to the living world, with a reference and the common questions. |
| About, tab | RULED-9 T5 | What this Is | About |

Apostrophes: the Hall's lines use the Hall's own curly apostrophe (HC2), as its other lines do; the legal lines keep the
ruled straight one ("plan's", "tier's").

## T-31 (the chair's ruling on the presumed-things walker), BUILT

`parts/T31.md` holds every row and the register's table. Built 16 (About B2-6, M2, M5, M8, C1; Guide P1s1, P1s3, P2t,
RF16, P2p, RF6, PT3, LW3, SY7 as amended by T-31; Roadmap A22); B5 STANDING (built with the Guide, a0f470717c); STOP 1:
Guide P1s2, case (iv) (the ruled words add fresh hits famine and plague; the old line named them inside parentheses,
which the walker does not read): old words kept, FOR THE CHAIR. Register: the door's `--shrink` took 17 stale rows; the
three reasons appended; 19 rows by hand (case i 14, case ii 1, case iii 4); three case (i) rows leave with no
successor (About's mill M2, LivingWorldTab's temple PT3, the Bounty's famine). The walker at the tip: only the join's
own `PlaceInRegionCard.jsx` row red.
N2 (Guide): moved to A by the chair, with its pin; its sentence in `HowToUse.jsx` is left as it stands.
T5 ("About") is this lane's (WORDS-BUILD C returned it to the base line).

## LEFT FOR A SUCCESSOR, BY ID ALONE

The Privacy page's rows ruled by message: BM1, BM2 with BM10, BM3, BM4, BM5, BM6, BM7, BM8, BM9 (RULED-5 section 4).
This seat's context was over the chair's 200,000 line when they reached it; the successor gets the sentences from the
chair. REBUILD-GUARD 1 pushed `lane/rebuild-guard-2026-12-08` (1e343d9f76) but it has not joined and its sha did not
reach this seat by message: its legal pin and proof tool are not merged here; the legal commit's sentences are listed
above so that it can re-pin.

## MOVED (the old no longer stands; not built on a guess)

| Row | What stands now | Which lane |
|---|---|---|
| RULED-3 S23, S24, S27 (sign-in) | wave 0's "reset link", "a new one", "Back to sign in" | wave 0, site-defects A (a8a6996cd3, 5dab4333a5); `parts/SIGNIN.md` |
| RULED-4 HC0, the Hall's heading ("The covenant" to "The chairs") | "The Founders’ Covenant" | wave 0, P36 (`lane/site-defects-c-2026-12-06`; pinned by `tests/design/covenantNames.census.test.jsx`) |

## NOT BUILT, AND LISTED

- The rows each part file lists as NOT BUILT, with their reasons: `parts/ABOUT.md` (5: the walker), `parts/GUIDE.md`
  (14: the walker 6, the style law 1, N0 and N6 a layout change, P3 and P3m two Realm door marks, P2s3 and RF4 name
  controls that print nowhere, RF10 is A's), `parts/SIGNIN.md` (S1 to S5: built here as standing titles).
- The Guide's SH1 (RF21) is pinned word for word to the share panel's sentences (A's file): not built.

FOR THE OWNER'S SIGNING:
- `tests/components/phoneChromeFloor.census.test.js`: the live-route floor 28 to 26 (the two retired routes).
- POLICY_VERSION 2 to 3 and POLICY_EFFECTIVE (below).

NEW WORDS (T-29, kind c), for his veto: on sign-in, an unconfirmed address. Before: the service's own message (in
English, "Email not confirmed"). Without the new line: "We could not sign you in. Please try again." Now: "Your email
address is not confirmed yet. Check your inbox for the confirmation link." Read by the error's `code`
(`email_not_confirmed`); by its message only when no code came. A way to send the confirmation again exists on the
verify screen after registering (`AuthPanel.jsx`, the verify mode's "resend" button), not from the sign-in error.

RULED-10, for his veto: Guide Q2 "Signed in, pick a mode on the Create tab: Basic for minimal config (size, route,
threat, terrain) or Advanced for the full step-by-step wizard ..."; Q5 "... in Advanced mode's Institutions step.";
step 3 "... before generation." to "... before the settlement is forged."; LW1 "Forge a town, then run its region for
years." to "Forge a settlement, then run its region for years."

THE RETIRED PAGES, for his veto: `/covenant` lands on the Privacy page, `/bounty` on About; the two pages' words
(about 300 and 270 printed) are gone.

- POLICY_VERSION and POLICY_EFFECTIVE (`src/lib/policyVersion.js:22`, `:31`): RULED-5 6 says they move together when
  any sentence of either page changes, and proposes no date. FOR THE OWNER'S SIGNING: version 2 to 3, and the date
  the changed text goes live (his). Until then the pages print "v2" and "2026-08-02" over the changed text.
- RULED-4 RM2's second sentence was UNPROVEN and is CUT, not proven (rule C.2): it speaks of what will arrive.
- The Hall's lines that say who made the site, and "State, never fate": listed, unchanged (RULED-2 1.2, RULED-4 2).
- SERVER TEXT (point 8; the mails, listed, not built): RULED-1 B6 / RULED-3 M3; RULED-3 M2, M4, M10; M5 and M11 kept;
  the cut mails M8 and M9 with their helpers (RULED-3 1.1); the three unsent mails `notifySaved`, `notifyExported`,
  `notifyCreditLow` with their helpers and the operator's alert ML4 (RULED-4 5); the retention notice's new sentence
  (RULED-4 5); the new-device mail's helper (RULED-4 7). Files: `src/lib/emailTemplates.js`,
  `src/lib/emailLifecycle.js`, `supabase/functions/send-email/index.ts`. The joiner's lane takes them at the final tree.

## Base reds (run at the base, by name)

- `tests/copy/voiceMechanics.test.js`: 2 red at base (the JSX ratchet; `CampaignStatePanel.jsx`, WORDS-BUILD C's row by T-23).
- `docCounts` (215 against 217): red at base, the joiner's at the final tree (T-23); seen by the sign-in seat.
- `tests/lint/presumedThings.walker.test.js`: 1 red at base and at tip, the same (`PlaceInRegionCard.jsx` "No campaigns yet. Create one in the Library, then return here." has no row; not this seat's file).

## Next step (superseded: see the close)

Was: wait for the chair's ruling on the presumed-things walker (and the style law for SY7). Then: build the held rows in
their ruled forms (About B2-6, M2, M5, M8, C1; Guide P1s1, P1s2, P1s3, P2t, PT3, RF16, SY7; RULED-10 P2p, RF6, A22,
LW3), run the door's `--shrink` for the Bounty's and Privacy's stale rows as ruled, run the proof tool if REBUILD-GUARD
1 has pushed it (it had not at 17:55 UTC: `git ls-remote origin 'lane/rebuild-guard*'` was empty), merge the join's
tip again, and close `WORDS-BUILD B BUILT <sha>`. Resume: read this file, `ROWS-B.tsv`, `parts/*.md`.

## CLOSE

WORDS-BUILD B BUILT at the commit that carries this line (its subject begins with the closing word). The join's tip
1aeee92d6a is merged. Left: the BM rows (a successor), P1s2 (the chair), the owner's signings and lists above.

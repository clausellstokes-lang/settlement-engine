# SITE-DEFECTS C: state

Seat: SITE-DEFECTS C of the sixteenth chair. Branch `lane/site-defects-c-2026-12-06`, cut from the fourth join at
`fcc2894a`. Brief: `docs/chair/2026-12-05/sixteenth/site-defects/COMMON-SITE-DEFECTS.md` on `lane/chair-2026-11-08`,
section C. Written 2026-12-06T09:22Z.

**Outcome.** Thirteen defects built (P40 added by the chair), one commit each, red first, each with its plant. One stops (P33: the owner's fact is
needed). Two do not reproduce and are left unchanged (P37, G). Sections A and B were not touched; in the shared copy
file (`src/copy/en.js`) no key was changed. The only copy-module key changed is `pricingPage.band2.serviceLine`, P10's.

## How each defect was measured

The app was served from this checkout by the Vite dev server in e2e mode (`vite --mode e2e`): the local copy on :5173
and a copy that believes in a backend on :5174 (`VITE_SUPABASE_URL=https://mock.supabase.co`, as `playwright.config.js`
boots it). The base `fcc2894a` was served the same way from a scratch worktree (:5175, :5176) for the "before"
pictures. Signed-in states used the e2e mock-auth seam in localStorage. On :5174 every Supabase call was answered by a
local stub (six listed towns; the public frame carried a town generated on Create in this checkout), as the study's
runner did. Every request to any other host was aborted. Pictures: 1440 and 390 wide, before and after, each looked at.
None is committed. `scrollWidth <= clientWidth` held on every page at both widths, before and after.

## The defects (one row each)

| No. | Reproduced (route, state, width) | Red on parent | Green | Plant (sweep #, restored byte for byte) | Pictures | Cure | Commit |
|---|---|---|---|---|---|---|---|
| P10 | /pricing and /roadmap, signed out, 1440, 390: Pricing said "every month of simulation is a month of our servers doing it"; Roadmap "Building". Mechanism verified in source (below) | 2 of 3 | 3 of 3 | #149, `src/copy/pricingPage.js` | looked at | Pricing and the rule line say what runs | 7479022403 |
| P1 | /terms, /privacy, signed out, 1440, 390: four links in rgb(0, 0, 238) | 2 of 4 (the hash arm green) | 4 of 4 | #150, `legal/LegalPage.jsx` | looked at; focus ring seen | LegalLink: body ink, underlined | cee5adcb4b |
| P11 | /gallery (stubbed), signed out, 1440: search box stop 53 of 86 | 4 of 4 | 4 of 4 | #151, `gallery/GalleryList.jsx` | looked at; 1440 pixel-identical | search strip first, placed by grid area (stop 13: the first after the header and tabs) | e67f1b1432 |
| P12 | /gallery, signed out, 1440, 390: "Plains", "Forest", "Hills", "Riverside", "Desert", "Germanic" … | 2 of 2 | 2 of 2 | #152, `gallery/galleryUtils.js` | looked at (and the phone sheet) | chips read Create's names | 21de59497e |
| P18 | /compendium, signed out, 390: three 100 px columns | 1 of 1 | 1 of 1 | #153, `compendium/CompendiumDashboard.jsx` | looked at | two columns on a phone | f2b6689aaf |
| P19 | /compendium/tier-village, signed out, 1440, 390: lands on the section's opening line (anchor `tiers`) | 2 of 2 | 2 of 2 | #154, `domain/compendium/searchIndex.js` | looked at; #tier-village at 131 px = its scroll margin | each tier row its own anchor | 285f852c68 |
| P24 | /gallery and /gallery/dunham (stubbed), signed out, 1440, 390: "1 votes"; a bare "0" in the vote box; "2.4k Population" over the dossier's "2,392 pop."; the card "2.4k pop" | 3 of 3 | 3 of 3 | #155, `gallery/galleryUtils.js` | looked at; focus ring on the vote box seen | one population form; votes in words | 7ae3150325 |
| P33 | /bounty: the page invites reports and states no reward | STOP | | | | | |
| P34 | /gallery/tier/town, signed out, 1440, 390: "← Full gallery" | 1 of 1 | 1 of 1 | #156, `gallery/GalleryHubPage.jsx` | looked at | the dossier's "Back to gallery" | 6818e63c8c |
| P35 | /compendium and /compendium/institutions, signed out, 1440, 390: "Search the whole Compendium…" and "Search..." | 2 of 2 | 2 of 2 | #157, `CompendiumPanel.jsx` | looked at | "Search this section"; no trailing dots | f145c037d9 |
| P36 | /covenant, /founders, /about/what-this-is, signed out, 1440, 390: three headings "covenant" | 2 of 3 | 3 of 3 | #158, `founders/HallCovenant.jsx` | looked at | the two names in full | bc60ea96bc |
| P37 | /gallery/dunham and /gallery/party-dunham, 1440 and 390, motion on and reduced: NOT REPRODUCED (below) | | | | | left unchanged | |
| P38 | /compendium/tier-thorp and /compendium/institutions, signed out, 1440, 390: "Thorp" (table, "Size:", the entry and its head, the A–Z, the search) | 3 of 3 | 3 of 3 | #159, `domain/compendium/searchIndex.js` | looked at; head reads "Thorpe · SettlementForge Compendium" | the Compendium draws SIZE_LABEL | 36d7e35789, 3e3b0faa26 (its lookup typed: the hook refused domain-strict +1) |
| G | /gallery/party-dunham: NOT REPRODUCED in the product (below) | | | | | left unchanged | |
| P40 (added by the chair, 09:02Z) | / (the landing's Realm stop), signed out, 1440: the paragraph names Uathach O'Neill and broken trade routes by week twelve; the card beside it shows Étaín Sullivan at week 11 and crime at week 12 | the existing `tests/copy/landingProseGrounding.test.js` red on the base | 13 of 13 | here, not in the sweep (the file has its manifest entry): the old name restored reds the narration arm alone, restored byte for byte | looked at | the name and week twelve's beat | 194de33b7c |

Each new test file has its entry in `scripts/mutation-coverage-manifest.json` (kind `mutation`, label
`site-defects-c/…`), and each plant is a `check_caught` line in `scripts/mutation-sweep.sh` (#149 to #159). The ten
files planted join `MUTATED_FILES`. Each plant was run here: planted, red with its named title matching exactly once,
restored by copy, `cmp` equal, green again. The whole sweep was not run.

The new test files: `tests/copy/livingWorldClaim.test.js`; `tests/design/legalLinkInk.test.jsx`,
`galleryFocusOrder.test.jsx`, `galleryFilterNames.census.test.jsx`, `compendiumHubPhone.test.jsx`,
`compendiumTierEntryAnchor.test.jsx`, `galleryCountWords.test.jsx`, `galleryHubBackLink.test.jsx`,
`compendiumSearchWords.test.jsx`, `covenantNames.census.test.jsx`, `compendiumTierWord.test.jsx`.

### P10: the mechanism, verified first

Nothing on a server advances a world. `store/campaignSlice.js` `setActiveCampaign` fires `catchUpCampaignWorld`;
for a realm set to Living or Autonomous the lazy body `store/campaignAdvanceSession.js` `runCatchUpCampaignWorld`
runs in the browser over the whole weeks of real time since the world was last seen, capped at
`CATCH_UP_CAP_WEEKS = 26` (`domain/worldPulse/simulationRules.js`); a Frozen or On-your-mark realm returns at once. The
scheduled jobs in `supabase/migrations` (`cron.schedule`) are cleanups, purges, the refund and operator-message
workers, the founder transfer, deletions, rollups and pricing resync; none advances a world. The edge function
`surveyor-autonomy` composes a proposed stop condition and "writes NO state and advances NO world" (its header), the
client running the bounded advance. The chair's measurement stands. The sample-fixture copy of the old sentence in
`components/organic/samples/fixtures.js` (a taste-veto sample, byte-held by its sample golden) was left; it is no page.

### P40: which is true, and since when

The card is the engine's: `src/components/home/landingFixture.js` is generated by `scripts/generate-landing-fixture.mjs`
from seed `lf-033` over 12 one-week ticks of `advanceCampaignWorld`, and `tests/build/landingFixtureFreshness.test.js`
holds it to a fresh run. The paragraph is hand-written (`src/copy/landing.js` `realm.body2`). They parted at
`64fcebd4dc` (2026-12-05, the third join re-derived the fixture by its door; its advance went from Uathach O'Neill and
crime at week 10 and broken routes at week 12 to the Elder Council's contest at week 6, Étaín Sullivan at week 11 and
crime at week 12), while the prose kept the grounding of `62f38c728a` (2026-11-23). `landingFixtureFreshness` could not
catch it: it compares the fixture with a run, never with the prose. `landingProseGrounding` did catch it and was red on
the base. The cure moved the name and the week-twelve beat only; the fixture is not re-minted. The grounding test's two
stale pairs follow the card (its own instruction), and one arm is added: the beat the prose puts at week twelve is the
card's Week 12 row. Five of the card's six beats are narrated; the week-6 contest is not (the paragraph says only what
the card shows, not all of it).

### P33: STOP

`SITE-DEFECTS C STOP P33`: the Bounty page (`/bounty`, `src/components/legal/BountyPage.jsx`) invites reports and
states no reward. Searched: `src`, `supabase`, `docs`, `scripts` and the ledger branch for the bounty with any of
reward, credit, pay, prize, grant, thank: the only mentions are this page, the legal consult packet's description of
it ("a standing public invitation to report coherence failures", `docs/legal/LEGAL_CONSULT_PACKET.md:31`, which asks
counsel whether it creates an enforceable promise), and the simulation's own unrelated in-world bounties. Nothing
states what a reporter gets. The owner's fact is needed. Nothing changed.

### P37: not reproduced

With motion on and with `prefers-reduced-motion: reduce`, at 1440 and 390, on both public frames (`/gallery/dunham`
and the party link `/gallery/party-dunham`, a generated town in the stub): the study's measure (an element below the
fold at opacity under 0.1 or shifted 10 px or more) finds exactly two elements, both `role="tooltip"` spans of the
dossier's "?" help marks ("Safety, viability and defense, read side by side…", "Who is at odds with whom…"), shown
on hover or focus. They are not a scroll reveal, and under reduced motion their fade is 0.001 s. No block waits for a
scroll. The "?" marks are the owner's; nothing changed.

### G: not reproduced in the product

"Shared with the players by A game master." is `PartyLinkView.jsx:42` printing the author's public name. The name "A
game master" is the study's own stub (`site-look-research/house/scripts/cap.cjs`: `author_name: 'A game master'`). The
product never sends it: the public name is `profiles.external_name`, generated as an adjective, a noun and three
digits ("QuietCartographer123", migration 075) or chosen by the person; the component's fallback with no name reads
"Shared with the players." Nothing in source or migrations supplies "A game master". Nothing changed.

## The words, old to new (the owner's veto table)

| Where | Old | New | Why |
|---|---|---|---|
| Pricing, under the plans (`src/copy/pricingPage.js` `band2.serviceLine`) | Cartographer is a service, not a feature key: your realm keeps living (wars resolve, prices move, chronicles write) and every month of simulation is a month of our servers doing it. | Set a realm to living, and when you come back after a week or a season the time has passed: wars resolved, prices moved, chronicles written. | P10, the chair's words: no server advances a world; it catches up when reopened |
| A realm's rules, Time, Autonomous (`map/SimulationRulesAxes.jsx`) | The realm carries its own story forward. It advances and acts on its own while you are away. | The realm carries its own story forward. It catches up when you return, and acts on its own. | P10, the chair's words |
| Gallery, Terrain chips | Plains · Forest · Hills · Riverside · Desert | Plains / Farmland · Forest / Woodland · Rolling Hills · River Valley · Desert / Arid | P12: Create's names (its own `<option>` words) |
| Gallery, Culture chips | Germanic · Latin · … · East Asian · … | Germanic-inspired · Latin-inspired · … · East-Asian-inspired · … | P12: Create's names (`CULTURE_PROFILES` labels) |
| Gallery card, the badge | 1 votes | 1 vote | P24 |
| Gallery card and public frame, the vote box | 0 (a bare number) | 0 votes | P24: the box says what it counts |
| Gallery card, the facts line | 2.4k pop | 2,392 pop. | P24: the dossier's one form |
| Public frame, the head's facts line | 2.4k Population | 2,392 pop. | P24: the dossier's one form |
| Vote box's name (read aloud) | Upvote (1 votes) | Upvote (1 vote) | P24 |
| Gallery hub, link back | ← Full gallery | Back to gallery | P34: the dossier's words (`gallery.backToList`), no arrow sign |
| Compendium section page, the search box (words and name) | Search... (name "Search catalog") | Search this section | P35: says what it searches, in the dossier's form "Search this dossier" |
| Compendium landing, the search box | Search the whole Compendium… | Search the whole Compendium | P35: the house's search boxes carry no trailing dots |
| Compendium, My Custom Content, the search box | Search custom content... | Search custom content | P35: the same form |
| Founders' Hall, the clauses' heading (and the region's name) | The covenant (name: The founders' covenant) | The Founders’ Covenant | P36, the roadmap's 4.I6 |
| About, "What this is", the band of structural promises | The covenant | The Portability Covenant | P36: it names one in full; its fourth promise already points to that page |
| The landing, the Realm stop's second paragraph (`src/copy/landing.js` `realm.body2`) | …; then Uathach O'Neill set out to shield their people as crime took hold of its streets; and by week twelve its trade routes had broken down, its traders with little to sell. | …; then Étaín Sullivan set out to shield their people; and by week twelve crime had taken hold of its streets. | P40: the card's own beats (the paragraph's first half unchanged) |
| Compendium, the smallest size (table, "Size:", entry, A–Z, search, the entry's title) | Thorp | Thorpe | P38: the house ruling of 2026-09-19 (`SIZE_LABEL`) |

Unchanged on purpose: P1 changes no character of the legal text (both pages' rendered text hashed on the parent and
held after the cure); the `/covenant` page's own title; the hub's anchor `#the-covenant`; the address
`/compendium/tier-thorp`.

## Existing tests changed, each named

| File | What changed | Why the old assertion was wrong |
|---|---|---|
| `tests/components/galleryPage.test.jsx:100` | `getAllByText('4')` → `getAllByText('4 votes')` | it matched only the vote box's bare number, the P24 defect |
| `tests/ui/compendiumPanel.smoke.test.jsx` (seven lines), `tests/ui/compendiumInstitutionSearch.test.jsx:84` | find the section box by `Search this section`, not `Search catalog` | locators on the box's old name (P35); no assertion about what the box does moved |
| `tests/components/foundersHallPage.test.jsx:61` | heading `The covenant` → `The Founders’ Covenant` | pinned the Hall's third "covenant" (P36) |
| `tests/ui/aboutManifesto.test.jsx:45` | `The covenant` → `The Portability Covenant` | pinned About's third "covenant" (P36) |
| `tests/copy/tierWord.census.test.js` | the register row "the Compendium tier entries" and its liveness arm on the artifact's `'Thorp'` deleted; the unused import dropped | the row is cured at the display (P38), and the register's rule is that a cured row is deleted. The register shrank 2 → 1 |
| `tests/domain/compendiumSearchDrift.test.js:28` | finds each tier entry by its own row anchor, not by the term equal to the artifact's label | the term is now the reader's word (P38); the lookup pinned the defect's source |
| `tests/copy/landingProseGrounding.test.js` | two pairs re-grounded (Uathach O'Neill → Étaín Sullivan; the broken routes out, "crime had taken hold" in); one arm added | the pairs named beats the fixture no longer carries; the test asks to be re-grounded, never relaxed (P40) |

## Stored figures that would move (NAMED, not re-recorded: the owner's to sign)

- `tests/copy/tierWord.census.test.js`, the register ceiling `rows.length <= 2`: one row is left; a ceiling of 1 would hold
  it at full strength. Not changed.
- No golden, corpus count, byte baseline or generated artifact moved: `compendiumData.generated.js` is untouched
  (its label stays `Thorp`; the display reads `SIZE_LABEL`). The first-paint figures that move are below, in Proofs; none is re-recorded.

## Proofs

All runs in this container, this checkout at the tip named in the report, the base `fcc2894a` in a scratch worktree.

- **`tests/lint` whole.** Base: 22 failed, 3,451 passed (3,473). Tip: the same 22 by name, after one red of this lane's
  own was cured. The tip's first run read 23: `negativeAssertionAnchor.walker` ("no NEW un-anchored negative
  assertion") over ten negatives in five of this lane's new test files. Each now carries the walker's one-line
  `// anchored:` marker naming the positive assertion beside it (e00b0c6caa); the walker is green. The base's 22 reds
  (not this lane's, not repaired) include `mutationCoverageManifest` TOTALITY (two `tests/security` files with no entry),
  `observedShapeReaders.walker` ×3 and `sovereigntyLightingContract.walker` ("every stated figure is executed").
  The base's reds by name (the same on the tip; one line here is a whole file that fails to load):
    - `ledgerCitationIntegrity.test.js [ ledgerCitationIntegrity.test.js ]`
    - `mutationCoverageManifest.test.js > mutation-coverage manifest — the totality contract (E-A) > TOTALITY: every enumerated invariant file has a manifest entry`
    - `observedShapeReaders.walker.test.js > reader-with-no-writer ratchet: the live scan > A1/A7: schema-7 filters narrow ordinary noise while explained writers stay …`
    - `observedShapeReaders.walker.test.js > reader-with-no-writer ratchet: the live scan > SHRINK-ONLY: no file exceeds its frozen ceiling, and no row has vanished`
    - `observedShapeReaders.walker.test.js > reader-with-no-writer ratchet: the live scan > THE ERASURE GUARD: no frozen row has vanished from the DETECTOR while its r…`
    - `proseComposed.walker.test.js > A0b — the text claims every declared field and no other > ⭐ THE SHIPPED CORPUS READING, printed and held SHRINK-ONLY`
    - `proseCorpusBytes.test.js > the prose byte ratchet — the roster and the measurement (ARCH §10) > GZIP sits inside the 1 % band around its committed figure`
    - `proseCorpusBytes.test.js > the prose byte ratchet — the roster and the measurement (ARCH §10) > RAW is EXACT: above fails, below demands the row be lowered`
    - `proseWiringCensus.walker.test.js > SEAM car 5b — THE HOLDER CENSUS: the source of each construction (SITTING §Q) > the `stateOrgan` column names the rows a capt…`
    - `proseWiringCensus.walker.test.js > SEAM car 5b — THE HOLDER CENSUS: the source of each construction (SITTING §Q) > ⭐ THE DRY READ: both modes, and the one that …`
    - `proseWiringCensus.walker.test.js > SEAM car 5b — THE HOLDER CENSUS: the source of each construction (SITTING §Q) > ⭐ THE RECORD-SERVICE LISTS ARE THE SHIPPED RO…`
    - `proseWiringCensus.walker.test.js > THE MAP READ THE OTHER WAY — fact → text, and the three tiers > the tiers name the block, the field, the reading function and…`
    - `proseWiringCensus.walker.test.js > car 0 — mounts per fact, custom reachability, and the relation table > ⭐ NOT ONE RELATION ROW JOINS TWO FIELDS A DESK READS, …`
    - `proseWiringCensus.walker.test.js > car 0 — the committed JSON and its interlock > the committed census is byte-identical to a fresh build, and the stamp is live`
    - `proseWiringCensus.walker.test.js > car 0f — the ALIAS DRAFT: measured, nothing ratified, no leaf written > the draft over the SHIPPED endpoints and read paths, …`
    - `proseWiringCensus.walker.test.js > the census printed BESIDE the composed-fill census (report-only) > one table, and the join between them is total`
    - `proseWiringCensus.walker.test.js > ⭐⭐ REWRITE car 8a-6 — THE FIELD-SYNONYM TABLE, a REPORT column ratified like an alias > the COMMITTED census carries the colu…`
    - `ruinFilterRoster.walker.test.js > ruin-filter roster ratchet (structural-prevention Pattern 2) > the scan reads CODE — a `.institutions` in a comment or a quote…`
    - `siteCoherenceRatchet.test.js > site-coherence contradiction ratchet (Wave 0 — inventory freezing, never correctness) > C1 — the live row set equals the frozen b…`
    - `sovereigntyLightingContract.walker.test.js > the sovereignty lighting condition — a marker is EVIDENCE only in a live title > THE CENSUS IS AN ASSERTION, NOT A …`
    - `tuningRegister.walker.test.js > tuning register — the inventory is frozen and honest > no file carries more unregistered named constants than the inventory bank…`
    - `tuningRegister.walker.test.js > tuning register — the inventory is frozen and honest > the six ceilings never rise`
    - `writerReach.walker.test.js > writer-with-no-reader ratchet: the frozen register > the surfaceReach grammar round-trips: parse(format(reach)) equals reach for ev…`
- **`tests/design` whole.** Base: 243 passed. Tip: 268 passed (the lane's new files included). No red on either.
- **The tests that name a file this lane touched** (108 files found by basename; those outside `tests/lint` and
  `tests/design` run together): tip 737 passed, 10 skipped; the base's same set 734 passed, 10 skipped. Two named
  outside that set: `tests/docs/docCounts.test.js` ("ARCHITECTURE.md states the real migration count") is red on the base
  and the tip alike, not this lane's; `tests/copy/landingProseGrounding.test.js` was red on the base and is green here
  (P40).
- **`npm run build`**: exit 0 on the base and the tip. The tree is clean after it.
- **`verify:dist`'s dist checks** (`VERIFY_DIST=1`: `vendorPdfLazy`, `firstPaintNonJs`, `bootSmoke`, `prerenderRoutes`,
  `sitemap`): the base and the tip each read 4 failed, 90 passed, 2 skipped. The same four `vendorPdfLazy` arms are red
  on both, over budgets the base already exceeds: "the engine chunk still exists (lazy) and remains large" and the
  three first-paint budgets. `firstPaintNonJs` is green on both.

**First-paint bytes, base → tip (the test's own closure):**

| Measure | Budget (stored) | Base `fcc2894a` | Tip | Moved by this lane |
|---|---|---|---|---|
| Raw | 1,175,492 | 1,219,003 | 1,219,024 | +21 |
| gzip | 373,999 | 390,013 | 390,021 | +8 |
| Brotli | 313,994 | 327,035 | 327,104 | +69 |

All 21 bytes are in the entry chunk (`index-*.js`: 487,688 → 487,709); every other closure file is byte-equal. Twelve
of them are `lib/aboutMapping.js`'s heading for the About band ("The covenant" → "The Portability Covenant", P36),
which rides the eager route table (CONFIRMED by its presence in the entry chunk); the other nine are PLAUSIBLY the
eager share of P38's `SIZE_LABEL` reads. The three budgets are NAMED here and not re-recorded: the base is over each
before this lane, and signing them is the owner's.


## Next

Nothing of section C is left except what needs the owner: P33's reward; the veto on the words above. Not in this lane:
P20 and P32, as the brief says.

<!-- DRAFT of pull request #75's description (lane/join-2026-11-14 → master), compiled 2026-12-04 from 20:26 UTC by
     `date -u`, for the chair to complete; brought up to the chair's record through its entry of 13:01 UTC on 2026-12-05.
     The record is the chairs' handoffs and the hand-backs they name; this text is a summary of them for the owner. Every
     gap is marked [CHAIR: …] and says which fact is missing and which seat owes it. -->

## Status: NOT READY. Your orders of 2026-12-05 reopened the work: two of its lanes are final; the magic-shop lane, one more players'-page unit and the test re-keys are still building; a third join takes them; the stored reference figures are re-taken LAST; then the whole suite, CI, and your hand.

On 2026-12-04 you wrote: "i sign these: Signing the size overruns … Signing the refreshed reference captures, and your veto list of wordings." This pull request carries that work. You signed the veto list unseen; it is written down in full (section 4) so that any wording can still be struck.

On 2026-12-05 you added to it, in your words: "fix those 10 before the release"; a party link that "updates in real time even if the player has it open"; "Fix this release" (the magic shop); "Before the release" (hiring by class and the shops selling what the town promises), then property, land and permits; and, on the culture fixes, "Regarding this I defer to you". All of it is in this pull request (section 1, item 9). None of it is final until the third join.

Nothing here merges, deploys or touches the database by itself. **The merge, the deploy, the database changes and the edge functions stay your hand.**

Where the work stands at 13:01 UTC on 2026-12-05 (section 9):

- **Final, and read by the security reader:** the players'-page lane (D-10, D-11, D-12) and the live party link (migration 215).
- **Final:** FAITH-CURE at d52c329a79 (D-1 to D-4, with the council seating's last commit); the buy/hire lane at 1c1efc497 (the security reader's read of it is owed); the four commits of the HEADLINES floor (D-9 and "temple repairs").
- **Pushed, and joined only after the security reader's re-run:** the culture tail (the reworded house descriptions; five commits after the floor).
- **Not final:** PDF-CURE (route 4 and D-13b are built, and D-13b is read by the security reader; the magic shop's rule is built but not committed; its merge of the buy/hire lane's last commit and its final measure are owed); one more players'-page unit (GUARD-LINE; section 4.3); the test re-keys and the soak case (section 8).
- **The whole suite** was run on the line's tip in four shards: 74 reds of 45,541 tests, each with a named home (section 8). The same run on the faith lane's tip is under way.

- [x] the close's cures done and joined to the line: the first join (240f365c6), read by both acceptance readers, and the second (dfdb3eceda), read by them and by the security reader (section 9);
- [ ] the lanes still building are final, and the third join is made and read by the security reader and both acceptance readers (section 9);
- [ ] the stored reference figures re-taken, each through its own procedure, the lighting census last (section 7);
- [ ] the whole suite green in four shards on the final tip (section 8);
- [ ] the line fast-forwarded to that tip, so GitHub runs CI on this pull request; every CI job green;
- [ ] the security reader's final word on the release's road (section 2, the last paragraph);
- [x] this description carries the veto list (by path), the questions owed to you, the known limits and the work after the deploy.

## 1. What this is, in plain words

The app builds a town from a seed. Since the last deploy the work on this line has had one aim: **a town's page must not say a thing that is false for that town**, and, since point 106, a town's pages must also read as one place, in its own culture, with varied and plausible words.

The line holds **points 1 to 130**, **the close of 2026-12-04** and **the work you ordered on 2026-12-05**:

1. **Points 1 to 73** (2026-11-06 to 2026-11-19): the supply rule, declared lines and their twins, seven thirty-town reads and their cures, the faults round. Listed in the earlier lists (below).
2. **Points 74 to 88**: names and titles (a power takes its article and its verb's number; an office's title by size and culture), goals and ties never twice in one town, the arrival paragraph's pools deepened, the page round's display half, the traditions' descriptions.
3. **Points 89 to 105**: the state sentences (new and reworded), Daily Life's three slots true and varied, the safety line, the people card's position line, the trouble hooks drawn by need, who rules (the law of the seat), fortune (a ruler's standing and two merits).
4. **Points 106 to 112**: the Daily Life page prints its eight lines; empty seats say so; pronouns take their case; the state sentences that disagreed now agree.
5. **Points 113 to 120**: the two generation laws switched on; the grants fix; troubles weighed by what the town holds; how a place is born and how its page words it; what the page says is true of its own place; a saved town keeps its words when a pool is edited.
6. **Points 121 to 125**: every other pick stands on a line's own id; the whole-town cures at birth and at print; a rename keeps the page. Point 125 (new lines for the most-printed slots) is **not** in this release: it lands after the deploy.
7. **Points 126 to 130**: the survey (a shared page speaks as the surveyor) and the voices; culture-true titles; page truth; the seed's cut (no seed is shown anywhere); the security build.
8. **The close (2026-12-04)**: the new master merged in, the register rows moved with their code, the public read path's cure carried over the line's own migrations, two acceptance reads of twenty towns at the product's defaults, and the cures they asked for (units AR-1 to AR-28, CL-1 to CL-5).
9. **Your orders of 2026-12-05.** Each is in this release; your veto on every wording stays open until you merge.
   - **"fix those 10 before the release"**: the ten items the chair had queued for after the deploy, built as units D-1 to D-13 (section 4.3). Two of the ten stay as named limits on your word ("Do what you recommend"; section 10, items 10 and 11).
   - **The live party link**: a shared party link that follows the game master's saves while a player has it open, with no reload (section 4.4; migration 215).
   - **The magic shop** ("Fix this release"; unit MS-1): what a page prints as sold and what the town's houses say they sell now come from one list. Routes 1 to 4 bring every line that names an export, an import or a chain's output to the list the page prints; the rule then prints a magical good only where a house in the town sells it, in the exports, on the chain cards, on the price list and in the list of what is made locally (section 4.5).
   - **Hiring, and property, land and permits** ("Before the release"; unit BH, lane `lane/buy-hire-2026-12-05`, final at 1c1efc497): eighteen new rows on the Services card. A mage, a priest, a guide and other hires at the house that can spare one; the magical goods a town's houses promise, at the house that sells them; land, property and building permits at the house that would grant them (section 4.5).
   - **The culture fixes** ("Regarding this I defer to you"): two are carried in this release, the culture unit's CL-2 ("temple repairs"), which is certain, and its CL-3a with CL-3b (house descriptions reworded outside the European cultures), which is pushed and is joined only after the security reader's re-run (section 4.6). Two moved to after the deploy by the chair's decision, yours to overrule: the adventurers' guild's name by culture (the culture unit's CL-1) and the remainder of the worship words (the rest of its CL-3) (question 14; section 11). The culture unit's CL-1 to CL-3 are not the close's CL-1 to CL-5 of item 8.

**Size** (measured at 20:27 UTC on 2026-12-04 against `origin/master` 813e14228, the line at 691ea8fdf4): **10,309 commits and 7,452 files** (1,699,118 lines added, 69,843 removed). The final tip will differ by the close's last commits.

Where the record is:

- Points 1 to 32: `docs/chair/2026-11-14/JOIN-17-HANDBACK.md`.
- Points 33 to 126b, one row a point: `docs/chair/2026-11-17/sixth/LANDINGS-SIXTH.md` (its last rows are of 2026-11-30); points 127 to 130 are in the owner-veto files below and the fourteenth chair's record.
- The veto lists, sentence by sentence: `docs/chair/2026-11-18/close/VETO-LIST-33-53.md`, `docs/chair/2026-11-18/lastclose/VETO-LIST-48-70.md`, and **`docs/chair/2026-12-04/fifteenth/pr75/VETO-LIST-54-130.md`** (points 54 to 130 and the close; section 4).
- The owner-veto files of points 127 to 129: `docs/chair/2026-11-30/culture-titles/OWNER-VETO-127.md`, `docs/chair/2026-11-30/page-truth/OWNER-VETO-128b.md`, `docs/chair/2026-12-01/fourteenth/seed-cut/OWNER-VETO-129.md`.
- The chairs' own records: `docs/chair/2026-11-20/seventh/` to `docs/chair/2026-12-04/fifteenth/` on the branch `lane/chair-2026-11-08`.

## 2. What you do, in order

Nothing below happens by itself. Each step is yours; the chair walks you through each one in the chat, with the exact commands and the read-only checks, when you are ready. **The order is part of the release's safety.** The security reader's final of 2026-12-04 (its record: `lane/reader-close-2026-12-04`) held that the old site on the new database functions serves a reader nothing production does not serve today; that is what lets the database go first.

Before you start: read the veto list (section 4) and the questions (section 6). Anything you veto is undone before the merge.

1. **Read, change nothing.** In Vercel: the exact value of `VITE_ENGINE_REMOTE` (the chair's advice for this release: it is not `true`; see question 9), and that `VERCEL_ALLOW_MIGRATION_DRIFT` is absent. In the database: the four read-only counts of 2026-12-02, written down, and one more read for the live link (section 4.4): `set role authenticated; show statement_timeout; reset role;`. The figure wanted is at least 8 seconds: a save of a town with the live switch on takes longer than a save today, and nobody has measured that on the hosted database.
2. **The database.** Push migrations **205 to 215** (section 3) in ONE push, at a quiet hour, from a fresh clone of this pull request's final tip: `npx -y supabase@2.122.0 db push` (always with the version number; `docs/DEPLOY.md`, "Database migrations (Supabase) — manual"). Before: the history reads 204 and a dry run lists exactly eleven files. After: the history reads 204 to 215, and the checks the chair gives you in the chat agree. On a stop, re-run at once; 209 sets a short lock timeout and is the likeliest place for one. Rehearsal, if you wish: `npm run ops:migrations:rehearse`. Paste what your terminal printed to the chair.
3. **The stamp.** ONE commit on this branch: `supabase/applied-head.json` goes from 204 to 215, with the head sentence of `docs/CURRENT_STATE.md`. The chair prepares it from what your terminal printed. This is what lets the site build: the build guard refuses a site build while the stamp is behind the repository's migration head. **The guard's override (given to you for 204 on 2026-12-02) is NOT used at any step of this release.**
4. **Merge**: a merge commit, never a squash (the record cites commits by their hash; a squash would erase them). The head is the stamp commit, with the required checks green on it.
5. **The site** deploys from the merged commit. If the build fails, the old site stays up; the migrations are never undone.
6. **The edge functions**, by hand, from a clean checkout of the merged commit: `bash scripts/deploy.sh` (`docs/DEPLOY.md`, "Edge function — manual"). Section 3.1 lists the ones that change.
7. **One data statement**, given to you by the chair in the chat, run after the site is live. It is safe to run twice; you count once more a day later.
8. **The proof**, read-only: `npm run ops:post-deploy` (`docs/ops/POST_DEPLOY_VERIFICATION_RUNBOOK.md`).

No session touches a hosted database or a production credential.

## 3. The database changes, one line each

Production's applied head is **204** (applied by your hand on 2026-12-02). Eleven changes follow, **205 to 215**, read from `supabase/migrations` at the line's tip. `db push` applies them in this order; the stamp then goes from 204 to 215.

| File | What it does | Does it touch stored data when applied? |
|---|---|---|
| `205_engine_generation_report.sql` | Adds one read-only report for the admin panel (what the engine service ran and cost). Only staff can read it. | No. |
| `206_drop_retired_faction_public_keys.sql` | A shared town's public page stops carrying three fields no generator writes any more. | No. |
| `207_public_card_veil_bit.sql` | The public page shows a person's house only where that card is marked not hidden. | No. |
| `208_public_hall_capture_veil.sql` | The public page no longer carries the "who has captured the hall" state. | No. |
| `209_party_link_independent_idempotent_veiled.sql` | The party link: pressing "Unlisted link" again returns the same link; the link shows only what the players may see and never more; it no longer depends on the gallery listing. | **Yes, one column.** It restates `visibility` on the saved towns from whether a link exists, then adds a check on it. No link is made, moved or removed. |
| `210_surveyor_premium_only.sql` | Your tier law of 2026-11-09 ("Premium only."): the Surveyor is held by staff, premium accounts, founders and accounts staff granted it. | No rows. **But from the moment it is applied**, an account whose only claim is a Surveyor plan purchase no longer has it. |
| `211_public_prose_text_projection.sql` | The public page carries your composed text blocks. | No. A shared town shows them after its next save. |
| `212_close_visitor_reach.sql` | Functions meant for the server alone can be called only by the server; a visitor or a signed-in user can call only what the pages need. | No. |
| `213_close_staff_comment_seat_bucket_paths.sql` | Only staff can feature or curate gallery work; gallery comments, votes, reactions, reports and founder seats change only through the product's own actions; each account manages only its own uploaded images (they stay public at their links); a new support ticket starts as new and only staff change its status; a repeated AI request is refused before any charge. | **One new column** (`request_fingerprint` on the AI request claims); no existing row is changed. |
| `214_close_ledger_leak_cure_over_line_sanitizer.sql` | Production's 204 cure (a shared page shows nothing a DM hid, and nothing of the DM's editing history) carried over the line's own public-page functions, so that every public read keeps it. This close's cures of the shared page (CL-5, CL-5b, D-10a, D-10b; section 4.3) are written into this same file, which is applied nowhere yet. | No. |
| `215_party_link_live_stamp.sql` | The live party link (section 4.4): a saved town gains a switch, off for every town; the link's read gains one key saying whether the switch is on, and no longer carries two fields that no page prints; one new read tells an open link whether to read again. The link's read is otherwise what 209 and 214 made it. | **One new column** (the switch), false on every existing row, and **one new private table**, empty. No existing link changes what it shows. The security reader ran it at each build and at its final sha 6967dfa2: of 412 database functions only the link's read changed; its answer is byte-equal to the answer before 215 but for the new key and the two fields it no longer carries, for a visitor, a signed-in non-owner and the owner (96 of 96); a town with the switch off pays nothing on a save. Its word: stands. [CHAIR: the security reader's last confirm of 215 on the joined 214, owed at the third join.] |

### 3.1 The edge functions that change

Measured by `git diff --stat origin/master` under `supabase/functions` at 691ea8fdf4 (26 files):

- **`_shared`**: the four bundles (the engine, the AI grounding, the AI charter, the AI output schema) and their meta files, the analytics events bundle, the intent atlas bundle, the custom-content manifest. The close regenerates these bundles from the tree before the merge (section 7).
- **`engine-generate`** and **`engine-version`**: new (the engine service). It is used only by a build with `VITE_ENGINE_REMOTE=true`; `docs/DEPLOY.md` keeps that off until the service is proven.
- **`generate-narrative`**: a repeated request is refused before any charge, with two new messages ("This request is already being generated or has finished. No credits were charged for this attempt." and "This request key was already used for a different request. No credits were charged."); the refund rule (section 4.2, point 130).
- **`send-email`** and **`admin-actions`**: small changes.

## 4. The veto list

Each item is the chair's or a seat's call under your delegation. Each can be vetoed; say the point or the unit and the line.

**The full list, sentence by sentence, with old → new, where it prints, how often, the source path and whether it was found in the code: `docs/chair/2026-12-04/fifteenth/pr75/VETO-LIST-54-130.md`** (about 1,800 rows). Every quoted sentence in it was searched for in the line at 691ea8fdf4: rows found are marked CONFIRMED; rows the record gives but the code does not show word for word (a rule, a line built from parts) are marked PLAUSIBLE and say why. A small list of sentences the records claimed but the code no longer holds, each with its reason, is at its end ("NOT FOUND AT THE TIP"). The earlier points are in the two lists of 2026-11-18 (section 1).

How counts are given: "the 720", "the 900", "616" or "600" name the test populations each record measured.

### 4.1 The largest new bodies of text

1. **Daily Life** (points 90, 106, 108): about 166 + 412 + 34 new lines in the page's slots (what children are warned about, what a newcomer hears, the work, the market, the evening), and its own PDF chapter. The owner's page has one box of its own (13 lines); it never prints on a shared page, a player's view or the PDF.
2. **The state sentences** (points 89, 94, 110): 122 new sentences and their rewordings; six food lines and two wage lines reworded so the sentences that disagreed now agree.
3. **The people** (points 84, 93, 118): 67 goal and tie lines; 137 position lines on the people card; 70 new "How they deal" lines.
4. **The arrival paragraph** (point 85): 79 new lines.
5. **The safety line** (point 91): 98 lines.
6. **The trouble hooks** (point 96): 65 hooks drawn by what the town needs.
7. **The traditions card's descriptions** (point 88), the office titles by size and culture (points 78, 80, 81), and the culture-true titles (point 127).
8. **The voices** (point 126b): said-lines and their versions on the people's cards (counted in the list, not quoted one by one).

### 4.2 New rules that change what a page prints

1. **A power takes its article and its verb's number** (points 77, 79, 82); a person's second mention is a short name; a pronoun takes its case from the word after it (points 109, 111).
2. **No goal or tie wording twice in one town** (point 84); a secret fits its holder (point 85).
3. **Who rules** (points 97, 102): the page and the prose name who holds the seat, by the seat's own law; an empty seat says so (point 107).
4. **Fortune** (points 98, 100, 104): a ruler's standing against places of its own size, with a merit of rule and a lasting merit.
5. **The generation laws switched on** (point 113): a town's troubles are weighed by what it holds (points 115, 116).
6. **What the page says is true of its own place** (points 117 to 119), and **a saved town keeps its words when a pool is edited** (point 120: a line is picked by its own id, so an edit moves only the towns that printed it; extended to every other pick at point 121).
7. **A rename keeps the page** (point 124 and its units b to e): renaming a person or a power changes the name everywhere it prints, and nothing else; the refusals say why.
8. **Culture-true titles** (point 127): an office, a temple and a title take the town's culture's own word.
9. **Page truth** (point 128): page sentences that disagreed with the town's own record now read it before they print (the full list gives each).
10. **The seed's cut** (point 129): no seed is shown on any page, export or link; a new realm's default name is "Instant Realm"; the Terms, Privacy and Covenant pages say so in their new words.
11. **The security build** (point 130), by what it guarantees: staff-only actions refuse everyone else; the gallery's comments, votes, reactions and reports change only through the product's own actions; each account manages only its own uploaded images; a repeated AI request is refused before any charge, and a run that delivered nothing is refunded once.
12. **A shared page shows nothing a DM hid** (the public-page work of several points and migrations 207, 208, 209 and 214): no house, role or lever kept for the game master, and nothing of the owner's editing history; a relationship a page leads with is never one kept for the game master.

### 4.3 The close of 2026-12-04: what its cures change on the pages

The close's two acceptance reads looked at twenty towns at the product's defaults, on your page, the players' page and the
PDF, and stopped wherever a page contradicted itself or read worse than production. Each stop was ruled and cured at its
cause. Counts are each seat's own test towns ("of 600 births" means 600 new towns at the defaults, one hundred of each
size). The full list, line by line: `docs/chair/2026-12-04/fifteenth/pr75/VETO-LIST-CLOSE-ADDENDUM.md`.

**The PDF's chapter heads** (the HEADLINES seat; listed in `VETO-LIST-54-130.md`)
- Each chapter head now says only what the section printed under it bears out. "…has no crisis on its hands this season."
  is withheld; the economics head says "Its top export is X" in place of four forms that claimed a share of sales, income
  or living; "Viable: it feeds itself and needs no outside trade to survive." becomes the verdict's own first clause;
  "It sends out X" becomes "Export potential: X"; "It leans on magic to hold." prints only where an arcane practitioner
  stands with the defence; "the F is all that stands guard" only where one force prints; "and no organized force" only
  where none prints; the line about trade routes never over an isolated town; the food words band the percentage the food
  row prints. Contradictions found in 616 towns before: 411, 553, 206, 207, 150, 20, 3, 6 and 1; after: 0 of each.

**Faith and worship words** (FAITH-CURE)
- **Another culture's worship words** (AR-8): eight lines of the Faith tab's "temple ground" desk, and the PDF heading over
  them, now say "temple", "the rites", "sworn to defend it" and "the faith" in place of "church", "pulpit", "crusaders";
  e.g. "The temple in {settlement} hunts heresy openly …". Church or crusader words in that line: 51 of 600 towns → 0 at
  the defaults (128 of 600 → 0 with religion high). The heading reads "The faith and the town's other powers".
- **The rest of the war-and-faith text** (AR-8c): one more line, "… no muster lists and no rolls of the faithful …" (was
  "no parish books"). Three church words written into a stored town at birth stay (a named limit).
- **No magic, no line about magic** (AR-8b): eight lines that say magic is worked or preached against are withheld in a
  town where magic does not work (no new words).
- **A heresy hunt is not called past** (AR-10): the headline "There is a wariness in how people here speak of doctrine …
  the habit of caution has outlived the danger that taught it" is withheld where the town's faith hunts heresy now: 6 of
  600 towns with religion high → 0 (0 of 600 at the defaults).
- **The power that holds the seat** (AR-13, AR-13b, AR-13c): the card of the power holding the governing seat no longer
  says it stands outside the seat or has no office of its own (AR-13), or that it has little say (AR-13c: 42 and 36 cards of
  600 towns → 0); the line that says the holder sits on the council prints only where one of its members does (AR-13b: 7
  and 8 of 600 towns move). A players' page
  follows the same rule; that row is described to the chair only.
- **Care for the sick** (AR-15): five Daily Life lines saying no one tends the sick are withheld where clergy care stands
  (6 of 600 → 0). **"Those who work magic here …"** (AR-15b) is withheld where no practitioner is found; "Magical help is
  hard to come by here, however much it is wanted." prints instead (22 of 600 → 0).

**The players' page** (PAGE-CURE; the guarantees only)
- **Who holds a seat** (AR-1): a players' page names a seat-holder, an office-holder or a member only as its own seat row
  and people list show them; where it names no holder it says "No one is named to its seat." (an existing sentence). The
  defence tab's ring note on the players' page agrees with the people that page shows. Your own page is unchanged (2,100 of
  2,100 towns byte-equal).
- **A person's category and a power's chip** (AR-4, AR-4m): a players' page prints a person's category line only where it
  prints that person's role; no power's chip, and no chip on the ruling line, tells anything that page withholds; the
  players' search matches only words the page prints. Your own page is unchanged (1,400 and 210 towns).
- **Two Foundations rows** (AR-3): "Criminal opportunity" and "Law & order" are not printed on a default party-link page;
  every other Foundations row prints as before; your page always prints both (700 of 700).
- **Titles on the players' page** (AR-17): the players' card carries no sex, so a title whose pool holds a man's and a
  woman's form now prints the pool's own neutral form: "Host" or "Innkeeper" or "Taverner" (was "Landlord"), "Merchant"
  (was "Merchant Prince"), "Dairy Farmer" (was "Dairyman"), "Sovereign" (was "King"), "Hedge Wizard" (was "Cunning-Man"),
  "Toll-Keeper" (was "Tollman"); "Maharaja", "Raja" and "Lord" are withheld where the pool has no neutral form. Women
  given the man's form: 277 cards in 217 of 700 towns → 0. Your own page: 7,960 of 7,960 cards identical.

**The PDF's sections** (PDF-CURE)
- **Nothing sold from an abandoned house** (AR-14, AR-14c, AR-14b): a service of an abandoned venture prints as
  "{service} (Abandoned: a failed venture.)" (failing: "… (Failing: a failed venture.)") and leaves the buyable count; a
  category card's "{n} options" counts only buyable rows; a chain whose only house here is the abandoned one shows no
  "Running", no "EXPORT yes" and no outputs, and the chain counts drop with it (3 of 600 PDFs; 2 to 3 of 610 towns per row).
- **The Institutions strip** (AR-16): "Impaired 0 · Degraded 0 · Vulnerable 0", printed in 600 of 600 PDFs whatever the
  town held, is withheld; the strip reads "Total {n} · Categories {n}".
- **"Feeds itself" in a town that imports** (AR-18): the food callout reads "What is grown here and brought in meets what
  people eat each day, with nothing spare against a bad year." where the balance is level and food comes in (200 of the
  218 of 600 level towns); the old sentence stays where nothing is imported.
- **"Watch to population"** (AR-22): the figure, beside the chapter's own "about one for every hundred people", is
  withheld; the readiness strip reads "Readiness · Safety · Food resilience" (600 of 600).
- **Raw keys** (AR-25a, AR-25b): the State snapshot names an active threat by its label ("Active threat: Under Siege",
  "Disease Outbreak", "Under Occupation", "Wartime"; 17 of 600 PDFs printed a raw key); a resource key inside a person's
  stored goal prints as its label (e.g. "… bringing mountain timber in …").
- **Mentors are elder** (AR-24): a mentor tie whose teacher was the younger person is written with the two names exchanged,
  so the elder teaches: 1,310 of 2,754 mentor lines → 0 younger teachers; no draw moves; old saved towns print as stored.

**Economy, defence and state lines** (CLOSE 2)
- **One export, or many** (AR-2): "Single-export dependency" and "Diversified exports ({n})" read the exports the page
  prints, not the stored list (9 and 8 of 600 towns move; the driver's count recounted in 264 of 408).
- **A wall with no gate** (AR-5): "The walls keep most trouble outside." is withheld where the walls have no gate (16 of
  600 small towns; new towns only, a saved town keeps its sentence).
- **The internal-security row** (AR-6): its line now opens "Safety: {label}." (was "Internal security: {label}.") in every
  PDF and on the Defense tab.
- **Money short in a well-off town** (AR-7): "Money is already short; a long crisis would empty the reserves." becomes "A
  long crisis would empty the reserves." where the town is prosperous or better (34 of 1,200).
- **Crime and who governs** (AR-9): "Crime well-suppressed" is withheld where the governing power is criminal or the
  Foundations grade criminal opportunity Elevated or higher (57 of 310 towns that printed it at the defaults).
- **The public read path** (CL-1, CL-2, CL-3), by guarantee: your own words on a thing a shared page hides are withheld
  with it; the server's copy of the rule for what a shared page is served and the app's copy agree; and at every step of
  the database changes 205 to 214, a shared page is served nothing beyond what production serves today. No wording
  changes. The security reader's verdict is "stands, with named limits"; the limits are in its record and section 10.
- **A walled town with no gate of record** (AR-5b): the walls sentence is withheld in every band (88 of 1,200 towns
  printed one before; 0 after). No new words.
- **The pay line in a well-off town** (AR-7b, AR-7c): where the page reads the town as Comfortable or better, the money
  line's lead about money already being short is withheld; the row's badge is unchanged. AR-7b: six lines of 1,200.
  AR-7c (the same rule, one band lower): 123 of 1,200 (short 94, late 25, none 4). See question 5.
- **The economy desk's export sentence** (AR-2b): it follows the list the page prints (2 of 600 move: ar-village-6 now
  reads "There is no trade out. …", ar-thorp-67 "Ask what this thorp sells and you get one answer, …"). A saved town
  keeps its stored sentence until it is next saved.
- **"Active threat:" on your own page** (AR-25c): printed a raw internal key in 47 of 600 towns (wartime 21, under siege
  15, plague 10, occupied 1); it now prints the label the PDF prints. 0 after.
- **"N vulnerable supply chains"** (AR-27) now reads "N supply chain(s) short of a resource" (426 of 600 towns print
  it): the count was of chains short of a resource, and the old word read as a risk grade beside the page's own.
- **Relationship lines on a shared page** (CL-5): a line whose other party's role the page withholds prints without its
  describing sentence(s) (1,908 lines in 284 of 700 shared pages, 9.9% of lines). Your own page is unchanged.
- **The lead relationship on a shared page** (CL-5b): where one of its two parties is a person the page withholds, the
  lead prints without its sentences and the "Notable Connection" does not print (37 of 700 shared pages). Your own page
  is unchanged in all 700. A guard (CL-5c) keeps the relationship narrative from picking a line with no sentences.
- **A handler's name** (AR-28): on your own page and PDF, "handled by" and "through" do not name a handler who leads or
  sits in another independent criminal power of the town (9 towns at the defaults: 19 lines; 46 with the criminal dial
  high: 137 lines). The governing power is not counted as "another". No new words.
- **The "workshop" sentence** (AR-14e): "A visitor at X may find a workshop ready to work and waiting on goods that no
  trade in the place makes." no longer prints for a stalled chain that is not a craft chain (a garrison, a
  fortification, a caravan trade); the page prints another line of the same pool (16 of 600 towns: garrison 7,
  fortification 4, caravan trade 3, fur trade 2). The five lines it becomes are in the veto list.
- **Five follow-ups to the PDF's chapter heads** (HEADLINES, at the second join): no head changes its words (6,776 of
  6,776 heads byte-equal over 616 towns). The four re-worded economics heads are entered in their register; the head's
  no-force condition and its food words are worked out as the chapter works them out; one reader names the "Arcane
  Support" row for the head and the Defense tab alike.
- **The order of two passes** (CL-4): a test now holds the shared page's cure to the same answer whichever of its two
  passes runs first (4 of 4). The security reader: stands. No page changes.

**The ten, built on your order of 2026-12-05** (each is its builder's measure on 600 generated towns unless it says
otherwise; the readers' confirmation is at the third join):

- **A governing power's description says what kind governs** (D-1): a description that claimed one kind of rule for a
  town governed by another no longer prints (11 of 600 at the defaults → 0; 15 of 600 → 0 with the kind dials high).
  The governing card is left with no description in 3 and 8 of those towns; all 11 read whole on your page, the
  players' page and the PDF (name, kind, power and the members line; no empty box).
- **A criminal power's handler is its own** (D-2): at birth, an agent's handler is no longer drawn from another
  criminal power (towns holding one: 10 → 0 at the defaults; 98 → 0 with the criminal dial high). **This changes what
  a seed generates** in 9 of 600 towns at the defaults (46 with the dial high); no other town moves; a saved town is
  untouched.
- **The two residues of that** (D-3, D-3b): on a new town the tie and goal lines that named such a handler are gone
  (0 / 0). On a town saved before, the tie between the two people stays (true of that record); the goal lines that
  restated it are withheld at every place a goal prints (D-3b): 6 lines in 5 towns at the defaults, 46 in 29 with the
  criminal dial high. No card is left empty; a card left with no goal line prints no "Wants" label. No new words.
- **How councils are filled** (D-4): where one kind of power rules (mages, merchants, clergy, soldiers, guilds) and
  fewer than two of the council's top three are of that kind, a new town now seats people of that kind second and
  third, from the power's own members. The first seat is kept. Only seats the generator rolls are re-dealt, never a
  seat it guarantees to another holder. Measured on 1,200 births (600 at the defaults / 600 with the kind dials high):
  councils short of two of the kind 74 / 95; cured 48 / 57; not curable because only a guaranteed seat could give way
  11 / 10; no one of the kind in the town 15 / 28 (section 10, item 21). Towns where D-1 has to withhold its line:
  11 → 1 / 15 → 5. "Sit in the council" lines: 272 → 272, in the same towns. **This changes what a seed generates** in
  125 of those 1,200 towns: in a moved town the ties, the conflicts and what else is dealt from a person's rank are
  dealt afresh, once, and agree with each other; a saved town is untouched. The larger half (people joining a power,
  or made for a seat) is not built. You were told its size in the chat; it is one unit and can be left out, yours to
  veto until the last join (question 16). Its final commit is 0c4a1e1c46 ("D-4 FLOOR", on 693bcfabc9); the lane is
  final at d52c329a79. The comparison with its neighbours, run before the commit (328 test files and the lint suite,
  read by what each failure says), found nothing newly red. In all 125 moved towns the ruling three are the seats
  (125 of 125) and no new contradiction was found. The line that says what kind governs (D-1) prints in 108 → 118 /
  128 → 138 towns. What "dealt afresh" reads like, one goal line in one moved town: "Beat Noor al-Jazari at something
  this season, in front of people who matter." → "Beat Sharif ibn Tufayl at something this season, in front of people
  who matter." Ruled by the chair, yours to overrule (question 18): the seating acts in a town of either seat law. One
  residue is a named limit (section 10, item 26).
- **"Failing: a venture going under."** (D-6) replaces "(Failing: a failed venture.)" (16 rows on the page, 25 prints
  in the PDF, 7 of 600 towns). The pin on that row's length is amended to at most five words. Yours to veto.
- **The criminal-governance flag stands on a criminal power** (D-7, D-7b): the desk line no longer prints for a house
  that only shares a word with a criminal trade (3 of 1,300 towns). At its source (D-7b), a smuggling waypoint alone no
  longer raises the flag in a new town with no criminal power: 3 of 2,000 births change, the other 1,997 are
  byte-equal, and no word of criminal governance is left in the three. **This changes what a seed generates** in those
  3; a saved town keeps what it stored. The town draws wordings the app already had. Vatansaray: "Unstable — criminal
  governance" → "Vulnerable (decisions shaped from outside)"; "Dangerous — Criminal Governance" → "Moderate"; "The
  criminals are the government here. …" → "People here watch over one another's doors, and word of any trouble
  travels fast."; the gang's court rows, the crime type and a hook go. Kilfield and Drumshaw: the court rows, the
  crime type and the hook go (Drumshaw's crime type → "Background crime").
- **The export sentence's slot** (D-8) is filled from the export the page prints, not the record's first (latent: 600
  of 600 towns byte-equal today).
- **Two test tools repaired** (D-9a, D-9b): a matcher no longer reads "far from clean" as a claim of clean (one false
  over-claim struck: 20 → 19); the register's walker sees helper functions (452 → 462 readers registered, once, by a
  declared widening). Of the ten it now sees, four are lawful and six are registered as debts. Three of the six were
  measured against the fact's own home on 600 towns at the defaults and 600 with the criminal dial high: 0
  disagreements. The other three are D-11 below. No page changes.
- **A rewritten role reaches the titles** (D-10a and its two amends): on a shared page, where the game master has
  rewritten a person's role, the person's title and their house's title follow the role, unless the game master edited
  the title itself; your own "player view" preview shows the same. E.g. after a role is rewritten to "the
  river-warden", the honorific "Overseer" → "River-warden" and "Head Shepherd" → "River-warden", and the players' card
  reads one hat where it read two. The security reader's run over 240 towns with every role rewritten (10,758 cards):
  the born words stand in no title, and the preview equals the page on 9,998 of 9,998 cards. Its word: stands. The
  second amend keeps the rule's cost in step with the town's size (a town of 2,000 cards: 10.6 times the work → 1.08)
  and changes nothing printed (240 of 240 towns byte-equal). Limits: section 10, items 14, 15 and 17.
- **A power the veil covers** (D-10b(i)): the shared page's record carries no more of two of that power's attributes
  than the page prints. Nothing printed changes (the players' Power and People tabs are byte-identical in 900 of 900
  towns). The security reader: stands. See section 10, item 12.
- **A successor keeps the game master's word** (D-10c): where the engine creates a character to succeed one whose role
  the game master reworded, the new card's house title does not bring the old word back. No draw moves (300 towns
  with every card replaced: rosters byte-equal in 300 of 300). The security reader: stands. Limit: section 10, item 16.
- **Two tests of one fact, measured** (D-11): the two never disagree on a generated town (0 of 78,795 houses and 0 of
  7,866 power rows over 2,100 towns). No page effect and nothing built; it stays a registered debt. Its cure would
  change what a seed generates and is after the deploy.
- **Relationship rows on a shared page** (D-12): the row's role line joins only the parts it prints, so no separator is
  left hanging around a role the page does not print (was "· inseparable ·", "the garrison commander · mortal ·";
  2,300, 1,908 and 2,701 such lines over 700 towns in each of three modes → 0). No new words; your own Relationships
  tab is byte-equal in 700 of 700. The security reader: stands. One note is left as it is: question 15.
- **The trade sentence on a shared page** (D-13): the players' page's sentence about what the town sells is counted
  from the export column that page shows, recounted at every save (2 of 2,100 towns disagreed; 0 after; exactly those
  2 stored sentences move; your own pages are byte-equal). Nektarrema: "Ask what this thorp sells and you get one
  answer, …" → "There is no trade out. Whatever surplus there is stays, and is eaten or worn here."; Knockwell: "A
  merchant who comes to Knockwell for one thing usually leaves with two or three." → "Ask what this thorp sells and
  you get one answer, …". About 112 thousandths of a second more on a save of the largest metropolis. The security
  reader: stands. Limit: section 10, item 19.
- **The income sentences on a shared page** (D-13b), by the guarantee it is to restore: every sentence the players'
  page prints about the town's income is counted from the income rows that page shows, recounted at every save.
  Built at 78793d9b90 (PDF-CURE). The stored sentence moves in 31 of 600 towns at the defaults and in 104 of 600 with
  the criminal dial high, that one sentence only; your own page moves in none. Three of the moved sentences, before
  → after, yours to veto. Cnocleigh: "Cnocleigh's biggest trade earns a real portion of its living, but none of its
  trades could carry the place alone." → "Cnocleigh lives on many trades, and no one of them carries the metropolis."
  Yekegol: "Ask what Yekegol lives on and you will hear more than one trade named." → "Yekegol would hardly notice
  losing one trade, but could not stand losing several at once." Mahapeth: "Mahapeth's biggest trade earns a real
  portion of its living, but none of its trades could carry the place alone." → "Mahapeth is not known for any one
  trade; it lives on many small ones." The wordings state the leader's share of what the page prints and never a
  remainder. The shadow-economy sentence prints nothing on a players' page at rest, held by a test. One standing
  test is amended as the ruling's consequence (`tests/components/publicProseEquality.test.jsx`): a line of your page
  may be missing from the shared page only where it holds your income sentence and the shared page holds the same
  line with its own income sentence, every other character equal (429 of 429). The security reader, by its own run
  on 600 births (300 at the defaults, 300 with the criminal dial high): the stored income sentence equals the same
  sentence drawn wholly on the page's own record at rest in 600 of 600; its 14 wordings state the leader's share as
  printed; no other economy sentence moved; the amendment to the standing test is as narrow as claimed. Its word:
  stands. Three defence sentences were measured with this unit and stay as a named limit (section 10, item 25).
- **Two of the ten are not built, on your word** ("Do what you recommend"): the stability line on a shared page (D-5)
  and the list of contenders for the seat (D-10b(ii)). Section 10, items 10 and 11.

**One more players'-page unit, from the security reader's read of D-13b** (GUARD-LINE; PAGE-CURE, on
`lane/guard-line-2026-12-05`; the guarantee only)

- **The guarantee:** on a players' page, the sentences of the defence card that are written for the game master
  are answered on the houses the page itself shows; two towns whose pages show the same houses print the same
  sentences; where the owner shows a house the sentence follows; where he hides it again the sentence goes. A game
  master's own edited line prints as he wrote it.
- **As ruled:** display only. No new town changes (byte-equal on the 600 births of the measure), and your own page
  and the PDF are byte-equal. A standing test renders the whole players' page at rest for a fixed set of towns, so
  that a later change that forgets the rule fails.
- **Ruled not a defect:** a game master who opens the criminal-structure block or the hooks tab on a players' page
  shows what those hold. The block's help text is queued for after the deploy (section 11).
- **Built** on `lane/guard-line-2026-12-05` at 064657d3a6, one commit. The builder's counts, on 600 births (200 at
  the default dials, 200 with randomised priorities, 200 with the criminal dial at 60 to 100), the party link at
  rest. On the players' page, for the four sentences, before → after: on a stamped page 155 → 0, 1 → 0, 0 → 0 and
  0 → 0; on an unstamped page (section 10, item 36) 155 → 0, 1 → 0, 1 → 0 and 0 → 0. The players' Defense tab
  changed in exactly 155 of the 600 towns. Births, your own tabs, the PDF's line and the gallery page are byte-equal
  in 600 of 600. The test `tests/security/houseChosenClausesOnPlayersPage.test.jsx` passes 15 of 15, and six
  deliberate breaks of the code each turn it red. The security reader's re-run on its own corpus (its 600 at its own dials, 48 more and 120 further births; the
  players' Defense tab rendered with every fold open): stands. Printed on a stamped page / printed on an unstamped
  page / stored, before → after, for the four sentences: 251 / 251 / 251 → 0 / 0 / 251; 21 / 21 / 21 → 0 / 0 / 21;
  0 / 1 / 1 → 0 / 0 / 1; and the fourth, which no birth of its corpus reached, on 12 constructed towns: 12 / 12 / 12
  → 0 / 0 / 12. Shown again, the sentence returns in 273 of 273 cases; hidden again, it is gone in 273 of 273. A
  town against the same town less its hidden houses prints identical descriptions (392 towns). A game master's
  own edited lines print as written (62 of 62). No other players' tab prints either description a second time (19
  tabs, 251 towns: 0). Your record, your Defense tab and the PDF are byte-equal (768 of 768). The builder's 155 and
  the reader's 251 are two corpora at different dials.

### 4.4 New at your asking: a party link that follows the game master's saves

Built by the LIVE seat on `lane/live-page-2026-12-05`, final at 6967dfa2 (migration `215_party_link_live_stamp.sql`).
It is for the party link only; the gallery page keeps its own Snapshot or Live setting.

- **The switch.** On the game master's share bar, **off by default** and off on every existing town: "Update open
  pages live" · "Players with the link open see your changes within a few seconds." If the switch cannot be saved:
  "Live updates could not be changed. Try again later." With it off, the link behaves as before.
- **What a player sees.** With it on, a player who has the party link open sees the page change after the game master
  saves, without reloading. The tab, the open card and the place on the page are kept, and the page says "Updated just
  now." It says so only when what it prints has changed.
- **How it asks.** The open page asks every 5 seconds while its tab is visible (the gap can lengthen to 60 seconds)
  and asks nothing while the tab is hidden. The question carries the link's own address and nothing else; the answer
  says only whether to read again. The town itself is then read through the same guarded read as a first visit. A
  revoked link shows today's "not available". A page loaded before this release does not ask at all.
- **What it costs.** A town with the switch off pays nothing on a save. With it on, a save takes longer: on a test
  database the security reader measured about 2 seconds for a metropolis of 449 KB, against 29 thousandths of a second
  with the switch off. The game master sees nothing new: the existing "Saving n change(s)…" chip stays a little
  longer. Nobody has measured the hosted database; that is the read in step 1 of section 2.
- **The bounds.** The live follow runs for a town of at most 182 people's cards, 182 relationships, 200 institutions,
  100 powers, 100 supply chains, 31,000 stored values and 1,500,000 bytes: each at least twice the largest the
  generator makes (91, 91, 100, 10, 38, 15,443 and 474,766). The costliest town inside all the bounds costs 2.0 to 2.3
  times the largest generated town. A town over a bound, which only hand-written content can make, is saved as always
  but without the live follow: an open page shows the change at its next reload, and nothing tells the game master
  (section 10, item 20). An error in the comparison that the database can catch leaves the save to go through and
  the open page untold; a timeout is the one case nobody could test (step 1's read).
- **The security reader's word**, by its own runs at each build: at 6967dfa2 it stands on all four of its points. Of
  412 database functions only the link's read changed; its answer is byte-equal to the answer before 215 but for the
  new key and two fields it no longer carries, for a visitor, a signed-in non-owner and the owner (96 of 96); the
  new helper functions are closed to visitors and signed-in users. Not checked by it: timing on the hosted database.
- [CHAIR: the LIVE seat's re-run of its tests on the joined tree and the security reader's last confirm of 215 on the
  joined 214. Both are owed at the third join.]

The four wordings in quotation marks above are yours to veto.

### 4.5 New at your asking: the magic shop, hiring and property

**The fault you asked about.** Measured at the defaults by the HEADLINES seat on 600 births: in 245 of 600 towns a
house's description, a chain card or the export list named a magical good or service that the Services tab did not
offer (thorp 0, hamlet 0, village 20, town 39, city 87, metropolis 99, of 100 each). The scroll scribe's description
said "Spell scrolls for sale" in 118 of 118 towns that hold one, while its menu sold letters and legal papers.

**The magic shop** (unit MS-1, PDF-CURE). One list now stands behind every line that names what a town sells, buys or
makes. Each count is its builder's, on 600 births at the defaults.

- **Routes 1** (the Summary, the price list, the PDF's fallback chain table): the Summary's "Exports:" line follows
  the exports column the page prints. 334 of 600 towns change, that line only; 90 items take the column's own
  "(transit)" mark. "Exports: Medicinal herbs, Wild honey, Transit trade, Coal." → "Exports: Medicinal herbs, Wild
  honey, Coal."; "Exports: Furs and pelts." → "Exports: Furs and pelts (transit)." The price list reads the same list
  (0 printed lines move: at the defaults, with no campaign, the price section shows on no page, 0 of 600, and it
  appears only on your page where a campaign moves a price; the PDF has no price list). The PDF at the defaults is
  byte-equal in 600 of 600. The PDF's
  fallback chain table (the "killswitch" table: it prints only if the PDF's drawn chains are switched off, and they
  are on by default) drops an output the page does not print: "Grain & Bread · Running · OUT Baked goods" → "Grain &
  Bread · Running" (with the drawn chains switched off: 540 of 600 PDFs change, and 347 rows have no OUT cell).
- **Routes 2** (the leading export): the quick guide's "Its leading export is …", the dossier's summary, the PDF's
  summary and the cover all name the first export the page prints, and agree in 600 of 600. The guide's line changes
  in 30 of 600 towns (27 name another good, 3 drop the clause); the whole PDF is byte-equal in 600 of 600. "… Its
  leading export is transit trade." → "… Its leading export is coal."; "… Its leading export is furs and pelts." →
  "… Its leading export is furs and pelts (transit)."; "… Its leading export is toll revenue." → "… Its leading export
  is healing waters (bottled)."; where the page prints no export, "The economy is struggling; the food supply is
  under pressure. Its leading export is transit trade." → "The economy is struggling; the food supply is under
  pressure."
- **Routes 3** (the import side, and two more lines): the fallback chain table's cell prints its own card's list (95 of
  600 towns, those cells only): "NORMALLY YIELDS Processed textiles, Dyed cloth, Fine textiles" → "NORMALLY YIELDS
  Processed textiles, Fine textiles". The price list's imports follow the imports the page prints (its import quotes
  3,637 → 3,540 over 63 of 600 towns; the tab's printed text changes in 0 of 600), e.g. Buys: "Route maps and
  intelligence, Incense and votive candles, …" → "Incense and votive candles, …". The quick guide: "…held by clan and
  caravan." → "…held by clan." (1 town). On a shared page the line "It survives by …" names only exports that page's
  own column prints: "It survives by grain surplus and transit trade." → "It survives by grain surplus." (85 of 600
  shared pages). On your own page that line is unchanged in 600 of 600 and stays as ruled: "what the town lives by,
  not its export list".
- **Routes 4** (the "bought-in" line; 3bdd8d50e3): the general desk's line about what the town buys in names a good
  only from the imports the page prints; on a shared page it reads that page's own record. Measured on 600 births at the defaults and 600 with the criminal dial high, on three surfaces: the line names a
  good in 144 and 137 towns on every surface; a named good that the Imports column withholds, 0; a bought-in line
  over an empty column outside a siege, 0. Against the commit before it, 0 of 1,200 towns move on your page (both
  views) and on the party link at rest, and the whole PDF moves in 0 of 600.
  - **The siege wording.** The pool holds siege lines that name the good in the past tense, and under a siege the
    Imports column prints nothing. Two readings were measured. Reading A (the column as the siege cuts it): 9
    besieged towns of 1,200 would lose their siege line, for an unrelated sentence or for silence. Reading B (the
    list before the cut): 0 of 1,200 move. **Ruled: B**, yours to overrule. In the 1,200 there are 8 and 8 besieged
    towns; a siege line names a good in 5 and 1 of them on each surface, each from the page's own list, and none off
    it. In a siege test of 300 births with the criminal dial high (167 with a withheld house): 289 siege lines, 80
    naming a good on each surface, 0 naming one off the page's own list.
  - **One town built for the case no generated town holds** (Khānkot: a real birth, a siege applied, and an import
    that only your own list holds put first). The players' line reads: "Khānkot bought its grain from outside, and
    since the siege nothing has come in; what is left is being made to last."
  - **Where the page prints no imports**, pinned on Ringworth with its imports emptied: where it is not an
    entrepôt, no line; where it is one, "Some of what changes hands at Ringworth came from somewhere else first.";
    with its list, "Ask where Ringworth gets its incense and votive candles and somebody will point you at the
    carts."
- **The rule**: a magical good prints as a chain's output, as an export, on the price list or in the list of what is
  made locally only where a house the town holds sells it, and the rule never empties a list or a card that prints
  something today (the chair's ruling 4). It reaches the app's own chains; a chain a user defined prints as its
  author defined it. Towns naming a magical good that no row offers: 216 of 600 before the buy/hire rows below, 165
  with them, before the rule.
  - **As built** (the rule is commit 0248f966a3; the lane's final is e32398b093), counted on 600 births at the
    defaults with the buy/hire lane's last commit and the Bardic college's row (question 21) merged in, against the
    same merge without the rule; your page and the shared page at rest move alike. 155 of 600 towns change: the
    Exports column in 86 towns (121 entries); 174 chain cards (238 outputs); the price list's quotes in 65 towns (in 7 of
    them the same goods in another order; a count of what the list would quote, not of printed lines, since the
    section shows on no page at the defaults); "Local production" in 89 towns (101 entries). In the measure before the
    final the leading export changed in no town of the 600; it is held by a built case (Silbersteig with the potion
    put first: the guide, the dossier, the PDF's summary and the cover all name "Medicinal herbs"). The earlier
    measure, before the build and before "ANY" (242 towns; 619 chain outputs and 172 exports), by the family
    withheld: magic items 167, spellcasting 153, enchanting 136, magical entertainment 129, potions 104,
    identification 94, reagents 8.
  - **Ruling 4's named limit.** 0 cards and 0 lists are emptied. 62 cards in 58 towns, which the rule would have
    left empty, print as they did (Qingyuan, a village: herbalism, "Potions and elixirs"; Collecastra, a town:
    alchemy; Weiba, a town: magical goods). The same at the lane's final. Section 10, item 27.
  - **A label that names two families: ruled "ANY"**, yours to overrule. A label of a class of trade stands where
    the town carries any part of the class. The measure, 600 births: "Alchemical trade (potions, reagents)" as an
    export, both parts sold in 48 towns, one part in 38 (13 and 25), neither in 3; "Arcane services
    (identification, enchanting)" as an export, both in 72, one in 26, neither in 19; "Alchemical products" as a
    chain's output, both in 6, one in 2, neither in 2. Under "ANY" the rule withholds 22 exports and 2 card outputs
    (23 towns); under "EVERY" it would have withheld 86 and 4 (83 towns). At the lane's final, by example: Fjordnes
    and Krasnosk each sell one part of a class of two and keep the class; Rundbrücke sells neither part and loses
    it.
  - **"LOCAL", ruled into the same rule.** A third list in the same place, "Local production" (the Economics tab
    and the PDF's list), printed magical goods no house offers in 109 of 600 towns, 123 entries (Silbersteig:
    "Potions and elixirs"; Kamalahalli, Nahrkarez and Palaioousa: "Spellcasting (minor)"). The same rule reaches it
    in the same commit: one family; "ANY" for a label of two; ruling 4's guard; each page read on its own record.
    At the lane's final the rule changes that list in 89 towns (101 entries).
  - **Named, not built** (each a named limit: section 10, items 30 and 39): the income row "Spellcasting Services"
    prints in 150 of 600 towns, and at the lane's final none of the 150 lacks a row offering spellcasting, so it
    contradicts no line; and the price catalogue reads "Ritual components" as the good "Arcane reagents", so a
    town where no house offers reagents can still hold a price for "Arcane reagents" (277 of 600 towns on the list
    itself; the price section renders in 0 of the 600 at rest). The second is older than the rule.
  - **The lane's final:** `lane/pdf-cure-2026-12-04` at e32398b093, pushed at 14:53 UTC on 2026-12-05, five commits
    on 3bdd8d50e3: 0248f966a3, the rule (one family, "ANY", "LOCAL"); ec74e0dec9, the merge of the buy/hire lane's
    last commit 1c1efc497; 88b8dd649c, the Services venture's pinned figures (Novoichi: 39 rows, 37 buyable);
    b291c54b9e, the Bardic college's row (question 21); e32398b093, the "view as player" screen (below) and the
    rule's audience (section 10, item 38). [CHAIR: what is left after the rule, by family and in "Local
    production", at the final is not in the record; owed by PDF-CURE.]
- **On a shared page**, by guarantee: these lines print nothing that page's own columns do not print. The security
  reader's runs on 600 shared pages: the Summary's "Exports:" line equals the page's export column in 600 of 600; the
  guide's leading export is the column's first item wherever the clause prints (526 of 526; 75 print none). On
  routes 3, by its run on 1,000 shared pages: the line "It survives by …" names no export the page withholds (0 of
  1,000) and the six rows beside it carry no name the page withholds (0 of 1,000); of 5,611 import quotes on the
  price list, 0 lie beyond the imports the page prints, and 0 are quoted where a siege stops trade. Its word on
  routes 1, 2 and 3: stands. For the rule, a case is built on Caerby, a town where one family is offered only by a
  house the page withholds: your card reads "Herbal remedies, Potions and elixirs", the players' card "Herbal
  remedies". On route 4 (3bdd8d50e3), by its
  run on 600 births, 120 of them under a siege: the bought-in line names only a good of the list the page is handed
  (a withheld import 0 times; 34 siege lines name a good, each on the page's own list before the cut). Its word on
  route 4: stands. It read the lane's final (e32398b093) by its own run on 600 births; two of its four points are
  here, and the other two are with the buy/hire rows and the "view as player" screen below. The rule: the owner's
  answer and the player's answer differ in 0 of 4,223 magical labels; the rule's decision on a players' page reads no house
  the page withholds; a players' page prints no trade entry, card output or price quote that the same town with
  only its shown houses would not print (382 towns compared; 0); a house hidden again prints as at rest (0
  differ); no players' page, and no PDF, reaches the owner's answer. Its word on the rule: stands. The Bardic
  college's row (question 21): 257 "Illusion shows" rows on players' pages, 24 of them at a Bardic college, each
  under a printed house with a row of its own (0 exceptions); 198 cards print "Magical entertainment", each where
  the page offers the family (0 without). Its word: stands.

**Hiring, and property, land and permits** (unit BH, the buy/hire seat, `lane/buy-hire-2026-12-05`). Eighteen new
rows on the Services card and under the house that gives them, in the PDF's Services and Institutions chapters too.
Each row is worked out when the page is opened, from the houses the town holds. Nothing is stored and no new town
changes (600 of 600 births byte-equal), so a town saved before this release gains the rows when it is opened. No row
carries a price (no row does today). A row prints once in a town, under the first house of its list that the town
holds and whose own menu does not already sell the same thing. It prints only from a house that is running, never
from a failed or failing venture. The house's name prints as the page prints it for the town's culture.

| Row and its line, as printed | The house it prints under | Held back where | Printed in: towns · cities · metropolises, of 100 each |
|---|---|---|---|
| "Spell scrolls: Written spells, from minor charms to greater workings." | Scroll scribe | magic does not work | 6 · 62 · 92 |
| "Magic items: Finished pieces, and work to order." | Enchanter's shop | magic does not work | 0 · 55 · 94 |
| "Spellcasting: Spells cast for a fee." | Wizard's tower | magic does not work | 9 · 35 · 0 |
| "Illusion shows: Performances with illusion and conjured light." | Multiple theaters, else Theaters | magic does not work | 4 · 46 · 99 |
| "Mage hire: Contract a mage for a journey or a season. One can be spared." | Mages' guild, Mages' district or Academy of magic | magic does not work | 3 · 41 · 100 |
| "Priest hire: A priest to travel with a company. Others keep the rites." | Great cathedral, Cathedral (only in a place of 10,000 or more), else the parish churches | the town's faith is contested | 100 · 100 · 99 |
| "Grove guide hire: A keeper of the grove to lead travellers through wild country." | Elder Grove Council | the town has no open route (an isolated town) | 15 · 26 · 57 |
| "Thief hire: Locks, ledgers, and quiet entries. For a fee or a share." | Thieves' guild, Thieves' guild chapter or Underground city | gives way beside a stored "Burglary" row | your page 0 · 23 · 68; under the players' page's guard 0 · 18 · 62 (see "On your own page" below) |
| "Pit-fighter hire: A trained fighter as guard or champion." | Gladiatorial school, Colosseum/arena or Fighting pits | gives way beside a stored "Gladiator hire" row | 12 · 24 · 90 |
| "Route guide hire: An experienced guide for a party or caravan." | Caravan masters' exchange | none | 0 · 72 · 0 |
| "Performer hire: A singer or player for the road or a patron's hall." | Bardic college or Multiple theaters | none | 0 · 47 · 99 |
| "Pilgrim escort: A brother or sister to travel with pilgrims." | the monasteries | the town has no open route (an isolated town) | 0 · 61 · 98 |
| "Artisan hire: A maker to brew and mend on the road." | Alchemist quarter or Enchanter's shop | none | 0 · 73 · 96 |
| "Land tenancy: Hold fields or a plot from the lord, for rent or service." | the lord's house: Lord's steward first, then Lord's reeve, Village reeve (added by BH-6), Lord's appointee, Noble governor, Royal seat | the town has no sovereign; the governing seat is vacant; the town is occupied | 7 · 19 · 16 (thorp 3, hamlet 10, village 23; village was 5 before BH-6) |
| "Land claims: Claim unworked ground by clearing it. First to work it holds it." | whoever speaks for a small place: Village headman, Village elder, Informal elder consensus, Household elder, Head-of-household consensus; where a thorp, hamlet or village has no governing house, the place's own land house (added by BH-7): Common grazing land, then Farmland, then Subsistence farming | the town is under siege or occupied | your page: thorp 90, hamlet 86, village 73 (were 50, 42, 32 before BH-7); the players' page: thorp 50, hamlet 86, village 73 |
| "Property sales: Buy or lease a house or shop." | Town hall or City hall | the seat is vacant; the town is occupied or under siege | 93 · 97 · 93 |
| "Land sales: Buy or rent fields, pasture, or building plots." | Town hall or City hall | the seat is vacant; the town is occupied; gives way where "Land tenancy" prints | 89 · 79 · 80 |
| "Building permits: Permission to build or extend." | City hall | the seat is vacant; the town is occupied; gives way beside a stored "Permit applications" row | 0 · 98 · 96 |

The rates are the seat's measure at 786979c18, with the rows that moved since restated from its later reports: Thief
hire at d5302c6fe, Land tenancy at 485dd8a44, Land claims at 1c1efc497. The conditions added at c8c584736 (an open
route for the grove guide and the pilgrim escort, a sovereign for land tenancy) hold back 0 rows over the 600; an
isolated town loses the escort and the grove guide. The rows' words are read from `src/data/townOffers.js`
(`DERIVED_OFFERS`) on that lane. Eighteen rows are new and none is changed from the rulings; every one is yours to
veto.

- **The lane is final at 1c1efc497** (section 9). New towns are byte-equal in 600 of 600 at the last commit.
  Over the 600, on both pages, three counts stand at 0: a new row beside a stored row of the same kind
  under the same house; two rows of one name in a town's list; a new row with more than one bearer in a town.
- **Where a row does not print**, the cause is almost wholly that no running house in the town bears it. No
  condition holds back more than 5 towns of 100 at any size. "Route guide hire" prints in 72 cities of 100 and in no
  town or metropolis, because none holds a Caravan masters' exchange; "Spellcasting" prints in 9 towns and 35
  cities and in no metropolis, because no metropolis holds a Wizard's tower.
- **Land tenancy in a village** (BH-6, 485dd8a44). Of the 300 thorps, hamlets and villages measured, 47 thorps, 48
  hamlets and 63 villages printed neither land row on your page. The Village reeve now bears "Land tenancy", after
  the Lord's steward and the Lord's reeve and before the Lord's appointee, on the same conditions: village 5 → 23 of
  100 (every village with a reeve); the other sizes are unchanged (thorp 3, hamlet 10, town 7, city 19, metropolis
  16).
- **Land claims where no house governs** (BH-7, 1c1efc497). 132 of the 300 (41 thorps, 47 hamlets, 44 villages)
  have no governing house at all, so "Land claims: Claim unworked ground by clearing it. First to work it holds
  it." printed nowhere there. Ruled, yours to overrule: only in a thorp, hamlet or village that bears neither land
  row from a governing house, and where no ruled condition holds the row back, the row falls back to the place's
  own land house, the first it holds of Common grazing land, Farmland and Subsistence farming. No new kind of
  bearer, and no change to the card. "Land tenancy" never falls back, and nothing falls back above a village. On
  your page, of 100: thorp 50 → 90, hamlet 42 → 86, village 32 → 73 (+40, +44, +41). On the players' page: thorp 50,
  hamlet 86, village 73. The named limit: in 40 thorps the row stands under Subsistence farming, which prints no
  row of its own, so the row shows on your page and not on the players' page (section 10, item 28). New towns are
  byte-equal in 600 of 600. Of the 132 towns that lacked the row, 125 gain it and 7 stay
  without, held back by siege or occupation. (The chair's record entry of 12:18 UTC wrote "+124" and "8"; the
  figures by size and the seat's measure of 11:53 UTC give 125 and 7, and the record is corrected.)
- **On three surfaces** (Amargram, a city; Jayawadi, a metropolis): your Services tab prints 12 of 12 and 11 of 11
  of the new rows; the PDF's Institutions chapter and its Services list print each once; the players' page at the
  default share prints 12 of 12 and 10 of 11 (the one row is of a house that page hides whole), and 11 of 11 with
  the veil lifted.

- **Row 19, ruled:** "Building permits" stays at the City hall. The hall's existing "Civic licensing" row licenses
  trades, not building, so the new row does not give way to it; it gives way only beside a stored "Permit
  applications" row.
- **Left out, as told to you:** a fighter (the existing "Mercenary hire" stands); a paladin (the data holds no house
  for one, and nothing is invented); a sorcerer and a warlock; potions and identification (sellers' rows exist); the
  assassins' guild (it already offers "Assassination contracts"); a second row where a lodge, a circle or a troupe
  already offers one; prices; and a record of who owns what (section 11).
- **On a shared page**, by guarantee: the rows are worked out from the record that page is built from. A house gives
  one of these rows only where the page already prints a row of that house's own under it, and a row from a house
  the share veil covers never prints (the criminal houses are covered by default). The security reader's word on
  the lane as merged into the magic-shop lane's final (e32398b093): stands. Against the buy/hire lane's last commit
  1c1efc497, the rows' reader, its seat file, the Services tab and both PDF sections are byte-equal; the rows'
  table differs only by the Bardic college as one more bearer (question 21), and the Institutions tab only by the
  preview's audience (below). [CHAIR: the reader's own read of the lane at 1c1efc497 (the record's entry of 13:21
  UTC on 2026-12-05) is not yet folded in here.]
- **On your own page**, the same guard (a house gives a new row only beside a row of its own) was put to a measure:
  where the guard alone costs any row more than 5 towns in a size, your page drops the guard and the players' page
  keeps it. Measured: the guard costs one row on your page, "Thief hire", in 5 cities and 6 metropolises of 100;
  every other row, 0. That is over the threshold, so by the ruling (BH-5b, d5302c6fe) your page and the PDF read
  your record whole, and the players' page keeps the guard; it is pinned by a test both ways. The guard's table:
  only "Thief hire" differs between the pages (city: your page 23, the players' page 18; metropolis: 68 and 62);
  every other row differs by 0 at every size. A players' page prints the row only where it also shows the house.
  The low rates in the table above are therefore a missing bearer or a condition, not the guard.
- **Your "view as player" screen** answered as a player on the Services tab and as the owner on the Institutions
  tab, so the preview showed more than a players' page prints (the security reader's measure: 5 rows of 583 over
  120 towns, never fewer). No player is served by that screen. Cured in this release (e32398b093, the lane's
  final): both tabs answer as a player there. A test holds it on the town Víkvik, where your view lists "Land
  claims" on both tabs and the preview on neither; with the cure deliberately broken the test turns red. The
  security reader's re-run on 600 towns: 0 rows differ from a players' page (it was 5 of 583).

### 4.6 The culture fixes carried in this release

You asked "Can you fix this?" of the words of one culture printed in a town of another, and left the choice of fixes
to the chair ("Regarding this I defer to you"). The measure (the HEADLINES seat; 550 towns, 50 of each of eleven
cultures; every tab of your page and of the players' page, and the PDF's state prose): 420 of 550 towns print at
least one culture-foreign word. Church and parish words: 406 towns. Old-World food in Mesoamerican towns: 46 of 50.
The adventurers' guild: 161. Titles such as Lord Mayor, Alderman, Burgomaster and Doge: 67.

Two fixes are in this release. Both change only what is printed in a town of the five cultures outside Europe
(arabic, east_asian, mesoamerican, south_asian, steppe). A town of the six European cultures prints as before (300 of
300 towns byte-equal on four surfaces), and no stored town changes (550 of 550).

- **"temple repairs"** (the culture unit's CL-2): the Economics tab's need line says "temple repairs" where it said
  "cathedral repairs" ("Cathedral repairs here depend on stone brought in."). One new wording; exactly the 28 towns
  that printed it change (28 → 0). It is in the floor (below) and is certain for this release.
- **38 house descriptions reworded** (the culture unit's CL-3a): each is a twin of a stored description that changes
  only its church words: church → temple; sexton → keeper of the grounds; sacraments → the rites; bishop and prelate
  → high priest; ecclesiastical → religious. E.g. "Inside a town every street is in reach of a parish church." →
  "Inside a town every street is in reach of a house of worship." Towns outside Europe with a church word in a house
  description: 161 before. Corrected: the first figure given to you, 161 → 0, counted the seat's listed church words
  only, and "tithes" was not on its list; after CL-3a as first built, 29 of 250 towns still printed a tithe line in a
  house description; after CL-3b (two more twins, for the two tithe lines; seated as "… Mandatory temple dues." and
  "… Temple dues are compulsory."), 0, tithes included. Restated after the floor and the tail on one word
  list, tithes counted, on the same 550 births (`M1-CULTURE-LEAKS.md` at 25c595fed2): non-European towns printing a
  church word in a house's description 114 → 0 on your page and on the players' page (38 → 0 by a tithe); towns
  with any culture-foreign word 421 → 405 of 550 (this replaces the earlier 420 → 404, taken on the old list); the
  worship class 407 → 376 towns on your page and 403 → 364 on the players' page. The earlier "180 → 147 of 250
  towns outside Europe with any church word" was taken before the tail and on the old list, and is not restated. Every wording, old → new, for your veto:
  `docs/chair/2026-12-04/fifteenth/headlines/CL-WORDINGS.md` on `lane/headlines-2026-12-04` (86eea5407d).
- **The floor and the tail.** CL-3a as first built failed three of the line's own wording checks, so the chair
  split the culture work in two. The floor is four commits (D-9a, D-9b, "temple repairs" and its test-only
  follow-up) and is joined whatever happens. The tail is the five picks after the floor, pushed at 12:13 UTC on
  2026-12-05, inside the cut-off: f0c35d793b (CL-3a), 0b652d881b (its test-only follow-up), 237c63f9fc (every twin
  keyed on its line's own identity and declared, with CL-3b's pair inside), 9914b0a4a6 (one register row, signed by
  the chair) and 9e99ec447a (one type made exact). Ruled for the tail: a twin is not reworded merely so that a
  check stops seeing a thing. Of CL-3a's 38 lines, 31 stand verbatim and each gains a second twin of its own, 0 are
  reworded, 6 are unchanged and 1 left the table (it was a ceiling's reason, not a description); CL-3b adds 2 sets.
- **The tail on 550 towns**: new towns are byte-equal in 550 of 550; the six European cultures are byte-equal; the
  PDF's prose is unchanged; your page and the players' page change in the same 161 towns, none European; 0
  non-European towns print a church word (tithes included) in a house description on either page.
- **New with the tail: your page and the players' page can word one house differently.** The guarantee: on a
  players' page each of these descriptions prints the twin that presumes nothing and reads no fact of the town; your
  page draws the declared set on the record. 146 of 550 towns (282 shown houses) word a house description
  differently on your page and the players' page. Three, your page → the players' page, yours to veto: "Scores of
  temples, from fifty to a hundred and more. The faith reaches every street of the city." → "The faith reaches every
  street of the city."; "The great temple of the metropolis. The region's chief religious authority sits here, and
  the faithful travel to it." → "The region's chief religious authority sits here."; "Commercial, criminal, and
  religious courts." → "Commercial and criminal courts."
- **On a shared page**, by guarantee: a reworded line prints only for a house that page already prints; the fix shows
  no house and no line the page would not otherwise show. The security reader read "temple repairs" (246ef68188) and
  CL-3a as first built (807f514fd7) as a visitor through both public routes, on 88 towns (8 of each culture) in four
  states of the veil: the two routes print the same description for every house both show (0 differ); no state of
  the veil moves a shown house's description (0); no covered house's name stands in any printed line at rest (0). In
  the six European cultures 0 twins print; in the five, 92 on each route; "Cathedral repairs" prints in 0 of 157
  need lines, and "temple repairs" is answered in 88 of 88. Its word: stands. It also read the line's stored
  description variants on the players' page: no cure needed (132 towns over 10,666 states of the veil; 0
  descriptions moved).
- **The tail is joined only on the chair's word**, after the security reader's re-run of its 88-town read on the
  tail's last commit. On the tail (9e99ec447a) it re-ran the same harness in five states of the veil: every printed
  line with a twin is its set's twin that presumes nothing (198 of 198); the two routes agree; no state moves a shown
  house's description; no covered house's name stands in a printed line; no church word is left in the five
  cultures. Its word on the tail: stands. The tail is joined on that word.

Not in this release, by the chair's decision of 08:53 UTC on 2026-12-05, yours to overrule (question 14): the
adventurers' guild's name by culture (the culture unit's CL-1: about 85 places in 45 files, 1.5 to 2 days of work)
and the remainder of the worship words (the rest of its CL-3). The adventurers' guild and the druids stay in every
culture as the genre's own. Section 10, items 23 and 24; section 11.

### 4.7 New at your asking: houses you require or exclude against the world

You asked whether the town's text notices a house forced into another tier or into an implausible place, and then
"And what about combinations of forces and exclude?", with the bar "a good enough scenario rather than perfect".
Two measures first: 1,400 births with one house forced, and 384 births with forces and excludes
combined (the FAITH seat; seeds forced2-<set>-<i>).

- **Nothing breaks.** No birth fails and no card comes out empty in either measure (0 of 1,400; 0 of 384). The
  slowest combined birth took 742 ms.
- **A required house is placed and marked.** It carries the "YOU" badge on your Institutions tab. The town's other
  text mostly does not mention it.
- **The world's rules can refuse it.** With magic off a required magic house is not placed (18 of 18); a Shipyard
  is not placed without sea access.
- **A required house beats an exclude of the same house** (88 of 90), and beats its whole category switched off
  (87 of 90; the other 3 are a Shipyard the world refused).
- **Where you are told, by your ruling of 2026-12-05** ("It's appropriate in the configuration but not the actual
  dossier"): in the panel where you require and exclude houses, before you generate, and nowhere on the dossier.
  The notes print as one list under the panel's help line. For a house both required and excluded: "<house>:
  required and excluded, it will be placed." For a required house the configuration already knows the world
  refuses: "<house>: this world has no working magic, it will not be placed." Where only the birth can know (sea
  access left to chance) nothing is printed in advance. The dossier keeps only the "YOU" badge, and the dossier of
  a town with a house both required and excluded prints no such line, on your page or the players' page. Built at
  547b9f8a15 (the note), after b33db5ebe5 and fd72f29de2 (the help line); three deliberate breaks of the code each
  turn its tests red. [CHAIR: the push, the lint result and the reader's word owed with FORCED-A BUILT.]
- **A new help line in that panel**: "A house you require is placed as asked, unless the world's rules refuse it.
  The town's other text may not mention it, a house forced below its usual size keeps its own description, and two
  houses that normally exclude each other both stay."
- **A forced house with its neighbours excluded** (a Cathedral with every parish church excluded): both hold, and
  the viability card says so ("missing: Parish churches").
- **What stays wrong, by name**: section 10, items 31 to 37. None occurs in a town born at the defaults with no
  house forced or excluded (0 of 600 on each of the four families measured).
- **A church forced into a thorp**: the thorp's burial-ground line beside a church you required is cured in this
  release (67f28665bd). 0 births moved on the four populations of its gate (Create 600, golden 525, fence 360,
  hooks 60); 0 printed lines moved on the 600 ordinary towns, on your page and the players' page; the two forced
  example towns were wrong before and right after. [CHAIR: its push and the reader's word owed with FORCED-A
  BUILT.]
- **The services and goods switches, found by this measure, older than this release and in production today.** A
  service switched off came back whenever it was its house's only row (19 of 30 ordinary towns: "Hospitality" at
  Dwellings in every thorp, hamlet and village; "Full accommodation" at the inn district in 4 of 5 cities). A good
  switched off stayed among the exports where the export came from a service (10 of 14: "Legal services" in every
  city, "Educational services" in every metropolis). Both are cured in this release, on `lane/toggles-2026-12-05`. Services (dab8cf5687): a service excluded in the
  services panel now stays off the page in every house, including houses whose menu has only that one service;
  30 of 30 ordinary towns hold (11 before) and 30 of 30 forced ones (1 before); a house left with no service shows
  none, with no empty heading on your page, the players' page or the PDF. Goods (82caecd145): a good excluded in
  the goods panel is no longer sold abroad; 14 of 14 exporting towns hold (4 before). Neither moves a town born
  without such a switch (Create 600, golden 525, fence 360: byte-equal). What a switch on a good still does not
  do is section 10, item 37. [CHAIR: the security reader's word on both is owed.]

## 5. Earlier decisions overturned or retired on this line

- **The chair's closed list** (01:17 UTC on 2026-12-05: no further cure before the release): overridden by you the same day ("fix those 10 before the release"); question 11.
- **NL-1 as a limit "not cured in this release"**: overturned by your words "Fix this release" and "Before the release"; sections 4.5 and 10.
- **The guild's name by culture in this release** (the chair's word to you at 06:51 UTC on 2026-12-05): changed by the chair at 08:53 UTC to after the deploy; question 14.
- **The eleventh chair's ruling K1b-4** (the soak's deity-bearing case: its two red tests left true and named "for the owner's soak redo"): superseded for this case by the chair's ruling V2b of 11:43 UTC on 2026-12-05, yours to overrule; question 17. The chair's own first ruling on it (11:36 UTC, made without knowing K1b-4 stood) and one of its conditions are corrected there.
- **"CL-3a is in this release" as a certainty** (the chair's word at 08:53 UTC on 2026-12-05): changed at 10:08 UTC to a floor that is certain ("temple repairs") and a tail that is joined only if pushed, clean and green in time; the tail was pushed at 12:13 UTC; section 4.6.
- **A droppable unit on the players' page** (SV-0a), seated by the chair at 10:14 UTC on 2026-12-05 before the security reader had answered, and stopped at 10:22 UTC on its answer: nothing built, nothing pushed, nothing joined. You were told of both in the chat. Its subject is in the after-deploy work on what the players' page is served (question 13).
- **Named limit 25 as first pinned**: re-opened by the chair at 12:00 UTC on 2026-12-05 and settled at 12:14 UTC on the security reader's read; section 10, item 25.
- **Two of the chair's own counts and classes, corrected the same day**: the whole suite's reds on the line's tip are 60 + 14, not 61 + 13 (section 8); two new rows of the writer-reach register are not a door's to take, and go by a chartered rebank (question 19).
- **Point 125** (new lines for the most-printed slots): cut from this release by the fourteenth chair (CUT-1); after the deploy.
- **Point 122's unit D1** ("Governed by <power>; <name> holds the seat"): ruled, never landed.
- **"Council of Aldermen"** as a birth name: renamed "Council of Notables" at point 127; saved towns keep their stored name.
- **The `/world/` page ("Shared World")**: retired at point 129 with its share card.

## 6. The questions owed to you

None of these blocks the merge unless it says so. Each says what the pages do today.

1. **Your five notes on the interface of 2026-12-02** (the launch pill on hover; the Create page's header; the three first-dossier callouts removed; the texts between cards; where the connections to institutions are): in this release or after it? No builder is seated until you say.
2. **A cure that changes what a new town writes** (AR-24): where a mentor would have been younger than the pupil by the document's own ages, the line is now written elder first. Measured by its builder on 600 towns: 1,310 such lines before, 0 after; 369 towns carry at least one changed line; no other line and no draw moves; a saved town prints as it was stored. It is in this release unless you veto it; vetoed, it returns to the known limits.
3. **Two rows leave every default shared page** (AR-3): "Criminal opportunity" and "Law & order" print on a shared page only where the page's record carries what they are graded from. Your own page is unchanged. Before, 17 of 700 shared pages printed a grade against their own safety label (production: 29 of 700).
4. **The sizes**: you pre-approved the final measure on 2026-12-05 ("I reapprove all size signatures", then "Pre approve"); it is reported to you, not held for you. Signed by you on 2026-12-04: first paint raw 1,215,782, gzip 388,662, Brotli 326,136; engine 938,476; worker 2,761,290. **Not final**, at the first join: first paint raw 1,216,405 (+623), gzip 388,807 (+145), Brotli 326,256 (+120); engine 939,664 (+1,188); worker 2,763,326 (+2,036). **Not final**, at the second join: first paint raw 1,216,562 (+780), gzip 388,885 (+223), Brotli 326,422 (+286); engine 939,837 (+1,361); worker 2,763,501 (+2,211); every byte over is laid to a named unit. **Not final**, at the first rehearsal of the third join (taken early, with only part of its units in): first paint raw 1,216,684 (+902), gzip 388,957 (+295), Brotli 326,321 (+185); engine 939,837 (+1,361); worker 2,763,703 (+2,413); the live link adds nothing to first paint. **Not final**, at the second rehearsal (without the council seating's last commit and without the culture tail): first paint raw 1,217,305 (+1,523), gzip 389,264 (+602), Brotli 326,469 (+333); engine 939,837 (+1,361); worker 2,763,806 (+2,516). First paint by unit, each seat built alone on the line's tip: the players'-page lane +529 (all of it D-10c), FAITH-CURE +138 (D-1 to D-3b, without D-4), PDF-CURE +76 (D-7 and D-8), the live link 0, the HEADLINES floor 0, the buy/hire rows 0. The buy/hire rows load in a part of the app fetched only with the Services and Institutions tabs, search, the PDF and Foundry (3,009 bytes raw, 1,365 gzip at 62aacc767); no first-paint part grew beyond its import references. CL-3a on that rehearsal: raw +0, gzip +30, Brotli +108. You also approved two rises whatever their final figures read ("i do", 2026-12-05): ten more sentence variants in one register (3,182 → 3,192) and the stored byte ceilings of six prose rows; both are reported with the sizes. [CHAIR: the five final figures against the signed ones, with the cause by unit, and the two rises' final figures; owed by CLOSE 2 at the third join.]
5. **An earlier chair's ruling amended** (COHERENCE-UPKEEP-6 ruling 1(b), "one label speaks for pay"; pin `tests/domain/defencePayReadsStanding.test.js`). It now reads: the money line never speaks for a different number than its row's badge; in a town the page reads as well off, the line's lead is withheld and the badge is unchanged. The pin keeps every old arm for a town not read well off and gains an arm for the well-off shapes. Yours to veto; vetoed, the old lines return as a known limit. The lines it moves, each seat's own measure on its own 1,200 towns: AR-7, 34 of 1,200; AR-7b, 6 of 1,200; AR-7c, 123 of 1,200. [CHAIR: one count of towns across the three on one population is not in the record; owed by CLOSE 2 (AR-7, AR-7b) and PDF-CURE (AR-7c) if you want it.]
6. **Pull request #74** (superseded by #78): yours to close.
7. **The repository's visibility** (public): unanswered since 2026-11-30.
8. **The number of working seats** was above the standard's four lanes and above the five you were told; said to you in the chat as yours to cut.
9. **`VITE_ENGINE_REMOTE`**: the chair's advice is that it stays off for this release, so towns are generated in the browser as today. The engine the edge function carries is rebuilt in the last close and proven equal to the source by its own test.
10. **Migration 210** takes effect the moment it is applied (section 3), before the site changes.
11. **The list of cures**: the chair closed it at 01:17 UTC on 2026-12-05 with ten items queued for after the deploy; **you reopened it the same day** ("fix those 10 before the release") and then asked for the live party link, the magic shop, hiring and property, and the culture fixes (section 1, item 9). All are in this release (sections 4.3 to 4.6). Two of the ten stay as named limits on your word ("Do what you recommend"): section 10, items 10 and 11. After these units, a further stop that production also prints becomes a known limit; only a stop new on this line, or a security stop, opens a unit.
12. **Your veto**, as always: the chair's decisions of 2026-12-04 (FF-1 to FF-6, CL-1), the chair's rule for stops that production also prints (cured before release when new on this line or worse than production; otherwise cured now only when the cure is one reader in display code; otherwise a known limit), and every wording in section 4.
13. **Limiting what the players' page is served: its first part before the deploy, or right after?** The limit is section 10, item 13. The work is in two parts. The first part can be built before the deploy: about a day and a half (build 5 to 7 hours, proofs 5 to 6, the security reader's read about 2; corrected at 10:31 UTC on 2026-12-05 to about 11 to 15 hours of build and proofs, from 10 to 13, after a later note of the security reader lengthened the work's list, which is held by message; still about a day and a half with the read), at a risk its builder puts at moderate to high this late, because it touches both public reads and a slip would hide what a game master chose to show. It would leave migration 214 as it is and would amend 215 or add a 216. Or it can be its own small release right after the deploy, with the larger part behind it. The security reader's judgement: do not hold the deploy for it. **The chair recommends right after.** The decision is yours; nothing is seated.
14. **The adventurers' guild's name by culture: do you overrule moving it to after the deploy, and which names?** The chair moved it (section 4.6) because it is 1.5 to 2 days of work through 45 files for a name printed in 72 of 250 non-European towns. The names proposed, a culture's own word and a plain-English one: arabic "Futuwwa lodges" or "Free companies' khans"; east_asian "Rōnin halls" or "Wanderers' halls"; mesoamerican "Tequihua lodges" or "Pathfinders' lodges"; south_asian "Shikari lodges" or "Free swords' sarais"; steppe "Qazaq companies" or "Free riders' camps". The six European cultures keep "Adventurers' guild". **The chair recommends the plain-English set for all five** (readable at a glance; "Rōnin" is Japanese in a culture whose towns also carry Chinese-style names; "Qazaq" is also the name of a living people).
15. **A relationship line that leads with its strength** (D-12's note). On a players' page, where the first person's role is not printed, a line can read "formal · Baker", and the strength can be taken for that person's role (one end has no printed role on 138 of 1,247 relationship lines the security reader measured). It tells nothing the page withholds. A word put in the empty place would be a new wording, so it is yours: leave the line, or have it changed.
16. **What can still be left out at the third join**, each on your word: the council seating (D-4; one unit); the buy/hire rows (their own lane); the culture tail (CL-3a and CL-3b: without it the join takes the floor, and the reworded house descriptions go after the deploy with the guild names). And "Failing: a venture going under." has two other wordings ready, each a one-line change: "Failing: a venture short of what it works." and "Failing: a venture still trading, not for long."
17. **The soak's deity-bearing case, re-authored ahead of your soak redo** (the chair's ruling V2b, over the eleventh chair's K1b-4; yours to overrule). No page changes; this is a test instrument. Since a change of 2026-11-28 (beaa3c7072, ruling K1b-1: the founding draw keys on the town's id), the town the case seats its patron god in holds no grand observance that qualifies (before: a founding set of 5, all qualifying; after: none), so the case no longer met its own precondition, the soak's faith arm was dark, and two tests were red (`tests/domain/faithObservationFloorWf0.test.js`). The eleventh chair's K1b-4 left those two reds true and named "for the owner's soak redo", because the re-authoring tried then turned another test red (`tests/property/statecraftExposureBand.test.js`: scandals 95 against at most 57). **The chair's ruling of 11:43 UTC on 2026-12-05: build V2b; it supersedes K1b-4 for this case.** V2b swaps the two patrons between two of the soak's four settlements (soak-a and soak-b), gives soak-b the rival's god as its cult, leaves soak-c its Ash Tyrant cult, and changes one literal in the test. Its reasons: K1b-4's one reason (the statecraft test) does not hold for V2b; the soak redo is not in this release; the release ends at 0 red; a dark faith arm is the worse state of the instrument. Measured at two years: that test file green (15 of 15), the statecraft test green (2 of 2), no stored figure moves. The soak's report, every assertion green before and after: its precondition false → true; faith movers in year 0, 13 → 17; `faith_foothold_recruited` 0 → 2; `stressor_birth_religious_conversion_fracture` 0 → 1; deity bearers 3 → 3; and 553 of 1,412 receipt fields differ, the realm's ordinary cascade from a different layout of the gods (war intents 1 → 2; obligations 4 → 2; populations soak-b 841 → 928, soak-a 5,375 → 5,368, soak-c 1,282 → 1,291, soak-d 254 → 258). **The chair's own condition, corrected:** it had required that nothing else in the soak's report move; that was wrongly drawn, because a realm soak cannot hold the cascade fixed when a god's seat moves. The soaks before the change at the default length (30 years; the deity case and the run with no case) are green. Built at 34bee9c2d9 on `lane/line-reds-2026-12-05` (the fixture `scripts/audit/whole-world-soak-deity-fixture.mjs` and one test literal). The soak at its default length (30 years, three runs) is green on every assertion before and after, with the case and without; the run without the case is byte-identical outside its 44 timing fields. With the case: its preconditions are met (false → true); the patron's host moves from the first town to the second; recruits at a foothold 20 → 22; fractures by conversion 0 → 1; faith movers 386 → 387; war mobilisations 23 → 5; final populations 49,548 → 16,396, 666 → 452, 257 → 151 and 182 → 162; 6,883 of 13,272 receipt fields move. The scandals figure of the exposure band moves 54 → 52, inside its bound of 27 to 57; no bound is touched.
18. **The council seating acts under both seat laws** (D-4; the chair's ruling, for your list). Every town saved in production is a town of the first seat law, and "Regenerate a section" for people is a request for a new deal; switching the seating off there would bring back the contradiction you ordered cured. A saved town that is not regenerated prints as stored.
19. **A chartered rebank of one register** (the chair's ruling under your grant, for your list). The writer-reach register may only shrink. The council seating re-deals the register's test towns, which leaves two rows new and one gone (exactly +2 −1, proven in the third rehearsal), all three rows of one field the register already holds as dark (`npcStates[].weakness` in the world pulse; 227 rows). The rebank is made once, at the join, after all lanes, for exactly these rows, with the +2 −1 proven again on the joined tree, and is written as §934.106 at the tail of the line's `docs/OWNER_DECISION_QUEUE.md`, in the form of §934.105. No page changes.
20. **The chair's other rulings of 2026-12-05, each yours to overrule**, are with their units: the siege reading "B" for the bought-in line, "ANY" for a label of two families, "LOCAL" ruled into the magic shop's rule, the fallback bearer for "Land claims", and your page reading your record whole where the players' page keeps its guard (all section 4.5); the three defence sentences (section 10, item 25); the sentences GUARD-LINE answers on the page's own houses, and what is ruled not a defect there (section 4.3).
21. **"Illusion shows" at a Bardic college, so that its "Magical entertainment" still prints** (the chair's ruling "BARDS" of 2026-12-05, amending one arm of an earlier chair's pinned test; yours to overrule). The magic shop's rule prints a chain's magical output only where a house in the town sells it. An earlier ruling held that a Bardic college alone makes "Magical entertainment" and that a theatre makes none; the hiring table of this release gave a theatre the row "Illusion shows" where magic works and gave a college no magic row, so under the rule a college-only town would have lost a line it printed before. Ruled: the college is added as the last bearer of "Illusion shows", after the theatres and only where magic works; a town with a theatre is unchanged. The earlier test stands in both arms: a college makes the chain's good and a theatre does not. A theatre with working magic lists "Illusion shows" under Services and its chain card still prints no "Magical entertainment"; a college without working magic prints neither. Measured on 600 towns: 17 gain the row at a college, on your page and the players' page alike (a college, magic and no theatre); no theatre town moves; new towns are byte-equal. "Magical entertainment" prints in 129 towns before this release, in 112 under the rule alone, and in 129 with this ruling. [CHAIR: the commit is owed with PDF-CURE's final.]

## 7. The closes: what is re-taken

[CHAIR: the close's account of each stored figure goes here, figure by figure, from CLOSE 2's `doors.sh` run: before → after, its cause, and its door. The order is fixed by the record: the doors that read `src/`, then the golden door, then the edge bundles, the sizes, the mutation manifest, and the lighting census LAST.]

Named by the seats of this close as moved by their own work, not refreshed by them (for the account above):

- **The edge bundles** in `supabase/functions/_shared` (engine, AI grounding, AI charter, AI output schema): they still carry the words of earlier points (for example "Desert grain", which point 123 renamed "Pressed dates"); the close regenerates them. Of the four, only the engine bundle's generator would print a goods name, and only in a build with `VITE_ENGINE_REMOTE=true`.
- **`tests/lint/stablePickIds.baseline.json`**, scope `pdf.headlines.economics`: four ids re-worded in place (AR-12).
- **`scripts/census/sameness-census.register.json`** and **`.classes.json`**: rows of sentences that no longer print (AR-11, AR-19).
- **The sizes**: re-recorded at the final build's measure, which you pre-approved (section 6, item 4).

Named on 2026-12-05 for the join's door and the last close. Each is re-taken by its own procedure, none by a seat in
its lane; the figures are the seats' and are not final:

- **The wiring census**: the join's script had no step for it; one is added at the real join. Its stamps are stale on
  the files of D-7, D-8, D-13 and AR-14e; its inline counts move (53 → 47, 108 → 109, 108 → 112 and 25 → 28 at the
  first rehearsal); the door's dry run moves 6 rows.
- **The trade-list writers register**: its rows for `src/pdf/sections/EconomicsTrade.jsx` and `SupplyChainFlow.jsx`
  (the magic shop's routes).
- **The erasure guard**: the stored row "`src/pdf/sections/EconomicsTrade.jsx` / outputs on chains" (the magic shop's
  routes). No print golden moved.
- **The lighting census's file count**, LAST: 3,996 stored; 4,020 at the second join; 4,034 at the first rehearsal of
  the third; PDF-CURE's lane reads 4,028 after routes 3.
- **The AI grounding edge bundle**: its input is stale after routes 3; it is regenerated with the other bundles.
- **The composed-prose figure** (`proseComposed`): over-claims 20 → 19, the ceiling, once D-9a is in. Under-claims
  2,103 → 2,326, signed by the chair as owed by landing (+223: point 89 +219; points 106 to 112 +6; point 113 −1;
  point 119 +1; point 122 −6; point 126 +2; FAITH-CURE's AR-8 +2), re-measured on the final tip and reported to you.
- **The readers' register** (D-9b): 452 → 462 readers, once, by a declared widening. **The prose numerics**: two
  ceilings shrink, 183 → 182 and 124 → 123 (D-12). **The culture grid's allowances**: ceiling 17 → 14 (the culture
  unit's CL-3a).
- **`tests/ui/safetyReaderBytes`**: 3,233 surfaces stand moved against the stored base (the same count before and
  after D-1).
- **The generation captures D-2's seat names** (named, not refreshed): the generator's golden master, the pinned
  pipelines, the edit corpus, the herald's golden, the dossier prose manifest, the NPC band. The first rehearsal's
  own count for D-2, by row hash: 0 of 525 golden rows, 0 of 360 fence rows, 0 of 60 hooks.
- **The registers D-4's moved births touch**, at the lane's final commit d52c329a79 (named by the seat, not signed):
  writer reach's shapes 1,748 → 1,746; the Wizard News introductions in the headline and voice contracts 424 → 421;
  the prose family contract's scalar rows 38,587 → 38,417; one new pool for the pool-dominance register (below); the
  wiring census's producer index files 1,505 → 1,506; the observed-shape readers' executed corpus. Eight tests are
  re-keyed by identity in the lane, each green before D-4, red at it and green again, with its mutant red; one test
  of goal sentences sets aside 18 towns of 300 by a rule read from the town itself (the seating moved a seat in 21;
  the other 3 are counted under an earlier set-aside), its old fixture untouched.
- **From the dry run of the doors at the first join** (the chair's rulings for the last close): the hook total 2,145 →
  2,144, re-keyed by identity; the fence's hash, under its charter; the site-coherence row; seventeen hand pins,
  signed as one table, old → new with cause; the two rises you approved (section 6, item 4).
- **One test's pinned count**: Novoichi's Services pins in `tests/pdf/pdfCureServicesVenture.test.jsx` were
  re-taken by the magic-shop lane once the buy/hire rows print in that PDF (88b8dd649c: 39 rows, 37 buyable; six of
  six arms green). At the buy/hire lane's own last commit, 1c1efc497, they were six red arms, the only reds in that
  lane's run of the component and PDF tests (6 of 4,267).
- **The function fingerprints of 214 and 215**: re-taken on the joined tree, confirmed by the security reader, and
  given to you in the chat with step 2. At the second rehearsal 214's three fingerprints equal the figures of record.

Named from 09:41 to 13:01 UTC on 2026-12-05 (the second and third rehearsals, the whole-suite run and the rulings
on them; none is final):

- **The second rehearsal** (09:41 UTC; without D-4): the lighting census's file count 3,996 → 4,045 (4,046 with the
  culture tail); the tiers' "held facts with no pool" 33 → 34; the trade-list writers' two stale rows; the prose
  numerics' rows for `EconomicsTab.jsx` shifted 436 → 437, the door's, with the joiner's review that no row is new;
  the observed-shape readers shrink only (1,553 → 1,552 identities; 2,199 → 2,197 findings). New towns against the
  line: golden 0 of 525, fence 0 of 360, hooks 0 of 60.
- **The third rehearsal** (12:01 UTC; FAITH-CURE's final alone on the line), the births table against the council
  seating's own count: golden 14 of 525 rows moved, in exactly the 14 where the seating moved a seat; fence 18 of
  360; hooks 7 of 60. Moved where the seating touched nothing: 0. Touched and not moved: 0. What moves is the
  council's people and, in the golden, the parties, descriptions and hooks of the power conflicts that name them.
  The table is re-taken on the joined tree; a row no merged unit accounts for is a stop.
- **Writer reach, the +2 −1 proof and the join's order** (question 19): two rows new, one gone, all three of the
  one field; the banked set 1,365 → 1,366. With the rebank and the observed-shape door (1,553 identities, 2,199
  findings; origins 15,106 → 15,117; shapes 1,748 → 1,746) the register's own test is green, 52 of 52. The rebank
  alone leaves 3 reds, so the order is fixed: all the merges, then the observed-shape door, then the rebank.
- **The four news-family figures** (the Wizard News: accumulated 2,661 → 2,647; final 422 → 419; unique 424 → 421;
  introductions 424 → 421): one hand re-record in one act after the merges, each before → after in its commit.
- **The pool-dominance row, ruled.** The council seating now seats a magic subordinate, so one pool is drawn
  that was not drawn before (`NPC_STRUCTURE.magic__stable__subordinate`, written with one line). On the
  register's 2,050 towns: 1 draw, 1 town, 1 line. It joins the 654 pools of one line (655; pools 979 → 980). The
  row is written at the real join after all merges; 10 or more towns on the joined tree is a stop. After the
  deploy: more lines for that pool (section 11).
- **The site-coherence row** (C1), ruled a door's hand row: desert, mountain-flank: iron 2 → 1, ore 14 → 15 (the
  two together 16 → 16), with its cause (section 8). Any other C1 row moving on the joined tree is a stop.
- **The tuning inventory** has its own door (step 1 of the close's doors). It re-takes a constant's dependents as
  measured and refuses a rise of any ceiling. The buy/hire lane moves one row there: the dependents of the seat's
  tuning constants 4 → 5 (the new rows read whether the seat is vacant); values and digest unchanged.
- **The hook pin**: 2,145 → 2,144, re-keyed by identity at 046987a8e7 with point 119's movers named; D-4 moves 0.
- **Two phone-floor pins**, re-taken in the buy/hire lane for its two new rows: the Services prose on a phone 102 →
  106; on a desktop 103 → 107.
- **A rule for the join, found by FAITH-CURE**: the checks that run a corpus of towns give each other's rows red
  when two worktrees run them at once; one at a time they are equal. The join's script runs one tree at a time, runs
  the lint suite whole on each seat's tip before its merge, and refuses to run while a lane's sha is not final. No
  rehearsal figure came from a parallel run.

## 8. The whole suite

[CHAIR: the final whole-suite figure on the final tip, in four shards, read by name: tests run, red 0 or each red by name and class.]

**Before the join: the whole suite on the line's tip.** The joiner's sets of tests are not the whole suite, and no
whole-suite run had been made since 9ef2cdc3a on 2026-12-04, before the first and second joins. So the chair had
it run in four shards on the line's tip (11:38 to 12:37 UTC on 2026-12-05, at b4225873a9, a docs-only step from the
code tip 449d54a17e), with nothing pushed and every failure read by name.

- **74 reds of 45,541 tests** (17 of 10,581; 8 of 11,278; 30 of 11,271; 19 of 12,411), no suite error, 136 skipped.
- **Read by file and title against REDS-60** (`docs/chair/2026-12-01/fourteenth/close/REDS-60.md`, the 60 named reds
  the close began with): the 74 are all 60 of REDS-60, none gone, plus 14 not in it. **Corrected:** the chair first
  counted 61 + 13, having compared the shards with four older lists of 63 names and not with REDS-60; CLOSE 2
  caught it.
- **The 60**, by CLOSE 2's accounting: 57 are cured by a door step each (the stored figures of section 7, the
  site-coherence row among them); 3 by no door: the two arms of the soak's deity case (question 17) and the hook
  pin (046987a8e7; 2,145 → 2,144; cause point 119).
- **The 14, each with a home:**
  - 5 at the close's doors: two further arms of the state-prose projection and two of the wiring census (door step
    1), and the lighting census's count (door step 18, LAST).
  - 3 at a planned commit on the PDF-CURE lane (5951a1ca9d): two arms of the tuning register and one of the
    drawn-anchors check. AR-14e (joined at the second join) added one named constant without registering it; the
    commit names it properly, raises no ceiling, and prints byte-equal.
  - 5 on the landing of AR-24 (mentors are elder; first join), below.
  - 1 named F31, below.

**AR-24's five.** All went red at 3079fdeecc (AR-24, "a mentor tie is written elder first"), which came in at the
first join; that is why REDS-60 does not hold them.

- **K12-S1** (`personRenameReachesSentences`, four renames in one village): green at 9ef2cdc3a (37 of 37), red since
  AR-24. Re-keyed, test only, at 14d67c44ae: in the same village the test now follows the tie that holds the
  possessive today; 37 of 37.
- **Three stale anchors on people's ties** (`tests/generators/bar3PeopleTies.test.js`, 2;
  `tests/generators/tailTies2Batch1.test.js`, 1). Judged one by one: each is a stale anchor and none is a defect of
  AR-24. AR-24 holds its own claim in all five towns the tests read: the teacher is always the elder, and the two
  ties of a pair always name one teacher. What prints now:
  - a hamlet (Muluc, 20s; Chan, 50s; no shared trade): "Chan Chan took Muluc Balam under their wing
    early and taught them the customs, the clients, and the names worth knowing."; the apprenticeship claim is
    refused in both orders.
  - a town (Norbert, 20s; Hildegard, late 40s; a shared trade): "Hildegard Goldstein took Norbert Meyer
    in as an apprentice and taught them the trade, the clients, and the names worth knowing."; the kept sentence is
    still said, elder first.
  - a hamlet: tie 1 "Jabir al-Malik vouched for Bashir al-Malik when nobody else would…", tie 2 "Bashir al-Malik
    still keeps Jabir al-Malik's hours … recognises the teacher."; one teacher, Jabir (late 50s).
  - a village: tie 1 "Cassius Corvinus made Junia Corvinus's career, and she rarely says so.", tie 2 "Junia
    Corvinus owes their place to Cassius Corvinus…"; one teacher, Cassius (50s).
  - The re-key is test only, on `lane/line-reds-ties-2026-12-05`, and must also be green on the faith lane's tip.
    Checked by FAITH: four of the five towns are byte-equal under D-4; the fifth is re-dealt and its pinned pair
    prints the same line on both trees.
- **K12-S5** (`tests/store/personRenameHeldForms.test.js`): this is K12-S7's ruled limit (a sentence stored with no
  id moves whole or stays as born) met for the first time on a possessive. After a person's bracketed role is
  dropped, the tie that has ids follows, and the prominent tie, which has none, is left as born: "Saburo Lin and Masao
  Deng (the warehouse factor) are teacher and heir. Saburo Lin has begun teaching Masao Deng the warehouse factor's
  methods as the tavern keeper's own." Ruled: the test's line for the possessive takes the same exemption its line
  for the full name already has, no wider. The joined tree no longer holds the case (D-4 re-deals that town's
  ties), so a witness town is searched and added; if none serves, the test is left untouched and the gap is
  recorded as latent. Section 10, item 29.

**F31: two packed imports** (`tests/generators/powerStructure.test.js`, a shrink-only ceiling on lines that pack two
statements). It was one of three reds cured before the close, and is red again since the first join: two modules
each carry a second import on the line of another (`src/generators/power/factionStanding.js`, from AR-13b;
`src/generators/power/claimStanding.js`, from AR-13c). It was not seen at the first join because `tests/generators`
was in neither of the joiner's sets. The cure is seated with FAITH: each second import on its own line, in a commit
of its own (source, not test only; behaviour and new towns byte-equal), no ceiling touched.

**C1: the site-coherence row** (`tests/lint/siteCoherenceRatchet.test.js`; one of the 60). First red at point 119's
cure "the Furrier's district stands where furs reach the place". One town moved, a desert metropolis that was that
cure's own target: the district goes, the roster is dealt again (92 → 91 houses; "Veteran's lodge" out, "Great
library" in) and so are the exports (lost: "Refined iron ingots", "Advanced weapons and armor"; gained: "News and
information", "Maps and charts"), which leaves "Iron ore" its only iron-bearing export. Ruled: a direct consequence
of a ruled cure; the row is re-taken by hand at the join's door with that cause (section 7).

**K12-S13: a miss in FAITH-CURE's final, named by the seat itself** (`tests/store/personRenameAiCopyBar.test.js`).
Not red on the line's tip; green before D-4 and red at the lane's final d52c329a79; the file was not among the 328
the seat compared. Cause: D-4's fresh deal of goals. The same 263 bracketed people; the goals keyed to them move
on nine (158 → 163, net +5): Pakal Dzunum +1; Chac Chel Koh −1; Saida ibn Qutayba +1 and one reworded; Halfdan
Hrafnsson +3; Bozhena Kozlov 2 out and 2 in; Naoise Sweetman one reworded; Hoelun Tayichi'ud 1 out and 1 in; Úna
MacCulloch +1. Re-keyed, test only, on `lane/line-reds-2026-12-05` with the movers named: every keyed goal still
follows the rename in the record and in the copy. The re-key is 74cb201c54; its mutant reds on "the record: expected 10 to be
163". [CHAIR: the record says nine movers and names eight; the ninth is owed by FAITH.]

**What follows from that miss.** A list of neighbouring tests missed a red made by a change to what a seed
generates, so a red of D-4 outside the joiner's sets would first show on the joined tree. The chair seated the
whole suite on the faith lane's tip (four shards, started 12:35 UTC on 2026-12-05), read by name against the run
above: a red there that is not on the line's tip is D-4's, and is cured now. The same run is planned on PDF-CURE's
final tip, which will hold the buy/hire lane's.

- **The whole suite on the faith lane's tip d52c329a79** (four shards): 45,548 tests, 97 red and 1 suite error.
  67 of the 98 names are on the line's own lists. Of the 31 that are not: 16 are the lane's stored figures for the
  join's doors; 11 are differences of base age (the line holds the cure and the lane never touched the file); 1 is
  K12-S13, cured above; 3 are two stored artefacts the lane moves that had no door in the join's plan: the landing
  page's town (section 7) and the AI clerk's soak prior. Both doors were added to the join the same hour. The
  soak prior, by the faith lane alone: 9 cells of 96 move, none changes sign or band, each by at most 0.02; "plagued
  → high volatility" is no longer a prior and "mountain pass → high volatility" now is. The landing page's town: 13
  lines of its why-trace and advanced weeks move; the town, its figures and its ties do not. Both are re-taken at
  the join. No test
  red of D-4's was found beyond K12-S13.
- **The whole suite on the magic-shop lane's final** (e32398b093, with the buy/hire lane merged; four shards,
  nothing pushed; 15:00 to 15:53 UTC on 2026-12-05): 99 red of 45,633 tests. 71 of them are among the line's 74;
  the lane cures the other 3 (one anchor walker arm and two arms of the tuning register). 28 are not on the line,
  and all 28 are lint checks: no behaviour, property, build, store or page test is red on this tip that is not red
  on the line. The 28, classed by the lane's builder against the commit that brought each: the lane and the line
  split at 87914ae586, and the line has since cured or re-banked, on its own side, the two unanchored negatives
  (4236ed9c49), the roster of ruin-filtered reads (c5470f1e7d), the declared wiring rows (49e7211e51), the one
  any-cast (23585f5b26) and the unreviewed-pages cohort, in files the lane did not touch after the split, so the
  line's version stands at the join. What the lane itself brings is stored figures for the join's doors (section
  7): the prose wiring census, the trade-list writers' stale rows, the tuning inventory, the prose-numerics
  baseline (13 rows that moved line; no number added or removed), one reader-register row, the lighting count, and
  one hand declaration (the trade lists' import leaf now reads three more parts of the town; ruled declared by the
  chair, to be narrowed after the deploy). Names: the record's `shards/PDFTIP/`.
- **The re-keys, built.** The three stale anchors: d5c9343d23 and 1b662c5083 on `lane/line-reds-ties-2026-12-05`
  (HEADLINES; test only; 17 of 17 green on the line's tip and on the faith lane's tip with both picked; with AR-24
  reverted all three re-keyed arms go red). The faith seat's seven on `lane/line-reds-2026-12-05`, in pick order:
  046987a8e7 (the hook count 2145 → 2144), 14d67c44ae (K12-S1), 74cb201c54 (K12-S13), e685060380 (K12-S5's
  exemption, with a witness: Makrokastro, the only town of 600 where it is met), c428b1205e (F31: two imports put
  back on their own lines; source, new towns byte-equal), 34bee9c2d9 (the soak case, question 17), b75a4fbc93 (a
  line in the eleventh chair's record). Pushed at 13:36 UTC on 2026-12-05 (origin b75a4fbc93), after the whole
  suite on the faith lane's tip was read by name.

**An earlier accounting, on the second rehearsal's joined tree** (without D-4; CLOSE 2, 11:30 UTC, corrected by
it from 89): 85 reds in the joiner's sets. 70 are a door's (14 of them hand pins re-taken by measurement with their
cause); 11 are cured by a seat's commit already in the plan; 4 were neither (the soak case's two, the hook pin and
C1, each now ruled above); none was the environment's alone. The security tests: 0 red.

## 9. Where each cure stands (as of 13:01 UTC on 2026-12-05)

**The first join** (JOIN-1, 240f365c6, 00:55 UTC on 2026-12-05). Each seat's branch started from the close's base
9ef2cdc3a6; the join took each at the sha named.

| Seat | Branch | Final sha | Units |
|---|---|---|---|
| CLOSE 2 | `lane/close-2026-12-02` (the line) | 8c207b559b | CL-1, CL-2, CL-3, AR-2, AR-5, AR-6, AR-7, AR-9 |
| FAITH-CURE | `lane/faith-cure-2026-12-04` | 18d7cac1a4 | AR-8, AR-8b, AR-8c (and the test's quotation of AR-8), AR-10 (AR-10a; AR-10c accepted unbuilt), AR-13, AR-13b, AR-13c, AR-15, AR-15b |
| PAGE-CURE | `lane/page-cure-2026-12-04` | d4380d2d21 | AR-1, AR-4 (people), AR-4 (powers), AR-4m, AR-17, AR-3 (AR-3b measured, nothing to build) |
| PDF-CURE | `lane/pdf-cure-2026-12-04` | 737f630642 | AR-14, AR-14c, AR-14b, AR-16, AR-16b, AR-18, AR-22, AR-25a, AR-25b, AR-24, AR-24k |
| HEADLINES | `lane/headlines-2026-12-04` | 3032ef30c8 (code); later commits docs only | AR-11, AR-12, AR-19, AR-20, AR-21 (the standing test), AR-21a, AR-21b, AR-21c, AR-21d, AR-23 |

On the line since (CLOSE 2): AR-5b and AR-7b (8808df471), AR-2b (1c6a7ec6f), the first join of the five branches and
AR-25c (240f365c6).

**The second join** (JOIN-2, dfdb3eceda, 03:11 UTC on 2026-12-05; the line has had docs only since, to 449d54a17e).
The security reader: stands. Both acceptance readers: their open stops cured, nothing new.

| Seat | Branch | Sha taken | Units |
|---|---|---|---|
| PAGE-CURE | `lane/tie-veil-2026-12-04` | 3f263f5d4 | CL-5 (a6922c753), CL-5b (623ac9313), CL-5c (335b635d2), AR-4r (3f263f5d4); the second half of CL-5b measured, nothing to build |
| FAITH-CURE | `lane/faith-cure-2026-12-04` | 05013bf60c | its join debts (63cd7ae2c), AR-28 (9c67143c43); AR-13d stopped unbuilt (cured later as D-1) |
| PDF-CURE | `lane/pdf-cure-2026-12-04` | 87914ae586 | its join debts (0ee69aec9d), AR-27 (6dfa77c10d), AR-7c (d0c22376be), AR-14e (87914ae586); AR-14d and AR-26 measured, nothing to build |
| HEADLINES | five commits picked from `lane/headlines-2026-12-04` | ce5b75317f, b3806ca812, 43e1859e22, f7292bac00, 050fd4250b | the five follow-ups to the PDF's chapter heads |
| CLOSE 2 | `lane/close-2026-12-02` (the line) | dfdb3eceda | the merges and CL-4 |

**The third join** (not yet made). A lane marked FINAL does not move again; the others are given at the latest sha
the record names and will move.

| Seat | Branch | Sha | Final? | Units |
|---|---|---|---|---|
| PAGE-CURE | `lane/tie-veil-2026-12-04` | ca043cc39043517b47de80f3c31eca72988680a4 | FINAL; read by the security reader | D-10b(i) (c8d4e105f), D-10a (64636211c) and its two amends (34d91d501, b22475e24), D-12 (7b85e73d2), D-10c (ca043cc39); D-11 measured, nothing to build |
| LIVE | `lane/live-page-2026-12-05` | 6967dfa2 | FINAL; read by the security reader; its re-run on the joined tree is owed | the live party link and migration 215 |
| HEADLINES, the floor | four commits picked from `lane/headlines-2026-12-04` | 8b27fac4c4, 636ad85a4d, 246ef68188, 4c2eb50970 | FINAL (corrected: 807f514fd7 left this list at 10:39 UTC) | D-9a, D-9b, the culture unit's CL-2 and its test-only follow-up |
| HEADLINES, the tail | five commits picked after the floor (the lane at 858b9e31f4) | f0c35d793b, 0b652d881b, 237c63f9fc, 9914b0a4a6, 9e99ec447a | pushed inside the cut-off; joined only after the security reader's re-run | the culture unit's CL-3a (the content of 807f514fd7) and CL-3b |
| FAITH-CURE | `lane/faith-cure-2026-12-04` | d52c329a79 | FINAL | D-1 (655ed72a5d), D-2 (fdbed29f93), D-3 (774485f03c), D-3b (f4a1ca6d2b), D-4 (12e8507275 and its last commit 0c4a1e1c46), two lint debts (722aa97644, b59c6fc474), the re-keys (1ce64af52b, a119230d14) |
| PDF-CURE | `lane/pdf-cure-2026-12-04` | 3bdd8d50e3 | not final | D-8 (67e9d22737), D-7 (981e60db48), D-6 (bf13bec787), D-7b (fd2ddf46f9), D-13 (263d1572be), the magic shop's routes 1 to 3 (e378e5d71c, 0264b4c88c, d4115c37f5), D-13b (78793d9b90), routes 4 (3bdd8d50e3); the planned commit 5951a1ca9d (section 8); the rule built, not committed |
| the buy/hire seat | `lane/buy-hire-2026-12-05` | 1c1efc497 | FINAL; the security reader's read is owed | BH-1 (16c824e2b8), BH-2 (b2a66fd42), BH-3 (b2900186c), BH-4 (4153ab12c, 786979c18), BH-5 (aa5ce7a52; 5b d5302c6fe, 5c 315634758, 5d c8c584736, 5e 631451843, 5f 62aacc767), BH-6 (485dd8a44), BH-7 (1c1efc497) |
| PAGE-CURE | `lane/guard-line-2026-12-05`, cut from the line's code tip 449d54a17e | none yet | not built | GUARD-LINE (section 4.3) |
| FAITH, the re-keys | `lane/line-reds-2026-12-05`, cut from d52c329a79; picked after the faith merge | 046987a8e7, 14d67c44ae so far | not final | the hook pin, K12-S1, K12-S13, K12-S5, F31, the soak case (section 8; question 17) |
| HEADLINES, the re-keys | `lane/line-reds-ties-2026-12-05`, cut from 449d54a17e | none yet | not final | the three stale anchors on people's ties (section 8) |

The buy/hire lane is merged before PDF-CURE's, which already holds its first commit. CLOSE 2 has rehearsed the join
three times in a scratch tree. The first rehearsal found no textual conflict and one clash between two units'
tests, cured in the test. The second (09:41 UTC on 2026-12-05; without D-4's last commit) found three files in
conflict where the faith lane merges after the other two, each ruled and written into the join's script (two files
where both lanes add an import at the end, both kept; the writer-reach register, the line's side and then its
door); 214's three fingerprints equal the figures of record; the security tests exit 0; the type checks are green.
The third (12:01 UTC; FAITH-CURE's final alone on the line) found that one ruled conflict and nothing else; new
towns move exactly where the council seating says it moved a seat (section 7).

- **PDF-CURE is final, since the table above was written:** `lane/pdf-cure-2026-12-04` at e32398b093, pushed at
  14:53 UTC on 2026-12-05, five commits on 3bdd8d50e3: 0248f966a3 (the magic shop's rule), ec74e0dec9 (the merge of
  the buy/hire lane's last commit 1c1efc497), 88b8dd649c (the Services venture's pinned figures, Novoichi),
  b291c54b9e (the Bardic college's row), e32398b093 (the "view as player" screen and the rule's audience). Its
  final measure is in section 4.5. Read by the security reader at that commit: the rule, the Bardic college's row,
  the "view as player" screen and the merge of the buy/hire lane all stand (section 4.5).
- **GUARD-LINE is built, since the table above was written:** `lane/guard-line-2026-12-05` at 064657d3a6, one commit (section 4.3). The two re-key lanes' shas are in section 8.
- [CHAIR: the security reader's reads still owed: its count on GUARD-LINE (064657d3a6), the two switch fixes
  (TOGGLES), the configuration note and the burial-ground cure (FORCED-A), and its last confirm on the joined tree
  after the third join; and both acceptance readers' last looks.]
- [CHAIR: the third join's sha.]

## 10. Known limits, by name

Each is true at the line's tip and, unless it says otherwise, is not cured in this release.

1. **NL-1 · Magical services: cured in part.** What could be bought under "Magical services" and what the houses' descriptions, chains and exports said was sold came from three catalogues that did not read each other, and did not agree in 245 of 600 towns at the defaults. Production is the same. In this release the buy/hire rows add sellers, and the magic shop's rule is to print a magical good only where a house sells it (section 4.5): towns naming a magical good that no row offers, 216 of 600 before the buy/hire rows, 165 with them, before the rule. The rule at the lane's final changes 155 of 600 towns (section 4.5). What stays: other houses' descriptions that promise goods with no seller; the cards the rule would have emptied (item 27); and two things named and not built: the income row "Spellcasting Services" (150 of 600 towns; at the lane's final none of them lacks a row offering spellcasting; item 39), and a price for "Arcane reagents" that the price list can hold, through "Ritual components", in a town where no house offers reagents (item 30). [CHAIR: what is left after the rule, by family, with the two rulings and their counts; owed by PDF-CURE with its final sha and final measure.]
2. **NL-3 · The PDF's foot of page.** Cards at the foot of a PDF page can be overprinted and unreadable. Production is the same or worse; the cure is the PDF's page layout.
3. **NL-4 · An abandoned house's keeper** still appears in a relationship or hook line that presumes live trade (2 clear cases of 610). The cure is at birth.
4. **NL-5 · The resilience band** still counts the record's export list where the page prints a recounted one (5 towns either way of 600). The economy desk's half is cured (AR-2b).
5. **The PDF's chapter heads** withhold three claims they cannot yet check (no crisis this season; needs no outside trade; goods sent out): see section 11.
6. **The three church words written into a stored town at birth** ("from the pulpit", "a cathedral raised", "the church court"): point 127's named residue.
7. **Your own page's Foundations grades** for "Criminal opportunity" and "Law & order" stand against the page's own safety label in 8 of 700 towns (production: 26 of 700).
8. **The Viability Outlook's "keeps order"** prints beside a printed "Unsafe" in 1 of 700 towns, the same on your page and the shared one. Production prints the fact in none.
9. **The PDF's contents skip from section 15 to 17** where section 16 does not print (cosmetic).
10. **The stability line on a shared page.** The players' page prints the town's stability label as the owner's page prints it. Production is the same. Your decision of 2026-12-05: it stays for this release. First after the deploy: a switch for whether players see the stability line.
11. **The contenders for the seat on a shared page.** The players' page lists the seat's contenders as the owner's page does. Your decision of 2026-12-05: it stays for this release. After the deploy: the generator's rule for who contends.
12. **A power the veil covers** prints, on a shared page, only the chip its printed name reads (D-10b).

Named on 2026-12-05:

13. **The players' page.** The veil on the players' page is applied by the page, and what the page is served is not yet limited to what the page shows. (Question 13; section 11.)
14. **A rewritten role and the generated sentences** (D-10a). A game master's rewrite of a person's role reaches the person's title and house title on every page; the generated sentences that name the person keep the engine's words.
15. **A card with a missing or shared id; a house title that holds the role's words** (D-10a's second amend). A titled person card with no id, or one sharing its id with another card, keeps its stored titles on the players' page; a house title that contains the role's words is not rewritten (1 of 10,758 cards measured). No part of the app makes such a card.
16. **A successor stored before this release** (D-10c). A replacement character the engine created before this release, in a town where that role had already been reworded, can still show the old word in its house title on the players' page. Editing that character's house title, or its role, cures it.
17. **The preview's honorific.** Your "player view" preview and the players' card differ in a title's form on 3 of 8,208 edited cards ("Dairyman" against "Dairy Farmer"); with no edit they are identical.
18. **A relationship line that leads with its strength** (D-12's note). Where the first person's role is not printed, a players' line can read "formal · Baker" and the strength be taken for that person's role (one end has no printed role on 138 of 1,247 lines). Left as it is; question 15.
19. **The trade sentence on a shared page, share by share** (D-13). The players' page's trade sentence is counted from the export column the page shows at its resting veil (the page as a party link shows it before you open anything for that share), recounted at every save. Where you lift the veil on a house for one share, that page prints the export while the sentence, taken at the save, does not count it, until the next save. The sentence errs toward saying less than the page prints.
20. **The live party link's bounds.** A town holding far more than any the generator makes (stored content past 1,500,000 bytes, three times the largest generated town; past 31,000 values, twice; or more than 100 powers, ten times) is saved without the live follow; an open page then follows at its next reload. Nothing tells the game master: that line is not built in this release (section 11).
21. **Councils of one kind** (D-4). In a small share of towns ruled by one kind of power (21 of 1,200 measured), the council still seats fewer than two of that kind, because the remaining seats are ones the generator guarantees to other holders. In others (43 of 1,200) the town holds no one of that kind to seat.
22. **Priest hire's condition.** The row is held back where the town's faith is contested. The app has no town-level reading of a faith that is hunted, so the row does not yet answer to that. [CHAIR: the limit's final wording is still owed by the buy/hire seat; its "BH BUILT" (62aacc767) and its later reports to 1c1efc497 give only the row's condition, "not where faith is contested".]
23. **The adventurers' guild** keeps that name in every culture in this release (question 14).
24. **Church and parish words** remain in 147 of 250 non-European towns outside the house descriptions (the income line, some services, faction lines, the arrival scene and other prose). The figure was taken before the culture tail and is restated with it (section 4.6). If the tail is not joined, the house descriptions keep their church words too (question 16).
25. **Three defence sentences on the players' page** (D-13b's measure). On the players' page, three defence sentences (how the town would meet a raid, how its law answers offenders, and the state of public order) are worded from the town's full record. In about 1 town in 100 they read harsher or calmer than the houses the page shows would suggest. They name nothing the page hides. The chair's ruling of 2026-12-05, yours to overrule: they stay, because worded from the shown houses alone they would say things false of the town. After the deploy: one question for you with the stability line's switch (limit 10). Settled on the security reader's read at 12:14 UTC on 2026-12-05, in the record's words: the three defence sentences stay on the owner's draw; the reader has read the banks whole and no wording is chosen by a withheld house or carries a withheld name (3,556 of 3,556 equal; 0 of 2,362 withheld names). The game master's fields beside them are cured by GUARD-LINE (section 4.3) and are not part of the limit.
26. **A seated councillor's position line** (found with D-4; it stood before it). A person who holds a seat on a town's governing body can still show, on the people card, a position or constraint line written for someone below a senior post (for example: "Skill without a senior post leaves the caster at the mercy of whoever decides who may cast."). Measured on 126 cards over 600 towns at the defaults; the line carried the same before the council fix (116). The PDF prints neither line. After the deploy: one reader for the two fields.
27. **A card the magic shop's rule would have emptied** (the chair's ruling 4). The rule never empties a card or a list that prints something today. So 62 cards in 58 of 600 towns print as they did, naming a magical good that no house in the town sells (Qingyuan, a village: herbalism, "Potions and elixirs"; Collecastra, a town: alchemy; Weiba, a town: magical goods). 0 cards and 0 lists are emptied. The count stands at the lane's final measure (section 4.5).
28. **"Land claims" in a thorp, on your page only** (BH-7). In 40 thorps of 100 the row stands under Subsistence farming, which prints no row of its own, so the row shows on your page and not on the players' page. In a hamlet or a village the two pages agree (86 and 73 of 100).
29. **A renamed person's possessive in a sentence with no id** (the rename work's ruled limit K12-S7, met on a possessive since AR-24). After a person's bracketed role is dropped, a sentence the record stores with no id moves whole or stays as born. One stays as born with the role still in a possessive: "Saburo Lin and Masao Deng (the warehouse factor) are teacher and heir. Saburo Lin has begun teaching Masao Deng the warehouse factor's methods as the tavern keeper's own." (section 8).
30. **"Arcane reagents" on the price list** (the chair's ruling of 2026-12-05, yours to overrule). In 277 of 600 towns at the defaults the Economics tab's price list holds "Arcane reagents" where no house in the town offers reagents, the same on your page and the players' page. One town: Erdenüüd (pdfcure-thorp-2), where the price list's exports read "Fuel and charcoal, Arcane reagents". The 277 is counted on the list itself, not on printed pages: with no campaign the tab prints the price section only where a quote moves, and it renders in 0 of the 600 at rest; the PDF prints none. A price list says what a good costs here, not who sells it. After the deploy: price rows keyed to a seller.
31. **A house forced below its usual size keeps its own description** (the forced-house measure of 2026-12-05). A catalogue description names its own scale ("the city's…") whatever the settlement. Two houses that normally exclude each other both stay when one is required (26 of 26). The help line says both.
32. **Sentences that do not notice a forced or excluded house.** With a Garrison required, the Military power can still print "No watch or patrol stands here". With every watch excluded, a town can still print "Town watch; it enforces ordinances, manages disorder, and reports to the council." (4 of 9 such towns). With every house of worship excluded, a village can still speak of a church and a resident priest (4 of 9). With the Black market excluded, the trade chain's label "Black market (operational)" can remain. Curing the watch sentence changes how towns are born, so it lands after the deploy.
33. **A required house stands even if its whole category is switched off** (87 of 90), and the page does not say the category switch lost.
34. **Many required houses in a tiny settlement can name more people than its population** (3 of 27: a thorp of 6 with 10 named people and 17 houses; 0 of 12 unforced thorps and hamlets).
35. **A requirement keyed for another tier still places the house** (12 of 12): a house required while the grid showed another tier is placed in whatever is born next, and the receipt does not record it. Placing a city's house in a town at your asking is the intended behaviour; the missing record is the limit.
36. **A save written without its stamp** (the players' page defence card). A save written without its stamp prints the two defence descriptions as stored, answered only for the four clauses; the later view-time re-reads do not run on it. A game master's own edited line prints as written on every page.
37. **What a switch on a good still does not do.** A good switched off can still be named in local production and in the active trade chains (made here, not sold abroad), and switching a good off does not lower the odds of the houses that make it (a check that has never fired for a switch set on the screen; after the deploy, because it changes which houses a town gets).
38. **The PDF and the audience of the magic shop's rule** (section 4.5). The rule can answer for the owner or for a player. Your Economics tab asks as the owner. The PDF's three trade lists always answer as a player, also in your own PDF. It changes nothing today: the two answers differ in 0 decisions over every magical label of the 600 towns measured, and a player's answer is the safe side. After the deploy: your own PDF answers as the owner (section 11).
39. **The "Spellcasting Services" income row.** The Economics tab's Income Sources lists "Spellcasting Services" in 150 of 600 towns, with a percentage on it in 150 of 150. It is written when the town is born, where the magic priority is 35 or more, the place is a town or larger and it holds a spellcasting house. The players' page prints it in 150 of 600 too. At the lane's final none of the 150 lacks a row offering spellcasting, so the row contradicts no line.

Struck in this close: **NL-2** (mentors; cured as AR-24, question 2) and **NL-6** (a no-gate sentence beside a walls line; cured as AR-5b), the raw "Active threat:" key on your own page (cured as AR-25c), and the line saying one kind governs beside a ruling three that seats nobody of that kind (new on this line; cured as D-1, with D-4). NL-7 was never opened (AR-7b built).

## 11. What lands after the deploy

- **Point 125** (range: new lines for the most-printed slots), the IDs, the share veil's in-bar list, the prerelease list, points 48 to 52 (the release order, FF-6).
- **The named limits** NL-3 and NL-4 head the list, with what is left of NL-1 (section 10, item 1).
- **The PDF's heads get their voices back** once each is handed the field it needs: the four economics forms (once the head can read the section's shares); "no crisis this season" (with the plot hooks and Tonight's urgent line); "needs no outside trade" (with what the town buys in); "It sends out X" (with the chapter's export list).
- **The Institutions strip's true counts** (AR-16), a second suspicion-only line for "preached" under magic off (AR-8b), the sex field in the players' data (AR-17), the filling of councils (AR-13b).
- **Named on 2026-12-05, after your order:** a switch for whether players see the stability line (first; limit 10);
  the generator's rule for who contends for the seat (limit 11); generated sentences that still name a born role after
  a rename (limit 14); the Chronicle panel's "Powers" list; custom content against the three registered test debts.
- **Queued on 2026-12-05, after your later orders:** limiting what the players' page is served, in two parts, the
  first unit after the deploy unless you order its first part before it (question 13); the adventurers' guild's name
  by culture and the rest of the culture work (the remaining worship words, the titles' empty cells, Old-World food
  and animals in Mesoamerican towns, the catalogue by culture); a line that tells the game master a town is too large
  to follow live ("This town is too large to follow live: open pages show your changes when they reload."; limit 20);
  D-11's cure (it changes what a seed generates, so it lands with the reference captures); the 31 service menus of
  299 that no house reaches (a data clean-up; found from the wizard's tower's menu that is never read); the tab's
  chain card, which prints a chain's first three outputs and is silent on the rest (3,063 of 8,101 chains carry more
  than three); a record of who owns what, behind the property rows; two test files
  (`tests/scripts/implementationPackets.test.js`, `tests/scripts/implementationSession.test.js`) that must clear an
  inherited repository location before they run git.
- **Queued on 2026-12-05, from 09:36 to 13:01 UTC:** more lines for the one-line pool the council seating now draws
  (`NPC_STRUCTURE.magic__stable__subordinate`; section 7); the help text of the criminal-structure block, for a game
  master who opens it to players (section 4.3); one reader for a seated holder's position and constraint lines
  (limit 26); the price catalogue's mapping of "Ritual components" to "Arcane reagents", and the income row
  "Spellcasting Services", if each is ruled a named limit (section 4.5; limit 1); the one question on the three
  defence sentences, with the stability line's switch (limits 10 and 25); the fault in the test harness by which the
  checks that run a corpus of towns collide when two worktrees run them at once (suspected and unproven: the
  worktrees' shared `node_modules/.vite`); your soak redo, which this release does not hold (question 17); and the
  first part of the work on what the players' page is served, whose list grew on the security reader's later notes
  and is held by message (question 13).
- **The odds check on a good switched off** (limit 37): a good switched off on the screen never lowers the odds of
  the houses that make it, because the two checks that should do it have never fired for a switch set on the
  screen. The cure changes which houses a town gets.
- **The watch sentence** (limit 32): the governing power's sentence about the watch does not notice a watch you
  excluded or a garrison you required. The cure changes how towns are born.
- **A narrower read for the trade lists**: the trade lists' magic rule reads more of the town than it needs; a
  narrower read (10 to 15 lines).
- **The PDF's owner audience** (limit 38): the three trade lists of your own PDF answer as the owner, as your
  Economics tab does. It changes nothing today.
- **The acceptance reads' queues** (not stops): church and parish words in stored prose, "Lord Burgomaster", the Overview's cathedral, a city called a village, druids, "sacramental services", Old-World food and animals in Mesoamerican towns, adventurers' guilds, past tense in the Tensions panel, magic-adjacent lines with magic off, "Healing (N)" over burial and rites, culture-foreign titles, a council of one, history hooks in the present, grammar, "Thorpe" and "thorp", duplicate items, a founding fragment, "Exile Return", a blended disasters grade, charter-hall genre, small implausibilities, a players' honorific that loses its gender, and sameness (sentences that print in two or more towns); single-town notes: Novoichi's "It gets all its work could yield", Palaiopetra's "Care for the sick is short".

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FE9mEv3RC6AWnTvt7pqn3C

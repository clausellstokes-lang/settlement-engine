<!-- DRAFT of pull request #75's description (lane/join-2026-11-14 → master), compiled 2026-12-04 from 20:26 UTC by
     `date -u`, for the chair to complete; brought up to the chair's record through its entry of 09:31 UTC on 2026-12-05.
     The record is the chairs' handoffs and the hand-backs they name; this text is a summary of them for the owner. Every
     gap is marked [CHAIR: …] and says which fact is missing and which seat owes it. -->

## Status: NOT READY. Your orders of 2026-12-05 reopened the work: three lanes are still building; a third join takes them; the stored reference figures are re-taken LAST; then the whole suite, CI, and your hand.

On 2026-12-04 you wrote: "i sign these: Signing the size overruns … Signing the refreshed reference captures, and your veto list of wordings." This pull request carries that work. You signed the veto list unseen; it is written down in full (section 4) so that any wording can still be struck.

On 2026-12-05 you added to it, in your words: "fix those 10 before the release"; a party link that "updates in real time even if the player has it open"; "Fix this release" (the magic shop); "Before the release" (hiring by class and the shops selling what the town promises), then property, land and permits; and, on the culture fixes, "Regarding this I defer to you". All of it is in this pull request (section 1, item 9). None of it is final until the third join.

Nothing here merges, deploys or touches the database by itself. **The merge, the deploy, the database changes and the edge functions stay your hand.**

Where the work stands at 09:31 UTC on 2026-12-05 (section 9):

- **Final, and read by the security reader:** the players'-page lane (D-10, D-11, D-12) and the live party link (migration 215).
- **Final:** the four commits taken from the HEADLINES seat (D-9 and the two culture fixes); the security reader's read of the two culture fixes on the players' page is owed.
- **Not final:** FAITH-CURE (D-4's last commit), PDF-CURE (the magic shop's route 4, D-13b and the rule), and the buy/hire lane (its last report).

- [x] the close's cures done and joined to the line: the first join (240f365c6), read by both acceptance readers, and the second (dfdb3eceda), read by them and by the security reader (section 9);
- [ ] the three lanes still building are final, and the third join is made and read by the security reader and both acceptance readers (section 9);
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
   - **The magic shop** ("Fix this release"; unit MS-1): what a page prints as sold and what the town's houses say they sell now come from one list. Routes 1 to 4 bring every line that names an export, an import or a chain's output to the list the page prints; the rule then prints a magical good only where a house in the town sells it (section 4.5).
   - **Hiring, and property, land and permits** ("Before the release"; unit BH, lane `lane/buy-hire-2026-12-05`): eighteen new rows on the Services card. A mage, a priest, a guide and other hires at the house that can spare one; the magical goods a town's houses promise, at the house that sells them; land, property and building permits at the house that would grant them (section 4.5).
   - **The culture fixes** ("Regarding this I defer to you"): two are carried in this release, the culture unit's CL-2 ("temple repairs") and its CL-3a (38 house descriptions reworded outside the European cultures) (section 4.6). Two moved to after the deploy by the chair's decision, yours to overrule: the adventurers' guild's name by culture (the culture unit's CL-1) and the remainder of the worship words (the rest of its CL-3) (question 14; section 11). The culture unit's CL-1 to CL-3 are not the close's CL-1 to CL-5 of item 8.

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
  veto until the last join (question 16). [CHAIR: the sha of the final commit ("D-4 FLOOR") and the result of its
  neighbour comparison, owed by FAITH-CURE. At 09:20 UTC on 2026-12-05 it was built and measured as above but not
  committed; the commit on the lane before it, 12e8507275, is not the final form.]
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
  [CHAIR: not built at 09:31 UTC on 2026-12-05. Its sha, its measure and the security reader's read are owed by
  PDF-CURE.]
- **Two of the ten are not built, on your word** ("Do what you recommend"): the stability line on a shared page (D-5)
  and the list of contenders for the seat (D-10b(ii)). Section 10, items 10 and 11.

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
  (0 printed lines move; 37 towns print the section). The PDF at the defaults is byte-equal in 600 of 600. The PDF's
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
- **Routes 4** (the "bought-in" line): it is to name the first import the page prints, where it names the record's
  first today. [CHAIR: not built at 09:31 UTC on 2026-12-05; its measure, its sha and any changed wording are owed by
  PDF-CURE.]
- **The rule**: a magical good prints as a chain's output or as an export only where a house the town holds sells it,
  and the rule never empties a list that prints something today. It reaches the app's own chains; a chain a user
  defined prints as its author defined it. Towns naming a magical good that no row offers: 216 of 600 before the
  buy/hire rows below, 165 with them, before the rule. [CHAIR: not built at 09:31 UTC on 2026-12-05; it waits for the
  buy/hire lane's last sha. Owed by PDF-CURE: its sha, what is left after it by family, any list it would have
  emptied, and the stored income row "Spellcasting Services" measured again.]
- **On a shared page**, by guarantee: these lines print nothing that page's own columns do not print. The security
  reader's runs on 600 shared pages: the Summary's "Exports:" line equals the page's export column in 600 of 600; the
  guide's leading export is the column's first item wherever the clause prints (526 of 526; 75 print none). Its word
  on routes 1 and 2: stands. [CHAIR: its read of routes 3, of route 4 and of the rule is owed.]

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
| "Priest hire: A priest to travel with a company. Others keep the rites." | the cathedral, else the parish churches | the town's faith is contested | 100 · 100 · 99 |
| "Grove guide hire: A keeper of the grove to lead travellers through wild country." | Elder Grove Council | none | 15 · 26 · 57 |
| "Thief hire: Locks, ledgers, and quiet entries. For a fee or a share." | Thieves' guild or Underground city | gives way beside a stored "Burglary" row | 0 · 18 · 62 |
| "Pit-fighter hire: A trained fighter as guard or champion." | Gladiatorial school, Colosseum/arena or Fighting pits | gives way beside a stored "Gladiator hire" row | 12 · 24 · 90 |
| "Route guide hire: An experienced guide for a party or caravan." | Caravan masters' exchange | none | 0 · 72 · 0 |
| "Performer hire: A singer or player for the road or a patron's hall." | Bardic college or Multiple theaters | none | 0 · 47 · 99 |
| "Pilgrim escort: A brother or sister to travel with pilgrims." | the monasteries | none | 0 · 61 · 98 |
| "Artisan hire: A maker to brew and mend on the road." | Alchemist quarter or Enchanter's shop | none | 0 · 73 · 96 |
| "Land tenancy: Hold fields or a plot from the lord, for rent or service." | the lord's house: Lord's steward first, then Lord's reeve, Lord's appointee, Noble governor, Royal seat | the governing seat is vacant; the town is occupied | 7 · 19 · 16 (thorp 3, hamlet 10, village 5) |
| "Land claims: Claim unworked ground by clearing it. First to work it holds it." | whoever speaks for a small place: Village headman, Village elder, Informal elder consensus, Household elder, Head-of-household consensus | the town is under siege or occupied | thorp 50, hamlet 42, village 32 |
| "Property sales: Buy or lease a house or shop." | Town hall or City hall | the seat is vacant; the town is occupied or under siege | 93 · 97 · 93 |
| "Land sales: Buy or rent fields, pasture, or building plots." | Town hall or City hall | the seat is vacant; the town is occupied; gives way where "Land tenancy" prints | 89 · 79 · 80 |
| "Building permits: Permission to build or extend." | City hall | the seat is vacant; the town is occupied; gives way beside a stored "Permit applications" row | 0 · 98 · 96 |

The rates are the seat's measure at 786979c18. The rows' words are read from `src/data/townOffers.js` (`DERIVED_OFFERS`)
on that lane at that sha. Eighteen rows are new and none is changed; every one is yours to veto.

- **Row 19, ruled:** "Building permits" stays at the City hall. The hall's existing "Civic licensing" row licenses
  trades, not building, so the new row does not give way to it; it gives way only beside a stored "Permit
  applications" row.
- **Left out, as told to you:** a fighter (the existing "Mercenary hire" stands); a paladin (the data holds no house
  for one, and nothing is invented); a sorcerer and a warlock; potions and identification (sellers' rows exist); the
  assassins' guild (it already offers "Assassination contracts"); a second row where a lodge, a circle or a troupe
  already offers one; prices; and a record of who owns what (section 11).
- **On a shared page**, by guarantee: the rows are worked out from the record that page is built from. A house gives
  one of these rows only where the page already prints a row of that house's own under it, and a row from a house
  the share veil covers never prints (the criminal houses are covered by default). [CHAIR: the security reader's read
  of this commit (BH-5) is owed; it starts on the seat's "BH BUILT".]
- **On your own page**, the same guard (a house gives a new row only beside a row of its own) is put to a measure:
  where the guard alone costs any row more than 5 towns in a size, your page drops the guard and the players' page
  keeps it. [CHAIR: that table, asked of the buy/hire seat at 09:31 UTC on 2026-12-05, and the lane's final sha ("BH
  BUILT") are owed by that seat. 786979c18 is not final, and the rates above were taken before this ruling.]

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
  that printed it change (28 → 0).
- **38 house descriptions reworded** (the culture unit's CL-3a): each is a twin of a stored description that changes
  only its church words: church → temple; sexton → keeper of the grounds; sacraments → the rites; bishop and prelate
  → high priest; ecclesiastical → religious. E.g. "Inside a town every street is in reach of a parish church." →
  "Inside a town every street is in reach of a house of worship." Towns outside Europe with a church word in a house
  description: 161 → 0. Towns outside Europe with any church word: 180 → 147 of 250 (33 cured wholly). Towns with
  any culture-foreign word: 420 → 404 of 550. Every wording, old → new, for your veto:
  `docs/chair/2026-12-04/fifteenth/headlines/CL-WORDINGS.md` on `lane/headlines-2026-12-04`.
- **On a shared page**, by guarantee: a reworded line prints only for a house that page already prints; the fix shows
  no house and no line the page would not otherwise show. [CHAIR: the security reader's read of the two commits on
  the players' page is owed.]

Not in this release, by the chair's decision of 08:53 UTC on 2026-12-05, yours to overrule (question 14): the
adventurers' guild's name by culture (the culture unit's CL-1: about 85 places in 45 files, 1.5 to 2 days of work)
and the remainder of the worship words (the rest of its CL-3). The adventurers' guild and the druids stay in every
culture as the genre's own. Section 10, items 23 and 24; section 11.

## 5. Earlier decisions overturned or retired on this line

- **The chair's closed list** (01:17 UTC on 2026-12-05: no further cure before the release): overridden by you the same day ("fix those 10 before the release"); question 11.
- **NL-1 as a limit "not cured in this release"**: overturned by your words "Fix this release" and "Before the release"; sections 4.5 and 10.
- **The guild's name by culture in this release** (the chair's word to you at 06:51 UTC on 2026-12-05): changed by the chair at 08:53 UTC to after the deploy; question 14.
- **Point 125** (new lines for the most-printed slots): cut from this release by the fourteenth chair (CUT-1); after the deploy.
- **Point 122's unit D1** ("Governed by <power>; <name> holds the seat"): ruled, never landed.
- **"Council of Aldermen"** as a birth name: renamed "Council of Notables" at point 127; saved towns keep their stored name.
- **The `/world/` page ("Shared World")**: retired at point 129 with its share card.

## 6. The questions owed to you

None of these blocks the merge unless it says so. Each says what the pages do today.

1. **Your five notes on the interface of 2026-12-02** (the launch pill on hover; the Create page's header; the three first-dossier callouts removed; the texts between cards; where the connections to institutions are): in this release or after it? No builder is seated until you say.
2. **A cure that changes what a new town writes** (AR-24): where a mentor would have been younger than the pupil by the document's own ages, the line is now written elder first. Measured by its builder on 600 towns: 1,310 such lines before, 0 after; 369 towns carry at least one changed line; no other line and no draw moves; a saved town prints as it was stored. It is in this release unless you veto it; vetoed, it returns to the known limits.
3. **Two rows leave every default shared page** (AR-3): "Criminal opportunity" and "Law & order" print on a shared page only where the page's record carries what they are graded from. Your own page is unchanged. Before, 17 of 700 shared pages printed a grade against their own safety label (production: 29 of 700).
4. **The sizes**: you pre-approved the final measure on 2026-12-05 ("I reapprove all size signatures", then "Pre approve"); it is reported to you, not held for you. Signed by you on 2026-12-04: first paint raw 1,215,782, gzip 388,662, Brotli 326,136; engine 938,476; worker 2,761,290. **Not final**, at the first join: first paint raw 1,216,405 (+623), gzip 388,807 (+145), Brotli 326,256 (+120); engine 939,664 (+1,188); worker 2,763,326 (+2,036). **Not final**, at the second join: first paint raw 1,216,562 (+780), gzip 388,885 (+223), Brotli 326,422 (+286); engine 939,837 (+1,361); worker 2,763,501 (+2,211); every byte over is laid to a named unit. **Not final**, at the first rehearsal of the third join (taken early, with only part of its units in): first paint raw 1,216,684 (+902), gzip 388,957 (+295), Brotli 326,321 (+185); engine 939,837 (+1,361); worker 2,763,703 (+2,413); the live link adds nothing to first paint. You also approved two rises whatever their final figures read ("i do", 2026-12-05): ten more sentence variants in one register (3,182 → 3,192) and the stored byte ceilings of six prose rows; both are reported with the sizes. [CHAIR: the five final figures against the signed ones, with the cause by unit, and the two rises' final figures; owed by CLOSE 2 at the third join.]
5. **An earlier chair's ruling amended** (COHERENCE-UPKEEP-6 ruling 1(b), "one label speaks for pay"; pin `tests/domain/defencePayReadsStanding.test.js`). It now reads: the money line never speaks for a different number than its row's badge; in a town the page reads as well off, the line's lead is withheld and the badge is unchanged. The pin keeps every old arm for a town not read well off and gains an arm for the well-off shapes. Yours to veto; vetoed, the old lines return as a known limit. The lines it moves, each seat's own measure on its own 1,200 towns: AR-7, 34 of 1,200; AR-7b, 6 of 1,200; AR-7c, 123 of 1,200. [CHAIR: one count of towns across the three on one population is not in the record; owed by CLOSE 2 (AR-7, AR-7b) and PDF-CURE (AR-7c) if you want it.]
6. **Pull request #74** (superseded by #78): yours to close.
7. **The repository's visibility** (public): unanswered since 2026-11-30.
8. **The number of working seats** was above the standard's four lanes and above the five you were told; said to you in the chat as yours to cut.
9. **`VITE_ENGINE_REMOTE`**: the chair's advice is that it stays off for this release, so towns are generated in the browser as today. The engine the edge function carries is rebuilt in the last close and proven equal to the source by its own test.
10. **Migration 210** takes effect the moment it is applied (section 3), before the site changes.
11. **The list of cures**: the chair closed it at 01:17 UTC on 2026-12-05 with ten items queued for after the deploy; **you reopened it the same day** ("fix those 10 before the release") and then asked for the live party link, the magic shop, hiring and property, and the culture fixes (section 1, item 9). All are in this release (sections 4.3 to 4.6). Two of the ten stay as named limits on your word ("Do what you recommend"): section 10, items 10 and 11. After these units, a further stop that production also prints becomes a known limit; only a stop new on this line, or a security stop, opens a unit.
12. **Your veto**, as always: the chair's decisions of 2026-12-04 (FF-1 to FF-6, CL-1), the chair's rule for stops that production also prints (cured before release when new on this line or worse than production; otherwise cured now only when the cure is one reader in display code; otherwise a known limit), and every wording in section 4.
13. **Limiting what the players' page is served: its first part before the deploy, or right after?** The limit is section 10, item 13. The work is in two parts. The first part can be built before the deploy: about a day and a half (build 5 to 7 hours, proofs 5 to 6, the security reader's read about 2), at a risk its builder puts at moderate to high this late, because it touches both public reads and a slip would hide what a game master chose to show. It would leave migration 214 as it is and would amend 215 or add a 216. Or it can be its own small release right after the deploy, with the larger part behind it. The security reader's judgement: do not hold the deploy for it. **The chair recommends right after.** The decision is yours; nothing is seated.
14. **The adventurers' guild's name by culture: do you overrule moving it to after the deploy, and which names?** The chair moved it (section 4.6) because it is 1.5 to 2 days of work through 45 files for a name printed in 72 of 250 non-European towns. The names proposed, a culture's own word and a plain-English one: arabic "Futuwwa lodges" or "Free companies' khans"; east_asian "Rōnin halls" or "Wanderers' halls"; mesoamerican "Tequihua lodges" or "Pathfinders' lodges"; south_asian "Shikari lodges" or "Free swords' sarais"; steppe "Qazaq companies" or "Free riders' camps". The six European cultures keep "Adventurers' guild". **The chair recommends the plain-English set for all five** (readable at a glance; "Rōnin" is Japanese in a culture whose towns also carry Chinese-style names; "Qazaq" is also the name of a living people).
15. **A relationship line that leads with its strength** (D-12's note). On a players' page, where the first person's role is not printed, a line can read "formal · Baker", and the strength can be taken for that person's role (one end has no printed role on 138 of 1,247 relationship lines the security reader measured). It tells nothing the page withholds. A word put in the empty place would be a new wording, so it is yours: leave the line, or have it changed.
16. **What can still be left out at the third join**, each on your word: the council seating (D-4; one unit); the buy/hire rows (their own lane). And "Failing: a venture going under." has two other wordings ready, each a one-line change: "Failing: a venture short of what it works." and "Failing: a venture still trading, not for long."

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
- **The registers D-4's moved births touch** (writer reach, the Wizard News introductions, the prose family
  contract), and its new rows, to be classed for the chair. [CHAIR: the figures at D-4's final commit, owed by
  FAITH-CURE; those in the record are of the commit before it.]
- **From the dry run of the doors at the first join** (the chair's rulings for the last close): the hook total 2,145 →
  2,144, re-keyed by identity; the fence's hash, under its charter; the site-coherence row; seventeen hand pins,
  signed as one table, old → new with cause; the two rises you approved (section 6, item 4).
- **One test's pinned count**: Novoichi's "34 buyable" → "32" in `tests/pdf/pdfCureServicesVenture.test.jsx` is
  re-taken once the buy/hire rows print in that PDF (owed by PDF-CURE when it merges the buy/hire lane's last sha).
- **The function fingerprints of 214 and 215**: re-taken on the joined tree, confirmed by the security reader, and
  given to you in the chat with step 2.

## 8. The whole suite

[CHAIR: the final whole-suite figure on the final tip, in four shards, read by name: tests run, red 0 or each red by name and class.]

## 9. Where each cure stands (as of 09:31 UTC on 2026-12-05)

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
| HEADLINES | four commits picked from `lane/headlines-2026-12-04` | 8b27fac4c4, 636ad85a4d, 246ef68188, 807f514fd7 | FINAL | D-9a, D-9b, the culture unit's CL-2 and CL-3a |
| FAITH-CURE | `lane/faith-cure-2026-12-04` | 693bcfabc9 | not final | D-1 (655ed72a5d), D-2 (fdbed29f93), D-3 (774485f03c), D-3b (f4a1ca6d2b), D-4 (12e8507275, not its final form) |
| PDF-CURE | `lane/pdf-cure-2026-12-04` | d4115c37f5 | not final | D-8 (67e9d22737), D-7 (981e60db48), D-6 (bf13bec787), D-7b (fd2ddf46f9), D-13 (263d1572be), the magic shop's routes 1 to 3 (e378e5d71c, 0264b4c88c, d4115c37f5) |
| the buy/hire seat | `lane/buy-hire-2026-12-05` | 786979c18 | not final | BH-1 (16c824e2b8), BH-2 (b2a66fd42), BH-3 (b2900186c), BH-4 (4153ab12c, 786979c18), BH-5 (aa5ce7a52) |

The buy/hire lane is merged before PDF-CURE's, which already holds its first commit. CLOSE 2 has rehearsed the join
twice in a scratch tree; the first rehearsal found no textual conflict and one clash between two units' tests, cured
in the test.

- [CHAIR: FAITH-CURE's final sha: the D-4 floor commit, its re-keyed fixtures and its new rows classed.]
- [CHAIR: PDF-CURE's final sha: route 4, D-13b and the magic shop's rule, with its merge of the buy/hire lane's last
  sha.]
- [CHAIR: the buy/hire lane's final sha ("BH BUILT"), with the own-row guard's table asked of the seat at 09:31 UTC on
  2026-12-05.]
- [CHAIR: the security reader's reads still owed: routes 3 and 4, D-13b, the rule, BH-5, the two culture commits on
  the players' page, and its last confirm on the joined tree; and both acceptance readers' last looks.]
- [CHAIR: the third join's sha and CLOSE 2's report of its second rehearsal, which was still running.]

## 10. Known limits, by name

Each is true at the line's tip and, unless it says otherwise, is not cured in this release.

1. **NL-1 · Magical services: cured in part.** What could be bought under "Magical services" and what the houses' descriptions, chains and exports said was sold came from three catalogues that did not read each other, and did not agree in 245 of 600 towns at the defaults. Production is the same. In this release the buy/hire rows add sellers, and the magic shop's rule is to print a magical good only where a house sells it (section 4.5): towns naming a magical good that no row offers, 216 of 600 before the buy/hire rows, 165 with them, before the rule. What stays: other houses' descriptions that promise goods with no seller. [CHAIR: what is left after the rule, by family; owed by PDF-CURE with the rule's sha.]
2. **NL-3 · The PDF's foot of page.** Cards at the foot of a PDF page can be overprinted and unreadable. Production is the same or worse; the cure is the PDF's page layout.
3. **NL-4 · An abandoned house's keeper** still appears in a relationship or hook line that presumes live trade (2 clear cases of 610). The cure is at birth.
4. **NL-5 · The resilience band** still counts the record's export list where the page prints a recounted one (5 towns either way of 600). The economy desk's half is cured (AR-2b).
5. **The PDF's chapter heads** withhold three claims they cannot yet check (no crisis this season; needs no outside trade; goods sent out): see section 11.
6. **The three church words written into a stored town at birth** ("from the pulpit", "a cathedral raised", "the church court"): point 127's named residue.
7. **Your own page's Foundations grades** for "Criminal opportunity" and "Law & order" stand against the page's own safety label in 8 of 700 towns (production: 26 of 700).
8. **The Viability Outlook's "keeps order"** prints beside a printed "Unsafe" in 1 of 700 towns, the same on your page and the shared one. Production prints the fact in none.
9. **The PDF's contents skip from section 15 to 17** where section 16 does not print (cosmetic).
10. **The stability line on a shared page** can say more about a town than the rest of that page shows (5 of 700 towns at the create dials; none at the defaults). Production is the same. Your decision of 2026-12-05: it stays for this release. First after the deploy: a switch for whether players see the stability line.
11. **The contenders for the seat on a shared page** are listed as the engine computes them from your full record. Your decision of 2026-12-05: it stays for this release. After the deploy: the generator's rule for who contends.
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
22. **Priest hire's condition.** The row is held back where the town's faith is contested. The app has no town-level reading of a faith that is hunted, so the row does not yet answer to that. [CHAIR: the limit's final wording, owed by the buy/hire seat in its "BH BUILT".]
23. **The adventurers' guild** keeps that name in every culture in this release (question 14).
24. **Church and parish words** remain in 147 of 250 non-European towns outside the house descriptions (the income line, some services, faction lines, the arrival scene and other prose).
25. **Three defence sentences on the players' page** (D-13b's measure). On the players' page, three defence sentences (how the town would meet a raid, how its law answers offenders, and the state of public order) are worded from the town's full record. In about 1 town in 100 they read harsher or calmer than the houses the page shows would suggest. They name nothing the page hides. The chair's ruling of 2026-12-05, yours to overrule: they stay, because worded from the shown houses alone they would say things false of the town. After the deploy: one question for you with the stability line's switch (limit 10). [CHAIR: the security reader's read of the three wording banks.]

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
- **The acceptance reads' queues** (not stops): church and parish words in stored prose, "Lord Burgomaster", the Overview's cathedral, a city called a village, druids, "sacramental services", Old-World food and animals in Mesoamerican towns, adventurers' guilds, past tense in the Tensions panel, magic-adjacent lines with magic off, "Healing (N)" over burial and rites, culture-foreign titles, a council of one, history hooks in the present, grammar, "Thorpe" and "thorp", duplicate items, a founding fragment, "Exile Return", a blended disasters grade, charter-hall genre, small implausibilities, a players' honorific that loses its gender, and sameness (sentences that print in two or more towns); single-town notes: Novoichi's "It gets all its work could yield", Palaiopetra's "Care for the sick is short".

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FE9mEv3RC6AWnTvt7pqn3C

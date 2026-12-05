<!-- DRAFT of pull request #75's description (lane/join-2026-11-14 → master), compiled 2026-12-04 from 20:26 UTC by
     `date -u`, for the chair to complete. The record is the chairs' handoffs and the hand-backs they name; this text is a
     summary of them for the owner. Three gaps are marked [CHAIR: …]: the close's account of each stored figure, the final
     whole-suite figure, and this round's cures still in work. -->

## Status: NOT READY. The close of 2026-12-04 is still curing what its acceptance read found; the stored reference figures are re-taken LAST; then the whole suite, CI, and your hand.

On 2026-12-04 you wrote: "i sign these: Signing the size overruns … Signing the refreshed reference captures, and your veto list of wordings." This pull request carries that work. You signed the veto list unseen; it is written down in full (section 4) so that any wording can still be struck.

Nothing here merges, deploys or touches the database by itself. **The merge, the deploy, the database changes and the edge functions stay your hand.**

- [ ] the close's cures done (section 9) and joined to the line;
- [ ] the stored reference figures re-taken, each through its own procedure, the lighting census last (section 7);
- [ ] the whole suite green in four shards on the final tip (section 8);
- [ ] the line fast-forwarded to that tip, so GitHub runs CI on this pull request; every CI job green;
- [ ] the security reader's final word on the release's road (section 2, the last paragraph);
- [x] this description carries the veto list (by path), the questions owed to you, the known limits and the work after the deploy.

## 1. What this is, in plain words

The app builds a town from a seed. Since the last deploy the work on this line has had one aim: **a town's page must not say a thing that is false for that town**, and, since point 106, a town's pages must also read as one place, in its own culture, with varied and plausible words.

The line holds **points 1 to 130** and **the close of 2026-12-04**:

1. **Points 1 to 73** (2026-11-06 to 2026-11-19): the supply rule, declared lines and their twins, seven thirty-town reads and their cures, the faults round. Listed in the earlier lists (below).
2. **Points 74 to 88**: names and titles (a power takes its article and its verb's number; an office's title by size and culture), goals and ties never twice in one town, the arrival paragraph's pools deepened, the page round's display half, the traditions' descriptions.
3. **Points 89 to 105**: the state sentences (new and reworded), Daily Life's three slots true and varied, the safety line, the people card's position line, the trouble hooks drawn by need, who rules (the law of the seat), fortune (a ruler's standing and two merits).
4. **Points 106 to 112**: the Daily Life page prints its eight lines; empty seats say so; pronouns take their case; the state sentences that disagreed now agree.
5. **Points 113 to 120**: the two generation laws switched on; the grants fix; troubles weighed by what the town holds; how a place is born and how its page words it; what the page says is true of its own place; a saved town keeps its words when a pool is edited.
6. **Points 121 to 125**: every other pick stands on a line's own id; the whole-town cures at birth and at print; a rename keeps the page. Point 125 (new lines for the most-printed slots) is **not** in this release: it lands after the deploy.
7. **Points 126 to 130**: the survey (a shared page speaks as the surveyor) and the voices; culture-true titles; page truth; the seed's cut (no seed is shown anywhere); the security build.
8. **The close (2026-12-04)**: the new master merged in, the register rows moved with their code, the public read path's cure carried over the line's own migrations, two acceptance reads of twenty towns at the product's defaults, and the cures they asked for (units AR-1 to AR-28, CL-1 to CL-5).
9. **Your order of 2026-12-05** ("fix those 10 before the release"): the ten items the chair had queued for after the deploy, built as units D-1 to D-13 (section 4.3), and **one new feature at your asking: a shared party link that follows the game master's saves while a player has it open** (section 4.4; migration 215).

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

1. **Read, change nothing.** In Vercel: the exact value of `VITE_ENGINE_REMOTE` (the chair's advice for this release: it is not `true`; see question 9), and that `VERCEL_ALLOW_MIGRATION_DRIFT` is absent. In the database: the four read-only counts of 2026-12-02, written down, and one more read for the live link (section 4.4): `set role authenticated; show statement_timeout;`. [CHAIR: the figure it should exceed, from LIVE's measure.]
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
| `214_close_ledger_leak_cure_over_line_sanitizer.sql` | Production's 204 cure (a shared page shows nothing a DM hid, and nothing of the DM's editing history) carried over the line's own public-page functions, so that every public read keeps it. | No. |
| `215_…` [CHAIR: the file's name at LIVE's final sha] | The live party link (section 4.4): a saved town gains a switch, off for every town; the link's read gains one key saying whether the switch is on; one new read tells an open link whether what it shows has changed. The link's read is otherwise what 209 and 214 made it. | **One new column** (the switch), false on every existing row. No existing link changes what it shows. [CHAIR: confirm against the final 215 and the security reader's word.] |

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
- [CHAIR: HEADLINES' five follow-ups (the four re-wordings of ce5b75317f; the no-force condition; the food words), and
  CL-4's result: at the second join.]

**The ten, built on your order of 2026-12-05** (each is its builder's measure on 600 generated towns unless it says
otherwise; the readers' confirmation is at the third join):

- **A governing power's description says what kind governs** (D-1): a description that claimed one kind of rule for a
  town governed by another no longer prints (11 of 600 at the defaults → 0; 15 → 0 with the criminal dial high).
  [CHAIR: the 3 / 8 governing cards left with no description: the builder's look.]
- **A criminal power's handler is its own** (D-2): at birth, an agent's handler is no longer drawn from another
  criminal power (towns holding one: 10 → 0 at the defaults; 98 → 0 with the criminal dial high). **This changes what
  a seed generates** in 9 of 600 towns at the defaults (46 with the dial high); no other town moves; a saved town is
  untouched.
- **The two residues of that** (D-3): on a new town the tie and goal lines that named such a handler are gone (0 / 0).
  On a saved town the tie between the two people stays (true of that record); the goal line that restated it is
  withheld where the handler's name already is. [CHAIR: D-3b's sha and counts.]
- **How councils are filled** (D-4): [CHAIR: the measure, your word on its size, and what was built.]
- **"Failing: a venture going under."** (D-6) replaces "(Failing: a failed venture.)" (16 rows on the page, 25 prints
  in the PDF, 7 of 600 towns). The pin on that row's length is amended to at most five words. Yours to veto.
- **The criminal-governance flag stands on a criminal power** (D-7): the desk line no longer prints for a house that
  only shares a word with a criminal trade (3 of 1,300 towns). [CHAIR: D-7b, the stability label over no criminal
  power: built or tabled.]
- **The export sentence's slot** (D-8) is filled from the export the page prints, not the record's first (latent: 600
  of 600 towns byte-equal today).
- **Two test tools repaired** (D-9): a matcher no longer reads "far from clean" as a claim of clean (one false
  over-claim struck: 20 → 19); the register's walker sees helper functions (452 → 462 readers registered, once, by a
  declared widening).
- **Served data and the copy home** (D-10 to D-13): [CHAIR: PAGE-CURE's and PDF-CURE's final units, the guarantee side
  only.]

### 4.4 New at your asking: a party link that follows the game master's saves

[CHAIR: complete at LIVE's final sha and the security reader's word.] A switch on the game master's share bar, **off by
default**: "Update open pages live" · "Players with the link open see your changes within a few seconds." With it on,
a player who has the party link open sees the page change after the game master saves, without reloading, and the
page says "Updated just now." With it off, the link behaves as before. The open page asks, every few seconds while it
is visible, only whether what it shows has changed; the town itself is read through the same guarded read as a first
visit. The words are yours to veto, with "Live updates could not be changed. Try again later."

## 5. Earlier decisions overturned or retired on this line

- **Point 125** (new lines for the most-printed slots): cut from this release by the fourteenth chair (CUT-1); after the deploy.
- **Point 122's unit D1** ("Governed by <power>; <name> holds the seat"): ruled, never landed.
- **"Council of Aldermen"** as a birth name: renamed "Council of Notables" at point 127; saved towns keep their stored name.
- **The `/world/` page ("Shared World")**: retired at point 129 with its share card.

## 6. The questions owed to you

None of these blocks the merge unless it says so. Each says what the pages do today.

1. **Your five notes on the interface of 2026-12-02** (the launch pill on hover; the Create page's header; the three first-dossier callouts removed; the texts between cards; where the connections to institutions are): in this release or after it? No builder is seated until you say.
2. **A cure that changes what a new town writes** (AR-24): where a mentor would have been younger than the pupil by the document's own ages, the line is now written elder first. Measured by its builder on 600 towns: 1,310 such lines before, 0 after; 369 towns carry at least one changed line; no other line and no draw moves; a saved town prints as it was stored. It is in this release unless you veto it; vetoed, it returns to the known limits.
3. **Two rows leave every default shared page** (AR-3): "Criminal opportunity" and "Law & order" print on a shared page only where the page's record carries what they are graded from. Your own page is unchanged. Before, 17 of 700 shared pages printed a grade against their own safety label (production: 29 of 700).
4. **The sizes**: you pre-approved the final measure on 2026-12-04 ("Pre approve"); it is reported to you, not held for you. [CHAIR: the five final figures against the signed ones, with the cause by unit; at the first join: first paint raw 1,216,405 (+623), gzip 388,807 (+145), Brotli 326,256 (+120); engine 939,664 (+1,188); worker 2,763,326 (+2,036).]
5. **An earlier chair's ruling amended** (COHERENCE-UPKEEP-6 ruling 1(b), "one label speaks for pay"; pin `tests/domain/defencePayReadsStanding.test.js`). It now reads: the money line never speaks for a different number than its row's badge; in a town the page reads as well off, the line's lead is withheld and the badge is unchanged. The pin keeps every old arm for a town not read well off and gains an arm for the well-off shapes. Yours to veto; vetoed, the old lines return as a known limit. [CHAIR: the count of towns across AR-7, AR-7b and AR-7c, from the seats' tables.]
6. **Pull request #74** (superseded by #78): yours to close.
7. **The repository's visibility** (public): unanswered since 2026-11-30.
8. **The number of working seats** was above the standard's four lanes and above the five you were told; said to you in the chat as yours to cut.
9. **`VITE_ENGINE_REMOTE`**: the chair's advice is that it stays off for this release, so towns are generated in the browser as today. The engine the edge function carries is rebuilt in the last close and proven equal to the source by its own test.
10. **Migration 210** takes effect the moment it is applied (section 3), before the site changes.
11. **The list of cures**: the chair closed it at 01:17 UTC on 2026-12-05 with ten items queued for after the deploy; **you reopened it the same day** ("fix those 10 before the release") and asked for the live party link. Both are in this release (sections 4.3 and 4.4). Two of the ten stay as named limits on your word ("Do what you recommend"): section 10, items 11 and 12. After these units, a further stop that production also prints becomes a known limit; only a stop new on this line, or a security stop, opens a unit.
12. **Your veto**, as always: the chair's decisions of 2026-12-04 (FF-1 to FF-6, CL-1), the chair's rule for stops that production also prints (cured before release when new on this line or worse than production; otherwise cured now only when the cure is one reader in display code; otherwise a known limit), and every wording in section 4.

## 7. The closes: what is re-taken

[CHAIR: the close's account of each stored figure goes here, figure by figure, from CLOSE 2's `doors.sh` run: before → after, its cause, and its door. The order is fixed by the record: the doors that read `src/`, then the golden door, then the edge bundles, the sizes, the mutation manifest, and the lighting census LAST.]

Named by the seats of this close as moved by their own work, not refreshed by them (for the account above):

- **The edge bundles** in `supabase/functions/_shared` (engine, AI grounding, AI charter, AI output schema): they still carry the words of earlier points (for example "Desert grain", which point 123 renamed "Pressed dates"); the close regenerates them. Of the four, only the engine bundle's generator would print a goods name, and only in a build with `VITE_ENGINE_REMOTE=true`.
- **`tests/lint/stablePickIds.baseline.json`**, scope `pdf.headlines.economics`: four ids re-worded in place (AR-12).
- **`scripts/census/sameness-census.register.json`** and **`.classes.json`**: rows of sentences that no longer print (AR-11, AR-19).
- **The sizes**: re-recorded at the final build's measure if at or below the figures you signed (section 6, item 4).

## 8. The whole suite

[CHAIR: the final whole-suite figure on the final tip, in four shards, read by name: tests run, red 0 or each red by name and class.]

## 9. Where each cure stands (as of 23:01 UTC on 2026-12-04)

Every cure is built. Each seat's branch started from the close's base 9ef2cdc3a6; the chair's join takes each at the sha
named.

| Seat | Branch | Final sha | Units |
|---|---|---|---|
| CLOSE 2 | `lane/close-2026-12-02` (the line) | 8c207b559b | CL-1, CL-2, CL-3, AR-2, AR-5, AR-6, AR-7, AR-9 |
| FAITH-CURE | `lane/faith-cure-2026-12-04` | 18d7cac1a4 | AR-8, AR-8b, AR-8c (and the test's quotation of AR-8), AR-10 (AR-10a; AR-10c accepted unbuilt), AR-13, AR-13b, AR-13c, AR-15, AR-15b |
| PAGE-CURE | `lane/page-cure-2026-12-04` | d4380d2d21 | AR-1, AR-4 (people), AR-4 (powers), AR-4m, AR-17, AR-3 (AR-3b measured, nothing to build) |
| PDF-CURE | `lane/pdf-cure-2026-12-04` | 737f630642 | AR-14, AR-14c, AR-14b, AR-16, AR-16b, AR-18, AR-22, AR-25a, AR-25b, AR-24, AR-24k |
| HEADLINES | `lane/headlines-2026-12-04` | 3032ef30c8 (code); later commits docs only | AR-11, AR-12, AR-19, AR-20, AR-21 (the standing test), AR-21a, AR-21b, AR-21c, AR-21d, AR-23 |

On the line since (CLOSE 2): AR-5b and AR-7b (8808df471), AR-2b (1c6a7ec6f), the first join of the five branches and
AR-25c (240f365c6).

[CHAIR: the second join's table: PAGE-CURE `lane/tie-veil-2026-12-04` (CL-5 a6922c753, CL-5b, CL-5c, AR-4r); PDF-CURE
(AR-27 6dfa77c10d, AR-7c d0c22376be, AR-14e or its limit); FAITH-CURE (AR-28, AR-13d); HEADLINES' five follow-ups
(ce5b75317f, b3806ca812, 43e1859e22, f7292bac00, 050fd4250b); CL-4; final shas.]

## 10. Known limits, by name

Each is true at the line's tip and is not cured in this release.

1. **NL-1 · Magical services.** What can be bought under "Magical services" and what the houses' descriptions, chains and exports say is sold come from two catalogues and do not agree. Production is the same.
2. **NL-3 · The PDF's foot of page.** Cards at the foot of a PDF page can be overprinted and unreadable. Production is the same or worse; the cure is the PDF's page layout.
3. **NL-4 · An abandoned house's keeper** still appears in a relationship or hook line that presumes live trade (2 clear cases of 610). The cure is at birth.
4. **NL-5 · The resilience band** still counts the record's export list where the page prints a recounted one (5 towns either way of 600). The economy desk's half is cured (AR-2b).
5. **The PDF's chapter heads** withhold three claims they cannot yet check (no crisis this season; needs no outside trade; goods sent out): see section 11.
6. **The three church words written into a stored town at birth** ("from the pulpit", "a cathedral raised", "the church court"): point 127's named residue.
7. **Your own page's Foundations grades** for "Criminal opportunity" and "Law & order" stand against the page's own safety label in 8 of 700 towns (production: 26 of 700).
8. **The Viability Outlook's "keeps order"** prints beside a printed "Unsafe" in 1 of 700 towns, the same on your page and the shared one. Production prints the fact in none.
9. **The PDF's contents skip from section 15 to 17** where section 16 does not print (cosmetic).
10. [CHAIR: struck: the "one kind governs" limit is cured as D-1 (655ed72a5d); renumber and move to section 4.3 at the third join.]
11. **The stability line on a shared page** can say more about a town than the rest of that page shows (5 of 700 towns at the create dials; none at the defaults). Production is the same. Your decision of 2026-12-05: it stays for this release. First after the deploy: a switch for whether players see the stability line.
12. **The contenders for the seat on a shared page** are listed as the engine computes them from your full record. Your decision of 2026-12-05: it stays for this release. After the deploy: the generator's rule for who contends.
13. [CHAIR: one unprinted attribute of a disguised power is still served because the page keys on it; wording from PAGE-CURE's DONE, the guarantee side only.]

Struck in this close: **NL-2** (mentors; cured as AR-24, question 2) and **NL-6** (a no-gate sentence beside a walls line; cured as AR-5b), and the raw "Active threat:" key on your own page (cured as AR-25c). NL-7 was never opened (AR-7b built).

## 11. What lands after the deploy

- **Point 125** (range: new lines for the most-printed slots), the IDs, the share veil's in-bar list, the prerelease list, points 48 to 52 (the release order, FF-6).
- **The named limits** NL-1, NL-3 and NL-4 head the list.
- **The PDF's heads get their voices back** once each is handed the field it needs: the four economics forms (once the head can read the section's shares); "no crisis this season" (with the plot hooks and Tonight's urgent line); "needs no outside trade" (with what the town buys in); "It sends out X" (with the chapter's export list).
- **The Institutions strip's true counts** (AR-16), a second suspicion-only line for "preached" under magic off (AR-8b), the sex field in the players' data (AR-17), the filling of councils (AR-13b).
- **Named on 2026-12-05, after your order:** a switch for whether players see the stability line (first; limit 11);
  the generator's rule for who contends for the seat (limit 12); generated sentences that still name a born role after
  a rename; the Chronicle panel's "Powers" list; custom content against the three registered test debts.
- **The acceptance reads' queues** (not stops): church and parish words in stored prose, "Lord Burgomaster", the Overview's cathedral, a city called a village, druids, "sacramental services", Old-World food and animals in Mesoamerican towns, adventurers' guilds, past tense in the Tensions panel, magic-adjacent lines with magic off, "Healing (N)" over burial and rites, culture-foreign titles, a council of one, history hooks in the present, grammar, "Thorpe" and "thorp", duplicate items, a founding fragment, "Exile Return", a blended disasters grade, charter-hall genre, small implausibilities, a players' honorific that loses its gender, and sameness (sentences that print in two or more towns); single-town notes: Novoichi's "It gets all its work could yield", Palaiopetra's "Care for the sick is short".

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FE9mEv3RC6AWnTvt7pqn3C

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
8. **The close (2026-12-04)**: the new master merged in, the register rows moved with their code, the public read path's cure carried over the line's own migrations, two acceptance reads of twenty towns at the product's defaults, and the cures they asked for (units AR-1 to AR-25).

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

1. **Read, change nothing.** In Vercel: the exact value of `VITE_ENGINE_REMOTE` (the chair's advice for this release: it is not `true`; see question 9), and that `VERCEL_ALLOW_MIGRATION_DRIFT` is absent. In the database: the four read-only counts of 2026-12-02, written down.
2. **The database.** Push migrations **205 to 214** (section 3) in ONE push, at a quiet hour, from a fresh clone of this pull request's final tip: `npx -y supabase@2.122.0 db push` (always with the version number; `docs/DEPLOY.md`, "Database migrations (Supabase) — manual"). Before: the history reads 204 and a dry run lists exactly ten files. After: the history reads 204 to 214, and the checks the chair gives you in the chat agree. On a stop, re-run at once; 209 sets a short lock timeout and is the likeliest place for one. Rehearsal, if you wish: `npm run ops:migrations:rehearse`. Paste what your terminal printed to the chair.
3. **The stamp.** ONE commit on this branch: `supabase/applied-head.json` goes from 204 to 214, with the head sentence of `docs/CURRENT_STATE.md`. The chair prepares it from what your terminal printed. This is what lets the site build: the build guard refuses a site build while the stamp is behind the repository's migration head. **The guard's override (given to you for 204 on 2026-12-02) is NOT used at any step of this release.**
4. **Merge**: a merge commit, never a squash (the record cites commits by their hash; a squash would erase them). The head is the stamp commit, with the required checks green on it.
5. **The site** deploys from the merged commit. If the build fails, the old site stays up; the migrations are never undone.
6. **The edge functions**, by hand, from a clean checkout of the merged commit: `bash scripts/deploy.sh` (`docs/DEPLOY.md`, "Edge function — manual"). Section 3.1 lists the ones that change.
7. **One data statement**, given to you by the chair in the chat, run after the site is live. It is safe to run twice; you count once more a day later.
8. **The proof**, read-only: `npm run ops:post-deploy` (`docs/ops/POST_DEPLOY_VERIFICATION_RUNBOOK.md`).

No session touches a hosted database or a production credential.

## 3. The database changes, one line each

Production's applied head is **204** (applied by your hand on 2026-12-02). Ten changes follow, **205 to 214**, read from `supabase/migrations` at the line's tip. `db push` applies them in this order; the stamp then goes from 204 to 214.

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

### 4.3 The close of 2026-12-04 (units built; old → new in the full list)

- **The PDF's chapter heads** (AR-11, AR-12, AR-19, AR-20, AR-21a to d, AR-23): each head states only what the section printed under it bears out. "…has no crisis on its hands this season." is withheld; the economics head says "Its top export is X" in place of four forms that claimed a share of sales, income or living; "Viable: it feeds itself and needs no outside trade to survive." becomes the verdict's own first clause; "It sends out X" becomes "Export potential: X"; "It leans on magic to hold." prints only where an arcane practitioner stands with the defence; "the F is all that stands guard" only where one force prints; "and no organized force" only where none prints; the dependent-routes line never over an isolated town. Measured on 616 towns: 411, 553, 206, 207, 150, 1, 20, 6 and 3 contradictions before; 0 after.
- **The export dependency** (AR-2): "Single-export dependency" and "Diversified exports (N)" read the exports the page prints.
- **Worship words** (AR-8, AR-13), **the PDF's institutions strip and its other rows** (AR-14, AR-14c, AR-16, AR-18, AR-22, AR-25b): built on their seats' branches, joining before the final tip.
- [CHAIR: the units still in work are listed in section 9; strike or move them as they land.]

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
4. **The sizes**: measured once on the joined tip; the table comes to you to sign. [CHAIR: the five figures against the signed ones, with the cause by unit.]
5. **An earlier chair's pin amended** (the pay line and its badge). [CHAIR: AR-7b's outcome: amended, or dropped and named.]
6. **Pull request #74** (superseded by #78): yours to close.
7. **The repository's visibility** (public): unanswered since 2026-11-30.
8. **The number of working seats** was above the standard's four lanes and above the five you were told; said to you in the chat as yours to cut.
9. **`VITE_ENGINE_REMOTE`**: the chair's advice is that it stays off for this release, so towns are generated in the browser as today. The engine the edge function carries is rebuilt in the last close and proven equal to the source by its own test.
10. **Migration 210** takes effect the moment it is applied (section 3), before the site changes.
11. **Your veto**, as always: the chair's decisions of 2026-12-04 (FF-1 to FF-6, CL-1), the chair's rule for stops that production also prints (cured before release when new on this line or worse than production; otherwise cured now only when the cure is one reader in display code; otherwise a known limit), and every wording in section 4.

## 7. The closes: what is re-taken

[CHAIR: the close's account of each stored figure goes here, figure by figure, from CLOSE 2's `doors.sh` run: before → after, its cause, and its door. The order is fixed by the record: the doors that read `src/`, then the golden door, then the edge bundles, the sizes, the mutation manifest, and the lighting census LAST.]

Named by the seats of this close as moved by their own work, not refreshed by them (for the account above):

- **The edge bundles** in `supabase/functions/_shared` (engine, AI grounding, AI charter, AI output schema): they still carry the words of earlier points (for example "Desert grain", which point 123 renamed "Pressed dates"); the close regenerates them. Of the four, only the engine bundle's generator would print a goods name, and only in a build with `VITE_ENGINE_REMOTE=true`.
- **`tests/lint/stablePickIds.baseline.json`**, scope `pdf.headlines.economics`: four ids re-worded in place (AR-12).
- **`scripts/census/sameness-census.register.json`** and **`.classes.json`**: rows of sentences that no longer print (AR-11, AR-19).
- **The sizes**: re-recorded at the final build's measure if at or below the figures you signed (section 6, item 4).

## 8. The whole suite

[CHAIR: the final whole-suite figure on the final tip, in four shards, read by name: tests run, red 0 or each red by name and class.]

## 9. This round's cures still in work

[CHAIR: as of 20:01 UTC on 2026-12-04 by the chair's record, ruled but not yet built: AR-3, AR-4, AR-5, AR-6, AR-7, AR-8c, AR-9, AR-10 and AR-10c, AR-13b, AR-13c, AR-14b, AR-15, AR-15b, AR-17, AR-24, AR-25a; CLOSE 2's U2 (the doors' plan) and U3 (the real run). Built on their seats' branches and joining: AR-1, AR-8, AR-8b, AR-13, AR-14, AR-14c, AR-16, AR-18, AR-22, AR-25b (the faith, page and PDF seats), and the HEADLINES seat's ten units (its branch at 3032ef30c8). Update or strike each as it lands.]

## 10. Known limits, by name

Each is true at the line's tip and is not cured in this release.

1. **NL-1 · Magical services.** What can be bought under "Magical services" and what the houses' descriptions, chains and exports say is sold come from two catalogues and do not agree. Production is the same.
2. **NL-3 · The PDF's foot of page.** Cards at the foot of a PDF page can be overprinted and unreadable. Production is the same or worse; the cure is the PDF's page layout.
3. **NL-4 · An abandoned house's keeper** still appears in a relationship or hook line that presumes live trade (2 clear cases of 610). The cure is at birth.
4. **NL-5 · The resilience band** still counts the record's export list where the page prints a recounted one (5 towns either way of 600). [CHAIR: the economy desk's half is AR-2b; strike or restore on its report.]
5. **The PDF's chapter heads** withhold three claims they cannot yet check (no crisis this season; needs no outside trade; goods sent out): see section 11.
6. **The three church words written into a stored town at birth** ("from the pulpit", "a cathedral raised", "the church court"): point 127's named residue.
7. **Your own page's Foundations grades** for "Criminal opportunity" and "Law & order" stand against the page's own safety label in 8 of 700 towns (production: 26 of 700).
8. **The Viability Outlook's "keeps order"** prints beside a printed "Unsafe" in 1 of 700 towns, the same on your page and the shared one. Production prints the fact in none.
9. **The PDF's contents skip from section 15 to 17** where section 16 does not print (cosmetic).
10. [CHAIR: NL-7, a low pay score in a town the page calls well off (6 of 1,200), only if AR-7b is dropped.]
11. [CHAIR: the owner's page's raw "Active threat:" key is cured at the join (AR-25c); restore this line only if it is not.]

Struck in this close: **NL-2** (mentors; cured as AR-24, question 2) and **NL-6** (a no-gate sentence beside a walls line; cured as AR-5b). [CHAIR: confirm AR-5b on its report.]

## 11. What lands after the deploy

- **Point 125** (range: new lines for the most-printed slots), the IDs, the share veil's in-bar list, the prerelease list, points 48 to 52 (the release order, FF-6).
- **The named limits** NL-1, NL-3 and NL-4 head the list.
- **The PDF's heads get their voices back** once each is handed the field it needs: the four economics forms (once the head can read the section's shares); "no crisis this season" (with the plot hooks and Tonight's urgent line); "needs no outside trade" (with what the town buys in); "It sends out X" (with the chapter's export list).
- **The Institutions strip's true counts** (AR-16), a second suspicion-only line for "preached" under magic off (AR-8b), the sex field in the players' data (AR-17), the filling of councils (AR-13b).
- **The acceptance reads' queues** (not stops): church and parish words in stored prose, "Lord Burgomaster", the Overview's cathedral, a city called a village, druids, "sacramental services", Old-World food and animals in Mesoamerican towns, adventurers' guilds, past tense in the Tensions panel, magic-adjacent lines with magic off, "Healing (N)" over burial and rites, culture-foreign titles, a council of one, history hooks in the present, grammar, "Thorpe" and "thorp", duplicate items, a founding fragment, "Exile Return", a blended disasters grade, charter-hall genre, small implausibilities, a players' honorific that loses its gender, and sameness (sentences that print in two or more towns); single-town notes: Novoichi's "It gets all its work could yield", Palaiopetra's "Care for the sick is short".

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FE9mEv3RC6AWnTvt7pqn3C

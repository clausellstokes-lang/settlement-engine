# SEED-MEASURE: where the product shows a seed, where it takes one, what must keep reading it, and the smallest cut (the fourteenth chair; measured 2026-12-01, 17:20 to 18:15 UTC)

**The tree:** the working line `lane/join-2026-11-14` at 08bbea4e7. Production is master db832c892. Every surface below is the same on master unless a row says otherwise: the diffs there are styling only. The one exception is the engine endpoint (out of scope), which exists only on the line.
**How it was measured:** the app ran locally (`vite --mode e2e`: local data, mock accounts in `localStorage`, two separate browsers for two people). Probes are in `tools/` (Playwright; `scan.cjs` searches every visible text node and attribute value of a page for a string). Three read-only searches covered the source tree, and I read the code on every row I rule on. CONFIRMED means I ran it or rendered it. CODE READ means I read the code but did not render it.
**Tables:** `displays.tsv` (question 1), `roads.tsv` (question 2), `needs.tsv` (question 3).

## THE ANSWER
1. **The product shows a person's seed in 9 places, plus 3 more that show no person's seed.** All 12 are in `displays.tsv`.
   - CONFIRMED by render or download:
     - The owner's Provenance row ("SEED" and the first 12 characters, in Edit Dossier).
     - Both downloadable JSON files: the Library's "Export JSON" (staff before launch) and Account > Data > "Download JSON" (any account). Both write `seed` and `_seed` in full.
     - The realm's Seed field before Generate.
     - A realm-level display whose recipe went to the chair by message (COMMON rule 13).
   - CODE READ: "Current draft seed" with its Copy button (the Advanced generator), the shared-world page ("Its seed is …"), the Surveyor's receipt line, and the campaign content-binding sample line.
   - No person's seed: the landing page, the About page and the demo print THE PRODUCT'S OWN fixture seeds, and one panel prints a constant.
   - **Nothing a visitor or a player reaches prints a town's seed.** The gallery, the party link, the PDF, Foundry, the World Book, the page title and the share image strip it or never read it (`publicSafe.js`, `gallery.js`, migrations 099/121).
   - **The Privacy and Terms pages already promise this:** "Generation seeds and private configuration are never exposed on shared or gallery surfaces." The `/world/` page is the one place that contradicts them.
2. **Three roads take a seed from a person. Two of them rebuilt another person's town or realm in my runs, without that person's "Allow import" switch.**
   - **R1, the exact-seed field.** Free and premium accounts; Advanced mode. B (a free account in another browser) typed A's seed and chose Town, the size A's page shows. The result was A's town byte for byte: Torrialtum, pop 2,083, 39 people, 47 institutions, the same factions. With B's own default size (random), the same seed gave a city instead. So the seed plus the dials a page shows is enough.
   - **R2, the realm's Seed field.** Premium. B typed A's realm seed with the default knobs and got 9 of 9 member towns equal.
   - **R3, the `/world/<code>` link.** Open to anyone. It previews a realm and saves nothing. No product surface makes such a link (`encodeWorldCode` has no caller in `src`), so a typical user can only open a link someone gave them.
   - **One more road takes a MAP seed rather than a town's seed (R6, CODE READ, PLAUSIBLE, not run because it needs the hosted gallery).** The gallery's "Import map" regenerates a shared map's geography from its stored map seed. It never reads that map's own "Allow import" flag, and it does not call the gated `import_gallery_map`. It is a gate defect of its own, named here for the chair. The member towns' seeds come back stripped.
3. **Nothing that keeps working needs a display or a field** (`needs.tsv`). Regeneration, the advance and the pulse, undo, save and reload, the maps, the engine request and the crash report all read the STORED record (`_seed`, `_regenSeed`, `lastSeed`, the `seed` column, `mapState.seed`, `worldState.rngSeed`). They are never read from the screen. Hiding every display breaks none of them, and removing both fields breaks none (the lane mints a seed when given none).
   - **The owner's own export and re-import never used the file's seed:** `accountImport.js:666` sets `_seed: undefined`. So stripping the seed from both files loses nothing the product reads back.
   - **Support:** the feedback widget sends a hash (`generation_ref`) and the crash reporter sends the seed to the server, and neither prints it. Only the Bounty page's sentence asks a person to type their seed.
4. **Who uses the exact-seed field today:**
   - 4 unit tests in 3 files: `silentRefusalSurfaces` (2), `layeredConfigurationPanel` (1, the length), `createHeadersOnPlates` (1, the header).
   - 1 walker fixture: `refusalNoticeCoverage`, through `REFUSAL_SURFACES.SEED_FIELD`.
   - 0 end-to-end specs. 0 tests type into the realm's Seed field. 2 tests render `/world/`, and 13 more test the code library.
   - Words that tell a person to type, share or reproduce a seed are listed under question 5. The only user-facing doc is `docs/CREATOR_KIT.md` §1 ("anyone can paste it and get the exact town").

## QUESTION 5: THE SMALLEST CUT (a PROPOSAL for the chair to rule on)
**DISPLAYS REMOVED (UI and copy only):**
- D1: "Current draft seed" and its Copy button.
- D2: the Provenance "Seed" row.
- D3: the `/world/` page's "Its seed is …" and its "same seed" lines.
- D4: the receipt line's "· seed …" part, keeping "engine <v> · <n> applied".
- D5: the sample's seed in the binding line.
- D9 goes with road R2.
- D10: per the chair's message.
- D7/D8: drop `seed` and `_seed` from both downloadable files. The import already drops them. Whether a person's own data export may omit them is the owner's call, since the seed is engineering, not their content.
- F1: the landing's "seed · …" tag and the About page's printed fixture seeds. "Forge this exact town" stays a button that types nothing.
- D6: re-word it without the word "Seed".

**ROADS CLOSED:**
- R1: remove `SeedField` entirely, the field and the copy, and the `SEED_FIELD` refusal key with it. Otherwise the register walker sees a key nobody passes.
- R2: remove the realm's Seed field. "Surprise me" still rerolls the unpinned knobs, and every Generate mints its seed inside.
- R3: retire the `/world/` route, or make every code read as "not a valid world". Its meta case in `api/_metaShell.js` and its prerender and meta tests go with it.
- R6 is a gate fix, not a seed display, and is listed for its own point.

**WHAT STAYS STORED AND UNSEEN:** `_seed`, `_regenSeed`, `lastSeed`, the `seed` column, `mapState.seed`, `worldState.rngSeed`, crash forensics and the feedback hash.

**WHAT IT MOVES:**
- **Births: none.** No engine file changes.
- **The realm composer:** if D10's cure is a new default realm name, the composer's output changes in that one string. Its fingerprint reads no name (`composeInstantWorld.js:510-545`, read), so no determinism pin moves. **Saved towns:** none. **Sizes:** each touched file shrinks.
- **Tests and pins that move:**
  - the 4 field tests;
  - the 2 receipt tests;
  - `homeLanding` (the "seed · " tag);
  - `aboutManifesto` (2);
  - `landingClaimsParity` (a copy pin);
  - `simulationDrawerPresentation` (1, if its sentence changes);
  - the `/world/` tests if the route retires.
- **Registers:** the refusal-surface register loses `SEED_FIELD`.
- **No golden or reference record moves (PLAUSIBLE: none renders these surfaces).**

**WHAT A TOWN MADE FROM A TYPED SEED KEEPS:** everything. Its typed string stays its stored `_seed`, and its regeneration, maps and picks are unchanged. It simply cannot be shown or typed again. Today's oracle bound (a typed seed is a guessable salt) still holds for those towns; the count query (the twelfth chair's item 4) is unchanged.

**HELP TEXT, as printed today → proposed:**
- The realm's Seed hint: "Surprise me rerolls the seed and every unpinned knob. Kept knobs hold. Same seed always rebuilds the same realm." → "Surprise me rerolls every unpinned knob. Kept knobs hold."
- The Bounty page: "Include the world seed and what you were looking at, if you can. The seed is the world, bit for bit, so a seed lets us stand exactly where you stood." → "Tell us what you were looking at, and send it from the feedback button inside that town: it attaches a reference that lets us find the town." (UNVERIFIED: whether support can resolve `generation_ref` to a town; the owner's to confirm.)
- Also affected, no rewrite proposed here: the landing's "Same seed, same town. Every time.", the About page's three "same seed" sentences, the roadmap card "Same seed, same world, forever", the Covenant line, and `public/status.html`. They promise determinism without asking anyone to type. Under SEED-1 they may stay as claims; that is the owner's call.

**THE ORDER:**
- The display cut (D1–D10, F1, the files) is INDEPENDENT of the ids point and can land first, alone.
- Closing R1 and R2 is also independent in code. It belongs WITH the ids lane's entropy raise (7a), because together they make "every new seed is minted, never typed" true. It retires that lane's draft sentence (3) on a typed seed: there is no typed seed left to describe.
- R3's retirement is independent. R6 is its own gate fix.

## OUT OF SCOPE (only a reader of the code or of the served data reaches these; not chased)
- The engine endpoint (`supabase/functions/engine-generate`, the line only) takes `{seed, config}` from any caller with no tier or ownership check.
- A `/world/` code can be made by hand: the format and its FNV checksum are in the public code.
- The seed's oracle from the served id and config (the twelfth chair's record).
- A pre-existing finding, NOT measured: an account-imported town loses `_seed`, so its view-time picks and maps fall back to the id.

## WHAT I DID NOT CHECK
- **Not rendered:** D1 (it did not appear in two tries), D3/R3, D4, D5, R6 (needs the hosted gallery), and the gallery leg of D10.
- **Not run on master.** Production is judged by diff only.
- **Not run on a phone.**
- Every test count is a search result. I ran no tests.

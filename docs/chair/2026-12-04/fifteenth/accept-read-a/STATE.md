# ACCEPT READ A — STATE (fifteenth chair; session of this seat; tree 9ef2cdc3a)

Written 17:46:58 UTC 2026-12-04 (from `date -u`). Updated as the read goes.

## Where things are
- Tree read: /home/user/settlement-engine at 9ef2cdc3a6aed8da40f7a829ccfc0c6bb493cd8b (verified 17:34:35 UTC). npm ci there, exit 0.
- Production for (S2): /home/user/prod, a detached worktree at master 813e14228b4279187b633cdcd9a5db2d14409b80 (fetched 17:37 UTC), npm ci exit 0.
- Scratch: /tmp/claude-0/s/945933756001/scratchpad — tools/ (release copies), tools-prod/ (production copies), out/tree, out/prod, logs/, pilot/ (the pilot's docs and tools, read whole).
- Push target: lane/accept-read-a-2026-12-04, ONLY docs/chair/2026-12-04/fifteenth/accept-read-a/ (FINAL-ACCEPT-A.md, STATE.md, plan.json, tools).

## The defaults (window 1), traced
- /create renders src/components/GenerateWizard.jsx; with no mode and no settlement it renders WizardEmptyState → HomeHero
  (src/components/HomeHero.jsx) for every visitor. Untouched, its station is ANON_FORGE_SIZE = 'town'
  (src/config/tierFacts.js :: ANON_SIZES = ['town']); "Roll" calls updateConfig({ settType: 'town' }) then generate().
- The config is src/store/configSlice.js :: DEFAULT_CONFIG (settType random → town by the hero; random culture, trade,
  threat; every priority 50; magicExists true; resources and stresses random; contentProfile grounded).
- The lane src/store/settlementGenerateAction.js :: generateSettlementAction adds the four empty constraint bags and
  `_randomizePriorities: true` (the store ships randomSliderMode true), births through birthConfig and
  src/workers/generationRequest.js :: runSettlementOp → generateSettlementPipeline(fullConfig, null, { seed, ...runtime }).
  Production (813e14228) is identical on all of this (DEFAULT_CONFIG byte-identical; same hero default; same riders).
- Window 2: the two lowest tiers offered (src/config/tierFacts.js :: SIZE_LADDER, src/data/constants.js :: TIER_ORDER):
  thorp, hamlet; every other control at its default (the same config and riders, settType thorp / hamlet).
- Seeds minted with the product's own src/kernel/prng.js :: generateSeed at 17:41 UTC; plan.json carries each row's full config.

## Tool changes from the pilot (2026-11-30)
- Absolute imports; tools in scratch with node_modules symlinked to each tree's; vitest `test.dir` = the tools dir; the
  render file named on the command line.
- Birth: the plan row's whole config (DEFAULT_CONFIG + the lane's riders, `_randomizePriorities` included — the pilot
  had flat priorities), the lane's content runtime, the core's pipeline call.
- PDF (release): props as generateSettlementPDF composes them at 9ef2cdc3a — the exporter gained voiceQuotes
  (printedQuotesOf) and customTraditions (customRitesForPrint) since the pilot; draft_brief and canon_dossier at phase
  draft / faithUnlocked false (what ExportDraftButton sends; canon_dossier is not canon-only per ExportSheet).
- Production copies: no public-prose stamp (no such module; the save writes the born record); players' page through
  production's fetchPublicDossier → atRestDossier → GalleryDetail's <PublicDossierView showHeader={false}/> (no
  PartyLinkView there); PDF props as production composes them (normalizeSettlement only); storeFor inlined.
- Owner store: the census's storeFor (owner as premium, draft) with the custom-content slice at rest. ARTIFACT NOTE:
  chrome lines that depend on store functions the census store lacks (e.g. "Your free account is at its save limit")
  are instrument artifacts, not read as defects.
- analyze.mjs rewritten around the acceptance's needs (§0 identity across surfaces, §1 owner vs players, §2 counts vs
  lists, §3 settings presence, §4 defect patterns on both trees, §5 queue classes).

## Progress
- 17:43 smoke (one thorp) green on both trees, all three renders, fingerprints equal per tree.
- 17:46 full renders of the ten towns started on both trees (logs/full.log).
- 17:50:59 all renders done on both trees (logs/full.log: every run exit 0; fingerprints equal per town per tree).
- 17:51 STOP-1 CONFIRMED (re-rendered) and SENT to the chair by message (delivered before 17:52:12 UTC): plan row w1-town-2,
  the players' page. VEIL-SENSITIVE: its lines and its mechanism live in the message only; nothing of it is written in any
  pushed file.
- 17:53 a second veil-sensitive find CONFIRMED (re-rendered), plan row w1-town-4, the players' page. Not an S1/S2 by the letter;
  held for the final message (message only; nothing of it in any pushed file).
- 17:56 STOP-2 CONFIRMED (re-rendered) and SENT: w2-thorp-1 "Ribatkala", the PDF — p.5 Current State risk "Single-export
  dependency" against p.9 "EXPORTS None significant" (and the owner's "No significant exports."). Record export: "Transit trade"
  alone; the page drops transit by rule, deriveSystemState counts it. No pin. Narrow (1 of 10).
- 17:59 STOP-3 CONFIRMED (re-rendered) and SENT: w2-thorp-2 "Caercombe", owner's and players' Defense tab — "The walls keep most
  trouble outside." against "...a wall but no proper gate in it: people come and go by gaps everyone knows, and the wall slows
  trouble more than it stops it." (safetyProfile.js Safe-band wallNote fires for a gapless palisade; new on the release).
- 18:00 STOP-4 CONFIRMED (re-rendered) and SENT, marked PRE-EXISTING (production: same pairing, 10/10 towns): every PDF's Threat
  Assessment prints "Internal Security <band>" over "Internal security: <Safety label>." (threatAssessment.js intA). 10/10 release towns.
- 18:00 STOP-5 CONFIRMED (re-rendered) and SENT: the PDF's Economic Survival "Money is already short; ..." for well-off places
  (w2-thorp-2 Prosperous, w2-hamlet-3 Prosperous, w2-hamlet-1 Comfortable) beside the same PDF's "The thorp is well off, but
  little of its wealth is set aside for its defence"; production's slot did not contradict (S1, also worse than production).
- 18:03 STOP-6 CONFIRMED (re-rendered 18:03) and SENT: w1-town-2 "Amarpeth", the PDF — p.5 Volatility driver "Crime
  well-suppressed" against p.19 "Amarpeth is run by criminals in all but name" (and the cover's "partly in criminal hands").
  New on the release (production lacks the criminal-hall lines).
- Queue noted so far (see FINAL): Healing heading over burial/rites; Thorpe/thorp/THORP; "1 Key Figures"/"1 imports";
  culture leaks (Church tag, Alderman, Sheikh?); Elder Council "1 member"; history hooks in present tense; PDF event type
  "Exile Return" vs page "Occupation Legacy" (prod same); blank PDF pages (prod more); DM-facing text on players' page;
  players' honorific loses gender (Landlady/Landlord); 100% harvest income beside exports; disasters grade blended.
- 18:05 STOP-7 CONFIRMED (re-rendered 18:05) and SENT: the PDF headline "has no crisis on its hands this season" (p.3)
  against the PDF's own "Survival Crisis" hook (p.4 Tonight, p.6 Plot Hooks, High) — 4/10 towns (w1-town-2/3/4, w2-hamlet-2);
  the pilot's B1, unruled; new against production (no such headline there).
- 18:07 STOP-8 CONFIRMED (re-rendered 18:06) and SENT: the PDF economics headline "Its income rests on <top export>" over an
  INCOME SOURCES list without it (w2-hamlet-3 healing waters vs harvest 89%/iron 11%; also w1-town-1, w1-town-4, w2-hamlet-2;
  w1-town-2's "make their living from milled flour"). Partly pre-existing (production: "anchored on <top export>").
- W2 window read: all five owner pages whole; sessions whole; thorp PDFs whole; hamlet PDFs by chapter heads + machine.
- 18:09 STOP-9 CONFIRMED (re-rendered 18:08) and SENT: w1-town-1 "Novoichi" Power tab (owner and players) — "Arcane Orders holds
  the governing seat" / "Ruler: Arcane Orders" against Arcane Orders' card "Magical practitioners outside the seat hold no office".
- 18:10 STOP-10 CONFIRMED (re-rendered 18:09) and SENT: w1-town-1 "Novoichi" PDF — p.8 "34 buyable" incl. Fired brick, Roof tiles
  against p.11 "Brickmaker / Abandoned: a failed venture" (+ both services marked abandoned there). Page itself consistent.
- 18:14 STOP-11 CONFIRMED (re-rendered 18:13) and SENT: w1-town-4 "Lipotsy" (owner, players, PDF) — Daily Life "A visitor who
  falls sick here will find no healer to call on." against Defense "Medical Readiness: Clergy care / Clerical care. Basic wound
  and disease management." (outsiderImpressions.js H8 excludes ['sick care'] did not fire). New on the release.
- 18:15 reading complete at the brief's depth (see FINAL-ACCEPT-A.md §4 for what was not read). 11 stops sent (STOP-1..11);
  2 veil-sensitive finds held to messages only. FINAL-ACCEPT-A.md written.
- Next: commit these files by explicit paths on lane/accept-read-a-2026-12-04; ls-remote check; one push; the final message.

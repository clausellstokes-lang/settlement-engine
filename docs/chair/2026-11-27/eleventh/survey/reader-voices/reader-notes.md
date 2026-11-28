# READER-VOICES — running notes (scratch; the pushed copy is reader-notes.md on lane/reader-voices-2026-11-28)

## 0. Setup (2026-11-28; every hour from date -u)
- 15:51:54 start. Brief: chair record lane/chair-2026-11-08 at 6e759af7c56f9c2b06e34396944ca46a19d49aec.
- BASE 003fd3b071b340c46b59650f22b63915cf58fd0e (/home/user/base). CODE TIP d54b266abc110af83dea625c27e9f569c72cc075 (/home/user/tip);
  branch tip on origin d3caec7df2fcabef9f2ce05db8462f3b2653f7e3 (docs only after d54b266ab: 2d1fcc287, d3caec7df).
- npm ci exit 0; unshallow exit 0; review-fixes-2026-07-08 fetched. package.json/lock equal base..tip.
- worktrees: ../base ../tip ../chair (ro) ../reader (my branch, cut from 6e759af7c). node_modules linked; npx husky each (exit 0).
- 15:54 first message to the chair (hashes + six-line plan).

## Tools (scratch /home/user/rv -> session scratchpad rv/)
- tools/build.mjs: the record's rmeasure build (same mocks) + entry arg + __HAS_VOICES__ + optional react-pdf mock.
- tools/pages.jsx + boot.mjs + run.sh: born as the page battery births (birthConfig(row.config), {seed, customContent:{}}),
  stamped (withPublicProse), OutputContainer walked (the census walk, my copy) for OWNER, PLAYER SHARE
  (projectShareVeil(toPublicSafe(full:false))) readOnly+playerView, DM SHARE (full:true) readOnly; lines of a clone with
  [data-testid=card-voice] removed; every voice element recorded with its DOM context; the tip's plan serialised; the
  printed map (printedQuotesOf(normalizeSettlement(stamped))). 4 interleaved parts, chunks of 20, fresh process a chunk.
- tools/sites.jsx + boot-sites.mjs: the REAL generateSettlementPDF with @react-pdf/renderer mocked (the main-thread path's
  element captured; props kept; tree walked with every function component executed, a line a top-level Text, the twin
  recognised by shape); SessionMode rendered; the owner's and the player share's search (a query typed into
  "Search this dossier": each quoted card's label and speaker, at most 4).
- tools/an-tip.mjs (plan vs DOM, caps, once rules, place/style, shares, speakers, manner, printed map);
  tools/an-truth.mjs ((2)/(3): atoms re-asked one by one, card words off the record, speaker relation, slot fills, the
  cause of a crisis voicing it, the liar by house); tools/cardwords.mjs; tools/catalog.mjs; tools/dumplines.mjs.

## Findings as they come
- F? THE DOUBLED ARTICLE. `display/crisisStoppedRow.js :: CRISIS_NOUN` gives "the siege", "the outbreak", "the famine",
  "the war"; 20 templates of saidLines.js say "the {crisisNoun}" (18) or "The {crisisNoun}" (2). Every quote with that slot
  prints "the the …": dp-thorp-117 institution:shepherd_collective "The the siege could keep things shut for a long while
  yet."; dp-hamlet-91 founding.feast "Some say it shouldn't be held during the the siege."; dp-thorp-126 "The old songs
  sound better this year, with the the war on."; dp-hamlet-117 "Customers buy less with the the famine on everyone's mind."
  (8 of 417 quotes in the first 230 towns of C). No test of the leaf fills {crisisNoun}; the builder's docs show none.
- F? lodging holds post_relay_station ("Maintains a team of horses for rapid message relay out of the coaching inn": no
  beds by the catalogue's own line): 8 versions with `card: lodging` can print there ("Snoring through every wall.").
  Count on C/V pending.
- (7) the importer guard names only saidLines/liarLines (`NAMES = /voices\/(saidLines|liarLines)…/`) while the walker's
  speaker exemption is the whole `src/data/voices/` prefix: plant pending.
- (3) V-2's case seen at d54b266ab: the occupying governor voices the occupation's crisis card (dp-thorp-81, dp-hamlet-12,
  dp-thorp-87); dp-thorp-101 the Independent Bloc's speaker (the fracture's gainer) voices the fractured seat's crisis card.

## (1) by construction: the static closures (tools/closure.mjs; esbuild metafile, a dynamic import() cut; CONFIRMED)
- UNCHANGED, file for file and byte for byte, base 003fd3b07 against d54b266ab (so nothing they print can move): src/main.jsx
  (259 files: the first paint's static graph); foundry/generateFoundryModule.js (543); domain/aiGrounding.js (217);
  domain/summary/tonightSheet.js (206); components/TonightSheet.jsx (212); components/TableView.jsx (225);
  components/new/SummaryTab.jsx (269, its clipboard copy composed from the record); domain/dossier/dossierSearch.js (271:
  the search INDEX); lib/gallery.js (221); store/galleryImportSettlement.js (232); lib/accountImport.js (37);
  display/publicSafe.js (7); display/galleryVeil.js (206); new/publicProseCompose.js (377: the stamp); workers
  generation.worker.js (466) and advanceInterval.worker.js (733).
- CHANGED: OutputContainer.jsx 520 -> 521 (CardVoice.jsx anew; voicePlan.js only as CardVoice's dynamic import);
  PublicDossierView.jsx the same; SessionMode.jsx 399 -> 401 (+CardVoice, +cardIds); DossierSearchResults.jsx 577 -> 579
  (the five card components changed); pdfRender.worker.js 622 -> 624 (+pdf/primitives/CardVoice.jsx 2,971 B,
  +voices/cardIds.js 1,908 B; six chapters changed; NOTHING under src/data/voices/); utils/generateSettlementPDF.js (the
  caller, lazy) 347 -> 377: thirty modules anew, the lines (saidLines 133,956 B, liarLines 24,748 B), the plan, and what
  cardsOf pulls: publicSafe, galleryVeil, the traditions' genesis/corpus/description, worldPulse/simulationRules
  (103,541 B), worldState, concludedWarRecord, warCoalitionLedger …: +709,433 source bytes in the PDF caller's closure.

## (3)/(4) plants over the SAVED records of C (tools/plans.mjs; the tip's own voicePlanOf; 542-645 towns as the run grew)
- a person RENAMED (every name + " Junior"): towns whose quotes move (line, speaker) 0 of 542. A town RENAMED: 0 of 542.
  CONFIRMED (both key on ids: npc.id, the town's id).
- the ruling power RENAMED (roster, structure and memberships rewritten): 320 of 542 towns move, 645 cards. The leaf's head
  says a power's rename "re-deals that one card's quote"; it re-deals OTHER cards too (dp-thorp-8: the tension's quote goes,
  the renamed power's card speaks with another line; dp-thorp-20: the power's quote goes, the feast speaks) through the
  spent mouths, the caps and the floor. PLAUSIBLE as a rename the product does (point 124's), CONFIRMED as a plant.
- the record's id deleted (a save from before ids): 531 of 542 re-deal (the key falls to _seed); through normalizeSettlement
  (which mints idFromSeed(_seed) again) 0 move. saves.js normalizes every loaded save, so the screen holds the id: no finding.
- THE PDF's PLAN (normalizeSettlement first, as printedQuotesOf runs) against the screen's: 0 of 542 differ (fresh births).
- A DM's CUSTOM TRADITION (one, `customContent.traditions`, as the dossier's store passes it to every slot): 217 of 542 towns'
  plans differ from the plan without it (323 cards). The screen's plan carries customTraditions (OutputContainer's
  VoicesAudience); the PDF's (`printedQuotesOf(normalizeSettlement(s))`) and the session's (`sessionVoices = { audience,
  settlement }`) do not: so for a DM with one custom tradition the PDF and the session print other quotes than the screen
  (dp-thorp-48: the PDF's Power chapter would print the seat's floor quote "Repairs get done, and paid for, without
  arguing." — Rajani Balan; the screen gives Rajani's mouth to the custom procession instead). Surface count: pending.
- A PERSON THE DM MARKS DEAD (or exiled; `set-npc-status`, NPC_STATUS_VALUES active/dead/exiled/jailed/missing/removed/
  retired): every quoted person given status 'dead': 2,502 of 2,502 quotes still signed by them (645 towns); 'exiled' the
  same. `cardsOf.js :: isLawfulSpeaker` reads name, id, ousted and the house's veil, never `npc.status`. CONFIRMED.
- stand-ins (npc_temp_…, crisis cast): 31 towns of 641 hold one; quoted 0 (isHousePublic false: not lawful). Good.

## 16:27 UTC (date -u just after; the message itself said "16:3x" in error): the stop-class message sent to the chair (A infiltrated/trust; B any-house lines on halls, temples, watches; C the doubled article)

## C, ALL 900 ON THE TIP (16:54 UTC done; tools/an-tip.mjs, an-truth.mjs, q-*.mjs; CONFIRMED unless said)
- 900 towns, 0 errors. Quotes 4,788: thorp 161, hamlet 275, village 606, town 1,083, city 1,315, metropolis 1,348.
  By kind: crisis 201, institution 1,053, power 1,063, person 1,194, tradition 784, tension 493.
- THE DOM AGAINST THE PLAN: every planned quote printed once on its tab with its words and signature, 4,788 of 4,788; no
  card-voice element outside the plan; the printed map (PDF) == the plan less the liar, 900 of 900.
- CAPS: no tab over 3 (max 3 on Institutions, Power, NPCs, Traditions, History; 2 on Crisis). A person twice 0; a line twice
  0; the same text twice 0. Every speaker is a person of the record, on the NPCs tab, of the temper their stored
  disposition gives (0 mismatches; 0 without a disposition). Stand-ins (npc_temp_) 0; ousted 0.
- THE LIAR quoted in 318 towns (village 1, town 46, city 123, metropolis 148): EVERY town holding a lawful tied person whose
  house card can speak; the liar's card is a winner by construction (`voicePlan.js :: composePlan`, `c === liarCard ||`).
- THE FLOOR: 46 towns (thorp 24 of 150, hamlet 22 of 150), in each the floor's quote is the page's ONLY quote; every one of
  those pages holds 4+ speakable cards (the floor never forces a page's only card); it lands on the ruling power 31, the
  crisis 11, a tradition 3, a house 1.
- SHARES: the player share and the DM share of all 900: no card-voice element, no quote text, no signature, no DM note,
  no "DM In truth," prefix; the served projection (pub JSON) and the stamped record JSON hold no quote and no note
  (tools/q-dmnote.mjs: 0 hits). (46 lines matching /in truth/i on the DM share are the surveyor's own: "plain truth".)
- ADMISSION RE-DERIVED (every declared atom of every printed version asked of the record one by one, the card words against
  the house's catalogue id and the power's factionArchetype read by me): refused 0, card-word failures 0, speaker-rule
  failures 0 (4,788).
- THE TEXT: 46 quotes print "the the" (every {crisisNoun} fill; 10 line ids).

## THE COLD READ OF C (430 quotes: 12 a kind and size where held, by a fixed hash; out/read-C.txt) — the faults found
1. INFILTRATED (`cardsOf.js :: CRISIS_GROUP` infiltrated -> 'trust', the pool `crisis.trust` declares no crisis kind):
   11 of 11 infiltrated crisis quotes on C report a KNOWN betrayal where the card says "… and nobody there knows it":
   dp-town-33, dp-metropolis-53 "Whatever was given away, everyone is paying for it."; dp-village-38, dp-town-13 "Trust used
   to cost nothing here. Now it's gone."; dp-town-46 "Old friends who stayed loyal are closer than ever."; dp-town-95 "People
   choose their words carefully, even at home."; dp-city-149 "Old friends are sticking together, at least."; dp-hamlet-52
   "Old partners have stopped doing business with each other."; dp-village-102 "Some new faces are being followed.";
   dp-city-66 "Everyone's paying for new bolts on their doors."; dp-city-115 "Hard to know who to trust now."
2. POLITICALLY FRACTURED (`CRISIS_GROUP` politically_fractured -> 'seat' with succession_void; no kind declared): 5 of 16
   fractured crisis quotes say nobody is in charge where the card says "Two or three powers each run part of <town>", some
   in the SEAT HOLDER's mouth: dp-city-117 the governor (holds the seat) "Old grudges are coming out, with nobody to stop
   them."; dp-city-44 and dp-town-124 the seat-holding guild master "Somehow the work still gets done, without anyone in
   charge."; dp-village-68 "Thieves are taking what they can while nobody's in charge."; dp-town-42 "… until someone's in
   charge."
3. THE RULERS SPEAK THE RULED's LINES: `voicePlan.js :: speakerAdmits` case 'depends' returns false, so the writer's mouth
   "one who depends on it" admits no one and its lines fall to 'anyone'; `cardsOf.js` gives a secure seat
   `tiers = [members, others]`, so the ruling power's own members are asked first. 59 of 101 seat-secure power quotes on C
   are lines written for the governed signed by a MEMBER of the governing power: dp-thorp-141 (the head shepherd, the Elder
   Council's one member) "The ones in charge turn up when someone is sick or grieving."; dp-thorp-6 the Elder Council's head
   "People grumble, but nobody would swap the Elder Council for anyone else."; dp-thorp-28 "What they say goes."; dp-hamlet-141
   "Their visits cost nothing, but everyone sends a gift after."; dp-thorp-42 "The ones in charge are teaching the next ones
   the work." (by its only member). The floor lands on these cards in 31 of its 46 towns.
4. THE OCCUPIER VOICES THE OCCUPATION (V-2's case, at d54b266ab): 6 on C (dp-thorp-81, dp-thorp-87, dp-hamlet-12,
   dp-hamlet-140, dp-village-67, dp-metropolis-132); the fracture's instigator dp-thorp-101 "Nobody's collecting the dues,
   and nobody's paying for repairs." 30 crisis quotes in all are signed by a member of a power the crisis says GAINS.
5. ANY-HOUSE LINES ON HOUSES WITH NO TRADE (`institution.any-crisisunmarked` / `-crismarked`, no card word): "Customers buy
   less …" on dp-city-50 Garrison and dp-hamlet-117 Informal elder consensus; "Nobody knows how long the orders will keep
   coming." on dp-town-78 Parish churches, dp-metropolis-114 Elder Grove Council, dp-city-52 Professional city watch;
   "Still open." / "Staying open through …" on a city watch (3) and an elder grove; "Every coin earned now gets put away
   …" on dp-city-124 Multiple courthouses and a town watch.
6. THE LIAR's OFFICE LINES ON HOUSES OF ANOTHER OFFICE (`liarOf` picks the group by tie and FAMILY: hall or watch ->
   office.hall; temple, care or learning -> office.faith; the lines inside assume one office): LIE.office.hall.1 (loads,
   tolls, inspectors; "waves the criminal house's loads through") on Multiple courthouses, Town crier, Veteran's lodge, City
   watch; .2 (permits) on Mercenary quarter x2, Veteran's lodge, Garrison; .5 (the tax lists) on Garrison x2, Veteran's
   lodge x2, Mercenary quarter, Citadel, Workhouse x2; office.faith.1/.2/.4 (alms for the poor; night prayers; the store
   room for the needy) on Academy of magic x3, Scroll scribe x3, Enchanter's shop.
7. FOOD IN PLENTY UNDER A SIEGE: dp-town-89 (under_siege) "Food left over from the feast feeds families for days."
   (SAID.trad.feast.4 T declares nothing; G1-3 (2) hand-read only the walker's 14 hits, and this has no class word).
8. NO ONE BODY GIVEN MEMBERS: "Grain Holders … It is no one body": "Their people always turn out …" (dp-thorp-70), "Their
   meetings go on late, behind closed doors." (dp-village-120) (merchant archetype holds "a body with members and meetings").
9. WATCH LINES ON HIRED FORCES: the watch pool (rounds, night duty, the alarm, lost children walked home, "The watch keeps
   an eye on …") on Mercenary quarter 79, Hired blades 16, Adventurers' charter hall 15, Free company hall 12,
   Multiple adventurers' guilds 6 (of 300 watch-pool prints on C).
10. HALL LINES ON HOUSES WITH NO OFFICE: papers, records, lights burning late on dp-thorp-43 Informal elder consensus
   ("Old records here have a way of going missing."), village headman, village reeve, town crier.
- (7) the 14 speaker hits: the walker's own scanner on the tip finds the same 14 (G1-8 added none); by my reading all 14
  are a person's judgment or a lie; the one material claim ("Plenty of drink goes round") carries its exclusion.

## (4) the custom tradition, counted on all of C (tools/plans.mjs plain vs custom-trad)
- one DM-authored custom tradition (`customContent.traditions`): the screen's plan moves in 478 of 900 towns; in 45 towns a
  card the PDF prints (power or tension; person cards 0) carries a different quote or none on the screen while the PDF and
  the session plan without it (`generateSettlementPDF.js :: printedQuotesOf(normalizedSettlement)`, `SessionMode.jsx ::
  sessionVoices` carry no customTraditions; `OutputContainer.jsx :: voicesAudience` does): dp-hamlet-74 great_flood: PDF
  "Every small sign gets talked over for days." / screen "Every spare coin goes on getting ready for it."; dp-thorp-48 the
  Elder Council: PDF "Repairs get done, and paid for, without arguing." / screen: no quote. CONFIRMED (plan level; the
  PDF's chapters print the map they are handed).

## (9) the tests, by reading the diff of tests/ (CONFIRMED)
- Every changed test FILE is new but presumptionClasses.walker.test.js and stablePickIds.walker.test.js, which only GAIN
  cases; every removed line under tests/ is a register stamp, a helper extended or an import line. No case dropped, no
  matcher loosened. The registers moved: .tuning-inventory.json (stamp, two dependents, the new table), .tuning-register.json
  (the VOICES_TUNING row: status draft, signedAt null), stablePickIds.baseline.json (+373 lines: the voices' ids). The
  presumption-classes register, its ceiling, every golden and every other baseline: untouched. The id guard and the tuning
  walker green on the tip (113 tests).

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

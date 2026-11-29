# READER VOICES 2: running notes (the second, fresh reader of the voices engine's delta 732fd8451..f29c9bb6b)

Every hour here is read from `date -u` in the command that wrote the line. CONFIRMED = I executed it; PLAUSIBLE = I read it.
Started 2026-11-29 03:08 UTC.

## 0. Setup
- The chair's record: `lane/chair-2026-11-08` at 875b37b36. Read whole: `docs/OPERATING_STANDARD.md`; section 5 of
  `PAUSE-FOR-NEW-ACCOUNT.md`; `survey/RULINGS-VOICES-ENGINE.md`; the brief `prompts/START-VOICES-ENGINE.txt` (rulings 1 to 12);
  the first reader's `SECOND-READER-VOICES.txt`, `PAUSE-STATE.md` and `reader-notes.md` (`lane/reader-voices-2026-11-28` at 305dab18d).
- The subject: `lane/survey-voices-wip-2026-11-28`, base 732fd8451, tip f29c9bb6b; 52 commits (`git log --oneline`, my count).
  Origin moved after my start to 9d5ac6c21 (one docs commit, `V6A-FOR-A-WRITER.md` re-worded; no source).
- `npm ci` exit 0 in the main checkout (my branch `lane/reader-voices-2-2026-11-29`, cut at f29c9bb6b); history unshallowed.
  Detached worktrees with `node_modules` linked: `/home/user/wt/base` (732fd8451), `tip` and `mut` (f29c9bb6b), `b003` (003fd3b07).
  `package.json` and the lock are equal from 003fd3b07 to the tip (no diff).
- `npm run build`: base exit 0 (ended 02:55:39 UTC), tip exit 0 (ended 02:56:32 UTC). First line sent to the chair then.
- Source files of the delta read WHOLE at the tip: `voicePlan.js`, `cardsOf.js`, `houseFamily.js`, `cardWords.js`, `cardIds.js`;
  `facts/drawDeclared.js` (the door) whole; the diff of `voicePlan.js` whole.

## 1. My tools (scratch `/home/user/rv2`, none in the repository; rebuilt from nothing: the first reader's sixty scripts are lost)
- `tools/build.mjs`: esbuild bundle of an entry against EXPORTED trees (`git archive <commit> src …` for each of the 14 commits of
  the delta that touch `src`), with the record's rmeasure mocks (store, supabase, AI layer, analytics). A fault of my own found and
  cured before any number was taken from a page: the scratch root is a symlink, esbuild follows it for relative imports, so a
  module imported both ways loaded twice (my preload of the voices module missed the page's copy and the crisis card's quote came
  a tick late). Roots are now real paths.
- `tools/plans.lib.jsx` + `run-plans.mjs` (THE PLAN PROBE): each row of rmeasure's `plan-C.json` and `plan-V.json` born once as the
  page battery births it (`birthConfig(row.config)`, `{ seed, customContent: {} }`), stamped (`withPublicProse`), then planned by
  EACH of 13 commits' own `voicePlanOf` on the same record in one process; beside each plan MY OWN measures (never the builder's
  probe): the tier a signer came from, whether a first-tier person stood unspent (all page long; at the card's draw; and of those
  who could say one of the card's lines, by my own re-derivation of the door's admission), tabs repeating a temper, outcomes.
- `tools/pages.tpl.jsx` + `boot-pages.mjs` (THE PAGES): the tree's real `OutputContainer` under jsdom, every group, tab and
  disclosure walked, as OWNER, PLAYER SHARE (`projectShareVeil(toPublicSafe(full:false))`, readOnly + playerView, as
  `PublicDossierView` mounts it), DM SHARE (full:true, readOnly) and the in-app PLAYER VIEW; every `card-voice` element recorded
  with its words, signature, DM note and the text of the card it sits in; the lines of each view with the voices removed.

## 2. THE PLAN, COMMIT BY COMMIT, ON ALL 1,800 BIRTHS (my probe; written 03:08 UTC; CONFIRMED)
900 C + 900 V born once, 0 errors; the record written into by a plan 0; a JSON round trip of the record plans the same 900 | 900
(so saved records may be re-planned); through `normalizeSettlement` (the PDF's caller) the same 900 | 900.

| my measure | C | V | the builder's `MEASURE-V8.md` |
|---|---|---|---|
| quotes at 732fd8451 / before V-8 (7) (e4f0024b9) / the tip | 4,762 / 4,791 / 4,789 | 4,558 / 4,583 / 4,582 | the same |
| cards `no-line`, base to tip | 42 to 0 | 34 to 0 | the same |
| towns with a liar's quote, at every one of the 13 commits | 314 | 243 | the same |
| liar quotes moved, at any commit | 0 | 0 | the same |
| later-tier quotes while a first-tier person who could say a line stood unspent at the draw, e4f0024b9 to tip | 68 to 0 | 58 to 0 | the same |
| the same, unspent all page long | 63 to 0 | 56 to 0 | (not stated) |
| quotes still signed from a later tier at the tip | 325 | 279 | (not stated) |
| of those, a first-tier lawful person unspent at the draw who could say NONE of the card's lines | 20 | 15 | V-6-a's tier 0 to tier 1 rows |
| tabs with two quotes in one temper, e4f0024b9 to tip | 349 to 413 (of 2,925 / 2,923 tabs with a quote) | 343 to 397 (of 2,789 / 2,788) | the same |

What each commit moves against the one before (towns with a quote moved; quotes; of which appeared / gone / new speaker / new line / words only; cards whose speaker moved):
| commit | C | V | the ruling |
|---|---|---|---|
| 13f7757cc V-6 | 31; 63 (38 / 9 / 16 / 0 / 0); 79 | 21; 41 (29 / 4 / 8 / 0 / 0); 54 | V-6 |
| a7e761584 A3 + B3 imported | 157; 167 (all a new LINE in the same mouth); 0 speakers | 126; 134 (the same); 0 | B-2, I-2 |
| 0beebcb4a the ruin filter | 0 | 0 | V-7 (10), V-8 (2) |
| 12e856263 the draw keys | 0 | 0 | V-7 (3) |
| c1e91045f the arcane split | 0 | 0 | V-7 (1) |
| b614bb1dc the family read through its home | 0 | 0 | V-7 (2), (4) |
| bed10c709 the any-casts typed | 0 | 0 | gate red 1 |
| 5bb61bdec the two re-wordings | 13; 13 words only | 10; 10 words only | V-7 (13) |
| e4f0024b9 the liar's kind by catalogue id | 0 | 0 | V-7 (4) (b) |
| 90a0774db V-8 (7) tier first | 63; 74 (1 / 3 / 70 / 0 / 0); 74 | 53; 66 (2 / 3 / 61 / 0 / 0); 66 | V-8 (7) |
| bec7d840f, 9544ac9b8, 8d873288b (the chunk, the heads) | 0 | 0 | V-8 (8), (5), (6) |
| 23c6d4d15 the give-back removed (= the tip's source) | 0 | 0 | V-8 (3) |
| BASE TO TIP | 244 towns; 316 quotes (39 / 12 / 85 / 167 / 13); 152 speakers | 193; 250 (31 / 7 / 69 / 133 / 10); 120 | every row above |
- The builder's "all moved A to T: 243, 303, 152 | 195, 240, 120" is reproduced exactly when the 13 | 10 words-only quotes are left
  out and a town counts when a quote's line, speaker or speaking moved OR a card's speaker moved (243 | 195). With the re-worded
  quotes in, 244 | 193 towns print something different. A difference of counting, not of fact.
- EVERY quote that moves between the base and the tip moves at a commit whose ruling moves it (V-6, the A3 + B3 import, the two
  re-wordings, V-8 (7)); the nine other source commits move nothing on 1,800 towns.

## 3. V-6-b: THE STABILITY PLANTS (my own chain checker over a planted copy of the tip; written 03:24 UTC; CONFIRMED)
Tools: `tools/plant.entry.jsx`, `run-plant.mjs`, `show-plant.mjs`: the tip's source with the two line files wrapped so the pools
can be swapped between two plans of ONE saved record; the wrapper's plan equals the untouched tip's on 900 | 900. My checker
walks the page in the order the plan tries its cards and gives every card whose speaker differs a cause.
- THE BUILDER's PLANT (one `anyone` line, four versions, added to `crisis.seat`): C 25 towns, 54 cards change speaker, longest
  chain 3 (dp-city-44): THE BUILDER's NUMBERS, reproduced. V: 15 towns, 32 cards, longest 2.
  My causes on C: the seat card itself 23 (3 newly speak, 20 pass to a person EARLIER in their own order, each of whom could
  say nothing before: 0 exceptions), by a mouth spent or freed 24, by a temper heard 2, AND TWO PATHS THE RULING DOES NOT NAME:
  3 BY THE TAB's CAP (dp-town-42: the town hall loses its mouth to the seat card, so the tab's fourth winner, the butchers,
  is no longer capped and speaks; the jeweller's own card is capped out the same way on the NPCs tab; dp-town-114 one more),
  and 2 THROUGH THE FLOOR (dp-thorp-112, dp-thorp-140: the page's one floor quote goes from the Elder Council's card to the
  crisis card, the same one person). V: 1 by the cap, 1 through the floor.
  The test (`voicePlan.test.js` V-6-b (ii)) passes these because its link (c) is "a card of the chain stands before it on its
  tab", which is the cap as much as a temper; its comment and the ruling say "a temper heard". Nothing moves outside a chain.
- MY PLANT, EVERY POOL (one `anyone` line with no need added to each of the 54 pools in turn, on every town that holds a card
  of it: 14,361 town-plants on C, 14,299 on V): a speaker moves under THREE pools only: `crisis.seat` (25 | 15 towns),
  `crisis.rising` (4 | 6 towns, 8 | 11 cards) and `institution.inn-ordinary` (13 | 12 towns, 19 | 15 cards); under the other 51
  pools 0 speakers move. Every moved card has a cause (own card earlier or newly speaking 40 | 33; mouth 33 | 22; temper 2 | 0;
  cap 4 | 2; floor 2 | 1); unexplained 0 | 0.
- A LINE TAKEN AWAY (the line a page prints, removed from its pool; one a pool a town): a speaker moves in 10 | 20 towns
  (18 | 38 cards): the card's speaker passes LATER in its order (5 | 11) or the card falls silent (3 | 8), then the chain.
  Pools: `crisis.rising` (9 | 16 towns), `institution.watch-ordinary` (1 | 3), `tension.crime` (0 | 1). So since V-6 a line
  removed, or a need added to it, re-deals speakers too: the mirror of (a), which the ruling says for an ADDED line only.
- THE FORM (C) LINE to come (`crisis.rising` .2's transactional declared for the insurgency): by my plant it will move the
  insurgency cards whose first-tier transactional person can say nothing today (C 4, V 6) and their chains (8 | 11 cards).

## 4. V-6-a: THE BUILDER's LIST IS HALF THE GAPS (FINDING; `tools/gaps.mjs`; CONFIRMED)
`V6A-FOR-A-WRITER.md` lists "every card that WON A SPEAKER" whose first person could say nothing: 43 (C 24, V 19). My count of
those: C 24, V 19, the same pools and tempers. But the ruling asked for the cards whose first person could say nothing, and
V-6 leaves some of them with NO speaker at all (outcome `no-speaker`: the card is silent). Those are not in the file:
| left silent | C | V | why the first person could say nothing |
|---|---|---|---|
| `institution.inn-ordinary`, a welcoming keeper | 13 | 13 | every welcoming version carries a card word (lodging, company, food and drink) |
| `crisis.seat` | 3 | 1 | no line takes a seat member's mouth, and nobody else stands (V-2: meant) |
The 26 inn cards are the gap the chair's own ruling named ("the inn pools 14"): a stable master, a stable yard, a toll bridge,
a carriers' hiring hall, a pack animal trader, by its house card or its keeper's own card (C dp-village-27 Stable master,
dp-village-113 Carriers' hiring hall; V dp-hamlet-104 Stable yard). The file says "at this tip no inn pool appears (0)" and
V-6-a was closed on it ("the inn pools are 0 at this tip"). They are not 0: they moved from `no-line` to `no-speaker`.
One welcoming line for the inn family's houses that keep no beds would let 26 cards speak.

## 5. `couldSay` WITHOUT `taken`: BY CONSTRUCTION A SPEAKER CAN BE SPENT ON A LINE ALREADY TAKEN (FINDING; CONFIRMED)
- By reading: `voicePlan.js :: couldSay` asks the door's own admission (`declarationAdmits(declarationOf(d))`, the same test
  `drawDeclared`'s ranked mode makes) of the lines the person's mouth, temper, card words and slots allow, and never reads
  `taken`; `chooseLine` then skips the taken ids. So a person who can say only lines an earlier card took is drawn, spent,
  counted under the tab's cap, and prints nothing (`no-line`). The head of the file says so. The floor is safe (an empty page
  has nothing taken).
- "0 on C and V" is true (my probe) and is the corpora's, not the rule's. THE MARGIN on C (`tools/margin.mjs`): of 4,475
  honest quotes, 10 signers could say exactly ONE line (`crisis.rising` 9, `institution.watch-ordinary` 1) and one more had
  one of two already taken (dp-hamlet-64, the stable yard).
- THE WITNESS (`tools/twocrises.mjs`; the generator's own config, `selectedStresses`, which the configuration panel lets a DM
  tick): 150 towns born under insurgency + slave revolt (25 a size): both crisis cards share `crisis.rising`, whose line .2 is
  the only one a member of the seat can say (`anyone`; the other four take `not-seat`). 29 cards are `no-line` at the tip (31
  at 732fd8451: not a regression): e.g. seed `rv2-two-insurgency-slave_revolt-hamlet-2`, Rothafen: the insurgency card prints
  "…rising.2", the slave revolt's card spends Guta Neumann, the horse-coper, and prints nothing. Succession void + fractured
  and wartime + occupied (150 each): 0. C and V hold 4 | 10 towns with two crises and none with two on one pool.
- So V-6's "silence is lawful only when nobody could speak" still fails where two cards share a thin pool; the cure the
  chair refused (reading `taken`) is the one that would end it, at the price of stability. For the chair to weigh; no test
  in the tree holds either side (my mutant `couldSay-reads-taken`, below).

## 6. THE BUILDER's LATER COMMITS (seen on origin, read and re-planned; written 03:35 UTC; CONFIRMED)
After f29c9bb6b the branch gained 9d5ac6c21 (docs), 90c8662d7 (form (C): `crisis.rising` .2's transactional declares both kinds),
bfb0c0204, d09bdbc7e (docs), 8f7440687 (a head paragraph in `voicePlan.js` and `voicesNoLineLimit.test.js`: "the one limit"),
d9fcec972 (the lighting census). The chair's record (0ce455c6e) rules them at 02:52, 03:04 and 03:19 UTC. My replan of all 1,800
saved records, f29c9bb6b against d9fcec972: C 4 towns, 8 quotes, 8 speakers; V 6 towns, 11 quotes, 11 speakers (the builder's
numbers); at d9fcec972 quotes 4,790 | 4,581, no-line 0 | 0, liar 314 | 243, later tier beside a first-tier person who could
speak 0 | 0, tabs repeating a temper 414 | 399. My gates and mutants below run on d9fcec972; the pages were rendered at f29c9bb6b.
- READ AS A PERSON (plan level; a reading for the chair): in all ten towns the insurgency card is now signed by the first of its
  order, a member of the seat the insurgents defy, with "With shutters closed all day, business happens at the back door.":
  V dp-city-59's NOBLE GOVERNOR (Thorvald Egilsson, who loses his own card's quote for it), V dp-town-137's senior guild master,
  V dp-metropolis-110's master of the exchange, C dp-metropolis-97, dp-metropolis-59, dp-village-55, dp-hamlet-54. It is what
  the eleventh chair's read of TEN-TOWNS named ("the governor of an insurgent city remarking on back-door business as a
  bystander") and the first reader's brief gave as its example of a line absurd in a mouth. Not false of the town, and the
  line's other three tempers were already his to say; but form (C) brings it back in ten towns. Named, not a stop.

## 7. V-8 (7)'s COST: DOES A READER FEEL A TAB REPEATING A TEMPER? (`tools/repeat-tabs.mjs`; three pages I rendered; CONFIRMED counts)
- Tabs newly repeating a temper under V-8 (7): C 64 (0 cured), V 55 (1 cured): 349 to 413 and 343 to 397, as claimed. Villages
  4 | 1, towns 13 | 13, cities 24 | 15, metropolises 23 | 26; no thorp or hamlet.
- The sharper measure: tabs whose THREE quotes all share one temper: C 35 to 36, V 26 to 25: unmoved. What grows is a pair in
  one manner beside a third (or on a two-quote tab): C 314 to 377, V 317 to 372.
- THREE RENDERED PAGES (the tip, DOM = plan):
  1. C dp-city-20, Traditions: before, three manners (the prison warden, the quarry master, the apothecary); after, three
     CAUTIOUS: "The best spots always seem to go to the same few sellers." (the prison warden), "The same few families always
     seem to decide who wins." (the grove elder), "Everyone notices what everyone else gives." (the senior abbot). FELT: the tab
     reads as one wary voice, and two of the three share a cadence ("the same few … always seem to …"). The gain: the contest
     and the offering are signed by their own keepers.
  2. C dp-city-0, Traditions: the welcoming "The children save up all year for the fair." (the madam) gives way to the
     cautious "Nobody's sure what the children will come home with." (the apothecary, the fairs' own keeper), beside the cautious
     "People get angry at the contest…" and the dismissive "Same old games.". HARDLY FELT as manner; the tab reads a shade sourer.
  3. V dp-city-120, Power: three contenders, each now voiced by its own member: "We do more of the work, so we should have
     more say." (transactional), "Every decision made without us costs us something." (transactional), "Not everyone on our
     side wants to say so openly." (cautious). FELT as an echo (two "we … us" grievances side by side), and apt: before, two
     of the three cards were signed by outsiders.
- MY JUDGEMENT OF THE RULING (V-8 (7), as the chair asked the next reader): RIGHT. Of 21 newly repeating tabs I read in the
  sample, a reader would feel the manner in two or three; in all 21 the new signer is the card's own person. The felt cases
  are two lines of one cadence meeting on a tab, which is the pools' sameness (lines), not the order's.

## 8. THE COLD READ OF THE MOVED QUOTES: TWO TRUTH FINDINGS ABOUT ONE CARD WORD (written 03:39 UTC; CONFIRMED on rendered pages and on 1,800 plans)
I read every moved quote of my rendered sample at the tip, each against its card's own text and its signer's house and powers
(`out/read-C.txt`, `out/read-V.txt`: 31 on V, 30 on C at the time of writing), and the ten insurgency cards of section 6.
- **FINDING: V-4 (J) NEVER CURED ITS OWN RED-FIRST QUOTE (predates my delta; sent to the chair at once, between my `date -u` readings 03:38:50 and 03:39:41 UTC).**
  C dp-thorp-70 (Karakqala, famine), Power tab, rendered at the tip: the card says "Grain Holders · Contests the seat · It is
  no one body: it is every household and dealer with a full bin." and holds the quote “Their people always turn out to help
  when something's needed.” — Majid ibn Rashid, the head shepherd. It is the first reader's cold-read fault 8, word for word.
  `SAID.power.lesser-contender.4` (welcoming "Their people always turn out…", cautious "Their meetings go on late, behind closed
  doors.") declares no power word at d54b266ab, d1fbbb428 (J's commit), 732fd8451 or the tip (`git show <c>:src/data/voices/
  saidLines.js`), so `cardWords.js :: powerWordHolds`'s `body` test has nothing to refuse; `voicePlan.test.js` "V-4 (J)" asserts
  only that the printed version does not DECLARE the word, which is true vacuously. C dp-village-120 printed "Their meetings
  go on late, behind closed doors." at 732fd8451 (my base page and my probe); V-8 (7) happens to pass that card to a member
  ("Our people turn out whenever there's work to be done.").
  On 1,800 at the tip (`tools/nobody.mjs`): no-one-body power cards 5 | 9, quoted 3 | 5: C dp-thorp-70 (above), dp-thorp-94
  "They've been very generous with everyone lately.", dp-village-120 "Our people turn out…"; V dp-hamlet-2 "They found work
  for some young ones who had none.", dp-hamlet-117 "They remember who turned them down.", dp-village-54 "People are
  wondering what all the generosity is for.", dp-village-57 "The young ones would spend every coin we have at once.",
  dp-village-120 "We do more of the work, so we should have more say."
- **FINDING: `seat-secure.9` PRINTS ON A ONE-MAN SEAT.** The chair took the line with the declaration "a body with members and
  meetings" because "an autocrat's court does not decide by agreement". `POWER_WORDS` holds that word for the kind
  `government`, which every seat is. Of the line's 26 prints on C and V (15 | 11), 7 sit on a seat whose own card says one man
  rules: a Feudal Stewardship ("A lord's steward administers the settlement; authority flows downward…": C dp-thorp-59,
  dp-thorp-110 RENDERED: “Round the table, we talk it through until all agree.” — Shiv Ahuja, the head shepherd; V dp-thorp-99)
  and a Headman's Authority ("A headman settles disputes and speaks for the community.": C dp-hamlet-147, dp-hamlet-11,
  dp-hamlet-62; V dp-hamlet-27).
- The rest of the moved quotes read true of their cards: the hired companies' five new lines on the Mercenary quarter, Hired
  blades, the charter and free company halls (the contract, the gaps between jobs, the company's rules); the members' own
  lines on small councils; the rites signed by their own keepers; the fractured seat voiced by one who is not of the seat
  (C dp-metropolis-130 the bloc's speaker, V dp-metropolis-130 the bishop: "Every side is asking where people stand.").

## CORRECTION (written 03:39:52 UTC): TWO HOURS I TYPED BY HAND
My two notes to the chair carried hours I typed from an estimate, against the rule: "written 03:32 UTC" (the readings on
either side were 03:31:17 and 03:31:55) and "written 03:40 UTC" (03:38:50 and 03:39:41). Neither is off by a minute, and
both are wrong in kind. From here every hour in a message is copied from a `date -u` printed in the command just before it.

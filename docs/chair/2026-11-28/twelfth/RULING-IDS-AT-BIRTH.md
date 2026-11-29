# W-10: EVERY HOUSE AND EVERY POWER GETS AN ID AT BIRTH, IN THIS RELEASE (the twelfth chair, 01:33 UTC on 2026-11-29; the owner's deferral; SUBJECT TO A RULING READER ON THE DESIGN)

**THE OWNER's WORDS, VERBATIM, in the chair's session (about 01:33 UTC on 2026-11-29), quoting the chair's own sentence back:** "Decide
before release: whether powers and houses get real ids at birth. It moves births once. After release it becomes a migration of
every saved town. I defer to you."

**DECIDED: YES.** THE REASONS: (1) nothing released depends on today's shape: the cost now is one more re-deal of born records
(point 123 moved births; point 124 moved every page); after the release it is a migration of every saved town. (2) IT ENDS A FAMILY
OF PATCHES: a power's rename re-deals picks keyed on its name (A15, the honorific, the voices' card: K8); a house's kind and
identity ride its name (K7); a copy of an entity in a second home cannot be matched to it but by name (the Defense copies: S-A-5,
S-E-5; the ledger leak's LL-5); the veil's addresses and the door id are spelled from names (K4, A5). (3) the goldens are already
red at the line and wait for the owner's signing at the merge: this joins a re-record that has to happen.

**THE SHAPE, RULED (the design is measured first and judged by a ruling reader before any build):**
1. THE ID IS A PLAIN COUNTER IN BIRTH ORDER WITHIN THE TOWN, never derived from a name (a renamed power's id must not give away its
   born name: K3-2 A1; a hash of a catalogue name can be found by trying the catalogue). It is served: a reader's page keys its
   picks as the owner's does.
2. NOTHING ELSE MOVES: no draw is consumed; with the id fields stripped every born record of C and V equals today's, byte for byte
   (1,800 of 1,800).
3. A RECORD WITH NO IDS (every town saved before this point) gets them at its first load, in roster order, stored at the next
   save; an unsaved rename does not change them (K6's lesson); an entity added later (a DM's house; a power the world pulse
   founds) takes the next number; a removed one leaves its number unused.
4. FIRST USES, in this release: the picks keyed on a power's name; the matching of an entity's second homes. The veil's addresses
   and the door id: measured before they are ruled in or out.
5. WHAT STAYS THE OWNER's: the signing of the re-recorded goldens and reference records, with the cause stated.

**THE ORDER:** RENAME-BUILD's K8 table becomes this point's inventory (every pick keyed on a power's name; every other place a
power's or a house's name serves as its identity; which stored verdicts of K3 an id would make unneeded). K3 lands as ruled in
124b. A design seat is started when a seat frees; then the ruling reader; then the build, as its own point after 124b and before
the share veil. K8's other options are withdrawn; K7 (`causeHouses` by the catalogue id) stands: the catalogue id says what a
house IS, this id says WHICH house.

## W-10 AMENDED BEFORE ANY DESIGN, ON READER 124's READ (02:39 UTC on 2026-11-29; its notes, "W-10 READ", `lane/reader-124-2026-11-28` at 6aedcf083)
**RULE 1 WAS BLIND TO THE VEIL.** "A plain counter in birth order ... it is served" lets a reader COUNT a hidden house or power by
the gap its number leaves and by the highest number. The security file already holds this rule for the drawn rites ("THE DRAWN
ROWS ARE NUMBERED DENSE ... a rite the floor rule drops leaves no gap"), and the tree already salts a veiled face's id with the
unserved seed.
**RULE 1 AS AMENDED:** the counter is only how an id is MADE and it is the owner's. WHAT IS STORED AND WHAT TRAVELS IS OPAQUE: it
shows no order, no gap and no count (the candidate: the counter salted with the town's unserved seed, the tree's own rule for a
veiled face; the design measures it and may bring a better one). It is the same value on the owner's page and the reader's, so
both deal the same picks. It is never made from a name. THE DESIGN PROVES, on C and V with houses and powers hidden: from a served
record alone, the number of hidden entities and the born order cannot be read.
**RULE 3 AS AMENDED:** a town saved before the ids gets them ON THE OWNER's STORED RECORD (his load, stored at his next save),
never from a served record: a served roster is the veiled one and a reader's first-load numbering would not be the owner's. An
id-less served record keeps today's keys (`pickKeyOf`'s own rule) until its owner's next share.
**ADDED TO THE INVENTORY:** PEOPLE's IDS ARE SPELLED FROM A HOUSE's NAME today ("npc_parish_church"). The design measures what a
served person's id gives away (a hidden house; a renamed house's born name) and brings it in or names it out.

## THE DESIGN IS IN (IDS-DESIGN, `lane/ids-design-2026-11-29` at 4f59c1358, `docs/chair/2026-11-29/ids/IDS-DESIGN.md`); ITS RULING READER STARTED (05:08 UTC on 2026-11-29)
**THE ID's MAKING, as designed:** a new key `eid` (not `id`: 51 dormant `id` reads in 28 files and a name-derived `id` writer
already exist) on every house and power row: h_/p_ + 16 hex of sha256(K|eid|kind|n), n its place in the roster at the birth's
close, written last in `generateSettlementPipeline`, no draw, no name. Measured with K = `_seed`; to be built with K = a stretched
key of the seed. Old towns mint at the owner's load where `_seed` is held, by stored roster order.
**ITS NUMBERS (the seat's execution):** opaque on C and V without the seed (74,184 ids, 0 collisions, order concordance 0.506 /
0.505, 0 hits in 636,486 catalogue and 612,048 wrong-key tries); WITH THE SEED KNOWN IT LEAKS EXACTLY WHAT A PLAIN COUNTER DOES.
Stripped-equal 1,800 of 1,800; the Defense copies hold the id by reference (3,031 | 2,975): LL-5's match for free. The one-time
re-deal: the honorific 11,538 | 10,670 cards (785 | 779 towns), the conflict hook 5 | 5 towns, the voices' power card 723 of 900 C
towns; then a rename re-deals no pick. `eid` passes all four roads. The observed-shape gate: a reader alone red, a writer plus a
reader exit 0. Writer-reach: 8 dark rows by its door. Also moved: the fork census control row, the espionage fence golden, THE
COMMITTED ENGINE BUNDLE (the owner's). To the share veil: 302 served people's ids on 243 C towns spell a renamed power's born name;
served veiled faces count hidden houses.
**OPEN (its section 7):** the owner-load to save window; the mint time readable; lineage seeds; a coup keeps the eid; mintClaimedId's
re-deal; a re-derivation with a changed roster; stored veil deltas; people's ids; spelling residuals; the engine bundle.
**THE RULING READER:** "READER IDS-DESIGN", session_01ACmDYZNLTiZXYciT6Eq2sE, Fable 5.2 at max, `lane/reader-ids-design-2026-11-29`.
ASKED OF BOTH: is a stretched function of the seed the right K at all, or a per-town secret minted at birth and never served?
NOTHING IS BUILT BEFORE ITS WORD.

## THE RULING READER's VERDICT AND W-10's RULINGS FOR THE BUILD (05:54 UTC on 2026-11-29; `lane/reader-ids-design-2026-11-29` at 8da4d46c6, `docs/chair/2026-11-29/reader-ids/READER-IDS-DESIGN.md`; the design read at f09cb87e2)
**"THE DESIGN STANDS IF AMENDED."** By its own runs, on its own writer built to the spec, K stretched: the eid opaque (0 collisions in
74,184; order against birth 0.498; the catalogue 0 of 309,663; wrong keys 0 of 778,140; two and four shares keep one value
101,663 of 101,663; a hidden eid served elsewhere 0; 16 hex enough; n leaks only through the seed); the seed's oracle end to end
on towns it chose (C dp-metropolis-6: 8 hidden houses and 92 people's secrets from the served record alone); THE MAP FAULT REAL
(owner's v1 map equal to the reader's on 0 of 360; substrate 0 of 360; interiors 0 of 360) and the fix working (reader equal to
owner re-seeded from the id 99 of 99 C, 113 of 113 V); 1,800 of 1,800 with the eid stripped deep; an old town's mint equals its
birth 432 of 432, two devices agree, an unsaved rename stable; a rename moves no eid 900 of 900; a coup loses and duplicates none;
the honorific holds under the id key on a rename (0 moved against 6 of 24 by name); the Defense copies carry the eid; the
observed-shape gate exit 0 with a writer; writer-reach: the 8 dark rows, a governed step there only.
**ITS AMENDMENTS:** A1: a coup keeps the seat row's eid (266 | 351 rows relabelled under a kept id): state it. A2: a world-fact
re-derivation re-stamps the eid BY INDEX: an eid names a different house (7,527 | 9,484 collisions over 540 field-runs): defer the
carry only if the veil's addresses stay on names. A3: THE CONTENT ORACLE's FLOOR IS ABOUT 6 µs A GUESS (a first-step replay
against the served population), NOT 2 ms: the stretch's rounds are not security-critical; the entropy raise is the wall.
**RULED:** R1 K is the stretched key of the seed (the designer and the reader agree). R2 the designer re-runs A3 and re-states what
an existing minted seed is worth (THE CHAIR's EARLIER "about 50 core-days" TO THE OWNER WAS TOO HIGH: CORRECTED TO HIM). R3 A1
stated; the goldens' signing the owner's. R4 A2 IS NOT DEFERRED UNMEASURED: for each first use, pages moved across roster-changing
re-derivations keyed by name against keyed by the eid-by-index; if the eid is worse anywhere THE CARRY IS IN THIS RELEASE before
the first uses; THE VEIL's ADDRESSES AND THE DOOR ID STAY ON NAMES THIS RELEASE. R5 IDS-8: A NEW TOWN seeds every view-time draw
from one stored opaque value on both pages; AN OLD TOWN's OWNER PAGE IS NOT RE-DEALT (its DM keeps the map he prepared with); the
mismatch on old towns is A NAMED LIMIT, TOLD TO THE OWNER (his to overrule), an opt-in named for after. R6 the entropy raise, the
random stored id for new towns, the two sentences, the count query: as before. THE BUILD: after 124b lands, IDS-0..7 in the
design's order, the carry placed by R4.

## R4 MEASURED: THE CARRY IS IN THIS RELEASE, AS IDS-2b (06:11 UTC on 2026-11-29; the design at eed0ee5e6, section 9)
540 field-runs a corpus, the product's own re-derive, on the runs that change the roster (C 329, V 359): an id naming ANOTHER
entity: BY INDEX C 7,951 / V 9,909; CARRIED 0 / 0. The honorific moved on surviving rows: by name C 40 / V 252; by index C 2,265 /
V 2,995 (worse in 235 / 260 runs); carried 40 / 252, equal to the name key in every run. Conflict hooks equal under all three. The
voices' power card (C): name 886, index 975, carried 920 (worse than the name in 72 runs, better in 60). The Defense copies follow
the carry 1,722 of 1,722 and 1,719 of 1,719. THE MATCH: by kind, name and occurrence; a new row a fresh id in the re-derivation's
own domain; 0 ids on another entity, 0 duplicates, 0 removed ids reused (a match by catalogue id left 22 on another house:
refused). The content oracle by the designer's own first-step check: about 10 µs a guess. Old towns' owner views: 0 of 1,260 moved.
**RULED: the carry is IDS-2b, before the first uses; the match rule subject to the ruling reader's narrow read (asked).** The
design seat ends when its STATE is pushed; THE BUILD STARTS AFTER 124b LANDS, by a fresh seat from `lane/ids-design-2026-11-29`.

## A4: THE CARRY's MATCH ORDER (06:32 UTC on 2026-11-29; the ruling reader's second read at e77926ce4, "STANDS IF AMENDED: add A4"; the design amended at 54fa60fd9; BOTH SEATS ARE DONE)
**THE READER's FINDING:** section 9's `carryIds` matched by kind, name and occurrence without saying WHICH name; the re-derive
returns BORN names and a DM's rename is not re-applied by it, so a renamed governing power found no match and took a FRESH eid
(85 of 85 C towns, 67 of 67 V); matching born names carries it 100%. Everything else in section 9 confirmed by its own runs.
**RULED:** the carry matches by the BORN name on both sides.
**THE DESIGNER's CORRECTION OF THE RULING's PREMISE, ACCEPTED:** the record holds NO renamed row's born name (no name is
ledger-editable; a power's rename writes no ledger entry: K3-2 A1). So the born names come from THE PREVIOUS BIRTH (the re-derive
under the layer before the edit), read by position: one more birth per re-derivation, on the owner's device. Its re-run (180 + 180
towns, 3 world facts): the renamed governing power carried by the record's name 0 of 524 | 0 of 480; BY THE BORN NAME 524 of 524 |
480 of 480; the precondition held 540 of 540 at both chain steps; where it fails the carry falls back to the record's names (a
renamed row takes a fresh eid, never another's). A chain (second rename and second fact): 509 of 511 | 431 of 436, every miss a
power removed and born again (a new eid by rule); 0 on another entity, 0 duplicates. Served or seedless records are never
re-derived. The occurrence belt never fires on the corpora.
**THE DESIGN IS FINAL FOR THE BUILD:** `lane/ids-design-2026-11-29` at 54fa60fd9 (`docs/chair/2026-11-29/ids/IDS-DESIGN.md`,
STATE.md). THE BUILD's OWN READER JUDGES A4's mechanism on the built tree.

## ADDED 20:14 UTC on 2026-11-29: A DRAW THAT IS KEYED ON A NAME
124b's A30: an occupier person's honorific is drawn on the power's name, so a rename re-draws the title ("Governor" to "Military Governor").
If 124b's builder confirms the draw is keyed on the name, the ids build gives that draw the power's `eid` as its key, and so does every other
draw found keyed on a renameable name. The ids lane lists them.

## ADDED 22:35 UTC on 2026-11-29: TRANSFER TAKERS ARE MATCHED BY WORDING
`holderOfSeat.js :: transferTakerOf` finds a seat transfer's taker by matching the coup's stored sentence against the seat's name (124b's interim repair keeps one formatter
for both sides). The ids build stores the transfer's taker and seat by `eid` and retires the wording match.

# READER 124e (second seat): running notes

Hours from `date -u`, 2026-12-02. CONFIRMED = executed or rendered by this seat. Trees: tip 3e0d0a95d, line 08bbea4e7.

## (2) THE DOORS (`tools/doors.template.jsx.txt`; rows `results/doors-{tip,base}.jsonl`), C dp-town-14, "Town Mayor" renamed

D1, the comparison at every door (CONFIRMED on the tip; the store's writer `renameFaction`, the library's `withFactionRenamed`,
the queue's admission `queueEdit('rename-faction')`, the Edit Names row RENDERED, the Workbench field RENDERED on the real store):
every door answers alike, by `powerNameHeldBy`: trimmed both sides, then EXACT (case kept; no "The", no possessive, no
whitespace or punctuation folded).
- REFUSED at every door, the record untouched, the sentence printed in the row (Edit Names, `role="alert"`) and in the field
  (Workbench): another power's exact name ("Merchant Guilds", and padded "  Merchant Guilds "); a person's exact full name
  ("Decimia Silanus", and padded).
- ALLOWED at every door (nothing printed but "Queued for review"): "merchant guilds", "MERCHANT GUILDS", "The Merchant Guilds",
  "Merchant Guilds'", "Merchant Guilds's", "Merchant  Guilds" (two spaces), "Merchant-Guilds", "Merchant Guild", "Merchant"
  (a bare word), "The Guard" (Military/Guard's said form), "Guard", "decimia silanus", "Decimia" (a person's first name),
  "Silanus", a house's name, a fresh name, "town mayor" (its own name in lower case).
- The line (08bbea4e7): every name allowed at every door, another power's exact name and a person's included (merges).
- Other doors' compares, by reading: the add-a-power list (`factionCatalog.js :: factionCompendium`) leaves out present powers
  trimmed and LOWER-CASED; the ADD_FACTION mutator vetoes a present power case-insensitively (D6) and does not look at people.

D2, two queued renames to one fresh name ("Iron Watch" for powers 0 and 1), committed (CONFIRMED on the tip): both admitted
(the queue's preflight reads the state before the first write); commit `partial`, 1 applied, 1 failed with reason
`rename_not_applied` (the writer's refusal, its reason dropped by `settlementPendingEdits.js :: applyRename`'s dispatcher);
the bar RENDERED prints "1 change needs attention · Review again · … · renamed Iron Watch · Remove" and no sentence; "Review
again" records `name_held_by_power` and the bar says "These changes still cannot be applied. They remain here for review."
The guard's sentence is not printed at this door. The line: both applied, the two powers merged ("Iron Watch" twice).

D3, Undo last batch after a committed power rename on a narrated save (CONFIRMED): `revertToSnapshot` restores the record only;
the save's AI copy keeps the new name (copy roster "Zyx Quorum", 34 mentions, 55 leaves unlike its birth, 6 tokens
`faction.zyx_quorum` that now resolve to no power). The line: the same desync (35 mentions, 33 leaves), its tokens keep the born
id (they still resolve). Pre-existing at the line; at the tip 6 links fewer after an Undo.

D4, a stored town with two powers of one name ("Town Mayor" twice) (CONFIRMED, tip = line): it loads; the Workbench row is
offered by reference and disabled by name ("cannot be uniquely matched"); a rename of either row by the store or the library
renames BOTH rows ("Zyx Quorum" twice, "Ashen Hand" twice). Neither power can be renamed AWAY from the other.

D5, a stored power named as a person at the line ("Merchant Guilds" renamed "Decimia Silanus"), renamed away at the tip to
"Ashen Hand" (allowed) (CONFIRMED, tip = line): 3 of the 13 leaves that named the person at birth no longer name her, e.g.
`.npcs[10].goal.long` "Turn the debt to Decimia Silanus into a friendship between equals." => "Turn the debt to Ashen Hand into
a friendship between equals."

D6, ADD_FACTION through the event mutator (replay) (CONFIRMED, tip = line): another power's exact name or its lower case:
vetoed `faction_already_present`; a person's exact name, a house's name, a fresh name: added (5 rows, a founding member
minted). Nothing throws.

D7, a person renamed to a power's exact name (the person's door, not this point's), then that power renamed fresh: the person's
name field stays; nothing measured beyond the membership key. (The person's door is point 124d's.)

D8, a power renamed to a person's FIRST name ("Decimia", allowed), then to "Zyx Quorum" (CONFIRMED): record 3 leaves and copy 2
leaves read "Zyx Quorum Silanus" (e.g. `.npcs[10].goal.long` "Turn the debt to Zyx Quorum Silanus into a friendship between
equals."). The line: record 3, copy 13 (its copy renames the person's own `name` field to "Zyx Quorum Silanus").

## (1) THE WALK (`tools/walk.test.js.txt`), first power (C dp-town-14 "Merchant Guilds", Q "Town Mayor")
4,680 nodes, 1,170 refused (585 a person's name, 585 a power's). Chains over fresh names only (N, X, P): clean. Every other
act class fails somewhere with no refused act: B (bare word), T ("The" added), S (spacing), Aps (possessive), H (a house's
name: the copy's own prose naming the house), L (case: tokens left on a stale id after the put-back, the line byte for byte).

## (3) STORED RECORDS, first town (C dp-town-14, saved at the line in four states, opened at the tip, rendered)
No bad line on the owner's raw or narrated page in any state. Renamed at the line: the copy's 15 power tokens all unresolved
on opening (the line never moved them; they print their shown name plain); a tip rename moves their shown name, not their id.
After a tip rename and back the copy is byte for byte but the stored kind.

## The chair's messages read at 05:21 UTC (rulings 124e-12, -13, -14, -15, -16) and the INTERIM sent at 05:3x UTC
- 124e-12/-13: the guard re-stated as the cascade's own matcher (refused where the matcher for N as an old name hits inside any
  other named entity's name: power, person, house, quarter, town; a house's exact name refused too). 124e-16: the said-form cure.
- THE INTERIM (CONFIRMED): born carries, my whole-word count over all 1,800 births (case kept): 116 powers in 116 towns (C 62,
  V 54), all a house's exact name ("Merchant oligarchy" 82, "Democratic assembly" 34); power, person, quarter, town 0: the
  builder's count is right and complete. A fresh rename and back: record and copy byte for byte, tip and line (forward 7,296
  record leaves on both). CASE-FOLDED: 1,096 more, all houses ("Merchant guilds (3-8)" and its kin 676, "Craft guilds (…)" 324,
  "Town council" 45, "Thieves' guild (powerful)" 36, …). Rendered (C dp-town-2, `results/foldcarry-render.txt`): the server's
  case-insensitive wrapper makes the house's words the power's token, and at the tip one plain fresh rename prints the house as
  "Zyx Quorum (3-8)"; the line prints "Merchant guilds (3-8)". Born, worse than the line, no door can close it.
- Births: 1,800 of 1,800 byte-equal, tip against line (`results/carries-births-*.jsonl.gz`).
- Acts failing with no refused act, beyond the walk's: a person's first or last name ("Zyx Quorum Silanus"), a house's word
  ("Zyx Quorum market"), the town's name ("Bhagathal is being run" > "Zyx Quorum is being run"), a common capitalised word in
  the town's prose ("Watch who goes in and out of the black market" > "Zyx Quorum who goes …", C dp-city-39 `npcs[60].goal.short`).

## After the interim (06:00 to 06:25 UTC): STOPPER 4, the chair's 124e-19 emulated, anything born
- The chair's 124e-19 (read 06:03 UTC; queued 05:40): the guard re-stated as "a new name must be NEW TO THIS TOWN's TEXT"; the
  builder holds its tip until this FINAL; every class to be in it.
- (6) NOTHING ELSE MOVED (CONFIRMED, `tools/moved.template.js.txt`, `results/moved-{tip,base}.jsonl`): 120 towns of C and V,
  tip = line on every hash: the birth, a plain reroll, a town rename (record and copy), a person rename (record and copy); the
  realm of C dp-town-14 born and with "Merchant Guilds" renamed, advanced 50 ticks (full simulation rules): world, graph, both
  towns, roster, and the world export (DM and player) before and after the advance.
- STOPPER 4 (sent 06:17 UTC; CONFIRMED through the real store, `tools/store-the.test.js.txt`, `results/store-the.txt`): a
  FRESH name that opens with "The" ("The Iron Hand"), renamed and put back, adds "The" where the power's bare name opens a
  sentence of the copy: C dp-town-14 "Merchant Guilds hold the market at Ripacolonia. …" > "The Iron Hand" > back = "The
  Merchant Guilds hold the market …"; Town Mayor, V dp-city-32 Council of Syndics the same; the line byte for byte. In my
  copies (`tools/freshcopy.test.js.txt`, `results/freshcopy.jsonl`): 46 of the walk's 61 powers fail "The Iron Hand" and "The
  Hand" (copy), the line 0 (its 7 record failures are tension labels the tip cures). "Wardens / Scouts", "Sable Court
  (Exiles)": 61 of 61 clean; "Zyx Quorum", "Iron Hand": 57 of 61 (the 4 are F2's said form).
- 124e-19 EMULATED (`tools/g19table.test.js.txt`, `results/g19table.jsonl`): the tip's own arms (built verbatim from
  `substituteCore`), the token rule, the lower-case form and 124e-17's derived id, over record and copy at the door. On the
  walk's 61 powers: every act of the walks refused at the born door but N, X (fresh), PerL (a person's name lower-cased),
  "Crown" (55 of 61), "Watch" (2 of 61) and T on 3 powers ("The Military/Guard" x2, "The Third Bloc (Neutrals)": no arm hits).
  The PUT-BACK to the born name refused on 35 of 61 (the simulation trace "As the governing power, Town Mayor inherits …", the
  economy's lower-case house names "merchant guilds (3-8)", the descs' "religious authorities").
- The walk's failing chains against it (`ana-g19.py`; 108,309 failing nodes at 06:10): RESIDUAL (no act it refuses) =
  F2's said form (3 powers x 10 put-backs, copy), T on soak1k-268 "Monster Hunters / Adventurers" (68 nodes, copy: its said
  form "Monster Hunters" written at a head comes back "The Monster Hunters"), F4's lower-case token shown words (soak1k-268
  "Craft Guilds": "the craft guilds" token moved and shown "zyx quorum"), the named plural possessive (V dp-city-32).
- ANYTHING BORN (`tools/bornarms.test.js.txt`, `results/bornarms.jsonl.gz`, `results/bornarms-summary.txt`): every power of
  every birth of C and V (1,800 towns, 6,678 powers), record. (a) the born name's arms (every arm of the tip's cascade) hit
  inside another entity's NAME: 116 powers, every one a house's exact name (the builder's 116: complete, the said and article
  arms add none); only case-folded: 1,096 (houses). (b) a fresh rename moves another entity's NAME FIELD: 0 of 6,678. (c) a
  fresh rename and back, record byte for byte (the stored kind aside): 6,678 of 6,678. (d) a literal 124e-19 at the put-back
  door refuses 2,186 of 6,678 (first hit: the simulation trace's reason 1,923, the house's name 116, the trace's downstream
  target 96, the criminal institutions 42, the income sources 9).

## 06:25 to 07:05 UTC: the walk's end, the first reader's tools, the bytes
- THE WALK, ended 07:01 UTC (`results/walk-final.txt`, `results/walk-g19.txt`): 55 powers (25 of the builder's seven towns,
  every power that has another beside it; C dp-thorp-24 holds one; 30 more: C 12, V 8, soak 10), 253,640 nodes, 64,410 refused
  acts (every one with the record unmoved), 9,165 clean. Fresh-only put-backs failing: 4 powers x 10, all F2's (copy). Fresh
  mid-chain: the named possessive (V dp-city-32, V dp-city-87 "Council of Syndics", record and copy) and F5's lower-case tokens
  (C dp-town-33, soak1k-268 "Craft Guilds"; V dp-metropolis-9 "Craft Guilds"; C dp-town-15 "Merchant Guilds"). The record worse
  than the line: 18 nodes, all mixed chains mid-chain. Against 124e-19 emulated: 148 of 227,043 failing nodes left open.
- The first reader's tools (its record e45c71719), subsets: `u3` plants, every 15th birth (120 towns): F4 unchanged (re-deal
  46 tip / 23 line); a rename to a name another power holds now refused (two rows one name 0, the line 80). `u1` through the
  store, every 30th birth (60 towns, 220 powers, 16 shapes, 3,667 renames a tree): F1 cured (record moved, copy not: 0); F2's
  class stands and reaches the copy (V dp-city-90 "Military/Guard II" and back: 16 record leaves both trees, the copy now the
  same); "the P" keeps its "the" in the daily life 192 of 220 (the line 0); own name in lower case: copy 7, daily life 28 new.
  `u1dom` every 15th birth (452 powers): F7 cured (the person shape tip = line, 452 of 452).
- Builds (exit 0 each) and first paint: line 1,211,785 raw; pre-guard 1,212,142; tip 1,212,437 (+652 raw, +260 gzip, +336
  Brotli; the guard +295 raw, all in `assets/index`). `CLOSURE_BUDGET_BYTES` 1_175_492 on all three. Typechecks at the tip:
  ratchet 167/167, domain strict 1113/1113, exit 0 each. The line's first build was killed by the kernel for memory (exit 137)
  at 06:22 while the walk ran; re-run at 06:56 alone with the walk's tail.

## After the FINAL (sent 07:4x UTC on da7d2e0d20)
- 07:54 UTC the line's tests/lint ended (`results/gates/lint-base.*`): 237 files, 4 tests red of 3,462, the same four known
  reds as the tip's (proseComposed.walker A0b, proseCorpusBytes RAW and GZIP, siteCoherenceRatchet C1), their assertion
  messages identical to the tip's line for line. Tip = line on tests/lint. (The FINAL, as sent, says this run was not read.)

## THE ADDENDUM on a3fce7863 (asked 09:03 UTC; `ADDENDUM-READER-124E-2.md`)
- 09:03 the builder's one tip fetched (a3fce78636, the delta from 3e0d0a95d: 27 commits, 87 files; `src/domain/powerNameMatch.js`
  new, `powerNameHeld.js` the door re-stated); its account read (`TIP-124e.md`, the table answering FINAL 2); the chair's 124e-22
  read in its handoff ("FOR THE OWNER: the forward rename is exact; only a put-back from a 'The'-opening name is touched").
- 09:07 THE CUT RULE'S EXAMPLE, CONFIRMED through the real store at the tip and the line (`results/addendum/store-label.txt`): a
  copy writing a short-form power's label after an article ("The Military/Guard resents …"), renamed "Zyx Quorum" and back:
  "The Guard resents …" at the tip, byte for byte at the line; no act refused. Reach (every 3rd birth, my copies): 225 of 259.
- The walk at the tip (22 letters; the door given the copy), 13 powers to the end before the time ran out; every failing node
  replayed and classed: after a "The"-opening name 5,398, the bare form 68, the possessive 1,332, outside 0.
- The machine was overloaded at 09:10 to 09:30 (the walk's four workers, the lint, births, the pool, replays): the kernel killed
  workers four times (a pool run, lint workers); the pool re-run, the lint re-run alone at 09:45.
- 10:08 UTC the chair's RULING 124e-25 (read 10:08): 124e-22 (ii) covers a put-back from ANY name (one mechanism: a short-form
  power's two names for one text position after an article); the owner's limit re-worded ("After a power that has a short form
  ('the Guard' for 'Military/Guard') is renamed and then renamed back, narrative that named it may come back under the other of its
  two names, and a sentence may gain or lose the word 'The' before it."). By this seat's own stated crux the word on a3fce7863 is
  recorded STANDS WITH NAMED LIMITS. NO OBJECTION SENT: the class is my FINAL 2's own F2 (b) (644 of 728), named in the builder's
  table; my walk found no "The" gained or lost after plain names for any power without a short form (0 such nodes). The seat is done.

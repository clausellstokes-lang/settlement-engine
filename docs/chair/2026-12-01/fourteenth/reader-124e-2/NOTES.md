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

# The chair's tools for the end of the join

Both only write files; every commit is made by hand. Run the first with `python3 -I`.

- `sign.py <tree> <step>`: the three signatures (AB-24 points 16, 20, 21), step 0 to 4, a commit after each. It needs `second.json` beside
  it: what `probe.test.js` writes on c9cd959862 (put the file into tests/lint there and run it with PROBE_OUT set). After step 1 it prints
  the lines left: they must be exactly the 19 hook lines of `npcData.js :: NPC_FACTION_LOYALTY`. Step 3 calls the counter, which ends with
  2 because it refuses the three declared rows: expected.
- `eachrow.mjs <tree> <list> [write]`: turns a table test into one test that walks every row and names each row that fails. Copy
  `everyRow.js` and `everyRow.test.js` into tests/helpers first. `final.txt` is the list (161 files, 290 calls); `slow.txt` names the 11
  files left as they are, whose single test would run near its limit of 20 seconds.
- `onecold.mjs <tree> <size|heavy:size> <seed> <force-all json>`: the time of loading the forge and of one forge in a fresh process, as
  the server's handler does it, from the tree's built engine bundle.
- `seal.mjs <public.pem> <file in> <file out>`: closes a file for the chair alone, with `chair-public.pem`. For the figures of the samples.

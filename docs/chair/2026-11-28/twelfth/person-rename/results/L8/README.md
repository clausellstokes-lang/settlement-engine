# L8, THE LINE's OWN FAULT (for point 124e, the power-rename lane): a POWER's rename DOUBLES a new name that holds the old one

Measured by PERSON-RENAME 2 (point 124d) at 11:10 UTC on 2026-11-30, at 387d7923b's src. On b340f50a0, the first 200 towns of each plan give identical rows, so this is the line's fault.

- **The probe:** `k12s1-line.test.js.txt`. Copy it to `tests/domain/` and run it with `OUT=<file>` (and `FROM`/`TO` for a slice). It runs over plan-C and plan-V (`docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/`).
  - Each town is renamed to "Old X" and "X Reach" (`townRename.js :: renameTownInRecord`).
  - Each power is renamed to "Old X" and "X Reformed" (`factionRename.js :: applyFactionRenameToSettlement`).
  - Each rename is judged against the same rename to a neutral name ("Quillmarsh"; "The Quill Compact"), with that name swapped textually for the new one.
- **Rows:** `line.jsonl.gz`. The summary is `line-town-power-summary.txt`; the base control is `line-base-control.txt`.

**Results:**
- The town's rename: 0 wrong (C 1,800 renames, V 1,800).
- A power's rename:
  - C: 6,268 of 6,940 renames wrong, 55,392 leaves, in 742 towns;
  - V: 5,668 of 6,416 renames wrong, 54,786 leaves, in 737 towns.
  - Examples: "The Elder Council carries out what the Old Old Occupation Authority decides."; "The Household Council Reformed Reformed keeps the seat".
- The town's rename back is never byte for byte, by design: the owner's mark and the config's customName stay. This probe's "back" column is not a fault for towns.

**The cause, as read (PLAUSIBLE, not executed apart):** `factionRename.js :: substituteName` runs three passes in sequence: the article form "the X", the full name, the prose form. The full-name pass then finds the old name inside what the article pass wrote. It is the class point 124d cured for a person (K12-S1: one pass, with what a step writes masked from later steps, in `townRename.js :: rewrite`).

# THE CUT LINE AND THE ARCHITECTURE: A PROPOSAL FOR THE OWNER TO MARK UP (the twelfth chair, 02:05 UTC on 2026-11-29; nothing here is a ruling until he says so)

## 0. THE OWNER's WORDS SINCE THIS WAS WRITTEN (they rule; where a section below says otherwise, this section stands)
**THE ORDER OF THE WORK NOT YET STARTED, THE OWNER, VERBATIM, 03:33 UTC on 2026-11-29 (in the chair's session):** "For the following make sure they
are in the following order as they appear: Point 125 (more lines in thin pools): I proposed moving it after release; that needs
your word. Ids for houses and powers: a design seat starts when lane 5's list is in; a reader judges the design before any build.
Cold read of 20 towns. Share veil rebuild: last before release. Shared data is built from a list of allowed fields instead of by
removing things." (He quotes the chair's own four lines back, re-ordered.)
**SO:** 1. POINT 125 (IN THIS RELEASE, FIRST: section 2's proposal to move it out is DROPPED). 2. THE IDS (W-10 as amended: opaque
ids). 3. COLD-READ-20 (now BEFORE the share veil: it reads shared pages as they stand before the rebuild; the rebuild has its own
reader). 4. THE SHARE VEIL REBUILD, LAST. The lanes already running (the leak's cure, the survey, the voices, 124b, 124c) are not
re-ordered by this.
**A PRINCIPLE, THE OWNER, about 03:22 UTC on 2026-11-29:** "I think this is fine … This example if we base it that the surveyor
doesn't know yet.": A SHARED PAGE SPEAKS AS THE SURVEYOR, WHO KNOWS ONLY WHAT IS NOT HIDDEN (a claim of absence on a reader's page
is right; the two pages may differ by design; a shared page that contradicts ITSELF is still a fault).
**A SECOND PRINCIPLE, THE OWNER, VERBATIM, 06:24 UTC on 2026-11-29 (answering the chair's remark that a dossier "has little through-line"):** "Why do
you assume that a place has to have a throughline? It needs to be coherent but it is most likely an accidental coherency of many
different things?" RECORDED AS: A PLACE NEEDS NO THROUGH-LINE. IT NEEDS TO BE COHERENT, AND ITS COHERENCE IS THE ACCIDENTAL FIT OF
MANY DIFFERENT THINGS: nothing on a page contradicts anything else on it, and what is causally tied agrees; everything else is
free to be unrelated. THE CHAIR's criticism and its suggestion of a lead ("the three things that matter") ARE WITHDRAWN. EVERY
READER JUDGES BY THIS (the cold read among them): no reader asks a town for a theme; a reader asks whether two sentences on one
page can both be true.
**ADDED BY THE CHAIR TO SECTION 1 SINCE (his to strike):** "THE INSTRUMENT LIVES" (K9): the observed-shape corpus's producer 2 never
lived its records and its save shape holds 5 keys where a product row holds 15 and 29; its own unit after 124c. **TAKEN OUT:** K7
(a house's kind by its name: the product has no house rename; a guard pins the door shut). **THE LEAK's STOP RULE:** patch 6 is the
last patch that adds a cure.

**WHY A CUT LINE.** Between 22:00 UTC on 2026-11-28 and this hour the independent readers added about twenty units and two were
withdrawn. Each addition was a true fault. But "before the release" grows faster than it lands, and four of the new items are the
share veil's ground. Without a line, the release has no end.

## 1. WHAT MUST BE TRUE TO RELEASE (in, in this order of landing)
1. **THE SERVED RECORD's LEAKS, CURED IN PRODUCTION FIRST** (`ledger-leak/RULING-LEDGER-LEAK.md`): a DM's secrets from a stale
   DM-wide snapshot (LL-6); the edit ledgers (LL-1 to LL-4); the second homes that still serve an original (LL-5); a hidden
   house's name in the economy chains (LL-7). ITS OWN READER MUST SAY "stands". HIS HAND: the merge, the deploy, migration 204, a
   count of stored rows. BLOCKED TODAY: the cure is on no branch (two permission refusals stand).
2. **POINT 124b** (a power's stored kind, K3) and **124c** (the rename's tail: K5, K6, K2-10, K2-11, K2-12, K7), each with its
   reader.
3. **THE SURVEY's FIRST HALF** (it fills the economy slots point 122 left empty, a release blocker by name), with S-D-Y1-e, Y2-b,
   Y2-c (1), S-E-1-b, S-E-3-a, its join and its reader's delta.
4. **THE VOICES** (E28): "IMPORT?", a fresh reader, the gap lines from a writer (V-6-a), the owner's 60-quote sample.
5. **AN ID FOR EVERY HOUSE AND POWER AT BIRTH** (W-10, decided on his deferral): measure, a ruling reader, the build. It moves born
   records once; after the release it would be a migration of every saved town.
6. **THE SHARE VEIL, AS ONE PIECE OF WORK INSTEAD OF A LIST OF HOLES:** THE SERVED RECORD IS BUILT BY ALLOW-LIST (section 3, A).
   It takes in: VEIL-56 as paused; the stamp's door rule (469 payloads); the player World Book naming veiled houses; a share
   stamped before a rename; K4; the line's own copy of the leak's cure (migration 213 after a renumber, or at its own head).
7. **COLD-READ-20** and the short rest of the prerelease list.
8. **HIS SIGNINGS AND VETOES** (section 4), then his merge of pull request #75 and his deploy.

## 2. WHAT IS NAMED HONESTLY AND FOLLOWS THE RELEASE (out, each with its reason)
- **POINT 125, "RANGE"** (more lines in thin pools). Since points 120 and 121 a line added to a pool re-deals no saved town, so it
  costs nothing to land it after. (E27 ruled it "for this release, his to veto": this proposes the veto.)
- **ONE HOME PER ENTITY** and **STORED LINES AS AN ID PLUS SLOTS** (section 3, B and D): right, large, and safe to do later once ids
  exist and the served record is built by allow-list.
- **A RUINED HOUSE ON THE INSTITUTIONS TAB** (a measure first; played worlds only).
- **THE HOOK's EMPTY PUSH** (tooling).
- **MOVING THE VEIL's ADDRESSES AND THE DOOR ID ONTO THE NEW IDS**, unless item 6's measure shows it is cheap inside the allow-list.

## 3. THE ARCHITECTURE, FROM WHAT THE CHAIR READ (the share projection, the rename, the voices' planner, the print gates; not the whole codebase)
STRONG: a line declares what it needs and ONE door answers; cures at view time reach saved towns without touching a record; two
fixed corpora and the registers make "nothing else moved" a measured claim; the independent readers.
FOUR WEAKNESSES BEHIND MOST OF THE NIGHT's FAULTS:
- **A. THE SERVED RECORD IS MADE BY STRIPPING THE OWNER's RECORD** (an allow-list at the top, a deny-list below, written twice: in
  the client and in SQL). Anything new travels unless someone remembers it: the edit ledgers, the house copies, the stamp's
  sentences, a stale DM snapshot. PROPOSED, BEFORE THE RELEASE (item 6): the served record is BUILT from a named list of fields per
  entity kind; a field not named does not travel; ONE definition generates the client's projection and the SQL's.
- **B. THE SAME ENTITY IS STORED IN TWO HOMES** (a house in the roster and under defence; a person in the people and under their
  power), one object at birth and two after any save: an edit reaches one. (S-A-5, S-E-5, LL-5.) PROPOSED, AFTER: one home, the
  others hold an id.
- **C. NAMES SERVE AS IDENTITY** (powers and houses have no id; keys, joins and even kinds are read from names). (Point 124b, K7,
  K8, K4.) DECIDED: ids at birth, in this release (W-10).
- **D. SENTENCES ARE STORED AS TEXT AT BIRTH AND MATCHED BY THEIR WORDS LATER** to re-answer them; a DM's edit can look like a
  generated line. (S-D-Y1-e.) PROPOSED, AFTER: a stored line is its id and its slots.
NO REWRITE IS PROPOSED.

## 4. WHAT WAITS ON HIS HAND AT THE RELEASE (kept current in the handoff)
SIGNINGS: the goldens and reference records (with the ids' re-record); the size budgets (point 124's first paint +2,843 /
+1,163 / +1,068; 124b's +2,311 / +881 / +606; the voices' `voices-lines` chunk 134,796 B); the projection's variant count (3,191
with TABLE's, plus the survey's new line); the tuning values (the voices' tab cap of 3, one quote a person); the soak's two red
faith tests (K1b-4). VETOES: the safety sentences and their twins; WEALTHY v4 and v5; `deep reserves`; the writers' voices lines;
the liar's rate (C 314, V 243 of 900); the tier before the variety of tempers; the two "a stranger" re-wordings; "{settlement} is
still a safe place by any fair count, …"; "With the faith in dispute, …"; K-REG-2's re-record; point 125's place (section 2).

## 5. WHAT THE CHAIR CANNOT PROMISE
A date. At tonight's pace items 1 to 5 are days, not weeks; item 6 is the largest unknown and gets a measure before an estimate.

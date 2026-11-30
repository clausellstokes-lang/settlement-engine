# COLD-READ PILOT: what the sheet got right and wrong, and what the 20-town sheet should change (05:02 UTC on 2026-11-30)

The pilot tested the instrument as much as the towns. One reader scored 5 towns × 3 lenses × 6 bars, and the instrument was built for this run (`tools/`). Each judgment below says what the pilot saw that supports it. Proposals for the 20-town read are marked **PROPOSE**; they are the chair's to accept or change.

## Bar by bar

**Bar 1, findability: WORKED, once "time" became "taps".**
- The eight questions are a good set: every one was answerable and they spread across tabs. But "about 30 s" is **unscorable** for a machine reader, and two human readers would not agree on it. Taps from a stated start are exact: the walk stamps every line.
- Three gaps made the bar vague:
  1. **The start state is unstated.** The landing (Summary › Overview) and the session card give different answers, and the session card is one tap away.
  2. **"Answered" is undefined.** "Food SecurityPressured" is a grade, not an answer to "what is scarce" (stone and timber, two taps on).
  3. **Scale is invisible to taps.** D's Plot Hooks is 1 tap away but holds 60 named hooks.
- **The lenses add little here.** The questions do not change by lens; only the depth of answer each lens needs does.
- **PROPOSE:** score taps from the landing AND from the session card. Count an answer only when it is concrete (a name, a good, a place), not a grade. Add a "list length at the answer" column. Replace per-lens findability with one score plus a per-lens sufficiency note.

**Bar 2, sameness: PARTLY SCORABLE; the design of the sample defeats (b).**
- Five towns of five configurations are not "a 10-town window of one configuration", so (b) could not be scored. Even so, the reader's sense of repeats matched SAMENESS-MEASURE 2: slotless plot hooks repeat in 3 of 5 different towns (FINDINGS §D).
- The reader caught a within-town defect the measure counts but does not name: E's Relationships tab reuses four pair-flavour lines for different pairs.
- (d) ("reads the same once names are swapped") needs a reader, and it worked. The name-slotted relationship lines ("# has refused # a small favour for the first time in years.", in 4 of 5 towns) DO read the same, against the chair's reading (ii) that a different name hides a slotted line.
- **PROPOSE:** draw the 20 as **four windows of five towns of ONE configuration each**, so (b) is scored as written. Keep one mixed window for (c). Give the reader `analyze.mjs`'s cross-town list, and ask them to mark which repeats they would notice at the table.

**Bar 3, specific and neutral: THE WEAKEST BAR AS WRITTEN.**
- **"Specific to the town" is ambiguous.** Does a name slot count? 8 of the 24 specific lines in B–E were specific only by a name. With them counted, towns score 4–6 of 10. Without them, 3–5. Either way the bar's 8 fails all five towns. So the bar is set above what a table-roller base can reach, or it measures the wrong unit. The chair's own revision (the base is "true, specific, and no embarrassing repeats"; voice is the enhancer's) points the same way.
- **"The pinned list" does not exist.** No list of bookkeeping phrases is pinned in the repository. The pilot used a working list (`tools/analyze.mjs :: BOOK`, then read by hand). On every players' page it still found 7–8 such phrases, e.g. the War tab's "From here you raise <town>'s troops…".
- **"0 of 10 that assume a genre" caught almost nothing in a sample of ten.** The genre leaks are rare lines (the dragon, the adventurers' guilds, "the players arrive…"). A random ten misses them, and a scan finds them.
- **PROPOSE:**
  - Write and pin the bookkeeping list before the 20-town read (start from the seven phrase families in FINDINGS A5).
  - Split "specific" into own-fact and name-slot, and score both.
  - Fix the sample rule (`tools/sample.mjs`, deterministic).
  - Move "assumes a genre" from the sample to a whole-page scan with a reader's verdict on each hit.

**Bar 4, contradictions: WORKED BEST, but only with a machine beside the reader.**
- The most important find, the players' page grading Foundations differently from the DM's page in 3 of 5 towns, is **invisible to a reader of one page**. It surfaced only from a mechanical owner-vs-players diff.
- The same goes for **absence**: the custom rite missing from 4 of 5 surfaces needs a grep, not a read.
- The "two consecutive rounds with no new find" stop rule is sound but expensive. Every town gave a new find in round one.
- **PROPOSE:** make the owner-vs-players diff and the per-surface presence check part of the instrument (both are in `tools/analyze.mjs`). Score contradictions in three columns, as the brief asked: players' page, owner's page, against settings. Mark each CONFIRMED or PLAUSIBLE.

**Bar 5, material not plot: WORKED, but its threshold is too easy at the NPC level and its neutrality clause needed its own count.**
- **"A person, a want and an obstacle" is met by nearly every NPC card.** Each prints a "Wants" and a "Constraint", so the bar passes trivially if a "tension" can be any NPC. Read at the level of the town's printed tensions (the landing's "Tensions & Conflicts" and the crisis), A has one tension and the town-level tensions of C and E name nobody.
- **The owner's own rule (material, never plot) needed a count of its own.** Four of five towns print lines that place the party: "The players arrive as this decision is being forced.", "…approached the players for support…", "…the players have already met them". The bar says "nothing assumes party size, level, class or game system". It does not say "nothing assumes the party is there". That is the leak the pilot found.
- **PROPOSE:** count tensions at the town level (the tensions panel plus the crisis), not per NPC. Require the link between two tensions to be **printed**, not assembled by the DM (A's Sigyn, the depleted woodland and the "Sacred wood" export sit on three tabs). Add "lines that place the party" with a target of zero.

**Bar 6, phone: NOT SCORED.** A cold read in jsdom has no device and no network. **PROPOSE:** leave it to CI's mobile profile and drop it from the reader's sheet.

**Bar 7, settings respected: WORKED, once each setting had its own check.**
- **Themes:** one scan over the product's own governed patterns (`generationContentProfile.js :: TOPIC_PATTERNS`) gave a clean, defensible 0 for all five, heroic included.
- **Culture:** the failure (Christian-European worship and English civic titles in 4 of 5 cultures) took a vocabulary count, then the culture control's own promise ("…worship…") to judge it.
- **Custom content:** needed a presence count per surface.
- **Magic:** "no magic" needs a word scan, and a reader to judge hits like "Ritual components".
- The bar's "zero lines" is right. The grid is the useful part.
- **PROPOSE:** a settings checklist per configuration cell:
  - magic: a word list, with reader verdicts;
  - theme: the product's own patterns;
  - culture: a list of the culture's expected and foreign titles for worship and civic life;
  - custom content: present on each surface, and consistent with the DM's words (the rite's date contradicted its own epithet);
  - crisis and threat: they lead the landing.

**Bar 8, safe to omit or edit: NOT SCORED.** A cold read edits nothing. **PROPOSE:** keep it out of the cold read. It is a scripted test (points 124/124c/124d), not a reading.

## The lenses

One reader through three lenses did not find different things. The same contradictions and repeats surfaced under each lens. What the lens changed was **weight**:
- the sandbox DM cares whether the session card alone runs the night;
- the planned-campaign DM cares whether the town fights their campaign (the party-placing lines, the dragon, the adventurers' guilds);
- the intrigue table cares whether named people want incompatible things in print (B, C, D strong; A thin).

**PROPOSE:** keep three readers for the 20, but give each lens ONE question of its own instead of re-scoring the same bars:
- **sandbox:** "could you run tonight from the session card alone? What was missing?";
- **planned campaign:** "list every line you would have to strike to drop this into your campaign";
- **intrigue:** "name two people whose printed wants collide".

The shared bars (1, 3, 4, 5, 7, sameness) are scored once per town, by machine where they can be.

## THE THREE MOST IMPORTANT CHANGES FOR THE 20-TOWN SHEET

1. **Put a machine beside the reader.** The owner-vs-players diff, presence of each setting and custom item on every surface, the governed-topic and culture-vocabulary scans, and the cross-town repeat list all go in the instrument (`tools/analyze.mjs` is a working start). The pilot's two biggest finds were invisible to page-reading: Foundations graded differently on the players' page, and the DM's rite on one surface of five.
2. **Make bars 1 and 3 scorable.**
   - Bar 1: taps from two named start states (the landing and the session card), with a concrete answer required. Drop "30 s".
   - Bar 3: pin the bookkeeping list first, split "specific" into own-fact and name-slot, fix the sample rule, and scan the whole page for genre.
   - Bar 3's 8 of 10 fails every town either way, so the owner should know the threshold is the question, not the towns.
3. **Add "lines that place the party" to bar 5 with a target of zero, and count tensions at the town level.** The owner's rule (material, never plot) is the one most directly broken in print: four of five towns tell the DM where the players are or what they have done. The bar's current wording does not catch it.

## What this pilot did not do (so the 20-town read can)

- No browser and no device (no seconds, no phone).
- One reader, not three.
- No edits, renames or deletions.
- No campaign advance (towns read at birth).
- D and E were not read line by line beyond the Summary group, the Crisis tab and the session card. The rest of their pages had the mechanical pass and targeted reads. The 20-town sheet should say how much of each page a reader must read; this pilot's answer is that a metropolis (3,297 printed lines on the owner's page) cannot be read whole by one reader in a sitting.

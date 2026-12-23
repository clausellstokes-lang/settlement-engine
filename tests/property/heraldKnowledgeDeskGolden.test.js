/**
 * heraldKnowledgeDeskGolden.test.js — THE NON-OMNISCIENT HERALD GOLDEN OF THE KNOWLEDGE DESK
 * (FP IN-5, commit 1; J-INF-6, J-INF-7; docs/DESIGN_FP_ARCH_IN.md §2 and §4 IN-5).
 *
 * The `belief_misjudgment` refile is not dark-safe: a Full Simulation realm records beliefs
 * (`infoMode: 'full'`), so the kind's beats reach its Herald, and moving their desk changes what
 * a reachable, already-supported realm shows. The goldens-first discipline: the Herald of such a
 * realm was captured BEFORE the routing table moved (at the clean base 57b52b510, through the
 * signed door, record docs/shift-records/2026-09-24-in5-herald-knowledge-desk.json), and this
 * suite holds it byte-stable AFTER, with the one-time shift recorded as exactly the declared set.
 *
 * Capture/refresh (the door refuses without a signed record naming this surface):
 *   GOLDEN_SHIFT_SIGNED=docs/shift-records/<record>.json UPDATE_GOLDEN=1 npx vitest run tests/property/heraldKnowledgeDeskGolden.test.js
 *
 * @enforced-module src/domain/realm/heraldRouting.js
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { buildHeraldFeed } from '../../src/components/map/heraldFeed.js';
import { EXACT_SECTION, SECTION_OF } from '../../src/domain/realm/heraldRouting.js';
import {
  advanceReaderCampaign,
  composeReaderRegion,
  READER_CORPUS_ROSTER,
} from '../../scripts/review/readerCorpus.mjs';
import { recordGolden } from '../helpers/goldenRecordDoor.js';
import { HERALD_DESK_GOLDEN_ROWS, heraldDeskManifest, heraldDeskProjection } from '../helpers/heraldDeskGolden.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const MANIFEST = join(ROOT, 'tests/fixtures/herald-knowledge-desk-golden.json');
const DEPS = Object.freeze({ READER_CORPUS_ROSTER, composeReaderRegion, advanceReaderCampaign, buildHeraldFeed });

/**
 * THE DECLARED REFILE SET — the one-time shift this golden records. The information program's
 * routed beats re-filed from the interim `war` desk, and `belief_misjudgment` re-filed from
 * faith (J-INF-6). Codepoint-sorted.
 */
const REFILED = Object.freeze(['belief_misjudgment', 'false_accusation', 'lure_sprung', 'plant_took', 'sweep_launched']);

/** @param {string} id @returns {string} the routing kind a wizard-news id names, or '' */
const kindOfNewsId = (id) => (/^wizard_news\.\d+\.([a-z0-9_]+)\./.exec(id) || [])[1] || '';

describe('the knowledge desk — the non-omniscient Herald golden (captured first, byte-stable after)', () => {
  if (process.env.UPDATE_GOLDEN) {
    it('captures the Herald of the Full Simulation realm through the signed door', async () => {
      const projections = [];
      for (const row of HERALD_DESK_GOLDEN_ROWS) projections.push(await heraldDeskProjection(DEPS, row));
      recordGolden({ surface: 'herald-knowledge-desk-golden', path: MANIFEST, produce: () => heraldDeskManifest(projections) });
      expect(projections.length).toBe(HERALD_DESK_GOLDEN_ROWS.length);
    }, 240_000);
    return;
  }

  const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};

  it('the manifest exists and closes at its captured row count', () => {
    expect(existsSync(MANIFEST)).toBe(true);
    // 2 fixed keys + 241 items, captured at the clean base (the enroll record predicted 243).
    // 243 → 366 at the Herald lens U2's pick (FP-31, 2026-09-24): the feed keeps its newest 52 weeks whole and
    // caps only beyond them, so the year-one desk carries the entries the bare 240 cap used to drop.
    // 366 → 367 at the treaty-voice pick (FP-28, 2026-09-24): a peacetime pact's default beat now speaks
    // (wizard_news.39.treaty_default_detected joins the year-one desk).
    // 367 → 400 at the urban band (ODQ §934.86, 2026-09-30; record docs/shift-records/
    // 2026-10-01-urban-band-herald-rows.json): fuller rosters feed the year-one desk 33 more items.
    // 400 → 383 at J33, the Warden's Lodge census (2026-10-01, record docs/shift-records/
    // 2026-10-01-urban-band-warden-census-herald.json): the realm's one lodge town re-deals the year's news.
    // 383 → 379 at PACT-ANSWER U1's pick (FP-42, ODQ §934.89 FP-46, 2026-10-02; record docs/shift-records/
    // 2026-10-02-pact-answer-fp42-herald-desk.json): an unlearned appetite reads neutral, four refused
    // sheets sign as amendments, and the year downstream follows (381 → 377 items).
    // 379 → 377 at PACT-COMPLIANCE U1's pick (FP-44, ODQ §934.89 FP-46, 2026-10-02; record docs/shift-records/
    // 2026-10-02-pact-compliance-u1-strain-band.json, re-derived at the composed point): the pact strain band
    // lifts the realm's one gathering war storm at weeks 41 and 42, so two tempo beats leave (377 → 375 items).
    // 377 → 387 at PACT-COMPLIANCE U2's pick (FPQ-75, ODQ §934.89 FP-46, FP-54, 2026-10-02; record docs/shift-
    // records/2026-10-02-pact-compliance-u2-stream-carry.json, re-derived at the composed point): a stream clause
    // now moves grain between soak-c and soak-d, ten relief beats join and the tempo items re-deal (375 → 385 items).
    // 387 → 475 at FOOD-1 (ODQ §934.104, 2026-11-03; record docs/shift-records/2026-11-03-food-1-one-food-record.json):
    // the Foundations food score reads the balance and the reserves, so the pulse's food pressure re-deals the realm's
    // year and the year-one desk carries 88 more items (385 → 473).
    // 475 → 473 at FOOD-2 (ODQ §934.104, 2026-11-03; record docs/shift-records/2026-11-03-food-2-food-base-numbers.json):
    // the food base numbers read one terrain table and draw the hinterland as supply, so the pulse's food pressure
    // re-deals the year again and the year-one desk carries two fewer items (473 → 471). The misjudgment ids do not move.
    // 473 → 462 at X-46 CAR 1 (THE OWNER'S HISTORICAL BANDS) (ODQ §934.105, RUNG 1 OF THE SOAK LADDER, 2026-11-04; record docs/shift-records/2026-11-04-rung1-01-x46-car-1-bands.json): the step re-deals the realm's year and the year-one desk files
    // 11 fewer items (473 → 462).
    // 462 → 463 at X-46 CAR 2 (LANE X46-2-THRESHOLDS) (ODQ §934.105, RUNG 1 OF THE SOAK LADDER, 2026-11-04; record docs/shift-records/2026-11-04-rung1-02-x46-car-2-thresholds.json): the step re-deals the realm's year and the year-one desk files
    // 1 more items (462 → 463).
    // 463 → 473 at FOOD-EXPORTS (WITH FOOD-4) (ODQ §934.105, RUNG 1 OF THE SOAK LADDER, 2026-11-04; record docs/shift-records/2026-11-04-rung1-07-food-exports.json): the step re-deals the realm's year and the year-one desk files
    // 10 more items (463 → 473).
    // 473 → 475 at T1/T2 (THE DRY RUN §4'S TWO PROPOSALS, ADOPTED BY THE CHAIR) (ODQ §934.105, RUNG 1 OF THE SOAK LADDER, 2026-11-04; record docs/shift-records/2026-11-04-rung1-10-t1-t2-siege-stores.json): the step re-deals the realm's year and the year-one desk files
    // 2 more items (473 → 475).
    // 475 → 395 at X-46 CAR 3 (LANE X46-3-BUDGET) (ODQ §934.105, RUNG 1 OF THE SOAK LADDER, 2026-11-04; record docs/shift-records/2026-11-04-rung1-12-x46-car-3-budget.json): the institution budget re-deals the realm's year and the year-one desk files
    // 80 fewer items (475 → 395).
    // 395 → 400 at PLACE-NOT-TIER (R6, UNITS 1–2) (ODQ §934.105, RUNG 1 OF THE SOAK LADDER, 2026-11-04; record docs/shift-records/2026-11-04-rung1-15-place-not-tier.json): the step re-deals the realm's year and the year-one desk files
    // 5 more items (395 → 400).
    // 400 → 434 at PINS, FIRST STEP (UNITS 1–3 AND THE CHAIR'S ADDENDUM) (ODQ §934.105, RUNG 1 OF THE SOAK LADDER, 2026-11-04; record docs/shift-records/2026-11-04-rung1-17-pins-1-density-exemptions.json): the step re-deals the realm's year and the year-one desk files
    // 34 more items (400 → 434).
    // 434 → 436 at X-46 CAR 3, I7 (ODQ §934.105, RUNG 1 OF THE SOAK LADDER, 2026-11-04; record docs/shift-records/2026-11-04-rung1-19-x46-car-3-i7-realised.json): the step re-deals the realm's year and the year-one desk files
    // 2 more items (434 → 436).
    // 436 → 434 at F6 BUDGET-FLOOR (UNITS 1–4) (ODQ §934.105, RUNG 1 OF THE SOAK LADDER, 2026-11-04; record docs/shift-records/2026-11-04-rung1-22-f6-budget-floor.json): the step re-deals the realm's year and the year-one desk files
    // 2 fewer items (436 → 434).
    // 434 → 435 at F1 DEFENCE-WORDS, FIRST STEP (UNITS 1–5) (ODQ §934.105, RUNG 1 OF THE SOAK LADDER, 2026-11-04; record docs/shift-records/2026-11-04-rung1-23-f1-defence-words.json): the step re-deals the realm's year and the year-one desk files
    // 1 more items (434 → 435).
    // 435 → 479 at RECORD 1, PEOPLE-1 CAST (ODQ §934.105, THE PEOPLE CAR’S LANDING, 2026-11-07; record docs/shift-records/2026-11-07-people-1-cast.json): the cast re-deals the wizard news over the year: one face per face-bearing house replaces the faction rungs' NPCs (222 items added, 178 removed, 2 moved)
    // 44 more items (435 → 479).
    // 479 → 478 at RECORD 2, PEOPLE-2 CAST-DERIVED (ODQ §934.105, THE PEOPLE CAR’S LANDING, 2026-11-07; record docs/shift-records/2026-11-07-people-2-cast-derived.json): the crisis cast re-deals the wizard news over the year (9 items added, 10 removed, 2 moved)
    // 1 fewer items (479 → 478).
    // 478 → 470 at RECORD 5B, PEOPLE-5B EDIT (ODQ §934.105, THE PEOPLE CAR’S LANDING, 2026-11-07; record docs/shift-records/2026-11-07-people-5b-edit.json): the v2 record re-deals the wizard news over the year (10 items added, 18 removed, 2 moved)
    // 8 fewer items (478 → 470).
    // 470 → 434 at MERGE-CAR RECORD A, THE RUNG-2 LANDING'S MERGE (ODQ §934.105, THE INTEGRATION LANDING, MERGE-CAR, 2026-11-08; record docs/shift-records/2026-11-08-merge-car-a-rung2-composition.json): the pool census composed (the rung-2 landing's merge 10b8f09b4) re-deals the year's news over the car's cast; 470 -> 434 keys against the carried car bytes (435 -> 434 against record 0b's post-state)
    // 36 fewer items (470 → 434).
    // 434 → 470 at MERGE-CAR RECORD B, THE PEOPLE CAR'S MERGE (ODQ §934.105, THE INTEGRATION LANDING, MERGE-CAR, 2026-11-08; record docs/shift-records/2026-11-08-merge-car-b-people-car-composition.json): one face per institution re-casts the year's news over the pool census; 434 -> 470 keys against record A's post-state
    // 36 more items (434 → 470).
    // 470 → 475 at MERGE-WAVE RECORD 8, THE FIX-PUBLIC-VEIL MERGE (ODQ §934.105, THE WAVE, MERGE-WAVE, 2026-11-08; record docs/shift-records/2026-11-08-merge-wave-8-public-veil.json): a veiled face's opaque id re-deals its keyed forks, which re-deals the year's news; 470 -> 475 keys against record 7's post-state (39 items added, 34 removed, 2 moved)
    // 5 more items (470 → 475).
    // 475 → 450 at MERGE-TRAIN RECORD 1, THE ALLEGIANCE-CAR1 MERGE (ODQ §934.105, THE TRAIN, MERGE-TRAIN, 2026-11-09; record docs/shift-records/2026-11-09-merge-train-1-car1.json): the hidden allegiance re-writes the agents' goals and ties (5902f1a4a, 475 -> 443 on its lane) and J-19 lights the pulse's knowledge desk (d131ab158, 443 -> 450); 2 moved, +131/-156 keys against the wave's final post-state.
    // 25 fewer items (475 → 450).
    // 450 → 448 at MERGE-TRAIN RECORD 2, THE ALLEGIANCE-CAR2 MERGE OVER THE INTEGRATION BRANCH (ODQ §934.105, THE TRAIN, MERGE-TRAIN, 2026-11-09; record docs/shift-records/2026-11-09-merge-train-2-car2.json): the guild's push re-deals two agents' goals (bbb1a4abc, 450 -> 448 on its lane); 2 moved, +0/-2 keys against record 1's post-state.
    // 2 fewer items (450 → 448).
    // 448 → 441 at MERGE-TRAIN RECORD 3, THE ALLEGIANCE-CAR3 MERGE OVER THE INTEGRATION BRANCH (ODQ §934.105, THE TRAIN, MERGE-TRAIN, 2026-11-09; record docs/shift-records/2026-11-09-merge-train-3-car3.json): car 3's organizedCrime 0.05 re-deals the agents and the year's news (e9070d614, 450 -> 443 on its lane); 2 moved, +45/-52 keys against record 2's post-state.
    // 7 fewer items (448 → 441).
    // 441 → 442 at STYLE-2-MERGE RECORD 24b, THE SW-8 RENAME-POWERS MERGE'S HERALD ACT (ODQ §934.105, the chair's ruling of
    // 2026-11-10 00:4x; record docs/shift-records/2026-11-10-style-2-merge-24b-sw8-herald.json): SW-8 C1's minted-name id
    // cascade re-deals the fresh campaign — one item more on rr-fresh-full|1 (439 → 440), 5 section rows gone, 6 new.
    // 442 → 446 at STYLE-2-MERGE RECORD 38, THE HERALD GOLDEN OF POINT 36 SIGNED AT THE RESIDUE MERGE (ODQ §934.105, the chair's ruling
    // of 2026-11-10; record docs/shift-records/2026-11-11-style-2-merge-38-residue-herald.json): the pulse reads a person's powers by
    // membership (GREEN-TIP ae6693ccb, PULSE-SITES 0db374102); four more items on rr-fresh-full|1 (440 → 444).
    // 446 → 440 at STYLE-2-MERGE RECORD 46, THE COHERENCE-POWERS MERGE (ODQ §934.105; record
    // docs/shift-records/2026-11-13-style-2-merge-46-coherence-powers.json): the dual hat re-deals the fresh campaign's cast, so
    // its simulated year's news is re-dealt — on rr-fresh-full|1 99 section rows leave and 93 arrive (itemCount moves with them).
    // 440 → 446 at STYLE-2-MERGE RECORD 47, THE COHERENCE-AGREE MERGE (ODQ §934.105; record
    // docs/shift-records/2026-11-13-style-2-merge-47-coherence-agree.json): the fresh campaign's simulated year reads the moved
    // defence, power and food figures, so its news is re-dealt — on rr-fresh-full|1 29 section rows leave and 35 arrive (itemCount 438 → 444).
    // 446 → 475 at THE CLOSE OF THE TAIL ROUND (TAIL-CLOSE-DOORS-3; the owner's word of 2026-11-15 06:00 UTC, ODQ §934.105; record
    // docs/shift-records/2026-11-15-the-close-of-the-tail-round.json): the round's declared moves re-deal the fresh campaign's cast
    // and figures, so its simulated year's news is re-dealt — on rr-fresh-full|1 65 section rows leave and 94 arrive (itemCount 444 → 473).
    // 475 → 475 at THE CLOSE OF THE ROUNDS BAR5 TO BAR8 (CLOSE-DOORS-2; the owner's word of 2026-11-18 03:03:46 UTC, ODQ §934.105; record
    // docs/shift-records/2026-11-18-the-close-of-the-rounds-bar5-to-bar8.json, the chair's ruling CL7, the cause named first): green at 6c117344f,
    // first red at JOIN-17 point 21 (BIRTH-1, edb5cae92): the realm pulse's resource role reads the town's import list
    // (tierResourceDynamics.resourceEconomicRole) and BIRTH-1's declared economicState.primaryImports makes soak-a import its hunting
    // grounds' good, so one beat's reason reads "export and import" and the year re-deals one pulse beat (one section row out, one in;
    // itemCount 473 unmoved). The content sha re-recorded through the door at the doors' branch over Part 1's final tip 0af60594a.
    // 475 → 372 at THE WHOLE COPY OF 2026-12-22 (DIAL 1; the owner's word of 2026-12-20 19:28:49 UTC, ODQ §934.105; record
    // docs/shift-records/2026-12-22-the-whole-copy-herald-knowledge-desk-golden.json): the realm's towns are born with the whole
    // copy's causes, so the year's news is re-dealt: 319 section rows leave, 216 arrive (itemCount 473 → 370).
    // 372 → 374 at THE SECOND RECORDING OF 2026-12-23 (DIAL 5; the owner's word of 2026-12-20 19:28:49 UTC, ODQ §934.105; record
    // docs/shift-records/2026-12-23-the-second-recording-herald-knowledge-desk-golden.json): the stored towns move by the record's
    // causes, so the year's news is re-dealt: 183 section rows leave, 185 arrive (itemCount 370 → 372).
    expect(Object.keys(manifest)).toHaveLength(374);
  });

  it('the declared refile set is exactly the knowledge desk the routing table carries', () => {
    // The desk routes EXACTLY the kinds the design names, and every one of them by an exact row.
    const knowledge = Object.keys(EXACT_SECTION).filter((k) => EXACT_SECTION[k] === 'knowledge').sort();
    expect(knowledge.filter((k) => REFILED.includes(k))).toEqual([...REFILED]);
    for (const kind of REFILED) expect(SECTION_OF(kind)).toBe('knowledge');
  });

  it('THE REFILE MOVES NO CONTENT BYTE, AND EXACTLY THE DECLARED ITEMS CHANGE DESK', async () => {
    for (const row of HERALD_DESK_GOLDEN_ROWS) {
      const live = await heraldDeskProjection(DEPS, row);
      // BYTE-STABLE: every item's content except its desk, and the closure count.
      expect(live.contentSha256).toBe(manifest[`${live.key}|contentSha256`]);
      expect(live.itemCount).toBe(manifest[`${live.key}|itemCount`]);
      const moved = [];
      const drifted = [];
      for (const [id, section] of Object.entries(live.sections)) {
        const captured = manifest[`${live.key}|section|${id}`];
        if (captured === undefined) { drifted.push(`${id}: not in the golden`); continue; }
        if (section === captured) continue;
        if (REFILED.includes(kindOfNewsId(id)) && section === 'knowledge') moved.push(`${id}: ${captured} -> ${section}`);
        else drifted.push(`${id}: ${captured} -> ${section}`);
      }
      // anchored: a desk that moved outside the declared set is a routing change nobody declared
      expect(drifted).toEqual([]);
      // THE ONE-TIME SHIFT, RECORDED at IN-5's landing (6cf6920d4): the realm's two misjudgment
      // beats, faith to knowledge, proven against a golden captured BEFORE the refile. RE-SCOPED at
      // LIT-1b's pick (FP-33, the FP chair, 2026-09-24): the lit belief chain re-deals the year-one
      // news (the beats now mint at ids 24 and 36, soak-a -> soak-c), and the golden was
      // re-recorded through the signed door at the lit tree, so it holds the post-refile desks and
      // nothing moves against it. The declared set is asserted directly instead: the realm's
      // misjudgment beats are exactly these two, and every one sits on the knowledge desk in the
      // golden and live. The other refiled kinds still mint nothing here.
      expect(moved).toEqual([]);
      const misjudged = Object.keys(live.sections).filter((id) => kindOfNewsId(id) === 'belief_misjudgment').sort();
      // Under the year window (the Herald lens U2, FP-31) the desk keeps every misjudgment beat of the year:
      // Re-dealt at the urban band's re-record (2026-09-30): the same-seed shift moves the year's
      // news, so two of the three beats mint at new ids. Still three, still all on knowledge.
      // Re-dealt again at J33 (2026-10-01): one beat mints at a new id. Still three, still all on knowledge.
      // Re-dealt at FOOD-1 (2026-11-03, ODQ §934.104): the food pressure re-deals the year; one beat mints at a new id
      // (soak-d -> soak-b, week 47). Still three, still all on knowledge.
      // Re-dealt at X-46 CAR 1 (THE OWNER'S HISTORICAL BANDS) (ODQ §934.105, RUNG 1 OF THE SOAK LADDER, 2026-11-04; record docs/shift-records/2026-11-04-rung1-01-x46-car-1-bands.json): the step re-deals the year;
      // the year's misjudgment beats are now 4 (10, 4, 47, 49), all on knowledge.
      // Re-dealt at X-46 CAR 3 (LANE X46-3-BUDGET) (ODQ §934.105, RUNG 1 OF THE SOAK LADDER, 2026-11-04; record docs/shift-records/2026-11-04-rung1-12-x46-car-3-budget.json):
      // the institution budget re-deals the year; the year's misjudgment beats are now 2 (4, 45), all on knowledge.
      // Re-dealt at PINS, FIRST STEP (UNITS 1–3 AND THE CHAIR'S ADDENDUM) (ODQ §934.105, RUNG 1 OF THE SOAK LADDER, 2026-11-04; record docs/shift-records/2026-11-04-rung1-17-pins-1-density-exemptions.json):
      // the step re-deals the year; the year's misjudgment beats are now 3 (4, 42, 49), all on knowledge.
      // Re-dealt at F1 DEFENCE-WORDS, FIRST STEP (UNITS 1–5) (ODQ §934.105, RUNG 1 OF THE SOAK LADDER, 2026-11-04; record docs/shift-records/2026-11-04-rung1-23-f1-defence-words.json):
      // the step re-deals the year; the year's misjudgment beats are now 2 (4, 42), all on knowledge.
      // Re-dealt at RECORD 1, PEOPLE-1 CAST (ODQ §934.105, THE PEOPLE CAR’S LANDING, 2026-11-07; record docs/shift-records/2026-11-07-people-1-cast.json):
      // the cast re-deals the year; the year's misjudgment beats are now 1 (4), on knowledge.
      // Re-dealt at MERGE-CAR RECORD A, THE RUNG-2 LANDING'S MERGE (ODQ §934.105, THE INTEGRATION LANDING, 2026-11-08; record docs/shift-records/2026-11-08-merge-car-a-rung2-composition.json):
      // the pool census composed re-deals the year at the stage of 572c15018; the year's misjudgment beats are now 3 (4, 15, 42), all on knowledge.
      // Re-dealt at MERGE-CAR RECORD B, THE PEOPLE CAR'S MERGE (ODQ §934.105, THE INTEGRATION LANDING, 2026-11-08; record docs/shift-records/2026-11-08-merge-car-b-people-car-composition.json):
      // the car's cast re-deals the year over the pool census at the stage of 8dff691f3; the year's misjudgment beats are now 1 (4), on knowledge.
      // Re-dealt at MERGE-TRAIN RECORD 1, THE ALLEGIANCE-CAR1 MERGE (ODQ §934.105, THE TRAIN, 2026-11-09; record docs/shift-records/2026-11-09-merge-train-1-car1.json):
      // the hidden allegiance and J-19's lit pulse re-deal the year at the stage of e5f88930b; the year's misjudgment beats are now 2 (15, 4), all on knowledge.
      // Re-dealt at MERGE-TRAIN RECORD 3, THE ALLEGIANCE-CAR3 MERGE (ODQ §934.105, THE TRAIN, 2026-11-09; record docs/shift-records/2026-11-09-merge-train-3-car3.json):
      // organizedCrime 0.05 and the round-robin deal re-deal the year at the stage of c6ded8e3a; the year's misjudgment beats are now 3 (15, 19, 4), all on knowledge.
      // Re-dealt at STYLE-2-MERGE RECORD 47, THE COHERENCE-AGREE MERGE (ODQ §934.105, THE STYLE WAVE'S MERGE, 2026-11-13; record docs/shift-records/2026-11-13-style-2-merge-47-coherence-agree.json):
      // the year reads the moved defence, power and food figures at the stage of 9e2ae9035; the year's misjudgment beats are now 3 (15, 4, 45), all on knowledge.
      // Re-dealt at THE CLOSE OF THE TAIL ROUND (ODQ §934.105, the owner's word of 2026-11-15 06:00 UTC; record docs/shift-records/2026-11-15-the-close-of-the-tail-round.json):
      // the round's declared moves re-deal the year at the line's final tree (f76fe38fd); the year's misjudgment beats are now 3 (15, 19, 4), all on knowledge.
      // Re-dealt at THE WHOLE COPY OF 2026-12-22 (its record is named at the row count above):
      // the year's misjudgment beats are now 3 (28, 4, 7), all on knowledge.
      // Re-dealt at THE SECOND RECORDING OF 2026-12-23 (its record is named at the row count above):
      // the year's misjudgment beats are now 1 (7), on knowledge.
      expect(misjudged).toEqual([
        'wizard_news.7.belief_misjudgment.soak-b.soak-d',
      ]);
      for (const id of misjudged) {
        expect(live.sections[id]).toBe('knowledge');
        expect(manifest[`${live.key}|section|${id}`]).toBe('knowledge');
      }
    }
  }, 240_000);
});

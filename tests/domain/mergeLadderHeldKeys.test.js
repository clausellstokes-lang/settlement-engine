/**
 * tests/domain/mergeLadderHeldKeys.test.js — EM-R8's eight acceptance arms.
 *
 * THE LAW: the merge's deterministic escalation ladder repairs a violated invariant by taking
 * keys from `R1`, and a key whose `RECORD_CLASSES` class is HELD is never among them (design §22
 * ruling 9: with an edit, no UNEDITED held fact moves). A reading that disagrees with a held fact
 * is brought up to date by RESTATING THE READING, never by overwriting the fact — so the coherence
 * receipt's two PROSE-COUNT evidence rows are a MIRROR of the merged record, recomputed after the
 * merge exactly as `factions[].members[]` already is.
 *
 * ⛔ WHAT THIS FILE EXISTS TO PREVENT, MEASURED AT `a545899ff` BEFORE THE CURE: adjusting one
 * faction's power share DELETED a named person from a saved village — `The High Priestess` left
 * `village|germanic|hills|road|civilized|golden-master-v3` — while the delta card reported
 * `cured: true`. Over the eight-edit census the tip moved a HELD key in 66 of 498 trials and a
 * named person in 26 of them. A1 is that red, standing.
 *
 * ⛔ THREE CONSTRUCTION RULES (packet §6), each with its own instrument:
 *   1. `it`, `test` and `describe` are bound EXACTLY ONCE each, never re-bound, not even as an
 *      arrow parameter: the sovereignty-lighting census parks a whole file for that alone.
 *   2. Every loop COLLECTS and the arm asserts ONCE after it — `seedLoopTotality.walker.test.js`
 *      convicts a `for (` line carrying `seed` whose body holds a bare `expect(`, and
 *      `tests/domain` sits in its SHRINK-ONLY frozen habitat, so a conviction cannot be absorbed.
 *   3. Every set an arm iterates is IMPORTED from the register or DERIVED by running the real
 *      generator; no local literal copy of a declaration table.
 *
 * THE STRIDE IS DERIVED FROM `goldenCorpus()` and NO FIXTURE IS COMMITTED — the same 63-row
 * structured sample `tests/domain/recordMerge.test.js` and `tests/lint/recordRegisterTotality
 * .walker.test.js` derive, so three instruments cannot come to disagree about which world they
 * measured. THE CENSUS IS BUILT ONCE and shared by A1, A2, A3, A5 and A6.
 *
 * CANNOT-CATCH:
 * 1.  The CONFIG CHANNEL's own repair. E7 and E8 drive a world-fact change with a DORMANT layer
 *     (`worldFacts` is read by nobody until EM-B2b), so `R1` there is a plain generation of a
 *     DIFFERENT town. A2 records what the cure leaves live on that channel — `V-DEFENSE-INST` 31
 *     and `V-EVIDENCE-CONFLICT` 22 — and EM-B2b owns the seam. This file does not close it.
 * 2.  THE LADDER'S RUNG WRITE. When this file was written the rung wrote at the TOP-LEVEL key, so
 *     a declared HISTORY sub-path under a READING key was carried along by a take: measured at
 *     `a545899ff`, `generationCoherenceReceipt.repairs` moved in 12 of the 120 config-channel
 *     trials, in every case because a rung took `generationCoherenceReceipt` whole from `R1`.
 *     EM-R8b cured that (`mergeConsequence.js :: takeReading`) and A5's last expectation is its
 *     pin here; the LAW itself, with its constructed controls, is
 *     `tests/domain/mergeLadderHistory.test.js`.
 * 3.  `V-EVIDENCE-EVENTS` has NO POPULATION in this corpus: the generated narrative evidence
 *     agrees with `history.historicalEvents` in 498 of 498 trials. A8 is therefore a CONSTRUCTED
 *     positive control with its own counterforce, and the corpus proves nothing about it.
 *     The five `powerStructure`-keyed checks and `V-FLAGVEC`'s power arm likewise have a measured
 *     population of ZERO, so nothing here says what the filter does to their ladders in anger.
 * 4.  The 1,890-pair ordered census and the 498/498 ratchet headline. A7 runs a NAMED five-row
 *     subset that carries every disagreement the tip produces for its eight pairs; the whole
 *     census is `tests/property/editCorpusRatchet.test.js`'s (EM-R7), which lands after this.
 * 5.  The byte price. Nothing in `src/` imports `mergeConsequence.js`, so no emitted chunk holds
 *     it; the apply point prices it when it first imports the leaf.
 */
import { describe, it, expect } from 'vitest';
import { goldenCorpus, keyOf } from '../helpers/goldenMasterCorpus.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { getStepMeta } from '../../src/generators/pipeline.js';
import { rederive } from '../../src/domain/edit/dmLayer.js';
import { declarationsFor } from '../../src/domain/edit/fieldDeclarations.js';
import { mergeConsequence, recomputeReceipts } from '../../src/domain/edit/mergeConsequence.js';
import { mergeTree } from '../../src/domain/edit/recordMergeTree.js';
import { recordInvariants } from '../../src/domain/edit/recordInvariants.js';
import { ATOMIC_COLLECTIONS, CLASS_EXCEPTIONS, RECORD_CLASSES } from '../../src/domain/edit/recordRegister.js';
import { renormalizeFactionPower } from '../../src/generators/power/rulingStructure.js';

const ENGINE = Object.freeze({ run: generateSettlementPipeline, getStepMeta });
const DECLARATIONS = Object.freeze({ declarationsFor });
const EMPTY = Object.freeze({ roots: {}, worldFacts: {}, minted: {}, phantoms: {} });
const SLOW = 300_000;
const EVIDENCE_PATH = 'generationCoherenceReceipt.judgments[].evidence';
const ROSTER_RE = /(\d+)\s+NPCs?\s*\/\s*(\d+)\s+relationships?/;
const EVENTS_RE = /(\d+)\s+historical events?/;

const h = (value) => JSON.stringify(value);
const cl = (value) => structuredClone(value);
const layerOf = (pairs) => ({ roots: Object.fromEntries(pairs), worldFacts: {}, minted: {}, phantoms: {} });

/** The HELD denominator, DERIVED from the register and never re-typed. */
const HELD_KEYS = Object.entries(RECORD_CLASSES).filter(([, cls]) => cls === 'HELD').map(([key]) => key);

/** The 63-row structured sample, from `goldenCorpus()` alone. */
function sample63() {
  const all = goldenCorpus();
  const seen = new Set();
  const oneEach = [];
  for (const row of all.slice(0, 588)) {
    const pair = `${row.settType}|${row.terrainOverride}`;
    if (seen.has(pair)) continue;
    seen.add(pair);
    oneEach.push(row);
  }
  return [...oneEach, ...all.slice(588)];
}

/** The record's HELD keys with the two DECLARED exceptions blanked, so a real held-fact move is
 *  told apart from `factions[].members[]` (MIRROR) and `powerStructure.economyInputFingerprint`
 *  (RECEIPT), both of which §22.2 item 7 declares RECOMPUTED after every merge. */
function heldMinusDeclared(card) {
  const out = {};
  for (const key of HELD_KEYS) {
    if (card[key] === undefined) continue;
    const value = cl(card[key]);
    if (key === 'factions' && Array.isArray(value)) {
      for (const faction of value) if (faction && typeof faction === 'object') delete faction.members;
    }
    if (key === 'powerStructure' && value && typeof value === 'object') delete value.economyInputFingerprint;
    out[key] = value;
  }
  return out;
}
const movedHeld = (before, after) => HELD_KEYS.filter((key) => h(before[key]) !== h(after[key]));
const namesOf = (roster) => (Array.isArray(roster) ? roster.map((person) => String(person && (person.name ?? person.id))) : []);

/** Every judgment-evidence row of a record, flattened in judgment order. */
const evidenceRows = (card) => (card?.generationCoherenceReceipt?.judgments || [])
  .flatMap((judgment) => (judgment && Array.isArray(judgment.evidence) ? judgment.evidence : []))
  .filter((row) => row && typeof row === 'object');
const rowAt = (card, path) => evidenceRows(card).find((row) => row.path === path);
/** The evidence text with EVERY digit run masked — the "no other character moved" reading. */
const masked = (card) => evidenceRows(card)
  .map((row) => `${row.path} :: ${String(row.evidence).replace(/\d+/g, '#')}`).join(' | ');
/** A row that cites one conflict by position: the THIRD restatement's subject (chair ruling X-29). */
const CONFLICT_CITED = /^conflicts\[(\d+)\]$/;
/** The same masked reading with the conflict citations set aside, which the post-pass REBUILDS. */
const maskedBesideConflicts = (card) => evidenceRows(card).filter((row) => !CONFLICT_CITED.test(String(row.path)))
  .map((row) => `${row.path} :: ${String(row.evidence).replace(/\d+/g, '#')}`).join(' | ');
/** The conflict citations alone, verbatim. */
const conflictCitations = (card) => h(evidenceRows(card).filter((row) => CONFLICT_CITED.test(String(row.path))));
/** Do the record's conflict citations name exactly its own EXPLAINED conflicts, in order? Null when it cites none. */
const citesOwnConflicts = (card) => {
  const cited = evidenceRows(card).filter((row) => CONFLICT_CITED.test(String(row.path))).map((row) => row.path);
  if (cited.length === 0) return null;
  const explained = (card.conflicts || []).flatMap((entry, index) => (String((entry && (entry.description || entry.desc
    || entry.tension || entry.issue || entry.cause || entry.reason)) || '').trim() ? [`conflicts[${index}]`] : []));
  return h(cited) === h(explained);
};

/** THE EIGHT EDITS, in EM-R7's own behaviour: four layer ops, two power-card ops, two world facts. */
const LAYER_EDITS = ['E1 npc name', 'E2 npc role', 'E3 remove institution', 'E4 add institution', 'E5 faction share', 'E6 seat'];
const EDITS = [
  ['E1 npc name', (card) => {
    const person = card.npcs?.[1];
    if (!person) return null;
    const record = cl(card);
    record.npcs[1].name = 'Aldhelm Prufstein';
    return { record, layer: layerOf([[`npc:${person.id}:name`, 'Aldhelm Prufstein']]), config: null };
  }],
  ['E2 npc role', (card) => {
    const person = card.npcs?.[1];
    if (!person) return null;
    const record = cl(card);
    record.npcs[1].role = 'Harbourmaster';
    return { record, layer: layerOf([[`npc:${person.id}:role`, 'Harbourmaster']]), config: null };
  }],
  ['E3 remove institution', (card) => {
    if ((card.institutions || []).length < 2) return null;
    const record = cl(card);
    record.institutions.splice(1, 1);
    return { record, layer: EMPTY, config: null };
  }],
  ['E4 add institution', (card) => {
    const source = card.institutions?.[0];
    if (!source) return null;
    const record = cl(card);
    record.institutions.push({ ...cl(source), name: `${source.name} Annex`, source: 'dm', catalogId: 'dm_annex' });
    return { record, layer: EMPTY, config: null };
  }],
  ['E5 faction share', (card) => {
    const factions = card.powerStructure?.factions || [];
    if (factions.length < 2) return null;
    const record = cl(card);
    const target = record.powerStructure.factions[1];
    target.power = Math.max(1, Math.round((target.power || 20) * 0.5));
    renormalizeFactionPower(record.powerStructure.factions);
    return { record, layer: layerOf([[`faction:${factions[1].faction}:power`, record.powerStructure.factions[1].power]]), config: null };
  }],
  ['E6 seat', (card) => {
    const factions = card.powerStructure?.factions || [];
    if (factions.length < 2) return null;
    const seated = factions.findIndex((faction) => faction.isGoverning);
    const next = factions.findIndex((faction, at) => at !== seated);
    if (next < 0) return null;
    const record = cl(card);
    record.powerStructure.factions.forEach((faction, at) => { faction.isGoverning = at === next; });
    record.powerStructure.governingName = factions[next].faction;
    return { record, layer: layerOf([[`powerSeat:${factions[next].faction}:holder`, factions[next].faction]]), config: null };
  }],
  ['E7 terrain to desert', (card, config) => (config.terrainOverride === 'desert' ? null
    : { record: cl(card), layer: EMPTY, config: { ...config, terrainOverride: 'desert' } })],
  ['E8 culture to norse', (card, config) => (config.culture === 'norse' ? null
    : { record: cl(card), layer: EMPTY, config: { ...config, culture: 'norse' } })],
];

const vkey = (violation) => `${violation.id}@${violation.path}`;

/** THE CENSUS, built ONCE: the eight edits over the 63-row stride, through the REAL re-derivation
 *  and the REAL merge, with every fact the arms below read collected per trial. */
let census = null;
function trials() {
  if (census !== null) return census;
  const rows = [];
  for (const row of sample63()) {
    const { _seed: seed, ...config } = row;
    const key = keyOf(row);
    const base = generateSettlementPipeline(config, null, { seed, customContent: {} });
    const R0 = rederive(base, config, EMPTY, ENGINE, DECLARATIONS).record;
    for (const [label, plan] of EDITS) {
      const built = plan(base, config);
      if (built === null) continue;
      const R1 = rederive(built.record, built.config || config, built.layer, ENGINE, DECLARATIONS).record;
      const out = mergeConsequence(built.record, cl(R0), cl(R1), { edit: { id: label, opType: label } });
      const merged = out.record;
      const pure = mergeTree(cl(built.record), cl(R0), cl(R1)).value;
      const pipeline = cl(pure);
      recomputeReceipts(pipeline);
      const exempt = new Set([...recordInvariants(base).map(vkey), ...recordInvariants(built.record).map(vkey),
        ...recordInvariants(R1).map(vkey)]);
      const live = recordInvariants(merged).filter((violation) => !exempt.has(vkey(violation)));
      const wasNames = namesOf(built.record.npcs);
      const nowNames = namesOf(merged.npcs);
      const graph = rowAt(merged, 'finalGraph');
      const narrative = rowAt(merged, 'narrative');
      const statedGraph = graph ? String(graph.evidence).match(ROSTER_RE) : null;
      const statedEvents = narrative ? String(narrative.evidence).match(EVENTS_RE) : null;
      rows.push({
        key,
        label,
        layerChannel: LAYER_EDITS.includes(label),
        escalations: out.delta.escalations,
        live: live.map((violation) => violation.id),
        heldMoved: movedHeld(heldMinusDeclared(built.record), heldMinusDeclared(merged)),
        gone: wasNames.filter((name) => !nowNames.includes(name)),
        arrived: nowNames.filter((name) => !wasNames.includes(name)),
        statedGraph: statedGraph ? [Number(statedGraph[1]), Number(statedGraph[2])] : null,
        statedEvents: statedEvents ? Number(statedEvents[1]) : null,
        rosters: [merged.npcs.length, merged.relationships.length, merged.history.historicalEvents.length],
        maskedMerged: maskedBesideConflicts(merged),
        maskedPure: maskedBesideConflicts(pure),
        conflictsRestated: conflictCitations(merged) !== conflictCitations(pure),
        citesOwn: citesOwnConflicts(merged),
        repairsSame: h(built.record.generationCoherenceReceipt?.repairs) === h(merged.generationCoherenceReceipt?.repairs),
        rungTookReceipt: out.delta.escalations.some((step) => String(step.scope).split(',').includes('generationCoherenceReceipt')),
        mergedIsPipeline: h(merged) === h(pipeline),
      });
    }
  }
  census = rows;
  return census;
}

/** The 126 POWER-CARD trials — probe 13's shape: the 63 rows crossed with E5 and E6. */
const powerCard = () => trials().filter((trial) => trial.label === 'E5 faction share' || trial.label === 'E6 seat');

describe('EM-R8 — the escalation ladder never overwrites a HELD key, and the receipt mirrors the merged record', () => {
  it('A1 · the named-person law: no rung moves a HELD key and nobody leaves or joins the roster', () => {
    const all = trials();
    const power = powerCard();
    expect(all.length, 'the eight-edit census over the 63-row derived stride').toBe(498);
    expect(power.length, 'the 126 power-card trials the defect was first measured on').toBe(126);
    // ⭐ TEN -> ELEVEN AT NOTE-14, AND THE JOIN IS THE POINT OF THIS PIN. `peaceOffers` was a
    // top-level saved key the record register classed NOWHERE; classing it HELD — with its three
    // cross-settlement saved-only neighbours and for their reason — is what put it in this
    // denominator. Nothing writes the key in src/ today, so no trial below can carry it and the
    // census figures are unmoved; this line is the roster join made visible, which is the law
    // this arm's title states.
    // ELEVEN -> TEN AT PEOPLE-5B (M-7): `factions` (the NPC grouping) left the record and the register.
    expect(HELD_KEYS.length, 'the HELD denominator is imported from the register, never re-typed').toBe(10);

    const movedOnPowerCard = power.filter((trial) => trial.heldMoved.length > 0).map((trial) => `${trial.label} ${trial.key} -> ${h(trial.heldMoved)}`);
    const movedAnywhere = all.filter((trial) => trial.heldMoved.length > 0).map((trial) => `${trial.label} ${trial.key} -> ${h(trial.heldMoved)}`);
    const lost = all.filter((trial) => trial.gone.length > 0).map((trial) => `${trial.label} ${trial.key} LOST ${h(trial.gone)}`);
    const invented = all.filter((trial) => trial.arrived.length > 0).map((trial) => `${trial.label} ${trial.key} INVENTED ${h(trial.arrived)}`);

    // anchored: the three expectations above prove the census, the power-card slice and the HELD
    // denominator are all non-empty, so an empty list here is a law held rather than a walk that ran dry.
    expect(movedOnPowerCard, `a HELD key moved on the power card (design §22 ruling 9):\n${movedOnPowerCard.join('\n')}`).toEqual([]);
    // anchored: same three, and `movedAnywhere` is a superset of the line above.
    expect(movedAnywhere, `a HELD key moved somewhere in the census:\n${movedAnywhere.join('\n')}`).toEqual([]);
    // anchored: `namesOf` is read from the same merged rosters the two lists above compare, and A2
    // proves the ladder really fires 35 times (48 before the urban band, 41 before the druid rulings, 2026-10-01, 40 before the conflict-citation restatement, X-29), so the roster machinery is live in this very census.
    expect(lost, `an edit DELETED a named person from a saved town:\n${lost.join('\n')}`).toEqual([]);
    // anchored: as the line above.
    expect(invented, `an edit INVENTED a person the DM never wrote:\n${invented.join('\n')}`).toEqual([]);
  }, SLOW);

  it('A2 · the escalation census by channel: the layer channel is silent and the config channel EXHAUSTS', () => {
    const all = trials();
    const layer = all.filter((trial) => trial.layerChannel);
    const config = all.filter((trial) => !trial.layerChannel);
    expect(layer.length, 'the layer-driven channel the tip actually has').toBe(378);
    expect(config.length, 'the world-fact channel, whose layer is DORMANT until EM-B2b').toBe(120);

    const noisyLayer = layer.filter((trial) => trial.escalations.length > 0).map((trial) => `${trial.label} ${trial.key}`);
    const liveLayer = layer.filter((trial) => trial.live.length > 0).map((trial) => `${trial.label} ${trial.key} -> ${h(trial.live)}`);
    // anchored: the two length expectations above are the denominator, and the config figures below
    // prove the same census really produces escalations, so silence here is measured, not vacuous.
    expect(noisyLayer, `an escalation on the layer channel:\n${noisyLayer.join('\n')}`).toEqual([]);
    // anchored: as the line above.
    expect(liveLayer, `a live non-exempt violation on the layer channel:\n${liveLayer.join('\n')}`).toEqual([]);

    const escalating = config.filter((trial) => trial.escalations.length > 0);
    const byEdit = {};
    for (const trial of escalating) byEdit[trial.label] = (byEdit[trial.label] || 0) + 1;
    // 2026-11-05, the rung-1 landing (ODQ §934.105; LANDING-5 under the chair's ruling 4), READ arm by arm and BISECTED
    // over the landing's first-parent stages (this file's census at each stage; at 1264a8152^ every figure is the frozen one):
    // E7/E8 26/9 -> 28/9 X-46 car 1 1264a8152 -> 28/8 car 2 d4bf6431c -> 14/2 car 3 90dc22f18 (the institution budget) ->
    // 15/2 car 1b-2 fb0341b93 -> 19/4 PINS 37b1e746d -> 22/4 car 3 I7 6ca454d2b -> 18/3 F6 6d84aa834; nothing else moves them.
    // Every escalation still EXHAUSTS, and the layer channel is still silent (both lists empty at every stage).
    expect(Object.entries(byEdit).sort(), 'the config channel escalates on both world-fact edits, at the figures measured at this landing')
      // STYLE-2-MERGE point 47 (2026-11-13, the COHERENCE-AGREE merge 22cc9ef7d; the draft names it for the merge seat): measured at the signed tree EQUAL to the lane's own tip 69b53decd: E7 18 -> 21, E8 3 held.
      // 2026-11-15, the close of the tail round (TAIL-CLOSE-DOORS-4; the owner's word, 2026-11-15 06:00 UTC, in the chair's chat; record docs/shift-records/2026-11-15-the-close-of-the-tail-round.json): measured by this file's census at the golden's tree 8c11f73ea: E7 21 -> 22, E8 3 -> 5 (the round's re-drawn casts and economy fields).
      // 2026-11-25, CLOSE-7 ANCHORS-2 (the chair's ruling R24o (3); re-keyed BY IDENTITY with its cause, measured by this census
      // on git-archive trees at the cut 0ec96f13d and at 9d8c944a3, B1(i)'s merge with its doors): E7 22 -> 23, E8 5 -> 4.
      // JOINED E7: town|germanic|plains|crossroads|civilized|golden-master-v3. LEFT E8: metropolis|germanic|desert|road|civilized|
      // golden-master-v3. Every escalation still EXHAUSTS and the layer channel is still silent (this arm green at the tip).
      // 2026-12-22, THE WHOLE COPY (DIAL 1; record docs/shift-records/2026-12-22-the-whole-copy-generator-golden-master.json), measured by this file's census: E7 23 -> 21, E8 4 held.
      // 2026-12-23 (DIAL 7, the tuning, measured by this file's census at each of its commits): E7 21 -> 12, E8 4 -> 5,
      // both at 3d53e4737e (what stands where), unmoved since. Every escalation still exhausts and the layer channel is still silent.
      .toEqual([['E7 terrain to desert', 12], ['E8 culture to norse', 5]]);
    // 2026-10-31, the GS-2 merge (lane G2, ODQ §934.101) then chair ruling X-29 (cure lane T13), each measured:
    // GS-2 re-dealt the world-fact re-derivations, E7 30 -> 31 and E8 10 -> 9, and its derived conflicts put TWO
    // power-card trials on the layer channel, exhausting on V-EVIDENCE-CONFLICT; the X-29 restatement of the receipt's
    // conflict citations cures those two and five E7 trials whose only live check was that one: E7 31 -> 26 (35 of 120).
    // 2026-10-01, the urban band (ODQ §934.86): E7 31 -> 30 and E8 17 -> 11 (48 -> 41 escalating trials of the 120),
    // then the druid rulings (2026-10-01, ODQ §934.86 addendum 2, J30–J33): E8 11 -> 10 (41 -> 40),
    // re-measured by this census itself. Every escalation still EXHAUSTS and the layer channel is still silent.
    const unexhausted = escalating.filter((trial) => !trial.escalations.some((step) => step.step === 'EXHAUSTED')).map((trial) => `${trial.label} ${trial.key}`);
    // anchored: `escalating` is 35 rows by the equality above, so this list is drawn from a live set.
    expect(unexhausted, `a config-channel escalation that did NOT exhaust:\n${unexhausted.join('\n')}`).toEqual([]);

    const liveById = {};
    for (const trial of config) for (const id of trial.live) liveById[id] = (liveById[id] || 0) + 1;
    expect(Object.entries(liveById).sort(), 'what the cure LEAVES on the world-fact channel: ONE '
      + 'REFERENTIAL cross-key check, and no prose-count or citation check at all. EM-B2b owns this seam '
      + '(EM-R7 §6 declares it dark)')
      .toEqual([['V-DEFENSE-INST', 17]]); // 2026-12-23 (DIAL 7, the tuning, measured by this file's census at each of its commits): 25 -> 17 at 3d53e4737e; // 2026-11-15, the close of the tail round (TAIL-CLOSE-DOORS-4; the owner's word, 2026-11-15 06:00 UTC, in the chair's chat; record docs/shift-records/2026-11-15-the-close-of-the-tail-round.json): the same escalation counts as A2 (E7 22 + E8 5): 24 -> 27, measured by this file's own census at the golden's tree 8c11f73ea; STYLE-2-MERGE point 47 (2026-11-13, the COHERENCE-AGREE merge 22cc9ef7d): the same escalation counts as A2 (E7 21 + E8 3): 21 -> 24; // 2026-11-05 (LANDING-5, by stage): 35 -> 37 -> 36 -> 16 -> 17 -> 23 -> 26 -> 21 at the same seven steps as E7/E8 above
    // 2026-10-31, the GS-2 merge then chair ruling X-29 (cure lane T13): V-EVIDENCE-CONFLICT 8 -> 9 at the GS-2 re-deal,
    // then 9 -> 0, because the post-pass now restates the conflict citations from the merged record; V-DEFENSE-INST
    // unmoved at 35. The roster of what the cure leaves shrinks to one id.
    // the druid rulings (2026-10-01, ODQ §934.86 addendum 2, J30–J33): V-EVIDENCE-CONFLICT 11 -> 8, V-DEFENSE-INST unmoved at 35 (measured).
    // 2026-10-01, the urban band (ODQ §934.86): V-DEFENSE-INST 31 -> 35 and V-EVIDENCE-CONFLICT 22 -> 11, the same
    // two referential ids and no third (the roster of what the cure leaves is unchanged; only its multiplicities
    // moved with the re-derived worlds). Both are EM-B2b's declared-dark seam, not this member's.
  }, SLOW);

  it('A3 · the mirror: the two counted rows equal the merged record, and no other character moves', () => {
    const all = trials();
    const graphSeen = all.filter((trial) => trial.statedGraph !== null);
    const eventsSeen = all.filter((trial) => trial.statedEvents !== null);
    expect(graphSeen.length, 'every trial carries a finalGraph evidence row').toBe(498);
    expect(eventsSeen.length, 'every trial carries a narrative evidence row').toBe(498);

    const wrongGraph = graphSeen.filter((trial) => trial.statedGraph[0] !== trial.rosters[0] || trial.statedGraph[1] !== trial.rosters[1])
      .map((trial) => `${trial.label} ${trial.key} stated ${h(trial.statedGraph)} rosters ${trial.rosters[0]}/${trial.rosters[1]}`);
    const wrongEvents = eventsSeen.filter((trial) => trial.statedEvents !== trial.rosters[2])
      .map((trial) => `${trial.label} ${trial.key} stated ${trial.statedEvents} events ${trial.rosters[2]}`);
    const otherMoved = all.filter((trial) => trial.maskedMerged !== trial.maskedPure).map((trial) => `${trial.label} ${trial.key}`);
    // anchored: the two 498 expectations above prove both evidence rows are present in every trial.
    expect(wrongGraph, `the receipt names a roster size the merged record does not carry:\n${wrongGraph.join('\n')}`).toEqual([]);
    // anchored: as the line above.
    expect(wrongEvents, `the receipt names an event count the merged history does not carry:\n${wrongEvents.join('\n')}`).toEqual([]);
    // anchored: A4 proves the restatement really rewrites a digit on a real trial, so an empty list
    // here means only the digits moved, not that the comparison never saw a restatement.
    // ⭐ BESIDE THE CONFLICT CITATIONS since chair ruling X-29 (cure lane T13, at the GS-2 merge, lane G2, ODQ §934.101):
    // the post-pass now REBUILDS those rows from the merged `conflicts` (mergeConsequence.js ::
    // restateConflictCitations), so they are set aside here and held by the two expectations below instead.
    expect(otherMoved, `a character OUTSIDE the two counted digits and the conflict citations moved in the evidence:\n${otherMoved.join('\n')}`).toEqual([]);
    // THE THIRD RESTATEMENT, at the figure: 18 of the 498 trials have their conflict citations rebuilt (MEASURED, cure
    // lane T13: the R1 receipt cited R1's re-derived conflicts, the merged record holds its own; in 12 the rows
    // themselves change, in 6 only an ordinal), among them the two power-card hamlets that EXHAUSTED the ladder before
    // the cure, and in every trial that cites a conflict the citations name exactly the merged record's own explained
    // conflicts.
    // 2026-11-04, the window-end pin re-key (REGISTERS seat): 18 -> 17, FOOD-2 (the food base numbers), traced at stage
    // T2 in DOORS-4; the town's own conflicts moved with the food world, the law above is unchanged.
    // 2026-11-05 (LANDING-5, the chair's ruling 4; an anti-vacuity arm, READ and BISECTED by stage): 17 -> 16 TERRAIN-POOLS
    // ac09ea83b -> 9 X-46 car 3 90dc22f18 -> 10 PLACE-NOT-TIER 6129c300d -> 7 car 3 I7 6ca454d2b -> 8 F6 6d84aa834 -> 9 F1
    // 5e9ffb220. Still live (nine trials, six of them the E6 seat edit on the six hamlets), and `foreign` stays empty.
    // 2026-11-07 (PEOPLE-4 TIES, R-P7; measured on the lane's base 8fa9de5b8 at 7, red there): 7 -> 40. The ties
    // are drawn at the coherence seam now and keyed `from,to,type` (directed) in the register, so the
    // conflicts a rival or enemy tie grounds are re-derived from a different tie list on more trials and the
    // post-pass restates their citations more often. The law below (no foreign citation) is unchanged.
    // RE-KEYED by MERGE-234 (the union of lanes 1–4, READ off the arm's received value): 40 -> 32 — lane 3's conflicts pair
    // over the powers by memberships, and the seam mints' ties are drawn by drawTies to the seat.
    // RE-KEYED at the people landing (2026-11-07, this arm's count probed with the tip's own trials() at each lane's
    // tree): 32 at lane 4 c7d552370 -> 30 5A DISPLAY 053283dfd -> 56 5B EDIT a725df7e4 (the v2 boundary strips the
    // grouping from every returned record) -> 27 the landing's shim out 2981f23f6 (the grouping writer leaves the
    // pipeline), unmoved to the tip. `foreign` stays empty at every stage.
    // RE-KEYED at the wave (2026-11-08, GREEN-BASE's §4.3, applied at MERGE-WAVE's GREEN-BASE point): 27 -> 26 MERGE-CAR's merge 8dff691f3
    // (the car tip 373a2947b reads 27) -> 43 at the merged tree: PUBLIC-VEIL 48bcc1f3e's +2 (the veiled face's opaque id re-deals the
    // conflicts the post-pass restates) and +15 more from the composition, which no single lane shows against its own base
    // (GREEN-BASE: W1/W2/FOOD 5, W3-W7 26, EXPORT-KEYS 27, PUBLIC-VEIL 29); MEASURED at the merge points: 26 at the W1, W2, W4
    // and W7 points, so the rise lands at FOOD-ISOLATION, EXPORT-KEYS or PUBLIC-VEIL (named in MERGE-WAVE's record). `foreign` stays empty.
    // RE-KEYED at the train (2026-11-09, MERGE-TRAIN, this arm's received value read at every merge point's stage): 43 at every
    // point through FIX-ARROW-PLAQUE (8b75f466a) -> 62 at the ALLEGIANCE-CAR4 merge 824a8ce2f: car 4's birth stream (A9's goals
    // 03ff59084 and item 15's title-secret draw eabc93dfe leave a face's fork before its power roll) re-deals the ties whose
    // conflicts the post-pass restates (+19); the cures after it 0. `foreign` stays empty.
    // RE-KEYED at STYLE-2-MERGE point 46 (2026-11-13, the COHERENCE-POWERS merge 6aeaa4154; a figure its drafted record names for
    // the merge seat, mergeLadderHeldKeys A3): 62 -> 63, this arm's received value at the merged tree: the dual hat re-deals the cast
    // and the ties whose conflicts the post-pass restates (+1). `foreign` stays empty.
    // RE-KEYED at STYLE-2-MERGE point 47 (2026-11-13, BY MEASUREMENT, the chair's ruling (3) on STOP 47d): COMPOSED at point 47 —
    // the line f572d12b7 reads 63, the COHERENCE-AGREE lane's own tip 69b53decd 66, the merge 22cc9ef7d 61. Against the line, by
    // trial: JOINED 'E8 culture to norse town|germanic|plains|road|plagued|golden-master-v3'; LEFT the three 'E6 seat' trials on
    // town|germanic|plains|road|civilized / frontier / safe|golden-master-v3. `foreign` stays empty (the rebuilt rows the record's own).
    // RE-KEYED at the close of the rounds BAR5 to BAR8 (2026-11-18, CLOSE-DOORS-2, BY MEASUREMENT; record docs/shift-records/2026-11-18-the-close-of-the-
    // rounds-bar5-to-bar8.json, the owner's word 2026-11-18 03:03:46 UTC): 61 -> 62, this arm's received value at the frozen line 70e557d5b and at the
    // doors' branch over Part 1's final tip 0af60594a. Green (61) at 6c117344f; bisected on the line's first parent: first 62 at JOIN-17 point 26
    // (BAR7-LINES, 870e80030; point 25's d94dbdcba reads 61): a pair's second tie in the first's sense re-deals the rival ties a conflict rides on
    // (its declared conflicts, 29 of the 525), so one more trial's conflict citations are rebuilt by the post-pass. `foreign` stays empty.
    // RE-KEYED at THE WHOLE COPY (2026-12-22, DIAL 1, BY MEASUREMENT; the record named at A2): 62 -> 47: the ties and quarrels are dealt anew. `foreign` stays empty.
    expect(all.filter((trial) => trial.conflictsRestated).length, 'trials whose conflict citations the post-pass rebuilt').toBe(32); // 2026-12-26 (JOIN 7, BY MEASUREMENT): 40 -> 32, the ties and the quarrels are dealt anew by the joined lanes; `foreign` stays empty. // 2026-12-23 (DIAL 7, the tuning, measured by this file's census at each of its commits): 47 -> 38 at 3d53e4737e, 40 at 3f08e515fe (the past). `foreign` stays empty.
    const foreign = all.filter((trial) => trial.citesOwn === false).map((trial) => `${trial.label} ${trial.key}`);
    // anchored: the line above proves the restatement fires on twelve live trials, so silence here is a cure.
    expect(foreign, `the receipt cites a conflict list that is not the merged record's own:\n${foreign.join('\n')}`).toEqual([]);

    const row = sample63()[0];
    const { _seed: seed, ...config } = row;
    const town = cl(generateSettlementPipeline(config, null, { seed, customContent: {} }));
    const graph = rowAt(town, 'finalGraph');
    graph.evidence = String(graph.evidence).replace(ROSTER_RE, `${town.npcs.length + 5} NPCs / ${town.relationships.length + 5} relationships`);
    const cured = mergeConsequence(cl(town), cl(town), cl(town), { edit: null }).record;
    const restated = String(rowAt(cured, 'finalGraph').evidence).match(ROSTER_RE);
    expect([Number(restated[1]), Number(restated[2])], 'THE PLANTED POSITIVE CONTROL: a record whose graph '
      + 'evidence is off by five is restated to the merged rosters, so the arm above is a cure and not a coincidence')
      .toEqual([cured.npcs.length, cured.relationships.length]);

    // THE THIRD PLANTED CONTROL (chair ruling X-29): a town whose receipt cites one conflict MORE than it carries, the
    // shape the two power-card hamlets merged to before the cure, is restated to its own list and the check goes quiet.
    const withConflict = sample63().map((candidate) => {
      const { _seed: grain, ...cfg } = candidate;
      return generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} });
    }).find((card) => (card.conflicts || []).length > 0 && citesOwnConflicts(card) === true);
    expect(withConflict, 'the corpus carries a town that cites its own conflicts, so the control has a subject').toBeDefined();
    const stale = cl(withConflict);
    const hostRows = stale.generationCoherenceReceipt.judgments.find((judgment) => (judgment.evidence || []).some((entry) => CONFLICT_CITED.test(String(entry.path)))).evidence;
    const last = hostRows.filter((entry) => CONFLICT_CITED.test(String(entry.path))).pop();
    hostRows.splice(hostRows.indexOf(last) + 1, 0, { ...last, path: `conflicts[${stale.conflicts.length}]`, evidence: `Conflict ${stale.conflicts.length + 1}` });
    expect(recordInvariants(stale).map((violation) => violation.id), 'THE CONTROL IS LIVE: the planted citation is convicted').toContain('V-EVIDENCE-CONFLICT');
    const restatedTown = mergeConsequence(cl(stale), cl(stale), cl(stale), { edit: null }).record;
    // anchored: the line above proves the same check convicts the planted record, so its absence here is the cure.
    expect(recordInvariants(restatedTown).map((violation) => violation.id), 'the restated receipt cites only what the town carries').not.toContain('V-EVIDENCE-CONFLICT');
    expect(conflictCitations(restatedTown), 'and the rebuilt rows are byte-identical to what the generator wrote').toBe(conflictCitations(withConflict));
  }, SLOW);

  it('A4 · one trial, two declarations: the merge takes the evidence WHOLE and the post-pass restates two digits', () => {
    expect(ATOMIC_COLLECTIONS.includes(EVIDENCE_PATH), 'ATOMIC_COLLECTIONS governs THE MERGE for this path').toBe(true);
    expect(CLASS_EXCEPTIONS[EVIDENCE_PATH], 'and the CLASS_EXCEPTIONS row governs THE POST-PASS').toBe('MIRROR');

    // 2026-11-04, the window-end pin re-key (REGISTERS seat, the chair's ruling 3): the trial row was
    // village|germanic|hills|road|civilized|golden-master-v3 until SIZE-3, after which halving its faction[1] no longer
    // re-takes the evidence array (atomicTaken held only economicState.primaryImports). Searched over all 63 rows with
    // faction[1] halved: town|germanic|plains|road|civilized|gm-seed-c is the ONE row whose merge still takes the
    // evidence whole from R1 with R1's row differing from the record's, so the arm keeps its subject.
    // 2026-11-07 PEOPLE-1 CAST (the people car's lane 1): THE SUBJECT ROW DISSOLVED. Searched over all 63 rows with
    // faction[0], [1] and [2] halved in turn at the lane's tip: NO row's merge takes the evidence array whole any
    // more — the cast is the roster's faces, one per house, so a power's halving no longer re-deals the roster and
    // the receipt's evidence rows agree between R0 and R1 on every row. The claim is the MERGE's (ATOMIC_COLLECTIONS
    // governs the evidence array; the post-pass restates the two digits), so it is proved on a re-derivation whose
    // evidence row is MADE to differ — R1's finalGraph row re-stated with both digits moved — rather than on a row
    // the corpus happens to carry; the ROSTER_RE and the register row are the same ones the live subject exercised.
    const row = sample63().find((candidate) => keyOf(candidate) === 'town|germanic|plains|road|civilized|gm-seed-c');
    const { _seed: seed, ...config } = row;
    const base = generateSettlementPipeline(config, null, { seed, customContent: {} });
    const R0 = rederive(base, config, EMPTY, ENGINE, DECLARATIONS).record;
    const factions = base.powerStructure.factions;
    const record = cl(base);
    record.powerStructure.factions[1].power = Math.max(1, Math.round((factions[1].power || 20) * 0.5));
    renormalizeFactionPower(record.powerStructure.factions);
    const layer = layerOf([[`faction:${factions[1].faction}:power`, record.powerStructure.factions[1].power]]);
    const R1 = cl(rederive(record, config, layer, ENGINE, DECLARATIONS).record); // cloned: the re-derivation is frozen
    {
      const live = rowAt(R1, 'finalGraph');
      const moved = String(live.evidence).match(ROSTER_RE);
      expect(moved, 'the finalGraph evidence row carries the two counted digits').toBeTruthy();
      live.evidence = String(live.evidence).replace(ROSTER_RE, (whole, a, b) => whole.replace(a, String(Number(a) + 1)).replace(b, String(Number(b) + 2)));
    }

    const { value, receipts } = mergeTree(cl(record), cl(R0), cl(R1));
    expect(receipts.atomicTaken, 'ACT ONE: the evidence array has no sound key, so the tree merge takes it from R1 as ONE value')
      .toContain(EVIDENCE_PATH);
    expect(String(rowAt(value, 'finalGraph').evidence), 'and what it holds is R1\'s row verbatim, digits included')
      .toBe(String(rowAt(R1, 'finalGraph').evidence));
    expect(String(rowAt(record, 'finalGraph').evidence), 'which is NOT the record\'s own row, or the pair would be untestable here')
      .not.toBe(String(rowAt(R1, 'finalGraph').evidence)); // anchored: both sides are read from live records built above
    recomputeReceipts(value);
    const restated = String(rowAt(value, 'finalGraph').evidence).match(ROSTER_RE);
    expect([Number(restated[1]), Number(restated[2])], 'ACT TWO: the post-pass restates the two counted digits from the MERGED rosters')
      .toEqual([value.npcs.length, value.relationships.length]);
    expect(masked(value), 'and nothing else of the evidence moved: with every digit masked it is still R1\'s text')
      .toBe(masked(R1));
  }, SLOW);

  it('A5 · THE PROMISE: the repairs sub-path is never read and never written by the restatement', () => {
    const withRepairs = sample63().map((row) => {
      const { _seed: seed, ...config } = row;
      return { key: keyOf(row), card: generateSettlementPipeline(config, null, { seed, customContent: {} }) };
    }).find((candidate) => (candidate.card.generationCoherenceReceipt?.repairs || []).length > 0);
    expect(withRepairs, 'the corpus really carries a generation repair, so this arm has a subject').toBeDefined();

    const card = cl(withRepairs.card);
    const narrative = rowAt(card, 'narrative');
    narrative.evidence = String(narrative.evidence).replace(EVENTS_RE, `${card.history.historicalEvents.length + 4} historical events`);
    const before = h(card.generationCoherenceReceipt.repairs);
    const moved = recomputeReceipts(card);
    const after = String(rowAt(card, 'narrative').evidence).match(EVENTS_RE);
    expect(Number(after[1]), 'the post-pass restated the counted digit').toBe(card.history.historicalEvents.length);
    expect(h(card.generationCoherenceReceipt.repairs), 'and THE PROMISE\'s immutable lived history is byte-identical across the same call').toBe(before);
    expect(moved, 'the function\'s RETURN is still the economy fingerprint\'s own boolean').toBe(false);

    const all = trials();
    const quiet = all.filter((trial) => trial.escalations.length === 0);
    const noisyRepairs = quiet.filter((trial) => !trial.repairsSame).map((trial) => `${trial.label} ${trial.key}`);
    const unexplained = all.filter((trial) => !trial.repairsSame && !trial.rungTookReceipt).map((trial) => `${trial.label} ${trial.key}`);
    // 2026-10-01, the urban band (ODQ §934.86): quiet 450 -> 457 of 498 (noisy 48 -> 41); the druid rulings (2026-10-01, ODQ §934.86 addendum 2, J30–J33): 457 -> 458 (41 -> 40).
    // 2026-10-31, chair ruling X-29 (cure lane T13; the GS-2 merge, ODQ §934.101): 458 -> 463 (noisy 40 -> 35), the
    // conflict-citation restatement (A2).
    // 2026-11-05 (LANDING-5, by stage): 463 -> 461 -> 462 -> 482 -> 481 -> 475 -> 472 -> 477 at the seven steps A2 names (noisy 35 -> 21).
    // STYLE-2-MERGE point 47 (2026-11-13, the COHERENCE-AGREE merge 22cc9ef7d; the draft names it for the merge seat): measured at the signed tree EQUAL to the lane's own tip 69b53decd: 477 -> 474.
    // 2026-11-15, the close of the tail round (TAIL-CLOSE-DOORS-4; the owner's word, 2026-11-15 06:00 UTC, in the chair's chat; record docs/shift-records/2026-11-15-the-close-of-the-tail-round.json): 474 -> 471, measured by this file's census at the golden's tree 8c11f73ea (A2's same cause: three more escalating trials).
    expect(quiet.length, 'the trials in which no rung fires at all').toBe(481); // 2026-12-23 (DIAL 7, the tuning, measured by this file's census at each of its commits): 473 -> 481 at 3d53e4737e (noisy 25 -> 17).
    // anchored: 463 of 498 trials are quiet by the expectation above, so this list is drawn from a live set.
    expect(noisyRepairs, `repairs moved with no rung firing at all:\n${noisyRepairs.join('\n')}`).toEqual([]);
    // anchored: the same census carries 35 noisy trials (A2), so the explanation below is exercised.
    expect(unexplained, 'repairs moved for a reason other than a rung taking generationCoherenceReceipt '
      + `whole from R1 — the ladder's own top-level write, which no CLASS_EXCEPTIONS row reaches:\n${unexplained.join('\n')}`).toEqual([]);
    const movedAtAll = all.filter((trial) => !trial.repairsSame).map((trial) => `${trial.label} ${trial.key}`);
    expect(movedAtAll, 'and since EM-R8b a rung\'s take restores the declared HISTORY sub-path, so the '
      + `lived history does not move at all:\n${movedAtAll.join('\n')}`).toEqual([]);
  }, SLOW);

  it('A6 · where no rung fires the merged record IS the post-pass pipeline, byte for byte', () => {
    const all = trials();
    const quiet = all.filter((trial) => trial.escalations.length === 0);
    // 2026-10-31, chair ruling X-29 (cure lane T13; the GS-2 merge): 458 -> 463, the restated conflict citations (A2).
    // 2026-11-05 (LANDING-5, by stage, as A5): 463 -> 477.
    // STYLE-2-MERGE point 47 (2026-11-13, the COHERENCE-AGREE merge 22cc9ef7d; the draft names it for the merge seat): measured at the signed tree EQUAL to the lane's own tip 69b53decd: 477 -> 474.
    // 2026-11-15, the close of the tail round (TAIL-CLOSE-DOORS-4; the owner's word, 2026-11-15 06:00 UTC, in the chair's chat; record docs/shift-records/2026-11-15-the-close-of-the-tail-round.json): 474 -> 471, as A5.
    expect(quiet.length, 'the quiet trials, which are 481 of 498 once the ladder stops repairing held facts').toBe(481); // 2026-12-23 (DIAL 7, the tuning): 473 -> 481, as A5.
    const drifted = quiet.filter((trial) => !trial.mergedIsPipeline).map((trial) => `${trial.label} ${trial.key}`);
    // anchored: `quiet` is 463 rows by the expectation above.
    expect(drifted, 'a quiet trial whose merged record is not mergeTree + '
      + `recomputeReceipts of its own inputs — the guard changed something while doing nothing:\n${drifted.join('\n')}`).toEqual([]);
    const noisy = all.filter((trial) => trial.escalations.length > 0);
    expect(noisy.length, 'and the blast radius of the ladder is exactly the config channel A2 measures').toBe(17); // 2026-12-23 (DIAL 7, the tuning): 25 -> 17 at 3d53e4737e, with A5's quiet 481. // 2026-12-22, THE WHOLE COPY: 27 -> 25; // 2026-11-15, the close of the tail round (TAIL-CLOSE-DOORS-4; the owner's word, 2026-11-15 06:00 UTC, in the chair's chat; record docs/shift-records/2026-11-15-the-close-of-the-tail-round.json): as A2 (498 - 471): 24 -> 27; // STYLE-2-MERGE point 47 (2026-11-13, the COHERENCE-AGREE merge 22cc9ef7d): the same escalation counts as A2 (498 - 474): 21 -> 24; // X-29: 40 -> 35; 2026-11-05 (LANDING-5, by stage): 35 -> 21
  }, SLOW);

  it('A7 · the chain: determinism and undo hold, and the power card stops making history it did not make', () => {
    const rows = sample63();
    const PAIR_ROWS = new Set([
      'village|germanic|hills|road|civilized|golden-master-v3',
      'village|germanic|mountain|road|civilized|golden-master-v3',
      'metropolis|germanic|forest|isolated|civilized|golden-master-v3',
      'town|germanic|auto|random_trade|civilized|gm-seed-a',
      'city|germanic|plains|road|civilized|golden-master-v3',
    ]);
    const CHAIN_EDITS = {
      E1: (record) => { const person = record.npcs?.[1]; if (!person) return null; person.name = 'Aldhelm Prufstein'; return { [`npc:${person.id}:name`]: 'Aldhelm Prufstein' }; },
      E2: (record) => { const person = record.npcs?.[1]; if (!person) return null; person.role = 'Harbourmaster'; return { [`npc:${person.id}:role`]: 'Harbourmaster' }; },
      // THE CONSTRUCTED CONTROL: a second name for E1's person. Two writes to one leaf cannot commute (the later wins).
      E1b: (record) => { const person = record.npcs?.[1]; if (!person) return null; person.name = 'Brunhild Ostmark'; return { [`npc:${person.id}:name`]: 'Brunhild Ostmark' }; },
      E5: (record) => {
        const factions = record.powerStructure?.factions || [];
        if (factions.length < 2) return null;
        factions[1].power = Math.max(1, Math.round((factions[1].power || 20) * 0.5));
        renormalizeFactionPower(factions);
        return { [`faction:${factions[1].faction}:power`]: factions[1].power };
      },
      E6: (record) => {
        const factions = record.powerStructure?.factions || [];
        if (factions.length < 2) return null;
        const seated = factions.findIndex((faction) => faction.isGoverning);
        const next = factions.findIndex((faction, at) => at !== seated);
        if (next < 0) return null;
        factions.forEach((faction, at) => { faction.isGoverning = at === next; });
        record.powerStructure.governingName = factions[next].faction;
        return { [`powerSeat:${factions[next].faction}:holder`]: factions[next].faction };
      },
    };
    const chain = (base, config, sequence) => {
      let record = cl(base);
      let R0 = rederive(base, config, EMPTY, ENGINE, DECLARATIONS).record;
      let roots = {};
      for (const id of sequence) {
        const written = cl(record);
        const added = CHAIN_EDITS[id](written, base);
        if (added === null) return null;
        roots = { ...roots, ...added };
        const R1 = rederive(written, config, { roots, worldFacts: {}, minted: {}, phantoms: {} }, ENGINE, DECLARATIONS).record;
        const out = mergeConsequence(written, cl(R0), cl(R1), { edit: { id, opType: id } });
        record = out.record;
        R0 = out.delta.nextBase;
      }
      return record;
    };

    const nonDeterministic = [];
    const undoDrifted = [];
    const powerPairs = [];
    const seatPairs = [];
    let deterministicTrials = 0;
    let undoTrials = 0;
    let constructedPairs = 0;
    for (const row of rows) {
      const { _seed: pin, ...config } = row;
      const key = keyOf(row);
      const base = generateSettlementPipeline(config, null, { seed: pin, customContent: {} });
      for (const sequence of [['E1', 'E5'], ['E5', 'E6'], ['E2', 'E6'], ['E1', 'E6']]) {
        const first = chain(base, config, sequence);
        const second = chain(base, config, sequence);
        if (first === null || second === null) continue;
        deterministicTrials += 1;
        if (h(first) !== h(second)) nonDeterministic.push(`${key} ${sequence.join('->')}`);
      }
      for (const id of ['E2', 'E5']) {
        const first = chain(base, config, [id]);
        const again = chain(base, config, [id]);
        if (first === null || again === null) continue;
        undoTrials += 1;
        if (h(first) !== h(again)) undoDrifted.push(`${key} ${id}`);
      }
      if (!PAIR_ROWS.has(key)) continue;
      for (const [left, right] of [['E1', 'E5'], ['E5', 'E1'], ['E2', 'E5'], ['E5', 'E2'], ['E1', 'E6'], ['E6', 'E1'], ['E2', 'E6'], ['E6', 'E2']]) {
        const forward = chain(base, config, [left, right]);
        const backward = chain(base, config, [right, left]);
        if (forward === null || backward === null) continue;
        const disagrees = h(forward) !== h(backward);
        if (left === 'E5' || right === 'E5') { if (disagrees) powerPairs.push(`${key} ${left}|${right}`); }
        else if (disagrees) seatPairs.push(`${key} ${left}|${right}`);
      }
      const forwardName = chain(base, config, ['E1', 'E1b']);
      const backwardName = chain(base, config, ['E1b', 'E1']);
      if (forwardName !== null && backwardName !== null && h(forwardName) !== h(backwardName)) constructedPairs += 1;
    }
    expect(deterministicTrials, 'the determinism denominator over the whole stride').toBe(252);
    expect(undoTrials, 'the undo-then-re-edit denominator').toBe(126);
    // anchored: the two denominators above are asserted exactly, so neither list is a walk over nothing.
    expect(nonDeterministic, `the same record and the same sequence produced two different towns:\n${nonDeterministic.join('\n')}`).toEqual([]);
    // anchored: as the line above.
    expect(undoDrifted, `a snapshot restore and the same edit again produced a different town:\n${undoDrifted.join('\n')}`).toEqual([]);
    // anchored: the constructed control below disagrees on all five rows, so the pair machinery is live.
    expect(powerPairs, 'THE SHARE EDIT COMMUTES AGAIN: at the tip these pairs disagreed because the '
      + `ladder rewrote a roster between them, which §22.2 item 6 never meant by history:\n${powerPairs.join('\n')}`).toEqual([]);
    // ⛔ RE-CUT 2026-10-01 (the urban band, ODQ §934.86; the chair's judgment under the owner's delegation,
    // vetoable): this positive control was an OBSERVED seat pair that did not commute with a roster edit. At the
    // pre-band base exactly one row showed it (gm-seed-a's town, through one simulation-trace reason). After the band
    // that town is Merchant-oligarchy governed and both orders agree, and a sweep of all 525 golden rows finds no
    // seat pair that disagrees. Seat order-dependence stays ALLOWED (§22.2 item 6 calls it history), so it is
    // measured and printed, never forbidden; the anti-vacuity proof is now constructed (E1b), and it cannot vanish.
    process.stdout.write(`\n[A7] seat pairs that do not commute on the five rows: ${seatPairs.length}\n`);
    expect(constructedPairs, 'THE CONSTRUCTED CONTROL: two names written to one person never commute, so these '
      + 'pairs are really being compared').toBe(PAIR_ROWS.size);
  }, 540_000); // its own budget, carrying the measured figure (CI-FIT point 75, 2026-11-20): 338.5 s on CI's ratchet shard 5 (run 44494042373, past SLOW's 300 s), 213.9 s alone here; 338.5 s x 1.5 -> 540 s

  it('A8 · the constructed events control: a narrative count the history does not carry is restated', () => {
    const row = sample63()[0];
    const { _seed: seed, ...config } = row;
    const town = generateSettlementPipeline(config, null, { seed, customContent: {} });
    const events = town.history.historicalEvents.length;
    expect(events, 'the constructed control needs a history to disagree with').toBeGreaterThan(0);

    // the generated receipt's evidence rows are FROZEN, so the control is planted on a CLONE,
    // exactly as the merge itself only ever writes the private value `mergeTree` cloned for it.
    const planted = cl(town);
    const narrative = rowAt(planted, 'narrative');
    narrative.evidence = String(narrative.evidence).replace(EVENTS_RE, `${events + 3} historical events`);
    const before = recordInvariants(planted).filter((violation) => violation.id === 'V-EVIDENCE-EVENTS');
    expect(before.length, 'THE CONTROL IS LIVE: the town\'s own invariants convict the planted count').toBe(1);

    const cured = mergeConsequence(cl(planted), cl(planted), cl(planted), { edit: null }).record;
    const restated = String(rowAt(cured, 'narrative').evidence).match(EVENTS_RE);
    expect(Number(restated[1]), 'the merge restated the narrative count from the merged history').toBe(cured.history.historicalEvents.length);
    const after = recordInvariants(cured).filter((violation) => violation.id === 'V-EVIDENCE-EVENTS');
    // anchored: the same check convicted the planted record one line above, so zero here is a cure.
    expect(after, `the merged record still carries the planted violation:\n${after.map((violation) => violation.message).join('\n')}`).toEqual([]);
    expect(masked(cured), 'and no character outside the counted digits moved').toBe(masked(planted));
    expect(h({ ...cured, generationCoherenceReceipt: null }), 'and nothing outside the receipt moved at all').toBe(h({ ...planted, generationCoherenceReceipt: null }));
  }, SLOW);
});

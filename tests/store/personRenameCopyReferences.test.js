/**
 * tests/store/personRenameCopyReferences.test.js — POINT 124d, CUT-3, G4 (K12-S20's debts, the fifth READER 124d's F3 and its five
 * surviving mutants X3, X11, X12, X13, X19, `NOTES.md` §13 on lane/reader-124d-5-2026-12-01).
 *
 * F3: THE CLOSED LIST OF THE COPY's NAME REFERENCES (`factionRename.js :: PERSON_COPY_NAME_REFERENCES`) is read FROM the narrative
 * server's own passes: every field a pass's "Return JSON" shape asks to hold a NAME ("<name>", "<name or empty>", "<named party or
 * parties>") is on the list, and the list holds no other. A pass that gains a name-reference field the list lacks reds here (it
 * would otherwise freeze under the old name after a rename).
 * The reader's five holes, each now an assertion: X3 the person-holds guard (a name no card held never follows); X11 a reference
 * matched case-blind (the record compares case kept); X12 a reference matched untrimmed (trimmed, as the record); X13 a blocked
 * reference home never falls to the prose walk (a SERVICE holding the old name blocks the reference, and the sentence rule, which
 * reads no service, would otherwise rewrite a multi-party reference); X19 the holders are asked of the RECORD before the rename,
 * never of the copy (a holder the copy kept after the record lost it does not block).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { REFINEMENT_PASSES } from '../../supabase/functions/generate-narrative/prompts.ts';
import { PERSON_COPY_NAME_REFERENCES, applyNpcRenameToSettlement, personAiCopyPass } from '../../src/domain/factionRename.js';
import { personHoldsNameAlone } from '../../src/domain/personRename.js';
import { applyPersonRenameToAiData } from '../../src/lib/narrativeMutations.js';

/** a placeholder that asks for a name (an entity's), never a refined sentence */
const NAMEISH = /\bnamed?\b|\bpart(?:y|ies)\b|\bperson\b|\bpeople\b|\bnpc\b/i;
/** the name-reference fields of one pass's "Return JSON" shape, as copy paths */
const nameFieldsOf = (spec) => [...String(spec.instruction).matchAll(/"([A-Za-z_]+)":\s*"<([^>"]*)>"/g)]
  .filter((m) => NAMEISH.test(m[2]))
  .map((m) => (/"items":\s*\[/.test(spec.instruction) ? `${spec.snapshotPath}[].${m[1]}` : `${spec.snapshotPath}.${m[1]}`));

describe('F3: the closed list of the copy\'s name references is the passes\' own', () => {
  it('every name-asking field of every refinement pass is on the list, and the list holds no other', () => {
    const found = Object.values(REFINEMENT_PASSES).flatMap(nameFieldsOf).sort();
    expect(found.length, 'anchor: the scan reads the passes').toBeGreaterThanOrEqual(4);
    expect(found).toEqual([...PERSON_COPY_NAME_REFERENCES].sort());
  });
  it('FINAL 6 (10), Y19: EVERY field of every pass\'s shape is CLASSIFIED, a name reference or a named non-name: a new field reds until someone classifies it, however its placeholder is worded', () => {
    /** the fields that hold a sentence or a phrase the model writes, never an entity's name (each read from its pass, 2026-12-02) */
    const NOT_NAMES = ['__opening.arrivalScene', '__opening.pressureSentence', '__opening.settlementReason', '__opening.historicalCharacter',
      '__opening.prominentRelationshipPhrasing', 'coherenceNotes[].note', 'stress[].summary', 'stress[].crisisHook', 'powerStructure.factions[].desc',
      'powerStructure.conflicts[].issue', 'powerStructure.conflicts[].stakes', 'powerStructure.conflicts[].recentConflict', 'history.description',
      'institutions[].desc', 'npcs[].goalShort', 'npcs[].secretWhat', '__safety.viabilitySummary', '__safety.guardEffectivenessDesc', '__safety.safetyDesc',
      '__safety.economicDragDesc', '__safety.desc', 'frictionPoints[].what', 'connectionsMap[].nature', 'dmCompass.twist', 'narrativeNotes.economics',
      'narrativeNotes.services', 'narrativeNotes.power', 'narrativeNotes.defense', 'narrativeNotes.npcs', 'narrativeNotes.history', 'narrativeNotes.resources',
      'narrativeNotes.viability', 'narrativeNotes.plot_hooks'];
    const every = [...new Set(Object.values(REFINEMENT_PASSES).flatMap((spec) => [...String(spec.instruction).matchAll(/"([A-Za-z_]+)":\s*"<([^>"]*)>"/g)]
      .map((m) => (/"items":\s*\[/.test(spec.instruction) ? `${spec.snapshotPath}[].${m[1]}` : `${spec.snapshotPath}.${m[1]}`))))].sort();
    expect(every.length, 'anchor: the inventory reads the passes').toBeGreaterThanOrEqual(30);
    expect(every, 'each field classified, no field twice').toEqual([...new Set([...PERSON_COPY_NAME_REFERENCES, ...NOT_NAMES])].sort());
    expect([...PERSON_COPY_NAME_REFERENCES].filter((p) => NOT_NAMES.includes(p)), 'no field both').toEqual([]);
  });
  it('no other prompt of the narrative server asks for a name in a shape (a pass outside REFINEMENT_PASSES would escape the list)', () => {
    const dir = 'supabase/functions/generate-narrative';
    const all = readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
      .flatMap((f) => [...readFileSync(`${dir}/${f}`, 'utf8').matchAll(/"([A-Za-z_]+)":\s*"<([^>"]*)>"/g)].filter((m) => NAMEISH.test(m[2])).map((m) => m[1]));
    expect(all.sort()).toEqual(['from', 'to', 'via', 'who'].sort());
  });
});

const OLD = 'Fang Sun (the dairy farmer)'; const NEW = 'Odalric Venn';
/** @param {Record<string, any>} [more] */
const record = (more = {}) => ({ name: 'Ashford', npcs: [{ id: 'a', name: OLD }, { id: 'b', name: 'Peiyun Yang' }], institutions: [{ name: 'The Old Mill' }], powerStructure: { factions: [{ faction: 'Merchant Guild' }] }, ...more });
/** the copy after the person's rename, by the store's own path (aiSlice: the record after the rename, the copy before it) */
const renamed = (rec, copy) => {
  const after = JSON.parse(JSON.stringify(rec)); applyNpcRenameToSettlement(after, OLD, NEW);
  return applyPersonRenameToAiData({ aiSettlement: copy, aiDailyLife: null }, OLD, NEW, personAiCopyPass(after, copy, OLD, NEW)).aiSettlement;
};
const withRefs = (rec, who, from = OLD) => ({ ...JSON.parse(JSON.stringify(rec)), connectionsMap: [{ from, to: 'Merchant Guild', via: '', nature: 'reports to' }], frictionPoints: [{ who, what: 'An old grievance.' }] });

describe('the reader\'s five holes, each an assertion', () => {
  it('X3: a name no card of the record held does not "follow alone" (the guard that leaves such a reference as it stood)', () => {
    expect(personHoldsNameAlone(record(), 'Peiyun Yang')).toBe(true);
    expect(personHoldsNameAlone(record(), 'No One Here')).toBe(false);
  });
  it('X11: a reference that differs from the old name only by case stays as it stood (the record compares case kept)', () => {
    const out = renamed(record(), withRefs(record(), OLD.toLowerCase(), OLD.toLowerCase()));
    expect(out.connectionsMap[0].from).toBe(OLD.toLowerCase());
    expect(out.frictionPoints[0].who).toBe(OLD.toLowerCase());
  });
  it('X12: a padded reference that IS the old name takes exactly the new name (trimmed, as the record compares)', () => {
    const out = renamed(record(), withRefs(record(), `  ${OLD} `, ` ${OLD}  `));
    expect(out.connectionsMap[0].from).toBe(NEW);
    expect(out.frictionPoints[0].who).toBe(NEW);
  });
  it('X13: a SERVICE holding the old name blocks the reference whole: a multi-party reference is not walked as prose (control: without it, the reference follows)', () => {
    const svc = { availableServices: { trade: [{ name: OLD }] } };
    const blocked = renamed(record(svc), withRefs(record(svc), `${OLD} and Peiyun Yang`));
    expect(blocked.frictionPoints[0].who).toBe(`${OLD} and Peiyun Yang`);
    expect(blocked.connectionsMap[0].from).toBe(OLD);
    const free = renamed(record(), withRefs(record(), `${OLD} and Peiyun Yang`));
    expect(free.frictionPoints[0].who).toBe(`${NEW} and Peiyun Yang`);
  });
  it('X19: the holders are the RECORD\'s before the rename: a house the copy kept after the record lost it does not block', () => {
    const copy = withRefs(record({ institutions: [{ name: 'The Old Mill' }, { name: OLD }] }), OLD);
    const out = renamed(record(), copy);
    expect(out.connectionsMap[0].from).toBe(NEW);
    expect(out.frictionPoints[0].who).toBe(NEW);
  });
});

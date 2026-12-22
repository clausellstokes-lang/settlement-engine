/**
 * tests/domain/townRename.test.js — POINT 124, unit K2: THE HAZARDS of `domain/townRename.js :: renameTownInRecord` (the
 * measure `docs/chair/2026-11-27/eleventh/rename/build/M3-K2-stored.md`, each rule below one row of its table).
 */
import { describe, it, expect } from 'vitest';
import { renameTownInRecord } from '../../src/domain/townRename.js';
import { applyUserEdit } from '../../src/domain/userEdits.js';

/** @param {Record<string, unknown>} over */
const town = (over = {}) => ({
  id: 's_ford', name: 'Ford', tier: 'village',
  arrivalScene: 'Ford sits where the road meets the river.',
  pressureSentence: "Ford's debt grows, and the salt runs short.",
  stress: { type: 'indebted', summary: 'Ford owes more than it can pay.' },
  stressors: { type: 'indebted', summary: 'Ford owes more than it can pay.' },
  npcs: [{ id: 'npc_a', name: 'Ana Weber' }], institutions: [{ name: 'Market' }],
  history: { historicalEvents: [{ name: 'The Ford Flood', desc: 'Ford flooded.' }] },
  ...over,
});

describe('renameTownInRecord: the stored sentences follow the name, by whole word, and nothing else moves', () => {
  it('rewrites the four homes (and the stressors mirror), a possessive included; every other field is left as it is', () => {
    const before = town();
    const after = renameTownInRecord(before, 'Ford', 'Quillmarsh');
    expect(after.name).toBe('Quillmarsh');
    expect(after.arrivalScene).toBe('Quillmarsh sits where the road meets the river.');
    expect(after.pressureSentence).toBe("Quillmarsh's debt grows, and the salt runs short.");
    expect(after.stress.summary).toBe('Quillmarsh owes more than it can pay.');
    expect(after.stressors.summary).toBe('Quillmarsh owes more than it can pay.');
    expect(after.history).toEqual(before.history); // a stored event is not a home: no field but the homes is touched
    expect(before.arrivalScene, 'the record handed in is not mutated').toBe('Ford sits where the road meets the river.');
  });

  it('a crisis list: every entry\'s summary', () => {
    const after = renameTownInRecord(town({ stress: [{ type: 'famine', summary: 'Ford is hungry.' }, { type: 'plague_onset', summary: 'Ford is sick.' }] }), 'Ford', 'Ashby');
    expect(after.stress.map((/** @type {any} */ e) => e.summary)).toEqual(['Ashby is hungry.', 'Ashby is sick.']);
  });

  it('a name inside a longer word is never rewritten ("Fordham"); a lower-case common word is never rewritten ("salt")', () => {
    const after = renameTownInRecord(town({ name: 'Salt', arrivalScene: 'Salt lies past Fordham; the salt roads meet at Salt.' }), 'Salt', 'Quillmarsh');
    expect(after.arrivalScene).toBe('Quillmarsh lies past Fordham; the salt roads meet at Quillmarsh.');
  });

  it('an occurrence inside another stored proper name is masked ("Ford Abbey", "Ana Ford")', () => {
    const s = town({
      institutions: [{ name: 'Ford Abbey' }], npcs: [{ name: 'Ana Ford' }],
      arrivalScene: 'Ford is ruled from Ford Abbey, and Ana Ford keeps its keys.',
    });
    expect(renameTownInRecord(s, 'Ford', 'Quillmarsh').arrivalScene).toBe('Quillmarsh is ruled from Ford Abbey, and Ana Ford keeps its keys.');
  });

  it('where the old name IS another stored name (a house called Ford), only `name` changes: the rename does not guess', () => {
    const s = town({ institutions: [{ name: 'Ford' }] });
    const after = renameTownInRecord(s, 'Ford', 'Quillmarsh');
    expect(after.name).toBe('Quillmarsh');
    expect(after.arrivalScene).toBe(s.arrivalScene);
    expect(after.stress).toEqual(s.stress);
  });

  it('a Unicode name (Ö, Á), a hyphenated one and a multi-word new name', () => {
    expect(renameTownInRecord(town({ name: 'Ögedeidavan', arrivalScene: 'Ögedeidavan wakes early.' }), 'Ögedeidavan', 'Ásaker').arrivalScene).toBe('Ásaker wakes early.');
    expect(renameTownInRecord(town({ name: 'Dar-al-darya', arrivalScene: 'In Dar-al-darya the tide rules.' }), 'Dar-al-darya', 'Port of Salt').arrivalScene).toBe('In Port of Salt the tide rules.');
  });

  it('a rename back restores the record byte for byte; a no-op rename and a blank name write nothing but what they were handed', () => {
    const s = town();
    // point 124c (C): THE ONE NAMED EXCEPTION, the owner's mark, which after a rename back holds the name the owner set last
    expect(JSON.stringify(renameTownInRecord(renameTownInRecord(s, 'Ford', 'Quillmarsh'), 'Quillmarsh', 'Ford'))).toBe(JSON.stringify({ ...s, nameSetByOwner: 'Ford' }));
    expect(renameTownInRecord(s, 'Ford', 'Ford')).toEqual(s);
    expect(renameTownInRecord(s, 'Ford', '   ')).toEqual(s);
  });
  // RE-AIMED on the owner's word of 2026-12-22 ("if we change the name of something, all of its links' names change as well", R119): it held
  // that an edited description and an edited home keep the old name. The private notes are expected as before: they print no link.
  it('a sentence the DM typed (an edited description, an edited home) says the new name, its ledger\'s value and original with it; the private notes stay as typed', () => {
    const s = town({ dmNotes: 'Ford owes me a favour.', dossierNotes: 'Remember Ford at the next session.', narrativeNotes: 'Ford, in my own words.',
      institutions: [{ name: 'Mill', desc: 'The mill of Ford.' }] });
    applyUserEdit(s.institutions[0], 'desc', 'The old mill of Ford, as I rewrote it.');
    applyUserEdit(s, 'arrivalScene', 'Ford, as I described it to my table.');
    const after = renameTownInRecord(s, 'Ford', 'Quillmarsh');
    expect([after.dmNotes, after.dossierNotes, after.narrativeNotes]).toEqual([s.dmNotes, s.dossierNotes, s.narrativeNotes]);
    expect(after.institutions[0].desc).toBe('The old mill of Quillmarsh, as I rewrote it.');
    expect(after.institutions[0]._userEdits.desc.value, 'the ledger holds the words the page prints').toBe('The old mill of Quillmarsh, as I rewrote it.');
    expect(after.institutions[0]._userEdits.desc.originalValue).toBe('The mill of Quillmarsh.');
    expect(after.arrivalScene, 'an edited home follows the name').toBe('Quillmarsh, as I described it to my table.');
    expect(after._userEdits.arrivalScene.value).toBe('Quillmarsh, as I described it to my table.');
    expect(after._userEdits.arrivalScene.originalValue, 'the engine\'s sentence follows the rename').toBe('Quillmarsh sits where the road meets the river.');
    expect(s._userEdits.arrivalScene.originalValue, 'the record handed in is not mutated').toBe('Ford sits where the road meets the river.');
    expect(s.institutions[0].desc, 'nor its houses').toBe('The old mill of Ford, as I rewrote it.');
    // anchored: the same rename DID rewrite an unedited home of this record
    expect(after.pressureSentence).toBe("Quillmarsh's debt grows, and the salt runs short.");
  });
});

// ── K2-9 (the chair's ruling, 22:38 UTC; READER 124's plants): THE SHIELD's PLACEHOLDER HOLDS NO WORD CHARACTER ────────────
// `rewrite` masked a shielding name as U+E000 + its index in DIGITS + U+E000; U+E000 is no word character, so a town named
// that index had the placeholder rewritten, never restored. The placeholder now carries the index in private-use code points
// only; a name or a home that already holds one of the range is left alone (fail closed).
import { townNameRewrite } from '../../src/domain/townRename.js';
import { applyTownRenameToAiData } from '../../src/lib/narrativeMutations.js';

const PUA = /[\uE000-\uF8FF]/u;
/** a town named `name`, its people the shields, its arrival scene the sentence @param {string} name @param {string[]} people @param {string} scene */
const shielded = (name, people, scene) => ({ id: `s_${name}`, name, tier: 'village', arrivalScene: scene, npcs: people.map((p, i) => ({ id: `npc_${i}`, name: p })), institutions: [] });
/** the record's rename and the AI copy's, by the one rule @param {any} rec @param {string} to */
const both = (rec, to) => {
  const after = renameTownInRecord(rec, rec.name, to);
  const ai = applyTownRenameToAiData({ aiSettlement: { name: rec.name, arrival: rec.arrivalScene } }, rec.name, to, townNameRewrite(rec, rec.name, to));
  return { after, ai };
};

describe('K2-9: a town named a bare number or letter keeps every shielded name, and no placeholder is left behind', () => {
  it('READER 124\'s plant 1: the town "1", people "Lot 1" and "Gate 1", renamed Ford', () => {
    const { after, ai } = both(shielded('1', ['Lot 1', 'Gate 1'], '1 stands where Lot 1 meets Gate 1, and 1 is proud of both.'), 'Ford');
    expect(after.arrivalScene).toBe('Ford stands where Lot 1 meets Gate 1, and Ford is proud of both.');
    expect(ai.aiSettlement.arrival).toBe('Ford stands where Lot 1 meets Gate 1, and Ford is proud of both.');
  });

  it('READER 124\'s plant 2: the town "0", "Fort 0", renamed Ford', () => {
    const { after, ai } = both(shielded('0', ['Fort 0'], '0 stands by Fort 0.'), 'Ford');
    expect(after.arrivalScene).toBe('Ford stands by Fort 0.');
    expect(ai.aiSettlement.arrival).toBe('Ford stands by Fort 0.');
  });

  it('THE PROPERTY: a town named each of "0" to "12", "a" and "I", with thirteen shielded names in one sentence: no private-use character, every shield byte for byte, in the record and the AI copy; a rename back is byte for byte', () => {
    for (const name of [...Array.from({ length: 13 }, (_, i) => String(i)), 'a', 'I']) {
      const people = Array.from({ length: 13 }, (_, i) => `Kel ${name} ${String.fromCharCode(65 + i)}ard`);
      const scene = `${name} keeps ${people.join(', ')}; ${name} is proud of all.`;
      const rec = shielded(name, people, scene);
      const { after, ai } = both(rec, 'Quillmarsh');
      for (const text of [after.arrivalScene, ai.aiSettlement.arrival]) {
        expect(PUA.test(text), `${name}: no placeholder left`).toBe(false);
        for (const p of people) expect(text.includes(p), `${name}: ${p}`).toBe(true);
        expect(text.startsWith('Quillmarsh keeps '), `${name}: the town's own name rewritten`).toBe(true);
        expect(text.endsWith('; Quillmarsh is proud of all.'), name).toBe(true);
      }
      expect(renameTownInRecord(after, 'Quillmarsh', name), `${name}: a rename back (the owner's mark holds the name, point 124c (C))`).toEqual({ ...rec, nameSetByOwner: name });
    }
  });

  it('FAIL CLOSED: a home that already holds a private-use character of the range is left as it is; a name holding one rewrites nothing', () => {
    const scene = 'Ford keeps Ana Ford \uE000 here.';
    const rec = { ...shielded('Ford', ['Ana Ford'], scene), pressureSentence: 'Ford is short of salt.' };
    const after = renameTownInRecord(rec, 'Ford', 'Ashby');
    expect(after.name).toBe('Ashby');
    expect(after.arrivalScene).toBe(scene);
    expect(after.pressureSentence).toBe('Ashby is short of salt.');
    const odd = renameTownInRecord(shielded('Ford', [], 'Ford waits.'), 'Ford', 'Ash\uE002by');
    expect(odd.arrivalScene).toBe('Ford waits.');
    expect(townNameRewrite(rec, 'Ford', 'Ash\uE002by')).toBeNull();
    // READER 124's two fail-closed plants (the chair's note of 22:51 UTC): a home already holding the OLD placeholder's form
    // (U+E000 0 U+E000) is left byte for byte, not filled with the first shield; a NEW name holding it rewrites no home (the
    // choice: the placeholder path is refused, the name alone changes)
    const plant = { ...shielded('Ford', [], 'Ford \uE0000\uE000 lies by Ford Abbey.'), institutions: [{ name: 'Ford Abbey' }] };
    expect(renameTownInRecord(plant, 'Ford', 'Quillmarsh').arrivalScene).toBe('Ford \uE0000\uE000 lies by Ford Abbey.');
    const plain = { ...shielded('Ford', [], 'Ford lies by Ford Abbey.'), institutions: [{ name: 'Ford Abbey' }] };
    const named = renameTownInRecord(plain, 'Ford', 'Qu\uE0000\uE000ill');
    expect(named.name).toBe('Qu\uE0000\uE000ill');
    expect(named.arrivalScene).toBe('Ford lies by Ford Abbey.');
  });
});

describe('the match is whole-word and case-sensitive (the twelfth chair\'s ruling of 20:10 UTC on 2026-11-29, (3))', () => {
  it('a town named Vigil: the name moves; the common noun "vigil", a plural "Vigils" and a festival named for it do not', () => {
    const rec = {
      name: 'Vigil',
      traditions: [{ name: 'The Great Greening Vigil' }],
      pressureSentence: 'A vigil was kept in Vigil all night; the Vigils of the coast came, and The Great Greening Vigil was held.',
    };
    const out = renameTownInRecord(rec, 'Vigil', 'Quillmarsh');
    expect(out.name).toBe('Quillmarsh');
    expect(out.pressureSentence).toBe('A vigil was kept in Quillmarsh all night; the Vigils of the coast came, and The Great Greening Vigil was held.');
    expect(out.traditions[0].name).toBe('The Great Greening Vigil');
  });
});

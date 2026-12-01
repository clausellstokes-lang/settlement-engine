// READER 127 DELTA: the exported classifiers + powerCardId + the door, old vs new government names (tip2 code)
const T = '/home/user/w-e0b8/src';
const { rulerKindOfLabel } = await import(`${T}/domain/facts/rulerKindLabel.js`);
const fp = await import(`${T}/domain/seat/formPatterns.js`);
const { factionArchetype } = await import(`${T}/domain/factionArchetypes.js`);
const { formKindOf } = await import(`${T}/domain/seat/seatTable.js`);
const { officeFamilyOfForm } = await import(`${T}/data/cultureOfficeTitles.js`);
const { governmentMatchName } = await import(`${T}/data/governmentNameAliases.js`);
const { powerCardId } = await import(`${T}/domain/voices/cardIds.js`);
const PAIRS = [['Church Council', 'Temple Council'], ['Ecclesiastical Council', 'High Temple Council'], ['Council of Aldermen', 'Council of Notables'],
  ['Church Council (Ascendant)', 'Temple Council (Ascendant)'], ['church council', 'temple council'], ['Ecclesiastical Council', 'High Temple Council']];
let differ = 0; let n = 0;
const probe = (label, f) => { for (const [o, nw] of PAIRS) { let a, b; try { a = JSON.stringify(f(o)); b = JSON.stringify(f(nw)); } catch (e) { a = b = 'ERR ' + String(e).slice(0, 60); } n += 1; if (a !== b) { differ += 1; console.log('DIFFERS', label, o, a, '|', nw, b); } } };
probe('governmentMatchName', governmentMatchName);
probe('rulerKindOfLabel', rulerKindOfLabel);
probe('orderOfLabel', fp.orderOfLabel); probe('warOfLabel', fp.warOfLabel); probe('faithOfLabel', fp.faithOfLabel);
probe('factionArchetype(name)', factionArchetype); probe('factionArchetype(row)', (x) => factionArchetype({ faction: x }));
probe('formKindOf', formKindOf); probe('officeFamilyOfForm', officeFamilyOfForm); probe('powerCardId', powerCardId);
console.log('probes', n, 'differ', differ);
console.log('anti-vacuity', rulerKindOfLabel('Church Council'), fp.orderOfLabel('Ecclesiastical Council'), factionArchetype('Ecclesiastical Council'), powerCardId('Temple Council'), powerCardId('Church Council'));

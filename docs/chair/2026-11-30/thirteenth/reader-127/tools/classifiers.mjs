// READER 127 Q4: every label/name classifier I found, on the old and the new government names (tip code)
const T = '/home/user/tip/src';
const { rulerKindOfLabel } = await import(`${T}/domain/facts/rulerKindLabel.js`);
const fp = await import(`${T}/domain/seat/formPatterns.js`);
const { factionArchetype } = await import(`${T}/domain/factionArchetypes.js`);
const { formKindOf } = await import(`${T}/domain/seat/seatTable.js`);
const { officeFamilyOfForm } = await import(`${T}/data/cultureOfficeTitles.js`);
const { governmentMatchName } = await import(`${T}/data/governmentNameAliases.js`);
let fam = null; try { fam = await import(`${T}/domain/voices/houseFamily.js`); } catch (e) { fam = { err: String(e).slice(0, 120) }; }
const PAIRS = [['Church Council', 'Temple Council'], ['Ecclesiastical Council', 'High Temple Council'], ['Council of Aldermen', 'Council of Notables']];
const rows = [];
const probe = (label, f) => { for (const [o, n] of PAIRS) { let a, b; try { a = JSON.stringify(f(o)); b = JSON.stringify(f(n)); } catch (e) { a = b = 'ERR ' + String(e).slice(0, 60); } rows.push([label, o, a, n, b, a === b ? 'same' : 'DIFFERS']); } };
probe('rulerKindLabel.js :: rulerKindOfLabel', rulerKindOfLabel);
probe('formPatterns.js :: orderOfLabel', fp.orderOfLabel);
probe('formPatterns.js :: warOfLabel', fp.warOfLabel);
probe('formPatterns.js :: faithOfLabel', fp.faithOfLabel);
probe('factionArchetypes.js :: factionArchetype(name)', factionArchetype);
probe('seatTable.js :: formKindOf', formKindOf);
probe('cultureOfficeTitles.js :: officeFamilyOfForm', officeFamilyOfForm);
probe("conflicts.js:79 isChurch (raw 'Church'/'Theocrat'/'Clergy'/'Bishop')", (g) => g.includes('Church') || g.includes('Theocrat') || g.includes('Clergy') || g.includes('Bishop'));
probe("stressFactions.js:364-367 (religious|church via alias|clergy|temple raw)", (f) => f.toLowerCase().includes('religious') || governmentMatchName(f).toLowerCase().includes('church') || f.toLowerCase().includes('clergy') || f.toLowerCase().includes('temple'));
probe("narrativeGenerator.js:634-638 govIsSecular", (f) => !governmentMatchName(f).toLowerCase().includes('church') && !f.toLowerCase().includes('temple') && !f.toLowerCase().includes('clergy') && !f.toLowerCase().includes('order'));
probe("legacyGenerator.js:151 relPow /church|religio|clergy|temple/", (f) => !!f.toLowerCase().match(/church|religio|clergy|temple/));
probe("governanceNarrative.js:690 RELIGIOUS", (f) => /theocra|relig|church|temple|clerg|eccles|priest|faith|holy/i.test(f));
probe("npcGenerator.js:723-729 relFaction name words (church via alias|temple|clergy|faith)", (f) => governmentMatchName(f).toLowerCase().includes('church') || f.toLowerCase().includes('temple') || f.toLowerCase().includes('clergy') || f.toLowerCase().includes('faith'));
if (fam && !fam.err) { const fn = Object.entries(fam).filter(([k, v]) => typeof v === 'function').map(([k]) => k); rows.push(['houseFamily exports', fn.join(','), '', '', '', '']); for (const k of fn) probe(`houseFamily.js :: ${k}`, (n) => fam[k](n)); } else rows.push(['houseFamily', JSON.stringify(fam), '', '', '', '']);
for (const r of rows) console.log(r.join(' | '));

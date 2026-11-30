#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe c8-income-row-6d: THE BUILT UNIT 6d (LL-12) JUDGED.
 *
 *   CURE=<a tree that holds 6d> TOWNS=300 node c8-income-row-6d.mjs <out.json>
 *
 * 1. THE BIRTH: the generator's label rule moved to `src/domain/criminalIncome.js`. Every birth
 *    of master and of the tree under test, by the same config and seed: equal, canonical JSON.
 * 2. AT REST (unedited births, the resting veil): the criminal income row served, by label;
 *    the rows whose label was composed from a house the veil hides (my c7's count, on this tree).
 * 3. THE SHARE THE DEFAULT VEIL HIDES: `block:power.criminalUnderside` (X-21c, closed by default)
 *    deletes `safetyProfile.blackMarketCapture`, "the black-market capture share". The criminal
 *    row's sentence quotes that figure ("An estimated N% of economic activity flows through
 *    unofficial channels"). How many resting pages still print it, by label.
 * 4. THE MIXED CASE (the chair's question): a label two flags give, or one flag two houses
 *    raise. Each labelling house opened ALONE, the others left hidden: is the row served, and
 *    does it then tell of a flag whose every house is still hidden ("guild-organised", with the
 *    guild hidden and the market shown)?
 * 5. BOTH DIRECTIONS: every labelling house opened: the row is back, as born.
 * 6. A HOUSE HIDDEN BY ADDRESS, NOT WHOLE (its card opened, its description eye closed): the row stays.
 * 7. THE BLOCK (unit 6i, LL-12 as re-ruled 13:08): every criminal income row belongs to X-21c's
 *    `block:power.criminalUnderside`. The same measures with that block OPENED by the DM (the row
 *    may then show; the house rule and the mixed case decide), and every labelling house opened
 *    with the block left CLOSED (the row must stay away).
 */
import { writeFileSync } from 'node:fs';
import { CURE, MASTER, TOWNS, tree, configSweep, birth, seedOf, json, canon, overridesOf, now } from './lib.mjs';

const out = process.argv[2] || 'c8-income-row-6d.json';
const C = await tree(CURE); const M = await tree(MASTER); const cfg = configSweep(MASTER);
const KIND = { hasGuild: /guild|thieves/i, hasMarket: /black market|underground/i, hasSmuggling: /smuggl|front/i };
const NEEDS = { "Thieves' Guild Revenue": ['hasGuild'], 'Criminal Syndicate Revenue': ['hasGuild', 'hasMarket'], 'Smuggling Network Revenue': ['hasSmuggling'] };
const WORDS = { hasGuild: /guild/i, hasMarket: /black market|syndicate/i, hasSmuggling: /smuggl/i };
const norm = (n) => String(n).toLowerCase();
const crimRow = (page) => (page.economicState?.incomeSources || []).find(r => r && r.isCriminal) || null;
const R = { probe: 'c8-income-row-6d', at: now(), tree: CURE, towns: TOWNS, birthsEqual: 0, birthsDiffer: [],
  bornRow: {}, restRow: {}, restRowComposedFromHiddenOnly: {}, restPagesPrintingTheCaptureShare: {}, restPagesWithCaptureField: 0,
  mixed: { townsWithTwoOrMoreLabellingHouses: 0, openings: 0, rowServed: 0, rowServedTellingOfAFlagWhollyHidden: {}, examples: [] },
  allOpened: { towns: 0, rowBackAsBorn: 0, differ: [] }, byAddress: { cases: 0, rowStays: 0 },
  blockOpen: { restRow: {}, composedFromHiddenOnly: {}, mixed: { openings: 0, rowServed: 0, telling: {} }, allHousesOpened: { towns: 0, rowBackAsBorn: 0 }, captureFieldBack: 0 },
  blockClosedAllHousesOpened: { towns: 0, rowServed: 0 } };
const BLOCK = { address: 'block:power.criminalUnderside', hidden: false };
for (let k = 0; k < TOWNS; k += 1) {
  const bornM = json(birth(M, cfg, k)); const bornC = json(birth(C, cfg, k));
  if (canon(bornM) === canon(bornC)) R.birthsEqual += 1; else R.birthsDiffer.push(seedOf(k));
  const born = bornC;
  const bornRow = crimRow(born);
  if (!bornRow) continue;
  R.bornRow[bornRow.source] = (R.bornRow[bornRow.source] || 0) + 1;
  const pub = C.V.galleryPayloadFor(born, {});
  const rest = C.V.projectShareVeil(pub, overridesOf(C));
  const row = crimRow(rest);
  const idOf = (h) => String(C.V.CARD_KINDS.institution.idOf(h));
  const shownAt = (page) => new Set((page.institutions || []).map(h => h.name));
  const crim = (born.economicState?.safetyProfile?.criminalInstitutions || []).map(String);
  const houses = pub.institutions || [];
  const byFlag = Object.fromEntries(Object.entries(KIND).map(([f, re]) => [f, houses.filter(h => crim.some(n => re.test(n) && norm(n) === norm(h.name)))]));
  const tells = (page, r) => (NEEDS[r.source] || []).filter(f => byFlag[f].length && byFlag[f].every(h => !shownAt(page).has(h.name)) && (WORDS[f].test(r.source) || WORDS[f].test(String(r.desc || ''))));
  if (rest.economicState?.safetyProfile && 'blackMarketCapture' in rest.economicState.safetyProfile) R.restPagesWithCaptureField += 1;
  if (row) {
    R.restRow[row.source] = (R.restRow[row.source] || 0) + 1;
    if (/An estimated \d+% of economic activity/.test(String(row.desc || ''))) R.restPagesPrintingTheCaptureShare[row.source] = (R.restPagesPrintingTheCaptureShare[row.source] || 0) + 1;
    const needs = NEEDS[row.source] || [];
    if (needs.length && needs.every(f => byFlag[f].every(h => !shownAt(rest).has(h.name)))) R.restRowComposedFromHiddenOnly[row.source] = (R.restRowComposedFromHiddenOnly[row.source] || 0) + 1;
  }
  // 7. the block opened, the houses as they rest
  const open = C.V.projectShareVeil(pub, overridesOf(C, [BLOCK]));
  const orow = crimRow(open);
  if (open.economicState?.safetyProfile && 'blackMarketCapture' in open.economicState.safetyProfile) R.blockOpen.captureFieldBack += 1;
  if (orow) {
    R.blockOpen.restRow[orow.source] = (R.blockOpen.restRow[orow.source] || 0) + 1;
    const n2 = NEEDS[orow.source] || [];
    if (n2.length && n2.every(f => byFlag[f].every(h => !shownAt(open).has(h.name)))) R.blockOpen.composedFromHiddenOnly[orow.source] = (R.blockOpen.composedFromHiddenOnly[orow.source] || 0) + 1;
  }
  const needs = NEEDS[bornRow.source] || [];
  const labelling = [...new Set(needs.flatMap(f => byFlag[f]))];
  if (!labelling.length) continue;
  const openAll = labelling.map(h => ({ address: `card:institution:${idOf(h)}`, hidden: false }));
  R.blockOpen.allHousesOpened.towns += 1;
  const bo = crimRow(C.V.projectShareVeil(pub, overridesOf(C, [BLOCK, ...openAll])));
  if (bo && canon(bo) === canon(bornRow)) R.blockOpen.allHousesOpened.rowBackAsBorn += 1;
  R.blockClosedAllHousesOpened.towns += 1;
  if (crimRow(C.V.projectShareVeil(pub, overridesOf(C, openAll)))) R.blockClosedAllHousesOpened.rowServed += 1;
  if (labelling.length >= 2) for (const h of labelling) {
    R.blockOpen.mixed.openings += 1;
    const page = C.V.projectShareVeil(pub, overridesOf(C, [BLOCK, { address: `card:institution:${idOf(h)}`, hidden: false }]));
    const r = crimRow(page);
    if (!r) continue;
    R.blockOpen.mixed.rowServed += 1;
    // 8. (added for 6i) the row served in the mixed case: what it is, and does its LABEL spell the roster name, less
    //    its rank, of a house STILL hidden (two houses raise one flag: a thieves' guild hidden, another guild opened)?
    const stillHidden = labelling.filter(x => !shownAt(page).has(x.name));
    const bare = (n) => norm(n).replace(/\s*\([^)]*\)\s*$/, '');
    const spelt = stillHidden.filter(x => norm(r.source).includes(bare(x.name)));
    (R.blockOpen.mixed.servedByLabel ||= {})[r.source] = (R.blockOpen.mixed.servedByLabel[r.source] || 0) + 1;
    if (spelt.length) { (R.blockOpen.mixed.labelSpellsAStillHiddenHouse ||= []).push({ town: seedOf(k), row: r.source, opened: h.name, stillHiddenAndSpelt: spelt.map(x => x.name) }); }
    if ((R.blockOpen.mixed.examples ||= []).length < 6) R.blockOpen.mixed.examples.push({ town: seedOf(k), row: r.source, opened: h.name, stillHidden: stillHidden.map(x => x.name), desc: String(r.desc).slice(0, 110) });
    const t = tells(page, r);
    if (t.length) { const key = `${r.source} | opened: ${h.name} | wholly hidden: ${t.join('+')}`; R.blockOpen.mixed.telling[key] = (R.blockOpen.mixed.telling[key] || 0) + 1; }
  }
  // 5. every labelling house opened
  R.allOpened.towns += 1;
  const allOpen = C.V.projectShareVeil(pub, overridesOf(C, labelling.map(h => ({ address: `card:institution:${idOf(h)}`, hidden: false }))));
  const back = crimRow(allOpen);
  if (back && canon(back) === canon(bornRow)) R.allOpened.rowBackAsBorn += 1; else if (R.allOpened.differ.length < 6) R.allOpened.differ.push(`${seedOf(k)}: ${back ? back.source : 'NO ROW'}`);
  // 6. a labelling house opened, its description eye closed
  const h0 = labelling[0];
  R.byAddress.cases += 1;
  const byAddr = C.V.projectShareVeil(pub, overridesOf(C, [...labelling.map(h => ({ address: `card:institution:${idOf(h)}`, hidden: false })), { address: `field:institution:${idOf(h0)}:description`, hidden: true }]));
  if (crimRow(byAddr)) R.byAddress.rowStays += 1;
  // 4. the mixed case
  if (labelling.length < 2) continue;
  R.mixed.townsWithTwoOrMoreLabellingHouses += 1;
  for (const h of labelling) {
    R.mixed.openings += 1;
    const page = C.V.projectShareVeil(pub, overridesOf(C, [{ address: `card:institution:${idOf(h)}`, hidden: false }]));
    const r = crimRow(page);
    if (!r) continue;
    R.mixed.rowServed += 1;
    const t = tells(page, r);
    if (t.length) {
      const key = `${r.source} | opened: ${h.name} | wholly hidden: ${t.join('+')}`;
      R.mixed.rowServedTellingOfAFlagWhollyHidden[key] = (R.mixed.rowServedTellingOfAFlagWhollyHidden[key] || 0) + 1;
      if (R.mixed.examples.length < 8) R.mixed.examples.push({ town: seedOf(k), opened: h.name, stillHidden: labelling.filter(x => x !== h).map(x => x.name), row: r.source, desc: String(r.desc).slice(0, 130) });
    }
  }
  if ((k + 1) % 50 === 0) console.error(`${k + 1}/${TOWNS}`);
}
writeFileSync(out, JSON.stringify(R, null, 1));
console.log(JSON.stringify({ tree: R.tree, towns: R.towns, birthsEqualToMaster: R.birthsEqual, birthsDiffer: R.birthsDiffer.length }));
console.log('the criminal row as born   :', JSON.stringify(R.bornRow));
console.log('the criminal row at rest   :', JSON.stringify(R.restRow));
console.log('  composed from hidden houses only, still served:', JSON.stringify(R.restRowComposedFromHiddenOnly));
console.log('  resting pages whose row prints "An estimated N%..." :', JSON.stringify(R.restPagesPrintingTheCaptureShare), '| resting pages that still hold safetyProfile.blackMarketCapture:', R.restPagesWithCaptureField);
console.log('THE MIXED CASE:', JSON.stringify({ towns: R.mixed.townsWithTwoOrMoreLabellingHouses, housesOpenedAlone: R.mixed.openings, rowServed: R.mixed.rowServed }));
for (const [key, n] of Object.entries(R.mixed.rowServedTellingOfAFlagWhollyHidden).sort((a, b) => b[1] - a[1])) console.log(`   ${String(n).padStart(4)}  ${key}`);
for (const e of R.mixed.examples.slice(0, 4)) console.log('   e.g.', JSON.stringify(e));
console.log('EVERY LABELLING HOUSE OPENED:', JSON.stringify(R.allOpened));
console.log('OPENED, ITS DESCRIPTION EYE CLOSED:', JSON.stringify(R.byAddress));
console.log('THE BLOCK power.criminalUnderside OPENED BY THE DM:', JSON.stringify(R.blockOpen));
console.log('THE BLOCK CLOSED, EVERY LABELLING HOUSE OPENED:', JSON.stringify(R.blockClosedAllHousesOpened));

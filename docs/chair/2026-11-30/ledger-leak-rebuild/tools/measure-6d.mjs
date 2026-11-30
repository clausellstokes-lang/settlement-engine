#!/usr/bin/env node
/**
 * 6d's MEASURE (LL-12, the chair, client-only): THE CRIMINAL INCOME ROW whose label the
 * generator derives from roster houses, at the reader's resting veil.
 *
 *   CURE=<tree judged> BASE=<the cure before 6d> MASTER=<master> RD=272 R2=300 node measure-6d.mjs <out.json>
 *
 * Births: the rebuild's plan (`scripts/deep-profile-generations.mjs :: configForIndex`, i = 3 + 37k,
 * seed `rd-<i>`, k < RD) and the reader's (i = 11 + 53k, seed `r2-<i>`, k < R2; r2-8279 is k = 156).
 * Born by MASTER's generator; CURE's generator must give the same bytes (6d moves the label rule
 * into the domain and the birth must not move).
 *
 * THE MODEL (spelled HERE, independently of the product, so it can judge the product):
 *   the row: `economicState.incomeSources[]` with `isCriminal`; its label from the generator's
 *   flags over `safetyProfile.criminalInstitutions` (guild|thieves -> guild; black market|
 *   underground -> market; smuggl|front -> smuggling). The flags a label NEEDS: Criminal
 *   Syndicate Revenue {guild, market}; Thieves' Guild Revenue {guild}; Smuggling Network
 *   Revenue {smuggling}; the generic rows none.
 *   An entry is HIDDEN when it names (whole words, any case) a roster house hidden whole at the
 *   resting veil and no shown roster house carries it exactly. The row's labelling houses are ALL
 *   hidden when no SHOWN entry raises any flag the label needs. A VISIBLE POWER of the name: a
 *   served power (`powerStructure.factions[].faction` or the roster's `factions[].name`) whose name
 *   holds the label less " Revenue" (whole words, any case).
 *   6d withholds: all labelling houses hidden AND no visible power of the name.
 *   The mixed case: a label needing two flags, one raised only by hidden houses, one by a shown one.
 *
 * The page: the reader's page (`src/lib/gallery.js :: sanitizeDossier`'s expression), live and
 * snapshot, at the resting veil. Nothing here writes to any tree.
 */
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const CURE = process.env.CURE;
const BASE = process.env.BASE;
const MASTER = process.env.MASTER;
const RD = Number(process.env.RD ?? 272);
const R2 = Number(process.env.R2 ?? 300);
const out = process.argv[2] || 'measure-6d.json';
if (!CURE || !BASE || !MASTER) { console.error('CURE, BASE and MASTER are required'); process.exit(2); }
const load = (root, p) => import(pathToFileURL(`${root}/${p}`).href);
const tree = async (root) => ({
  P: await load(root, 'src/domain/display/publicSafe.js'),
  V: await load(root, 'src/domain/display/galleryVeil.js'),
  U: await load(root, 'src/domain/userEdits.js'),
  G: await load(root, 'src/generators/generateSettlementPipeline.js'),
});
const C = await tree(CURE); const B = await tree(BASE); const M = await tree(MASTER);
const sweepSrc = readFileSync(`${MASTER}/scripts/deep-profile-generations.mjs`, 'utf8');
const configForIndex = new Function(`${sweepSrc.slice(sweepSrc.indexOf('const TIERS'), sweepSrc.indexOf('// ── numeric accumulator'))}; return configForIndex;`)();

const json = (v) => JSON.parse(JSON.stringify(v));
const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.fromEntries(Object.keys(x).sort().map(key => [key, x[key]])) : x);
const sha = (v) => createHash('sha256').update(canon(v)).digest('hex').slice(0, 16);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = (n) => new RegExp(`(?:^|[^A-Za-z0-9])${esc(n)}(?:$|[^A-Za-z0-9])`, 'i');
function leaves(v, p = '', o = []) { if (typeof v === 'string') o.push([p, v]); else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${p}[${i}]`, o)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, p ? `${p}.${k}` : k, o); return o; }

// THE MODEL
const flagsOf = (list) => ({
  guild: list.some(n => n.toLowerCase().includes('guild') || n.toLowerCase().includes('thieves')),
  market: list.some(n => n.toLowerCase().includes('black market') || n.toLowerCase().includes('underground')),
  smuggling: list.some(n => n.toLowerCase().includes('smuggl') || n.toLowerCase().includes('front')),
});
const NEEDS = { 'Criminal Syndicate Revenue': ['guild', 'market'], "Thieves' Guild Revenue": ['guild'], 'Smuggling Network Revenue': ['smuggling'] };

// THE CHANNELS
const restOverrides = (T) => T.V.writeShareVeil({}, []);
const readerPage = (T, row) => {
  const o = row.gallery_member_overrides;
  const share = T.V.readShareMode(o);
  const source = share.mode === 'snapshot' && share.snapshot ? share.snapshot : row.data;
  return T.V.projectShareVeil(T.P.toPublicSafe(source, { full: row.gallery_share_dm === true, memberOverrides: o }), o);
};
const live = (T, clean) => readerPage(T, { data: clean, gallery_share_dm: false, gallery_member_overrides: restOverrides(T) });
const snap = (T, clean) => readerPage(T, { data: clean, gallery_share_dm: false, gallery_member_overrides: T.V.writeShareVeil({}, [], { mode: 'snapshot', at: '2026-11-30T00:00:00.000Z', snapshot: T.V.galleryPayloadFor(clean, {}) }) });
const opened = (T, clean) => {
  const pub = T.V.galleryPayloadFor(clean, {});
  const houses = T.V.defaultVeilFor(pub).filter(d => d.address.startsWith('card:institution:')).map(d => ({ address: d.address, hidden: false }));
  return T.V.projectShareVeil(pub, T.V.writeShareVeil({}, houses));
};
const crimRow = (doc) => (doc?.economicState?.incomeSources || []).find(r => r && r.isCriminal) || null;
const pctSum = (doc) => (doc?.economicState?.incomeSources || []).reduce((a, r) => a + (Number(r?.percentage) || 0), 0);

// the owner's record and Revert: every editable field typed over by each tree's own edit module.
const PATHS = { npc: ['npcs'], institution: ['institutions'], faction: ['powerStructure', 'factions'], conflict: ['powerStructure', 'conflicts'], hook: ['hooks'], plotHook: ['plotHooks'], condition: ['activeConditions'], supplyChain: ['supplyChains'], historicalEvent: ['history', 'historicalEvents'], currentTension: ['history', 'currentTensions'], crisis: ['stress'] };
const entitiesOf = (s, kind) => { if (kind === 'settlement') return [s]; let r = s; for (const g of PATHS[kind] || ['∅']) r = r == null ? r : r[g]; if (kind === 'crisis' && r && typeof r === 'object' && !Array.isArray(r)) return [r]; return Array.isArray(r) ? r.filter(Boolean) : []; };
const at = (o, p) => p.split('.').reduce((r, k) => (r == null ? r : r[k]), o);
const typed = (v, tag) => ((v && typeof v === 'object' && !Array.isArray(v)) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === 'string' ? `typed ${k} ${tag}` : x])) : `typed ${tag}`);
function edited(clean, U) {
  const rec = json(clean);
  for (const kind of Object.keys(U.EDITABLE_FIELDS)) entitiesOf(rec, kind).forEach((e, i) => { for (const p of U.EDITABLE_FIELDS[kind]) U.applyUserEdit(e, p, typed(at(e, p), `${kind}${i}${p}`), { editedAt: '2026-11-30T00:00:00.000Z' }); });
  return rec;
}
const revertAll = (r, U) => { const x = json(r); for (const { entity, path } of U.walkUserEdits(x)) U.revertUserEdit(entity, path); return x; };

const R = {
  at: new Date().toISOString(), trees: { CURE, BASE, MASTER }, births: { rd: RD, r2: R2 }, towns: 0, withCriminalRow: 0,
  byLabel: {}, // label -> { born, servedMaster, servedBase, servedCure, allLabellingHidden, withPowerOfName, withheldByModel, mixed, ... }
  withheld: [], mixed: [], withPower: [], flagAlsoShown: [],
  pageEffect: { sectionEmptied: 0, labelElsewhereOnPage: 0, pctSumBefore: [], pctSumAfter: [] },
  cureAgreesWithModel: { live: 0, snapshot: 0, of: 0, disagreements: [] },
  cureEqualsBaseLessRow: { live: 0, snapshot: 0, of: 0 },
  equal: { birthsCureVsMaster: 0, everyHouseOpenedCureVsMaster: 0, everyHouseOpenedCureVsBase: 0, fullCureVsMaster: 0, dmShareCureVsMaster: 0, ownerRecordCureVsMaster: 0, ownerRevertCureVsMaster: 0, nothingHiddenTowns: 0, nothingHiddenCureVsBase: 0, nothingHiddenCureVsMaster: 0, untouchedTownsCureVsBase: 0, untouchedTowns: 0 },
};
const plan = [...Array.from({ length: RD }, (_, k) => ({ i: 3 + 37 * k, seed: `rd-${3 + 37 * k}` })), ...Array.from({ length: R2 }, (_, k) => ({ i: 11 + 53 * k, seed: `r2-${11 + 53 * k}` }))];
for (const { i, seed } of plan) {
  R.towns += 1;
  const clean = json(M.G.generateSettlementPipeline({ ...configForIndex(i) }, null, { seed, customContent: {} }));
  if (sha(clean) === sha(json(C.G.generateSettlementPipeline({ ...configForIndex(i) }, null, { seed, customContent: {} })))) R.equal.birthsCureVsMaster += 1;
  // the DM's own views and the opened houses
  if (sha(C.P.toPublicSafe(clean, { full: true })) === sha(M.P.toPublicSafe(clean, { full: true }))) R.equal.fullCureVsMaster += 1;
  if (sha(C.V.galleryPayloadFor(clean, { shareDm: true })) === sha(M.V.galleryPayloadFor(clean, { shareDm: true }))) R.equal.dmShareCureVsMaster += 1;
  const openC = sha(opened(C, clean));
  if (openC === sha(opened(M, clean))) R.equal.everyHouseOpenedCureVsMaster += 1;
  if (openC === sha(opened(B, clean))) R.equal.everyHouseOpenedCureVsBase += 1;
  const recC = edited(clean, C.U); const recM = edited(clean, M.U);
  if (sha(recC) === sha(recM)) R.equal.ownerRecordCureVsMaster += 1;
  if (sha(revertAll(recC, C.U)) === sha(revertAll(recM, M.U))) R.equal.ownerRevertCureVsMaster += 1;

  const pages = { master: live(M, clean), base: live(B, clean), cure: live(C, clean) };
  const snaps = { base: snap(B, clean), cure: snap(C, clean) };
  const pub = C.P.toPublicSafe(clean);
  const shownNames = (pages.base.institutions || []).map(h => String(h.name));
  const shownSet = new Set(shownNames);
  const hiddenNames = (pub.institutions || []).map(h => String(h.name)).filter(n => !shownSet.has(n));
  if (!hiddenNames.length) {
    R.equal.nothingHiddenTowns += 1;
    if (sha(pages.cure) === sha(pages.base)) R.equal.nothingHiddenCureVsBase += 1;
    if (sha(pages.cure) === sha(pages.master)) R.equal.nothingHiddenCureVsMaster += 1;
  }
  const row = crimRow(clean);
  let modelWithholds = false;
  if (row) {
    R.withCriminalRow += 1;
    const label = row.source;
    const L = (R.byLabel[label] ||= { born: 0, servedMaster: 0, servedBase: 0, servedCure: 0, allLabellingHidden: 0, withPowerOfName: 0, withheldByModel: 0, mixed: 0 });
    L.born += 1;
    if (crimRow(pages.master)?.source === label) L.servedMaster += 1;
    const baseServes = crimRow(pages.base)?.source === label;
    if (baseServes) L.servedBase += 1;
    if (crimRow(pages.cure)?.source === label) L.servedCure += 1;
    const crim = clean.economicState?.safetyProfile?.criminalInstitutions || [];
    const hiddenEntry = (e) => hiddenNames.some(n => words(n).test(e)) && !shownNames.some(n => n.toLowerCase() === e.toLowerCase());
    const shownFlags = flagsOf(crim.filter(e => !hiddenEntry(e)));
    const hiddenFlags = flagsOf(crim.filter(hiddenEntry));
    const needs = NEEDS[label] || [];
    const allHidden = needs.length > 0 && !needs.some(f => shownFlags[f]);
    const name = label.replace(/ Revenue$/, '');
    const powers = [...(pages.base.powerStructure?.factions || []).map(f => f?.faction), ...(pages.base.factions || []).map(f => f?.name)].filter(n => typeof n === 'string');
    const power = powers.some(n => words(name).test(n));
    if (allHidden) L.allLabellingHidden += 1;
    if (allHidden && power) { L.withPowerOfName += 1; R.withPower.push({ seed, label, powers: powers.filter(n => words(name).test(n)) }); }
    modelWithholds = allHidden && !power && baseServes;
    // a needed flag raised by a hidden house AND by a shown one: stays (a shown house still labels it)
    if (needs.some(f => shownFlags[f] && hiddenFlags[f])) { L.flagAlsoShown = (L.flagAlsoShown || 0) + 1; R.flagAlsoShown.push({ seed, label, shownFlags, hiddenFlags }); }
    if (needs.length > 1 && needs.some(f => shownFlags[f]) && needs.some(f => !shownFlags[f] && hiddenFlags[f])) {
      L.mixed += 1;
      R.mixed.push({ seed, label, shownFlags, hiddenFlags, servedBase: baseServes, desc: row.desc });
    }
    if (allHidden && !power) {
      L.withheldByModel += baseServes ? 1 : 0;
      const after = json(pages.base);
      after.economicState.incomeSources = after.economicState.incomeSources.filter(r => !(r && r.isCriminal && r.source === label));
      if (baseServes) {
        R.withheld.push({ seed, tier: clean.tier, label, pct: row.percentage, hidden: hiddenNames, criminalInstitutions: crim, powers });
        if (!after.economicState.incomeSources.length) R.pageEffect.sectionEmptied += 1;
        if (leaves(after).some(([, t]) => t.includes(label))) R.pageEffect.labelElsewhereOnPage += 1;
        R.pageEffect.pctSumBefore.push(pctSum(pages.base)); R.pageEffect.pctSumAfter.push(pctSum(after));
        R.cureEqualsBaseLessRow.of += 1;
        if (sha(after) === sha(pages.cure)) R.cureEqualsBaseLessRow.live += 1;
        const afterSnap = json(snaps.base);
        afterSnap.economicState.incomeSources = afterSnap.economicState.incomeSources.filter(r => !(r && r.isCriminal && r.source === label));
        if (sha(afterSnap) === sha(snaps.cure)) R.cureEqualsBaseLessRow.snapshot += 1;
      }
    }
    // does the judged tree agree with the model (served iff base serves and the model does not withhold)?
    if (baseServes) {
      R.cureAgreesWithModel.of += 1;
      const want = !modelWithholds;
      const gotLive = crimRow(pages.cure)?.source === label; const gotSnap = crimRow(snaps.cure)?.source === label;
      if (gotLive === want) R.cureAgreesWithModel.live += 1;
      if (gotSnap === want) R.cureAgreesWithModel.snapshot += 1;
      if (gotLive !== want || gotSnap !== want) R.cureAgreesWithModel.disagreements.push({ seed, label, want, gotLive, gotSnap });
    }
  }
  if (!modelWithholds) {
    R.equal.untouchedTowns += 1;
    if (sha(pages.cure) === sha(pages.base) && sha(snaps.cure) === sha(snaps.base)) R.equal.untouchedTownsCureVsBase += 1;
  }
}
const sum = (a) => a.reduce((x, y) => x + y, 0);
R.pageEffect.pctSumBeforeMeanOver = R.pageEffect.pctSumBefore.length ? sum(R.pageEffect.pctSumBefore) / R.pageEffect.pctSumBefore.length : null;
R.pageEffect.pctSumAfterMeanOver = R.pageEffect.pctSumAfter.length ? sum(R.pageEffect.pctSumAfter) / R.pageEffect.pctSumAfter.length : null;
writeFileSync(out, JSON.stringify(R, null, 1));
console.log(JSON.stringify({ towns: R.towns, withCriminalRow: R.withCriminalRow, byLabel: R.byLabel, withheld: R.withheld.map(w => `${w.seed} ${w.label} ${w.pct}%`), mixed: R.mixed.map(m => `${m.seed} ${m.label}`), withPower: R.withPower.map(w => `${w.seed} ${w.label} [${w.powers.join(', ')}]`), flagAlsoShown: R.flagAlsoShown.length, pageEffect: { ...R.pageEffect, pctSumBefore: undefined, pctSumAfter: undefined }, cureAgreesWithModel: { ...R.cureAgreesWithModel, disagreements: R.cureAgreesWithModel.disagreements.slice(0, 10) }, cureEqualsBaseLessRow: R.cureEqualsBaseLessRow, equal: R.equal }, null, 1));

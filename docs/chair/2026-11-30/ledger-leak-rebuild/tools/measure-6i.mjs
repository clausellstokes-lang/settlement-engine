#!/usr/bin/env node
/**
 * 6i's MEASURE (LL-12 completed, the chair, client-only): THE CRIMINAL INCOME ROW at the
 * reader's veil, (a) the mixed case and (b) the block `power.criminalUnderside`.
 *
 *   CURE=<tree judged> BASE=<the tree before 6i> MASTER=<master> RD=272 R2=300 node measure-6i.mjs <out.json>
 *
 * Births: as measure-6d.mjs (the rebuild's `rd-<3+37k>`, the reader's `r2-<11+53k>`), born by
 * MASTER's generator; CURE's must give the same bytes.
 *
 * THE MODEL (spelled HERE, independently of the product):
 *   the row: `economicState.incomeSources[]` with `isCriminal`. Its label from the generator's
 *   flags (guild|thieves -> guild; black market|underground -> market; smuggl|front -> smuggling):
 *   guild and market -> Criminal Syndicate Revenue; guild -> Thieves' Guild Revenue; smuggling ->
 *   Smuggling Network Revenue; else the generic rows (Shadow Economy (untaxed) at 20% or more,
 *   Black Market Revenue). An entry of `criminalInstitutions` is HIDDEN when it names (whole words,
 *   any case) a roster house hidden whole and no shown house carries it exactly.
 *   THE BLOCK CLOSED: no criminal row is served (it quotes the capture share the block hides).
 *   THE BLOCK OPEN: a generic row is served; a house-labelled row is served iff the label the
 *   SHOWN entries give equals the row's label (rule (a)) or a visible power carries the name
 *   (LL-11 (2): `powerStructure.factions[].faction` or the roster's `factions[].name` holding the
 *   label less " Revenue", whole words).
 *   LL-7 stands beside it: a row whose label or sentence names a house hidden whole goes ("Smuggling
 *   Network Revenue" while the house "Smuggling network" is hidden).
 *
 * The page: the reader's page (`src/lib/gallery.js :: sanitizeDossier`'s expression), live and
 * snapshot. Nothing here writes to any tree.
 */
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const CURE = process.env.CURE;
const BASE = process.env.BASE;
const MASTER = process.env.MASTER;
const RD = Number(process.env.RD ?? 272);
const R2 = Number(process.env.R2 ?? 300);
const out = process.argv[2] || 'measure-6i.json';
if (!CURE || !BASE || !MASTER) { console.error('CURE, BASE and MASTER are required'); process.exit(2); }
const load = (root, p) => import(pathToFileURL(`${root}/${p}`).href);
const tree = async (root) => ({
  P: await load(root, 'src/domain/display/publicSafe.js'),
  V: await load(root, 'src/domain/display/galleryVeil.js'),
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
const QUOTE_RE = /% of economic activity flows through unofficial channels/;
function leaves(v, o = []) { if (typeof v === 'string') o.push(v); else if (Array.isArray(v)) v.forEach(x => leaves(x, o)); else if (v && typeof v === 'object') for (const x of Object.values(v)) leaves(x, o); return o; }

// THE MODEL
const flagsOf = (list) => ({
  guild: list.some(n => n.toLowerCase().includes('guild') || n.toLowerCase().includes('thieves')),
  market: list.some(n => n.toLowerCase().includes('black market') || n.toLowerCase().includes('underground')),
  smuggling: list.some(n => n.toLowerCase().includes('smuggl') || n.toLowerCase().includes('front')),
});
const labelOf = (f, bmc) => (f.guild && f.market ? 'Criminal Syndicate Revenue' : f.guild ? "Thieves' Guild Revenue" : f.smuggling ? 'Smuggling Network Revenue' : bmc >= 20 ? 'Shadow Economy (untaxed)' : 'Black Market Revenue');
const NEEDS = { 'Criminal Syndicate Revenue': ['guild', 'market'], "Thieves' Guild Revenue": ['guild'], 'Smuggling Network Revenue': ['smuggling'] };
const BLOCK = 'block:power.criminalUnderside';
const BLOCK_OPEN = { address: BLOCK, hidden: false };

// THE CHANNELS
const readerPage = (T, row) => {
  const o = row.gallery_member_overrides;
  const share = T.V.readShareMode(o);
  const source = share.mode === 'snapshot' && share.snapshot ? share.snapshot : row.data;
  return T.V.projectShareVeil(T.P.toPublicSafe(source, { full: row.gallery_share_dm === true, memberOverrides: o }), o);
};
const live = (T, clean, deltas = []) => readerPage(T, { data: clean, gallery_share_dm: false, gallery_member_overrides: T.V.writeShareVeil({}, deltas) });
const snap = (T, clean, deltas = []) => readerPage(T, { data: clean, gallery_share_dm: false, gallery_member_overrides: T.V.writeShareVeil({}, deltas, { mode: 'snapshot', at: '2026-11-30T00:00:00.000Z', snapshot: T.V.galleryPayloadFor(clean, {}) }) });
const houseDeltas = (T, clean) => T.V.defaultVeilFor(T.V.galleryPayloadFor(clean, {})).filter(d => d.address.startsWith('card:institution:')).map(d => ({ address: d.address, hidden: false }));
const crimRows = (doc) => (doc?.economicState?.incomeSources || []).filter(r => r && r.isCriminal);
const crimRow = (doc) => crimRows(doc)[0] || null;
const lessCrim = (doc) => { const x = json(doc); if (Array.isArray(x?.economicState?.incomeSources)) x.economicState.incomeSources = x.economicState.incomeSources.filter(r => !(r && r.isCriminal)); return x; };
const quotes = (doc) => leaves(doc).filter(t => QUOTE_RE.test(t)).length;

const R = {
  at: new Date().toISOString(), trees: { CURE, BASE, MASTER }, births: { rd: RD, r2: R2 }, towns: 0, withCriminalRow: 0,
  rest: { byLabel: {}, servedBase: { live: 0, snapshot: 0 }, servedCure: { live: 0, snapshot: 0 }, quoteBase: 0, quoteCure: 0, bmcOnPageBase: 0, bmcOnPageCure: 0, cureEqualsBaseLessCriminal: { live: 0, snapshot: 0, of: 0 }, incomeSectionEmptied: 0, pctUnchanged: 0, pctOf: 0, pctSumAfter: [] },
  visiblePower: { towns: [], servedBaseAtRest: 0, servedCureAtRest: 0, servedCureBlockOpen: 0 },
  blockOpen: { servedBase: 0, servedCure: 0, cureAgreesWithModel: 0, of: 0, disagreements: [], cureEqualsBaseOutsideMixed: 0, outsideMixedOf: 0, genericServedCure: 0, genericBorn: 0 },
  mixed: { towns: 0, openings: 0, servedBase: 0, servedCure: 0, tellsOfHiddenFlagBase: 0, tellsOfHiddenFlagCure: 0, cureAgreesWithModel: 0, disagreements: [], examples: [] },
  equal: { birthsCureVsMaster: 0, allOpenCureVsMaster: 0, allOpenCureVsBase: 0, housesOpenBlockClosedCureVsBaseLessCriminal: 0, fullCureVsMaster: 0, dmShareCureVsMaster: 0 },
};
const plan = [...Array.from({ length: RD }, (_, k) => ({ i: 3 + 37 * k, seed: `rd-${3 + 37 * k}` })), ...Array.from({ length: R2 }, (_, k) => ({ i: 11 + 53 * k, seed: `r2-${11 + 53 * k}` }))];
for (const { i, seed } of plan) {
  R.towns += 1;
  const clean = json(M.G.generateSettlementPipeline({ ...configForIndex(i) }, null, { seed, customContent: {} }));
  if (sha(clean) === sha(json(C.G.generateSettlementPipeline({ ...configForIndex(i) }, null, { seed, customContent: {} })))) R.equal.birthsCureVsMaster += 1;
  if (sha(C.P.toPublicSafe(clean, { full: true })) === sha(M.P.toPublicSafe(clean, { full: true }))) R.equal.fullCureVsMaster += 1;
  if (sha(C.V.galleryPayloadFor(clean, { shareDm: true })) === sha(M.V.galleryPayloadFor(clean, { shareDm: true }))) R.equal.dmShareCureVsMaster += 1;

  // AT REST
  const restB = live(B, clean); const restC = live(C, clean);
  const snapB = snap(B, clean); const snapC = snap(C, clean);
  R.rest.servedBase.live += crimRows(restB).length; R.rest.servedBase.snapshot += crimRows(snapB).length;
  R.rest.servedCure.live += crimRows(restC).length; R.rest.servedCure.snapshot += crimRows(snapC).length;
  R.rest.quoteBase += quotes(restB) ? 1 : 0; R.rest.quoteCure += quotes(restC) ? 1 : 0;
  if (restB.economicState?.safetyProfile?.blackMarketCapture != null) R.rest.bmcOnPageBase += 1;
  if (restC.economicState?.safetyProfile?.blackMarketCapture != null) R.rest.bmcOnPageCure += 1;
  R.rest.cureEqualsBaseLessCriminal.of += 1;
  if (sha(lessCrim(restB)) === sha(restC)) R.rest.cureEqualsBaseLessCriminal.live += 1;
  if (sha(lessCrim(snapB)) === sha(snapC)) R.rest.cureEqualsBaseLessCriminal.snapshot += 1;

  // EVERYTHING OPENED (every house and the block)
  const allOpen = [...houseDeltas(C, clean), BLOCK_OPEN];
  const openC = sha(live(C, clean, allOpen));
  if (openC === sha(live(M, clean, allOpen))) R.equal.allOpenCureVsMaster += 1;
  if (openC === sha(live(B, clean, allOpen))) R.equal.allOpenCureVsBase += 1;
  // every house opened, the block left closed: the rows still go (nothing else moves)
  if (sha(live(C, clean, houseDeltas(C, clean))) === sha(lessCrim(live(B, clean, houseDeltas(B, clean))))) R.equal.housesOpenBlockClosedCureVsBaseLessCriminal += 1;

  const row = crimRow(clean);
  if (!row) continue;
  R.withCriminalRow += 1;
  const label = row.source;
  const bmc = clean.economicState?.safetyProfile?.blackMarketCapture;
  const L = (R.rest.byLabel[label] ||= { born: 0, servedBaseAtRest: 0, servedCureAtRest: 0, servedBaseBlockOpen: 0, servedCureBlockOpen: 0 });
  L.born += 1;
  if (crimRow(restB)?.source === label) L.servedBaseAtRest += 1;
  if (crimRow(restC)?.source === label) L.servedCureAtRest += 1;
  if (crimRow(restB)?.source === label) {
    // the page with the row gone: no empty heading, no figure recomputed
    if (!(restC.economicState?.incomeSources || []).length) R.rest.incomeSectionEmptied += 1;
    R.rest.pctOf += 1;
    const kept = (restB.economicState.incomeSources || []).filter(r => !(r && r.isCriminal));
    if (canon(kept) === canon(restC.economicState.incomeSources)) R.rest.pctUnchanged += 1;
    R.rest.pctSumAfter.push((restC.economicState.incomeSources || []).reduce((a, r) => a + (Number(r?.percentage) || 0), 0));
  }

  // THE BLOCK OPEN, the houses at their defaults
  const pub = C.P.toPublicSafe(clean);
  const crim = clean.economicState?.safetyProfile?.criminalInstitutions || [];
  const powersOf = (page) => [...(page.powerStructure?.factions || []).map(f => f?.faction), ...(page.factions || []).map(f => f?.name)].filter(n => typeof n === 'string');
  const modelServes = (page) => {
    const shownNames = (page.institutions || []).map(h => String(h.name));
    const shownSet = new Set(shownNames);
    const hiddenNames = (pub.institutions || []).map(h => String(h.name)).filter(n => !shownSet.has(n));
    const hiddenEntry = (e) => hiddenNames.some(n => words(n).test(e)) && !shownNames.some(n => n.toLowerCase() === e.toLowerCase());
    if (!NEEDS[label]) return { serves: true, shownFlags: null, hiddenFlags: null };
    const shownFlags = flagsOf(crim.filter(e => !hiddenEntry(e)));
    const hiddenFlags = flagsOf(crim.filter(hiddenEntry));
    const power = powersOf(page).some(n => words(label.replace(/ Revenue$/, '')).test(n));
    // LL-7 (already built): a row whose label or sentence NAMES a house hidden whole goes, whatever the label rule says
    const named = hiddenNames.some(n => words(n).test(label) || words(n).test(String(row.desc || '')));
    return { serves: !named && (labelOf(shownFlags, bmc) === label || power), power, named, shownFlags, hiddenFlags };
  };
  const openB = live(B, clean, [BLOCK_OPEN]); const openCp = live(C, clean, [BLOCK_OPEN]);
  const baseServes = crimRow(openB)?.source === label; const cureServes = crimRow(openCp)?.source === label;
  if (baseServes) { L.servedBaseBlockOpen += 1; R.blockOpen.servedBase += 1; }
  if (cureServes) { L.servedCureBlockOpen += 1; R.blockOpen.servedCure += 1; }
  if (!NEEDS[label]) { R.blockOpen.genericBorn += 1; if (cureServes) R.blockOpen.genericServedCure += 1; }
  const m = modelServes(openCp);
  R.blockOpen.of += 1;
  if (m.serves === cureServes) R.blockOpen.cureAgreesWithModel += 1;
  else R.blockOpen.disagreements.push({ seed, label, model: m.serves, cure: cureServes });
  const isMixedAtDefaults = baseServes && !cureServes;
  if (!isMixedAtDefaults) { R.blockOpen.outsideMixedOf += 1; if (sha(openB) === sha(openCp)) R.blockOpen.cureEqualsBaseOutsideMixed += 1; }

  // THE VISIBLE-POWER EDGE (a house-labelled row whose labelling houses are all hidden, kept by a power of the name)
  const mr = modelServes(restC);
  if (NEEDS[label] && mr.power && !NEEDS[label].some(f => mr.shownFlags[f])) {
    R.visiblePower.towns.push({ seed, label, powers: powersOf(restC).filter(n => words(label.replace(/ Revenue$/, '')).test(n)) });
    if (crimRow(restB)?.source === label) R.visiblePower.servedBaseAtRest += 1;
    if (crimRow(restC)?.source === label) R.visiblePower.servedCureAtRest += 1;
    if (cureServes) R.visiblePower.servedCureBlockOpen += 1;
  }

  // THE MIXED CASE: ONE labelling house opened alone (the block open), the others left hidden
  if (NEEDS[label]) {
    const needs = NEEDS[label];
    const hiddenAtRest = (pub.institutions || []).filter(h => !(restC.institutions || []).some(x => x.name === h.name));
    const labelling = hiddenAtRest.filter(h => needs.some(f => flagsOf(crim.filter(e => words(String(h.name)).test(e)))[f]));
    if (labelling.length > 1) R.mixed.towns += 1;
    if (labelling.length > 1) {
      for (const h of labelling) {
        const delta = [BLOCK_OPEN, { address: `card:institution:${C.V.CARD_KINDS.institution.idOf(h)}`, hidden: false }];
        const pb = live(B, clean, delta); const pc = live(C, clean, delta);
        R.mixed.openings += 1;
        const sb = crimRow(pb)?.source === label; const sc = crimRow(pc)?.source === label;
        if (sb) R.mixed.servedBase += 1;
        if (sc) R.mixed.servedCure += 1;
        const mm = modelServes(pc);
        if (mm.serves === sc) R.mixed.cureAgreesWithModel += 1;
        else R.mixed.disagreements.push({ seed, label, opened: h.name, model: mm.serves, cure: sc, base: sb, stillHidden: labelling.filter(x => x !== h).map(x => x.name), power: mm.power });
        // the row tells of a flag every house of which is still hidden
        const tells = (served) => served && needs.some(f => !mm.shownFlags[f] && mm.hiddenFlags[f]);
        if (tells(sb)) R.mixed.tellsOfHiddenFlagBase += 1;
        if (tells(sc)) R.mixed.tellsOfHiddenFlagCure += 1;
        if (tells(sb) && R.mixed.examples.length < 8) R.mixed.examples.push({ seed, label, opened: h.name, stillHidden: labelling.filter(x => x !== h).map(x => x.name), cure: sc });
      }
    }
  }
}
const sum = (a) => a.reduce((x, y) => x + y, 0);
R.rest.pctSumAfterRange = R.rest.pctSumAfter.length ? [Math.min(...R.rest.pctSumAfter), Math.max(...R.rest.pctSumAfter), sum(R.rest.pctSumAfter) / R.rest.pctSumAfter.length] : null;
delete R.rest.pctSumAfter;
writeFileSync(out, JSON.stringify(R, null, 1));
console.log(JSON.stringify({ ...R, blockOpen: { ...R.blockOpen, disagreements: R.blockOpen.disagreements.slice(0, 10) } }, null, 1));

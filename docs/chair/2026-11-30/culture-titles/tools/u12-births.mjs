/**
 * CULTURE-TITLES 127b / U12 (2026-11-30, the chair's ruling 127-1 item 3 (iii)): the births of C and V (the census's
 * corpora, born as SAMENESS-MEASURE births them: birth.shared.mjs :: bornAsSameness, without the public prose stamp) on
 * the tree at <root>, one jsonl line a town: the record's hash, the seat law it was born under, its culture, tier and
 * government, and every card's role/title/institution title. Run twice, on today's tree and on a scratch tree with
 * `officeTitleIn` wired at the one birth site; u12-diff.mjs compares. A MEASURE: run from a scratch tree only.
 *
 *   node u12-births.mjs <root> <plan dir> <out.jsonl> [legacy]
 *
 * `legacy`: each row's config is born WITHOUT a seat-law marker (`_seatLawVersion` deleted after birthConfig), the town a
 * save from before the seat law would be regenerated as.
 * ATTRIB=1 (env): also the census's attribution, CASE-BLIND (census.words.mjs's own regexes over every string leaf of the
 * born record, path folded), as `held: { word: { path: n } }`: the render files' attribution matched only the cased forms
 * of size.vocab.mjs, so a lower-case "the dean" or "sexton" read as not held. The public-prose stamp is NOT included
 * (composePublicProse imports .jsx, which plain node cannot load): `held` is the generator's own record.
 * ARCH=1 (env; CULTURE-TRUE 127, the chair's 127-17 (4), (6), (7), (8)): also, per card, `rd`: [campaign archetype
 * (worldPulse/npcAgency.js :: inferRoleArchetype), the crisis head test (stressInstitutionEffects.js :: crisisHolderAdmits over
 * the head words), the card's honorific (people/cardDoor.js :: cardHonorificOf)], each by the tree's OWN code; and per town
 * `sov` (facts/sovereign.js :: sovereignOf). With TIPROOT=<tree> (env), `rdTip` / `sovTip`: the same readers of THAT tree on
 * this tree's born record (a town saved at this tree and opened at that one).
 */
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';

const [, , L, PLANS, OUT, MODE] = process.argv;
const { generateSettlementPipeline } = await import(`${L}/src/generators/generateSettlementPipeline.js`);
const { birthConfig, loadGenerationLawPayloads } = await import(`${L}/src/domain/density/densityCreateBoundary.js`);
const { resolveSeatLawVersion } = await import(`${L}/src/domain/seat/seatLaw.js`);
const { resolveSettlementCulture } = await import(`${L}/src/domain/resolveCulture.js`);
await loadGenerationLawPayloads();
const ATTRIB = process.env.ATTRIB === '1';
const CANON = String(process.env.CANON || '').split(',').map((x) => x.trim()).filter(Boolean).sort((a, b) => b.length - a.length);
const { CENSUS_WORDS } = ATTRIB ? await import('./census.words.mjs') : { CENSUS_WORDS: [] };
const ARCH = process.env.ARCH === '1';
const HEAD_WORDS = ['lord', 'lady', 'mayor', 'governor', 'headman', 'boat-headman', 'monarch', 'elder', 'eldest', 'alderman', 'councillor', 'burgomaster', 'reeve', 'steward', 'castellan', 'regent'];
const readersOf = async (root) => ({
  ...(await import(`${root}/src/domain/worldPulse/npcAgency.js`)), ...(await import(`${root}/src/data/stressInstitutionEffects.js`)),
  ...(await import(`${root}/src/domain/people/cardDoor.js`)), ...(await import(`${root}/src/domain/facts/sovereign.js`)),
});
const OWN = ARCH ? await readersOf(L) : null;
const TIPR = ARCH && process.env.TIPROOT ? await readersOf(process.env.TIPROOT) : null;
const rdOf = (R, t) => (Array.isArray(t.npcs) ? t.npcs : []).map((c) => [R.inferRoleArchetype(c), R.crisisHolderAdmits({ roles: HEAD_WORDS }, c), R.cardHonorificOf(c, t)]);
const REs = CENSUS_WORDS.map((w) => [w.word, new RegExp(w.re.source, w.re.flags.replace('g', ''))]);
/** Every string leaf of the record whose text a census word's regex reads: word -> folded path -> count. */
const heldOf = (town) => {
  const out = {}; const seen = new Set();
  const walk = (v, path, depth) => {
    if (v == null || depth > 16) return;
    if (typeof v === 'string') { for (const [w, re] of REs) if (re.test(v)) { const b = (out[w] ||= {}); b[path] = (b[path] || 0) + 1; } return; }
    if (typeof v !== 'object' || seen.has(v)) return; seen.add(v);
    if (Array.isArray(v)) { for (const x of v) walk(x, `${path}[]`, depth + 1); return; }
    for (const k of Object.keys(v)) walk(v[k], path ? `${path}.${k}` : k, depth + 1);
  };
  walk(town, '', 0);
  return out;
};
const done = new Set(existsSync(OUT) ? readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map((l) => { const j = JSON.parse(l); return `${j.corpus}:${j.seed}`; }) : []);
const rows = ['C', 'V'].flatMap((c) => JSON.parse(readFileSync(`${PLANS}/plan-${c}.json`, 'utf8')).map((r) => ({ ...r, corpus: c })));
for (const row of rows) {
  if (done.has(`${row.corpus}:${row.seed}`)) continue;
  const config = birthConfig(row.config);
  if (MODE === 'legacy') delete config._seatLawVersion;
  const t = generateSettlementPipeline(config, null, { seed: row.seed, customContent: {} });
  const cards = (Array.isArray(t.npcs) ? t.npcs : []).map((c) => [c.id, c.role ?? null, c.title ?? null, c.institution?.title ?? null, c.gender ?? null]);
  appendFileSync(OUT, `${JSON.stringify({
    corpus: row.corpus, seed: row.seed, tier: t.tier, culture: resolveSettlementCulture(t) ?? null,
    law: resolveSeatLawVersion(t), government: t.powerStructure?.government ?? null,
    hash: createHash('sha256').update(JSON.stringify(t)).digest('hex').slice(0, 16), cards,
    // the record's top-level sections, each hashed WITHOUT the keys that copy a card's role (role, npc1Role, npc2Role):
    // a section that still moves moved for another reason (a matcher of the role word at birth: goals, secrets, ties)
    keys: Object.fromEntries(Object.keys(t).map((k) => [k, createHash('sha256').update(JSON.stringify(t[k], (kk, v) => (kk === 'role' || kk === 'npc1Role' || kk === 'npc2Role' ? undefined : v)) ?? '').digest('hex').slice(0, 10)])),
    ...(ATTRIB ? { held: heldOf(t) } : {}),
    ...(OWN ? { rd: rdOf(OWN, t), sov: OWN.sovereignOf(t) } : {}),
    ...(TIPR ? { rdTip: rdOf(TIPR, t), sovTip: TIPR.sovereignOf(t) } : {}),
    // CANON (env): the record's hash with every phrase of CANON's list (comma-separated) replaced by one token inside every
    // string, longest first: two trees whose CANON hashes agree differ ONLY in those phrases (CULTURE-TRUE 127, U3's proof)
    ...(CANON.length ? { canon: createHash('sha256').update(JSON.stringify(t, (k, v) => (typeof v === 'string' ? CANON.reduce((x, p) => x.split(p).join('⟨F⟩'), v) : v))).digest('hex').slice(0, 16) } : {}),
  })}\n`);
}
console.log('done', rows.length);

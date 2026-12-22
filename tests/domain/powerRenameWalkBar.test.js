/**
 * tests/domain/powerRenameWalkBar.test.js — POINT 124e, the fourteenth chair's rulings 124e-9 (1) and 124e-13 (4), (d): THE BAR
 * OF THE WALK, a slice.
 *
 * The walk (`docs/chair/2026-11-30/power-cascade-2/results/`) runs every chain of acts on twenty powers of the proof towns, the
 * record and the AI copy, each act asking the rename's door first. THE SLICE: every power of C dp-town-14 (F2's
 * "Military/Guard", F3's host) and V dp-city-32 (F7's titled tension, F6's possessive, the article-born rosters); the copy built
 * as the server builds it (its own passes over a refinement that rewrites every string, then its entity tokens).
 *   (1) THE ACTS THE DOOR LETS THROUGH: every chain of 1 to 4 over a fresh name ("Zyx Quorum"), a second ("Ashen Hand"), a third
 *       ("Brass Lantern") and back, each act unlike the last. Held AFTER EVERY ACT (124e-13 (d)): the door lets it through;
 *       CONSERVATION: for every OTHER named entity (power, person, house, quarter, the town), the leaves holding its name as
 *       written (whole; a power's prose and article forms too), outside the renamed power's own name, are the same leaves as at
 *       birth, record and copy (a name equal to the power's own born name aside: 124e-13 (a)); every power token resolves to the
 *       power it named at birth; no leaf holds a doubled form. At a chain's end on the power's own name: the record and the copy
 *       are their births, byte for byte (the stored kind aside).
 *   (2) THE ACTS THE DOOR REFUSES (124e-10 (3), 124e-12 (2), 124e-13 (b)): at birth and after a fresh name, one carried act of
 *       each kind (a bare word of another power's, a person's, a house's, a quarter's name, the town's name), a house's exact
 *       name, another power's exact name, a person's full name: each refused, and the library's writer hands the save back
 *       unmoved, so the chain stops there, byte-equal.
 * WHY IT BITES: on the line the copy did not come back and every token of a renamed power resolved to none; through a house's
 * name a later rename moved the house's prose (READER 124e-2); 124e-2's copy wrote "The <body>" into names.
 */
import { describe, test, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { applyFactionRenameToSettlement, powerRenameOfAiCopy } from '../../src/domain/factionRename.js';
import { applyPowerRenameToAiData } from '../../src/lib/narrativeMutations.js';
import { factionIdFromName } from '../../src/lib/entities.js';
import { withFactionRenamed } from '../../src/components/settlements/helpers.js';
import { powerNameHeldBy } from '../../src/domain/powerNameHeld.js';
import { powerNameAfterArticle, powerSentenceName } from '../../src/domain/display/powerSentenceName.js';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { REFINEMENT_PASSES } from '../../supabase/functions/generate-narrative/prompts.ts';
import { wrapEntityRefsInProse } from '../../supabase/functions/generate-narrative/entityRefWrapper.ts';

const HEAVY = 600_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
const V_CITY = { settType: 'city', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded',
  contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50,
  priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null,
  defenseScenarioConfig: null, _randomizePriorities: true };
/** a refinement that rewrites every string it is handed @param {unknown} v @returns {unknown} */
const refine = (v) => (typeof v === 'string' ? `R⟨${v}⟩` : Array.isArray(v) ? v.map(refine) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'id' ? x : refine(x)])) : v);
/** the AI copy as the server builds it (generate-narrative/index.ts: deepClone, the passes, the tokens) @param {any} record */
function narrated(record) {
  const c = clone(record);
  c.thesis = `R⟨${record.powerStructure.factions.map((/** @type {any} */ f) => f.faction).join('; ')}⟩`;
  for (const spec of Object.values(/** @type {Record<string, any>} */ (REFINEMENT_PASSES))) {
    let payload; try { payload = spec.extract(record, { pinnedNpcIds: [] }); } catch { continue; }
    if (payload == null) continue;
    try { spec.apply(c, refine(payload)); } catch { /* a pass the payload does not fit */ }
  }
  wrapEntityRefsInProse(c);
  return c;
}
/** @param {any} r */ const noKind = (r) => { const x = clone(r); for (const f of x?.powerStructure?.factions || []) delete f.kind; return x; };
/** @param {unknown} v @param {string} [p] @param {Array<[string, string]>} [out] @returns {Array<[string, string]>} */
const leaves = (v, p = '', out = []) => {
  if (typeof v === 'string') out.push([p, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${p}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, `${p}.${k}`, out);
  return out;
};
const DOUBLE = /(?<![\p{L}])(\p{Lu}[\p{L}'’-]+)\s+\1(?![\p{L}])|(?<![\p{L}])[Tt]he\s+[Tt]he(?![\p{L}])/u;
const TOKEN = /⟦entity:(faction\.[^|⟧]+)\|[^⟧]+⟧/gu;
/** the row a power id resolves to, as the client index resolves it @param {any} s @param {string} id */
const rowOf = (s, id) => s.powerStructure.factions.findIndex((/** @type {any} */ f) => factionIdFromName(f.faction) === id || f.id === id);

/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born['C dp-town-14'] = generateSettlementPipeline({ ...birthConfig({ settType: 'town' }), _seatLawVersion: 2 }, null, { seed: 'dp-town-14', customContent: {} }); // its rule belongs to the seat law before the grid's
  born['V dp-city-32'] = generateSettlementPipeline({ ...birthConfig({ ...V_CITY }), _seatLawVersion: 2 }, null, { seed: 'dp-city-32', customContent: {} });
}, HEAVY);

/** a capitalised word that opens a person's goal and is no entity's name, nor in one (124e-19's common word) @param {any} rec */
function commonWordOf(rec) {
  const names = [...rec.powerStructure.factions.map((/** @type {any} */ f) => f.faction), ...rec.npcs.map((/** @type {any} */ n) => n.name),
    ...rec.institutions.map((/** @type {any} */ i) => i.name), ...(rec.spatialLayout?.quarters || []).map((/** @type {any} */ q) => q.name), rec.name];
  for (const n of rec.npcs) {
    const w = String(n?.goal?.short ?? '').match(/^[A-Z][a-z]{3,}/)?.[0];
    if (w && !names.some((x) => x.includes(w))) return w;
  }
  return 'Watch';
}
/** an entity's name as written (whole; a power's prose and article forms) @param {string} e @param {boolean} power */
const formsOf = (e, power) => [...new Set([e, ...(power ? [powerSentenceName(e), `the ${powerNameAfterArticle(e)}`, `The ${powerNameAfterArticle(e)}`] : [])].filter((f) => f.length > 2))];
/** @param {any} rec @param {string} P @returns {Record<string, string[]>} the town's named entities other than power P, by kind */
const othersOf = (rec, P) => ({
  power: rec.powerStructure.factions.map((/** @type {any} */ f) => f.faction).filter((/** @type {string} */ n) => n !== P),
  person: rec.npcs.map((/** @type {any} */ n) => n.name).filter(Boolean), house: rec.institutions.map((/** @type {any} */ i) => i.name).filter(Boolean),
  quarter: (rec.spatialLayout?.quarters || []).map((/** @type {any} */ q) => q.name).filter(Boolean), town: [rec.name],
});
/**
 * CONSERVATION: the leaves (changed since birth) where another entity's written name, outside the power's own name, came or went
 * @param {Map<string, string>} born @param {any} now @param {Array<{ name: string, forms: string[] }>} ents @param {string} ownBorn @param {string} ownNow
 */
function moved(born, now, ents, ownBorn, ownNow) {
  /** @type {string[]} */ const out = [];
  const n = new Map(leaves(noKind(now)));
  for (const p of new Set([...born.keys(), ...n.keys()])) {
    const o = born.get(p) ?? ''; const t = n.get(p) ?? '';
    if (o === t) continue;
    const os = o.split(ownBorn).join('\u0000'); const ts = t.split(ownNow).join('\u0000');
    for (const e of ents) if (e.name !== ownBorn && e.forms.some((f) => os.includes(f) !== ts.includes(f))) out.push(`${e.name} at ${p}: ${t.slice(0, 100)}`);
  }
  return out;
}

/**
 * 124e-17 (4), BY THE INDEX THE PAGE RENDERS WITH (`buildDossierEntityIndex`, which EntityLink resolves through): per leaf of the
 * copy, the power tokens that resolve to a live, non-colliding power, as that power's row index
 * @param {any} copy @param {any} rec @returns {Map<string, string>}
 */
function linksOf(copy, rec) {
  const index = buildDossierEntityIndex(rec);
  const rows = rec.powerStructure.factions.map((/** @type {any} */ f) => f.faction);
  /** @type {Map<string, string>} */ const out = new Map();
  for (const [p, t] of leaves(copy)) {
    const ids = [...t.matchAll(TOKEN)].map((m) => { const e = index.resolve(m[1]); return e && e.identity?.state !== 'degraded_collision' ? rows.indexOf(e.label ?? '') : -1; });
    if (ids.length) out.set(p, ids.join(','));
  }
  return out;
}
/** the leaves whose resolved links differ from birth's @param {Map<string, string>} a @param {Map<string, string>} b */
const linksMoved = (a, b) => [...new Set([...a.keys(), ...b.keys()])].filter((p) => a.get(p) !== b.get(p));

describe('(1) the walk\'s bar over the acts the door lets through, held after every act', () => {
  for (const town of ['C dp-town-14', 'V dp-city-32']) {
    test(`${town}: every power, every chain of 1 to 4 over a fresh name, a second, a third, back`, () => {
      const rec0 = born[town];
      const copy0 = narrated(rec0);
      const tokens0 = [...JSON.stringify(copy0).matchAll(TOKEN)].map((m) => rowOf(copy0, m[1]));
      expect(tokens0.filter((r) => r >= 0).length, 'the copy carries power tokens').toBeGreaterThan(0);
      const born0 = { rec: new Map(leaves(noKind(rec0))), copy: new Map(leaves(noKind(copy0))) };
      const links0 = linksOf(copy0, rec0);
      expect([...links0.values()].some((v) => v.split(',').some((x) => x !== '-1')), 'the copy links powers at birth').toBe(true);
      /** @type {string[]} */ const failures = [];
      let acts = 0; let refused = 0; let nearRefused = 0;
      for (const [fi, row] of rec0.powerStructure.factions.entries()) {
        const P = row.faction;
        const ents = Object.entries(othersOf(rec0, P)).flatMap(([kind, ns]) => ns.map((name) => ({ name, forms: formsOf(name, kind === 'power') })));
        // 124e-17 (3): the power's OWN case and spacing variants are acts the door lets through
        // 124e-19 (6): the reader's near acts, each the first act or after one fresh name, then a third name: "The" before
        // another power's name (T), its possessive (S), its lower-case prose form (B), a common capitalised word of the prose
        // (W), "The" itself, a word of a house's name (Hw), the town's name (Tn); each refused, or moving no other entity's leaf
        const other = rec0.powerStructure.factions.map((/** @type {any} */ f) => f.faction).find((/** @type {string} */ n) => n !== P);
        const near = { T: `The ${other}`, S: `${other}'s`, B: `the ${powerNameAfterArticle(other)}`, W: commonWordOf(rec0), The: 'The',
          Hw: String(rec0.institutions[0]?.name ?? '').split(' ')[0], Tn: rec0.name };
        /** @type {Record<string, string>} */ const A = { N: 'Zyx Quorum', X: 'Ashen Hand', Y: 'Brass Lantern', P, Oc: P.toLowerCase(), Os: P.replace(/ /g, '  '), ...near };
        const ownVariant = (/** @type {string} */ k) => k === 'Oc' || k === 'Os';
        const isNear = (/** @type {string} */ k) => k in near;
        const visit = (/** @type {{ rec: any, ai: any }} */ s, /** @type {string[]} */ chain) => {
          if (chain.length === 4) return;
          for (const k of Object.keys(A)) {
            if (k === chain.at(-1) || (!chain.length && k === 'P')) continue;
            // the own variants are taken where the power bears its own name (so they are ITS variants), once a chain
            if (ownVariant(k) && (s.rec.powerStructure.factions[fi].faction !== P || chain.some(ownVariant))) continue;
            // a near act: first, or after one fresh name; after it only the third name, and the chain ends there
            if (isNear(k) && (chain.length > 1 || (chain.length === 1 && chain[0] !== 'N'))) continue;
            if (chain.some(isNear) && k !== 'X') continue;
            const c = [...chain, k].join('>');
            const from = s.rec.powerStructure.factions[fi].faction;
            // a refused act stops its chain there, the save unmoved (124e-14 (4)); only an own variant or the put-back may be
            // refused (124e-19 (1): the town's text already holds it), never a fresh name
            if (powerNameHeldBy(s.rec, from, A[k], { aiSettlement: s.ai.aiSettlement })) {
              refused += 1;
              if (!['Oc', 'Os', 'P'].includes(k) && !isNear(k)) failures.push(`${P} ${c}: the door refused the fresh name ${A[k]}`);
              if (isNear(k)) nearRefused += 1;
              const save = { id: 's', settlement: s.rec, aiData: { aiSettlement: s.ai.aiSettlement } };
              if (withFactionRenamed(save, true, s.rec.name, from, A[k]) !== save) failures.push(`${P} ${c}: a refused act moved the save`);
              continue;
            }
            acts += 1;
            const rec = clone(s.rec);
            applyFactionRenameToSettlement(rec, from, A[k], { storeKind: true });
            const ai = applyPowerRenameToAiData(s.ai, powerRenameOfAiCopy(rec, from, A[k], { storeKind: true }));
            const now = [...JSON.stringify(ai.aiSettlement).matchAll(TOKEN)].map((m) => rowOf(ai.aiSettlement, m[1]));
            if (now.some((r, i) => tokens0[i] >= 0 && r !== tokens0[i])) failures.push(`${P} ${c}: a token no longer resolves to its power`);
            for (const p of linksMoved(links0, linksOf(ai.aiSettlement, rec)).slice(0, 2)) failures.push(`${P} ${c}: the links of ${p} differ from birth's`);
            for (const [side, v, b0] of /** @type {Array<[string, any, Map<string, string>]>} */ ([['record', rec, born0.rec], ['copy', ai.aiSettlement, born0.copy]])) {
              for (const m of moved(b0, v, ents, P, A[k])) failures.push(`${P} ${c}: ${side} moved another entity's name: ${m}`);
              for (const [p, t] of leaves(noKind(v))) {
                const was = b0.get(p) ?? '';
                if (t !== was && DOUBLE.test(t) && !DOUBLE.test(was)) failures.push(`${P} ${c}: ${side} doubled ${p}: ${t.slice(0, 120)}`);
              }
            }
            // byte for byte at the back, save through an own variant in another case: that name moves the phrase's ordinary
            // lower-case uses on the way back ("the merchant guilds"), the case limit named (124e-13); its links still hold above
            const viaCase = [...chain, k].includes('Oc');
            if (k === 'P' && !viaCase && JSON.stringify(noKind(rec)) !== JSON.stringify(noKind(rec0))) failures.push(`${P} ${c}: the record not back`);
            if (k === 'P' && !viaCase && JSON.stringify(noKind(ai.aiSettlement)) !== JSON.stringify(noKind(copy0))) failures.push(`${P} ${c}: the copy not back`);
            if (!chain.some(isNear)) visit({ rec, ai }, [...chain, k]);
          }
        };
        visit({ rec: rec0, ai: { aiSettlement: copy0, aiDailyLife: null } }, []);
      }
      expect(failures.slice(0, 8)).toEqual([]);
      expect(acts).toBeGreaterThanOrEqual(120 * 4);
      expect(refused).toBeLessThan(acts);
      expect(nearRefused, 'the near acts are refused where the town\'s text holds them').toBeGreaterThan(rec0.powerStructure.factions.length * 3);
    }, HEAVY);
  }
});

describe('(2) the walk\'s refused acts: a chain through a name the door refuses stops there, byte-equal', () => {
  for (const town of ['C dp-town-14', 'V dp-city-32']) {
    test(`${town}: at birth and after a fresh name, a carried word of each kind, a house's, another power's and a person's whole name: refused, the save unmoved`, () => {
      const rec0 = born[town];
      /** @type {string[]} */ const failures = [];
      const kinds = new Set();
      let acts = 0;
      for (const row of rec0.powerStructure.factions) {
        const P = row.faction;
        const o = othersOf(rec0, P);
        const own = new Set(P.split(/[\s/,()'’-]+/));
        const names = new Set(Object.values(o).flat());
        /** a bare word of a name of this kind, not one of the power's own words nor a whole name @param {string[]} ns */
        const wordOf = (ns) => ns.flatMap((n) => n.split(/[\s/,()'’-]+/)).find((w) => w.length >= 4 && !own.has(w) && !names.has(w));
        const acts0 = /** @type {Array<[string, string | undefined]>} */ ([['a power\'s word', wordOf(o.power)], ['a person\'s word', wordOf(o.person)], ['a house\'s word', wordOf(o.house)],
          ['a quarter\'s word', wordOf(o.quarter)], ['the town\'s name', rec0.name], ['a house\'s name', o.house.find((h) => !o.power.includes(h))],
          ['another power\'s name', o.power[0]], ['a person\'s name', o.person[0]],
          // 124e-17: another power's name in another case and with its spacing doubled; a person's full name in lower case
          ['another power\'s name in another case', o.power[0]?.toLowerCase()], ['another power\'s name spaced', o.power[0]?.replace(/ /g, '  ')],
          ['a person\'s name in lower case', o.person[0]?.toLowerCase()]]);
        const fresh = clone(rec0);
        applyFactionRenameToSettlement(fresh, P, 'Zyx Quorum', { storeKind: true });
        for (const [state, cur] of /** @type {Array<[any, string]>} */ ([[rec0, P], [fresh, 'Zyx Quorum']])) {
          for (const [what, to] of acts0) {
            if (!to) continue;
            acts += 1; kinds.add(what);
            const save = { id: 's', settlement: state };
            if (!powerNameHeldBy(state, cur, to)) failures.push(`${P} as ${cur} -> ${to} (${what}): not refused`);
            if (withFactionRenamed(save, true, state.name, cur, to) !== save) failures.push(`${P} as ${cur} -> ${to} (${what}): the save moved`);
          }
        }
      }
      expect(failures.slice(0, 8)).toEqual([]);
      expect(kinds.size).toBe(11);
      expect(acts).toBeGreaterThan(rec0.powerStructure.factions.length * 12);
    });
  }
});

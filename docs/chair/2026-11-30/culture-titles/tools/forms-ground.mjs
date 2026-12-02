/**
 * CULTURE-TITLES 127 (2026-11-30, the thirteenth chair's ruling 127-10): THE GROUND OF THE THREE BANKED FORMS, measured on
 * the corpora. For every birth of the plan: (1) every card that bears one of 127's forms (data/holderTitleForms.js ::
 * CULTURE_TRUE_127_FORMS) as its title or role has `institution.title` equal to that form's face, and the face's house
 * (`institution.key`) stands among the town's institutions; (2) every string of the record that prints one of the three
 * banked forms ("the senior priest", "the chief priest", "the granary keeper"; "the senior priestess" and "the chief
 * priestess" read by the same words) prints it where the town holds a card bearing that exact form. One jsonl line a town:
 * the cards, the paths that print a form, and every exception. A MEASURE: run from a scratch tree or the lane's own.
 *
 *   node forms-ground.mjs <root> <plan dir> <out.jsonl>
 */
import { appendFileSync, readFileSync } from 'node:fs';

const [, , L, PLANS, OUT] = process.argv;
const { generateSettlementPipeline } = await import(`${L}/src/generators/generateSettlementPipeline.js`);
const { birthConfig, loadGenerationLawPayloads } = await import(`${L}/src/domain/density/densityCreateBoundary.js`);
const { HOLDER_TITLE_FORMS, CULTURE_TRUE_127_FACES } = await import(`${L}/src/data/holderTitleForms.js`);
await loadGenerationLawPayloads();

/** form -> face, for 127's six faces. */
const FACE_OF = new Map(CULTURE_TRUE_127_FACES.flatMap((face) => Object.values(HOLDER_TITLE_FORMS[face]).map((form) => [form, face])));
const BANKED = ['the senior priestess', 'the senior priest', 'the chief priestess', 'the chief priest', 'the granary keeper'];
const BANKED_RE = new RegExp(`\\b(${BANKED.join('|')})\\b`, 'gi');

for (const c of ['C', 'V']) {
  for (const row of JSON.parse(readFileSync(`${PLANS}/plan-${c}.json`, 'utf8'))) {
    const t = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const houses = new Set((t.institutions || []).map((i) => i?.name));
    const cards = []; const exceptions = [];
    for (const n of t.npcs || []) {
      for (const field of ['title', 'role']) {
        const face = FACE_OF.get(n?.[field]);
        if (!face) continue;
        const ok = n.institution?.title === face && houses.has(n.institution?.key);
        if (field === 'title') cards.push([n.id, n[field], face, n.institution?.key]);
        if (!ok) exceptions.push(`card ${n.id}: ${field} "${n[field]}" face "${n.institution?.title}" house "${n.institution?.key}" ${houses.has(n.institution?.key) ? 'stands' : 'NOT STANDING'}`);
      }
    }
    const borne = new Set((t.npcs || []).flatMap((n) => [n?.title, n?.role]).filter((x) => typeof x === 'string').map((x) => x.toLowerCase()));
    const paths = {};
    const walk = (o, p) => {
      if (typeof o === 'string') {
        for (const m of o.matchAll(BANKED_RE)) {
          const form = m[1].toLowerCase();
          const key = p.replace(/\.\d+/g, '.#');
          paths[key] = (paths[key] || 0) + 1;
          if (!borne.has(form)) exceptions.push(`print at ${p}: "${form}" with no card bearing it`);
        }
      } else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, p ? `${p}.${k}` : k);
    };
    walk(t, '');
    appendFileSync(OUT, `${JSON.stringify({ corpus: c, seed: row.seed, cards, paths, exceptions })}\n`);
  }
}
console.log('done');

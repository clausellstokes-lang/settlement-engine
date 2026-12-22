/**
 * THE FORMS OF A HELD HOUSE'S LINE, read by `editTabsPageTwin.test.jsx` and `editTabsAgreement.pglite.test.jsx` (EDIT TABS 9, the
 * agreement row of a finding sent by message, cured under the line rule's guarantee). Every variant of the pools the twin's case
 * names, in every form the product can write it, whatever size word the settlement speaks; read from the pools and the canonical
 * list themselves, so a new variant or a new size joins unasked.
 */
import { expect } from 'vitest';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../src/data/dossierStateProse/defense.generated.js';
import { TIER_ORDER } from '../../src/data/constants.js';
import { fillSlots, speakTierNoun } from '../../src/domain/display/stateProse/stateProseKernel.js';
import { HELD_KIND_FORMER_LINES } from '../../src/domain/display/veilHeldHouseFormerLines.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';

export const POOLED = Object.entries(DOSSIER_STATE_PROSE_DEFENSE['DS-DEF-4'].pools).filter(([k]) => k.startsWith('FIXTURE: '));
export const FLAGS = ['hasBlackMarket', 'hasThievesGuild', 'hasSmuggling', 'hasGangInfra'];
export const SITE = 'defense:criminal';
export const BLOCK = 'block:defense.criminalStructure';
export const SIZES = TIER_ORDER;

/** Each held kind's texts, present and former: `[kind, [{ text, at }]]`, a former one at `former N`. */
export const TEXTS = POOLED.map(([kind, vs]) => [kind, [...vs.map((v, at) => ({ text: v.text, at })),
  ...(HELD_KIND_FORMER_LINES[kind] || []).map((text, i) => ({ text, at: `former ${i}` }))]]);
/** Every variant's every form for one name, present and former: `{ kind, at, size, form }`; `former` alone, or `present` alone. */
export function formsFor(name, { only = null } = {}) {
  const out = [];
  for (const [kind, vs] of TEXTS) {
    vs.forEach((v, at) => {
      if (only && (only === 'former') !== String(v.at).startsWith('former')) return;
      const slots = [...String(v.text).matchAll(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g)].map((m) => m[1]);
      expect(slots, `${kind} [${at}]: the name is its one slot`).toEqual(['settlement']);
      const filled = fillSlots(v.text, { settlement: String(name).trim() });
      for (const size of SIZES) out.push({ kind, at: v.at, size, form: speakTierNoun(filled, size) });
    });
  }
  return out;
}
/** Each distinct form of every variant, for a settlement. */
export const linesOf = (s, only = null) => [...new Set(formsFor(s.name, { only }).map((f) => f.form))];
/** The forms a value carries, as its text writes them. */
export const said = (v, s) => linesOf(s).filter((t) => JSON.stringify(v ?? null).includes(JSON.stringify(t).slice(1, -1)));

/** A born settlement for the row's witness: generated and composed as the product does, never constructed. Returns `{ rec, flag }`. */
export async function bornSpokenWitness() {
  await loadGenerationLawPayloads();
  for (let i = 0; i < 400; i++) {
    for (const tier of ['city', 'metropolis', 'village', 'hamlet']) {
      const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed: `tw-${tier}-${i}`, customContent: {} });
      const flag = FLAGS.find((f) => s?.economicState?.compound?.inst?.[f] === true);
      if (!flag) continue;
      const rec = { ...s, publicProse: composePublicProse(s) };
      const block = JSON.stringify(rec.publicProse?.blocks?.[SITE] ?? null);
      const spoken = formsFor(rec.name, { only: 'present' }).filter((f) => f.form !== fillSlots(POOLED.find(([k]) => k === f.kind)[1][f.at].text, { settlement: rec.name.trim() }));
      if (spoken.some((f) => block.includes(JSON.stringify(f.form).slice(1, -1)))) return { rec, flag };
    }
  }
  throw new Error('no born witness found');
}

// ── (EDIT TABS 10) the third agreement row of a finding sent by message, cured under the line rule's guarantee ─────────────
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { criminalGovernanceLead } from '../../src/domain/facts/beneathTheWalls.js';
import { THEFT_NETWORK_DESC } from '../../src/generators/safetyLineTruth.js';
import { HELD_KIND_CUT_FORMER_LINES } from '../../src/domain/display/veilHeldHouseFormerLines.js';

/** the two smuggling lines of towns saved under a siege before 2026-12-22, letter for letter as 225 holds them */
export const SAVED_SIEGE_HOOKS = Object.freeze([
  'The smugglers have gone quiet since the siege closed the roads, and someone wants to know what their last load was.',
  'The last smuggled load before the siege went missing, and the people who paid for it are asking questions.',
]);

const REWORDED = 'a source sentence was reworded: move the old text to HELD_KIND_CUT_FORMER_LINES in src/domain/display/veilHeldHouseFormerLines.js (add, never replace), write the new one into the kinds cut in docs/chair/2026-12-17/twenty-second/edit-mode/head225.sql, then run gen225.py';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..'); // a plain path: a page's environment has its own URL
const source = (path) => readFileSync(join(ROOT, 'src', path), 'utf8');
/** One string constant of a source file, by its name (a scan, where the source does not export it). */
function constOf(text, name, where) {
  const m = text.match(new RegExp(`const ${name} =\\s*(['"])((?:\\\\.|(?!\\1).)*)\\1;`));
  expect(m, `${where} :: ${name} is found (${REWORDED})`).toBeTruthy();
  return m[2].replace(/\\(['"\\])/g, '$1');
}
/** One template of a source file, by its two pieces around the slot (a scan). */
function templateOf(text, before, after, where) {
  expect(text.includes(`${before}\${crimeRef}${after}`), `${where}: the template "${before}...${after}" is found (${REWORDED})`).toBe(true);
  return [before, after];
}
/**
 * The texts the kinds cut matches, AS THEIR SOURCES WRITE THEM TODAY, by role: by import where the source exports one, else by a
 * scan of the source file. A rewording of a source sentence turns the caller red with the instruction above.
 */
export function cutPresentTexts() {
  const sp = source('generators/safetyProfile.js');
  const lt = source('generators/safetyLineTruth.js');
  const guildRef = "The thieves' guild";
  expect(sp.includes(`const crimeRef = inst.hasThievesGuild ? "${guildRef}" : 'Organized crime';`), `safetyProfile.js: the guild's subject is found (${REWORDED})`).toBe(true);
  expect(sp.includes("const crimeRef = inst.hasThievesGuild ? 'the guild' : crimeTurf;"), `safetyProfile.js: the hook's guild is found (${REWORDED})`).toBe(true);
  const [hookA, hookB] = templateOf(sp, 'plotHooks.push(`Someone is looking for a legitimate authority to settle a dispute. The only "authority" here is ', '.`);', 'safetyProfile.js');
  const [, vacuumTail] = templateOf(sp, 'desc: `', ' has filled the power vacuum left by absent or failed civil authority. It provides a form of order and extracts a price for it.`,', 'safetyProfile.js');
  const vacuum = constOf(lt, 'VACUUM', 'safetyLineTruth.js');
  expect(vacuumTail.startsWith(vacuum.slice(0, -1)), `safetyProfile.js and safetyLineTruth.js write one vacuum line (${REWORDED})`).toBe(true);
  const desperation = constOf(sp, 'DESPERATION_THEFT_DESC', 'safetyProfile.js');
  const clause = constOf(sp, 'ENFORCEMENT_STRUGGLES', 'safetyProfile.js');
  const hooksAt = sp.indexOf('const SMUGGLING_HOOKS = Object.freeze([');
  expect(hooksAt, `safetyProfile.js :: SMUGGLING_HOOKS is found (${REWORDED})`).toBeGreaterThan(0);
  const smuggling = [...sp.slice(hooksAt, sp.indexOf('].map(', hooksAt)).matchAll(/'((?:\\.|[^'\\])*)'/g)].map((m) => m[1].replace(/\\(['"\\])/g, '$1'));
  expect(smuggling.length, `safetyProfile.js :: SMUGGLING_HOOKS holds its tellings (${REWORDED})`).toBeGreaterThanOrEqual(4);
  return {
    lead: [criminalGovernanceLead(true)],
    vacuum: [guildRef + vacuum, guildRef + constOf(lt, 'VACUUM_TWIN', 'safetyLineTruth.js')],
    hook: [`${hookA.slice('plotHooks.push(`'.length)}the guild${hookB.slice(0, -'`);'.length)}`],
    nets: [desperation, desperation.slice(0, -clause.length), THEFT_NETWORK_DESC, THEFT_NETWORK_DESC.slice(0, -clause.length)],
    smuggling: [...smuggling, ...SAVED_SIEGE_HOOKS],
  };
}
/** Every present and former text of the cut, by role: `[role, [{ text, at }]]`. */
export function cutTexts() {
  const present = cutPresentTexts();
  return Object.entries(present).map(([role, ts]) => [role, [...ts.map((text, at) => ({ text, at })),
    ...(HELD_KIND_CUT_FORMER_LINES[role] || []).map((text, i) => ({ text, at: `former ${i}` }))]]);
}
/** The kinds cut as 225 writes it: its texts by role and its gate's markers. */
export function cutOf() {
  const sql = readFileSync(join(ROOT, 'supabase/migrations/225_edit_mode_shared_copy.sql'), 'utf8');
  const at = [...sql.matchAll(/^create or replace function public\._closed_kinds_cut\(/gm)].at(-1)?.index ?? -1;
  expect(at, 'the cut is found').toBeGreaterThan(0);
  const body = sql.slice(at, sql.indexOf('\n$$;', at)).replace(/' \|\| chr\(8212\) \|\| '/g, '\u2014');
  const lits = (s) => [...s.matchAll(/'((?:[^']|'')*)'/g)].map((m) => m[1].replace(/''/g, "'"));
  const decl = (name) => { const m = body.match(new RegExp(`\\n  ${name} text(?:\\[\\])? := ([\\s\\S]*?);\\n`)); expect(m, `the cut's ${name} is found`).toBeTruthy(); return lits(m[1]); };
  const inList = body.match(/\(x\.v #>> '\{\}'\) in \(([\s\S]*?)\)\)\);/);
  expect(inList, 'the cut\'s smuggling list is found').toBeTruthy();
  return {
    texts: { lead: decl('lead'), vacuum: decl('vacuums'), hook: decl('hooks'), nets: decl('nets'), smuggling: lits(inList[1]) },
    marks: { guild: decl('guild_marks'), smuggling: decl('smug_marks'), nets: decl('net_marks') },
  };
}
/** What the cut does with a role's text: a prefix (lead, vacuum) or the text exactly. */
export const CUT_BY_PREFIX = ['lead', 'vacuum'];
export const CUT_GATE = { lead: 'guild', vacuum: 'guild', hook: 'guild', nets: 'nets', smuggling: 'smuggling' };

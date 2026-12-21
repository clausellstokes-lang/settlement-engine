// (c1) (EDIT MODE 17) a finding sent by message, cured under the line rule's guarantee: the table the chair's ruling names, read from
// the corpus, as SQL rows for 225. (EDIT TABS 9, the agreement row of a finding sent by message, cured under the line rule's guarantee) where a house is held back whole,
// no line of its kind is sent, whatever size word the settlement speaks. A line this table cannot hold throws. With `--spoken`: the
// second table the same clause reads.
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../../../../src/data/dossierStateProse/defense.generated.js';
import { TIER_ORDER } from '../../../../../src/data/constants.js';
import { speakTierNoun } from '../../../../../src/domain/display/stateProse/stateProseKernel.js';
import { HELD_KIND_FORMER_LINES, HELD_KIND_CUT_FORMER_LINES } from '../../../../../src/domain/display/veilHeldHouseFormerLines.js';
const KINDS = [
  ['FIXTURE: black market', ['black market', 'black market bazaar']],
  ["FIXTURE: thieves' guild", ["thieves' guild chapter", "thieves' guild (powerful)"]],
  ['FIXTURE: smuggling', ['smuggling network', 'smuggling operation']],
  ['FIXTURE: gangs', ['multiple criminal', 'street gang']],
];
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const pools = DOSSIER_STATE_PROSE_DEFENSE['DS-DEF-4'].pools;
const rows = [];
const spoken = new Set();
const words = (t) => new Set(t.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean));
for (const [key, patterns] of KINDS) {
  const lines = [...(pools[key] || []).map((v) => v.text), ...(HELD_KIND_FORMER_LINES[key] || [])];
  if (!lines.length) throw new Error(`no variant for ${key}`);
  for (const t of lines) {
    if (typeof t !== 'string') throw new Error(`a variant of ${key} has no text`);
    const slots = [...t.matchAll(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g)].map((m) => m[1]);
    if (!slots.length || slots.some((x) => x !== 'settlement')) throw new Error(`a variant of ${key} has a slot other than the name, or none`);
    const forms = [...new Set(TIER_ORDER.map((noun) => speakTierNoun(t, noun)))];
    for (const f of forms) for (const w of words(t)) if (!words(f).has(w)) spoken.add(w);
    for (const p of patterns) for (const f of forms) rows.push(`(${q(p)}, ${q(f)})`);
  }
}
// (EDIT TABS 10, the third agreement row of a finding sent by message, cured under the line rule's guarantee) With `--cut`: the
// kinds cut's former texts and the gate's markers they need, as SQL fragments by placeholder (JSON). A long dash is written by its
// code, so the file holds none; a marker is a text's longest run that its stored form writes as it is.
const sqlText = (s) => String(s).split('\u2014').map(q).join(" || chr(8212) || ");
const marker = (t) => t.split(/["\\\u2014\u0000-\u001f]/).sort((a, b) => b.length - a.length)[0];
const GATE = { lead: 'guild', vacuum: 'guild', hook: 'guild', nets: 'nets', smuggling: 'smuggling' };
if (process.argv.includes('--cut')) {
  const out = {};
  const marks = { guild: new Set(), smuggling: new Set(), nets: new Set() };
  for (const [role, texts] of Object.entries(HELD_KIND_CUT_FORMER_LINES)) {
    if (!(role in GATE)) throw new Error(`a role the cut does not know: ${role}`);
    for (const t of texts) { if (typeof t !== 'string' || marker(t).length < 20) throw new Error(`a former text of ${role} has no marker`); marks[GATE[role]].add(marker(t)); }
    if (role === 'hook' || role === 'nets' || role === 'smuggling') out[`/*@CUT_FORMER_${role}@*/`] = texts.map((t) => `, ${sqlText(t)}`).join('');
  }
  for (const [gate, set] of Object.entries(marks)) out[`/*@CUT_MARKS_${gate}@*/`] = [...set].map((m) => `, ${q(m)}`).join('');
  process.stdout.write(JSON.stringify(out));
} else if (process.argv.includes('--spoken')) process.stdout.write(`array[${[...spoken].sort().map(q).join(', ')}]::text[]`);
else process.stdout.write(rows.join(',\n                 '));

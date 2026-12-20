// (c1) (EDIT MODE 17) a finding sent by message, cured under the line rule's guarantee: the table the chair's ruling names, read from
// the corpus, as SQL rows for 225.
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../../../../src/data/dossierStateProse/defense.generated.js';
const KINDS = [
  ['FIXTURE: black market', ['black market', 'black market bazaar']],
  ["FIXTURE: thieves' guild", ["thieves' guild chapter", "thieves' guild (powerful)"]],
  ['FIXTURE: smuggling', ['smuggling network', 'smuggling operation']],
  ['FIXTURE: gangs', ['multiple criminal', 'street gang']],
];
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const pools = DOSSIER_STATE_PROSE_DEFENSE['DS-DEF-4'].pools;
const rows = [];
for (const [key, patterns] of KINDS) {
  const lines = (pools[key] || []).map((v) => v.text).filter((t) => typeof t === 'string' && t.includes('{settlement}'));
  if (!lines.length) throw new Error(`no variant for ${key}`);
  for (const p of patterns) for (const t of lines) rows.push(`(${q(p)}, ${q(t)})`);
}
process.stdout.write(rows.join(',\n                 '));

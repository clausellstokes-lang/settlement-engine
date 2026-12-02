import { readFileSync } from 'node:fs';
import { literalHash } from '/home/user/settlement-engine/tests/lint/presumedThings.shared.mjs';
const rows = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const byHash = new Map(rows.map(([t, o, n]) => [literalHash(o), { t, o, n }]));
const stale = { pt: ['src/domain/events/factionResponses.js\ttemple\t2c1fbe3432ce6a86','src/domain/events/factionResponses.js\twatch\t614e5a93978d2384','src/domain/events/factionResponses.js\twatch\t679b4d0c5c46d24f','src/domain/events/factionResponses.js\tgranary\tca4f76c21d2f8284','src/domain/events/factionResponses.js\twatch\tb649c0e716e32865','src/domain/events/factionResponses.js\trefugees\t679b4d0c5c46d24f','src/domain/events/factionResponses.js\trefugees\t2eb83e922b5f74dc','src/domain/events/factionResponses.js\tclergy\t2c1fbe3432ce6a86','src/domain/events/factionResponses.js\tguardCaptain\tb649c0e716e32865'],
  pc: ['src/data/traditionProse.js\tsovereign\t0932fe49757bed01','src/data/traditionProse.js\tsovereign\ta9631c93a651739a','src/domain/events/factionResponses.js\toffice\t614e5a93978d2384','src/domain/events/factionResponses.js\toffice\t679b4d0c5c46d24f','src/domain/events/factionResponses.js\toutside\t4b567804aacd917f'] };
const out = {};
for (const [reg, keys] of Object.entries(stale)) out[reg] = keys.map((k) => { const [f, th, h] = k.split('\t'); const r = byHash.get(h); return r ? { f, th, tag: r.t, old: h, neu: literalHash(r.n), text: r.n } : { f, th, old: h, MISSING: true }; });
console.log(JSON.stringify(out, null, 1));

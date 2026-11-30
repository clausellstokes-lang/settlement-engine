// HOOK-SLOTS: every pool a printed hook / voice / secret line can come from, dumped as { pool: [text...] } (no birth).
import { writeFileSync } from 'node:fs';
import * as D from 'TREE/src/data/npcData.js';
import { PERSON_HOOKS_BY_TITLE } from 'TREE/src/data/personHooksByTitle.js';
import { TITLE_SECRETS, TITLE_PRESENTATIONS } from 'TREE/src/data/people/titleSecretsPresentations.js';
import { HISTORICAL_EVENTS_DATA } from 'TREE/src/data/historyData.js';
const T = (x) => (typeof x === 'string' ? x : x && typeof x === 'object' ? String(x.text ?? x.secret ?? x.behaviour ?? x.line ?? '') : '');
export async function run(_plan, out) {
  const P = {};
  for (const [k, v] of Object.entries(D.NPC_FACTION_LOYALTY)) P[`loyalty:${k}`] = v.map(T);
  for (const [k, v] of Object.entries(PERSON_HOOKS_BY_TITLE)) P[`title:${k}`] = v.map(T);
  for (const [k, v] of Object.entries(D.NPC_HOOK_SIBLINGS || {})) P[`sibling:${k}`] = (Array.isArray(v) ? v : Object.values(v)).flat().map(T);
  for (const d of HISTORICAL_EVENTS_DATA) if (Array.isArray(d.plotHooks)) P[`event:${d.type}`] = d.plotHooks.map(T);
  const dl = D.NPC_DEALING_BY_TRAIT; const walk = (pre, v) => { if (typeof v === 'string') (P[pre] ||= []).push(v); else if (Array.isArray(v)) v.forEach((x) => walk(pre, x)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(`${pre}.${k}`, x); };
  walk('dealing', dl);
  for (const [k, v] of Object.entries(TITLE_PRESENTATIONS)) P[`titlePres:${k}`] = v.map((x) => T(x.behaviour ?? x));
  for (const [k, v] of Object.entries(TITLE_SECRETS)) P[`titleSecret:${k}`] = v.map((x) => T(x.secret ?? x));
  walk('secrets', D.NPC_SECRETS);
  walk('crimSecrets', D.NPC_CRIMINAL_SECRETS_BY_HOLDER);
  writeFileSync(out, JSON.stringify(P));
}

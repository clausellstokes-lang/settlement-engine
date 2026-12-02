// READER 127-5 (after 127-4's hand4.jsx): THE HAND-OVER, BY PLANTS, at the three sites the delta names, both directions, and a chain (a woman, then a
// man, then a woman); and the vacancy wound's heal (`mutateEntities.js :: assignNpcMutation`), on ONE tree's code. Each planted
// town's record is written gz for the page harness. Bundled per tree by bundle.mjs.
//  SITE 1 rulingPower.js :: transferRulingPower (a kept seat's heir): the holder also first of a second power; the seat passes to
//         a third whose first is the heir (every power, every cause; the heir's sex recorded).
//  SITE 2 successorNpc.js :: replaceOustedNpcs (the pulse's successor).
//  SITE 3 SuccessorPrompt.jsx (the DM's prompt): `computePendingSuccession` after a KILL_NPC of the holder as a pillar, then the
//         prompt's own two intents built as the prompt builds them (`roleHandedTo(pending.outgoingRole)`) and applied through
//         the event engine (`applyEvent`): ASSIGN_NPC_TO_ROLE on a man and on a woman of the town; ADD_NPC.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { transferRulingPower, RULING_POWER_CAUSES } from 'TREE/src/domain/rulingPower.js';
import { replaceOustedNpcs } from 'TREE/src/domain/worldPulse/successorNpc.js';
import { computePendingSuccession } from 'TREE/src/store/settlementSliceHelpers.js';
import { applyEvent } from 'TREE/src/domain/events/applyEvent.js';
const roleHandedTo = (r) => r; // READER 127-5: the line's and the tip's prompt pass pending.outgoingRole as stored (SuccessorPrompt.jsx:74, :91, :94)
import { createPRNG } from 'TREE/src/kernel/prng.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
const OFFICE = new Set(['Elder Priest', 'Elder Priestess']);
const clone = (x) => JSON.parse(JSON.stringify(x));
const card = (t, id) => (t.npcs || []).find((n) => n.id === id);
const desc = (n) => n && `${n.name} (${n.gender ?? 'no sex'}; title "${n.title ?? ''}"; role "${n.role ?? ''}")`;
let evn = 0;
const ev = (type, targetId, payload) => ({ id: `ev_r4_${++evn}`, type, targetId, payload, cause: 'world_event', timestamp: '2026-12-01T00:00:00.000Z' });
const apply = (t, e) => { const r = applyEvent({ settlement: t, systemState: null, event: e, now: '2026-12-01T00:00:00.000Z' }); return r.veto ? { veto: r.veto, t } : { t: r.nextSettlement }; };
function promptSite(t0, outgoingId, receiverId, outDir, tag, written) {
  // the KILL as the DM composes it for a pillar, the prompt's pending, then the prompt's own fields
  const k = apply(clone(t0), ev('KILL_NPC', outgoingId, { importance: 'pillar' }));
  const pending = computePendingSuccession(t0, ev('KILL_NPC', outgoingId, { importance: 'pillar' }));
  const r = { outgoing: desc(card(t0, outgoingId)), pending: pending && { outgoingRole: pending.outgoingRole, institutions: pending.linkedInstitutionIds } };
  if (!pending) return { ...r, error: 'no pending succession' };
  const institutionId = pending.linkedInstitutionIds?.[0] || '';
  const a = apply(clone(k.t), ev('ASSIGN_NPC_TO_ROLE', receiverId, { quality: 'competent', role: roleHandedTo(pending.outgoingRole) || 'replacement', ...(institutionId ? { institutionId } : {}) }));
  r.assign = a.veto ? { veto: a.veto } : { receiver: desc(card(a.t, receiverId)) };
  const n = apply(clone(k.t), ev('ADD_NPC', `New ${roleHandedTo(pending.outgoingRole)}`, { importance: 'key', role: roleHandedTo(pending.outgoingRole) || '', ...(institutionId ? { institutionId, linkedInstitutionIds: [institutionId] } : {}) }));
  r.addNew = n.veto ? { veto: n.veto } : { added: desc((n.t.npcs || []).at(-1)) };
  if (!a.veto && outDir) { writeFileSync(`${outDir}/${tag}.json.gz`, gzipSync(JSON.stringify(a.t))); written.push(tag); }
  return { ...r, after: a.t };
}
export async function run({ file, holderId, outDir, tag }) {
  await loadGenerationLawPayloads();
  const town = JSON.parse(gunzipSync(readFileSync(file)).toString());
  const her = card(town, holderId); const out = { file, holder: desc(her), site1: [], site2: null, site3: {}, chain: [], heal: null, written: [] };
  // SITE 1: every second power, every winner, every cause; the heir's role
  const powers = (town.powerStructure?.factions || []).filter((f) => !f.isGoverning).map((f) => f.faction || f.name);
  for (const second of powers) for (const winner of powers.filter((x) => x !== second)) for (const cause of RULING_POWER_CAUSES) {
    const pl = clone(town); card(pl, holderId).memberships = [...(card(pl, holderId).memberships || []), { power: second, rank: 1 }];
    const t = transferRulingPower(pl, winner, { cause });
    if (t.error) continue;
    const moved = (t.settlement.npcs || []).filter((n) => card(pl, n.id)?.role !== n.role).map((n) => `${desc(card(pl, n.id))} -> role "${n.role}"`);
    if (moved.length) { out.site1.push({ second, winner, cause, moved }); if (!out.written.includes(`${tag}-site1`)) { writeFileSync(`${outDir}/${tag}-site1.json.gz`, gzipSync(JSON.stringify(t.settlement))); out.written.push(`${tag}-site1`); } }
  }
  // SITE 2: the pulse ousts the holder
  const s2 = replaceOustedNpcs(clone(town), [her.name], createPRNG('reader127-4-site2'));
  const succ = (s2.npcs || []).find((n) => String(n.id).startsWith('npc.successor_'));
  out.site2 = { successor: succ && { name: succ.name, gender: succ.gender ?? null, title: succ.title ?? null, role: succ.role, institutionTitle: succ.institution?.title ?? null } };
  writeFileSync(`${outDir}/${tag}-site2.json.gz`, gzipSync(JSON.stringify(s2))); out.written.push(`${tag}-site2`);
  // SITE 3: the DM's prompt, to a man and to a woman of the town (not the holder)
  const others = (town.npcs || []).filter((n) => n.id !== holderId && !n.temporary);
  const man = others.find((n) => n.gender === 'male'); const woman = others.find((n) => n.gender === 'female');
  if (man) out.site3.toMan = promptSite(town, holderId, man.id, outDir, `${tag}-site3-man`, out.written);
  if (woman) out.site3.toWoman = promptSite(town, holderId, woman.id, outDir, `${tag}-site3-woman`, out.written);
  // THE CHAIN by the prompt: the holder -> a man -> a woman (each kill as a pillar, each assign as the prompt builds it)
  if (man && woman) {
    const s1 = promptSite(town, holderId, man.id, null, '', []);
    const s3 = s1.after ? promptSite(s1.after, man.id, woman.id, outDir, `${tag}-chain`, out.written) : null;
    out.chain = [s1.assign?.receiver, s3?.assign?.receiver, s3?.pending?.outgoingRole && `second pending.outgoingRole "${s3.pending.outgoingRole}"`];
    for (const s of [s1, s3]) if (s) delete s.after;
  }
  for (const k of Object.keys(out.site3)) delete out.site3[k].after;
  // THE HEAL: link the holder to her house by the DM's assign (no role given: she keeps her word), kill her as a pillar (the
  // staffing wound stamps her role), fill the seat as the prompt fills it; the wound healed or not
  const house = (town.institutions || []).find((i) => i?.name && String(her.institution?.key || '').toLowerCase() === String(i.name).toLowerCase()) || (town.institutions || [])[0];
  const instId = String(house?.id || house?.name || '');
  const l = apply(clone(town), ev('ASSIGN_NPC_TO_ROLE', holderId, { quality: 'competent', institutionId: instId }));
  if (!l.veto) {
    const linked = card(l.t, holderId);
    const k = apply(clone(l.t), ev('KILL_NPC', holderId, { importance: 'pillar' }));
    const woundsOf = (t) => ((t.institutions || []).find((i) => String(i.id || i.name) === instId)?.impairments || []).filter((x) => x.type === 'staffing').map((x) => x.description);
    const pending = computePendingSuccession(l.t, ev('KILL_NPC', holderId, { importance: 'pillar' }));
    const fill = pending && apply(clone(k.t), ev('ASSIGN_NPC_TO_ROLE', (man || woman).id, { quality: 'competent', role: roleHandedTo(pending.outgoingRole) || 'replacement', institutionId: pending.linkedInstitutionIds?.[0] || instId }));
    out.heal = { house: house?.name, linked: desc(linked), linkedIds: linked?.linkedInstitutionIds, woundsAfterKill: woundsOf(k.t), pendingOutgoingRole: pending?.outgoingRole, filledWith: fill && !fill.veto ? desc(card(fill.t, (man || woman).id)) : fill?.veto, woundsAfterFill: fill && !fill.veto ? woundsOf(fill.t) : null };
  } else out.heal = { veto: l.veto };
  return out;
}

#!/usr/bin/env node
/**
 * READER LEDGER-LEAK 2, probe b7-chronicle: THE PUBLIC CHRONICLE, A ROAD NO RULING NAMES.
 *
 *   node b7-chronicle.mjs <out.json>
 *
 * `get_gallery_dossier` answers every public row with a column `chronicle`: the newest 50 entries of the
 * LIVE `campaign_state.eventLog`, each reduced to an allowlist that keeps `narrativeSummary` (migration 032;
 * 204 does not touch it). The registry calls that line "DM-facing" (`domain/events/registry.js`), and it
 * names its target. The veil (`galleryVeil.js`, `veilWithheld.js`) never reads the chronicle. Asked here,
 * by the product's own event code (`domain/events/applyEvent.js`) on a town of mine, in canon phase:
 *   A. a house the DEFAULT veil hides whole is the target of an event: is its name served in the chronicle?
 *   B. a person is the target of an event, and the DM then REPLACES the person's name: is the name he
 *      replaced (the ledger's original) served in the chronicle?
 *   C. the share is frozen, and an event is applied AFTER the freeze: is that event served?
 * Each answer read as ANON through the real function on master's chain to 203 and then the cure's 204.
 * ADDED FOR UNIT 6n (LL-15), so that its cure can be judged in both directions (`chronicle.test.jsx` renders each row):
 *   D. the house OPENED by the DM (a live share): its line is owed back.
 *   E. a PERSON whose card the DM closed, named by a line; E2. a POWER whose card the DM closed, named by a line.
 *   F. a LIVE share after the later event: a live page follows the town, so the later line stays.
 *   G. a frozen share whose log holds a line with NO time: is it kept or dropped?
 *   F2. a LIVE share whose mode record carries a time (the product's own shape): the later line must stay.
 *   H. a frozen share whose mode record holds no time: what is cut?
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { CURE, MASTER, tree, load, configSweep, birth, seedOf, json, overridesOf, now } from './lib.mjs';
import { chain, asRole, splitSql } from './sqlkit.mjs';

const out = process.argv[2] || 'b7-chronicle.json';
const C = await tree(CURE); const cfg = configSweep(MASTER);
const { applyEvent } = await load(CURE, 'src/domain/events/applyEvent.js');
const { institutionTargets } = await load(CURE, 'src/domain/events/targetRosters.js');
const { db } = await chain(MASTER, { through: 203 });
let failed = 0; for (const st of splitSql(readFileSync(`${CURE}/supabase/migrations/204_bare_user_edit_ledgers_public.sql`, 'utf8'))) { try { await db.exec(st); } catch { failed += 1; } }
const OWNER = '00000000-0000-4000-8000-00000000000a';
await db.query('insert into auth.users(id, email) values ($1, $2) on conflict do nothing', [OWNER, 'a@example.invalid']);
await db.query('insert into public.profiles(id) values ($1) on conflict do nothing', [OWNER]);
await db.query('update public.profiles set tier = $2 where id = $1', [OWNER, 'premium']);
const asOwner = (fn) => asRole(db, 'authenticated', OWNER, fn);
const asAnon = (fn) => asRole(db, 'anon', null, fn);

// A town of mine whose default veil hides a house whole.
let k = 0; let born = null; let hidden = [];
for (; k < 60; k += 1) {
  born = json(birth(C, cfg, k));
  const pub = C.V.galleryPayloadFor(born, {});
  const ids = new Set(C.V.defaultVeilFor(pub).map(d => d.address).filter(a => a.startsWith('card:institution:')).map(a => a.slice('card:institution:'.length)));
  hidden = (pub.institutions || []).filter(h => ids.has(String(C.V.CARD_KINDS.institution.idOf(h))));
  if (hidden.length && (born.npcs || []).length > 2) break;
}
const house = hidden[0];
const target = institutionTargets(born).find(o => o.name === house.name) || { id: house.name, name: house.name };
const person = born.npcs[1];
const R = { probe: 'b7-chronicle', at: now(), town: seedOf(k), tier: born.tier, file204Failed: failed, theHiddenHouse: house.name, theTargetIdTheComposerOffers: target.id, thePerson: person.name, steps: [] };

// The DM's canon events, by the product's own code.
let live = json(born); const eventLog = [];
const apply = (event, at) => { const r = applyEvent({ settlement: live, systemState: null, event, now: at }); if (r.veto) throw new Error(`vetoed: ${JSON.stringify(r.veto)}`); live = json(r.nextSettlement); eventLog.push(json(r.logEntry)); return r.logEntry.narrativeSummary; };
R.lineA = apply({ id: 'ev-a', type: 'DAMAGE_INSTITUTION', targetId: target.id, payload: {}, cause: 'world_event' }, '2026-01-01T00:00:00.000Z');
R.lineB = apply({ id: 'ev-b', type: 'KILL_NPC', targetId: person.name, payload: { cause: 'assassinated' }, cause: 'world_event' }, '2026-01-02T00:00:00.000Z');
// (6n) a person who stays alive and a power, each named by a line of its own (a refusal by the engine is recorded, not hidden)
const person2 = born.npcs.find(n => n.name !== person.name) || null;
const power = (live.powerStructure?.factions || [])[0] || null;
const tryApply = (event, at) => { try { return apply(event, at); } catch (e) { return `REFUSED: ${String(e.message).slice(0, 120)}`; } };
R.thePersonKept = person2?.name ?? null; R.thePower = power?.faction ?? null;
R.lineE = person2 ? tryApply({ id: 'ev-e', type: 'ASSIGN_NPC_TO_ROLE', targetId: person2.name, payload: { role: 'Harbour warden' }, cause: 'world_event' }, '2026-01-02T06:00:00.000Z') : null;
R.lineE2 = power ? tryApply({ id: 'ev-e2', type: 'IMPAIR_FACTION', targetId: power.faction, payload: { dimension: 'influence' }, cause: 'world_event' }, '2026-01-02T12:00:00.000Z') : null;
const row = async (data, campaignState, overrides) => {
  const id = await asOwner(async () => (await db.query('insert into public.settlements(user_id, name, tier, data, campaign_state) values ($1,$2,$3,$4::jsonb,$5::jsonb) returning id', [OWNER, data.name, data.tier || 'town', JSON.stringify(data), JSON.stringify(campaignState)])).rows[0].id);
  await asOwner(() => db.query('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [id, JSON.stringify(overrides)]));
  const slug = await asOwner(async () => (await db.query('select public.publish_settlement($1) as s', [id])).rows[0].s);
  return { id, slug };
};
const readAnon = async (slug) => asAnon(async () => (await db.query('select * from public.get_gallery_dossier($1)', [slug])).rows[0]);
const facts = (d, words) => {
  const chron = JSON.stringify(d.chronicle ?? null); const data = JSON.stringify(d.data ?? null); const copy = JSON.stringify(d.gallery_member_overrides?.$veil?.snapshot ?? null);
  return Object.fromEntries(Object.entries(words).map(([label, w]) => [label, { inTheChronicle: chron.split(w).length - 1, inTheServedRecord: data.split(w).length - 1, inTheFrozenCopy: copy === 'null' ? null : copy.split(w).length - 1 }]));
};

// A. the hidden house, a LIVE marked share at rest (the default veil).
const A = await row(live, { phase: 'canon', eventLog }, overridesOf(C));
const dA = await readAnon(A.slug);
const pageA = C.V.projectShareVeil(C.P.toPublicSafe(dA.data, { memberOverrides: dA.gallery_member_overrides }), dA.gallery_member_overrides);
R.steps.push({ step: 'A. a live share at rest; the DM damaged a house the default veil hides', chronicleLines: (dA.chronicle || []).map(e => e.narrativeSummary), theHouseOnTheReadersPage: (pageA.institutions || []).some(h => h.name === house.name), ...facts(dA, { [`"${house.name}"`]: house.name }), _raw: dA });

// D. the house opened by the DM; E. a person's card closed; E2. a power's card closed (live shares, the same town and log).
const pubNow = C.V.galleryPayloadFor(live, {});
const idIn = (kind, list, pred) => { const rec = (Array.isArray(list) ? list : []).find(pred); return rec ? String(C.V.CARD_KINDS[kind].idOf(rec)) : null; };
const houseId = String(C.V.CARD_KINDS.institution.idOf(house));
const Drow = await row(live, { phase: 'canon', eventLog }, overridesOf(C, [{ address: `card:institution:${houseId}`, hidden: false }]));
R.steps.push({ step: 'D. a live share; the DM OPENED the house the line names', chronicleLines: ((await readAnon(Drow.slug)).chronicle || []).map(e => e.narrativeSummary), _raw: await readAnon(Drow.slug) });
let personId = null; let powerId = null;
try { personId = person2 ? idIn('npc', pubNow.npcs, n => n && n.name === person2.name) : null; } catch { personId = null; }
try { powerId = power ? idIn('faction', pubNow.powerStructure?.factions, f => f && (f.faction === power.faction || f.name === power.faction)) : null; } catch { powerId = null; }
R.addresses = { house: `card:institution:${houseId}`, person: personId && `card:npc:${personId}`, power: powerId && `card:faction:${powerId}` };
if (personId) { const Erow = await row(live, { phase: 'canon', eventLog }, overridesOf(C, [{ address: `card:npc:${personId}`, hidden: true }])); const d = await readAnon(Erow.slug); R.steps.push({ step: 'E. a live share; the DM CLOSED the card of a person a line names', chronicleLines: (d.chronicle || []).map(e => e.narrativeSummary), _raw: d }); }
if (powerId) { const E2row = await row(live, { phase: 'canon', eventLog }, overridesOf(C, [{ address: `card:faction:${powerId}`, hidden: true }])); const d = await readAnon(E2row.slug); R.steps.push({ step: 'E2. a live share; the DM CLOSED the card of a power a line names', chronicleLines: (d.chronicle || []).map(e => e.narrativeSummary), _raw: d }); }

// B. the DM replaces the dead person's name (the store's edit: value and original in the ledger).
const NEW = 'Replaced Name ⟦T⟧';
const edited = json(live);
const idx = edited.npcs.findIndex(n => n.name === person.name);
const path = `npcs.${idx}.name`;
edited._userEdits = { ...(edited._userEdits || {}), [path]: { value: NEW, originalValue: person.name, editedAt: '2026-01-03T00:00:00.000Z' } };
edited.npcs[idx].name = NEW;
R.theLedgerPathUsed = path;
const B = await row(edited, { phase: 'canon', eventLog }, overridesOf(C));
const dB = await readAnon(B.slug);
R.steps.push({ step: 'B. the DM then replaced that person\'s name', chronicleLines: (dB.chronicle || []).map(e => e.narrativeSummary), originalValueKeysServed: (JSON.stringify(dB.data).match(/"originalValue"/g) || []).length, ...facts(dB, { [`the replaced name "${person.name}"`]: person.name, 'the new name': NEW }), _raw: dB });

// C. frozen, then an event after the freeze.
const frozen = C.V.galleryPayloadFor(live, {});
const Crow = await row(live, { phase: 'canon', eventLog }, overridesOf(C, [], { mode: 'snapshot', at: '2026-01-04T00:00:00.000Z', snapshot: frozen }));
const before = (await readAnon(Crow.slug)).chronicle || [];
const lineC = apply({ id: 'ev-c', type: 'STARTED_RIOT', targetId: '', payload: {}, cause: 'world_event' }, '2026-02-01T00:00:00.000Z');
await asOwner(() => db.query('update public.settlements set data = $2::jsonb, campaign_state = $3::jsonb where id = $1', [Crow.id, JSON.stringify(live), JSON.stringify({ phase: 'canon', eventLog })]));
const dC = await readAnon(Crow.slug);
R.lineC = lineC;
R.steps.push({ step: 'C. frozen on 2026-01-04; an event applied on 2026-02-01', chronicleBeforeTheEvent: before.map(e => e.narrativeSummary), chronicleLines: (dC.chronicle || []).map(e => e.narrativeSummary), theEventAfterTheFreezeIsServed: (dC.chronicle || []).some(e => e.narrativeSummary === lineC), _raw: dC });
// F. a LIVE share after the later event; G. a frozen share whose log holds a line with no time.
const Frow = await row(live, { phase: 'canon', eventLog }, overridesOf(C));
{ const d = await readAnon(Frow.slug); R.steps.push({ step: 'F. a LIVE share, the later event in its log', chronicleLines: (d.chronicle || []).map(e => e.narrativeSummary), _raw: d }); }
// F2. a LIVE share as the product's own mode record writes it (`{ mode: 'live', at }`: a live share carries a time too):
//     the later line must STAY (a live page follows the town; only a frozen page is cut).
const F2row = await row(live, { phase: 'canon', eventLog }, overridesOf(C, [], { mode: 'live', at: '2026-01-04T00:00:00.000Z' }));
{ const d = await readAnon(F2row.slug); R.steps.push({ step: 'F2. a LIVE share whose mode record carries a time (2026-01-04), the later event in its log', chronicleLines: (d.chronicle || []).map(e => e.narrativeSummary), _raw: d }); }
// H. a frozen share whose mode record carries NO time (a hand-built or older row): what is cut?
const Hrow = await row(live, { phase: 'canon', eventLog }, (() => { const o = overridesOf(C, [], { mode: 'snapshot', at: '2026-01-04T00:00:00.000Z', snapshot: frozen }); const v = o && o.$veil; if (v && typeof v === 'object') delete v.at; return o; })());
{ const d = await readAnon(Hrow.slug); R.steps.push({ step: 'H. a frozen share whose mode record holds NO time', modeAsServed: { mode: d.gallery_member_overrides?.$veil?.mode ?? null, at: d.gallery_member_overrides?.$veil?.at ?? null, hasCopy: !!d.gallery_member_overrides?.$veil?.snapshot }, chronicleLines: (d.chronicle || []).map(e => e.narrativeSummary), _raw: d }); }
R.lineG = 'A line with no time.';
const untimed = [...eventLog.slice(0, -1), { id: 'ev-untimed', narrativeSummary: R.lineG, event: { id: 'ev-untimed', type: 'TABLE_INCIDENT' } }];
const Grow = await row(live, { phase: 'canon', eventLog: untimed }, overridesOf(C, [], { mode: 'snapshot', at: '2026-01-04T00:00:00.000Z', snapshot: frozen }));
{ const d = await readAnon(Grow.slug); R.steps.push({ step: 'G. frozen on 2026-01-04; its log holds a line with no time', chronicleLines: (d.chronicle || []).map(e => e.narrativeSummary), _raw: d }); }
writeFileSync(out, JSON.stringify(R, null, 1));
const { steps, ...head } = R; console.log(JSON.stringify(head, null, 1));
for (const s of steps) { const { _raw, ...rest } = s; console.log(JSON.stringify(rest, null, 1)); }

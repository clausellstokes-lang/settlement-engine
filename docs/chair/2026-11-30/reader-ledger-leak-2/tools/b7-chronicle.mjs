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
writeFileSync(out, JSON.stringify(R, null, 1));
const { steps, ...head } = R; console.log(JSON.stringify(head, null, 1));
for (const s of steps) { const { _raw, ...rest } = s; console.log(JSON.stringify(rest, null, 1)); }

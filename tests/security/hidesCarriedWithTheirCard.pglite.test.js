/**
 * hidesCarriedWithTheirCard.pglite.test.js: migration 228, public._hides_carried, on the WHOLE chain: a hide moves with its own card alone.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chainDb } from './migrationChainPglite.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { INTERREGNUM_MARK } from '../../src/domain/worldPulse/factionDensityKernel.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const at = (kind, c) => `card:${kind}:${CARD_KINDS[kind].idOf(c)}`;
const power = (faction, words, more = {}) => ({ faction, description: words, power: 40, rivals: [], ...more });
const house = (name, words, more = {}) => ({ name, category: 'civic', description: words, status: 'active', impairments: [], ...more });
const POWERS = [power('Elder Council', 'council'), power('Old Guild', 'guild'), power('Salt Wardens', 'wardens')];
const HOUSES = ['Mill', 'Granary', 'Shrine', 'Smithy', 'Market', 'Barracks'].map((n) => house(n, `the ${n}`));
const town = (powers, houses = HOUSES) => ({ powerStructure: { factions: powers }, institutions: houses });
/** What the world itself writes on a card, a month on. */
const month = (c, i) => ({ ...c, power: 50 + i, powerLabel: 'strong', modifiers: ['occupied'], updatedByPulse: 7, rivals: ['x'], captureState: 'courted', momentumBand: 'rising', legitimacy: 30 + i, controlledInstitutions: ['a'], _timePressure: i });
const harm = (c, i) => ({ ...c, status: 'ruined', impairments: [{ type: 'fire', severity: i }], worldPulseFate: 'burnt', remnantReason: 'fire', removedByWorldPulseOutcomeId: `o${i}`, _worldPulseInactive: true });

let db;
const carried = async (before, after, addrs) => (await db.query('select public._hides_carried($1::jsonb, $2::jsonb, $3::text[]) as r', [JSON.stringify(before), JSON.stringify(after), addrs])).rows[0].r;
beforeAll(async () => { db = (await chainDb()).db; }, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

describe('a hide moves with its own card alone', () => {
  const [council, guild, wardens] = POWERS;
  it('a month that moves every figure of every power carries nothing', async () => {
    expect(await carried(town(POWERS), town(POWERS.map(month)), [at('faction', guild), 'field:faction:' + CARD_KINDS.faction.idOf(guild) + ':description'])).toEqual([]);
  });
  it('a harm to every house carries nothing', async () => {
    expect(await carried(town(POWERS), town(POWERS, HOUSES.map(harm)), [at('institution', HOUSES[0])])).toEqual([]);
  });
  it('two powers that swap names in one write: the hide is on the closed one under its new name', async () => {
    const after = [council, { ...month(guild, 1), faction: wardens.faction }, { ...month(wardens, 2), faction: guild.faction }];
    expect(await carried(town(POWERS), town(after), [at('faction', guild)])).toContain(at('faction', wardens));
  });
  it('a closed power renamed in the write that moves every figure: exactly one hide more', async () => {
    const after = POWERS.map(month).map((c) => (c.faction === guild.faction ? { ...c, faction: 'New Guild' } : c));
    expect(await carried(town(POWERS), town(after), [at('faction', guild)])).toEqual([at('faction', { faction: 'New Guild' })]);
  });
  it('a closed card whose own words change is still looked for', async () => {
    expect(await carried(town(POWERS), town([council, guild, { ...wardens, description: 'other' }, power('Fourth', 'new')]), [at('faction', wardens)])).toEqual([at('faction', { faction: 'Fourth' })]);
  });
});

describe('a save closes all it carries in one writing', () => {
  it('the hides are those that each eye, closed one after another, would leave', async () => {
    const [OWNER, TOWN] = ['00000000-0000-0000-0000-000000002285', '00000000-0000-0000-0000-000000022851'];
    await db.query('insert into auth.users (id) values ($1) on conflict do nothing', [OWNER]);
    await db.exec('grant select, insert, update on public.settlements to authenticated');
    const houses = Array.from({ length: 60 }, (_, i) => house(`House ${i}`, `the ${i}`));
    const before = town(POWERS, houses);
    const after = town(POWERS.map((c) => (c === POWERS[1] ? { ...c, faction: 'New Guild' } : c)), houses.map((h, i) => (i % 3 ? h : house(`Hall ${i}`, `other ${i}`))));
    const eyes = { p1: { revealDm: false, note: 1 }, $veil: { v: 1, mode: 'live', deltas: [
      { address: at('institution', { name: 'Hall 3' }), hidden: false }, { address: 'tab:notes', hidden: true }, { address: at('faction', POWERS[1]), hidden: true },
      ...houses.slice(0, 6).map((h) => ({ address: at('institution', h), hidden: true })), { address: at('institution', { name: 'Hall 0' }), hidden: true }] } };
    await db.query("insert into public.settlements (id, user_id, name, tier, data, gallery_member_overrides) values ($1, $2, 'Ford', 'town', $3::jsonb, $4::jsonb)", [TOWN, OWNER, JSON.stringify(before), JSON.stringify(eyes)]);
    const closed = eyes.$veil.deltas.filter((d) => d.hidden && d.address.startsWith('card:')).map((d) => d.address);
    let one = eyes;
    for (const a of await carried(before, after, closed)) one = (await db.query('select public._eye_after($1::jsonb, $2, true) as r', [JSON.stringify(one), a])).rows[0].r;
    await db.exec(`set test.uid = '${OWNER}'; set role authenticated;`);
    try { await db.query('update public.settlements set data = $2::jsonb where id = $1', [TOWN, JSON.stringify(after)]); } finally { await db.exec("reset role; set test.uid = '';"); }
    const got = (await db.query('select gallery_member_overrides as r from public.settlements where id = $1', [TOWN])).rows[0].r;
    const sorted = (ov) => ({ ...ov, $veil: { ...ov.$veil, deltas: [...ov.$veil.deltas].sort((a, b) => a.address.localeCompare(b.address)) } });
    expect(sorted(got)).toEqual(sorted(one));
    expect(got.$veil.deltas.filter((d) => d.hidden)).toHaveLength(9 + 20); // the nine that stood, the new name of the guild, the nineteen new halls not yet closed
  });
});

/** Every key the world's own writers lay on a power's or a house's card, read from their code. */
function writtenOnCards() {
  const espree = createRequire(import.meta.url)('espree');
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.js') ? [join(dir, e.name)] : []));
  const files = [...['worldPulse', 'density', 'events'].flatMap((d) => walk(resolve(process.cwd(), 'src/domain', d))), ...['timeProgression.js', 'rulingPower.js'].map((f) => resolve(process.cwd(), 'src/domain', f))];
  const CARDS = /^(inst|institution|institutions|insts|existing|target|faction|factions|fac|f|seat)$/;
  const nameOf = (n) => (n.type === 'Identifier' ? n.name : n.type === 'MemberExpression' ? (n.computed ? nameOf(n.object) : n.property.name) : '');
  const keys = new Set();
  const read = (node, projects) => {
    if (Array.isArray(node)) { node.forEach((n) => read(n, projects)); return; }
    if (!node || typeof node !== 'object') return;
    if (node.type === 'ObjectExpression' && node.properties[0]?.type === 'SpreadElement' && CARDS.test(nameOf(node.properties[0].argument))) {
      for (const p of node.properties.slice(1)) if (p.type === 'Property') keys.add(p.computed ? (p.key.name === 'INTERREGNUM_MARK' ? INTERREGNUM_MARK : `[${p.key.name}]`) : String(p.key.name ?? p.key.value));
    }
    if (node.type === 'AssignmentExpression' && node.left.type === 'MemberExpression' && !node.left.computed) {
      const on = nameOf(node.left.object);
      if (CARDS.test(on) || (projects && on === 'patch')) keys.add(node.left.property.name);
    }
    for (const [k, v] of Object.entries(node)) if (k !== 'loc' && k !== 'range') read(v, projects);
  };
  for (const f of files) {
    const src = readFileSync(f, 'utf8');
    if (/\b(institutions|factions)\b/.test(src)) read(espree.parse(src, { ecmaVersion: 'latest', sourceType: 'module' }), /function projectFactionStatesOntoSettlement/.test(src));
  }
  return [...keys].filter((k) => !k.startsWith('_')).sort();
}
/** Keys that are a card's own words or name (a card that changes one is looked for), and keys of records that are no card. */
const NOT_THE_WORLDS = { name: 'its name', faction: 'its name', category: 'its own', desc: 'its words', kind: 'its own', promotedFrom: 'comes with a new name', memberNpcIds: "a power's state, no card", internalSeats: "a power's state, no card", '[subject]': 'a belief, no card' };

describe("the list of what the world writes, held to its writers' code", () => {
  it('names every key they lay on a card', async () => {
    // a later file may lay its own step round the function; the list is read where it stands
    const holds = (await db.query("select prosrc as src from pg_proc where proname like '_hides_carried%' and prosrc ~ 'moved constant text'")).rows;
    expect(holds.length).toBe(1);
    const [{ src }] = holds;
    const listed = [...src.match(/moved constant text\[\] := array\[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
    const written = writtenOnCards();
    expect(written.length).toBeGreaterThan(20);
    expect(written.filter((k) => !listed.includes(k) && !(k in NOT_THE_WORLDS))).toEqual([]);
    expect(listed.filter((k) => k in NOT_THE_WORLDS)).toEqual([]);
  });
});

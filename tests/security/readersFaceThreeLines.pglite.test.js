/**
 * tests/security/readersFaceThreeLines.pglite.test.js: migration 272 on the whole chain, beside its twins on the page. THE READER'S FACE: three lines
 * a shared copy is served, on every road a reader takes, for a settlement stamped before and for one composed today.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { PGLITE_BOOT_TIMEOUT_MS } from './makersOwnWordsBench.js';
import { newBench, ROADS, says } from './newWordsBench.js';
import { catalogIdForName, institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import { footholdAsShown, guardClausesAsShown, safetyClausesAsShown } from '../../src/domain/display/hiddenHouseClauses.js';
import { criminalGovernanceLead, footholdClause, gatesKeptBeneath, gatesPassedBy, GATES_KEPT_SMUGGLERS_BENEATH, GATES_SEEN_BY_THE_GUARD } from '../../src/domain/facts/beneathTheWalls.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { saysAgain } from '../../src/domain/editKit/saysAgain.js';

const DESK = 'STAMPED LINE OF THE DESK';
const HELD = 'STRAIN OF THE HELD TIE.';
const OPEN = 'STRAIN OF THE OPEN TIE.';
const OWN = 'A PRESSING LINE OF ITS OWN.';
const SITES = ['economy:economics', 'economy:services', 'economy:resources', 'economy:daily_life'];
const GUARD = `The watch is well kept.${gatesKeptBeneath('watch', false)} The court sits.`;
const ORDER = `${criminalGovernanceLead(true)}pay and be left alone, organized crime has a limited foothold.${GATES_KEPT_SMUGGLERS_BENEATH}`;
const GUARD_SAID = `The watch is well kept.${gatesPassedBy('watch')} The court sits.`;
const ORDER_SAID = `${criminalGovernanceLead(false)}pay and be left alone, ${footholdClause(false)}${GATES_SEEN_BY_THE_GUARD}`;
const house = (name, category, id) => ({ id, name, catalogId: catalogIdForName(name), category, priorityCategory: category });
const person = (id, name, key, veiled) => ({ id, name, role: 'Warden', category: 'economy', institution: { kind: 'house', key, name: key, title: 'Warden', ...(veiled ? { veiled: true } : { veiled: false }) }, memberships: [] });
const town = (pressing, more = {}) => ({
  name: 'Quill Ford', tier: 'town', population: 900, pressureSentence: pressing,
  npcs: [person('n1', 'Ana', 'Tallow Hall', false), person('n2', 'Bo', 'Smuggling network', true), person('n3', 'Cy', 'Tallow Hall', false)],
  relationships: [{ id: 't1', from: 'n1', to: 'n2', npc1Name: 'Ana', npc2Name: 'Bo', type: 'rivals', description: 'ONE SIDE OF IT.', tension: HELD }, { id: 't2', from: 'n1', to: 'n3', npc1Name: 'Ana', npc2Name: 'Cy', type: 'rivals', description: 'THE OTHER.', tension: OPEN }],
  institutions: [house('Smuggling network', 'criminal', 'h1'), house("Thieves' guild (powerful)", 'criminal', 'h2'), { id: 'h3', name: 'Tallow Hall', category: 'economy' }],
  powerStructure: { factions: [{ faction: 'Merchants', power: 40, category: 'economy', isGoverning: true }], conflicts: [], factionRelationships: [] },
  economicState: { incomeSources: [], safetyProfile: { guardEffectivenessDesc: GUARD, safetyDesc: ORDER } },
  publicProse: { v: 'pp-1', law: 1, ownWords: {}, blocks: {
    ...Object.fromEntries(SITES.map((site) => [site, { shadowEconomy: { glance: '', sentence: DESK, detail: [] }, foodTile: { glance: '', sentence: 'STAMPED BESIDE IT', detail: [] } }])),
    'defense:posture': { posture: { sentence: 'STAMPED POSTURE', field: GUARD } }, 'defense:state': { publicOrder: { sentence: 'STAMPED ORDER', field: ORDER } } } },
  ...more,
});

describe('272: the reader\'s face, three lines', () => {
  let w;
  beforeAll(async () => { w = await newBench(); }, PGLITE_BOOT_TIMEOUT_MS);
  const recordOf = (d) => d.data ?? d.dossier ?? d.settlement;

  it('on every road', async () => {
    for (const lead of ['', 'An opening sentence. ']) {
      await w.share(town(`${lead}${HELD}`));
      const all = await w.served([]);
      for (const road of ROADS) {
        for (const t of [DESK, HELD, 'beneath the walls', "The thieves' guild", 'limited foothold', 'Smuggling network']) expect(says(all[road], t), `${road}: ${t}`).toBe(false);
        for (const t of ['STAMPED BESIDE IT', 'THE OTHER.']) expect(says(all[road], t), `${road}: ${t} stands`).toBe(true);
        const p = recordOf(all[road]).economicState.safetyProfile;
        expect([p.guardEffectivenessDesc, p.safetyDesc], road).toEqual([GUARD_SAID, ORDER_SAID]);
      }
    }
  });

  it('what the maker opened stands', async () => {
    const s = town(OWN);
    const cut = async (closed, placed) => (await w.q('select public._closed_cards_cut($1::jsonb, $2::text[], $3) as j', [JSON.stringify(s), closed, placed]))[0].j;
    expect(await cut([], true)).toEqual(JSON.parse(JSON.stringify(s)));
    for (const [closed, placed] of [[['block:power.criminalUnderside'], true], [[], false], [[], null]]) expect(says(await cut(closed, placed), DESK), `${closed} ${placed}`).toBe(false);
  });

  it('another line stands, and so does a text of the maker\'s own', async () => {
    await w.share(town(OWN, { publicProse: { v: 'pp-1', law: 1, ownWords: { guardEffectivenessDesc: true }, blocks: {} } }));
    const all = await w.served([]);
    for (const road of ROADS) {
      const s = recordOf(all[road]);
      expect(s.pressureSentence, road).toBe(OWN);
      expect([s.economicState.safetyProfile.guardEffectivenessDesc, s.economicState.safetyProfile.safetyDesc], road).toEqual([GUARD, ORDER_SAID]);
    }
  });

  it('the pressing line, on both sides alike', async () => {
    for (const line of [HELD, `  ${HELD} `, `First. ${HELD}`, `${HELD} And more.`, 'ONE SIDE OF IT.', OPEN, '']) {
      const s = town(line);
      const [r] = await w.q('select public._gallery_sanitize_public_json($1::jsonb) as j, public._says_again($2, $3) as again', [JSON.stringify(s), line, HELD]);
      expect(Object.hasOwn(r.j, 'pressureSentence'), line).toBe(Object.hasOwn(toPublicSafe(s), 'pressureSentence'));
      expect(r.again, line).toBe(saysAgain(line, HELD));
    }
  });

  it('the two texts, on both sides alike, for every house of the catalogue', async () => {
    const names = [...new Set(Object.values(institutionalCatalog).flatMap((size) => Object.values(size).flatMap((group) => Object.keys(group))))];
    const rosters = [[], ...names.map((name) => [{ name, catalogId: catalogIdForName(name) }]), ...['Smuggling network', "Thieves' guild (powerful)", 'Gambling den'].flatMap((name) => [[{ name }], [{ name, isCustom: true }],
      [{ name, status: 'ruined' }], [{ name, _worldPulseInactive: true }], [{ name: 'The Quiet Room', catalogId: catalogIdForName(name) }]])];
    const texts = [[true, GUARD], [true, `${gatesKeptBeneath('garrison and city watch', true)}`], [false, ORDER], [false, `The Row. ${criminalGovernanceLead(true)}so.`], [false, 'Nothing of it.']];
    const rows = await w.q('select public._safety_lines_faced(x.v) as j from jsonb_array_elements($1::jsonb) with ordinality as x(v, n) order by x.n',
      [JSON.stringify(rosters.flatMap((institutions) => texts.map(([guard, t]) => ({ institutions, economicState: { safetyProfile: { [guard ? 'guardEffectivenessDesc' : 'safetyDesc']: t } } }))))]);
    const said = rows.map((r) => Object.values(r.j.economicState.safetyProfile)[0]);
    const page = rosters.flatMap((institutions) => texts.map(([guard, t]) => (guard ? guardClausesAsShown(t, { institutions }, 'reader') : safetyClausesAsShown(footholdAsShown(t, { institutions }, 'reader'), { institutions }, 'reader'))));
    expect(names.length).toBeGreaterThan(100);
    expect(said).toEqual(page);
  });
});

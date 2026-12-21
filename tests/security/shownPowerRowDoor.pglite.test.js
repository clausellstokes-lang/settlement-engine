/**
 * tests/security/shownPowerRowDoor.pglite.test.js : F1, THE DATABASE'S HALF OF THE POWERS' GATE (227; the rows (ix) and (xii)).
 *
 * WHAT IS GUARANTEED, as anon, on the listed read, the players' read and a shared map's member: a shown power's row is served
 * from the same listed keys as the page's door and the twin (publicSafe.js :: READER_POWER_KEYS on the combined copy), so a key
 * the list does not name is not served, whatever wrote it; no house's line of pushes is served (a `backs` line holding a part
 * with signed points that is not itself a power's whole name leaves with its ledger entry); and no row carries the figure a
 * maker's pushes feed it. The Reveal DM share is not built from the list; it is served neither push line nor carried figure.
 *
 * The towns are written to the LOCAL PGlite chain, pressed, and read as anon.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const PGLITE_BOOT_HOOK_TIMEOUT_MS = 360_000; // the boot hook's guard: PGLITE_BOOT_TIMEOUT_MS * 2, in the walker's shape

// THE CHAIN'S LIST, written letter for letter from the twin on the combined copy (join 27, publicSafe.js :: READER_POWER_KEYS);
// the parity of chain against twin is checked again at the join.
const READER_POWER_KEYS = [
  'faction', 'name', 'id', 'category', 'kind', 'power', 'rawPower', 'powerLabel', 'desc', 'description', 'isGoverning', 'hidden',
  'modifier', 'modifiers', 'contestsNiche', 'legitimacyCrisis', 'crisisNote', 'source', 'neighbourName', 'status',
  'impairments', 'internalSeats', 'memberNpcIds', 'members', 'createdByEventId', 'momentumBand', 'rivals',
  'controlledInstitutions', 'suppressedInstitutions', 'powerHighWater', 'updatedByPulse', 'legitimacy',
  'interregnumSinceTick', 'materializedBy', 'materializedAtTick', 'materializedCause', 'own', 'institution', 'person',
  'label', 'type', 'governmentPreference', 'controlsInstitutionIds', 'influence', 'score', 'weight', 'strength',
  '_userEdits', '_authored', '_timePressure', 'goals', 'seats', 'vacancy',
];

const UNLISTED = 'unlistedNote';
const UNLISTED_WORDS = 'a key no list names';
const PUSHES = 'Town Council +5 \u00b7 Rope Guild -2';
const OLD_LINE = 'Town Council \u00b7 Rope Guild';
const TOWN = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', backsShift: 5, [UNLISTED]: UNLISTED_WORDS },
    { faction: 'Rope Guild', category: 'economic', power: 40, desc: 'They coil rope by the quay.', backsShift: -2 },
  ] },
  institutions: [
    { name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.', backs: PUSHES, _userEdits: { backs: { value: PUSHES } } },
    { name: 'Ropewalk', category: 'economic', description: 'A long shed by the quay.', backs: OLD_LINE },
  ],
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry' }],
});

let served;
beforeAll(async () => {
  const { db } = await chainDb();
  served = await servedRoads(db);
}, PGLITE_BOOT_HOOK_TIMEOUT_MS);

const rowsOf = (rec) => rec?.powerStructure?.factions || [];
/** Each road's served record: the listed read, the players' read, a shared map's member. */
async function roadsOf(dm) {
  const r = await served.roads(TOWN(), []);
  if (!dm) return { gallery: r.gallery.data, link: r.link.dossier, member: r.member?.settlement };
  const slug = r.gallery.public_slug;
  await served.q('update public.settlements set gallery_share_dm = true where public_slug = $1', [slug]);
  await served.press(slug);
  return { gallery: (await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0])).data };
}

it('the chain\'s list is the twin\'s, letter for letter', async () => {
  const [{ keys }] = await served.q('select public._reader_power_keys() as keys');
  expect(keys).toEqual(READER_POWER_KEYS);
});

describe('a shown power\'s row, a house\'s push line and a carried figure, as each road serves them', () => {
  const stored = JSON.stringify(TOWN());
  it('a share: rows from the listed keys alone; no push line; no carried figure; an old line of names stands', async () => {
    const roads = await roadsOf(false);
    const failures = [];
    for (const [road, rec] of Object.entries(roads)) { // road-loop: collected, so each road's red is named
      try {
      expect(rec, `${road} serves a record`).toBeTruthy();
      const text = JSON.stringify(rec);
      expect(rowsOf(rec).map((f) => f.faction), `${road}: the shown rows`).toEqual(['Town Council', 'Rope Guild']);
      for (const f of rowsOf(rec)) expect(Object.keys(f).filter((k) => !READER_POWER_KEYS.includes(k)), `${road}: ${f.faction}`).toEqual([]);
      expectPresentThenAbsent(stored, text, UNLISTED_WORDS, `${road}: a key no list names`);
      expectPresentThenAbsent(stored, text, '"backsShift"', `${road}: the carried figure`);
      expectPresentThenAbsent(stored, text, '+5', `${road}: the push line`);
      expect(text, `${road}: an old line of names stands`).toContain(OLD_LINE);
      } catch (e) { failures.push(`${road}: ${e.message.split('\n')[0]}`); }
    }
    expect(failures).toEqual([]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  it('the Reveal DM share: not built from the list; no push line and no carried figure', async () => {
    const { gallery } = await roadsOf(true);
    const text = JSON.stringify(gallery);
    expect(text, 'the whole share keeps a key the list does not name').toContain(UNLISTED_WORDS);
    expectPresentThenAbsent(stored, text, '"backsShift"', 'Reveal DM: the carried figure');
    expectPresentThenAbsent(stored, text, '+5', 'Reveal DM: the push line');
    expect(text, 'Reveal DM: an old line of names stands').toContain(OLD_LINE);
  }, PGLITE_BOOT_TIMEOUT_MS);
});

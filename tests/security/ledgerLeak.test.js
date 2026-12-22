/**
 * tests/security/ledgerLeak.test.js — THE LEDGER LEAK (the chair's rulings LL-1 to LL-11), the
 * client half. The SQL twin is ledgerLeakSql.pglite.test.js.
 *
 * A DM's edit record travelled WHOLE in every record a reader is served (the words the DM
 * replaced, and when); a second home of an entity kept the generated words the edit never
 * reached; a frozen copy taken with "Reveal DM-private content" on stayed the whole DM view;
 * and the veil left a hidden house's name in the economy, a hidden tension inside the composed
 * sentences, and a hidden house's name in a person's role. Each arm names its ruling.
 *
 * THE PLANT is the store's own road: the generated words are MARKED on the born object (so
 * every by-reference copy carries the mark), the record is saved (JSON: the homes part, as an
 * Immer draft or a save parts them), then every editable field is typed over through
 * applyUserEdit at the store's resolver. A mark anywhere in a served document is an original
 * a reader can read.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import {
  toPublicSafe, galleryMemberKey, pruneUserEdits, carryCanonicalWords,
} from '../../src/domain/display/publicSafe.js';
import {
  galleryPayloadFor, projectShareVeil, applyVeil, resolveVeil, defaultVeilFor, clampHeldSnapshot,
  writeShareVeil, readShareMode, VEIL_OVERRIDE_KEY,
} from '../../src/domain/display/galleryVeil.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';
import { EDITABLE_FIELDS, applyUserEdit, revertUserEdit } from '../../src/domain/userEdits.js';
import { fillBareEditRecords, editedValueOf } from '../../src/domain/servedEditRecords.js';
import { scrubImportedEditState } from '../../src/lib/importScrub.js';
import { collectSeedFailures } from '../helpers/seedFailures.js';
import { houseBacksOf } from '../../src/domain/dossier/powerSupport.js';
import { effectiveCastOf } from '../../src/domain/crisis/crisisCast.js';

const BIRTHS = [['town', 'll-a'], ['city', 'll-b'], ['metropolis', 'll-c'], ['village', 'll-d']];
// settlementSliceHelpers.js :: _resolveEntity's paths (that module imports the network client).
const PATHS = {
  npc: ['npcs'], institution: ['institutions'], faction: ['powerStructure', 'factions'],
  conflict: ['powerStructure', 'conflicts'], hook: ['hooks'], plotHook: ['plotHooks'],
  historicalEvent: ['history', 'historicalEvents'], currentTension: ['history', 'currentTensions'], crisis: ['stress'],
};
const at = (o, p) => p.split('.').reduce((r, k) => (r == null ? r : r[k]), o);
const put = (o, p, v) => { const ks = p.split('.'); let r = o; for (const k of ks.slice(0, -1)) { if (r[k] == null || typeof r[k] !== 'object') r[k] = {}; r = r[k]; } r[ks.at(-1)] = v; };
const json = (v) => JSON.parse(JSON.stringify(v));
const sorted = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.fromEntries(Object.keys(x).sort().map(key => [key, x[key]])) : x);
function entitiesOf(s, kind) {
  if (kind === 'settlement') return [s];
  let r = s;
  for (const g of PATHS[kind] || ['∅']) r = r == null ? r : r[g];
  if (kind === 'crisis' && r && typeof r === 'object' && !Array.isArray(r)) return [r];
  return Array.isArray(r) ? r.filter(Boolean) : [];
}
const markDeep = (v, tag) => (typeof v === 'string' ? `${v} ⟦O${tag}⟧`
  : (v && typeof v === 'object' && !Array.isArray(v)) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, markDeep(x, tag)])) : v);
const typed = (v, tag) => ((v && typeof v === 'object' && !Array.isArray(v))
  ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === 'string' ? `typed ${k} ⟦T${tag}⟧` : x])) : `typed ⟦T${tag}⟧`);
/** The store's road: mark in place, save, type over every editable field, save again. */
function plant(born) {
  let n = 0;
  for (const kind of Object.keys(EDITABLE_FIELDS)) for (const e of entitiesOf(born, kind)) {
    for (const p of EDITABLE_FIELDS[kind]) { const v = at(e, p); if (v != null && v !== '') put(e, p, markDeep(v, n++)); }
  }
  const saved = json(born);
  for (const kind of Object.keys(EDITABLE_FIELDS)) entitiesOf(saved, kind).forEach((e, i) => {
    for (const p of EDITABLE_FIELDS[kind]) applyUserEdit(e, p, typed(at(e, p), `${kind}${i}${p}`), { editedAt: '2026-11-30T00:00:00.000Z' });
  });
  return json(saved);
}
const originals = (doc) => (JSON.stringify(doc).match(/⟦O\d+⟧/g) || []).length;
function ledgerFacts(doc) {
  const c = { entries: 0, worded: 0 };
  (function w(v) {
    if (Array.isArray(v)) return v.forEach(w);
    if (!v || typeof v !== 'object') return;
    if (v._userEdits && typeof v._userEdits === 'object') for (const r of Object.values(v._userEdits)) {
      c.entries += 1;
      if (r && typeof r === 'object' && ['value', 'originalValue', 'editedAt'].some(k => k in r)) c.worded += 1;
    }
    for (const x of Object.values(v)) w(x);
  })(doc);
  return c;
}
const MARKED = { [VEIL_OVERRIDE_KEY]: { v: 1, deltas: [] } };
const veiled = (pub, deltas = []) => projectShareVeil(pub, { [VEIL_OVERRIDE_KEY]: { v: 1, deltas } });

let towns;
beforeAll(() => {
  towns = BIRTHS.map(([settType, seed]) => {
    const born = generateSettlementPipeline({ settType }, null, { seed, customContent: {} });
    const clean = json(born);
    return { seed, clean, rec: plant(born) };
  });
}, 120_000);

describe('LL-1, LL-5, LL-10: no original and no date on any default channel', () => {
  it('toPublicSafe, the frozen copy, a fresh share, the per-member reveal: every entry bare, no original anywhere', () => {
    const failures = collectSeedFailures(towns, ({ seed, rec }) => {
      const all = Object.fromEntries(rec.npcs.map(n => [galleryMemberKey(n), { revealDm: true }]));
      const channels = {
        toPublicSafe: toPublicSafe(rec),
        snapshot: galleryPayloadFor(rec, {}),
        freshShare: projectShareVeil(galleryPayloadFor(rec, {}), MARKED),
        perMemberReveal: toPublicSafe(rec, { memberOverrides: all }),
      };
      for (const [name, doc] of Object.entries(channels)) {
        expect(ledgerFacts(doc).entries, `${seed} ${name}: the channel still says what was edited`).toBeGreaterThan(0);
        expect(ledgerFacts(doc).worded, `${seed} ${name}: a ledger entry carries words or a date`).toBe(0);
        expect(originals(doc), `${seed} ${name}: an original the DM replaced is readable`).toBe(0);
      }
    });
    expect(failures).toEqual([]);
  });

  it("the owner's own reveal-everything share (full: true) keeps every ledger whole", () => {
    for (const { rec } of towns) {
      const full = toPublicSafe(rec, { full: true });
      expect(ledgerFacts(full).worded).toBe(ledgerFacts(full).entries);
      expect(galleryPayloadFor(rec, { shareDm: true })).toEqual(full);
    }
  });

  it('LL-5: a house filed again under the defence profile carries its house\'s current desc', () => {
    let copies = 0;
    for (const { rec } of towns) {
      const pub = toPublicSafe(rec);
      for (const bucket of Object.values(pub.defenseProfile?.institutions || {})) for (const copy of bucket) {
        const house = pub.institutions.filter(i => i.name === copy.name);
        if (house.length !== 1) continue;
        copies += 1;
        expect(copy.desc).toBe(house[0].desc);
      }
    }
    expect(copies).toBeGreaterThan(0);
  });
});

describe('LL-5 and LL-10: a second home that answers to no single entity fails closed', () => {
  const base = () => ({
    name: 'X', tier: 'town',
    institutions: [{ name: 'Gate', desc: 'new gate' }, { name: 'Twin', desc: 'a' }, { name: 'Twin', desc: 'b' }],
    defenseProfile: { institutions: { walls: [{ name: 'Gate', desc: 'old gate' }, { name: 'Twin', desc: 'old twin' }, { name: 'Gone', desc: 'old gone' }] } },
    npcs: [{ id: 'n1', name: 'Ana', role: 'Smith', personality: { dominant: 'kind' } }, { id: 'n2', name: 'Bo', role: 'Guard', personality: { dominant: 'stern' } }],
    factions: [{ name: 'F', members: [{ id: 'n1', name: 'Ana', role: 'OLD role', personality: { dominant: 'OLD' } }, { id: 'n9', name: 'Ghost', role: 'gone role', personality: { dominant: 'x' } }] }],
    relationships: [{ npc1Id: 'n1', npc2Id: 'n9', npc1Role: 'OLD tie role', npc2Role: 'absent party role' }],
    stress: [{ type: 'famine', castRoles: 'new cast' }],
    stressors: [{ type: 'famine', castRoles: 'old cast' }, { type: 'siege', castRoles: 'orphan cast' }],
  });

  it('copies take the canonical words; a copy with no single canonical loses them', () => {
    const pub = toPublicSafe(base());
    const walls = pub.defenseProfile.institutions.walls;
    expect(walls[0].desc).toBe('new gate');
    expect('desc' in walls[1]).toBe(false); // two houses of that name
    expect('desc' in walls[2]).toBe(false); // no house of that name
    expect('factions' in pub).toBe(false); // THE CLOSE (2026-12-02): the working line retired the grouping (PEOPLE-LAND M-2; server-side the line's 206), so no roster copy is served to carry stale words; LL-10's tie-role arms below still bite
    expect(pub.relationships[0].npc1Role).toBe('Smith'); // the tie role from its party
    expect('npc2Role' in pub.relationships[0]).toBe(false); // the party is absent
    expect('castRoles' in pub.stressors[0]).toBe(false); // RE-AIMED (10): a crisis's parts are kept back with the plot hooks (233)
    // each word of the crisis's line, the old and the new, stands nowhere in the served copy
    for (const word of ['old cast', 'new cast', 'orphan cast']) expectPresentThenAbsent(JSON.stringify(base()), JSON.stringify(pub), word, word);
    expect('castRoles' in pub.stressors[1]).toBe(false);
  });

  it('LL-10 on a public copy stored before the cure (no ledger anywhere): read again, the stale roles are cured', () => {
    const stored = toPublicSafe(base());
    stored.relationships[0].npc1Role = 'STALE';
    const read = galleryPayloadFor(stored, {});
    expect('factions' in read).toBe(false); // THE CLOSE (2026-12-02): the working line retired the grouping (PEOPLE-LAND M-2; server-side the line's 206), so no roster copy is served to carry stale words; LL-10's tie-role arms below still bite
    expect(read.relationships[0].npc1Role).toBe('Smith');
  });

  it("LL-10 on the working line's DIRECTED tie (THE CLOSE: ends `from`/`to`, no npcNId): a party's role is carried, an absent party's withheld", () => {
    const s = { name: 'X', tier: 'town',
      npcs: [{ id: 'n1', name: 'Ana', role: 'Smith' }, { id: 'n2', name: 'Bo', role: 'Guard' }],
      relationships: [{ id: 'tie_n1', from: 'n1', to: 'n2', type: 'rivals', npc1Role: 'OLD smith', npc2Role: 'OLD guard' },
        { id: 'tie_n2', from: 'n2', to: 'n9', type: 'kin', npc1Role: 'OLD guard', npc2Role: 'absent party role' }] };
    const pub = toPublicSafe(s);
    expect(pub.relationships[0].npc1Role).toBe('Smith');
    expect(pub.relationships[0].npc2Role).toBe('Guard');
    expect(pub.relationships[1].npc1Role).toBe('Guard');
    expect('npc2Role' in pub.relationships[1]).toBe(false); // the party is absent
  });

  it('LL-9 (b): the prominent tension, a copy of the generated phrasing, takes the DM\'s phrasing', () => {
    const s = { name: 'X', prominentRelationship: { phrasing: 'gen words', tension: 'gen words' }, pressureSentence: 'p' };
    applyUserEdit(s, 'prominentRelationship.phrasing', 'DM words');
    expect(toPublicSafe(json(s)).prominentRelationship.tension).toBe('DM words');
    const other = { name: 'X', prominentRelationship: { phrasing: 'gen', tension: 'its own' } };
    applyUserEdit(other, 'prominentRelationship.phrasing', 'DM');
    expect(toPublicSafe(json(other)).prominentRelationship.tension).toBe('its own');
    const fromPressure = { name: 'X', prominentRelationship: { phrasing: 'x', tension: 'gen p' }, pressureSentence: 'gen p' };
    applyUserEdit(fromPressure, 'pressureSentence', 'DM p');
    expect(toPublicSafe(json(fromPressure)).prominentRelationship.tension).toBe('DM p');
  });
});

describe('LL-2: an entry whose field is not served leaves with it', () => {
  it('the walk: absent field, odd ledger, emptied ledger and the _authored mark', () => {
    const card = { desc: 'd', _authored: true, _userEdits: { desc: { value: 'd', originalValue: 'o', editedAt: 't' }, goal: { value: 'g' } } };
    pruneUserEdits(card, { bare: true });
    expect(card).toEqual({ desc: 'd', _authored: true, _userEdits: { desc: {} } });
    const gone = { name: 'n', _authored: true, _userEdits: { desc: { value: 'x' } } };
    pruneUserEdits(gone);
    expect(gone).toEqual({ name: 'n' });
    const odd = { name: 'n', _authored: true, _userEdits: 'whole words' };
    pruneUserEdits(odd);
    expect(odd).toEqual({ name: 'n' });
    const empty = { name: 'n', _authored: true, _userEdits: {} };
    pruneUserEdits(empty);
    expect(empty).toEqual({ name: 'n' });
    const kept = { desc: 'd', _userEdits: { desc: { value: 'd', originalValue: 'o' } } };
    pruneUserEdits(kept);
    expect(kept._userEdits.desc).toEqual({ value: 'd', originalValue: 'o' }); // prune only: not bared
  });

  it('a closed description eye takes the house\'s entry and its defence copy\'s words with the field', () => {
    for (const { rec } of towns) {
      const pub = galleryPayloadFor(rec, {});
      const out = veiled(pub, [{ address: 'class:institution:description', hidden: true }]);
      for (const i of out.institutions) expect(i._userEdits?.desc, i.name).toBeUndefined();
      for (const bucket of Object.values(out.defenseProfile?.institutions || {})) for (const c of bucket) expect('desc' in c).toBe(false);
    }
  });

  it('a house hidden whole leaves the defence buckets too', () => {
    const pub = { name: 'X', institutions: [{ name: "Thieves' guild", category: 'criminal' }, { name: 'Wall', category: 'defense' }],
      defenseProfile: { institutions: { watch: [{ name: "Thieves' guild", category: 'criminal' }, { name: 'Wall' }] } } };
    const out = applyVeil(pub, resolveVeil(defaultVeilFor(pub), []));
    expect(out.defenseProfile.institutions.watch.map(c => c.name)).toEqual(['Wall']);
  });
});

describe('LL-6: the held copy is clamped to the switch, never re-taken from the town', () => {
  it('a copy frozen with the switch on is served no wider than a public freeze once it is off', () => {
    for (const { rec } of towns) {
      const one = galleryMemberKey(rec.npcs[0]);
      const held = writeShareVeil({ [one]: { revealDm: true } }, [], { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: galleryPayloadFor(rec, { shareDm: true }) });
      const clamped = /** @type {any} */ (clampHeldSnapshot(held, false));
      const snap = readShareMode(clamped).snapshot;
      expect(JSON.stringify(galleryPayloadFor(rec, { shareDm: true }))).toMatch(/"secret"/);
      expect(snap.npcs.filter(n => 'secret' in n).map(n => galleryMemberKey(n))).toEqual(rec.npcs.filter(n => 'secret' in n && galleryMemberKey(n) === one).map(galleryMemberKey));
      expect(sorted(snap)).toBe(sorted(galleryPayloadFor(galleryPayloadFor(rec, { shareDm: true }), { memberOverrides: held })));
      expect(readShareMode(clamped).at).toBe('2026-01-01T00:00:00.000Z');
      expect(clamped[one]).toEqual({ revealDm: true });
      expect(ledgerFacts(snap).worded).toBe(0);
    }
  });

  it('the switch on: as held; a public copy already clamped: the very same object', () => {
    const { rec } = towns[0];
    const dmWide = writeShareVeil({}, [], { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: galleryPayloadFor(rec, { shareDm: true }) });
    expect(clampHeldSnapshot(dmWide, true)).toBe(dmWide);
    const pub = writeShareVeil({}, [], { mode: 'snapshot', at: '2026-01-01T00:00:00.000Z', snapshot: galleryPayloadFor(rec, {}) });
    expect(clampHeldSnapshot(pub, false)).toBe(pub);
    const live = writeShareVeil({}, [], { mode: 'live' });
    expect(clampHeldSnapshot(live, false)).toBe(live);
  });
});

describe('the import and the Revert (rulings (ii) and (iii) as amended)', () => {
  it('a served record imported: each bare entry is made whole from its field; whole records are left', () => {
    const served = { name: 'X', institutions: [{ name: 'H', desc: 'DM words', _authored: true, _userEdits: { desc: {} } }],
      npcs: [{ id: 'n', name: 'N', role: 'r', _userEdits: { role: { value: 'r', originalValue: 'gen', editedAt: 't' } } }] };
    const imported = scrubImportedEditState(served);
    expect(imported.institutions[0]._userEdits.desc).toEqual({ value: 'DM words', originalValue: 'DM words' });
    expect(imported.npcs[0]._userEdits.role).toEqual({ value: 'r', originalValue: 'gen', editedAt: 't' });
    revertUserEdit(imported.institutions[0], 'desc');
    expect(imported.institutions[0].desc).toBe('DM words');
    const untouched = { name: 'Y', npcs: [] };
    expect(scrubImportedEditState(untouched)).toBe(untouched);
    expect(fillBareEditRecords(untouched)).toBe(untouched);
  });

  it('Revert on a bare record keeps the field; a record with a value and no original removes it as before', () => {
    const bare = { desc: 'shown', _userEdits: { desc: {} } };
    revertUserEdit(bare, 'desc');
    expect(bare).toEqual({ desc: 'shown' });
    const saved = json({ goal: { short: 'typed' }, _userEdits: { 'goal.short': { value: 'typed', originalValue: undefined, editedAt: 't' } } });
    revertUserEdit(saved, 'goal.short');
    expect(saved.goal.short).toBeUndefined();
  });

  it("the two readers of a served ledger answer as on the owner's record", () => {
    expect(editedValueOf({ backs: 'A', _userEdits: { backs: {} } }, 'backs')).toBe('A');
    for (const { rec } of towns) {
      const pub = toPublicSafe(rec);
      const out = toPublicSafe(rec, { full: true });
      expect(JSON.stringify([...houseBacksOf(pub)])).toBe(JSON.stringify([...houseBacksOf(rec)]));
      const crises = (s) => (Array.isArray(s.stress) ? s.stress : s.stress ? [s.stress] : []);
      crises(rec).forEach((c, i) => {
        // RE-AIMED (10): a crisis's parts are kept back with the plot hooks (233): the readers answer alike where the hooks are out
        expect(effectiveCastOf(pub, crises(pub)[i])).toEqual({ cast: null, edited: false });
        expect(JSON.stringify(effectiveCastOf(out, crises(out)[i]))).toBe(JSON.stringify(effectiveCastOf(rec, c)));
      });
    }
  });
});

describe('LL-8: a composed field holding a hidden text is withheld whole, and nothing wider', () => {
  const tieTown = () => ({
    name: 'X', tier: 'town',
    // THE CLOSE (2026-12-02): the working line's tie is directed, `from`/`to` (PEOPLE-4 TIES, R-P7), and the veil
    // addresses it by those ends; master's fixture carried the legacy npc1Id/npc2Id, which the line's veil no longer reads.
    relationships: [{ from: 'a', to: 'b', type: 'rivals', tension: 'Ana owes Bo a debt she cannot pay.' },
      { from: 'c', to: 'd', type: 'kin', tension: 'Ana owes Bo a debt she cannot pay.' }],
    prominentRelationship: { phrasing: 'They are bound: ana owes bo a debt she cannot pay.', tension: 'Ana owes Bo a debt she cannot pay.', full: 'A quiet pair.' },
    pressureSentence: 'Ana and Bo: Ana owes Bo a debt she cannot pay. It is the first.',
    history: { currentTensions: [{ type: 'feud', description: 'The mill feud has run three winters.' }], siegeNarrative: 'Remembered: The mill feud has run three winters.' },
    npcs: [{ id: 'a', name: 'Ana' }, { id: 'b', name: 'Bo' }],
  });

  it('the tie\'s tension closed on ONE card: the composed fields go (any case, inside the sentence); the other card\'s own tension stays', () => {
    const pub = toPublicSafe(tieTown());
    const id = 'relationship.a-b-rivals';
    const out = applyVeil(pub, resolveVeil([], [{ address: `field:relationship:${id}:tension`, hidden: true }]));
    expect(out.relationships[0].tension).toBeUndefined();
    expect(out.relationships[1].tension).toBe('Ana owes Bo a debt she cannot pay.');
    expect(out.prominentRelationship.phrasing).toBeUndefined();
    expect(out.prominentRelationship.tension).toBeUndefined();
    expect(out.prominentRelationship.full).toBe('A quiet pair.');
    expect(out.pressureSentence).toBeUndefined();
    expect(out.history.siegeNarrative).toBe('Remembered: The mill feud has run three winters.');
  });

  it("a tension's description closed: the siege narrative holding it goes; with nothing closed, nothing moves", () => {
    const pub = toPublicSafe(tieTown());
    const out = applyVeil(pub, resolveVeil([], [{ address: 'class:tension:description', hidden: true }]));
    expect(out.history.siegeNarrative).toBeUndefined();
    expect(out.pressureSentence).toBe(pub.pressureSentence);
    const none = applyVeil(pub, resolveVeil([], []));
    expect(none.prominentRelationship).toEqual(pub.prominentRelationship);
    expect(none.history).toEqual(pub.history);
  });

  it('a floor key inside a closed field is never a hidden text; nor are the words of another card in a closed list', () => {
    const s = { name: 'X', pressureSentence: 'Iskra Volkovna taps the table twice before speaking, then votes.',
      npcs: [{ id: 'i', name: 'Iskra Volkovna', secret: { what: 'She sold the harbour charter.', name: 'Iskra Volkovna' } }],
      factions: [{ name: 'Ring', members: [{ id: 'i', name: 'Iskra Volkovna', personality: { tell: 'taps the table twice before speaking' } }] }] };
    const full = toPublicSafe(s, { full: true });
    const secretClosed = applyVeil(full, resolveVeil([], [{ address: 'class:npc:secret', hidden: true }]));
    expect(secretClosed.npcs[0].secret).toBeUndefined();
    expect(secretClosed.pressureSentence).toBe(s.pressureSentence);
    const membersClosed = applyVeil(full, resolveVeil([], [{ address: 'class:faction:members', hidden: true }]));
    expect(membersClosed.factions[0].members).toBeUndefined();
    expect(membersClosed.pressureSentence).toBe(s.pressureSentence);
  });

  it('a name is never a hidden text (a closed member list does not withhold a sentence naming its people)', () => {
    const pub = toPublicSafe({ name: 'X', pressureSentence: 'Iskra Volkovna and Darya Morozova meet.',
      powerStructure: { factions: [{ faction: 'Ring', category: 'criminal', members: [{ id: 'i', name: 'Iskra Volkovna' }] }] }, npcs: [{ id: 'i', name: 'Iskra Volkovna' }] });
    const out = applyVeil(pub, resolveVeil(defaultVeilFor(pub), []));
    expect(out.powerStructure.factions[0].members).toBeUndefined();
    expect(out.pressureSentence).toBe('Iskra Volkovna and Darya Morozova meet.');
  });
});

/** The readers' record where the maker has let the hooks out (the switch at No, on a pressed copy), and the same with every house open. */
const hooksOut = (s, deltas = []) => projectShareVeil(toPublicSafe(s, { full: true }), writeShareVeil({}, deltas), { pressed: true, full: true });
const hooksOutOpened = (s) => hooksOut(s, defaultVeilFor(toPublicSafe(s, { full: true })).filter(d => d.address.startsWith('card:institution:')).map(d => ({ address: d.address, hidden: false })));

describe('LL-7 and LL-11: the names of roster houses hidden whole, and nothing else', () => {
  const econTown = () => ({
    name: 'X', tier: 'city',
    institutions: [
      { name: 'Smuggling network', category: 'criminal', catalogId: 'inst.smuggling_network' },
      { name: 'Black market', category: 'criminal' },
      { name: 'Street gang', category: 'criminal' },
      { name: 'Street gang', category: 'trade' },
      { name: "Fisher's landing", category: 'economy' },
    ],
    npcs: [{ id: 'f', name: 'Fen', role: 'Black Market Fence' }, { id: 'g', name: 'Gil', role: 'Market warden' }, { id: 'h', name: 'Hal', role: 'Defence captain' }],
    factions: [{ name: 'F', members: [{ id: 'f', name: 'Fen', role: 'Black Market Fence' }] }],
    relationships: [{ npc1Id: 'f', npc2Id: 'g', npc1Role: 'Black Market Fence', npc2Role: 'Market warden' }],
    stress: { type: 'famine', cast: { levers: [{ institution: 'Black market', holderId: 'f' }, { institution: "Fisher's landing" }] } },
    economicState: {
      incomeSources: [{ source: 'Smuggling Network Revenue', percentage: 20 }, { source: 'Fishing', percentage: 80, desc: 'Boats at the landing.' }],
      compound: { inst: { names: ['Smuggling network', "Fisher's landing", 'black market'], count: 3 } },
      activeChains: [
        { label: 'Fishing & Seafood', processingInstitutions: ["Fisher's landing"] },
        { label: 'Contraband', processingInstitutions: ['Smuggling network'] },
        { label: 'Black market goods', processingInstitutions: ["Fisher's landing"] },
        { label: 'Mixed trade', processingInstitutions: ["Fisher's landing", 'Smuggling network'] },
        { label: 'Gang tolls', processingInstitutions: ['Street gang'] },
      ],
      priorities: { note: 'unrelated' },
    },
  });
  const atRest = (s) => { const pub = toPublicSafe(s); return applyVeil(pub, resolveVeil(defaultVeilFor(pub), [])); };

  it('at rest: the hidden names leave the economy (exact name, any case, whole words), a hidden-only chain and a chain labelled by one go whole', () => {
    const out = atRest(econTown());
    const es = out.economicState;
    expect(es.incomeSources.map(r => r.source)).toEqual(['Fishing']);
    expect(es.compound.inst.names).toEqual(["Fisher's landing"]);
    expect(es.compound.inst.count).toBe(3); // no figure is recomputed
    expect(es.activeChains.map(c => c.label)).toEqual(['Fishing & Seafood', 'Mixed trade', 'Gang tolls']);
    expect(es.activeChains[1].processingInstitutions).toEqual(["Fisher's landing"]); // a kept chain loses the hidden entry
    expect(es.activeChains[2].processingInstitutions).toEqual(['Street gang']); // a shown house answers to it too
    expect(JSON.stringify(toPublicSafe(econTown()).economicState)).toMatch(/smuggling network/i);
    // anchored: the line above shows the same names in the unveiled economy of the same town
    expect(JSON.stringify(es)).not.toMatch(/smuggling network|black market/i);
  });

  it('opened by the DM, every house is served as before (both directions)', () => {
    const s = econTown();
    const pub = toPublicSafe(s);
    const open = defaultVeilFor(pub).filter(d => d.address.startsWith('card:institution:')).map(d => ({ address: d.address, hidden: false }));
    const out = applyVeil(pub, resolveVeil(defaultVeilFor(pub), open));
    expect(out.economicState).toEqual(pub.economicState);
    expect(out.npcs.map(n => n.role)).toEqual(pub.npcs.map(n => n.role));
    expect(out.stress).toEqual(pub.stress);
  });

  it("LL-11: a role or a lever naming a hidden house (or its name less the tier parenthesis) is withheld; a shown house's and a longer word's stay", () => {
    const s = econTown();
    s.institutions.push({ name: 'Fence (word of mouth)', category: 'criminal' });
    const out = atRest(s);
    expect(out.npcs.map(n => n.role)).toEqual([undefined, 'Market warden', 'Defence captain']);
    expect('factions' in out).toBe(false); // THE CLOSE (2026-12-02): the working line retired the grouping (PEOPLE-LAND M-2; server-side the line's 206), so no roster copy is served to carry stale words; LL-10's tie-role arms below still bite
    expect(out.relationships[0].npc1Role).toBeUndefined();
    expect(out.relationships[0].npc2Role).toBe('Market warden');
    expect('cast' in out.stress).toBe(false); // RE-AIMED (10): a crisis's parts are kept back with the plot hooks (233)
    expectPresentThenAbsent(JSON.stringify(s), JSON.stringify(out), 'Black market', 'the hidden house stands nowhere in the served copy');
    expect(hooksOut(s).stress.cast.levers).toEqual([{ holderId: 'f' }, { institution: "Fisher's landing" }]); // where the hooks are out, the lever's rule as before
  });

  it('Q2: the economy matches the name exactly, tier parenthesis kept (a row naming only the bare name stays)', () => {
    const s = econTown();
    s.institutions.push({ name: "Thieves' guild (powerful)", category: 'criminal' });
    s.economicState.incomeSources.push({ source: "Thieves' Guild Revenue", percentage: 5 });
    const out = atRest(s);
    expect(out.economicState.incomeSources.map(r => r.source)).toContain("Thieves' Guild Revenue");
  });

  it('6c: a chain a hidden house works by the product\'s join (no name in common) goes; one a shown house also works stays', () => {
    const town = (extra = []) => ({
      name: 'X', tier: 'metropolis',
      institutions: [{ name: "Thieves' guild chapter", category: 'criminal', catalogId: 'thieves_guild_chapter' },
        { name: 'Black market bazaar', category: 'criminal', catalogId: 'black_market_bazaar' }, ...extra],
      economicState: { activeChains: [
        { label: 'Organised Crime', processingInstitutions: ["Thieves' guild (powerful)"] },
        { label: 'Black market', processingInstitutions: ['Black market'] },
      ] },
    });
    expect(atRest(town()).economicState.activeChains).toEqual([]);
    const shown = atRest(town([{ name: "Thieves' guild (powerful)", category: 'trade', catalogId: 'thieves_guild_powerful' }]));
    expect(shown.economicState.activeChains.map(c => c.label)).toEqual(['Organised Crime']);
  });

  it('carryCanonicalWords and the veil passes never touch a record with nothing to carry or hide', () => {
    const s = { name: 'Plain', tier: 'hamlet', npcs: [{ id: 'a', name: 'A', role: 'r' }], economicState: { activeChains: [] } };
    const pub = toPublicSafe(s);
    const before = JSON.stringify(pub);
    carryCanonicalWords(pub, s);
    expect(JSON.stringify(pub)).toBe(before);
    expect(JSON.stringify(applyVeil(pub, resolveVeil(defaultVeilFor(pub), [])))).toBe(before);
  });
});

describe('LL-13 (6g): a house hidden whole by a DECLARED FACET goes whole, decided once before any eye acts', () => {
  // The cure's reader: a custom institution (free category, free tags) declared clandestine by
  // the spelling clandestineFacet.js documents for customs, in a category that is not Criminal.
  // The default set hides it whole AND closes its `function` eye (tags, facets): a second
  // `isHideableHouse` asked after the eyes found nothing and the house stayed on the page.
  const SHAPES = [
    { name: 'The Quiet Ledger', category: 'Commerce', tags: ['facet:clandestine:clandestine'], description: 'A counting house that is not one.' },
    { name: 'The Lantern Hall', category: 'Guild', tags: ['facet:institutionFunction:clandestine'], description: 'Lamps at every hour.' },
    { name: 'The Tide Cellar', category: 'Trade', facets: { clandestine: 'clandestine' }, description: 'Below the waterline.' },
  ];
  const facetTown = () => ({
    name: 'X', tier: 'city',
    institutions: [...SHAPES.map(h => json(h)), { name: 'Black market', category: 'criminal', description: 'Stalls by night.' }, { name: 'Granary', category: 'economy' }],
    npcs: SHAPES.map((h, i) => ({ id: `p${i}`, name: `P${i}`, role: 'Clerk', institution: h.name })),
    economicState: { incomeSources: SHAPES.map(h => ({ source: `${h.name} dues`, percentage: 5 })).concat([{ source: 'Tithes', percentage: 85 }]) },
  });
  const atRest = (s) => { const pub = toPublicSafe(s); return applyVeil(pub, resolveVeil(defaultVeilFor(pub), [])); };
  const names = (doc) => (doc.institutions || []).map(h => h.name);

  it('at rest every declared shape is gone whole, as the Criminal control is: card and economy', () => {
    const pub = toPublicSafe(facetTown());
    const cards = defaultVeilFor(pub).map(d => d.address).filter(a => a.startsWith('card:institution:'));
    expect(cards).toHaveLength(4); // the three shapes and the control are in the default set
    const out = atRest(facetTown());
    expect(names(out)).toEqual(['Granary']);
    expect(out.economicState.incomeSources.map(r => r.source)).toEqual(['Tithes']);
    expect(JSON.stringify(pub)).toMatch(/Quiet Ledger|Lantern Hall|Tide Cellar/);
    // anchored: the line above shows the three names in the unveiled projection of the same town
    expect(JSON.stringify(out)).not.toMatch(/Quiet Ledger|Lantern Hall|Tide Cellar/);
  });

  it('opened by the DM, every shape is on the page again with its people and its economy (both directions)', () => {
    const pub = toPublicSafe(facetTown());
    const open = defaultVeilFor(pub).filter(d => d.address.startsWith('card:institution:')).map(d => ({ address: d.address, hidden: false }));
    const out = applyVeil(pub, resolveVeil(defaultVeilFor(pub), open));
    expect(names(out)).toEqual(names(pub));
    expect(out.npcs.map(n => n.institution)).toEqual(pub.npcs.map(n => n.institution));
    expect(out.economicState).toEqual(pub.economicState);
  });

  it('a same-named house outside the class stays when its namesake goes whole', () => {
    const s = facetTown();
    s.institutions.push({ name: 'The Quiet Ledger', category: 'Commerce', description: 'An honest counting house.' });
    expect(names(atRest(s))).toEqual(['Granary', 'The Quiet Ledger']);
  });
});

describe('6m (m2): the arms no test held (the cure\'s reader\'s survivors R29, R28, R33, R34, R21, R31)', () => {
  // THE EQUIVALENT MUTANTS of the same run (each one line of why; no arm is owed for them):
  //   R05  the carry runs after the bare walk: the walk bares ledgers and the carry reads only the
  //        canonical FIELDS, never a ledger, so the order changes no byte.
  //   R07  an empty id matches: no generator writes an empty person id, and `onlyMatch` on '' then
  //        meets several or none, which carries nothing either way.
  //   R12  the stressors copy matched by the first crisis of its type: a born record holds one crisis
  //        per type (two of one type never stored), so first and only are the same record.
  //   R15  the clamp only under mode snapshot: `clampShareMode` keeps a snapshot copy only when the
  //        mode is snapshot, so a held copy under any other mode is already dropped on read.
  //   Q03  SQL: an entry with the empty path kept: `#> '{}'` answers the whole document, which is
  //        never null, and no client writes the empty path; the clause is a second belt.
  //   Q07  SQL: a NULL switch read as on: `gallery_share_dm` is `not null default false`.
  //   Q16  SQL: 204's dossier function without `and s.is_public = true`: it joins
  //        `_gallery_public_tile_rows()`, which filters `is_public` itself (the reader's b4 executed it).
  //   D07  6d's early return (nothing hidden): with every entry shown the label over the shown houses
  //        IS the label over all of them, so no row is withheld either way.
  const atRest = (s) => { const pub = toPublicSafe(s); return applyVeil(pub, resolveVeil(defaultVeilFor(pub), [])); };
  const opened = (s) => {
    const pub = toPublicSafe(s);
    const open = defaultVeilFor(pub).filter(d => d.address.startsWith('card:institution:')).map(d => ({ address: d.address, hidden: false }));
    return applyVeil(pub, resolveVeil(defaultVeilFor(pub), open));
  };

  // R29: the town where the name LESS ITS TIER is the only thing that names the hidden house
  // (no other hidden house the role names), so LL-11's tier-less form is what withholds it.
  const guildTown = () => ({
    name: 'X', tier: 'city',
    institutions: [{ name: "Thieves' guild (powerful)", category: 'criminal' }, { name: 'Granary', category: 'economy' }],
    npcs: [{ id: 'm', name: 'Mara', role: "Thieves' Guild Master" }, { id: 'g', name: 'Gil', role: 'Granary keeper' }],
    factions: [{ name: 'F', members: [{ id: 'm', name: 'Mara', role: "Thieves' Guild Master" }] }],
    relationships: [{ npc1Id: 'm', npc2Id: 'g', npc1Role: "Thieves' Guild Master", npc2Role: 'Granary keeper' }],
    stress: { type: 'famine', cast: { levers: [{ institution: "Thieves' guild", holderId: 'm' }, { institution: 'Granary' }] } },
    // R28: the `stressors` twin of the levers
    stressors: [{ type: 'famine', cast: { levers: [{ institution: "Thieves' guild (powerful)" }, { institution: 'Granary' }] } }],
  });

  it("R29: LL-11 withholds a role and a lever that name the hidden house LESS ITS TIER (\"Thieves' Guild Master\"), and nothing else names it", () => {
    const pub = toPublicSafe(guildTown());
    expect(pub.npcs[0].role).toBe("Thieves' Guild Master");
    // anchored: the line above shows the people served; the full name with its tier is in none of them, so only the tier-less form can withhold
    expect(JSON.stringify(pub.npcs)).not.toContain("(powerful)");
    const out = atRest(guildTown());
    expect(out.npcs.map(n => n.role)).toEqual([undefined, 'Granary keeper']);
    expect('factions' in out).toBe(false); // THE CLOSE (2026-12-02): the working line retired the grouping (PEOPLE-LAND M-2; server-side the line's 206), so no roster copy is served to carry stale words; LL-10's tie-role arms below still bite
    expect(out.relationships[0].npc1Role).toBeUndefined();
    expect(out.relationships[0].npc2Role).toBe('Granary keeper');
    expect('cast' in out.stress).toBe(false); // RE-AIMED (10): a crisis's parts are kept back with the plot hooks (233)
    expect(JSON.stringify(guildTown())).toMatch(/thieves' guild/i);
    // anchored: the line above shows the name in the town as it is stored
    expect(JSON.stringify(out), 'in no letter case').not.toMatch(/thieves' guild/i);
    expect(hooksOut(guildTown()).stress.cast.levers).toEqual([{ holderId: 'm' }, { institution: 'Granary' }]); // where the hooks are out, the lever's rule as before
  });

  it('R29, the other direction: the house opened by the DM, the role and the lever are served again', () => {
    const out = opened(guildTown());
    expect(out.npcs[0].role).toBe("Thieves' Guild Master");
    expect(out.relationships[0].npc1Role).toBe("Thieves' Guild Master");
    expect('cast' in out.stress).toBe(false); // RE-AIMED (10): a crisis's parts are kept back with the plot hooks (233)
    expect(hooksOutOpened(guildTown()).stress.cast.levers[0].institution).toBe("Thieves' guild"); // where the hooks are out, served again
  });

  it('R28: LL-11 on the `stressors` twin of the levers: withheld at rest, served when opened', () => {
    expect(toPublicSafe(guildTown()).stressors).toEqual([{ type: 'famine' }]); // RE-AIMED (10): a crisis's parts are kept back with the plot hooks (233)
    expect(toPublicSafe(guildTown(), { full: true }).stressors[0].cast.levers[0].institution).toBe("Thieves' guild (powerful)");
    // anchored: the line above shows the lever served before the veil
    // anchored: the line above shows the name in the hooks' own record; at rest it stands nowhere in the served copy
    expect(JSON.stringify(atRest(guildTown()))).not.toMatch(/thieves' guild/i);
    expect(hooksOut(guildTown()).stressors[0].cast.levers).toEqual([{}, { institution: 'Granary' }]);
    expect(hooksOutOpened(guildTown()).stressors[0].cast.levers[0].institution).toBe("Thieves' guild (powerful)");
  });

  it('R33 and R34: the two readers answer a BARE record (as served) by its field, exactly as the whole record', () => {
    const powers = { factions: [{ faction: 'Crown', power: 50 }, { faction: 'Merchant Guilds', power: 30 }] };
    const bareBacks = { powerStructure: powers, institutions: [{ name: 'Mill', backs: 'Merchant Guilds', _userEdits: { backs: {} } }] };
    const wholeBacks = { powerStructure: powers, institutions: [{ name: 'Mill', backs: 'Merchant Guilds', _userEdits: { backs: { value: 'Merchant Guilds', originalValue: 'Crown', editedAt: 't' } } }] };
    const want = [['Mill', [{ faction: 'Merchant Guilds', basis: 'authored', why: 'Chosen by you', share: 1, weight: 1 }]]];
    expect([...houseBacksOf(bareBacks)]).toEqual(want);
    expect([...houseBacksOf(wholeBacks)]).toEqual(want);
    const town = { npcs: [{ id: 'n1', name: 'Ana' }], institutions: [] };
    const bareCast = { type: 'famine', cast: { roles: [] }, castRoles: 'lever=npc:n1', _userEdits: { castRoles: {} } };
    const wholeCast = { ...bareCast, _userEdits: { castRoles: { value: 'lever=npc:n1', originalValue: '', editedAt: 't' } } };
    for (const entry of [bareCast, wholeCast]) {
      const { cast, edited } = effectiveCastOf(town, entry);
      expect(edited).toBe(true);
      expect(cast.roles.map(r => [r.role, r.kind, r.id, r.name])).toEqual([['lever', 'npc', 'n1', 'Ana']]);
    }
  });

  it("R21: LL-8 withholds `prominentRelationship.full` when it alone holds a closed tie's tension", () => {
    const s = {
      name: 'X', tier: 'town',
      relationships: [{ from: 'a', to: 'b', type: 'rivals', tension: 'Ana owes Bo a debt she cannot pay.' }], // the line's directed tie (THE CLOSE)
      prominentRelationship: { phrasing: 'A quiet pair.', tension: 'They nod in the street.', full: 'Rivals: Ana owes Bo a debt she cannot pay.' },
      npcs: [{ id: 'a', name: 'Ana' }, { id: 'b', name: 'Bo' }],
    };
    const pub = toPublicSafe(s);
    const out = applyVeil(pub, resolveVeil([], [{ address: 'field:relationship:relationship.a-b-rivals:tension', hidden: true }]));
    expect(out.relationships[0].tension).toBeUndefined();
    expect(pub.prominentRelationship.full).toMatch(/debt she cannot pay/);
    // anchored: the line above shows the composed copy served before the eye closed
    expect(out.prominentRelationship.full).toBeUndefined();
    expect(out.prominentRelationship.phrasing).toBe('A quiet pair.');
    expect(out.prominentRelationship.tension).toBe('They nod in the street.');
  });

  it("R31: a chain a shown house keeps loses every OTHER key that names the hidden house, and keeps the rest", () => {
    const s = {
      name: 'X', tier: 'city',
      institutions: [{ name: 'Smuggling network', category: 'criminal' }, { name: "Fisher's landing", category: 'economy' }],
      economicState: { activeChains: [{
        label: 'Mixed trade', processingInstitutions: ["Fisher's landing", 'Smuggling network'],
        desc: 'Run through the Smuggling network at night.', steps: ['Smuggling network docks', 'The quay'], status: 'running',
      }] },
    };
    const chain = atRest(s).economicState.activeChains[0];
    expect(JSON.stringify(toPublicSafe(s).economicState.activeChains[0])).toMatch(/Run through the Smuggling network/);
    // anchored: the line above shows the chain's description served before the veil
    expect(chain).toEqual({ label: 'Mixed trade', processingInstitutions: ["Fisher's landing"], steps: ['The quay'], status: 'running' });
    expect(opened(s).economicState.activeChains[0]).toEqual(toPublicSafe(s).economicState.activeChains[0]);
  });
});

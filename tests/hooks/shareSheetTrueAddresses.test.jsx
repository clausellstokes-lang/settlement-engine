/** @vitest-environment jsdom */
/**
 * tests/hooks/shareSheetTrueAddresses.test.jsx: THE SHARE SHEET HOLDS TRUE ADDRESSES (the plan of the governments, ONE 4; 254).
 *
 * WHAT IS GUARANTEED. The sheet draws its eyes on a reader's copy, which wears the reader's face; every write of the sheet holds a card the
 * face tells at its own address in the maker's record. What is held so is drawn on the copy when the sheet opens again, and it stands in the
 * whole share and when the seat has passed to another power. A place whose seat may be read as it stands is written exactly as it is pressed.
 * The same sequence on the server: tests/ui/shareSheetClosesServed.pglite.test.jsx.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { hiddenHolders } from '../security/readersFacePair.js';
import { forged, laid, holderFor, seatRow } from '../security/readersFaceTowns.js';
import { CARD_KINDS, galleryPayloadFor, parseVeilAddress, projectShareVeil, readShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { veilCardId, veilCardsOf } from '../../src/domain/display/unseenCaptureIds.js';
import { applyButton, choose } from '../helpers/shareChoice.js';

const H = vi.hoisted(() => ({ /** @type {any} */ row: undefined, /** @type {any[]} */ sent: [], /** @type {any} */ store: {} }));
vi.mock('../../src/store/index.js', () => ({ useStore: (/** @type {any} */ selector) => selector(H.store) }));
vi.mock('../../src/domain/rumors/rumorWords.js', () => ({ townRumorWordsOf: () => [], rumorLiftable: () => false }));
vi.mock('../../src/lib/gallery.js', () => ({
  publishSettlement: vi.fn(async (/** @type {string} */ _id, /** @type {any} */ metadata) => { H.sent.push(metadata.memberOverrides); return 'slug'; }),
  updateGalleryMetadata: vi.fn(async (/** @type {string} */ _id, /** @type {any} */ metadata) => { H.sent.push(metadata.memberOverrides); H.row = metadata.memberOverrides; return metadata; }),
}));
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: async (/** @type {string} */ id) => id }, readRowOverrides: async () => H.row }));
const { default: useGalleryShareControls } = await import('../../src/hooks/useGalleryShareControls.js');
const { default: ShareToGallery } = await import('../../src/components/ShareToGallery.jsx');

const clone = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
/** The address of every card the record as stored holds, by the veil's own reading. @param {any} s */
const ownAddresses = (s) => new Set(Object.keys(CARD_KINDS).flatMap((kind) => veilCardsOf(s, kind).map((c) => `card:${kind}:${veilCardId(kind, c)}`)));
/** The card an address names. @param {string} address */
const cardOf = (address) => { const p = /** @type {any} */ (parseVeilAddress(address)); return `card:${p.kind}:${p.id}`; };
/** Every card the overrides hold an eye of: a person's entry, a card, a card's field. @param {any} ov @returns {string[]} */
const cardsHeld = (ov) => [...Object.keys(ov).filter((k) => k !== '$veil').map((k) => `card:npc:${k}`),
  ...ov.$veil.deltas.filter((/** @type {any} */ d) => /^(card|field):/.test(d.address)).map((/** @type {any} */ d) => cardOf(d.address))];
/** What an address is held as. @param {any} ov @param {string} address */
const heldAs = (ov, address) => readShareVeil(ov).deltas.findLast((d) => d.address === address)?.hidden;

/** The sheet over one place, its row held as `overrides`. @param {any} settlement @param {any} [overrides] @param {any} [more] */
function sheet(settlement, overrides = writeShareVeil({}, []), more = {}) {
  H.row = overrides;
  return renderHook((/** @type {any} */ props) => useGalleryShareControls({
    saveId: 'row-1', settlement, shareDm: false, memberOverrides: overrides, setMemberOverrides: () => {}, importable: false, setImportable: () => {},
    isPublic: true, watching: true, updateSavedSettlement: () => {}, onSaved: () => {}, setBusy: () => {}, setError: () => {}, galleryMemberOverrides: null, ...more, ...props,
  })).result;
}
/** The boxes the sheet draws. @param {any} result @returns {any[]} */
const boxes = (result) => result.current.veilModel.sections.flatMap((/** @type {any} */ sec) => sec.cards);
/** The boxes of the ruler, of a power and of a quarrel: of each kind the one the copy tells at another address, else its first. */
function three(/** @type {any} */ result, /** @type {any} */ settlement) {
  const own = ownAddresses(settlement);
  return ['npc', 'faction', 'conflict'].flatMap((kind) => {
    const of = boxes(result).filter((c) => c.kind === kind);
    return [of.find((c) => !own.has(`card:${kind}:${c.id}`)) ?? of[0]].filter(Boolean);
  });
}
/** The address, in the record as stored, of the card a box is of: a person by the name, a power by the name (the one in the seat where none has it), a quarrel by its matter. */
function homeOf(/** @type {any} */ box, /** @type {any} */ s) {
  const card = box.kind === 'npc' ? s.npcs.find((/** @type {any} */ n) => n.name === box.name)
    : box.kind === 'faction' ? s.powerStructure.factions.find((/** @type {any} */ f) => f.faction === box.name) ?? seatRow(s)
      : veilCardsOf(s, 'conflict').find((c) => box.name.endsWith(`: ${c.issue}`));
  return `card:${box.kind}:${veilCardId(box.kind, card)}`;
}
/** Every eye of a box closed: its card's address and each field's. @param {any[]} cards */
const closing = (cards) => cards.flatMap((c) => [`card:${c.kind}:${c.id}`, ...c.eyes.map((/** @type {any} */ e) => e.address)]).map((address) => ({ address, hidden: true }));
/** Done pressed on these eyes: what the sheet wrote. */
async function done(/** @type {any} */ result, /** @type {any[]} */ deltas) {
  H.sent = [];
  await act(async () => { await result.current.handleCurateDone(deltas); });
  expect(H.sent.length).toBe(1);
  return H.sent[0];
}

/** A shared page of the record with these overrides. @param {any} s @param {any} overrides @param {boolean} [full] the whole share */
const page = (s, overrides, full = false) => projectShareVeil(toPublicSafe(s, { full, memberOverrides: overrides, pressed: true }), overrides, { pressed: true, full });
/** What a page tells of a card of the record beyond its floor. @param {any} record @param {any} s @param {string} address */
function told(record, s, address) {
  const { kind, id } = /** @type {any} */ (parseVeilAddress(address));
  const mine = veilCardsOf(s, kind).find((c) => veilCardId(kind, c) === id);
  const same = (/** @type {any} */ c) => (kind === 'npc' ? c.name === mine?.name : veilCardId(kind, c) === id);
  const keys = Object.values(CARD_KINDS[kind].fields).flat();
  return veilCardsOf(record, kind).filter(same).flatMap((c) => keys.filter((k) => c[k] !== undefined && c[k] !== null));
}
/** The same place with the seat passed to another power, the old holder shown. @param {any} s */
function passedOn(s) {
  const next = clone(s);
  const row = seatRow(next);
  const heir = next.powerStructure.factions.find((/** @type {any} */ f) => f !== row && f.hidden !== true && f.category !== 'criminal');
  delete row.isGoverning;
  delete row.hidden;
  heir.isGoverning = true;
  next.powerStructure.governingName = heir.faction;
  if (next.powerStructure.seat) next.powerStructure.seat.kind = heir.category;
  return next;
}

/** A place written by hand that holds a card of every kind the face tells by another name, cards with no id of their own among them. */
const HAND = 'The Red Hand';
const person = (/** @type {string} */ id, /** @type {string} */ name, /** @type {string} */ power) => ({ ...(id ? { id } : {}), name, role: 'Judge', title: 'Judge', category: 'economy', personality: 'wry',
  institution: { kind: 'power', key: power, title: 'Judge', veiled: false }, memberships: [{ power, rank: 1, share: 1, veiled: false }] });
const EVERY_KIND = { name: 'Hide Ford', tier: 'town', population: 1200,
  powerStructure: { governingName: HAND, government: 'Night Court', stability: 'Stable', factions: [{ faction: HAND, power: 60, category: 'criminal', isGoverning: true, desc: 'Night words' }, { faction: 'Friends of the Red Hand', power: 40, category: 'other', desc: 'Friendly words' }] },
  conflicts: [{ parties: [HAND, 'Friends of the Red Hand'], issue: 'A well', stakes: 'Water', desc: 'They are at odds over a well.' }],
  institutions: [{ name: 'The Red Hand\'s Hall', category: 'civic', desc: 'A hall.', tags: ['civic'] }],
  npcs: [person('npc_den_1', 'Ada', HAND), person('', 'Cal of the Red Hand', 'Friends of the Red Hand')],
  relationships: [{ from: 'npc_den_1', to: 'npc_cal', type: 'political', npc1Name: 'Ada', npc2Name: 'Cal', tension: 'A debt.', description: 'Owed.' }],
  history: { historicalEvents: [{ name: 'The Red Hand came', description: 'They came by night.', yearsAgo: 9 }, { description: 'A flood by the Red Hand hall.', yearsAgo: 30 }],
    currentTensions: [{ name: 'The Red Hand and its dues', factions: [HAND], description: 'Dues are owed.' }] } };

/** @type {Array<[string, any]>} */ let places = [];
/** @type {any} */ let open;
beforeAll(() => {
  const hidden = clone(forged(2));
  const holder = /** @type {any} */ (holderFor(hidden)).name;
  hidden.powerStructure.factions.find((/** @type {any} */ f) => f.faction === holder).hidden = true;
  places = [['a crime seat, as forged', forged(15)], ['a crime seat with a quarrel, as forged', forged(27)], ['a crime seat, born', laid(forged(4), 'Thieves\' Guild', { from: 'born' })],
    ['a hidden holder, laid', laid(hidden, holder, { from: 'born' })], ...hiddenHolders(3).map((s) => /** @type {[string, any]} */ ([`a hidden holder, born: ${s.name}`, s]))];
  open = forged(3);
}, 120_000);
beforeEach(() => { H.sent = []; H.row = undefined; H.store = { auth: { user: { id: 'u1' } }, updateSavedSettlement: () => {}, savedSettlements: [], campaigns: [] }; });
afterEach(cleanup);

describe('what the sheet writes', () => {
  test('the ruler, a power and a quarrel closed on the reader\'s copy: every address written is a card\'s own', async () => {
    for (const [name, s] of places) {
      const result = sheet(s);
      const pressed = three(result, s);
      const wrote = await done(result, closing(pressed));
      const own = ownAddresses(s);
      expect(cardsHeld(wrote).filter((c) => !own.has(c)), name).toEqual([]);
      expect(new Set(cardsHeld(wrote)), name).toEqual(new Set(pressed.map((c) => homeOf(c, s))));
      expect(readShareVeil(wrote).deltas.every((d) => d.hidden), name).toBe(true);
    }
    // the case is alive: the copy tells a card of each kind at another address somewhere
    const moved = places.flatMap(([, s]) => { const own = ownAddresses(s); return boxes(sheet(s)).filter((c) => !own.has(`card:${c.kind}:${c.id}`)).map((c) => c.kind); });
    expect([...new Set(moved)]).toEqual(expect.arrayContaining(['npc', 'faction', 'conflict', 'relationship']));
  });

  test('a card of every kind, those with no id of their own among them, is held at its own address and drawn from there', async () => {
    const own = ownAddresses(EVERY_KIND);
    const result = sheet(EVERY_KIND);
    const cards = boxes(result); // the power in the seat has no words here, and no box
    expect(cards.filter((c) => own.has(`card:${c.kind}:${c.id}`))).toEqual([]);
    const wrote = await done(result, closing(cards));
    expect(new Set([...cardsHeld(wrote), 'card:faction:faction.the_red_hand'])).toEqual(own);
    expect([cards.length, [...new Set(cards.map((c) => c.kind))].sort()]).toEqual([9, ['conflict', 'event', 'faction', 'institution', 'npc', 'relationship', 'tension']]);
    expect(boxes(sheet(EVERY_KIND, wrote)).filter((c) => !(c.whole?.hidden ?? c.eyes.every((/** @type {any} */ e) => e.hidden)))).toEqual([]);
  });

  test('what is held is drawn closed on the reader\'s copy when the sheet opens again, and Done pressed on it writes the same', async () => {
    for (const [name, s] of places) {
      const result = sheet(s);
      const pressed = three(result, s);
      const wrote = await done(result, closing(pressed));
      const again = sheet(s, wrote);
      const eyes = boxes(again).filter((c) => pressed.some((p) => p.kind === c.kind && p.id === c.id)).flatMap((c) => c.eyes);
      expect([eyes.length > 0, eyes.every((/** @type {any} */ e) => e.hidden)], name).toEqual([true, true]);
      expect(await done(again, again.current.veil.deltas), name).toEqual(wrote);
    }
  });

  test('each of the three stays closed in the whole share, and when the seat has passed to another power', async () => {
    let read = 0;
    for (const [name, s] of places) {
      const result = sheet(s);
      const pressed = three(result, s);
      const wrote = await done(result, closing(pressed));
      for (const [road, record, full] of /** @type {Array<[string, any, boolean]>} */ ([['the whole share', s, true], ['the seat passed on', passedOn(s), false]])) {
        const [shut, free] = [page(record, wrote, full), page(record, writeShareVeil({}, []), full)];
        for (const address of pressed.map((c) => homeOf(c, s))) {
          expect(told(shut, record, address), `${name}, ${road}: ${address}`).toEqual([]);
          if (told(free, record, address).length) read += 1; // the control: with nothing closed the page tells it
        }
      }
    }
    expect(read, 'cards a page tells where nothing is closed').toBeGreaterThan(20);
  }, 120_000);

  test('an eye opened on the reader\'s copy is opened at the card\'s own address, and at no other', async () => {
    let read = 0;
    for (const [name, s] of places) {
      const own = ownAddresses(s);
      for (const box of boxes(sheet(s)).filter((c) => c.whole && !own.has(c.whole.address))) {
        const card = s.relationships.find((/** @type {any} */ t) => `${t.npc1Name} and ${t.npc2Name}` === box.name);
        const wrote = await done(sheet(s), [{ address: box.whole.address, hidden: false }]);
        expect(readShareVeil(wrote).deltas, name).toEqual([{ address: `card:relationship:${card.id}`, hidden: false }]);
        read += 1;
      }
    }
    expect(read, 'boxes with an eye of their own that the copy tells at another address').toBeGreaterThan(0);
  });

  test('where the copy tells two powers as one, the eye is held for both', async () => {
    const [, s] = places[2];
    const beside = clone(s);
    beside.powerStructure.factions.push({ faction: 'Officials', power: 3, category: 'civic', desc: 'They keep the rolls.' });
    const result = sheet(beside);
    const both = boxes(result).filter((c) => c.kind === 'faction' && c.name === 'Officials');
    expect(both.length).toBe(1);
    const wrote = await done(result, closing(both));
    for (const id of ['faction.officials', CARD_KINDS.faction.idOf(seatRow(beside))]) {
      expect([heldAs(wrote, `card:faction:${id}`), heldAs(wrote, `field:faction:${id}:description`)], id).toEqual([true, true]);
    }
    // one of the two held closed alone: the copy's one card is closed, and an opening of the other does not lift it
    const one = writeShareVeil({}, [{ address: 'field:faction:faction.officials:description', hidden: true }, { address: `field:faction:${CARD_KINDS.faction.idOf(seatRow(beside))}:description`, hidden: false }]);
    expect(boxes(sheet(beside, one)).find((c) => c.name === 'Officials').eyes.find((/** @type {any} */ e) => e.field === 'description').hidden).toBe(true);
  });

  test('a hide held at an address of the reader\'s copy is honoured, and is held at the card\'s own from the next write on', async () => {
    for (const [name, s] of places) {
      const pressed = three(sheet(s), s);
      const early = writeShareVeil({}, closing(pressed)); // the addresses as the copy draws them
      const result = sheet(s, early);
      const eyes = boxes(result).filter((c) => pressed.some((p) => p.kind === c.kind && p.id === c.id)).flatMap((c) => c.eyes);
      expect([eyes.length > 0, eyes.every((/** @type {any} */ e) => e.hidden)], name).toEqual([true, true]);
      const own = ownAddresses(s);
      const wrote = await done(result, result.current.veil.deltas);
      expect(cardsHeld(wrote).filter((c) => !own.has(c)), name).toEqual([]);
      expect([new Set(cardsHeld(wrote)).size, readShareVeil(wrote).deltas.every((d) => d.hidden)], name).toEqual([pressed.length, true]);
      // the same where the row holds it and this page's own copy did not know of it: on Done, on a mode change and on a refresh
      const unknown = sheet(s);
      H.row = early;
      const kept = await done(unknown, []);
      const roads = [kept];
      for (const press of ['handleRefreshSnapshot', () => unknown.current.handleMode('live')]) {
        H.sent = []; H.row = early;
        await act(async () => { await (typeof press === 'string' ? unknown.current[press]() : press()); });
        await waitFor(() => expect(H.sent.length).toBe(1));
        roads.push(H.sent[0]);
      }
      for (const w of roads) expect([cardsHeld(w).filter((c) => !own.has(c)), new Set(cardsHeld(w)).size], name).toEqual([[], pressed.length]);
    }
  }, 120_000);

  test('the whole copy drawn in the sheet: its cards stand at their own addresses and are written so', async () => {
    for (const [name, s] of places) {
      const result = sheet(s, undefined, { shareDm: true });
      const own = ownAddresses(s);
      expect(boxes(result).filter((c) => !own.has(`card:${c.kind}:${c.id}`)), name).toEqual([]);
      const pressed = three(result, s);
      expect(new Set(cardsHeld(await done(result, closing(pressed)))), name).toEqual(new Set(pressed.map((c) => `card:${c.kind}:${c.id}`)));
    }
  });

  test('a place whose seat may be read as it stands is written exactly as it is pressed', async () => {
    const held = writeShareVeil({ npc_gone: { revealDm: false }, npc_kept: { allowImport: false } }, [{ address: 'card:faction:faction.officials', hidden: true }, { address: 'tab:plot_hooks', hidden: false }]);
    const result = sheet(open, held);
    expect(result.current.veil).toEqual(readShareVeil(held));
    const deltas = [...readShareVeil(held).deltas, ...closing(three(result, open)), { address: 'field:conflict:conflict.no-such-quarrel:stakes', hidden: true }];
    expect(await done(result, deltas)).toEqual(writeShareVeil(held, deltas));
  });
});

describe('the dialog', () => {
  const mount = (/** @type {any} */ settlement, /** @type {any} */ overrides, /** @type {any} */ more = {}) => {
    H.row = overrides;
    return render(<ShareToGallery saveId="row-1" isPublic publicSlug="slug" campaignState={{ phase: 'canon' }} settlement={settlement} galleryTags={['town']}
      galleryShareDm={false} galleryImportable={false} galleryMemberOverrides={overrides} {...more} />);
  };
  /** The panel of eyes, every box unfolded. */
  async function panel() {
    fireEvent.click(screen.getByRole('button', { name: /^choose what.s hidden$/i }));
    const region = await screen.findByRole('region', { name: /choose what.s hidden/i });
    for (const b of within(region).getAllByRole('button', { name: /^open the \d+ boxes$/i })) fireEvent.click(b);
    return region;
  }
  /** The eyes of one box, by the box's name. @param {HTMLElement} region @param {string} section @param {string} name */
  const eyesOf = (region, section, name) => {
    const head = within(within(region).getByRole('region', { name: section })).getAllByText(name)[0];
    return within(/** @type {HTMLElement} */ (head.parentElement?.parentElement?.parentElement)).getAllByRole('button');
  };

  test('the ruler\'s eyes pressed in the panel, then the whole copy drawn in its place: they stay closed, and Done writes the ruler\'s own address', async () => {
    const [, s] = places[1];
    const ruler = s.npcs.find((/** @type {any} */ n) => n.id === 'npc_town_hall');
    mount(s, writeShareVeil({}, []));
    const region = await panel();
    const eyes = eyesOf(region, 'NPCs', ruler.name);
    const words = eyes.map((b) => b.getAttribute('aria-label'));
    expect(words).toEqual(['Hide Personality', 'Hide Appearance', 'Hide Ties']);
    for (let i = 0; i < eyes.length; i += 1) fireEvent.click(eyesOf(region, 'NPCs', ruler.name)[i]);
    fireEvent.click(screen.getByRole('checkbox', { name: /reveal dm-private content/i }));
    const after = eyesOf(region, 'NPCs', ruler.name).map((b) => b.getAttribute('aria-label'));
    expect(after.filter((w) => /Personality|Appearance|Ties/.test(String(w)))).toEqual(['Show Personality', 'Show Appearance', 'Show Ties']);
    fireEvent.click(within(region).getByRole('button', { name: /^done$/i }));
    await waitFor(() => expect(H.sent.length).toBe(1));
    expect(H.sent[0].$veil.deltas).toEqual(['personality', 'physical', 'ties'].map((field) => ({ address: `field:npc:npc_town_hall:${field}`, hidden: true })));
  });

  test('the dialog\'s own saves hold true addresses too: the details saved, and a first share', async () => {
    const [, s] = places[1];
    const own = ownAddresses(s);
    const early = writeShareVeil({}, closing(three(sheet(s), s)));
    cleanup();
    mount(s, early);
    H.sent = [];
    fireEvent.click(applyButton('Save'));
    await waitFor(() => expect(H.sent.length).toBe(1));
    cleanup();
    mount(s, early, { isPublic: false, publicSlug: null });
    choose('Public');
    H.row = early;
    fireEvent.click(applyButton('Share'));
    await waitFor(() => expect(H.sent.length).toBe(2));
    for (const wrote of H.sent) expect([cardsHeld(wrote).filter((c) => !own.has(c)), new Set(cardsHeld(wrote)).size]).toEqual([[], 3]);
    // the copy a share freezes is the reader's copy under the same hides
    expect(H.sent[1].$veil.snapshot).toEqual(galleryPayloadFor(s, { shareDm: false, memberOverrides: H.sent[1] }));
  });
});

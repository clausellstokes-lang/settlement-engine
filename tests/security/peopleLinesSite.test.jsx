/** @vitest-environment jsdom */
/**
 * tests/security/peopleLinesSite.test.jsx : THE LINES' SITE IN THE COMPOSER, THE READER'S CARD AND THE TWO EYES (PLAYERS
 * GAIN BUILD 3, unit 2; N-121 point 1 (b); the chair's rulings on PLAYERS GAIN MEASURE 1's parts B to D; T-9 point 1 (d)).
 *
 * WHAT IS GUARANTEED, by label:
 *   A   ON A READER'S PAGE A PERSON'S CARD PRINTS THE ROOTS' LINE AND THE BOND'S LINE THE MAKER'S OWN PAGE PRINTS FOR THAT
 *       PERSON, LETTER FOR LETTER, OR NONE: they ride as the stamp's site `people:lines`, drawn at the maker's save by the
 *       maker's own functions; the projection keeps the site whole.
 *   G1  A LINE IS COMPOSED ONLY FOR A PERSON THE READERS' RECORD HOLDS.
 *   G2  A BOND'S LINE THAT NAMES A PERSON THE READERS' RECORD DOES NOT HOLD IS NOT COMPOSED.
 *   G3  EVERY PERSON A BOND'S LINE NAMES STANDS IN THE ENTRY'S OWN LIST OF THE NAMED (`with`).
 *   C1  A BOND'S LINE THAT NAMES A VEILED CARD, AND A VEILED CARD'S BOND'S LINE THAT NAMES ANYONE, ARE NOT COMPOSED.
 *   C2  A VEILED CARD BEARS ITS ROOTS' LINE, AND A BOND'S LINE THAT NAMES NO ONE.
 *   C4b NO ROOTS' LINE A READER IS HANDED RESTS ON A POWER THE PAGE WITHHOLDS.
 *   C5  ABOUT ONE CARD IN FIVE BEARS NO ROOTS' LINE ON A READER'S PAGE, BY A KEYED DRAW OVER EVERY CARD ALIKE, THE SAME AT
 *       EVERY SAVE: the draw reads the person's id and the record's own key alone; with no such key, every card is silent.
 *   G   NO LINE FOR ONE WHOSE STORED SECRET IS THEIR PAST.
 *   K   A DRAW WHOSE OUTCOME A READER'S PAGE MAY WITHHOLD STANDS ON THE STORED SEED WHOLE (T-13 point 2): FROM ALL THE OUTCOMES A
 *       READER SEES ON ONE RECORD, NO OUTCOME THE PAGE WITHHOLDS CAN BE TOLD BY A SEARCH SMALLER THAN THE SEED'S OWN.
 *   R   THE READER'S CARD prints its person's entry and nothing else; a record with no site prints none (a share made
 *       before the build, until its next save); the maker's own page reads as before.
 *   E   THE TWO EYES: "Origin" and "Marriage", drawn on a card that bears the line, the line itself as the eye's text.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import React from 'react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { PUBLIC_PROSE_LAW, PUBLIC_PROSE_VERSION } from '../../src/domain/display/publicProse.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { curateModelFor, galleryPayloadFor, projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { cardInstitutionVeilOf } from '../../src/domain/people/cardPowers.js';
import { rootsLineOf, rootsOf, secretIsPast } from '../../src/domain/voices/roots.js';
import { bondLineOf } from '../../src/domain/voices/bonds.js';
import { PEOPLE_LINES_TUNING, peopleLinesOf, rootsSilentByDraw } from '../../src/domain/voices/peopleLinesSite.js';
import { CardRoots, VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { seedDrawOf } from '../../src/domain/display/seedDraw.js';
import { mix32 } from '../../src/kernel/proseHash.js';
import { createHash } from 'node:crypto';

window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} })), { SF_CONTROLLED: true });
afterEach(cleanup);

const SITE = 'people:lines';
const clone = (x) => JSON.parse(JSON.stringify(x));
const SEEDS = [
  ['metropolis', 'pgm-metropolis-%-d-0', 0], ['metropolis', 'pgm-metropolis-%-d-1', 3], ['metropolis', 'pgm-metropolis-%-p-0', 6],
  ['city', 'pgm-city-%-d-0', 1], ['city', 'pgm-city-%-d-2', 4], ['town', 'pgm-town-%-d-0', 8],
];
/** @type {any[]} */ let towns = [];
/** @type {any[]} */ let sites = [];
const served = (t) => projectShareVeil(toPublicSafe(t), writeShareVeil({}, []));
/** the persons a bond's line prints by name */
const namesIn = (line) => [...String(line).matchAll(/(?:Married to|Courting|Formerly married to) ([^.]+)\./g)].map((m) => m[1]);
const npcOf = (t, id) => t.npcs.find((n) => String(n.id) === id);
const veiled = (t, id) => cardInstitutionVeilOf(npcOf(t, id)) === 'veiled';

beforeAll(async () => {
  await loadGenerationLawPayloads();
  const { CULTURES } = await import('../../src/generators/steps/resolveConfig.js');
  towns = SEEDS.map(([settType, pattern, c]) => {
    const culture = CULTURES[c % CULTURES.length];
    const dial = pattern.includes('-d-') ? { priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] } : {};
    return clone(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, culture, ...dial }), null, { seed: pattern.replace('%', culture), customContent: {} }));
  });
  sites = towns.map((t) => composePublicProse(t)?.blocks?.[SITE]);
  await loadVoices();
}, 180_000);

describe('A, G1, G3: the site carries the maker\'s own lines for the persons the readers\' record holds', () => {
  it('every entry is the maker\'s line letter for letter, for a held person, and its `with` names every person its bond\'s line names', () => {
    let entries = 0; let bonds = 0; let named = 0;
    towns.forEach((t, i) => {
      const site = sites[i];
      expect(Array.isArray(site), t.name).toBe(true);
      const held = new Set(served(t).npcs.map((n) => String(n.id)));
      const ids = new Set();
      for (const e of site) {
        entries += 1;
        expect(Object.keys(e).every((k) => ['id', 'roots', 'bond', 'with'].includes(k)), JSON.stringify(e)).toBe(true);
        expect(held.has(e.id), e.id).toBe(true);
        expect(ids.has(e.id)).toBe(false); ids.add(e.id);
        const npc = npcOf(t, e.id);
        expect(e.roots || e.bond).toBeTruthy();
        if (e.roots) expect(e.roots).toBe(rootsLineOf(t, npc));
        if (e.bond) {
          bonds += 1;
          expect(e.bond).toBe(bondLineOf(t, npc));
          for (const name of namesIn(e.bond)) {
            named += 1;
            expect((e.with || []).some((w) => npcOf(t, w)?.name === name), `${e.bond} / ${name}`).toBe(true);
          }
          for (const w of e.with || []) expect(e.bond).toContain(npcOf(t, w).name);
        } else expect(e.with).toBeUndefined();
      }
    });
    expect(entries).toBeGreaterThan(250); expect(bonds).toBeGreaterThan(50); expect(named).toBeGreaterThan(25);
  });

  it('the projection and the resting veil keep the site whole', () => {
    towns.forEach((t, i) => {
      const stamped = { ...t, publicProse: composePublicProse(t) };
      expect(Array.isArray(sites[i]) && sites[i].length > 0, t.name).toBe(true);
      expect(toPublicSafe(stamped).publicProse.blocks[SITE]).toEqual(sites[i]);
      expect(served(stamped).publicProse.blocks[SITE]).toEqual(sites[i]);
    });
  });

  it('G1 and G2: a person the readers\' record does not hold bears no entry, and no bond\'s line naming them is composed', () => {
    let planted = 0;
    towns.forEach((t, i) => {
      const e = sites[i].find((x) => x.with && x.with.length && !veiled(t, x.with[0]));
      if (!e) return;
      planted += 1;
      const gone = e.with[0];
      const readers = served(t);
      const site = peopleLinesOf(t, { ...readers, npcs: readers.npcs.filter((n) => String(n.id) !== gone) });
      expect(site.some((x) => x.id === gone)).toBe(false);
      for (const x of site) expect((x.with || []).includes(gone)).toBe(false);
      const left = site.find((x) => x.id === e.id);
      expect(left?.bond).toBeUndefined();
      if (e.roots) expect(left.roots).toBe(e.roots);
    });
    expect(planted).toBeGreaterThan(2);
  });
});

describe('C1, C2: the veil\'s cut in the composer', () => {
  it('C1: no entry carries a bond\'s line that names a veiled card, nor a veiled card\'s bond\'s line that names anyone', () => {
    let cut = 0;
    towns.forEach((t, i) => {
      const site = sites[i];
      for (const e of site) {
        if (!e.bond) continue;
        expect(veiled(t, e.id) && (e.with || []).length > 0, e.id).toBe(false);
        for (const w of e.with || []) expect(veiled(t, w), w).toBe(false);
      }
      for (const npc of t.npcs) {
        const line = bondLineOf(t, npc);
        const names = namesIn(line || '');
        if (!line || !names.length) continue;
        const named = t.npcs.filter((n) => names.includes(n.name));
        if (veiled(t, String(npc.id)) || named.some((n) => veiled(t, String(n.id)))) {
          cut += 1;
          expect(site.find((x) => x.id === String(npc.id))?.bond).toBeUndefined();
        }
      }
    });
    expect(cut).toBeGreaterThan(0);
  });

  it('C1 and C2, planted: a card made veiled loses a bond\'s line that names anyone, on both cards; keeps one that names no one, and its roots\' line', () => {
    const t = clone(towns[0]);
    const site0 = sites[0];
    const pair = site0.find((e) => e.with && e.with.length === 1 && !veiled(t, e.id) && !veiled(t, e.with[0]));
    const alone = site0.find((e) => e.bond && !e.with && e.roots && !veiled(t, e.id));
    expect(pair && alone).toBeTruthy();
    for (const id of [pair.id, alone.id]) npcOf(t, id).institution = { kind: 'house', key: 'The Quiet Hand', veiled: true };
    const site = peopleLinesOf(t, served(t));
    const of = (id) => site.find((e) => e.id === id);
    expect(of(pair.id)?.bond).toBeUndefined();
    expect(of(pair.with[0])?.bond).toBeUndefined();
    expect(of(alone.id).bond).toBe(alone.bond);
    expect(of(alone.id).roots).toBe(alone.roots);
  });
});

describe('C4b: no roots\' line rests on a power the page withholds', () => {
  it('a posting resting on a power made hidden leaves the roots\' line off; the same posting on a shown power keeps it', () => {
    let planted = 0;
    for (const t0 of towns) {
      const roots = rootsOf(t0);
      const npc = t0.npcs.find((n) => roots.get(String(n.id))?.why === 'posted' && !rootsSilentByDraw(t0, String(n.id)));
      if (!npc) continue;
      const before = peopleLinesOf(t0, served(t0)).find((e) => e.id === String(npc.id));
      expect(before?.roots).toBe(rootsLineOf(t0, npc));
      const t = clone(t0);
      const kinds = new Set(['government', 'military', 'religious', 'noble', 'nobility']);
      for (const f of t.powerStructure.factions) if (kinds.has(String(f.category).toLowerCase())) f.hidden = true;
      expect(rootsLineOf(t, npcOf(t, String(npc.id)))).toBe(before.roots);
      expect(peopleLinesOf(t, served(t)).find((e) => e.id === String(npc.id))?.roots).toBeUndefined();
      planted += 1;
    }
    expect(planted).toBeGreaterThan(1);
  });
});

describe('C5: about one card in five bears no roots\' line, by a keyed draw', () => {
  it('the share left silent is the tuning value\'s, over every card alike; the rest carry their line', () => {
    let lines = 0; let silent = 0;
    towns.forEach((t, i) => {
      const site = sites[i];
      for (const npc of t.npcs) {
        if (!rootsLineOf(t, npc)) continue;
        lines += 1;
        const shown = site.some((e) => e.id === String(npc.id) && e.roots);
        if (!shown) silent += 1;
        expect(shown, npc.id).toBe(!rootsSilentByDraw(t, String(npc.id)) || false);
      }
    });
    expect(PEOPLE_LINES_TUNING.rootsSilentShare).toBe(0.2);
    expect(silent / lines).toBeGreaterThan(0.15);
    expect(silent / lines).toBeLessThan(0.25);
  });

  it('the same at every save, and the draw reads the person\'s id and the record\'s own key alone', () => {
    const t = towns[1];
    expect(composePublicProse(clone(t)).blocks[SITE]).toEqual(sites[1]);
    const changed = clone(t);
    changed.name = 'Elsewhere'; changed.id = 'another-id';
    for (const n of changed.npcs) { n.role = 'Tinker'; n.secret = ''; n.institution = null; }
    for (const n of t.npcs) expect(rootsSilentByDraw(changed, String(n.id))).toBe(rootsSilentByDraw(t, String(n.id)));
    const seedless = clone(t); delete seedless._seed;
    expect(t.npcs.every((n) => rootsSilentByDraw(seedless, String(n.id)))).toBe(true);
    expect((peopleLinesOf(seedless, served(seedless)) || []).some((e) => e.roots)).toBe(false);
  });
});

describe('K: the draw stands on the stored seed whole', () => {
  it('each draw is SHA-256 of its own text, the seed last; no one 32-bit number fitted after a shared prefix gives the draws', () => {
    const t = towns[1];
    const seed = String(t._seed);
    for (const n of t.npcs) {
      const label = `players.roots.silent::${n.id}`;
      expect(seedDrawOf(t, label)).toBe(parseInt(createHash('sha256').update(`${label}::${seed}`).digest('hex').slice(0, 13), 16) / 2 ** 52);
    }
    const fnvFrom = (h, text) => { for (let i = 0; i < text.length; i += 1) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; };
    const fitted = fnvFrom(0x811c9dc5, `${seed}::players.roots.silent::`);
    const drawn = t.npcs.map((n) => rootsSilentByDraw(t, String(n.id)));
    expect(t.npcs.map((n) => mix32(fnvFrom(fitted, String(n.id))) / 4294967296 < PEOPLE_LINES_TUNING.rootsSilentShare)).not.toEqual(drawn);
    expect(seedDrawOf({ ...t, _seed: undefined }, 'players.roots.silent::x')).toBeNull();
  });
});

describe('G: no line for one whose stored secret is their past', () => {
  it('no such person bears a roots\' line in the site', () => {
    let seen = 0;
    towns.forEach((t, i) => {
      for (const npc of t.npcs.filter((n) => secretIsPast(n))) {
        seen += 1;
        expect(sites[i].find((e) => e.id === String(npc.id))?.roots).toBeUndefined();
      }
    });
    expect(seen).toBeGreaterThan(0);
  });
});

describe('R: the reader\'s card', () => {
  /** @param {string} audience @param {any} record @param {any} npc */
  const cardOf = (audience, record, npc) => render(<VoicesAudience value={{ audience, settlement: record }}><CardRoots npc={npc} /></VoicesAudience>);

  it('prints its person\'s entry letter for letter, on a reader\'s page and with no provider; nothing for a card the site does not hold', async () => {
    const t = towns[0];
    const page = served({ ...t, publicProse: composePublicProse(t) });
    const both = sites[0].find((e) => e.roots && e.bond);
    const rootsOnly = sites[0].find((e) => e.roots && !e.bond);
    for (const e of [both, rootsOnly]) {
      const npc = page.npcs.find((n) => String(n.id) === e.id);
      for (const mount of [() => cardOf('reader', page, npc), () => render(<CardRoots npc={npc} settlement={page} />)]) {
        const el = mount();
        expect(el.getByTestId('card-roots').textContent).toBe(e.roots);
        if (e.bond) expect(el.getByTestId('card-bond').textContent).toBe(e.bond);
        else expect(el.queryByTestId('card-bond')).toBeNull();
        el.unmount();
      }
    }
    const none = page.npcs.find((n) => !sites[0].some((e) => e.id === String(n.id)));
    const el = cardOf('reader', page, none);
    expect(el.queryByTestId('card-roots')).toBeNull(); expect(el.queryByTestId('card-bond')).toBeNull();
  });

  it('a record whose stamp holds no site prints none; the maker\'s own page prints the maker\'s lines as before', async () => {
    const t = towns[0];
    const stamp = composePublicProse(t);
    const before = { ...t, publicProse: { v: PUBLIC_PROSE_VERSION, law: PUBLIC_PROSE_LAW, blocks: { ...stamp.blocks, [SITE]: undefined } } };
    const e = sites[0].find((x) => x.roots && x.bond);
    const npc = npcOf(t, e.id);
    const el = cardOf('reader', served(before), npc);
    expect(el.queryByTestId('card-roots')).toBeNull(); expect(el.queryByTestId('card-bond')).toBeNull();
    el.unmount();
    const silent = t.npcs.find((n) => rootsLineOf(t, n) && rootsSilentByDraw(t, String(n.id)));
    const own = cardOf('owner', { ...t, publicProse: stamp }, silent);
    await waitFor(() => expect(own.getByTestId('card-roots').textContent).toBe(rootsLineOf(t, silent)));
  });
});

describe('E: the two eyes', () => {
  it('a card that bears a line has its eye, "Origin" or "Marriage", with the line as its text; hidden, the list says "<name>: origin"', () => {
    const t = towns[0];
    const payload = galleryPayloadFor({ ...t, publicProse: composePublicProse(t) });
    const e = sites[0].find((x) => x.roots && x.bond);
    const people = curateModelFor(payload, []).sections.flatMap((s) => s.cards).filter((c) => c.kind === 'npc');
    const card = people.find((c) => c.id === e.id);
    const eye = (f) => card.eyes.find((x) => x.field === f);
    expect(eye('roots')).toMatchObject({ label: 'Origin', text: e.roots, hidden: false, defaultHidden: false });
    expect(eye('bond')).toMatchObject({ label: 'Marriage', text: e.bond, hidden: false, defaultHidden: false });
    const bare = people.find((c) => !sites[0].some((x) => x.id === c.id));
    if (bare) expect(bare.eyes.some((x) => x.field === 'roots' || x.field === 'bond')).toBe(false);
    const hidden = curateModelFor(payload, [{ address: `field:npc:${e.id}:roots`, hidden: true }]);
    expect(hidden.lines.map((l) => l.text)).toContain(`${card.name}: origin`);
  });
});

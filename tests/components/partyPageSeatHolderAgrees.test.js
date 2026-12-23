/**
 * partyPageSeatHolderAgrees.test.js — ON THE PLAYERS' PAGE, THE GOVERNANCE PARAGRAPH NAMES THE SEAT'S HOLDER ONLY AS THE
 * SEAT ROW DOES (AR-1, the fifteenth chair's ruling on the acceptance read's first stop; builder PAGE-CURE).
 *
 * THE LAW (the owner's bar of 2026-12-02: the players' page speaks as a surveyor who knows only what is not hidden, and is
 * coherent by itself): on the party link (the default veil), the Power tab's seat row (`powerStrata.js :: rulingChainOf`
 * over the page's own record) and the governance paragraph shipped at the owner's save (`power:governance`, drawn by
 * `powerDeskRead.js :: governanceAccountRead` in the player view) say the same thing about who holds the seat: the
 * paragraph names a person as its holder only where the seat row names that person; where the seat row names nobody the
 * paragraph says no one is named to the seat. The owner's own paragraph is not touched: it still names the holder.
 *
 * The page is built as the party link builds it (`lib/gallery.js`): `projectShareVeil(toPublicSafe(the saved record),
 * the default veil)`, the saved record stamped with `composePublicProse` as the save stamps it.
 *
 * THE ARMS:
 *   1. Four named births (a town, a city, a metropolis, a second town) whose seat is veiled: the players' record wears the
 *      reader's face (ONE 4), so its seat row names the ruler, and the shipped paragraph names the same person.
 *   2. THE LAW over births at every size, the Create page's own dials (random sliders) and a set whose criminal slider is
 *      raised (the share where the governing power's people are not shown to players): every person the shipped paragraph
 *      names is the person the page's seat row names.
 *
 * @enforced-by this test
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { governanceAccountRead } from '../../src/components/new/powerDeskRead.js';
import { withPublicProse, publicProseOf } from '../../src/domain/display/publicProse.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { rulingChainOf } from '../../src/domain/dossier/powerStrata.js';

beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

const TIERS = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);

/** @param {string} seed @param {Record<string, unknown>} dials */
function born(seed, dials) {
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...dials }), null, { seed, customContent: {} });
}

/** The party link's page of a saved record: stamped as the save stamps it, projected as the link projects it. */
function partyPageOf(owner) {
  return projectShareVeil(toPublicSafe(withPublicProse(owner, composePublicProse(owner))), writeShareVeil({}, []));
}

/** @param {any} page @returns {string} */
const shippedParagraph = (page) => String(publicProseOf(page, 'power:governance')?.text || '');

/**
 * Does the paragraph name this person? A name is read as a whole name, never as letters inside a longer one: "Teicuh" is no
 * word of "Teicuhton", and the father in "Seble Maryam daughter of Anorewos" is part of the holder's own name.
 * RE-KEYED BY IDENTITY 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): pagecure-law-create-town-5 and
 * pagecure-law-crim-metropolis-2 seat a holder whose name holds another person's; the paragraph names the holder alone.
 * @param {string} paragraph @param {string} name @param {string | undefined} holder the seat row's holder
 */
function namesPerson(paragraph, name, holder) {
  const text = holder && name !== holder ? paragraph.split(holder).join('\n') : paragraph;
  const at = (/** @type {number} */ i) => /[\p{L}\p{M}]/u.test(text[i] || '');
  for (let i = text.indexOf(name); i >= 0; i = text.indexOf(name, i + 1)) if (!at(i - 1) && !at(i + name.length)) return true;
  return false;
}

/** The births of arm 1: each its seed and its dials (the size and the criminal slider). */
const NAMED = Object.freeze([
  { seed: 'pagecure-crim-3', dials: { settType: 'town', priorityCriminal: 81 } },
  { seed: 'pagecure-crim-5', dials: { settType: 'metropolis', priorityCriminal: 95 } },
  { seed: 'pagecure-crim-10', dials: { settType: 'town', priorityCriminal: 89 } },
  { seed: 'pagecure-crim-67', dials: { settType: 'city', priorityCriminal: 78 } },
]);

describe('1. the players\' paragraph names no seat-holder the players\' seat row does not name', () => {
  for (const { seed, dials } of NAMED) {
    it(`${seed} (${dials.settType})`, () => {
      const owner = born(seed, dials);
      const holder = rulingChainOf(owner).npc?.name;
      expect(holder, 'anchored: the owner\'s record names a seat-holder').toBeTruthy();
      expect(governanceAccountRead(owner, {})?.text, 'the owner\'s paragraph names the holder').toContain(String(holder));
      const page = partyPageOf(owner);
      const seatRow = rulingChainOf(page);
      // ONE 4: the players' record wears the reader's face, whose ruler is the one who rules: the row and the paragraph name one person
      expect(seatRow.npc?.name, 'the players\' seat row names the ruler').toBe(holder);
      const paragraph = shippedParagraph(page);
      expect(paragraph.length, 'anchored: the paragraph ships').toBeGreaterThan(0);
      expect(paragraph.includes(String(holder)), paragraph).toBe(true);
      expect(paragraph).not.toContain('No one is named to its seat.'); // anchored: the same paragraph names the holder (the line above)
      expect(paragraph.includes(String(owner.powerStructure.governingName)), 'and not the power as the maker\'s page names it').toBe(false);
    }, 60_000);
  }
});

describe('2. the law over births: every person the shipped paragraph names is the seat row\'s holder', () => {
  it('six sizes, the Create page\'s dials and a raised criminal slider', () => {
    const broken = [];
    let named = 0;
    let unnamedRows = 0;
    for (let i = 0; i < 6; i += 1) {
      for (const tier of TIERS) {
        for (const [set, dials] of [['create', { _randomizePriorities: true }], ['crim', { priorityCriminal: 70 + ((i * 11) % 31) }]]) {
          const seed = `pagecure-law-${set}-${tier}-${i}`;
          const owner = born(seed, { settType: tier, ...dials });
          const page = partyPageOf(owner);
          const seatRow = rulingChainOf(page);
          if (!seatRow.npc) unnamedRows += 1;
          const paragraph = shippedParagraph(page);
          const people = (Array.isArray(owner.npcs) ? owner.npcs : []).map((n) => String(n?.name || '')).filter((n) => n && namesPerson(paragraph, n, seatRow.npc?.name));
          for (const person of people) {
            if (person === seatRow.npc?.name) named += 1;
            else broken.push(`${seed}: ${person} | seat row: ${seatRow.npc?.name ?? seatRow.absence?.kind ?? 'none'}`);
          }
        }
      }
    }
    expect(named, 'anchored: paragraphs that name the seat row\'s holder').toBeGreaterThan(20);
    expect(unnamedRows, 'anchored: seat rows that name nobody').toBeGreaterThan(0);
    expect(broken).toEqual([]);
  }, 600_000);
});

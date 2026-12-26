/**
 * tests/build/settlementCards.test.js: THE CARD OF A SHARED SETTLEMENT, ITS PLACES AND ITS FADES.
 *
 * The card is put together at the request by supabase/functions/og-image out of pieces that scripts/lib/settlementCards.mjs laid beforehand.
 * What the door answers is told by index.test.ts beside it. Here is what the eye would see: that every link has fades of its own and always
 * the same, that they never leave the letters without paper or the site's name without its ribbon, that the pieces have the size the door asks
 * for, and that the lists the door keeps for itself (no edge function reads src/) are the site's own.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import * as fontkit from 'fontkit';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

import { SIZE_LABEL, TERRAIN_LABELS } from '../../src/config/tierFacts.js';
import { TIER_STOCK_LADDER, TIER_STOCK_SCENE } from '../../src/domain/display/tierStockImage.js';
import { CARD_ARROW, CARD_LOOKS } from '../../scripts/derive-brand-marks.mjs';
import { arrowOf, rgb } from '../../scripts/lib/cardPaint.mjs';
import { PAINTINGS, WORD_MARK } from '../../scripts/lib/settlementCards.mjs';
import { BANDS, CARD, FILES, MAKER, NAME, SCENE, WOOD, fadesOf, layCard } from '../../supabase/functions/og-image/card.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const DOOR = readFileSync(join(ROOT, 'supabase/functions/og-image/index.ts'), 'utf8');
const LOOKS = [['day', false], ['night', true]];

const links = (n) => Array.from({ length: n }, (_, i) => `link-${i}-${(i * 7919).toString(36)}`);
/** The boxes a name can fill: from 180 to 900 px wide, on one line and on two. */
const boxes = [180, 420, 660, 900].flatMap((wide) => [NAME.capital * NAME.small, NAME.capital * NAME.size, (NAME.capital + NAME.step) * NAME.two].map((high) => ({ wide, high })));

/** A picture's pixels, four channels, decoded whole. */
const pixelsOf = async (rel) => {
  const { data, info } = await sharp(readFileSync(join(ROOT, 'public', rel))).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, size: [info.width, info.height] };
};

describe('every settlement has fades of its own', () => {
  /** What a link's fades are at forty points of the paper's edge and of the ribbon's head. */
  const seen = (link) => {
    const { paper, ribbon } = fadesOf(link, { wide: 500, high: 73 });
    return Array.from({ length: 20 }, (_, i) => [paper(60 * i, i % 2 ? 240 : 390), ribbon(60 * i, 546)]).flat();
  };

  it('the same link gives the same, and another link another', () => {
    const all = links(300).map(seen);
    links(300).forEach((link, i) => expect(seen(link), link).toEqual(all[i]));
    expect(new Set(all.map(String)).size).toBe(300);
    // not by a hair: two neighbours differ so that an eye sees it
    const apart = all.slice(1).map((one, i) => Math.max(...one.map((v, k) => Math.abs(v - all[i][k]))));
    expect(Math.min(...apart)).toBeGreaterThan(0.2);
  });

  it('by day and by night they are the same: the look is not asked', () => {
    expect(fadesOf).toHaveLength(2);
    expect(DOOR.match(/fadesOf\([^)]*\)/g)).toEqual(['fadesOf(slug, letters.name)']);
  });
});

describe('nothing fades that has to be read', () => {
  it('the paper lies under the whole of a name, never weaker than three quarters', () => {
    let weakest = 1;
    links(3000).forEach((link, i) => {
      const box = boxes[i % boxes.length], { paper } = fadesOf(link, box);
      for (const u of [-0.5, -0.25, 0, 0.25, 0.5]) for (const v of [-0.5, 0, 0.5]) weakest = Math.min(weakest, paper(NAME.x + u * box.wide, NAME.y + v * box.high));
    });
    expect(weakest).toBeGreaterThan(0.75);
  });

  it('the paper and the ribbon are gone where their bands end, so that no edge is cut', () => {
    links(600).forEach((link, i) => {
      const { paper, ribbon } = fadesOf(link, boxes[i % boxes.length]);
      for (let x = 0; x <= CARD.w; x += 100) {
        expect([paper(x, BANDS.paper.top), paper(x, BANDS.paper.top + BANDS.paper.height), ribbon(x, BANDS.ribbon.top)].map((v) => Math.round(v * 1e6)), `${link} at ${x}`).toEqual([0, 0, 0]);
      }
    });
    expect(BANDS.ribbon.top + BANDS.ribbon.height).toBe(CARD.h);
  });

  it('the ribbon\'s torn head keeps between its limits, and the seal and the site\'s name lie whole on it', () => {
    const high = WORD_MARK.capital * WORD_MARK.size, middle = WORD_MARK.baseline - high / 2 + WORD_MARK.seal.low * high;
    const seal = Math.floor(middle - (WORD_MARK.seal.wide * high) / 2), word = WORD_MARK.baseline - high;
    let above = 0, below = 1, underSeal = 1, underWord = 1;
    const heads = new Set();
    for (const link of links(2000)) {
      const { ribbon } = fadesOf(link, boxes[0]);
      for (let x = 0; x <= CARD.w; x += 100) {
        above = Math.max(above, ribbon(x, 537)); below = Math.min(below, ribbon(x, 559));
        underSeal = Math.min(underSeal, ribbon(x, seal)); underWord = Math.min(underWord, ribbon(x, word));
      }
      heads.add(Math.round(ribbon(600, 548) * 10));
    }
    expect(above, 'the ribbon climbs over its limit').toBeLessThanOrEqual(0.5);
    expect(below, 'the ribbon falls under its limit').toBeGreaterThanOrEqual(0.5);
    expect(heads.size, 'every ribbon is torn at the same height').toBeGreaterThan(6);
    expect(underSeal, 'the seal stands on the fading part').toBeGreaterThan(0.97);
    expect(underWord, 'the name stands on the fading part').toBeGreaterThan(0.999);
    // the seal's drips hang under it and end inside the card
    const small = (WORD_MARK.seal.wide * high) / (2 * WORD_MARK.wax.r);
    expect(middle + (WORD_MARK.wax.h - WORD_MARK.wax.cy) * small, 'a drip is cut off at the foot').toBeLessThan(CARD.h);
    // and the site's name and the maker's stand on one line, in one gold
    expect([WORD_MARK.baseline, WORD_MARK.colour]).toEqual([MAKER.baseline, MAKER.colour]);
  });
});

describe('every piece stands where the card names it', () => {
  it('the name\'s middle is the card\'s middle, measured on the capitals of the site\'s letters', () => {
    expect([NAME.x, NAME.y]).toEqual([CARD.w / 2, CARD.h / 2]);
    const lora = fontkit.openSync(join(ROOT, 'public/fonts/Lora-Bold.ttf'));
    expect(lora.capHeight / lora.unitsPerEm).toBeCloseTo(NAME.capital, 3);
    expect(WORD_MARK.capital).toBe(NAME.capital);
  });

  it('the facts stand in the middle of the arrow\'s three free lengths of wood, by day and by night', async () => {
    for (const [look] of LOOKS) {
      const { fields } = await arrowOf(sharp, ROOT, CARD_LOOKS[look], CARD_ARROW.long, CARD.w);
      fields.forEach(([a, b], i) => {
        expect(Math.abs((a + b) / 2 - WOOD.middles[i]), `${look}, length ${i + 1}`).toBeLessThan(1);
        expect(WOOD.room, `${look}, length ${i + 1}`).toBeLessThan(b - a);
      });
    }
    expect([WOOD.size, WOOD.baseline, WOOD.day, WOOD.night]).toEqual([CARD_ARROW.size, CARD_ARROW.baseline, CARD_LOOKS.day.words, CARD_LOOKS.night.words]);
  });

  it('each piece under public/cards decodes to the size the door asks for, and none is left over', async () => {
    const wanted = LOOKS.flatMap(([, night]) => [
      ...Object.keys(PAINTINGS).map((scene) => [FILES.ground(scene, night), [CARD.w, CARD.h]]),
      [FILES.sheet(night), [CARD.w, BANDS.paper.height + BANDS.ribbon.height]],
    ]);
    for (const [file, size] of wanted) expect((await pixelsOf(file)).size, file).toEqual(size);
    expect(readdirSync(join(ROOT, 'public/cards')).map((name) => `/cards/${name}`).sort()).toEqual(wanted.map(([file]) => file).sort());
  });
});

describe('the lists the door keeps are the site\'s own', () => {
  /** A list of words as the door's source holds it. */
  const listOf = (name) => {
    const [, body] = DOOR.match(new RegExp(`const ${name}: Record<string, string> = \\{([^}]*)\\}`)) || [];
    expect(body, `${name} is not in the door`).toBeTruthy();
    return Object.fromEntries([...body.matchAll(/(\w+): '([^']*)'/g)].map(([, key, word]) => [key, word]));
  };

  it('the painting of every size is the Gallery\'s', () => {
    expect(SCENE).toEqual(TIER_STOCK_SCENE);
    expect(TIER_STOCK_LADDER.filter((tier) => !PAINTINGS[SCENE[tier]])).toEqual([]);
  });

  it('the words for size and land are the reader\'s', () => {
    expect(listOf('SIZE_WORDS')).toEqual(SIZE_LABEL);
    expect(listOf('TERRAIN_WORDS')).toEqual(TERRAIN_LABELS);
  });

  it('every sign the door says it can write has a shape in both faces', () => {
    const [, source] = DOOR.match(/const WRITABLE = \/(.+)\/;/) || [];
    const writable = new RegExp(source);
    const faces = ['Lora-Bold', 'Lora-Italic'].map((face) => fontkit.openSync(join(ROOT, `public/fonts/${face}.ttf`)));
    const signs = Array.from({ length: 0xffff }, (_, point) => point).filter((point) => writable.test(String.fromCharCode(point)));
    expect(signs.length).toBeGreaterThan(600);
    expect(signs.filter((point) => !faces.every((face) => face.hasGlyphForCodePoint(point))).map((point) => point.toString(16))).toEqual([]);
    expect([0x7adc, 0xad, 0x200b, 0x0a].filter((point) => signs.includes(point)), 'signs without a shape').toEqual([]);
  });
});

describe('a whole card, laid as the door lays it', () => {
  const name = { wide: 500, high: NAME.capital * NAME.size };
  const cards = {};
  beforeAll(async () => {
    for (const [look, night] of LOOKS) {
      const [ground, sheet] = await Promise.all([pixelsOf(FILES.ground('village', night)), pixelsOf(FILES.sheet(night))]);
      const letters = new Uint8Array(CARD.w * CARD.h * 4);
      // one bar of ink where the name stands, half as strong at its right half
      for (let x = 580; x < 620; x += 1) letters.set(x < 600 ? [10, 20, 30, 255] : [5, 10, 15, 128], (NAME.y * CARD.w + x) * 4);
      cards[look] = { ground: ground.data, sheet: sheet.data, card: layCard(ground.data, sheet.data, letters, fadesOf('ashford-9f2', name)) };
    }
  });
  const mean = (px, x0, x1, y0, y1) => [0, 1, 2].map((c) => {
    let sum = 0;
    for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) sum += px[(y * CARD.w + x) * 4 + c];
    return sum / ((x1 - x0) * (y1 - y0));
  });

  it('has the paper\'s colour behind the name, by day and by night', () => {
    for (const [look] of LOOKS) {
      const { card, ground } = cards[look], tone = rgb(CARD_LOOKS[look].skin.tone);
      const box = [NAME.x - name.wide / 2, NAME.x + name.wide / 2, Math.round(NAME.y - name.high / 2), NAME.y - 1];
      mean(card, ...box).forEach((v, c) => expect(Math.abs(v - tone[c]), `${look}, channel ${c}`).toBeLessThan(12));
      // where the paper is gone the painting stands untouched
      expect(mean(card, 0, 40, 160, 200), look).toEqual(mean(ground, 0, 40, 160, 200));
    }
  });

  it('has the ribbon whole along its foot, and its letters on top, by day and by night', () => {
    const row = (px, y, x) => [0, 1, 2].map((c) => px[(y * CARD.w + x) * 4 + c]);
    for (const [look] of LOOKS) {
      const { card, sheet } = cards[look];
      for (let x = 0; x < CARD.w; x += 7) expect(row(card, CARD.h - 1, x), look).toEqual(row(sheet, BANDS.paper.height + BANDS.ribbon.height - 1, x));
      expect(row(card, NAME.y, 590), look).toEqual([10, 20, 30]);
      const [half, under] = [row(card, NAME.y, 610), row(card, NAME.y - 1, 610)];
      half.forEach((v, c) => expect(Math.abs(v - ([5, 10, 15][c] + under[c] / 2)), `${look}, channel ${c}`).toBeLessThan(30));
    }
  });
});

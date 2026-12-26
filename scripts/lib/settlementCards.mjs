/**
 * scripts/lib/settlementCards.mjs: WHAT IS THE SAME ON EVERY SHARED SETTLEMENT'S CARD (the owner, 2026-12-26: "if they use the default
 * gallery image we apply the filter and the paper (light and darkmode)", with the card of the site's own link as the model).
 *
 * A link to a settlement whose maker gave no picture shows the painting of its size as a page of the site made small: across the head the
 * arrow with the settlement's size, people and age on its wood; in the middle its name on a patch of vellum; across the foot the ribbon with
 * the site's name, the wax seal in it as on the plaque, and the maker's. Laid here, for each look:
 *
 *   public/cards/{thorpe,village,city}{,-night}.jpg   the grounds: a painting under the paper's veil, and the arrow
 *   public/cards/sheet{,-night}.jpg                   two bands, one under the other: the vellum of the patch, and the ribbon with the site's name
 *
 * How far the paper reaches and how the ribbon is torn is each settlement's own, and so are its letters: supabase/functions/og-image lays them
 * at the request, at the places its card.js names. Nothing is painted anew, and the arithmetic is that of the site's own card.
 *
 * @enforced-by tests/build/settlementCards.test.js
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { BANDS, FILES, MAKER } from '../../supabase/functions/og-image/card.js';
import { arrowOf, onSkin, rgb, skinOf } from './cardPaint.mjs';

/**
 * The three paintings the Gallery shows for a settlement without a picture (src/domain/display/tierStockImage.js). `part`: the share of the
 * painting's width the card shows; `down`: where the cut stands between its head (0) and its foot (1); `under`: how far it is moved down behind
 * the arrow, its sky mirrored above, so that the houses stand clear of the name.
 */
export const PAINTINGS = Object.freeze({
  thorpe: Object.freeze({ file: 'public/backgrounds/thorpe.jpg', part: 0.97, down: 0, under: 30 }),
  village: Object.freeze({ file: 'public/backgrounds/village.jpg', part: 0.97, down: 0, under: 100 }),
  city: Object.freeze({ file: 'public/backgrounds/city.jpg', part: 0.97, down: 0, under: 100 }),
});

/** Over a painting: the veil of the paper's tone, the exponent that opens the shadows, and how much of the colour stays. The Realm's table bears more. */
export const VEILS = Object.freeze({
  day: Object.freeze({ veil: 0.22, light: 1 / 1.3, full: 0.95 }),
  night: Object.freeze({ veil: 0.3, light: 1, full: 0.85 }),
});

/**
 * The site's name on the ribbon, the wax seal in the place of its "o" as on the plaque. Measured on the plaque in heights of a capital: the seal is
 * 1.66 wide, the letters stand 0.064 off it on both sides, and its middle lies 0.077 under theirs. `wax`: the seal's own disc in the painting of it.
 */
export const WORD_MARK = Object.freeze({
  before: 'SettlementF', after: 'rge', size: 40, left: 30, baseline: MAKER.baseline, colour: MAKER.colour, capital: 0.7,
  seal: Object.freeze({ wide: 1.66, gap: 0.064, low: 0.077 }), wax: Object.freeze({ w: 268, h: 336, cx: 134, cy: 132, r: 131.5 }),
});

const JPEG = Object.freeze({ quality: 90, chromaSubsampling: '4:4:4', mozjpeg: true });

/** A painting at the card's size, its shadows opened, its sky mirrored where it was moved down. */
async function paintOf(sharp, root, { file, part, down, under }, { light, full }, { w: cardWide, h: cardHigh }) {
  const source = readFileSync(join(root, file)), { width, height } = await sharp(source).metadata();
  const w = Math.round(width * part), h = Math.round((w * cardHigh) / cardWide);
  const cut = await sharp(source).extract({ left: Math.round((width - w) / 2), top: Math.round((height - h) * down), width: w, height: h })
    .resize(cardWide, cardHigh, { kernel: 'lanczos3', fit: 'fill' }).modulate({ saturation: full }).removeAlpha().keepMetadata().raw().toBuffer();
  const row = cardWide * 3, seam = under ? 20 : 0, out = Buffer.alloc(cut.length);
  for (let y = 0; y < cardHigh; y += 1) {
    const from = y >= under ? y - under + seam : seam + (under - y);
    for (let x = 0; x < row; x += 1) out[y * row + x] = Math.round(255 * (cut[from * row + x] / 255) ** light);
  }
  return out;
}

/** The site's name with the seal in it, as pieces to lay on the ribbon's band. */
async function wordMark(sharp, root, look, { letters, ascent }, top) {
  const { before, after, size, left, baseline, colour, capital, seal, wax } = WORD_MARK, high = capital * size;
  const small = (seal.wide * high) / (2 * wax.r), width = Math.round(wax.w * small);
  const first = letters(before, size, colour), last = letters(after, size, colour), drawn = (set) => sharp(Buffer.from(set.svg)).keepMetadata().png().toBuffer();
  const disc = left + first.ink[1] + seal.gap * high, middle = baseline - high / 2 + seal.low * high, line = Math.round(baseline - ascent * size) - top;
  return [
    { input: await drawn(first), left, top: line },
    { input: await sharp(readFileSync(join(root, look.seal))).resize(width, Math.round(wax.h * small), { kernel: 'lanczos3', fit: 'fill' }).keepMetadata().png().toBuffer(),
      left: Math.round(disc - (wax.cx - wax.r) * small), top: Math.round(middle - wax.cy * small) - top },
    { input: await drawn(last), left: Math.round(disc + (seal.wide + seal.gap) * high - last.ink[0]), top: line },
  ];
}

/**
 * Every file, in its order.
 * @param {any} sharp @param {string} root
 * @param {{ card: { w: number, h: number }, looks: Record<string, any>, blur: number, dark: number[][], long: number, ascent: number, letters: (text: string, size: number, colour: string) => { svg: string, ink: number[] } }} paint `ink`: where a line's first letter begins and its last one ends
 */
export async function* settlementCards(sharp, root, paint) {
  const { card, looks, blur, dark, long } = paint;
  for (const [name, look] of Object.entries(looks)) {
    const night = name === 'night', tone = rgb(look.skin.tone), over = VEILS[name], { skin, clouds } = await skinOf(sharp, root, look.skin, card, blur);
    const arrow = await arrowOf(sharp, root, look, long, card.w);
    for (const [scene, painting] of Object.entries(PAINTINGS)) {
      const ground = await paintOf(sharp, root, painting, over, card);
      for (let i = 0; i < ground.length; i += 1) {
        const c = i % 3;
        ground[i] = onSkin(ground[i] * (1 - over.veil) + tone[c] * over.veil, tone[c], skin[i], clouds[i], look.clouds[0], look.grain[0]);
      }
      const laid = sharp(ground, { raw: { width: card.w, height: card.h, channels: 3 } }).composite([{ input: arrow.png, top: 0, left: 0 }]);
      yield [`public${FILES.ground(scene, night)}`, await laid.removeAlpha().keepMetadata().jpeg(JPEG).toBuffer()];
    }

    const { paper, ribbon } = BANDS, row = card.w * 3, sheet = Buffer.alloc((paper.height + ribbon.height) * row);
    for (let i = 0; i < sheet.length; i += 1) {
      const c = i % 3, onPaper = i < paper.height * row, at = onPaper ? paper.top * row + i : ribbon.top * row + i - paper.height * row;
      const flat = onPaper ? tone[c] : dark[0][c] + (dark[1][c] - dark[0][c]) * (((i % row) - c) / row), k = onPaper ? 1 : 0;
      sheet[i] = onSkin(flat, tone[c], skin[at], clouds[at], look.clouds[k], look.grain[k]);
    }
    const mark = await wordMark(sharp, root, look, paint, ribbon.top - paper.height);
    const laid = sharp(sheet, { raw: { width: card.w, height: paper.height + ribbon.height, channels: 3 } }).composite(mark);
    // nothing but the seal brings a credit here, and it names the seal's own file: left off, so that the script writes the sheet's (emit)
    yield [`public${FILES.sheet(night)}`, await laid.removeAlpha().jpeg(JPEG).toBuffer()];
  }
}

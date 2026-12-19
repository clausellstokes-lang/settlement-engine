/**
 * e2e/landing-fog.spec.js: THE LANDING'S FOG (LANDING FOG 1; the owner's order of 2026-12-19: "there is more or less a
 * straight line where the filter starts and ends when we get to the pieces that have text. I need that to creep up like
 * a fog or cloud as it scrolls organically and out").
 *
 * What a browser paints, at 1440 by 900 on Home's lower part:
 *   (a) no scene's veil ends in a straight line: at each cream scene's head and foot, and at the dark scene's head, the
 *       row where the veil gives way to what lies behind it wanders across the window;
 *   (b) under every line of a cream scene's words the veil stands at its full strength, at five scroll positions;
 *   (c) no box moves: the scenes, their sheets and headings, and the travel legs stand where they stand without the fog;
 *   (d) on a still page nothing moves: two frames a second apart are equal;
 *   (e) where less motion is asked the fog stands still, and stands;
 *   (f) the phone mounts none of it;
 *   (g) at the dark scene's head nothing is darker than its own film: its picture and scrim come up through its outline,
 *       no opaque layer.
 *
 * To read the veil alone, the film's place is painted one flat grey and the scenes' content is hidden (its boxes kept):
 * whatever then differs from the grey is the veil or its fog.
 */
import { test, expect } from '@playwright/test';

const GREY = 128;
const SCENES = ['forge', 'voice', 'realm', 'commons'];
const ALONE = `
  [data-welcome-journey] { background: rgb(${GREY}, ${GREY}, ${GREY}) !important; }
  [data-welcome-journey] * { display: none !important; }
  .page-wash[data-wash="home"] section > * { visibility: hidden !important; }
  .page-wash[data-wash="home"] .sf-home-sheet::before { content: none !important; }
`;

async function openHome(page, { reduce = false } = {}) {
  await page.emulateMedia({ reducedMotion: reduce ? 'reduce' : 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.waitForSelector('#commons', { timeout: 30_000 });
  await page.waitForTimeout(1500);
}

/** The page's luminance, column by column, between two rows of the window (each column a list of rows). */
async function columns(page, y0, y1, step = 8) {
  const png = (await page.screenshot({ clip: { x: 0, y: y0, width: 1440, height: y1 - y0 } })).toString('base64');
  return page.evaluate(async ({ png, step }) => {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const cols = [];
    for (let x = 0; x < c.width; x += step) {
      const col = [];
      for (let y = 0; y < c.height; y++) { const i = (y * c.width + x) * 4; col.push(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]); }
      cols.push(col);
    }
    return cols;
  }, { png, step });
}

/** Where, in each column, the paint first comes four fifths of the way from the grey (row 0's side) to the scene's own
 *  (the far side): beyond what the wisps alone paint (at most 0.6 of the veil), so it is the bank's own outline. */
function crossings(cols, fromTop) {
  return cols.map((col0) => {
    const col = fromTop ? col0 : [...col0].reverse();
    const inner = col[col.length - 1];
    const most = Math.abs(inner - GREY) * 0.8;
    const k = col.findIndex((v) => Math.abs(v - GREY) > most);
    return k < 0 ? col.length : k;
  });
}

/** The scene's box in the document. */
const boxOf = (page, id) => page.evaluate((sid) => {
  const r = document.getElementById(sid).getBoundingClientRect();
  return { top: r.top + scrollY, bottom: r.bottom + scrollY };
}, id);

test.describe('the landing\'s fog', () => {
  test('(a) no scene\'s veil ends in a straight line: the row where it gives way wanders across the window', async ({ page }) => {
    await openHome(page, { reduce: true }); // the still edge: what every browser shows
    // the bank alone, its wisps hidden: the edge is the bank's
    await page.addStyleTag({ content: `${ALONE} .page-wash[data-wash="home"] section::after { content: none !important; }` });
    const edges = [];
    for (const id of [...SCENES, 'closer']) {
      const box = await boxOf(page, id);
      // the head: the window's middle row on the box's top; read from 250 px above it to 60 px inside
      await page.evaluate((y) => scrollTo(0, y), box.top - 450);
      await page.waitForTimeout(300);
      edges.push({ id, edge: 'head', at: crossings(await columns(page, 200, 510), true) });
      if (id === 'closer') continue; // its foot meets the footer
      // the foot: the box's foot at the window's middle row; read from 120 px inside (above the tail's top) to 250 below
      await page.evaluate((y) => scrollTo(0, y), box.bottom - 450);
      await page.waitForTimeout(300);
      edges.push({ id, edge: 'foot', at: crossings(await columns(page, 330, 700), false) });
    }
    expect(edges).toHaveLength(9);
    for (const { id, edge, at } of edges) {
      const spread = Math.max(...at) - Math.min(...at);
      expect(spread, `${id}'s ${edge} wanders (a straight line spreads by a pixel or two)`).toBeGreaterThanOrEqual(24);
    }
  });

  test('(b) under every line of a cream scene\'s words the veil stands at full strength, at five scroll positions', async ({ page }) => {
    await openHome(page);
    const lines = await page.evaluate((ids) => ids.flatMap((id) => {
      const s = document.getElementById(id);
      const tw = document.createTreeWalker(s, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? 1 : 2) });
      const out = []; let n;
      while ((n = tw.nextNode())) {
        const r = document.createRange(); r.selectNodeContents(n);
        for (const b of r.getClientRects()) if (b.height) out.push({ id, top: b.top + scrollY, bottom: b.bottom + scrollY });
      }
      return out;
    }), SCENES);
    expect(lines.length, 'presence: the scenes carry words').toBeGreaterThan(40);
    await page.addStyleTag({ content: ALONE });
    // the full veil over the grey: the cream at nine parts in ten
    const full = 0.9 * (0.299 * 247 + 0.587 * 240 + 0.114 * 228) + 0.1 * GREY;
    // five positions on the scenes, the bank slid to each: each scene's top just under the header, and the realm's foot
    const b = {};
    for (const id of SCENES) b[id] = await boxOf(page, id);
    const at = [b.forge.top - 60, b.voice.top - 60, b.realm.top - 60, b.realm.bottom - 820, b.commons.top - 60];
    let read = 0;
    for (const y of at) {
      await page.evaluate((yy) => scrollTo(0, yy), y);
      await page.waitForTimeout(300);
      const sy = await page.evaluate(() => scrollY);
      // between the header (41 px) and the footer (124 px), each a fixed strip over the page
      const seen = lines.filter((l) => l.top - sy >= 60 && l.bottom - sy <= 820);
      if (!seen.length) continue;
      const cols = await columns(page, 0, 900, 16);
      for (const l of seen) {
        for (const yy of [Math.ceil(l.top - sy), Math.floor(l.bottom - sy) - 1]) {
          // the words' column (160 to 1280 px), clear of the fixed controls at the window's two sides
          const row = cols.filter((_, i) => i * 16 >= 160 && i * 16 <= 1280).map((col) => col[yy]);
          read += 1;
          expect(Math.min(...row), `${l.id}: the veil at full strength under a line at ${Math.round(l.top)}`).toBeGreaterThan(full - 3);
        }
      }
    }
    expect(read, 'presence: lines were read under the veil').toBeGreaterThan(40);
  });

  test('(c) no box moves: the scenes, their sheets and headings, and the legs stand where they stand without the fog', async ({ page }) => {
    await openHome(page);
    const boxes = () => page.evaluate(() => [...document.querySelectorAll('section.sf-landing-scene-cream, section.sf-landing-scene-dark, .sf-home-sheet, section h2, [data-welcome-leg]')]
      .map((el) => { const r = el.getBoundingClientRect(); return [r.left, r.top + scrollY, r.width, r.height].map((v) => Math.round(v * 100) / 100).join(' '); }));
    const withFog = await boxes();
    await page.addStyleTag({ content: `
      .page-wash[data-wash="home"] .sf-landing-scene-cream, .page-wash[data-wash="home"] .sf-landing-scene-dark { position: static !important; isolation: auto !important; }
      .page-wash[data-wash="home"] section::before, .page-wash[data-wash="home"] section::after { content: none !important; }` });
    const without = await boxes();
    expect(withFog.length, 'presence: five scenes, four sheets, their headings, six legs').toBeGreaterThanOrEqual(20);
    expect(withFog).toEqual(without);
    const fog = await page.evaluate(() => getComputedStyle(document.getElementById('forge'), '::before').content);
    expect(fog, 'the control: the fog is drawn no more').toBe('none');
  });

  test('(d) on a still page nothing moves: two frames a second apart are equal', async ({ page }) => {
    await openHome(page);
    const box = await boxOf(page, 'voice');
    await page.evaluate((y) => scrollTo(0, y), box.top - 300);
    await page.waitForTimeout(800);
    const moved = await page.evaluate(() => getComputedStyle(document.getElementById('voice'), '::before').transform);
    expect(moved, 'the control: the slide has placed the bank').not.toBe('none');
    const a = await page.screenshot();
    await page.waitForTimeout(1000);
    const b = await page.screenshot();
    expect(a.equals(b)).toBe(true);
  });

  test('(e) where less motion is asked the fog stands still, and stands', async ({ page }) => {
    await openHome(page, { reduce: true });
    const box = await boxOf(page, 'forge');
    const read = [];
    for (const y of [box.top - 600, box.top - 300]) {
      await page.evaluate((yy) => scrollTo(0, yy), y);
      await page.waitForTimeout(300);
      read.push(await page.evaluate(() => {
        const s = document.getElementById('forge');
        return ['::before', '::after'].map((p) => {
          const st = getComputedStyle(s, p);
          return { transform: st.transform, animation: st.animationName, mask: (st.maskImage || st.webkitMaskImage).slice(0, 30) };
        });
      }));
    }
    for (const layers of read) {
      for (const l of layers) {
        expect(l.transform).toBe('none');
        expect(l.animation).toBe('none');
        expect(l.mask, 'the fog stands').toMatch(/^url\("data:image\/svg\+xml/);
      }
    }
  });

  test('(g) at the dark scene\'s head nothing is darker than its own film: its own picture comes up through its outline', async ({ page }) => {
    await openHome(page);
    const dark = await page.evaluate(() => {
      const s = document.getElementById('closer');
      const own = getComputedStyle(s);
      const layer = getComputedStyle(s, '::before');
      const r = s.getBoundingClientRect();
      return {
        ground: own.backgroundImage, layerColour: layer.backgroundColor, layerImage: layer.backgroundImage,
        layerMask: layer.maskImage || layer.webkitMaskImage, layerTop: parseFloat(layer.top), layerBottom: parseFloat(layer.bottom),
        origin: layer.backgroundOrigin, pad: parseFloat(layer.paddingTop), boxH: r.height,
      };
    });
    expect(dark.ground, 'the scene\'s own ground hands its picture to its layer').toBe('none');
    expect(dark.layerColour, 'no flat colour: nothing opaque').toBe('rgba(0, 0, 0, 0)');
    expect(dark.layerImage, 'the layer is the scrim and the scene\'s own picture').toMatch(/^linear-gradient\(rgba\(20, 14, 5, 0\.66\) .+, rgba\(20, 14, 5, 0\.8\)\), url\(".+create-1400\.jpg"\)$/);
    expect(dark.origin, 'the picture placed against the scene\'s box, as before').toBe('border-box, content-box');
    expect(dark.layerTop + dark.pad, 'its content box is the scene\'s box').toBe(0);
    expect(dark.layerBottom).toBe(0);
    expect(dark.layerMask, 'its head through the generated outline').toMatch(/^url\("data:image\/svg\+xml/);
  });

  test('(f) the phone mounts none of it', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.waitForSelector('section.sf-landing-hero', { timeout: 30_000 });
    await page.waitForTimeout(1500);
    const seen = await page.evaluate(() => ({
      hero: document.querySelectorAll('section.sf-landing-hero').length,
      scenes: document.querySelectorAll('section.sf-landing-scene-cream, section.sf-landing-scene-dark').length,
      fog: getComputedStyle(document.documentElement).getPropertyValue('--fog-forge-head')
        + [...document.querySelectorAll('[data-wash="home"]')].length,
    }));
    expect(seen.hero, 'the control: the hero stands').toBe(1);
    expect(seen.scenes).toBe(0);
    expect(seen.fog).toBe('0');
  });
});

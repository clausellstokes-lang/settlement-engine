/**
 * e2e/link-sign-census.spec.js: THE LINK'S SIGN, A CENSUS (LINK REACH 1, unit 3; the owner's words of 2026-12-15:
 * "every single link on the website without exception, it needs to bolden or slightly puff or pop out or something
 * when the mouse hovers over it"; the chair's X-8 points 2 (c) and (d)).
 *
 * On five pages at 1,440 (the landing, Create, a made draft, the Library signed out, the Gallery's first screen) every
 * clickable word is hovered with the pointer, one at a time. Each either TAKES THE SIGN (a hair-wide stroke and an
 * underline under the pointer; where it is not a chosen option, the full ink of its ground as well) or is one of the
 * kinds the ruling leaves out: a blot, a boxed button (a ground or an edge of its own), a chip, a switch, a tab drawn as
 * a tab, the header's painted menu or the sign-in pop-up. A clickable word that does neither is named in the failure.
 * A CHOSEN option (aria-pressed, aria-current or aria-selected true) keeps its own colour under the pointer.
 * Presence control on each page: the census found clickable words, and at least one of them took the sign.
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, saveRecord, stubGalleryBackend } from './support/pageProof.js';

const FREE = {
  user: { id: 'mock-link-census', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};

/** Marks each clickable word on the page with `data-census` and returns, for each, what it is at rest. */
function collect() {
  const CLICK = 'a[href], button, summary, [role="button"], [role="link"], [role="tab"], [role="switch"], [role="menuitem"], [role="option"]';
  const seen = new Set();
  const out = [];
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    return r.bottom > 0 && r.right > 0 && r.left < innerWidth && r.top < document.documentElement.scrollHeight;
  };
  const words = (el) => (el.innerText || '').replace(/\s+/g, ' ').trim();
  const clear = (c) => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);
  // RE-AIMED (CURES BROWSER 3): a ground of its own may be drawn as the element's own layer behind its words, its `::before`
  // (the chosen tab's blot, `.lk-tabs__sub.is-on::before`, styles/organicDevices.css: a masked ground of the chosen ink where
  // the plain box of that ink stood); such a layer is the element's own ground, read as its box was.
  const ownLayer = (b) => {
    const ps = getComputedStyle(b, '::before');
    if (!ps.content || ps.content === 'none' || ps.position !== 'absolute') return false;
    return !clear(ps.backgroundColor) || (ps.backgroundImage && ps.backgroundImage !== 'none');
  };
  // a box: a ground of its own, or an edge at both sides (a single rule above or below is a rule, not a box)
  const boxed = (b) => {
    if (!b) return false;
    const cs = getComputedStyle(b);
    const edge = (side) => parseFloat(cs[`border${side}Width`]) > 0 && !clear(cs[`border${side}Color`]) && cs[`border${side}Style`] !== 'none';
    return !clear(cs.backgroundColor) || (cs.backgroundImage && cs.backgroundImage !== 'none') || (edge('Left') && edge('Right')) || ownLayer(b);
  };
  // a tab is drawn as a tab where the chosen tab of its list is drawn as a box
  const chosenTab = (t) => (t.closest('[role="tablist"]') || t.parentElement).querySelector('[role="tab"][aria-selected="true"]');
  for (const el of document.querySelectorAll(CLICK)) {
    if (seen.has(el) || !visible(el)) continue;
    // a clickable inside a clickable is the outer one's (a heading's link inside a summary, say)
    if (el.parentElement && el.parentElement.closest(CLICK) && words(el.parentElement.closest(CLICK)) === words(el)) continue;
    const text = words(el);
    if (!/[A-Za-z]/.test(text)) continue; // a mark, a figure or an icon alone is not a clickable word
    seen.add(el);
    const cs = getComputedStyle(el);
    let kind = null;
    if (el.closest('[data-sf-arrow-header]')) kind = 'the header\'s painted menu';
    else if (el.closest('[aria-labelledby="auth-modal-title"]')) kind = 'the sign-in pop-up';
    else if (el.closest('.sf-blot') || /blot/.test(el.className && el.className.baseVal === undefined ? el.className : '')) kind = 'a blot';
    else if (el.getAttribute('role') === 'switch' || el.matches('input[type="checkbox"], input[type="radio"]')) kind = 'a switch';
    else if (/chip/.test(String(el.className))) kind = 'a chip';
    else if (el.getAttribute('role') === 'tab' && boxed(chosenTab(el))) kind = 'a tab';
    else if (boxed(el)) kind = 'a boxed button';
    const chosen = ['aria-pressed', 'aria-current', 'aria-selected'].some((a) => {
      const v = el.getAttribute(a); return v !== null && v !== 'false';
    });
    el.setAttribute('data-census', String(out.length));
    out.push({ i: out.length, text: text.slice(0, 40), tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 80), kind, chosen, color: cs.color });
  }
  return out;
}

/** What the i-th clickable word shows now: its colour, its stroke, its underline (its own or its words' span). */
function readSign(i) {
  const el = document.querySelector(`[data-census="${i}"]`);
  if (!el) return null;
  const cs = getComputedStyle(el);
  const span = el.querySelector('.lk-verb__text');
  const under = (s) => /underline/.test(s.textDecorationLine);
  let ancestorUnder = false;
  for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
    if (under(getComputedStyle(a))) { ancestorUnder = true; break; }
  }
  return {
    color: cs.color,
    ink: cs.getPropertyValue('--sf-link-ink').trim(),
    stroke: parseFloat(cs.webkitTextStrokeWidth || '0'),
    underline: under(cs) || (span ? under(getComputedStyle(span)) : false),
    ancestorUnder,
  };
}

/** The colour a custom property's value resolves to, read off a probe inside the element. */
function resolveInk(i) {
  const el = document.querySelector(`[data-census="${i}"]`);
  const p = document.createElement('span');
  p.style.color = 'var(--sf-link-ink)';
  el.appendChild(p);
  const c = getComputedStyle(p).color;
  p.remove();
  return c;
}

/** The colour of the first ground behind the i-th clickable word, or null where a picture lies behind it first. RE-AIMED
 * (CURES BROWSER 3): an ancestor's own layer behind its content (`::before`, laid absolute) lies over its ground and is read
 * first: a ground of a colour is that colour; a picture (a border image or a background image) is a picture. The dark bar of a
 * settlement's page is such a layer since DOSSIER GROUND 6 (styles/siteWash.css: the bar lays its own ground aside and its
 * `::before` draws the sheet's dark band as a border image). */
function groundOf(i) {
  const el = document.querySelector(`[data-census="${i}"]`);
  // RE-AIMED (BLOT 1): a press that rests with no blot wears the black blot under the pointer, its words in the paper's colour;
  // the ground its words stand on is then that patch, its ::before
  const under = getComputedStyle(el, '::before');
  if (under.content !== 'none' && under.content !== 'normal' && !/^transparent$|rgba\([^)]*,\s*0\)$/.test(under.backgroundColor)) return under.backgroundColor;
  for (let a = el; a; a = a.parentElement) {
    const ps = getComputedStyle(a, '::before');
    if (a !== el && ps.content && ps.content !== 'none' && ps.position === 'absolute') {
      const pm = /rgba?\(([^)]+)\)/.exec(ps.backgroundColor);
      const pp = pm ? pm[1].split(',').map(Number) : [];
      if (pp.length && (pp.length < 4 || pp[3] > 0.5)) return ps.backgroundColor;
      if ((ps.backgroundImage && ps.backgroundImage !== 'none') || (ps.borderImageSource && ps.borderImageSource !== 'none')) return null;
    }
    const cs = getComputedStyle(a);
    const m = /rgba?\(([^)]+)\)/.exec(cs.backgroundColor);
    const parts = m ? m[1].split(',').map(Number) : [];
    if (parts.length && (parts.length < 4 || parts[3] > 0.5)) return cs.backgroundColor;
    if (cs.backgroundImage && cs.backgroundImage !== 'none' && a !== el) return null;
  }
  return getComputedStyle(document.body).backgroundColor;
}

/** The contrast of two rgb() colours, as WCAG counts it. */
function contrast(a, b) {
  const lum = (c) => {
    const [r, g, bl] = /rgba?\(([^)]+)\)/.exec(c)[1].split(',').map(Number);
    const f = (v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bl);
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

async function census(page, label) {
  // the page past its loading screen (a lazy page shows "Loading..." until its chunk arrives)
  await page.waitForFunction(() => !/Loading\.\.\.|Loading…/.test(document.body.innerText), null, { timeout: 40_000 }).catch(() => {});
  await page.mouse.move(1, 1);
  await page.waitForTimeout(300);
  const items = await page.evaluate(collect);
  expect(items.length, `${label}: the census found clickable words`).toBeGreaterThan(0);
  const misses = [];
  let signed = 0;
  for (const item of items) {
    const loc = page.locator(`[data-census="${item.i}"]`);
    if (!(await loc.count())) continue;
    await loc.scrollIntoViewIfNeeded().catch(() => {});
    const box = await loc.boundingBox();
    if (!box) continue;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(160); // past the 120 ms fade
    const hovered = await loc.evaluate((el) => el.matches(':hover'));
    if (!hovered) continue; // something lies over it at this point (a sticky bar): not reachable by this pointer here
    const s = await page.evaluate(readSign, item.i);
    // RE-AIMED (BLOT 1): the ink and the ground are read while the pointer is still on the word, as its sign is
    const ink = await page.evaluate(resolveInk, item.i);
    const ground = await page.evaluate(groundOf, item.i);
    await page.mouse.move(1, 1);
    if (item.kind) {
      // a kind the ruling leaves out takes no stroke (the header's menu and the pop-up are not this census's to judge)
      if (/blot|boxed|chip|switch/.test(item.kind) && s.stroke > 0) misses.push(`${label}: "${item.text}" <${item.tag} class="${item.cls}"> is ${item.kind}, yet it took the stroke`);
      continue;
    }
    const faults = [];
    if (ground && contrast(s.color, ground) < 3) faults.push(`its ink ${s.color} on its ground ${ground} stands at ${contrast(s.color, ground).toFixed(2)} to 1`);
    if (!(s.stroke > 0)) faults.push('no stroke');
    if (!s.underline) faults.push('no underline');
    if (!item.chosen && s.color !== ink) faults.push(`colour ${s.color}, not the ink ${ink}`);
    if (item.chosen && s.color !== item.color) faults.push(`chosen, but its colour moved ${item.color} -> ${s.color}`);
    if (faults.length) misses.push(`${label}: "${item.text}" <${item.tag} class="${item.cls}"> ${faults.join(', ')}`);
    else signed += 1;
  }
  if (process.env.CENSUS_DUMP) console.log(JSON.stringify({ label, signed, items }, null, 1));
  if (!signed) misses.push(`${label}: no clickable word took the sign (presence control)`);
  return misses;
}

test.describe('the link\'s sign reaches every clickable word', () => {
  test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'a pointer that hovers, at 1,440'); });

  test('the landing, Create and the Library signed out, at 1,440', async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    const misses = [];
    for (const [label, path] of [['the landing', '/'], ['Create', '/create'], ['the Library signed out', '/settlements']]) {
      await page.goto(path);
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForTimeout(800);
      misses.push(...await census(page, label));
    }
    expect(misses, misses.join('\n')).toEqual([]);
  });

  test('a made draft, at 1,440', async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
    await page.goto('/create');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
    await page.waitForTimeout(800);
    const misses = await census(page, 'a made draft');
    expect(misses, misses.join('\n')).toEqual([]);
  });

  test('the Library and the Account signed in, at 1,440 (the third merge\'s pages)', async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    const saves = JSON.stringify([saveRecord(await makeSettlement(process.cwd()))]);
    await page.addInitScript(([a, sv]) => {
      try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); localStorage.setItem('dnd_settlement_saves', sv); } catch { /* private mode */ }
    }, [FREE, saves]);
    const misses = [];
    for (const [label, path] of [['the Library signed in, one save', '/settlements'], ['the Account', '/account']]) {
      await page.goto(path);
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForTimeout(800);
      misses.push(...await census(page, label));
    }
    expect(misses, misses.join('\n')).toEqual([]);
  });
});

test.describe('the link\'s sign on the Gallery', () => {
  test.use({ baseURL: 'http://localhost:5174' });
  test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'a pointer that hovers, at 1,440'); });

  test('the Gallery\'s first screen, at 1,440', async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await stubGalleryBackend(page, {});
    await page.goto('/gallery');
    await expect(page.getByText('Share', { exact: true }).first()).toBeVisible({ timeout: 20_000 }); // RE-AIMED (STRICT D, D87): was 'Copy link'
    await page.waitForTimeout(500);
    const misses = await census(page, 'the Gallery');
    expect(misses, misses.join('\n')).toEqual([]);
  });

  test('the visitor\'s page of a Gallery settlement, at 1,440 (the third merge\'s page)', async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await stubGalleryBackend(page, await makeSettlement(process.cwd()));
    await page.goto('/gallery/dunham');
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(500);
    const misses = await census(page, 'the visitor\'s page');
    expect(misses, misses.join('\n')).toEqual([]);
  });
});


/**
 * e2e/create-search-echo.spec.js: EVERY KEY'S ECHO COMES FIRST, in a real browser (SITE-PAGE CREATE P, unit 1,
 * 2026-12-11; the chair's ruling E-16 point 3).
 *
 * In Create's "Institutions, services and exports" (Designer mode, at a desk), a text in "Search institutions, services
 * and goods" opens every Institutions category and every Available Services house that holds a match (commit 4), and
 * Trade's two lists where they hold one (SITE-PAGE CREATE S, cure (b): its groups are read with the others). The
 * ruling: a key paints its letter, the folds' counts and the folds' own state first; the groups open after that paint
 * with no further act of the person, and only for the text the field holds when they open. jsdom paints nothing and
 * flushes deferred work inside `act` (tests/components/sectionSearch.test.jsx holds which groups open, the hand, the
 * return when the text clears), so these arms read every animation frame of the page at 1440 x 900, a stand-in member
 * (the e2e build's mock sign-in, no real account):
 *   (1) THE KEY'S PAINT STANDS BEFORE THE GROUPS OPEN: from rest, "a": the first frame that shows "a" in the field shows
 *       both folds open with their match words and no group of either panel open; then, with no further act, every
 *       group drawn in both panels stands open;
 *   (2) A STALE TEXT OPENS NOTHING: "a" then "b" typed 80 ms apart, and "b" typed after "a"'s groups stand open: in no
 *       frame while the field holds a text does a group stand open that this text, settled, does not open;
 *   (3) A GROUP THAT STANDS OPEN AND HOLDS A MATCH STAYS OPEN THROUGH THE KEY (SITE-PAGE CREATE S, cure (d)): groups
 *       opened by hand, then keys typed on past the first letter and back, a Backspace among them (SITE-PAGE CREATE U,
 *       E-133 point 3 (a)): in every frame while the field holds a text, each of them drawn there stands open;
 *   (4) WHAT MATCHES IS IN THE WINDOW (SITE-PAGE CREATE T, cure (e); RE-AIMED by the chair's ruling of 19:28 UTC on
 *       2026-12-18, (a): the guarantee is what the maker sees, not who moves the page): "temple" typed from three depths
 *       of Available Services' open list: once it stands, a matching row stands WHOLE in the window, with no press and no
 *       scroll of the maker's; any move the page makes is never in a key's own frame, nor twice for one key; typed at the
 *       section's top, where a match stands in the window, the page never moves. THE ARM THAT ASSERTED THE PAGE'S OWN
 *       MOVE ("the page moved", and each move bringing the first showing fold's head under the held field) IS RETIRED BY
 *       THAT RULING: a text that narrows the list brings its matches into the window by the document's own shrinking (the
 *       measure of CURES BROWSER 2: "temple" from 22183 px to 3030, the document from about 70,000 px to 3,930), and a
 *       text that narrows little leaves matches in the window, so no scene needs the move.
 * Desktop Chromium only: it sets its own viewport.
 */

import { test, expect } from '@playwright/test';

const FIELD = 'Search this section';
const SECTION = 'section[aria-labelledby="cr-constraints"]';

const MEMBER = {
  user: { id: 'mock-search-echo-e2e', email: 'echo@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer',
  isFounder: false, needsVerification: false, emailNotifications: true,
};

/** Wait until the route has replaced its loading fallback and the document has held its height. */
async function settle(page) {
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'), null, { timeout: 20000 }).catch(() => {});
  await page.evaluate(async () => {
    await document.fonts.ready;
    const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
    let last = -1; let stable = 0;
    for (let i = 0; i < 900 && stable < 10; i += 1) {
      await frame();
      const h = document.documentElement.scrollHeight;
      stable = h === last ? stable + 1 : 0; last = h;
    }
  });
}

/** Create, Designer mode, as a member, at 1440 x 900. */
async function openDesigner(page) {
  await page.addInitScript((a) => {
    if (!sessionStorage.getItem('__echo_init')) {
      sessionStorage.setItem('__echo_init', '1');
      try { localStorage.clear(); } catch { /* none */ }
      try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* none */ }
    }
  }, MEMBER);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/create', { waitUntil: 'domcontentloaded' });
  await settle(page);
  // RE-AIMED (CURES BROWSER 1): the road the Guide gives (STRICT I 1): "press Designer mode on Forge, then Advanced" (the
  // owner's name "Designer mode", SITE-PAGE CREATE FIRST 6 unit 1); the first screen no longer draws an "Advanced" of its own
  await page.getByRole('button', { name: 'Designer mode', exact: true }).click({ timeout: 15000 });
  await page.getByRole('button', { name: 'Advanced', exact: true }).click({ timeout: 15000 });
  await settle(page);
  await page.evaluate(() => Promise.race([
    Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))),
    new Promise((r) => setTimeout(r, 5000)),
  ]));
}

/**
 * Start reading every animation frame: the field's value, each fold's open state and line, and the names of the groups
 * drawn and of those standing open in both panels (read before the frame paints, so it is what that frame shows).
 */
function startFrames() {
  const sec = document.querySelector('section[aria-labelledby="cr-constraints"]');
  const field = sec.querySelector('.cr-search input');
  const rec = { frames: [], stop: false };
  window.__echoRec = rec;
  const read = () => {
    const fold = (id) => {
      const head = sec.querySelector(`[data-section-id="${id}"] .sheet-fold-head`);
      return { open: head?.getAttribute('aria-expanded') === 'true', line: head?.textContent.trim() || '' };
    };
    const svc = sec.querySelector('[data-section-id="services"]');
    const inst = sec.querySelector('[data-section-id="institutions"]');
    const svcHeads = svc ? [...svc.querySelectorAll('button[aria-label$=" services"]')] : [];
    const instHeads = inst ? [...inst.querySelectorAll('button')].filter((b) => /[▴▾]$/.test(b.textContent.trim())) : [];
    const trade = sec.querySelector('[data-section-id="trade"]');
    const tradeHeads = trade ? [...trade.querySelectorAll('.cr-goods-head')] : [];
    return {
      v: field.value,
      y: Math.round(scrollY), // where the page stands (SITE-PAGE CREATE T, cure (e))
      folds: { institutions: fold('institutions'), services: fold('services') },
      drawn: svcHeads.length + instHeads.length + tradeHeads.length,
      // every group drawn, named as `open` names it (SITE-PAGE CREATE S, cure (d))
      names: [
        ...svcHeads.map((b) => `S:${b.getAttribute('aria-label').replace(/, (collapse|expand)$/, '')}`),
        ...instHeads.map((b) => `I:${b.querySelector('span').textContent.trim()}`),
        ...tradeHeads.map((b) => `T:${b.querySelector('.cr-goods-label').textContent.trim()}`),
      ],
      open: [
        ...svcHeads.filter((b) => b.getAttribute('aria-expanded') === 'true').map((b) => `S:${b.getAttribute('aria-label').replace(/, collapse$/, '')}`),
        ...instHeads.filter((b) => b.textContent.trim().endsWith('▾')).map((b) => `I:${b.querySelector('span').textContent.trim()}`),
        ...tradeHeads.filter((b) => b.textContent.trim().endsWith('▾')).map((b) => `T:${b.querySelector('.cr-goods-label').textContent.trim()}`),
      ],
    };
  };
  const tick = () => { if (rec.stop) return; rec.frames.push(read()); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

/** Stop reading and return the frames once the open groups have held for 30 frames (no further act of the page's). */
async function framesWhenStill(page) {
  await page.waitForFunction(() => {
    const f = window.__echoRec.frames;
    if (f.length < 31) return false;
    const last = f.slice(-30).map((x) => `${x.v}|${x.drawn}|${x.open.length}`);
    return last.every((k) => k === last[0]);
  }, null, { timeout: 20000, polling: 100 });
  return page.evaluate(() => { const r = window.__echoRec; r.stop = true; return r.frames; });
}

async function clearField(page) {
  await page.getByRole('textbox', { name: FIELD }).focus();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Backspace');
  await settle(page);
}

test.describe('every key\'s echo comes first (Chromium, 1440)', () => {
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Desktop Chromium arms: they set their own viewport');
  test.setTimeout(180_000);
  test.use({ reducedMotion: 'reduce' });

  // SET TO THE NEW TRUTH 2026-12-25 (SEARCH IDEAS): one letter asks nothing yet, as in every search of the site, so the key read in (1) is the
  // second ("t", then "e"), (2) types "ma" and "mar" where it typed "a" and "ab", and (3) reads from the second letter on.
  test('(1) from rest, the key paints its letter, the folds and their counts before any group opens; then every group drawn opens with no further act', async ({ page }) => {
    await openDesigner(page);
    await page.getByRole('textbox', { name: FIELD }).click();
    await page.keyboard.press('t');
    await settle(page);
    await page.evaluate(startFrames);
    await page.waitForFunction(() => window.__echoRec.frames.length > 2, null, { polling: 'raf' });
    await page.keyboard.press('e');
    const frames = await framesWhenStill(page);
    expect(frames[0].v === 't' && !frames[0].folds.institutions.open && !frames[0].folds.services.open, 'one letter opens nothing').toBe(true);
    const first = frames.find((f) => f.v === 'te');
    expect(first, 'a frame shows the letter').toBeTruthy();
    expect(first.folds.institutions.open && first.folds.services.open, 'the key\'s frame: both folds open').toBe(true);
    expect([first.folds.institutions.line, first.folds.services.line].every((l) => /\d+ matches?$/.test(l)), `the key's frame: both folds say their matches (${first.folds.institutions.line} / ${first.folds.services.line})`).toBe(true);
    expect(first.drawn, 'the key\'s frame draws the groups that hold a match').toBeGreaterThan(0);
    expect(first.open, 'the key\'s frame: no group stands open yet').toEqual([]);
    const last = frames[frames.length - 1];
    expect(last.v).toBe('te');
    expect(last.open.length, 'then every group drawn stands open, with no further act').toBe(last.drawn);
    expect(last.drawn).toBeGreaterThan(20);
  });

  test('(2) a stale text opens nothing: "ma" then "r" 80 ms apart, and "r" after "ma"\'s groups stand open', async ({ page }) => {
    await openDesigner(page);
    const field = page.getByRole('textbox', { name: FIELD });
    const cdp = await page.context().newCDPSession(page);
    const key = (k) => { // a real key, sent without waiting on the page
      const code = `Key${k.toUpperCase()}`; const vk = k.toUpperCase().charCodeAt(0);
      cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, text: k, unmodifiedText: k, windowsVirtualKeyCode: vk });
      cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
    };
    const openFor = async (text) => { // the groups a text opens, settled
      await field.click();
      await settle(page);
      await page.evaluate(startFrames);
      for (const k of text) key(k);
      const f = await framesWhenStill(page);
      await clearField(page);
      return new Set(f[f.length - 1].open);
    };
    const settledA = await openFor('ma');
    const settledAB = await openFor('mar');
    const onlyA = [...settledA].filter((g) => !settledAB.has(g));
    expect(onlyA.length, 'groups "ma" opens and "mar" does not (the arm has teeth)').toBeGreaterThan(10);
    const opens = { ma: settledA, mar: settledAB };
    const stale = (frames) => frames.filter((f) => opens[f.v]).flatMap((f) => f.open.filter((g) => !opens[f.v].has(g)).map((g) => `${f.v}: ${g}`));

    // "a" then "b" 80 ms later, from rest
    await field.click();
    await settle(page);
    await page.evaluate(startFrames);
    const t0 = Date.now();
    key('m'); key('a');
    await new Promise((r) => setTimeout(r, Math.max(0, 80 - (Date.now() - t0))));
    key('r');
    const quick = await framesWhenStill(page);
    expect(quick[quick.length - 1].v).toBe('mar');
    expect([...new Set(stale(quick))], 'typed 80 ms apart: no group open that the field\'s text does not open').toEqual([]);
    await clearField(page);

    // "b" after "a"'s groups stand open
    await field.click();
    await settle(page);
    await page.evaluate(startFrames);
    key('m'); key('a');
    await page.waitForFunction(() => { const f = window.__echoRec.frames; const l = f[f.length - 1]; return l && l.v === 'ma' && l.drawn > 0 && l.open.length === l.drawn; }, null, { timeout: 20000, polling: 'raf' });
    key('r');
    const late = await framesWhenStill(page);
    expect(late.some((f) => f.v === 'mar'), 'frames with "mar" were read').toBe(true);
    expect([...new Set(stale(late))], 'after "a"\'s groups opened: no group open that the field\'s text does not open').toEqual([]);
    expect(new Set(late[late.length - 1].open), 'and "ab"\'s groups stand open').toEqual(settledAB);
  });

  // SITE-PAGE CREATE S, cure (d) (E-42 point 3 (d)): A GROUP THAT STANDS OPEN AND HOLDS A MATCH STAYS OPEN THROUGH THE KEY.
  // Groups opened by hand in each panel (four categories, four houses, "Export Goods"), then 23 keys a quarter second
  // apart, on past the first letter and back, Backspaces among them ("arm", three Backspaces, "temple", six Backspaces,
  // "guild"; SITE-PAGE CREATE U, E-133 point 3 (a), the second reader's probe): in EVERY frame while the field holds a
  // text, every one of them that the frame draws (a group drawn under a text holds a match) stands open.
  test('(3) groups opened by hand that hold a match stand open in every frame while a text stands, past the first letter and back', async ({ page }) => {
    await openDesigner(page);
    for (const id of ['institutions', 'services', 'trade']) {
      await page.locator(`${SECTION} [data-section-id="${id}"] .sheet-fold-head`).click();
      await settle(page);
    }
    const inst = page.locator(`${SECTION} [data-section-id="institutions"] button`).filter({ hasText: /▴$/ });
    for (const k of [0, 1, 2, 3]) { await inst.nth(k).click(); await settle(page); }
    const svc = page.locator(`${SECTION} [data-section-id="services"] button[aria-label$=" services"]`);
    for (const k of [0, 1, 2, 3]) { await svc.nth(k).click(); await settle(page); }
    await page.locator(`${SECTION} [data-section-id="trade"] .cr-goods-head`).first().click();
    await settle(page);
    await page.evaluate(startFrames);
    await page.waitForFunction(() => window.__echoRec.frames.length > 2, null, { polling: 'raf' });
    const byHand = await page.evaluate(() => { const r = window.__echoRec; r.stop = true; return r.frames[r.frames.length - 1].open; });
    expect(byHand.length, 'nine groups opened by hand').toBe(9);
    await page.getByRole('textbox', { name: FIELD }).click();
    await settle(page);
    await page.evaluate(startFrames);
    const keys = [...'arm', 'Backspace', 'Backspace', 'Backspace', ...'temple', ...Array(6).fill('Backspace'), ...'guild'];
    for (const k of keys) { await page.keyboard.press(k); await page.waitForTimeout(250); }
    const frames = await framesWhenStill(page);
    expect(frames[frames.length - 1].v).toBe('guild');
    const first = frames.find((f) => f.v === 'ar');
    expect(first, 'a frame shows the two letters').toBeTruthy();
    const heldThere = byHand.filter((g) => first.names.includes(g));
    expect(heldThere.length, 'groups opened by hand that hold a match of "ar"').toBeGreaterThan(2);
    // every frame while a text stands: the groups opened by hand that it draws, and of those any it draws shut
    const read = frames.filter((f) => f.v.length > 1).map((f) => ({ v: f.v, held: byHand.filter((g) => f.names.includes(g)), open: f.open }));
    const texts = new Set(read.filter((f) => f.held.length > 0).map((f) => f.v));
    expect([...texts].filter((v) => v.length > 1).length, 'the arm reads hand-opened groups drawn under texts past the first letter').toBeGreaterThan(3);
    expect(texts.has('ar') && frames.some((f, k) => f.v === 'ar' && frames.slice(0, k).some((o) => o.v === 'arm')), 'and under a text a Backspace made').toBe(true);
    expect([...new Set(read.flatMap((f) => f.held.filter((g) => !f.open.includes(g)).map((g) => `${f.v}: ${g}`)))],
      'in every frame while a text stands, each group opened by hand that it draws stands open').toEqual([]);
  });

  // SITE-PAGE CREATE T, cure (e) (E-42 point 3 (e)): WHAT MATCHES IS IN THE WINDOW, read from three depths of Available
  // Services' open list (every house expanded). RE-AIMED (CURES BROWSER 2, the chair's ruling of 19:28 UTC on 2026-12-18,
  // (a)): once the text stands a matching row stands whole in the window, with no press and no scroll of the maker's; the
  // arm of the page's own move is retired by that ruling (the head of this file).
  test('(4) what matches is in the window: typed from three depths of a long open list, and never moved where a match stands in it', async ({ page }) => {
    const TEXT = 'temple';
    await openDesigner(page);
    await page.locator(`${SECTION} [data-section-id="services"] .sheet-fold-head`).click();
    await settle(page);
    await page.locator(`${SECTION} [data-section-id="services"]`).getByRole('button', { name: /Expand all/ }).first().click();
    await settle(page);
    const field = page.getByRole('textbox', { name: FIELD });
    const span = await page.evaluate((sel) => {
      const r = document.querySelector(`${sel} [data-section-id="services"]`).getBoundingClientRect();
      return { top: r.top + scrollY, bottom: r.bottom + scrollY };
    }, SECTION);
    expect(span.bottom - span.top, 'the long list is open').toBeGreaterThan(20000);
    // the window once the text stands: the matching rows in it (below the held field), and each fold's head and line
    const windowNow = () => page.evaluate(() => {
      const sec = document.querySelector('section[aria-labelledby="cr-constraints"]');
      const fieldBottom = sec.querySelector('.cr-search').getBoundingClientRect().bottom;
      // a matching row WHOLE in the window: below the held field's foot and above the window's (under a text every row a
      // panel draws is a match)
      const inView = [...sec.querySelectorAll('.cr-folds .sheet-fold-body [role="button"]')].filter((row) => {
        const r = row.getBoundingClientRect();
        return r.height > 0 && r.top >= fieldBottom - 0.5 && r.bottom <= innerHeight + 0.5;
      }).length;
      const folds = ['institutions', 'services', 'trade'].map((id) => {
        const head = sec.querySelector(`[data-section-id="${id}"] .sheet-fold-head`);
        return { id, top: head.getBoundingClientRect().top, shows: /\d+ match(es)?$/.test(head.textContent.trim()) };
      });
      return { fieldBottom, inView, folds };
    });
    // every move the page makes (a call that scrolls), with the field's text and the frames read when it is made: the
    // page shrinking under a text moves the scroll by itself, which is the browser's and no move of the page's
    await page.evaluate(() => {
      const calls = []; window.__echoMoves = calls;
      const sec = document.querySelector('section[aria-labelledby="cr-constraints"]');
      // where the element a move brings to stands once it is moved: its fold, how far under the held field's foot, and
      // the first fold whose line then shows a match
      const landed = (el) => (el instanceof Element ? {
        fold: el.closest('[data-section-id]')?.getAttribute('data-section-id') ?? null,
        head: el.classList.contains('sheet-fold-head'),
        under: Math.round(el.getBoundingClientRect().top - sec.querySelector('.cr-search').getBoundingClientRect().bottom),
        firstShowing: ['institutions', 'services', 'trade'].find((id) => /\d+ match(es)?$/.test(sec.querySelector(`[data-section-id="${id}"] .sheet-fold-head`).textContent.trim())) ?? null,
      } : {});
      for (const [o, k] of [[window, 'scrollTo'], [window, 'scrollBy'], [window, 'scroll'], [Element.prototype, 'scrollIntoView'], [Element.prototype, 'scrollTo'], [Element.prototype, 'scrollBy']]) {
        const was = o[k];
        o[k] = function moved(...a) {
          const rec = window.__echoRec;
          const call = { how: k, v: sec.querySelector('.cr-search input').value, n: rec && !rec.stop ? rec.frames.length : -1 };
          const out = was.apply(this, a);
          calls.push({ ...call, ...landed(this) });
          return out;
        };
      }
    });
    // a move made before the frame that first shows its text was read is painted in that key's own frame
    const keyFrameMoves = (frames, moves) => moves.filter((m) => m.n <= frames.findIndex((f) => f.v === m.v));
    const typeFrom = async (y) => {
      await page.evaluate((t) => window.scrollTo({ top: t, behavior: 'instant' }), y);
      await settle(page);
      await field.focus();
      await settle(page);
      await page.evaluate(() => { window.__echoMoves.length = 0; });
      await page.evaluate(startFrames);
      await page.keyboard.type(TEXT, { delay: 120 });
      const frames = await framesWhenStill(page);
      await page.waitForTimeout(600);  // past the region's pause
      await settle(page);
      const moves = await page.evaluate(() => window.__echoMoves.slice());
      return { frames, moves, seen: await windowNow() };
    };
    for (const depth of [0.3, 0.6, 0.9]) {
      const { frames, moves, seen } = await typeFrom(Math.round(span.top + (span.bottom - span.top) * depth));
      expect(frames[frames.length - 1].v).toBe(TEXT);
      expect(keyFrameMoves(frames, moves), `from ${depth}: never in a key's own frame`).toEqual([]);
      expect(moves.filter((m, k) => moves.findIndex((o) => o.v === m.v) !== k), `from ${depth}: never twice for one key`).toEqual([]);
      expect(seen.inView, `from ${depth}: once the text stands, a matching row stands whole in the window`).toBeGreaterThan(0);
      // RE-AIMED: Institutions shows a match too now (row 320, 47130622a8: the
      // houses are searched by the names they print, "Grand temple" among them);
      // OLD Services the first fold that shows one; NEW both, Institutions first as it stands first in the section
      expect(seen.folds.filter((f) => f.shows).map((f) => f.id), `from ${depth}: the folds that show a match`).toEqual(['institutions', 'services']);
      await clearField(page);
    }
    // at the section's top, a match stands in the window from the first key on: the page never moves
    const top = await page.evaluate((sel) => Math.round(document.querySelector(sel).getBoundingClientRect().top + scrollY - 120), SECTION);
    const still = await typeFrom(top);
    expect(still.seen.inView, 'at the top: a matching row stands in the window').toBeGreaterThan(0);
    expect(still.moves, 'at the top: the page never moves').toEqual([]);
    expect(still.frames.map((f) => f.y).filter((y) => y !== still.frames[0].y), 'at the top: the page never moves').toEqual([]);
  });
});

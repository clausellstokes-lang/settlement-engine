// R1, R2, R4: the five guarantees read on /create, base beside tip, at the three phones and the desk.
// Keyboard: mode A sets the inline property as the builders did; mode B shrinks a stand-in
// visualViewport so the product's own listener writes it. Output: one JSON line per reading.
const fs = require('fs');
const { URLS, PHONES, browser, context, settle, frames, snapInPage } = require('./pd-lib.cjs');

const OUT = process.argv[2] || 'pd-r1.jsonl';
const TREES = (process.env.PD_TREES || 'base,tip').split(',');
const SIZES = process.env.PD_SIZES ? process.env.PD_SIZES.split(',').map((s) => s.split('x').map(Number)) : PHONES;
const LIFTS = [0, 30, 45, 150, 300];
const out = fs.createWriteStream(OUT);
const rec = (o) => out.write(JSON.stringify(o) + '\n');

async function setLift(page, mode, L) {
  if (mode === 'A') {
    await page.evaluate((L) => {
      const el = document.querySelector('[style*="--sf-door-kbd-inset"]');
      if (el) el.style.setProperty('--sf-door-kbd-inset', `${L}px`);
    }, L);
  } else {
    await page.evaluate((L) => window.__pdKbd(L), L);
  }
  await frames(page);
}

async function liftTable(page, mode) {
  const rows = [];
  for (const L of LIFTS) {
    await setLift(page, mode, L);
    const s = await page.evaluate(snapInPage);
    const edge = s.ih - L;
    const ctl = (s.ctrls || []).map((c) => `${c.name.slice(0, 12)}:${Math.round(edge - (c.box[1] + c.box[3]))}`);
    rows.push({ L, kbdVar: s.dlg && s.dlg.kbdVar, pb: s.dlg && s.dlg.pb, rowFoot: s.row ? Math.round(s.row[1] + s.row[3]) : null, gap: s.row ? Math.round(edge - (s.row[1] + s.row[3])) : null, gapToBar: s.row && s.barTop != null ? Math.round(s.barTop - (s.row[1] + s.row[3])) : null, box: s.dlg && s.dlg.box, ctlGaps: ctl });
  }
  await setLift(page, mode, 0);
  return rows;
}

async function tapTab(page, phone) {
  const tab = page.getByRole('button', { name: 'Ask the Surveyor', exact: true });
  try {
    if (phone) await tab.tap({ timeout: 2500 }); else await tab.click({ timeout: 2500 });
  } catch (e) {
    // The tab's own point is taken by another element: say so, then press it by script.
    rec({ note: 'TAB NOT TAPPABLE AT ITS POINT', url: page.url(), why: String(e.message).split('\n').filter((l) => /intercepts/.test(l)).slice(0, 1).join('').trim().slice(0, 200) });
    await tab.evaluate((el) => el.click());
  }
  await page.getByRole('textbox').filter({ has: page.locator('xpath=self::textarea') }).first().waitFor({ timeout: 5000 }).catch(() => {});
  await frames(page);
}

async function run() {
  const b = await browser();
  for (const tree of TREES) {
    for (const [w, h] of SIZES) {
      const phone = w < 640;
      for (const mode of (phone ? ['A', 'B'] : ['A'])) {
        const ctx = await context(b, { w, h, phone: phone || process.env.PD_FORCE_TOUCH === '1', signedIn: true, vvStub: mode === 'B' });
        const page = await ctx.newPage();
        const errs = [];
        page.on('pageerror', (e) => errs.push(String(e).slice(0, 120)));
        await page.goto(URLS[tree] + '/create');
        await settle(page);
        const key = { tree, size: `${w}x${h}`, mode };
        if (mode === 'A') rec({ ...key, state: 'rest', s: await page.evaluate(snapInPage) });
        await tapTab(page, phone);
        const first = await page.evaluate(snapInPage);
        if (mode === 'A') rec({ ...key, state: 'first', s: first });
        if (phone) rec({ ...key, state: 'first-lifts', rows: await liftTable(page, mode) });
        const box = page.locator('.sf-door-panel textarea').first();
        await box.fill('half a thought');
        await frames(page);
        if (mode === 'A') rec({ ...key, state: 'first-typed', s: await page.evaluate(snapInPage) });
        // P44: the first-open close by touch, the draft, focus, the page beneath.
        if (mode === 'A') {
          const close = page.locator('.sf-door-panel button[aria-label="Close the Surveyor"]');
          const n = await close.count();
          const p44 = { closeCount: n };
          if (n) {
            const sheet = first.dlg.box;
            await page.evaluate(() => {
              window.__pdClicks = [];
              document.addEventListener('click', (e) => { const t = e.target; window.__pdClicks.push(`${t.tagName.toLowerCase()}.${String(t.className || '').split(' ')[0]}${t.closest('.sf-door-panel, .sf-door-tab') ? ' DOOR' : ''}`); }, true);
            });
            if (phone) await close.tap(); else await close.click();
            await frames(page);
            const after = await page.evaluate(snapInPage);
            p44.dialogAfter = after.dlg ? after.dlg.cls : null;
            p44.focusAfter = after.active;
            p44.tabAfter = after.tab && { vis: after.tab.vis, cls: after.tab.cls };
            const cx = sheet[0] + sheet[2] / 2, cy = sheet[1] + sheet[3] / 2;
            p44.atSheetCentre = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? `${e.tagName.toLowerCase()}.${String(e.className || '').split(' ')[0]}${e.closest('.sf-door-panel, .sf-door-tab') ? ' DOOR' : ''}` : 'nothing'; }, [cx, cy]);
            await page.evaluate(() => { window.__pdClicks = []; });
            if (phone) await page.touchscreen.tap(cx, cy); else await page.mouse.click(cx, cy);
            await frames(page);
            p44.tapTarget = await page.evaluate(() => window.__pdClicks.slice());
            p44.dialogAfterPageTap = await page.evaluate(() => !!document.querySelector('.sf-door-panel'));
            await tapTab(page, phone);
            p44.draftOnReopen = await page.locator('.sf-door-panel textarea').first().inputValue().catch(() => 'NO BOX');
          }
          rec({ ...key, state: 'p44', p44 });
        }
        // The grown log: one send.
        await box.fill('Who rules here?');
        const send = page.locator('.sf-door-panel button[aria-label="Send"]');
        if (await send.count()) {
          try { if (phone) await send.tap({ timeout: 2500 }); else await send.click({ timeout: 2500 }); } catch (e) {
            rec({ ...key, note: 'SEND NOT TAPPABLE AT ITS POINT', why: String(e.message).split('\n').filter((l) => /intercepts/.test(l)).slice(0, 1).join('').trim().slice(0, 200) });
            await send.evaluate((el) => el.click());
          }
        } else await box.press('Enter');
        await page.locator('.sf-door-panel--chat').first().waitFor({ timeout: 10000 }).catch(() => {});
        await page.waitForTimeout(600);
        await frames(page);
        if (mode === 'A') rec({ ...key, state: 'grown', s: await page.evaluate(snapInPage) });
        if (phone) rec({ ...key, state: 'grown-lifts', rows: await liftTable(page, mode) });
        if (errs.length) rec({ ...key, state: 'pageerrors', errs });
        await ctx.close();
      }
    }
  }
  await b.close();
  out.end();
}
run().catch((e) => { console.error(e); process.exit(1); });

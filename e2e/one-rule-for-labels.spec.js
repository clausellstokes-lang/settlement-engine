/**
 * e2e/one-rule-for-labels.spec.js: A LABEL STANDS IN ONE COLUMN AND EVERYTHING IT LABELS STARTS IN THE NEXT (the owner, 2026-12-25, on
 * the head of the Resources page: "the spacing looks not uniform or consistent"; styles/organicDevices.css, --lk-label).
 *
 * On a saved settlement's page, on every tab, at the desk: whatever stands beside a label (a field's value, a list's first name, an
 * entry's words beside its key) begins at ONE x for the whole page, and the labels at one x. At a phone's width a value stands under
 * its label and begins where the label does, or on the label's own line (Magic).
 * Not read: a label that opens a sentence inside an entry ("Via: Road"), which is part of the sentence; and Foundations, whose measures
 * stand in columns of their own (the owner's order of 2026-09-19), each word at its column's right edge: that edge is read instead.
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, prepare, settle } from './support/pageProof.js';

test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Chromium: it sets its own windows');

/** What each label of the open tab names, by its place: where the label begins, where the named thing begins and ends, and whether it stands beside. */
function readLabels(id) {
  const panel = document.querySelector(`#sf-panel-${id}`);
  const out = [];
  const put = (kind, label, thing) => {
    if (!label || !thing || !label.checkVisibility() || !thing.checkVisibility() || !label.textContent.trim()) return;
    const range = document.createRange(); range.selectNodeContents(thing);
    const r = [...range.getClientRects()].find((x) => x.width > 1);
    if (!r) return;
    const l = label.getBoundingClientRect();
    out.push({ kind, label: label.textContent.trim(), at: Math.round(l.left), x: Math.round(r.left), end: Math.round(thing.getBoundingClientRect().right), beside: r.top < l.bottom - 2 });
  };
  for (const row of panel.querySelectorAll('.lk-fields__row')) put(row.matches('.lk-foundations-row') ? 'measure' : 'field', row.querySelector('.lk-fields__label'), row.querySelector('.lk-fields__label')?.nextElementSibling);
  for (const roll of panel.querySelectorAll('.lk-roll')) put('list', roll.querySelector('.lk-roll__label'), roll.querySelector('.lk-roll__item'));
  for (const key of panel.querySelectorAll('.lk-entry__key')) put('entry', key, key.nextElementSibling);
  return out;
}

/** Open every tab of the saved settlement in turn; `read` gets the tab's id and what its labels name. */
async function everyTab(page, read) {
  const groups = page.locator('[aria-label="Dossier sections"] [role="tab"]');
  await groups.first().waitFor({ timeout: 45_000 });
  let tabs = 0;
  for (let g = 0; g < await groups.count(); g += 1) {
    await groups.nth(g).click();
    const subs = page.locator('[aria-label="Dossier pages"] [role="tab"]');
    await subs.first().waitFor();
    for (let i = 0; i < await subs.count(); i += 1) {
      const id = String(await subs.nth(i).getAttribute('id')).replace(/^sf-tab-/, '');
      await subs.nth(i).click();
      await page.waitForFunction((t) => (document.querySelector(`#sf-panel-${t}`)?.textContent || '').length > 0 && !document.querySelector(`#sf-panel-${t} [aria-busy="true"]`), id, { timeout: 20_000 });
      await settle(page);
      read(id, await page.evaluate(readLabels, id));
      tabs += 1;
    }
  }
  return tabs;
}

for (const [width, height] of [[1440, 900], [1920, 1080], [390, 844]]) {
  test(`at ${width}: on every page of the dossier what a label names begins in one place`, async ({ browser }) => {
    test.setTimeout(180_000);
    const phone = width < 600;
    const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', isMobile: phone, hasTouch: phone });
    const page = await ctx.newPage();
    await prepare(page, { who: 'free', seed: ['save'], server: 'e2e' }, await makeSettlement(process.cwd()), `labels@${width}`);
    await page.goto('/settlements/proof-save-1', { waitUntil: 'load', timeout: 45_000 });
    const wrong = []; const read = {};
    const tabs = await everyTab(page, (id, all) => {
      read[id] = all.length;
      const mine = all.filter((l) => l.kind !== 'measure');
      const said = (l) => `${id}: ${l.kind} "${l.label}" at ${l.at}, its words at ${l.x}`;
      if (phone) {
        wrong.push(...mine.filter((l) => (l.beside ? l.x <= l.at : l.x !== l.at)).map(said));
        return;
      }
      const beside = mine.filter((l) => l.beside);
      const xs = [...new Set(beside.map((l) => l.x))];
      if (xs.length > 1) wrong.push(...beside.map(said));
      const at = [...new Set(beside.filter((l) => l.kind !== 'entry').map((l) => l.at))]; // an entry's key stands at the right of its column
      if (at.length > 1) wrong.push(`${id}: the labels begin at ${at.join(', ')}`);
      const ends = new Map();
      for (const m of all.filter((l) => l.kind === 'measure')) ends.set(m.at, [...new Set([...(ends.get(m.at) || []), m.end])]);
      for (const [column, e] of ends) if (e.length > 1) wrong.push(`${id}: the measures of the column at ${column} end at ${e.join(', ')}`);
    });
    expect(tabs, 'presence control: every page was opened').toBeGreaterThan(20);
    for (const id of ['resources', 'magic', 'power', 'economics', 'history', 'daily_life', 'substrate']) expect(read[id], `presence control: ${id} has labels`).toBeGreaterThan(id === 'economics' ? 0 : 2);
    expect(wrong).toEqual([]);
    await ctx.close();
  });
}

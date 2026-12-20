// CURES AFTER 16, item (32): the Compendium's Operations hidden, measured on the built site (`vite build --mode e2e`,
// `vite preview`). node c32Operations.measure.mjs <base>: the front page's tile names; where /compendium/operations and an
// operation's address end and what they draw; the A to Z's count and its Operation rows; the front page's search for an
// operation's label.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
const [BASE] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const go = async (path) => { await p.goto(BASE + path); await p.waitForTimeout(2500); };
await go('/compendium');
console.log('tiles:', (await p.locator('[data-tile-name]').allTextContents()).join(' | '));
for (const path of ['/compendium/operations', '/compendium/op-load-state', '/compendium?tab=operations', '/compendium#operations']) {
  await go(path);
  console.log(`${path} -> ${new URL(p.url()).pathname}${new URL(p.url()).search}${new URL(p.url()).hash}; front page drawn: ${await p.locator('nav[aria-label="Compendium sections"]').count() > 0}; #operations: ${await p.locator('#operations').count()}`);
}
await go('/compendium/a-z');
const az = await p.locator('#az').innerText();
console.log('a-z:', az.match(/(\d+)\s+entries/)?.[1], 'entries; Operation rows:', (az.match(/Operation\b/g) || []).length, '; links to operations:', await p.locator('#az a[href^="/compendium/operations"]').count());
await go('/compendium');
const field = p.locator('input').first(); await field.fill('Load'); await p.waitForTimeout(800);
console.log('search "Load":', (await p.locator('[role="option"], [role="listbox"] li').allTextContents()).slice(0, 12).join(' | ') || '(no list)');
await b.close();

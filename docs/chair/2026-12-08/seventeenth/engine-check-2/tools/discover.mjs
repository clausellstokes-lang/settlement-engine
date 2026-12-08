#!/usr/bin/env node
/**
 * discover.mjs — one forge on Create, then the result page's controls, the notices and the service calls.
 *   node discover.mjs <seed.json> <who> [<size label>] [--tab <tab name>]...
 */
import { openAs } from './browser.mjs';
const [seedFile, who, size] = process.argv.slice(2);
const tabs = process.argv.flatMap((a, i, all) => (a === '--tab' ? [all[i + 1]] : []));
const b = await openAs({ who, seedFile });
await b.goto('/create');
if (size) await b.page.getByRole('button', { name: new RegExp(`^${size}`) }).first().click();
const forge = b.page.getByRole('button', { name: /^(Forge a town|Generate a|Forge a|Forge)/ }).first();
console.log('forge control:', await forge.textContent());
await forge.click();
await b.page.waitForTimeout(8000);
console.log('calls:', JSON.stringify(b.calls));
console.log('said:', JSON.stringify(await b.said()));
console.log('controls:', (await b.buttons(90)).join(' | '));
await b.page.getByRole('button', { name: /^Close$/ }).first().click({ timeout: 2000 }).catch(() => {});
for (const t of tabs) {
  await b.page.getByRole('button', { name: new RegExp(`^${t}`, 'i') }).first().click({ timeout: 5000 }).catch((e) => console.log(`no ${t}`));
  await b.page.waitForTimeout(1500);
  console.log(`tab ${t}:`, (await b.buttons(90)).join(' | '));
}
if (b.errors.length) console.log('ERRORS', JSON.stringify(b.errors.slice(0, 6)));
await b.close();

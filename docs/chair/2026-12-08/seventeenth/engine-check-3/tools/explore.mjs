#!/usr/bin/env node
/**
 * explore.mjs — print the visible controls of each page, for a visitor or a seeded account.
 *   node explore.mjs <seed.json> <who> <path> [<path>...]
 */
import { openAs } from './browser.mjs';
const [seedFile, who, ...paths] = process.argv.slice(2);
const b = await openAs({ who, seedFile });
for (const p of paths) {
  await b.goto(p);
  await b.page.waitForTimeout(1500);
  console.log(`== ${who} ${p} → ${b.page.url().replace('http://localhost:4173', '')}`);
  console.log((await b.buttons(70)).join(' | '));
}
if (b.errors.length) console.log('ERRORS', b.errors.slice(0, 8));
await b.close();

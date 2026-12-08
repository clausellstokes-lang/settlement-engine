#!/usr/bin/env node
/** probe2.mjs — open Create's Advanced form signed in and list its controls matching a pattern. */
import { openAs } from './browser.mjs';
const [seedFile, who, pattern] = process.argv.slice(2);
const b = await openAs({ who, seedFile });
await b.goto('/create');
await b.page.getByRole('button', { name: /^Advanced Generate/ }).first().click();
await b.page.waitForTimeout(2500);
for (const n of [/Institutions/, /Available Services/]) { await b.page.getByRole('button', { name: n }).first().click().catch(() => {}); await b.page.waitForTimeout(800); }
const all = b.page.getByRole('button', { name: /^Force All$/ }); console.log('force-all buttons', await all.count()); for (let i = 0; i < await all.count(); i += 1) { await all.nth(i).click(); await b.page.waitForTimeout(500); }
await b.page.waitForTimeout(1000);
console.log('said', JSON.stringify(await b.said()));
const re = new RegExp(pattern, 'i');
console.log((await b.buttons(400)).filter((s) => re.test(s)).join(' | '));
await b.close();

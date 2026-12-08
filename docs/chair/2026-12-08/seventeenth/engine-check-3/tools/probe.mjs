#!/usr/bin/env node
/** probe.mjs — forge on Create, then run a page-side expression and print it (a look at the DOM). */
import { openAs } from './browser.mjs';
const [seedFile, who, size, expr] = process.argv.slice(2);
const b = await openAs({ who, seedFile });
await b.goto('/create');
if (size) await b.page.getByRole('button', { name: new RegExp(`^${size}`) }).first().click();
await b.page.getByRole('button', { name: /^(Forge a town|Generate a|Forge a|Forge)/ }).first().click();
await b.page.getByRole('button', { name: /Regenerate draft/ }).first().waitFor({ timeout: 30000 }).catch(() => console.log('no town shown')); await b.page.waitForTimeout(1500);
console.log(await b.page.evaluate(expr));
await b.close();

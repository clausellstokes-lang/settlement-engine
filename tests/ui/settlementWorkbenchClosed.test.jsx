/** @vitest-environment jsdom */
/**
 * THE SETTLEMENT WORKBENCH IS CLOSED (the twenty-sixth chair's order of 2026-12-24, CHRONICLE 2): its presses change a settlement by a road that leaves
 * no line in the Chronicle. No flag opens it: not one in the address, not one a browser stores. Its own cases open it by a module double.
 */
import { afterEach, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { flag, setFlagOverride } from '../../src/lib/flags.js';
import { SETTLEMENT_WORKBENCH_OPEN, workbenchOpen } from '../../src/components/dossier/settlementWorkbenchOpen.js';

afterEach(() => { setFlagOverride('settlementWorkbench', null); localStorage.clear(); window.history.replaceState(null, '', '/'); });

test('no flag opens it, from the address or from storage', () => {
  expect(SETTLEMENT_WORKBENCH_OPEN).toBe(false);
  localStorage.setItem('flag.settlementWorkbench', 'true');
  window.history.replaceState(null, '', '/?flag.settlementWorkbench=true');
  setFlagOverride('settlementWorkbench', true);
  expect(flag('settlementWorkbench'), 'anchored: the flag itself is set').toBe(true);
  expect(workbenchOpen()).toBe(false);
});

test('every place that asks for it asks the constant, never the flag', () => {
  /** @type {string[]} */
  const files = [];
  const walk = (/** @type {string} */ dir) => { for (const name of readdirSync(dir)) { const p = join(dir, name); if (statSync(p).isDirectory()) walk(p); else if (/\.(js|jsx)$/.test(name)) files.push(p); } };
  walk('src');
  const having = (/** @type {RegExp} */ re) => files.filter((p) => re.test(readFileSync(p, 'utf8'))).map((p) => p.split('\\').join('/')).sort();
  expect(having(/[fF]lag\(\s*['"]settlementWorkbench['"]\s*\)/)).toEqual(['src/components/dossier/settlementWorkbenchOpen.js']);
  expect(having(/workbenchOpen\(\)/)).toEqual(['src/components/OutputContainer.jsx', 'src/components/new/npcComponents.jsx', 'src/components/new/tabs/NPCsTab.jsx']);
});

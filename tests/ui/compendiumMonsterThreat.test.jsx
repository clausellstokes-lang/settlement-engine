/**
 * @vitest-environment jsdom
 *
 * tests/ui/compendiumMonsterThreat.test.jsx — Compendium-completion Wave F pin.
 *
 * THE LIE: the compendium listed four Monster Threat rows (Safe / Frontier / Dangerous
 * / Plagued), but the engine's canonical vocabulary is THREE arms heartland / frontier
 * / plagued (config display names Safe Heartland / Active Frontier / Embattled Region).
 * 'Safe' and 'Dangerous' were phantom rungs (the same class as the phantom 'Affluent'
 * prosperity rung). This pins the compendium to the PRODUCER surface so the lie cannot
 * return, and stays true after the queued T4 deriveSystemState fixes:
 *   1. The config panel (the producer) offers exactly heartland/frontier/plagued.
 *   2. The Tiers tab renders the three display names and NO phantom 'Dangerous' rung.
 *   3. No archetype condition string references a phantom threat arm.
 */
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { TiersTab } from '../../src/components/compendium/CatalogTabs.jsx';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const CANONICAL_ARMS = ['heartland', 'frontier', 'plagued'];
// STRICT E 2 (ruled 17:46 UTC): Create's words now, letter for letter (old 'Safe Heartland', 'Active Frontier', 'Embattled Region').
const DISPLAY_NAMES = ['Safe heartland', 'Active frontier', 'Embattled region'];

/** RE-AIMED (2026-12-22, FORM 1; the dropdown is a group of pressed choices): the one list the group offers. */
const threatRow = (src) => src.match(/^const THREAT_CHOICES=.*$/m)?.[0] || '';

afterEach(cleanup);

describe('compendium monster threat — bound to the producer, no phantom rungs', () => {
  test('the config panel (producer) offers exactly the three canonical arms', () => {
    const cfg = readFileSync(join(ROOT, 'src/components/ConfigurationPanel.jsx'), 'utf8');
    for (const arm of CANONICAL_ARMS) {
      expect(threatRow(cfg).includes(`['${arm}',`), `config panel missing monsterThreat value "${arm}"`).toBe(true);
    }
    // The phantom arms are not options the producer emits.
    expect([...threatRow(cfg).matchAll(/\['(\w+)'/g)].map((m) => m[1])).toEqual(['random_threat', ...CANONICAL_ARMS]);
  });

  test('the Tiers tab renders the three display names and no phantom Dangerous rung', () => {
    const cfg0 = readFileSync(join(ROOT, 'src/components/ConfigurationPanel.jsx'), 'utf8');
    const { container } = render(<TiersTab />);
    const text = container.textContent || '';
    for (const name of DISPLAY_NAMES) {
      expect(text.includes(name), `Tiers tab missing threat display name "${name}"`).toBe(true);
    }
    // STRICT E 2 (row 77, moved with its string): the note no longer names the three keys
    // (old: "The regional threat, set when a settlement is forged. It has three arms (heartland,
    // frontier, plagued)."; new: "Chosen in Create under Regional Threat, or rolled when a settlement is forged."). The binding the
    // keys carried is held tighter instead: each display name the tab prints is, letter for letter,
    // the label Create's control gives its arm.
    expect(text.includes('How dangerous the country around a settlement is. More danger makes walls, a militia and a siege more likely.')).toBe(true);
    expect(cfg0.includes('<ChoiceGroup label="Regional threat" options={THREAT_CHOICES}'), 'the note names the control as Forge prints it').toBe(true);
    const cfg = readFileSync(join(ROOT, 'src/components/ConfigurationPanel.jsx'), 'utf8');
    CANONICAL_ARMS.forEach((arm, i) => {
      expect(threatRow(cfg).includes(`['${arm}','${DISPLAY_NAMES[i]}']`), `Create's "${arm}" is not labelled "${DISPLAY_NAMES[i]}"`).toBe(true);
    });
  });

  test('no archetype names a threat under a phantom word', () => {
    // sheet 11, row 1377: an archetype says its threat in a sentence ("in an embattled region", "on the frontier", "in the settled
    // heartland"), one of the three of the Forge, and holds no key form
    const THREATS = ['embattled region', 'frontier', 'settled heartland'];
    let named = 0;
    for (const a of CD.archetypes.entries) {
      expect(/threat:|plagued/i.test(a.desc), `archetype "${a.name}" keeps a key form`).toBe(false);
      for (const word of ['heartland', 'frontier', 'embattled', 'dangerous']) {
        if (a.desc.toLowerCase().includes(word)) expect(THREATS.some((n) => a.desc.includes(n)), `archetype "${a.name}" names a threat outside the three`).toBe(true);
      }
      if (THREATS.some((n) => a.desc.includes(n))) named += 1;
    }
    expect(named).toBe(8);
  });
});

/** @vitest-environment jsdom */
/**
 * tests/design/galleryFilterNames.census.test.jsx — P12 of the sixteenth chair's site
 * defects (section C): a Gallery filter chip names a value as Create names it.
 *
 * Measured before the cure (/gallery, signed out, 1440): the Terrain chips read
 * "Plains", "Forest", "Hills", "Riverside", "Desert" where Create's select reads
 * "Plains / Farmland", "Forest / Woodland", "Rolling Hills", "River Valley",
 * "Desert / Arid"; the Culture chips read "Germanic" where Create reads
 * "Germanic-inspired". One thing, one name: Create's.
 *
 * Create's terrain words are read from ConfigurationPanel.jsx's own TERRAIN_CHOICES rows,
 * so the census holds the two together whichever side moves first. Its culture
 * words come from CULTURE_PROFILES, the one home both now read. Magic and
 * Prosperity have no counterpart a reader sets on Create, and are not held here.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import GallerySidebar from '../../src/components/gallery/GallerySidebar.jsx';
import { orderByName } from '../../src/design/organic/lookOrder.js';
import { TERRAIN_OPTIONS, CULTURE_OPTIONS } from '../../src/components/gallery/galleryUtils.js';
import { CULTURE_PROFILES } from '../../src/domain/cultureProfiles.js';

const noop = () => {};

function createTerrainLabels() {
  const src = readFileSync(join(process.cwd(), 'src/components/ConfigurationPanel.jsx'), 'utf8');
  const out = {};
  // RE-AIMED 2026-12-22 (RUN 2, c1b15737a0: the form's Terrain is a group of choices, no drop-down): Create's words are its TERRAIN_CHOICES rows
  const rows = src.match(/const TERRAIN_CHOICES=.*/)?.[0] ?? '';
  for (const m of rows.matchAll(/\['([a-z_]+)','([^']+)'\]/g)) {
    if (TERRAIN_OPTIONS.includes(m[1])) out[m[1]] = m[2];
  }
  return out;
}

// RE-KEYED (SITE-PAGE GALLERY 2, 2026-12-08): the accepted composition draws each group as a fold (`details`)
// under its head (`summary`) with its values as tick boxes, where it drew chips (buttons) under an h3 in a section.
// The census reads the same thing, the printed name of every value of the group, from the new form.
function chipsUnder(container, heading) {
  const s = [...container.querySelectorAll('summary')].find((el) => el.textContent.startsWith(heading));
  return within(s.closest('details')).getAllByRole('checkbox', { hidden: true }).map((b) => b.closest('label').textContent.trim());
}

describe('P12: the Gallery names a filter value as Create names it', () => {
  afterEach(() => cleanup());

  it('every Terrain chip reads Create’s word for the same terrain', () => {
    const create = createTerrainLabels();
    expect(Object.keys(create).sort()).toEqual([...TERRAIN_OPTIONS].sort());
    const { container } = render(<GallerySidebar filters={{}} onToggleArray={noop} onToggleBool={noop} onClear={noop} isSignedIn={false} />);
    expect(chipsUnder(container, 'Terrain')).toEqual(orderByName(TERRAIN_OPTIONS.map((v) => create[v]), (w) => w)); // LISTS 129: A to Z
  });

  it('every Culture chip reads Create’s word for the same tradition', () => {
    const { container } = render(<GallerySidebar filters={{}} onToggleArray={noop} onToggleBool={noop} onClear={noop} isSignedIn={false} />);
    expect(chipsUnder(container, 'Culture')).toEqual(orderByName(CULTURE_OPTIONS.map((v) => CULTURE_PROFILES[v].label), (w) => w)); // LISTS 130: A to Z
  });
});

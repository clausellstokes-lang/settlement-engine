/** @vitest-environment jsdom */
/**
 * mendSmallTruths.test.jsx: SMALL PLACES WHERE THE PAGE SAID WHAT IT DOES NOT DO (MEND 1, unit (F); the twenty-fifth chair's
 * message of 22:54 UTC on 2026-12-21). (F2) the link field's example prints its sign, not the sign's escape; (F3) the Library's
 * search finds a size by the word the shelf prints; (F4) a frozen campaign's date in the site's own form.
 */
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { applyLibraryFilters } from '../../src/components/library/LibraryToolbar.jsx';
import { CampaignFolder } from '../../src/components/settlements/CampaignFolder.jsx';

afterEach(cleanup);

describe('(F2) a quoted JSX attribute prints no escape letter for letter', () => {
  it('no attribute of any component holds a backslash escape in its quotes', () => {
    const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.jsx') ? [join(dir, e.name)] : []));
    const files = walk(join(process.cwd(), 'src'));
    expect(files.length).toBeGreaterThan(300);
    const faults = files.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/\s[A-Za-z-]+="[^"\n]*\\u[0-9a-fA-F]{4}[^"\n]*"/g)].map((m) => `${f}: ${m[0].trim()}`));
    expect(faults).toEqual([]);
  });
});

describe('(F3) the Library\'s search reads the size as it is printed', () => {
  const saves = [{ id: 'a', name: 'Zqa', tier: 'thorp' }, { id: 'b', name: 'Zqb', tier: 'town' }];
  const found = (query) => applyLibraryFilters(saves, { query }).map((s) => s.id);
  it('"thorpe" finds a thorpe, and the stored word still does', () => {
    expect(found('Thorpe')).toEqual(['a']);
    expect(found('thorp')).toEqual(['a']);
    expect(found('town')).toEqual(['b']);
  });
});

describe('(F4) a frozen campaign\'s date', () => {
  it('reads in the site\'s own form', () => {
    render(<CampaignFolder campaign={{ id: 'c1', name: 'Zq Realm', accessState: 'inactive_plan', retentionExpiresAt: '2027-03-21T12:00:00Z' }} settlements={[]} canManageCampaigns />);
    // RE-AIMED 2026-12-22 (RUN 2, rows 768 and 803): the line says when it is deleted and what keeps it, the date in the site's long form
    expect(document.body.textContent).toContain('Frozen. Subscribe to Cartographer again before 21 March 2027, or it is deleted.');
  });
});

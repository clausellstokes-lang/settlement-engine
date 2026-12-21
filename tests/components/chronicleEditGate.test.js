/**
 * chronicleEditGate.test.js — owner requirement: the Narrative Chronicles
 * panel is edit-mode chrome. It must NOT render in the read-only View —
 * only when "Edit Dossier" is active.
 *
 * SettlementDetail historically rendered ChroniclePanel twice: once
 * inside the `{editMode && (<>…</>)}` chrome block and once inside the
 * `{!editMode && (…)}` read view. The read-only site was removed
 * (2026-06-11); these tests pin that removal structurally, in the same
 * source-level style as provenanceEditGate.test.js (mounting the full
 * SettlementDetail would require mocking the entire store).
 *
 * Markers (each unique in SettlementDetail.jsx at the relevant range):
 *   • `{editMode && (<>`  — edit-mode chrome gate open
 *   • `</>)}`             — first occurrence after the open = gate close
 *                           (an earlier `</>)}` exists in the header button
 *                           row, so the search MUST start at the gate open)
 *   • `{!editMode && (`   — read-only View gate open
 *
 * Also pins the owner rename (2026-06-11): the panel's user-facing copy
 * says "Narrative Chronicles", not bare "Chronicle".
 */

import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const COMPONENTS_ROOT = join(process.cwd(), 'src', 'components');
const DETAIL_PATH = join(COMPONENTS_ROOT, 'SettlementDetail.jsx');
const PANEL_PATH = join(COMPONENTS_ROOT, 'ChroniclePanel.jsx');
// Factory, not a shared constant — `g`-flagged regexes are stateful
// (`lastIndex` persists across .test() calls), which would corrupt the
// per-file filter below.
const renderSite = () => /<ChroniclePanel\b/g;

const EDIT_GATE_OPEN = '{editMode && (<>';
const EDIT_GATE_CLOSE = '</>)}';
const READ_GATE_OPEN = '{!editMode && (';

function walk(dir) {
  return readdirSync(dir).flatMap(entry => {
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) return walk(path);
    return /\.(js|jsx)$/.test(entry) ? [path] : [];
  });
}

describe('ChroniclePanel is exclusively Edit Dossier chrome', () => {
  // RE-AIMED (the owner's order of 13:15 UTC, the chair's ruling of 14:02 UTC on 2026-12-20: the old paid editor left the site, EDITOR OUT 1):
  // old, SettlementDetail.jsx was the one component that rendered it, inside the editMode gate; new, no component renders it.
  test('no component renders it (the old editor, its one home, left the site)', () => {
    const renderers = walk(COMPONENTS_ROOT)
      .filter(path => renderSite().test(readFileSync(path, 'utf8')));

    expect(renderers).toEqual([]);
  });

  // RE-AIMED (the owner's order of 13:15 UTC, the chair's ruling of 14:02 UTC on 2026-12-20: the old paid editor left the site, EDITOR OUT 1):
  // old, the single render site sat inside the editMode gate; new, the page has no render site and no editMode gate at all.
  test('the saved page has no render site and no editMode gate', () => {
    const source = readFileSync(DETAIL_PATH, 'utf8');

    expect([...source.matchAll(renderSite())]).toHaveLength(0);
    expect(source.indexOf(EDIT_GATE_OPEN)).toBe(-1);
  });

  // RE-AIMED (the owner's order of 13:15 UTC, the chair's ruling of 14:02 UTC on 2026-12-20: the old paid editor left the site, EDITOR OUT 1):
  // old, the read-only View block (from its gate to the end) held no ChroniclePanel; new, the whole page holds none.
  test('the read-only View block contains no ChroniclePanel', () => {
    const source = readFileSync(DETAIL_PATH, 'utf8');

    expect(source.indexOf(READ_GATE_OPEN), 'the read face is the page, unwrapped').toBe(-1);
    expect(source).not.toMatch(renderSite());
  });
});

describe('ChroniclePanel user-facing copy says "Narrative Chronicles"', () => {
  test('the collapsible header uses the renamed title', () => {
    const source = readFileSync(PANEL_PATH, 'utf8');
    expect(source).toContain('Narrative Chronicles {list.length');
  });

  test('the full-entry modal title is "Narrative Chronicle Entry" (old bare title gone)', () => {
    const source = readFileSync(PANEL_PATH, 'utf8');
    expect(source).toContain('Narrative Chronicle Entry');
    // Every remaining "Chronicle Entry" occurrence is the renamed one —
    // no bare "Chronicle Entry" title survives.
    const bare = [...source.matchAll(/Chronicle Entry/g)];
    const renamed = [...source.matchAll(/Narrative Chronicle Entry/g)];
    expect(bare).toHaveLength(renamed.length);
  });
});

describe('NetworkEffectsPanel is exclusively Edit Dossier chrome (owner, 2026-06-12)', () => {
  // Same two-render-sites history as ChroniclePanel/ProvenanceBlock: the
  // panel rendered inside the editMode chrome AND in the read-only View.
  // The read-only site was removed; these pins hold the gate. The panel is
  // module-local to SettlementDetail.jsx (defined and rendered in one file),
  // so the render-site scan is scoped to that file.
  const networkSite = () => /<NetworkEffectsPanel\b/g;

  // RE-AIMED (the owner's order of 13:15 UTC, the chair's ruling of 14:02 UTC on 2026-12-20: the old paid editor left the site, EDITOR OUT 1):
  // old, exactly one render site, inside the editMode gate; new, none, and no component renders it.
  test('no render site, and no component renders it', () => {
    const source = readFileSync(DETAIL_PATH, 'utf8');

    expect([...source.matchAll(networkSite())]).toHaveLength(0);
    expect(source.indexOf(EDIT_GATE_OPEN)).toBe(-1);
    expect(walk(COMPONENTS_ROOT).filter(path => networkSite().test(readFileSync(path, 'utf8')))).toEqual([]);
  });

  // RE-AIMED (the owner's order of 13:15 UTC, the chair's ruling of 14:02 UTC on 2026-12-20: the old paid editor left the site, EDITOR OUT 1):
  // old, the read-only View block (from its gate to the end) held no NetworkEffectsPanel; new, the whole page holds none.
  test('the read-only View block contains no NetworkEffectsPanel', () => {
    const source = readFileSync(DETAIL_PATH, 'utf8');

    expect(source.indexOf(READ_GATE_OPEN), 'the read face is the page, unwrapped').toBe(-1);
    expect(source).not.toMatch(networkSite());
  });
});

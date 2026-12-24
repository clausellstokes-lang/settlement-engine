/** @vitest-environment jsdom */
/**
 * versionDiffView.test.jsx — the side-by-side snapshot comparison (atlas queue
 * #18 BUILD).
 *
 * The pure half (diffSnapshotFields) is tested directly on both registers it
 * covers: identity/scale fields and the authored prose paths.
 */

import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';

import VersionDiffView, { diffSnapshotFields, fieldText } from '../../src/components/settlement/VersionDiffView.jsx';
import { layVersion } from '../../src/domain/versions/layVersion.js';

describe('diffSnapshotFields — the table half', () => {
  it('returns no rows for identical payloads', () => {
    const s = { name: 'Hollowmere', tier: 'town', population: 2000 };
    expect(diffSnapshotFields(s, { ...s })).toEqual([]);
  });

  it('returns no rows when either side is missing', () => {
    expect(diffSnapshotFields(null, { name: 'A' })).toEqual([]);
    expect(diffSnapshotFields({ name: 'A' }, null)).toEqual([]);
  });

  it('names an identity change in plain words', () => {
    const rows = diffSnapshotFields(
      { name: 'Hollowmere', population: 2000 },
      { name: 'Hollowmere', population: 2400 },
    );
    expect(rows).toEqual([
      { path: 'population', label: 'Population', before: '2000', after: '2400' },
    ]);
  });

  it('reaches a nested authored-prose path and labels it', () => {
    const rows = diffSnapshotFields(
      { history: { founding: { reason: 'A ford worth taxing.' } } },
      { history: { founding: { reason: 'A ford worth defending.' } } },
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].label).toBe('Founding, origin');
    expect(rows[0].before).toBe('A ford worth taxing.');
    expect(rows[0].after).toBe('A ford worth defending.');
  });

  it('treats absent and empty as the same value, so no phantom row appears', () => {
    expect(diffSnapshotFields({ name: 'A' }, { name: 'A', arrivalScene: undefined })).toEqual([]);
    expect(fieldText(undefined)).toBe('');
    expect(fieldText(null)).toBe('');
  });

  it('flattens the array-valued origin note (settlementReason) into text', () => {
    const rows = diffSnapshotFields(
      { settlementReason: ['A ford.', 'A shrine.'] },
      { settlementReason: ['A ford.'] },
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].label).toBe('Settlement origin');
    expect(rows[0].before).toBe('A ford.\n\nA shrine.');
  });
});

describe('VersionDiffView — rendering', () => {
  afterEach(() => cleanup());

  const earlier = { id: 'a', ts: '2024-03-01T00:00:00Z', label: 'Before session 3', snapshot: { name: 'Hollowmere', population: 2000 } };
  const later = { id: 'b', ts: '2024-03-10T00:00:00Z', label: 'After session 3', snapshot: { name: 'Hollowmere', population: 2400 } };

  it('renders a table row for a known-different field, in both directions', () => {
    render(<VersionDiffView earlier={earlier} later={later} />);
    expect(screen.getByText('Population')).toBeTruthy();
    expect(screen.getByText('2,000')).toBeTruthy();
    expect(screen.getByText('2,400')).toBeTruthy();
  });

  it('names both endpoints so the reader knows which way the comparison runs', () => {
    render(<VersionDiffView earlier={earlier} later={later} />);
    expect(screen.getByText(/Before session 3.*to.*After session 3/s)).toBeTruthy();
  });

  it('says so plainly when two snapshots read the same', () => {
    render(<VersionDiffView earlier={earlier} later={{ ...later, snapshot: earlier.snapshot }} />);
    expect(screen.getByText(/No difference was found between these two snapshots/i)).toBeTruthy();
  });

  it('refuses rather than half-renders when an entry carries no payload', () => {
    render(<VersionDiffView earlier={{ id: 'a', ts: earlier.ts }} later={later} />);
    expect(screen.getByText('No stored settlement to compare.')).toBeTruthy(); // RE-AIMED 2026-12-22 (RUN 2, the plain dossier's rows D1 to D25, b9e2d2e627)
    expect(screen.queryByText('Population')).toBeNull();
  });
});

describe('VersionDiffView — against the payload the store lays', () => {
  afterEach(() => cleanup());

  // RE-AIMED 2026-12-24 (VERSIONS): the snapshots a store action wrote into the row are gone; a version's state as it is laid takes their place.
  it('diffs a version as it is laid over a town with that town', () => {
    const today = { id: 's1', name: 'Hollowmere', tier: 'town', settlement: { name: 'Hollowmere', tier: 'town', population: 1500, config: {} }, dossier_edits: [], aiData: {} };
    const laid = layVersion({ data: { name: 'Hollowmere', tier: 'town', population: 2000, config: {} } }, today);
    const before = { id: 'a', ts: '2024-03-01T00:00:00Z', label: 'Before the siege', snapshot: laid.settlement };
    const after = { id: 'b', ts: '2024-03-10T00:00:00Z', label: 'After the siege', snapshot: today.settlement };
    expect(diffSnapshotFields(before.snapshot, after.snapshot)).toEqual([
      { path: 'population', label: 'Population', before: '2000', after: '1500' },
    ]);

    render(<VersionDiffView earlier={before} later={after} />);
    expect(screen.getByText('Population')).toBeTruthy();
    expect(screen.getByText('1,500')).toBeTruthy();
  });
});

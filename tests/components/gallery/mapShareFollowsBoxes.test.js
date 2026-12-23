/**
 * WHAT A SHARED CAMPAIGN SAYS OF ITS WORLD FOLLOWS THE MAKER'S BOXES (NEW WORDS 3, the second pass's row 160): the stored summary of the
 * realm and the State of the realm's own lines name a faith only while "Pantheon" is ticked, a war only while "War and network" is,
 * and nothing while "State of the realm" is not. The line under "Map and campaign" says so.
 */
import { describe, expect, it } from 'vitest';
import { mapShareWorldSnapshot, tickedWorld } from '../../../src/components/gallery/mapShareSnapshot.js';
import { buildRealmArcSummary } from '../../../src/domain/display/realmArcSummary.js';
import { serializeWorldSnapshotPublic } from '../../../src/domain/display/worldSnapshotPublic.js';
import { everyRow } from '../../helpers/everyRow.js';

const members = [{ id: 'a', name: 'Ashford', tier: 'town', settlement: { name: 'Ashford' } }, { id: 'b', name: 'Bram', tier: 'town', settlement: { name: 'Bram' } }];
const worldState = { tick: 9, simulationRules: { intensity: 'normal' }, pantheon: { 'deity.tide': { tier: 'major', seats: 2 } } };
const regionalGraph = { channels: [{ id: 'w', type: 'war_front', status: 'confirmed', visibility: 'public', from: 'a', to: 'b' }] };
const ALL = { worldClock: true, pantheon: true, warNetwork: true, dashboard: true };
// the stored summary as the share form makes it (MapShareEditor.jsx, realmArcSummary)
const digest = (over) => { const ticked = tickedWorld(worldState, regionalGraph, { ...ALL, ...over }); return ticked ? buildRealmArcSummary({ ...ticked, settlements: members }) : ''; };
const lines = (over) => (mapShareWorldSnapshot(worldState, regionalGraph, members, { ...ALL, ...over }).dashboard?.realmArcLines || []).join(' ');

describe('the summary follows the boxes', () => {
  it('every box ticked: letter for letter what it was', () => {
    const whole = buildRealmArcSummary({ worldState, regionalGraph, settlements: members });
    expect(whole).toMatch(/Tide/i);
    expect(whole).toMatch(/Bram/);
    expect(digest({})).toBe(whole);
    expect(mapShareWorldSnapshot(worldState, regionalGraph, members, ALL)).toEqual(serializeWorldSnapshotPublic(worldState, regionalGraph, members, ALL));
  });
  it('%s unticked: nothing of it in the summary or in the page\'s lines, the rest stands', () => everyRow([['pantheon', /Tide/i, /Bram/], ['warNetwork', /Bram|Ashford/, /Tide/i]], (key, gone, kept) => {
    for (const said of [digest({ [key]: false }), lines({ [key]: false })]) {
      expect(gone.test(said)).toBe(false);
      expect(said).toMatch(kept);
    }
  }));
  it('the State of the realm unticked: no summary at all', () => {
    expect(digest({ dashboard: false })).toBe('');
    expect(mapShareWorldSnapshot(worldState, regionalGraph, members, { ...ALL, dashboard: false }).dashboard).toBeUndefined();
  });
});

/** @vitest-environment jsdom */
/**
 * tests/security/powerFaceOnShare.test.jsx — THE FACE OF A POWER ON A SHARE (FIGURES unit 7a).
 *
 * (F) ON THE SHARE AN OWNER OPTS INTO IN FULL, a power's row prints the face the owner gave it, on a record the owner has
 *     edited as on any other: the rule that keeps numbers off a players' row is about figures of income and of power, and
 *     it does not reach into the list of a face's positions (`printedFigures.js`). The full share is read as its page
 *     renders it: `PublicDossierView` passes `playerView={!shareDm}`, the DM's view of a public dossier.
 * (V) ON THE VEILED PROJECTION (`publicSafe.js :: publicVeiledRecordOf`), a power's row prints the face the page at rest
 *     prints, for a renamed power as for any other; no owner-only key of that face is served on that road, so no list of
 *     positions, emptied or whole, is read there as a face.
 * The records: births of the six sizes under each stress of the faces table, as their owner edits them
 * (`tests/helpers/dmEditedRecords.js`).
 */
import React, { act } from 'react';
import { beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { publicVeiledRecordOf } from '../../src/domain/display/publicSafe.js';
import { leaderlessLineOf, stressPowerRowOf } from '../../src/domain/people/stressPowerFaces.js';
import { dmFaceOf } from '../../src/domain/facts/powerKind.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import { dmEditedRecords } from '../helpers/dmEditedRecords.js';

const powersOf = (rec) => (Array.isArray(rec?.powerStructure?.factions) ? rec.powerStructure.factions : []);
const rowOf = (seed, data, dm) => ({ id: seed, public_slug: seed, name: data.name, tier: data.tier, data, gallery_share_dm: dm });
/** The face a power answers to on a record: the faces-table row and the line the Power tab prints in place of its people. */
const faceOf = (rec, f) => { const row = stressPowerRowOf(rec, f); return `${row ? `${row.stress}/${row.power ?? row.archetype}` : 'none'} | ${leaderlessLineOf(rec, f?.faction)}`; };

/** @type {Array<{ seed: string, s: any, edited: any }>} */
let RECORDS = [];
beforeAll(async () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  await loadGenerationLawPayloads();
  await loadVoices();
  RECORDS = dmEditedRecords({ prefix: 'figures-face' });
}, 600000);

describe('the face of a power on a share', () => {
  test('(F) the owner\'s opted-in full share: every power answers to the face the owner\'s own page reads, on records the owner has edited', () => {
    const bad = [];
    let faces = 0; let ownerFaces = 0;
    for (const { seed, edited } of RECORDS) {
      const full = atRestDossier(rowOf(seed, edited, true)).settlement;
      for (const f of powersOf(full)) {
        const own = powersOf(edited).find((o) => o?.faction === f?.faction);
        if (!own) continue;
        faces += 1;
        if (dmFaceOf(own) && stressPowerRowOf(edited, own)) ownerFaces += 1;
        if (faceOf(full, f) !== faceOf(edited, own)) bad.push(`${seed} "${f.faction}": ${faceOf(full, f)} (the owner's: ${faceOf(edited, own)})`);
      }
    }
    expect(faces).toBeGreaterThan(300);
    expect(ownerFaces, 'powers the owner renamed that answer to a row of the faces table').toBeGreaterThan(10);
    expect({ count: bad.length, first: bad.slice(0, 20) }).toEqual({ count: 0, first: [] });
  }, 1800000);

  test('(V) the veiled projection: every power answers to the face the page at rest reads, and no owner-only key of that face is served', () => {
    const bad = [];
    let faces = 0; let renamed = 0;
    for (const { seed, s, edited } of RECORDS) for (const rec of [s, edited]) {
      const veiled = publicVeiledRecordOf(rec);
      const rest = atRestDossier(rowOf(seed, rec, false)).settlement;
      for (const f of powersOf(veiled)) {
        if (f?.kind && Object.hasOwn(f.kind, 'dmFace')) bad.push(`${seed} "${f.faction}": the face's owner-only key is served`);
        if (f?.kind) renamed += 1;
        const atRest = powersOf(rest).find((r) => r?.faction === f?.faction);
        if (!atRest) continue;
        faces += 1;
        if (faceOf(veiled, f) !== faceOf(rest, atRest)) bad.push(`${seed} "${f.faction}": ${faceOf(veiled, f)} (at rest: ${faceOf(rest, atRest)})`);
      }
    }
    expect(faces).toBeGreaterThan(500);
    expect(renamed, 'powers the owner renamed, on the veiled road').toBeGreaterThan(300);
    expect({ count: bad.length, first: bad.slice(0, 20) }).toEqual({ count: 0, first: [] });
  }, 1800000);

  test('(F) the owner\'s opted-in full share prints the owner\'s line under a power that has no one on its page', async () => {
    const bad = [];
    let witnesses = 0;
    for (const { seed, edited } of RECORDS) {
      for (const f of powersOf(edited)) {
        if (!dmFaceOf(f) || !stressPowerRowOf(edited, f)) continue;
        // the power's people taken off the record, so the page prints the line that stands in their place
        const rec = structuredClone(edited);
        for (const card of Array.isArray(rec.npcs) ? rec.npcs : []) {
          if (Array.isArray(card?.memberships)) card.memberships = card.memberships.filter((m) => m?.power !== f.faction);
        }
        const line = leaderlessLineOf(rec, f.faction);
        if (!line) continue;
        witnesses += 1;
        const page = atRestDossier(rowOf(seed, rec, true)).settlement;
        let view;
        await act(async () => {
          view = render(<VoicesAudience value={{ audience: 'reader', settlement: page, customTraditions: [] }}>
            <PowerTab powerStructure={page.powerStructure} settlement={page} narrativeNote={null} publicDossier playerView={false} />
          </VoicesAudience>);
        });
        const opened = new Set();
        for (let round = 0; round < 12; round++) {
          const closed = [...view.container.querySelectorAll('[aria-expanded="false"]')].filter((el) => !opened.has(el));
          if (!closed.length) break;
          for (const el of closed) { opened.add(el); await act(async () => { fireEvent.click(el); }); }
        }
        for (const d of view.container.querySelectorAll('details')) d.open = true;
        const text = (view.container.textContent || '').replace(/\s+/g, ' ');
        cleanup();
        if (!text.includes(line.replace(/\s+/g, ' '))) bad.push(`${seed} "${f.faction}": the owner's line is not printed`);
      }
    }
    expect(witnesses, 'powers the owner renamed whose line stands in place of their people').toBeGreaterThan(5);
    expect({ count: bad.length, first: bad.slice(0, 20) }).toEqual({ count: 0, first: [] });
  }, 1800000);
});

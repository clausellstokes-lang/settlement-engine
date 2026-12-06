/** @vitest-environment jsdom */
/**
 * tests/components/voicesOnlyInTheSlot.test.jsx — EVERY PRINTED SAID TEXT SITS INSIDE THE QUOTE SLOT, SIGNED (S-G1; the chair's
 * ruling G1-2 (3), the render half of the guard that pays for the presumption-classes walker's voice scope).
 *
 * Over two born towns of C, the six tabs that carry a card kind are rendered as the owner's page renders them: wherever a
 * said or liar line's words print (any version of four words or more, or the plan's own filled text), they print inside
 * `[data-testid="card-voice"]` beside its signature, never as a line of the surveyor's.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import React from 'react';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import HistoryTab from '../../src/components/new/tabs/HistoryTab.jsx';
import TraditionsTab from '../../src/components/new/tabs/TraditionsTab.jsx';
import CrisisTab from '../../src/components/new/tabs/CrisisTab.jsx';
import NPCsTab from '../../src/components/new/tabs/NPCsTab.jsx';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { VOICES_FILES, VOICES_ROOT_REL, unnamedVoicesFiles } from '../../scripts/gen-voices-lines.mjs';

afterEach(cleanup);

/**
 * EVERY STRING A VALUE HOLDS, at any depth (V-4 (G): the slot test reads every string the named files hold, not one export's
 * versions). @param {unknown} v @param {string[]} [out] @returns {string[]}
 */
function stringsOf(v, out = []) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) for (const x of v) stringsOf(x, out);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) stringsOf(x, out);
  return out;
}
/** Of four words or more and no slot (a shorter remark could be anyone's words). @param {string[]} xs */
const printable = (xs) => [...new Set(xs)].filter((t) => !/[{}]/.test(t) && t.trim().split(/\s+/).length >= 4);

/** @type {Map<string, Record<string, any>>} */ const towns = new Map();
/** @type {Awaited<ReturnType<typeof loadVoices>>} */ let voices;
/** @type {string[]} */ let VERSION_TEXTS = [];
beforeAll(async () => {
  const held = [];
  for (const f of VOICES_FILES) held.push(...stringsOf(await import(/* @vite-ignore */ join(process.cwd(), f))));
  VERSION_TEXTS = printable(held);
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const [seed, settType] of [['dp-city-59', 'city'], ['dp-village-5', 'village']]) {
    towns.set(seed, pipe.generateSettlementPipeline(dens.birthConfig({ settType }), null, { seed, customContent: {} }));
  }
  voices = await loadVoices();
}, 120_000);

const TABS = /** @type {const} */ ([
  ['institutions', (/** @type {any} */ s) => <InstitutionsTab settlement={s} />],
  ['power', (/** @type {any} */ s) => <PowerTab powerStructure={s.powerStructure} settlement={s} />],
  ['npcs', (/** @type {any} */ s) => <NPCsTab npcs={s.npcs} settlement={s} />],
  ['traditions', (/** @type {any} */ s) => <TraditionsTab settlement={s} />],
  ['history', (/** @type {any} */ s) => <HistoryTab settlement={s} />],
  ['crisis', (/** @type {any} */ s) => <CrisisTab settlement={s} />],
]);

describe('V-4 (G): the slot test reads the named files, every string they hold', () => {
  it('every file under src/data/voices/ is named, and a new one reds until it is', () => {
    const listing = readdirSync(join(process.cwd(), VOICES_ROOT_REL)).map((f) => `${VOICES_ROOT_REL}${f}`);
    expect(unnamedVoicesFiles(listing)).toEqual([]);
    expect(unnamedVoicesFiles([...listing, 'src/data/voices/moreLines.js'])).toEqual(['src/data/voices/moreLines.js']);
  });
  it('the reader reaches every string at any depth: a version\'s text, a liar\'s note, a string of any other export', () => {
    expect(printable(stringsOf({ A: { p: [{ versions: { welcoming: { text: 'One two three four.' } }, inTruth: 'the note the DM reads' }] }, B: ['a string of another export'] })).sort())
      .toEqual(['One two three four.', 'a string of another export', 'the note the DM reads']);
    expect(VERSION_TEXTS.length, 'the named files\' strings were read').toBeGreaterThan(1000);
  });
});

describe('a said line prints only inside the slot, signed', () => {
  it('on every tab of the two towns', async () => {
    let seen = 0;
    /** @type {string[]} */ const failures = [];
    // seed-loop: collected — each town's each tab runs in its own try (the body awaits, so the sync helper cannot take it); every failure is listed and the whole list asserted after the loop
    for (const [seed, s] of towns) {
      const quotes = [...voices.voicePlanOf(s, { audience: 'owner' }).quotes.values()];
      const texts = [...new Set([...VERSION_TEXTS, ...quotes.map((q) => q.text)])];
      for (const [tab, el] of TABS) {
        const { container, unmount } = render(<VoicesAudience value={{ audience: 'owner', settlement: s }}>{el(s)}</VoicesAudience>);
        try {
          const want = quotes.filter((q) => q.tab === tab).length;
          await waitFor(() => expect(container.querySelectorAll('[data-testid="card-voice"]').length).toBe(want));
          const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const t = n.textContent || '';
            if (!texts.some((x) => t.includes(x))) continue;
            seen += 1;
            const slot = /** @type {Element} */ (n.parentElement).closest('[data-testid="card-voice"]');
            expect(slot, `${seed}: "${t}" printed outside the quote slot`).not.toBeNull();
            // ONE NAME (the owner, 2026-12-06: "remove that redundancy"): a person's OWN quote (the plan's ids) is signed by its own
            // card's head, which prints the speaker's name outside the slot; every other quote by its byline, as before
            const q = quotes.find((x) => x.kind === slot?.getAttribute('data-voice-kind') && x.lineId === slot?.getAttribute('data-voice-line'));
            const ownCard = q && q.kind === 'person' && q.speaker.id === q.id ? slot?.closest('[id^="dossier-npc-"]') : null;
            const headSigns = !!ownCard && [...ownCard.querySelectorAll('span')].some((sp) => !slot?.contains(sp) && sp.textContent === q?.speaker.name);
            expect(slot?.querySelector('[data-testid="card-voice-by"]') || (headSigns ? ownCard : null), `${seed}: "${t}" printed unsigned`).not.toBeNull();
          }
        } catch (e) {
          failures.push(`${seed} ${tab}: ${String(/** @type {Error} */ (e)?.message).split('\n')[0]}`);
        } finally {
          unmount();
        }
      }
    }
    expect(failures, `every tab of every town (the true count: every one ran)`).toEqual([]);
    expect(seen, 'the walk met said texts (the test has teeth)').toBeGreaterThan(5);
  }, 120_000);
});

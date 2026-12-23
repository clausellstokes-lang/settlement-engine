/** @vitest-environment jsdom */
/**
 * tests/security/closedEventNewsLine.pglite.test.jsx : C1, A CLOSED EVENT CARD'S OWN NEWS LINE LEAVES THE CHRONICLE (227, and
 * its twin src/domain/display/closedEventNews.js).
 *
 * WHAT IS GUARANTEED: on every read that serves the chronicle (the listed read; a shared map's member), a chronicle line that
 * belongs to an event card the maker closes is not served, matched by the line's own id exactly; the twin withholds the same line.
 * PINNED PER KIND: the real writer is run, and the news id it stamps equals the id the chain's cut and the twin rebuild from the
 * history line it stamps, so a change of a writer's format reds here by name.
 *
 * The towns are written to the LOCAL PGlite chain and read as anon.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';
import { stablePart } from '../../src/domain/worldPulse/stablePart.js';
import { recordCaptureTransitionsIntoHistory, captureTransitionNewsEntries } from '../../src/domain/worldPulse/factionCapture.js';
import { withCampaignHistoryEvent, graduationNewsEntries } from '../../src/domain/worldPulse/stressorAftermath.js';
import { CARD_KINDS, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { closedEventNewsIds, withoutClosedEventNews, newsIdOfHistoryLine, eventCardIdOf } from '../../src/domain/display/closedEventNews.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const clone = (x) => JSON.parse(JSON.stringify(x));
const HIDDEN = 'Thornwood Compact';
const TOWN = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.' },
    { faction: 'Rope Guild', category: 'economic', power: 30, desc: 'They coil rope.' },
    { faction: HIDDEN, category: 'criminal', power: 20, desc: 'Its presence is not known.', hidden: true },
  ] },
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry' }],
  history: { historicalEvents: [{ name: 'The Great Fire', type: 'disaster', yearsAgo: 5, description: 'The granary burned.' }] },
});
const SAVE = '00000000-0000-0000-0000-000000c1c1c1';

/** THE CAPTURE KIND by its real writers: the town with `name` captured at `tick`; its history line and its news line. */
function captureKind(name, tick = 3) {
  const m = new Map([[SAVE, TOWN()]]);
  const ts = [{ factionId: `${SAVE}:${stablePart(name)}`, settlementId: SAVE, name, from: 'influence', to: 'capture' }];
  recordCaptureTransitionsIntoHistory(m, ts, tick);
  const rec = m.get(SAVE);
  const [news] = captureTransitionNewsEntries(ts, () => rec.name, tick, '2026-01-01T00:00:00Z');
  return { rec, line: rec.history.historicalEvents.find((e) => typeof e.campaignEventId === 'string'), news };
}
/** THE GRADUATION KIND by its real writers. */
function graduationKind(tick = 9) {
  const echo = { id: 'stressor.famine.saltford.4', label: 'The Lean Winter', type: 'famine', resolvedAt: 7, peakSeverity: 0.5, severity: 0.5, affectedSettlementIds: [SAVE] };
  const rec = withCampaignHistoryEvent(TOWN(), echo, tick);
  const [news] = graduationNewsEntries([echo], tick, '2026-01-01T00:00:00Z');
  return { rec, line: rec.history.historicalEvents.find((e) => typeof e.campaignEventId === 'string'), news };
}
const KINDS = { capture: () => captureKind('Rope Guild'), graduation: () => graduationKind() };
const closing = (line) => writeShareVeil({}, [{ address: `card:event:${CARD_KINDS.event.idOf(line)}`, hidden: true }]);

let served;
beforeAll(async () => {
  const { db } = await chainDb();
  served = await servedRoads(db);
}, PGLITE_BOOT_TIMEOUT_MS * 2);

/** The chain's cut over a chronicle of the news line and another, the line's card closed or not. */
async function chainKeeps(rec, line, news, closed) {
  const chron = [{ id: news.id, narrativeSummary: 'A line of news.' }, { id: 'wizard_news.1.other', narrativeSummary: 'Another line.' }];
  const [{ out }] = await served.q('select public._closed_chronicle_cut($1::jsonb, $2::jsonb, $3::text[]) as out',
    [JSON.stringify(chron), JSON.stringify(rec), closed ? [`event:${CARD_KINDS.event.idOf(line)}`] : ['event:event.none']]);
  return out.map((e) => e.id);
}

describe('C1 pinned per kind: the id the real writer stamps is the id the chain and the twin rebuild', () => {
  for (const [kind, make] of Object.entries(KINDS)) {
    it(`${kind}: writer, chain and twin agree; the closed card's line alone leaves`, async () => {
      const { rec, line, news } = make();
      expect(line, `${kind}: the writer stamps a history line`).toBeTruthy();
      expect(newsIdOfHistoryLine(line), `${kind}: the twin rebuilds the writer's id`).toBe(news.id);
      expect(eventCardIdOf(line), `${kind}: the twin's event card id is the veil's`).toBe(CARD_KINDS.event.idOf(line));
      expect(await chainKeeps(rec, line, news, false), `${kind}: chain, card open`).toEqual([news.id, 'wizard_news.1.other']);
      expect(await chainKeeps(rec, line, news, true), `${kind}: chain, card closed`).toEqual(['wizard_news.1.other']);
      const chron = [{ id: news.id }, { id: 'wizard_news.1.other' }];
      expect(withoutClosedEventNews(chron, closedEventNewsIds(rec, closing(line))).map((e) => e.id), `${kind}: twin, card closed`).toEqual(['wizard_news.1.other']);
      expect(withoutClosedEventNews(chron, closedEventNewsIds(rec, writeShareVeil({}, []))).map((e) => e.id), `${kind}: twin, card open`).toEqual([news.id, 'wizard_news.1.other']);
    }, PGLITE_BOOT_TIMEOUT_MS);
  }
  it('the twin\'s event card id is the veil\'s on a plain event and one with its own id', () => {
    for (const e of [{ name: 'The Great Fire', type: 'disaster' }, { id: 'ev_7', name: 'The Flood' }]) expect(eventCardIdOf(e)).toBe(CARD_KINDS.event.idOf(e));
  });
});

describe('C1 on the roads that serve the chronicle, a hidden power captured', () => {
  // RE-AIMED (CHRONICLE 1, D (the owner's word of 2026-12-23): no shared page serves a chronicle): the listed read serves no line, open or closed
  it('a shared map\'s member: the line served while its card is open, withheld once it is closed; the listed read: no line at all', async () => {
    const { rec, line, news } = captureKind(HIDDEN);
    const reads = [];
    for (const overrides of [null, closing(line)]) {
      const r = await served.roads(clone(rec), [news]);
      const slug = r.gallery.public_slug;
      if (overrides) await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
      const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
      const map = await served.anon(async () => (await served.q('select public.get_gallery_map($1) as out', [`${slug}-map`]))[0].out);
      reads.push({ gallery: JSON.stringify(gallery.chronicle.map((e) => e.id)), member: JSON.stringify((map.members || [])[0].chronicle.map((e) => e.id)) });
    }
    const id = `"wizard_news.3.faction_capture.${SAVE}:an_unseen_interest"`;
    expectPresentThenAbsent(reads[0].member, reads[1].member, id, 'C1, member');
    expect(reads.map((r) => r.gallery)).toEqual(['[]', '[]']);
  }, PGLITE_BOOT_TIMEOUT_MS);
});

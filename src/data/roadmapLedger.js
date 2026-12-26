/**
 * roadmapLedger.js — R-30 THE PUBLIC ROADMAP (the single committed source of truth).
 *
 * The public roadmap page (components/howto/RoadmapPage.jsx) renders EXACTLY this list
 * and nothing else. There is no hand-typed roadmap item in the page: an item is on the
 * public roadmap if and only if it is an entry here. That is the claims-parity law for
 * this surface: the wall can never promise something the ledger does not carry.
 *
 * WHAT GOES HERE
 *   Forward-looking directions, written in the house voice: plain, concrete, no internal
 *   section references, no dev jargon, and NO promised dates. A roadmap states direction
 *   and honest status, not a delivery contract. When something ships, move it to
 *   'available'; when a direction is dropped, delete its entry (do not leave a stale
 *   promise).
 *
 * STATUS is one of ROADMAP_STATUSES, in ascending certainty from 'exploring' (considered)
 *   to 'building' (in progress) to 'launch' (built, opens with purchases) to 'available' (here now). The order also drives display.
 *
 * PURITY / BUDGET: pure data + pure helpers, no store import, no transport. Read lazily
 *   by the roadmap page; never on the first-paint graph.
 */

/** Roadmap statuses, ascending in certainty. A ledger entry must declare one. */
export const ROADMAP_STATUSES = Object.freeze(['exploring', 'building', 'launch', 'available']);

/** House-register label for each status (what the reader sees). */
export const ROADMAP_STATUS_LABELS = Object.freeze({
  exploring: 'Exploring',
  building: 'Under development',
  launch: 'Available at launch', // the words Pricing prints
  available: 'Available',
});

/**
 * @typedef {{ id: string, title: string, status: 'exploring'|'building'|'launch'|'available', summary: string }} RoadmapEntry
 */

/**
 * THE LEDGER. The public roadmap, in the house voice. Every entry is a real direction
 * with an honest status and no promised date. Frozen so no runtime path mutates it.
 * @type {ReadonlyArray<RoadmapEntry>}
 */
export const ROADMAP_LEDGER = Object.freeze(/** @type {RoadmapEntry[]} */ ([
  {
    id: 'the-dossier',
    title: 'Settlements and their dossiers',
    status: 'available',
    summary: 'Forge a settlement, read why it stands as it does, change it, and share its page with your players.',
  },
  {
    id: 'enhancement',
    title: 'Enhance a settlement',
    status: 'available',
    summary: 'Choose a scribe, and Claude writes the dossier anew. Each enhancement is paid in credits and comes with two PDFs, a full one and one for your players.',
  },
  {
    id: 'at-launch',
    title: 'The monthly plan',
    status: 'launch',
    summary: 'Cartographer: as many saved settlements as you like, credits each month, and imports from the Gallery where a maker allows it.',
  },
  {
    id: 'world-map',
    title: 'A world map your settlements share',
    status: 'building',
    summary: 'Place your settlements in the Realm, link them as neighbours, and trace the roads and supply chains between them.',
  },
  {
    id: 'living-world',
    title: 'Time in the Realm',
    status: 'building',
    summary: 'Advance time yourself, or have it run on: trade routes shift, and wars start and end if you let them. You can read what changed, and why.',
  },
  {
    id: 'own-content',
    title: 'Your own gods, guilds and goods',
    status: 'building',
    summary: 'Write custom content, and settlements are forged with it. In the Realm, your gods win converts.',
  },
  {
    id: 'shareable-worlds',
    title: 'Sharing a realm',
    status: 'building',
    summary: 'Share a map or a campaign to the Gallery: anyone can open its public page, and your notes stay private.',
  },
  {
    id: 'the-interpreter',
    title: 'Ask the Surveyor',
    status: 'building',
    summary: 'The Surveyor is the AI you ask about a settlement. It answers from the settlement’s own facts, and drafts what you describe, such as a god of your own or a whole realm.',
  },
  {
    id: 'campaign-import',
    title: 'Start from your own notes',
    status: 'exploring',
    summary: 'Bring your notes or a map, and the rest is forged to fit them.',
  },
  {
    id: 'deep-map',
    title: 'What events leave behind',
    status: 'exploring',
    summary: 'A burned quarter stays scarred, good years raise a new one, and a temple grows after a plague.',
  },
]));

/** A valid entry has an id, a title, a summary, and a known status. */
export function isValidRoadmapEntry(entry) {
  return !!entry && typeof entry === 'object'
    && typeof entry.id === 'string' && entry.id.length > 0
    && typeof entry.title === 'string' && entry.title.length > 0
    && typeof entry.summary === 'string' && entry.summary.length > 0
    && ROADMAP_STATUSES.includes(entry.status);
}

/**
 * The ledger, ordered for display: most-certain first (available, at launch, building, then
 * exploring), A to Z by title within a status (LISTS 163). Pure; the page renders this and only this.
 * @param {ReadonlyArray<RoadmapEntry>} [ledger]
 */
export function orderedRoadmap(ledger = ROADMAP_LEDGER) {
  const rank = (s) => ROADMAP_STATUSES.indexOf(s); // exploring 0 .. available 3
  return orderByName((Array.isArray(ledger) ? ledger : []).filter(isValidRoadmapEntry), (e) => e.title)
    .sort((a, b) => rank(b.status) - rank(a.status));
}
import { orderByName } from '../domain/display/nameOrder.js'; // LISTS 163; at the end of the file, so no cited line moves

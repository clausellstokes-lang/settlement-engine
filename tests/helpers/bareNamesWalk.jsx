/**
 * tests/helpers/bareNamesWalk.jsx: THE WALK OF THE NAMES (LINKS 1, point B; the owner's words of about 00:14 UTC on 2026-12-22:
 * "for all proper nouns abd the likes and mentions of specific institutions or powers, etc I wanted the dossier to have links to
 * those places throughout for easy reference"). It draws every tab of a settlement's page on the maker's face and the players',
 * and lists every name of the page's own index that stands there as bare words though this reader may open it.
 *
 * It reads the DRAWN page and matches by a reading of its own, never through the linker it watches. A name is looked for as it is
 * stored, as the page prints it (the two display leaves and the town's own door), and, for a name of two words or more, with its
 * first letter written small. Not listed: a name inside a link; a name inside its own card (the element that holds the entry's
 * address) or in its own card's page; a name two things share; a name whose object
 * is a link already in the same paragraph (the linker links it the first time it stands). A helper, never a suite.
 */
import { act, fireEvent, render, waitFor } from '@testing-library/react';
import OutputContainer from '../../src/components/OutputContainer.jsx';
import PartyLinkView from '../../src/components/PartyLinkView.jsx';
import { atRestDossier } from '../../src/lib/gallery.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { isMentionAllowed, isPlainWord, mentionScopeFor } from '../../src/domain/dossier/linkMentions.js';
import { servicesShownOf } from '../../src/domain/display/townOffers.js';
import { institutionDisplayName, institutionHouseLabel, institutionHouseLabelShownIn } from '../../src/domain/display/institutionDisplayNameShown.js';

const SID = 'sav_links';

/** The six settlements, each named by its identity. */
export const WALK_TOWNS = Object.freeze([
  { key: 'village', seed: 'links-village', config: { settType: 'village' } },
  { key: 'town', seed: 'links-town', config: { settType: 'town' } },
  { key: 'city', seed: 'links-city', config: { settType: 'city' } },
  { key: 'port', seed: 'links-port', config: { settType: 'town', tradeRouteAccess: 'port' } },
  { key: 'crisis', seed: 'links-crisis', config: { settType: 'town', selectedStresses: ['under_siege'], selectedStressesRandom: false } },
  { key: 'own', seed: 'links-own', config: { settType: 'town' }, own: true },
]);

/** The two neighbours, the ties across them and the maker's own content of the sixth settlement. @param {any} town */
function withOwn(town) {
  const [a, b] = town.npcs;
  return {
    ...town,
    institutions: [...town.institutions, { id: 'inst_own_1', name: 'Dragonbone Foundry', category: 'Crafts', isCustom: true, description: `${a.name} keeps the furnace lit.` }],
    neighbourNetwork: [
      { id: 'nb_1', name: 'Dulwich', neighbourName: 'Dulwich', neighbourTier: 'village', relationshipType: 'trade_partner', sharedHistory: 'They raised the ford bridge together.', cause: 'A shared market.', diplomaticStatus: 'Cordial.', tensions: ['Tolls on the ford.'], opportunities: ['A second market day.'], npcConnections: [{ primaryNPCName: a.name, primaryNPCRole: a.role, neighbourNPCName: 'Matrona Kamytzes', neighbourNPCRole: 'Elder Priest', description: 'They trade letters.' }], tradeGoods: ['wool', 'salt'], plotHooks: ['A courier goes missing on the ford road.'] },
      { id: 'nb_2', name: 'Upper Marrowby', neighbourName: 'Upper Marrowby', neighbourTier: 'town', relationshipType: 'rival', cause: 'An old boundary.', diplomaticStatus: 'Cold.', tensions: [`${b.name} was turned back at Upper Marrowby.`], opportunities: [], npcConnections: [] },
    ],
    interSettlementRelationships: [
      { npcId: a.id, npcName: a.name, npcRole: a.role, partnerName: 'Matrona Kamytzes', partnerRole: 'Elder Priest', partnerSettlement: 'Dulwich', relType: 'ally', description: 'They trade letters.' },
      { type: 'conflict', npcId: b.id, npcName: b.name, npcRole: b.role, partnerName: 'Aldo Prynne', partnerRole: 'Reeve', partnerSettlement: 'Upper Marrowby', relType: 'rival', conflictNature: 'trade', description: 'A quarrel over tolls.' },
    ],
  };
}

/** One settlement of the walk, made by the generator. @param {(typeof WALK_TOWNS)[number]} row */
export async function walkTown(row) {
  await loadGenerationLawPayloads();
  await preloadCampaignRuntimeForStore(useStore);
  await import('../../src/domain/voices/voicePlan.js'); // the cards' lazy voices, so none is in flight while a page is read
  const made = { ...generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...row.config }), null, { seed: row.seed, customContent: {} }), id: SID };
  return row.own ? withOwn(made) : made;
}

const FAMILIES = ['npcs', 'factions', 'institutions', 'resources', 'services', 'neighbours', 'events', 'deities', 'crises'];
const esc = (/** @type {string} */ s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const small = (/** @type {string} */ s) => s.charAt(0).toLowerCase() + s.slice(1);

/** Every form a page may write of every name this reader may open. @param {any} index @param {any} scope @param {any} record */
function namesOf(index, scope, record) {
  /** @type {Map<string, { entries: Map<string, any>, form: string }>} */
  const forms = new Map();
  const put = (/** @type {string} */ text, /** @type {any} */ entry, /** @type {string} */ form) => {
    if (!text || text.length < 3) return;
    const row = forms.get(text) || { entries: new Map(), form };
    row.entries.set(`${entry.type}:${entry.id}`, entry);
    forms.set(text, row);
  };
  for (const family of FAMILIES) for (const entry of index[family] || []) {
    if (!isMentionAllowed(scope, entry)) continue;
    const stored = String(entry.currentName || '').trim();
    const written = new Map([[stored, 'stored']]);
    for (const f of entry.type === 'institution' ? [institutionDisplayName(stored), institutionHouseLabel(stored), institutionHouseLabelShownIn(entry.raw, record)] : []) if (f && !written.has(f)) written.set(f, 'printed');
    for (const [f, how] of written) {
      put(f, entry, how);
      if (/\s/.test(f) && small(f) !== f) put(small(f), entry, 'small');
    }
  }
  return forms;
}

/** The block a word stands in: the nearest named part of the page, and the head over it. @param {Element} el @param {Element} panel */
function blockOf(el, panel) {
  let part = ''; let head = '';
  for (let n = /** @type {Element | null} */ (el); n && n !== panel; n = n.parentElement) {
    if (!part) part = n.getAttribute('data-testid') || [...n.classList].find((c) => /^(lk|sf|tp)-/.test(c)) || '';
    if (!head && /^(SECTION|DETAILS|ARTICLE)$/.test(n.tagName)) head = (n.querySelector('h2, h3, h4, summary')?.textContent || '').trim().slice(0, 40);
  }
  return `${head || '-'} / ${part || el.tagName.toLowerCase()}`;
}

const LINK = 'a, [role="link"], [data-entity-type]:is(button)';
/** A press, a field or a drawn sign holds no link: its words are the press's own. */
const NOT_PROSE = 'button, select, option, input, textarea, style, script, title, svg, [aria-hidden="true"]';

/**
 * WHAT STAYS BARE AND WHY: the whole list, and it may only grow shorter. `kinds` names the entries a row covers.
 */
export const STAYS_BARE = Object.freeze([
  { why: "goods, services and crises are common words: in a sentence they stay words, and link from a row or a chip alone (the linker's law, X-20 (b))", kinds: ['resource', 'service', 'crisis'] },
  { why: 'a power on its own row of the roster: a card never links to itself', at: '.lk-power-roster .lk-power-row .lk-entry__name' },
  { why: "a press's own hint: the words of the press, not of the page", at: '.lk-verb__hint' },
  { why: "a person's trade or title (Master Cooper, the dairy farmer)", at: '.lk-people-role, .lk-relationships-roles, .lk-history-voice-by, [data-testid="card-voice-by"]' }, // RE-AIMED 2026-12-23 (RUN 9): a quote's byline is one thing wherever a card prints it (CardVoice.jsx), as 9a7ccd2f2f ruled for History's
  { why: "a power's kind, beside its name", at: '.lk-power-part' },
  { why: "a one-word name that is a piece of a longer title of the ledger's own (Standing Garrison, Religion and civic, Herbalist & Apothecary)", at: '.lk-entry__name, .lk-group__text, .lk-account__name', oneWord: true },
  { why: "a clerk's word that names a makeshift, not a house (Town hall bench)", at: '.lk-word' },
  { why: 'a label of the ledger (Housing pressure, Military role)', at: '.lk-fields__label, .lk-magic-row' },
  { why: "a common word in a service's own description (Merchants from distant regions), and the terrain at the Overview's head (Farmland)", at: '.lk-services-page .lk-entry__desc, .lk-overview-page .lk-head__part', oneWord: true },
]);
const staysBare = (/** @type {Element} */ el, /** @type {any[]} */ entries, /** @type {string} */ name) => STAYS_BARE.some((row) => (!row.kinds || entries.every((e) => row.kinds.includes(e.type)))
  && (!row.at || !!el.closest(row.at)) && (!row.oneWord || !/\s/.test(name)));

/** Every bare name of one drawn panel. @param {Element} panel @param {ReturnType<typeof namesOf>} forms */
export function bareIn(panel, forms) {
  const keys = [...forms.keys()].sort((a, b) => b.length - a.length);
  if (!keys.length) return [];
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${keys.map(esc).join('|')})(?![\\p{L}\\p{N}])`, 'gu');
  /** @type {Array<{ block: string, name: string, kind: string, form: string, stays: boolean, line: string, shared: boolean, oneWord: boolean }>} */
  const out = [];
  const walker = panel.ownerDocument.createTreeWalker(panel, 4);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = /** @type {Element} */ (n.parentElement);
    if (!el || el.closest(LINK) || el.closest(NOT_PROSE)) continue;
    for (const m of String(n.nodeValue).matchAll(re)) {
      const row = /** @type {NonNullable<ReturnType<typeof forms.get>>} */ (forms.get(m[0]));
      const entries = [...row.entries.values()];
      if (entries.some((e) => e.anchor && el.closest(`[id="${e.anchor}"]`))) continue; // its own card
      if (isPlainWord(String(n.nodeValue), m.index || 0, (m.index || 0) + m[0].length)) continue; // ordinary people, by the linker's own law ("Merchants who trade with the partner")
      // ONCE A PARAGRAPH: a name whose object is a link already in this paragraph, row or cell is no bare name.
      const para = el.closest('p, li, dd, dt, td, th, h1, h2, h3, h4, blockquote, div');
      if (para && [...para.querySelectorAll(LINK)].some((a) => entries.some((e) => forms.get(a.textContent || '')?.entries.has(`${e.type}:${e.id}`)))) continue;
      out.push({ block: blockOf(el, panel), name: m[0], kind: entries.map((e) => e.type).join('+'), form: row.form, stays: staysBare(el, entries, m[0]), line: String(n.nodeValue).slice(Math.max(0, (m.index || 0) - 45), (m.index || 0) + m[0].length + 25), shared: entries.length > 1, oneWord: !/\s/.test(m[0]) });
    }
  }
  return out;
}

const groups = (/** @type {Element} */ c) => [...c.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
const subs = (/** @type {Element} */ c) => [...c.querySelectorAll('[aria-label="Dossier pages"] [role="tab"]')];
export const WALK_FACES = Object.freeze(['maker', 'players']);

/** Draw one settlement on one face and hand every drawn tab to `read(tabId, panel, forms)`. @param {any} town @param {string} face
 *  @param {(id: string, panel: Element, forms: ReturnType<typeof namesOf>) => void} read */
export async function walkFace(town, face, read) {
  const players = face === 'players';
  const dossier = players ? { ...atRestDossier({ id: SID, public_slug: 'p', name: town.name, tier: town.tier, data: town, gallery_share_dm: false }), unlisted: true } : null;
  const record = players ? dossier.settlement : town;
  const { container, unmount } = render(players
    ? <PartyLinkView dossier={dossier} auth={{ tier: 'anon' }} onReport={() => {}} reportBusy={false} />
    : <OutputContainer settlement={town} saveId={SID} />);
  await waitFor(() => { if (!groups(container).length) throw new Error('no tabs yet'); }, { timeout: 20000 });
  /** @type {string[]} */ const tabs = [];
  for (let g = 0; g < groups(container).length; g++) {
    fireEvent.click(groups(container)[g]);
    for (const t of subs(container)) tabs.push((t.id || '').replace(/^sf-tab-/, ''));
  }
  const shown = { ...record, availableServices: servicesShownOf(record, { audience: players ? 'player' : 'owner' }) };
  const forms = namesOf(buildDossierEntityIndex(shown), mentionScopeFor(shown, { playerView: players, tabs }), record);
  for (let g = 0; g < groups(container).length; g++) {
    fireEvent.click(groups(container)[g]);
    for (let i = 0; i < subs(container).length; i++) {
      const tab = subs(container)[i];
      const id = (tab.id || '').replace(/^sf-tab-/, '');
      fireEvent.click(tab);
      try { await waitFor(() => { if ((container.querySelector(`#sf-panel-${id}`)?.textContent || '').length < 16) throw new Error('not drawn'); }, { timeout: 8000 }); } catch { /* an empty tab is read as it is */ }
      await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
      const panel = container.querySelector(`#sf-panel-${id}`);
      if (panel) read(id, panel, forms);
    }
  }
  unmount();
}

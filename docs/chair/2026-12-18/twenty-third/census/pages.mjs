/**
 * pages.mjs: THE STATES THE CENSUS TAKES (CENSUS 1). Each by its address and the state it needs, in the start file's
 * three parts: P1 the site's own pages (everything but a settlement's page); P2 a settlement's page as its maker and
 * as a reader, the app's words only; P3 Edit mode's pages and marks and the preview.
 *
 * Fields: id; name; path; who ('anon' | 'free' the Wanderer | 'paid' the Cartographer, by the e2e build's own mock
 * sign-in, e2e/support/pageProof.js AUTH); server ('e2e' local data | 'configured' the backend answered by
 * pageProof.stubGalleryBackend: the Gallery and the readers' pages); seed ('save': one saved settlement made by the
 * tree's own engine from a fixed seed, pageProof.saveRecord, id proof-save-1; 'anonCap'); action (census.mjs ACTIONS);
 * walk (census.mjs WALKS: single, withOpeners, dossierTabs, editMode, sharing); part; surface (the page's kind, for
 * the rule of narrow and wide: Z-14 point 5); moves (the builders whose orders after the sixteenth merge move rows of
 * this page, as the chair's word of 13:46 UTC on 2026-12-19 names them, after the seventeenth merge).
 */
import { COMPENDIUM_SECTION_SLUGS } from '../../../../../src/lib/compendiumSections.js';

export const WIDTHS = Object.freeze([1440, 390]);
const SAVED = '/settlements/proof-save-1';
const P = (o) => Object.freeze({ who: 'anon', server: 'e2e', walk: 'single', moves: ['PAPER 5'], ...o });

const MOVES_DOSSIER = ['EDIT TABS 7', 'PAPER 5', 'CURES AFTER 16'];
const MOVES_EDIT = ['EDIT TABS 7', 'PAPER 5', 'the town editor\'s lanes'];

const RAW = [
  // ── P1 the site's own pages ──
  { id: 'landing', name: 'The landing', path: '/home', part: 'P1', surface: 'landing' },
  { id: 'forge', name: "Forge's first screen, a visitor", path: '/forge', part: 'P1', surface: 'wide', walk: 'withOpeners' },
  { id: 'forge-anon-cap', name: "Forge's first screen, a visitor who has spent the day's forges", path: '/forge', seed: ['anonCap'], part: 'P1', surface: 'wide' },
  { id: 'forge-member', name: 'Forge, a signed-in Wanderer with nothing saved', path: '/forge', who: 'free', part: 'P1', surface: 'wide', walk: 'withOpeners' },
  { id: 'forge-member-back', name: 'Forge, a Wanderer with a saved settlement', path: '/forge', who: 'free', seed: ['save'], part: 'P1', surface: 'wide' },
  { id: 'forge-paid', name: 'Forge, a Cartographer', path: '/forge', who: 'paid', part: 'P1', surface: 'wide' },
  { id: 'forge-basic', name: 'Forge, Basic', path: '/forge', who: 'free', action: 'modeBasic', part: 'P1', surface: 'wide' },
  { id: 'forge-advanced', name: 'Forge, Advanced', path: '/forge', who: 'free', action: 'modeAdvanced', part: 'P1', surface: 'wide', walk: 'withOpeners' },
  { id: 'library-anon', name: 'The Library, a visitor', path: '/settlements', part: 'P1', surface: 'wide' },
  { id: 'library-empty', name: 'The Library, a Wanderer with nothing saved', path: '/settlements', who: 'free', part: 'P1', surface: 'wide' },
  { id: 'library', name: 'The Library, a Wanderer with a saved settlement', path: '/settlements', who: 'free', seed: ['save'], part: 'P1', surface: 'wide', walk: 'withOpeners' },
  { id: 'screen', name: 'The DM Screen, nothing open', path: '/screen', who: 'free', part: 'P1', surface: 'narrow' },
  { id: 'realm', name: 'The Realm, behind its door', path: '/realm', who: 'free', part: 'P1', surface: 'door' },
  { id: 'map', name: 'The World Map address, behind its door', path: '/map', who: 'free', part: 'P1', surface: 'door' },
  { id: 'workshop', name: 'The Workshop address', path: '/workshop', who: 'free', part: 'P1', surface: 'unknown' },
  { id: 'compendium', name: "The Compendium's front page", path: '/compendium', part: 'P1', surface: 'wide', moves: ['PAPER 5', 'CURES AFTER 16'] },
  ...COMPENDIUM_SECTION_SLUGS.map((s) => ({ id: `compendium-${s}`, name: `The Compendium section ${s}`, path: `/compendium/${s}`, part: 'P1', surface: s === 'custom' ? 'door' : 'narrow', who: s === 'custom' ? 'paid' : 'anon', walk: 'withOpeners', moves: ['PAPER 5', 'CURES AFTER 16'] })),
  { id: 'compendium-entry', name: 'A Compendium entry (arch-merchant-republic)', path: '/compendium/arch-merchant-republic', part: 'P1', surface: 'narrow', moves: ['PAPER 5', 'CURES AFTER 16'] },
  { id: 'gallery-empty', name: 'The Gallery with nothing listed', path: '/gallery', part: 'P1', surface: 'wide', moves: ['PAPER 5', 'CURES AFTER 16'] },
  { id: 'gallery', name: 'The Gallery with six listings', path: '/gallery', server: 'configured', part: 'P1', surface: 'wide', walk: 'withOpeners', moves: ['PAPER 5', 'CURES AFTER 16'] },
  { id: 'gallery-hub-war', name: 'A Gallery hub (at war)', path: '/gallery/at-war', server: 'configured', part: 'P1', surface: 'wide' },
  { id: 'gallery-hub-terrain', name: 'A Gallery hub (riverside)', path: '/gallery/terrain/riverside', server: 'configured', part: 'P1', surface: 'wide' },
  { id: 'gallery-hub-tier', name: 'A Gallery hub (town)', path: '/gallery/tier/town', server: 'configured', part: 'P1', surface: 'wide' },
  { id: 'pricing', name: 'Pricing', path: '/pricing', part: 'P1', surface: 'wide' },
  { id: 'checkout-success', name: 'The page after checkout, no session', path: '/checkout/success', part: 'P1', surface: 'narrow' },
  { id: 'auth-modal', name: 'The sign-in dialog over Forge', path: '/forge', action: 'signInModal', part: 'P1', surface: 'dialog' },
  { id: 'signin', name: 'Sign in', path: '/signin', part: 'P1', surface: 'narrow' },
  { id: 'signin-next', name: 'Sign in, sent by a guarded page (/account)', path: '/account', part: 'P1', surface: 'narrow' },
  { id: 'register', name: 'Create account', path: '/register', part: 'P1', surface: 'narrow' },
  { id: 'reset-password', name: 'Reset password', path: '/reset-password', part: 'P1', surface: 'narrow' },
  { id: 'set-new-password', name: 'Set a new password', path: '/set-new-password', part: 'P1', surface: 'narrow' },
  { id: 'verify-email', name: 'Confirm your email (verify)', path: '/verify-email', part: 'P1', surface: 'narrow' },
  { id: 'confirm-email', name: 'Confirm your email (no token)', path: '/confirm-email', part: 'P1', surface: 'narrow' },
  { id: 'account-menu', name: 'The account menu over Forge', path: '/forge', who: 'free', action: 'accountMenu', part: 'P1', surface: 'menu' },
  ...['profile', 'security', 'subscription', 'messages', 'support', 'data', 'preferences'].map((s) => ({ id: `account-${s}`, name: `Account, ${s}`, path: s === 'profile' ? '/account' : `/account?section=${s}`, who: 'free', part: 'P1', surface: 'wide', walk: s === 'profile' ? 'withOpeners' : 'single' })),
  { id: 'account-ai', name: 'Account, AI (a Cartographer)', path: '/account?section=ai', who: 'paid', part: 'P1', surface: 'wide' },
  { id: 'admin-refusal', name: 'The staff-only refusal (/admin as a Wanderer)', path: '/admin', who: 'free', part: 'P1', surface: 'narrow' },
  { id: 'about', name: 'About', path: '/about/what-this-is', part: 'P1', surface: 'narrow' },
  { id: 'guide', name: 'The Guide', path: '/about/guide', part: 'P1', surface: 'narrow', walk: 'withOpeners' },
  { id: 'founders', name: "The Founders' Hall", path: '/founders', part: 'P1', surface: 'narrow' },
  { id: 'first-hundred', name: 'The First Hundred', path: '/first-hundred', part: 'P1', surface: 'narrow' },
  { id: 'roadmap', name: 'Roadmap', path: '/roadmap', part: 'P1', surface: 'narrow' },
  { id: 'terms', name: 'Terms', path: '/terms', part: 'P1', surface: 'narrow' },
  { id: 'refunds', name: 'Refunds', path: '/refunds', part: 'P1', surface: 'narrow' },
  { id: 'privacy', name: 'Privacy', path: '/privacy', part: 'P1', surface: 'narrow' },
  { id: 'palette', name: 'The command palette (Ctrl+K) over Forge', path: '/forge', action: 'palette', part: 'P1', surface: 'dialog' },
  { id: 'feedback', name: 'The feedback panel over Forge', path: '/forge', action: 'feedback', part: 'P1', surface: 'dialog' },
  { id: 'not-found', name: 'A dead address', path: '/no-such-page', part: 'P1', surface: 'narrow' },

  // ── P2 a settlement's page as its maker and as a reader, the app's words ──
  { id: 'draft', name: 'A forged draft, a visitor', path: '/forge', action: 'forgeTown', walk: 'dossierTabs', part: 'P2', surface: 'dossier', moves: MOVES_DOSSIER },
  { id: 'draft-member', name: 'A forged draft, a Wanderer', path: '/forge', who: 'free', action: 'forgeTown', walk: 'single', part: 'P2', surface: 'dossier', moves: MOVES_DOSSIER },
  { id: 'saved', name: 'A saved settlement, its maker (a Wanderer)', path: SAVED, who: 'free', seed: ['save'], walk: 'dossierTabs', part: 'P2', surface: 'dossier', moves: MOVES_DOSSIER },
  { id: 'saved-menu', name: "A saved settlement, its maker, the bookmark's menu opened", path: SAVED, who: 'free', seed: ['save'], action: 'bookmarkMenu', part: 'P2', surface: 'dossier', moves: MOVES_DOSSIER, widths: [390] },
  { id: 'reader-public', name: "A reader's page: a listed settlement in the Gallery", path: '/gallery/dunham', server: 'configured', walk: 'dossierTabs', part: 'P2', surface: 'dossier', moves: MOVES_DOSSIER },
  { id: 'reader-party', name: "A reader's page: a party link", path: '/gallery/party-dunham', server: 'configured', walk: 'dossierTabs', part: 'P2', surface: 'dossier', moves: MOVES_DOSSIER },
  { id: 'reader-report', name: "The report dialog on a reader's page", path: '/gallery/dunham', server: 'configured', action: 'report', part: 'P2', surface: 'dialog', moves: MOVES_DOSSIER },

  // ── P3 Edit mode's pages and marks, the Sharing form and the preview ──
  { id: 'edit', name: 'A saved settlement in Edit mode, its maker', path: SAVED, who: 'free', seed: ['save'], walk: 'editMode', part: 'P3', surface: 'dossier', moves: MOVES_EDIT },
  { id: 'sharing', name: 'A saved settlement, its maker', path: `${SAVED}?share=open`, who: 'free', seed: ['save'], walk: 'sharing', part: 'P3', surface: 'dossier', moves: MOVES_EDIT },
];

export const PAGES = Object.freeze(RAW.map((o) => { const p = P(o); return p; }));

/** What the script does not take, with the reason (each run adds what it failed to reach). */
export const UNREACHED = Object.freeze([
  { name: 'The wait while a settlement is forged', reason: 'a moving overlay that lasts while a town is made; the census takes the page before it and after it' },
  { name: 'The purchase dialog', reason: 'every purchase control is closed until launch in this build, so no visitor or member can open it' },
  { name: 'The Admin panel', reason: 'staff only; the census takes the refusal a member meets' },
  { name: 'The session-evicted banner and the campaign-sync banner', reason: 'they rise only on a server\'s word that the local build cannot give without a hook in the product' },
  { name: 'The closed doors\' pages behind their doors (the Realm, the map, custom content, the Gallery\'s Maps and Campaigns)', reason: 'the production build carries no way to open a door (src/lib/underDevelopment.js); the census takes each door as a visitor meets it' },
  { name: 'The town editor\'s adding pages (institution, crises, trade goods, a person)', reason: 'TOWN PAGES 4 builds them on lane/town-pages-2026-12-19, which is not in the sixteenth merge; the script takes them when a later tip holds them, by the same Edit mode walk' },
  { name: 'Every Compendium entry but one', reason: 'the catalogue\'s entries are counted, not listed; one entry stands for the entry page\'s frame' },
]);

/**
 * pastPageLiveReads.walker.test.js: NO PAGE OF THE DOSSIER READS TODAY'S CAMPAIGNS, SETTLEMENTS OR DAILY LIFE PAST THE ONE DOOR (VERSIONS,
 * 2026-12-24; src/components/dossier/pastPage.js). A past page is drawn from one state of the settlement. A page that asks the store itself would
 * print today's words on it, and nobody would see it happen; so every file under the dossier's folders asks by the door's hooks, and a file that
 * reads the store itself stands in the list below with its reason. The list only shrinks.
 *
 * @enforced-by npx vitest run tests/lint/pastPageLiveReads.walker.test.js
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { codeOnly } from '../helpers/codeOnlySource.js';

const FOLDERS = ['src/components/new', 'src/components/dossier', 'src/components/organic'];
const DOOR = 'src/components/dossier/pastPage.js';
const SLOTS = ['campaigns', 'savedSettlements', 'aiDailyLife'];

/** What reads a slot itself, how many times, and why a past page prints nothing of it. */
const ALLOWED = Object.freeze({
  'src/components/new/tabs/useSettlementNotes.js': { savedSettlements: 1, why: 'the notes of the GM\'s Tab (moved whole out of NotesTab.jsx, 2026-12-26), which does not stand on a past page' },
  'src/components/new/tabs/RumorsTab.jsx': { savedSettlements: 1, why: 'the eyes of the maker\'s live page, found by its save id; a past page hands none' },
  'src/components/dossier/NotesLeaveGuard.jsx': { savedSettlements: 1, why: 'the question before leaving unsaved notes; not mounted on a past page' },
  'src/components/dossier/CascadePreviewPanel.jsx': { savedSettlements: 1, why: 'the pending changes; not mounted on a past page' },
  'src/components/dossier/WelcomeCreditCard.jsx': { savedSettlements: 1, why: 'a made draft\'s card; not mounted where the dossier is read only' },
  'src/components/dossier/WorkbenchFactionRename.jsx': { aiDailyLife: 1, why: 'the workbench; not mounted on a past page' },
  'src/components/organic/DossierRail.jsx': { aiDailyLife: 1, why: 'which of the owner\'s own lines stand; a past page is handed its lines and prints none of these' },
  'src/components/organic/DraftActions.jsx': { savedSettlements: 1, why: 'a made draft\'s controls; not mounted on a past page' },
});

const files = (/** @type {string} */ dir) => readdirSync(dir).flatMap((/** @type {string} */ name) => {
  const at = join(dir, name);
  return statSync(at).isDirectory() ? files(at) : /\.(js|jsx)$/.test(name) ? [at.split('\\').join('/')] : [];
});

/** Every reading of the store in a source: what stands in the brackets of `useStore( )`, and after `getState()`. @param {string} code */
function storeReads(code) {
  /** @type {string[]} */ const out = [];
  for (const m of code.matchAll(/\b(?:useStore(?:\.subscribe)?|useShallow)\s*\(/g)) {
    let depth = 1;
    let i = /** @type {number} */ (m.index) + m[0].length;
    const from = i;
    while (i < code.length && depth) { if (code[i] === '(') depth += 1; else if (code[i] === ')') depth -= 1; i += 1; }
    out.push(code.slice(from, i - 1));
  }
  for (const m of code.matchAll(/\bgetState\s*\(\s*\)\s*(\??\.\s*\w+)/g)) out.push(m[1]);
  for (const m of code.matchAll(/\{([^{}]*)\}\s*=\s*(?:useStore|[\w.]*getState)\s*\(/g)) out.push(m[1].replace(/\b(\w+)/g, '.$1'));
  return out;
}
/** The slots a source reads of the store itself. @param {string} source @returns {Record<string, number>} */
function slotsRead(source) {
  const reads = storeReads(codeOnly(source));
  /** @type {Record<string, number>} */ const found = {};
  for (const slot of SLOTS) {
    // one reading counts once, however often it names the slot
    const n = reads.filter((body) => new RegExp(`\\.\\s*${slot}\\b`).test(body)).length;
    if (n) found[slot] = n;
  }
  return found;
}

describe('the reader finds what it must', () => {
  test.each([
    ['a plain selector', 'const c = useStore(s => s.campaigns);', { campaigns: 1 }],
    ['one that asks who looks', 'const c = useStore((st) => (reader ? null : st.campaigns));', { campaigns: 1 }],
    ['the store read once', 'const a = useStore.getState().savedSettlements;', { savedSettlements: 1 }],
    ['the store taken apart', 'const { aiDailyLife, phase } = useStore.getState();', { aiDailyLife: 1 }],
    ['a list and a row of it', 'useStore((s) => (Array.isArray(s.savedSettlements) ? s.savedSettlements : []).find((x) => x))', { savedSettlements: 1 }],
    ['words about it', '// useStore(s => s.campaigns)\nconst a = "useStore(s => s.campaigns)";', {}],
    ['the door\'s own hooks', 'const c = useLiveCampaigns(reader); const s = useLiveSaves();', {}],
  ])('%s', (_name, source, want) => { expect(slotsRead(source)).toEqual(want); });
});

describe('every page of the dossier asks by the one door', () => {
  const all = FOLDERS.flatMap(files);

  test('no file reads the store\'s campaigns, settlements or daily life itself, but the ones named with their reason', () => {
    expect(all.length).toBeGreaterThan(80);
    /** @type {Record<string, Record<string, number>>} */ const found = {};
    for (const file of all) {
      if (file === DOOR) continue;
      const slots = slotsRead(readFileSync(file, 'utf8'));
      if (Object.keys(slots).length) found[file] = slots;
    }
    const allowed = Object.fromEntries(Object.entries(ALLOWED).map(([file, { why: _why, ...slots }]) => [file, slots]));
    expect(found).toEqual(allowed);
  });

  test('NOT VACUOUS: the door itself reads all three, and the pages ask it', () => {
    expect(Object.keys(slotsRead(readFileSync(DOOR, 'utf8'))).sort()).toEqual([...SLOTS].sort());
    const asking = all.filter((file) => file !== DOOR && /\buseLive(?:Campaigns|Saves|DailyLife)\s*\(/.test(codeOnly(readFileSync(file, 'utf8'))));
    expect(asking.length).toBeGreaterThanOrEqual(11);
  });

  test('every named exception says why', () => {
    for (const [file, { why }] of Object.entries(ALLOWED)) expect(why.length, file).toBeGreaterThan(20);
  });
});

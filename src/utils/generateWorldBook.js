/**
 * generateWorldBook.js — R-4 THE WORLD BOOK: the bound-book export.
 *
 * One printable artifact that binds a campaign's whole world: a cover, the
 * chronicle of what happened, a dossier for every settlement, the realm's
 * connective map, the state of the realm, and a receipts appendix tracing the
 * forces between places. The keepsake a DM gifts and a table treasures.
 *
 * RIDES THE jsPDF IMPERATIVE IDIOM (the same hand-painted, deterministic, vector
 * path as generateCampaignPDF.js) — NEVER @react-pdf/renderer, never byte
 * comparisons (the react-pdf tree in src/pdf/** is the other engine; do not cross
 * them). The one nondeterministic byte in any jsPDF cover is the generation date;
 * it is INJECTABLE here (opts.now) so a fixed fixture renders reproducibly, and the
 * pins walk the COLLECTOR's structure (collectWorldBook), not painter bytes.
 *
 * TWO FACES (the secrets seam as a display mode): mode:'dm' binds everything;
 * mode:'player' projects each settlement through playersRecordAtRest and drops covert
 * history — the party gets the world as its inhabitants know it, never the DM's
 * ledger. The player-safe pin proves no covert mark survives.
 *
 * Lazy: reached only through a dynamic import on user action (jsPDF is ~200KB), so
 * it never touches first paint.
 */
import { jsPDF } from 'jspdf';
// THE ONE jsPDF text pass. This file's own copy differed from the campaign
// book's by whitespace only, and both admitted the same set (measured).
import { sanitizeJsPdfText as s } from './jsPdfText.js';
// THE EMBEDDED FACE — see generateCampaignPDF.js; the two books share the roster.
import { BOOK_FAMILY, registerBookFont } from './jsPdfBookFont.js';
import { formatCount } from '../domain/formatNumber.js';
import { resolveSettlementCulture } from '../domain/resolveCulture.js';
import { truncateAtWord } from '../lib/text.js';
import { getAllModifiers } from '../lib/relationshipGraph.js';
import { autoLayout } from './graphLayout.js';
import { playersRecordAtRest } from '../domain/display/playersRecordAtRest.js';
import { playersFeedAtRest } from '../domain/display/playersFeedAtRest.js';
import { tickCalendarLabel } from '../domain/display/humanizeEngineTokens.js';
import { collectRealmSummary, durationBand } from './generateCampaignPDF.js';
import { track, EVENTS } from '../lib/analytics.js';
import { collectPlotHooks } from '../domain/dossier/plotHooks.js';
import { concludedWarRows, warRemembranceChapterLines } from '../domain/display/warRemembrance.js';
import { slugify } from '../kernel/slugify.js';
import { realmNameOf } from '../domain/display/realmName.js';

// ── Page geometry + palette (mirrors the campaign PDF) ───────────────────────────
const PW = 210, PH = 297;
const ML = 14, MR = 14, MT = 14, MB = 14;
const CW = PW - ML - MR;
const BOT = PH - MB;

const INK   = [28,  20,  9];
const PARCH = [250, 244, 232];
const CREAM = [245, 237, 224];
const TAN   = [200, 184, 154];
const GOLD  = [160, 118, 42];
const BROWN = [107, 83,  48];
const MUTED = [140, 120, 90];

// ── jsPDF helpers (the campaign-PDF idiom) ───────────────────────────────────────
const sf = (d, c) => d.setFillColor(c[0], c[1], c[2]);
const sd = (d, c) => d.setDrawColor(c[0], c[1], c[2]);
const st = (d, c) => d.setTextColor(c[0], c[1], c[2]);
function rect(d, x, y, w, h, fill, stroke = null) {
  sf(d, fill);
  if (stroke) { sd(d, stroke); d.setLineWidth(0.25); d.rect(x, y, w, h, 'FD'); }
  else d.rect(x, y, w, h, 'F');
}
function hline(d, x1, y, x2, clr = TAN, lw = 0.2) { sd(d, clr); d.setLineWidth(lw); d.line(x1, y, x2, y); }
function wrap(d, text, maxW, fontSize) { d.setFontSize(fontSize); return d.splitTextToSize(s(text), maxW); }
function clampLines(lines, maxLines) {
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  if (kept.length) kept[kept.length - 1] += '...';
  return kept;
}
function secBar(d, y, label, clr = INK) {
  const bh = 6;
  rect(d, ML, y, CW, bh, clr);
  d.setFont(BOOK_FAMILY, 'bold'); d.setFontSize(8); st(d, [255, 255, 255]);
  d.text(s(label).toUpperCase(), ML + 3, y + 4.2);
  return y + bh + 3;
}
function footer(d, title, pageN) {
  d.setFont(BOOK_FAMILY, 'italic'); d.setFontSize(7); st(d, MUTED);
  d.text(s(title), ML, PH - 5);
  const right = `Page ${pageN}`;
  const w = d.getStringUnitWidth(right) * 7 / d.internal.scaleFactor;
  d.text(right, PW - MR - w, PH - 5);
}
function ensureSpace(d, y, h, title, pageN) {
  if (y + h < BOT) return { y, pageN };
  footer(d, title, pageN);
  d.addPage();
  return { y: MT, pageN: pageN + 1 };
}

// ─────────────────────────────────────────────────────────────────────────────
// THE COLLECTOR — pure, deterministic, unit-testable book model.
// ─────────────────────────────────────────────────────────────────────────────

/** A wizard-news entry is covert iff it is flagged so or tagged concealed/covert. */
function isCovertEntry(e) {
  if (!e) return true;
  if (e.covert === true) return true;
  const tags = Array.isArray(e.tags) ? e.tags : [];
  return tags.includes('covert') || tags.includes('concealed');
}

/** Build one settlement's dossier model. In player mode `st_` is already the
 *  public-safe projection (secrets/hooks/dmNotes stripped by toPublicSafe). */
function buildDossierEntry(save, st_, player) {
  const inst = Array.isArray(st_.institutions) ? st_.institutions : [];
  const npcs = Array.isArray(st_.npcs) ? st_.npcs : [];
  const hist = st_.history || {};
  const overview = hist.historicalCharacter || hist.arrivalScene || hist.pressureSentence || '';
  // Plot hooks are DM content — present only in DM mode (toPublicSafe drops the
  // npc-borne ones at src/domain/display/publicSafe.js, but guard here too so the
  // collector is honest without depending on the projector).
  //
  // ⚠ THE SETTLEMENT-ROOT ADDRESS IS DEAD, AND THIS SECTION WAS ALWAYS EMPTY.
  // This read was `st_.plotHooks ?? st_.hooks`. No writer in this repo produces
  // either key on a settlement ROOT — the live hooks hang off npcs[], conflicts[],
  // history.currentTensions[], relationships[], economicViability, economicState
  // .safetyProfile, history.historicalEvents[] and traditions[] — so the World
  // Book's "HOOKS (DM)" chapter printed nothing for every generated settlement
  // while the hooks themselves rendered fine on screen. `collectPlotHooks` is the
  // canonical collector the settlement tabs, the react-pdf view model, Session
  // Mode and tonight-at-the-table already share; the jsPDF lane simply never
  // adopted it. Do not re-add a root fallback — add the address to the collector.
  const hooks = player ? [] : collectPlotHooks(st_).map(h => h.text).filter(Boolean);
  return {
    id: save.id,
    name: st_.name || save.name || 'Unnamed',
    tier: st_.tier || '',
    population: Number(st_.population) || 0,
    culture: resolveSettlementCulture(st_) || '',
    overview: String(overview || ''),
    institutions: inst.map(i => i?.name || i?.type || '').filter(Boolean),
    npcs: npcs.map(n => ({ name: n?.name || '', role: officeAsHeld(personShownOf(st_, n)) || '', /* 127-33: the one print door */ influence: player ? null : (n?.influence ?? null) })),
    hooks,
  };
}

/** The realm's connective map: nodes (settlements) + edges (neighbour links). */
function buildMapModel(members) {
  const nodes = members.map(m => ({
    id: String(m.id),
    name: m.settlement?.name || m.name || String(m.id),
    tier: m.settlement?.tier || '',
  }));
  const nodeIds = new Set(nodes.map(n => n.id));
  const edges = [];
  const seen = new Set();
  for (const m of members) {
    const net = Array.isArray(m.settlement?.neighbourNetwork) ? m.settlement.neighbourNetwork : [];
    for (const link of net) {
      const to = String(link?.id);
      if (!nodeIds.has(to)) continue;
      const from = String(m.id);
      const key = [from, to].sort().join('|') + '|' + (link?.relationshipType || 'neutral');
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ from, to, type: link?.relationshipType || 'neutral' });
    }
  }
  return { nodes, edges };
}

/** Receipts appendix: the relationship forces acting on each settlement (provenance). */
function buildReceipts(members) {
  const mods = getAllModifiers(members);
  const out = [];
  for (const m of members) {
    const entry = mods.get(m.id);
    const sources = Array.isArray(entry?.sources) ? entry.sources : [];
    if (!sources.length) continue;
    out.push({
      id: m.id,
      name: m.settlement?.name || m.name || String(m.id),
      sources: sources.map(src => ({
        from: src.fromName || src.from || '',
        effect: src.effect || src.category || '',
        detail: src.detail || src.label || '',
      })),
    });
  }
  return out;
}

/**
 * Collect the whole World Book model. Pure + deterministic given (campaign, saves).
 * The mode chooses the face: 'dm' binds everything; 'player' projects each
 * settlement through playersRecordAtRest and drops covert history.
 *
 * `faithUnlocked` is the premium faith seam, threaded straight into the realm
 * collector (collectRealmSummary owns the rule). Default false is the safe one: a
 * free / lapsed / anon book carries NO pantheon standing and no deity-named realm
 * arc, in the collected model as well as on the page. It is ORTHOGONAL to mode —
 * the DM face of a locked account is still locked.
 * @param {Object} campaign
 * @param {Array} [allSaves]
 * @param {{ mode?: 'dm' | 'player', faithUnlocked?: boolean }} [opts]
 */
export function collectWorldBook(campaign, allSaves = [], opts = {}) {
  const mode = opts.mode === 'player' ? 'player' : 'dm';
  const { faithUnlocked = false } = opts;
  if (!campaign) return { present: false, mode };
  const player = mode === 'player';
  // ⚠ BOTH ENDS COERCE — the same id-type seam the campaign PDF carries (see
  // generateCampaignPDF.js's note): a numeric save id against a string
  // `settlementIds` collected ZERO dossiers and printed an empty book. Pinned in
  // tests/pdf/worldBook.test.js.
  const ids = new Set((campaign.settlementIds || []).map(String));
  const members = (Array.isArray(allSaves) ? allSaves : []).filter(s => ids.has(String(s.id)));

  const dossiers = members.map(save => {
    // A file made for players is made from the same record as the players' page at rest.
    const projected = player ? playersRecordAtRest(save.settlement || {}) : (save.settlement || {});
    return buildDossierEntry(save, projected, player);
  });

  const rawEntries = Array.isArray(campaign.wizardNews?.entries) ? campaign.wizardNews.entries : [];
  // A file made for players is made from the same record as the players' page at rest: its feed too.
  const feed = player ? playersFeedAtRest(rawEntries.filter(e => !isCovertEntry(e)), members) : rawEntries;
  const chronicle = feed
    .map(e => ({
      tick: Number(e.tick) || 0,
      headline: e.headline || '',
      summary: e.summary || '',
      source: e.source || 'world',
      significance: e.significance || 'notable',
    }))
    // Production stores the feed NEWEST-FIRST (wizardNews sortEntries: b.tick - a.tick);
    // a chronicle chapter narrates the season start → end, so sort ascending by tick
    // (stable — same-tick entries keep their feed order).
    .sort((a, b) => a.tick - b.tick);

  // The map and receipts chapters read only mechanical fields off the members —
  // name/tier/neighbour ids+types (buildMapModel) and relationshipGraph modifier
  // totals/sources (buildReceipts) — never a DM-private field, so they need no
  // player projection. The REALM chapter, though, derives its majors/arcs from
  // wizardNews via collectRealmSummary; in player mode feed it the covert-filtered
  // entries so a covert-tagged major can never leak into the handout's "State of
  // the Realm" while the player Chronicle drops it (the two chapters must agree).
  const map = buildMapModel(members);
  const receipts = buildReceipts(members);
  // ── THE WARS THAT ENDED (RR-2, the Remembrance READER) ──────────────────────
  // W-MEM's concluded-war ledger, read through the ONE reader that turns it into
  // sentences (domain/display/warRemembrance.js). The realm chapter is its home
  // because a war that ended is realm state, not a settlement's dossier entry.
  //
  // The player face gets the WARS and not the RECEIPTS: a war two courts fought is
  // the world's own history and belongs in a handout, while the ledger key, the
  // mechanical close road and the evidence channel are the keeper's record. That is
  // the same seam the Herald's Remembrance door draws, drawn once more here rather
  // than left to the painter, so the collected model is honest on its own.
  //
  // ⛔ EMPTY IS THE DEFAULT AND IS BYTE-NEUTRAL. `warMemoryEnabled` is dark, so the
  // ledger key is absent, the roster is [], `sections.warsEnded` is false and
  // buildRealmChapter paints nothing. Every book bound today is unchanged.
  const warsEnded = warRemembranceChapterLines(concludedWarRows({
    worldState: campaign.worldState,
    nameFor: (id) => String(
      members.find((s) => String(s.id) === String(id))?.settlement?.name || '',
    ),
    seesSecrets: !player,
  }));
  const realmCampaign = player
    ? { ...campaign, wizardNews: { ...(campaign.wizardNews || {}), entries: feed } }
    : campaign;
  const realm = collectRealmSummary(realmCampaign, members, { faithUnlocked });

  return {
    present: true,
    mode,
    title: realmNameOf(campaign, 'Untitled campaign'),
    description: campaign.description || '',
    settlementCount: members.length,
    chronicle,
    dossiers,
    map,
    receipts,
    realm,
    warsEnded,
    sections: {
      chronicle: chronicle.length > 0,
      dossiers: dossiers.length > 0,
      map: map.nodes.length > 0,
      receipts: receipts.length > 0,
      realm: !!realm?.present,
      warsEnded: warsEnded.length > 0,
    },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// THE PAINTER — the jsPDF idiom over the collected model.
// ─────────────────────────────────────────────────────────────────────────────

function buildCover(d, book, generatedLabel) {
  rect(d, 0, 0, PW, PH, PARCH);
  sd(d, GOLD); d.setLineWidth(1.2); d.rect(10, 10, PW - 20, PH - 20);
  sd(d, GOLD); d.setLineWidth(0.35); d.rect(13, 13, PW - 26, PH - 26);
  const cx = PW / 2;
  d.setFont(BOOK_FAMILY, 'italic'); d.setFontSize(11); st(d, BROWN);
  d.text(book.mode === 'player' ? 'A WORLD BOOK' : 'A WORLD BOOK - DM EDITION', cx, 60, { align: 'center' });
  d.setFont(BOOK_FAMILY, 'bold'); d.setFontSize(28); st(d, INK);
  let ty = 76;
  for (const line of wrap(d, book.title, CW - 20, 28).slice(0, 3)) { d.text(line, cx, ty, { align: 'center' }); ty += 12; }
  sd(d, GOLD); d.setLineWidth(0.6); d.line(cx - 30, ty + 4, cx + 30, ty + 4);
  if (book.description) {
    d.setFont(BOOK_FAMILY, 'normal'); d.setFontSize(10); st(d, BROWN);
    let dy = ty + 14;
    for (const line of clampLines(wrap(d, book.description, CW - 40, 10), 6)) { d.text(line, cx, dy, { align: 'center' }); dy += 5; }
  }
  d.setFont(BOOK_FAMILY, 'normal'); d.setFontSize(9); st(d, MUTED);
  d.text(`${formatCount(book.settlementCount)} settlement${book.settlementCount === 1 ? '' : 's'} bound within`, cx, 236, { align: 'center' });
  if (generatedLabel) { d.setFont(BOOK_FAMILY, 'italic'); d.setFontSize(8); st(d, MUTED); d.text(s(`Bound ${generatedLabel}`), cx, 250, { align: 'center' }); }
}

function chapterHeading(d, title, pageN) {
  d.addPage();
  return { y: secBar(d, MT, title, INK), pageN: pageN + 1 };
}

function buildChronicle(d, book, pageN) {
  let s2 = chapterHeading(d, 'The Chronicle', pageN);
  let { y } = s2; pageN = s2.pageN;
  if (!book.chronicle.length) {
    d.setFont(BOOK_FAMILY, 'italic'); d.setFontSize(9); st(d, MUTED);
    d.text('The ledger holds no chronicle for this world yet.', ML, y + 4);
    return pageN;
  }
  for (const e of book.chronicle) {
    const lines = wrap(d, e.summary || e.headline, CW - 24, 8);
    const rowH = 8 + lines.length * 4;
    const sp = ensureSpace(d, y, rowH, book.title, pageN); y = sp.y; pageN = sp.pageN;
    // The reader gets a calendar date, never a bare engine tick (fix wave 3).
    d.setFont(BOOK_FAMILY, 'bold'); d.setFontSize(8); st(d, e.source === 'table' ? BROWN : INK);
    const when = s(tickCalendarLabel(e.tick));
    d.text(when, ML, y + 3);
    if (e.source === 'table') {
      const wWhen = d.getStringUnitWidth(when) * 8 / d.internal.scaleFactor;
      d.setFont(BOOK_FAMILY, 'italic'); d.setFontSize(6.5); st(d, MUTED);
      d.text('at the table', ML + wWhen + 2, y + 3);
    }
    d.setFont(BOOK_FAMILY, 'bold'); d.setFontSize(9); st(d, INK);
    d.text(s(e.headline), ML + 52, y + 3);
    y += 5;
    d.setFont(BOOK_FAMILY, 'normal'); d.setFontSize(8); st(d, BROWN);
    for (const line of clampLines(lines, 4)) { d.text(line, ML + 6, y + 3); y += 4; }
    y += 3; hline(d, ML, y, ML + CW, TAN, 0.15); y += 3;
  }
  footer(d, book.title, pageN);
  return pageN;
}

function buildDossiers(d, book, pageN) {
  for (const dos of orderByName(book.dossiers, (x) => x.name)) { // A to Z (LISTS 175)
    let sp = chapterHeading(d, `Dossier - ${dos.name}`, pageN); let y = sp.y; pageN = sp.pageN;
    d.setFont(BOOK_FAMILY, 'normal'); d.setFontSize(9); st(d, BROWN);
    d.text(s(`${dos.tier || 'settlement'} - ${formatCount(dos.population)} souls${dos.culture ? ` - ${dos.culture}` : ''}`), ML, y + 3); y += 8;
    if (dos.overview) {
      d.setFont(BOOK_FAMILY, 'italic'); d.setFontSize(9); st(d, INK);
      for (const line of clampLines(wrap(d, dos.overview, CW - 6, 9), 6)) { d.text(line, ML, y + 3); y += 4.4; }
      y += 3;
    }
    if (dos.institutions.length) {
      d.setFont(BOOK_FAMILY, 'bold'); d.setFontSize(8); st(d, GOLD); d.text('INSTITUTIONS', ML, y + 3); y += 5;
      d.setFont(BOOK_FAMILY, 'normal'); d.setFontSize(8); st(d, BROWN);
      for (const line of clampLines(wrap(d, orderByName(dos.institutions, (n) => n).join(', '), CW - 6, 8), 4)) { d.text(line, ML, y + 3); y += 4; }
      y += 3;
    }
    if (dos.npcs.length) {
      d.setFont(BOOK_FAMILY, 'bold'); d.setFontSize(8); st(d, GOLD); d.text('NOTABLE FIGURES', ML, y + 3); y += 5;
      d.setFont(BOOK_FAMILY, 'normal'); d.setFontSize(8); st(d, BROWN);
      for (const n of dos.npcs.slice(0, 12)) {
        const sp2 = ensureSpace(d, y, 5, book.title, pageN); y = sp2.y; pageN = sp2.pageN;
        d.text(s(`${n.name}${n.role ? ` - ${n.role}` : ''}`), ML + 3, y + 3); y += 4;
      }
      y += 3;
    }
    if (dos.hooks.length) {
      d.setFont(BOOK_FAMILY, 'bold'); d.setFontSize(8); st(d, GOLD); d.text('HOOKS (DM)', ML, y + 3); y += 5;
      d.setFont(BOOK_FAMILY, 'normal'); d.setFontSize(8); st(d, BROWN);
      for (const h of dos.hooks.slice(0, 6)) {
        for (const line of clampLines(wrap(d, `- ${h}`, CW - 6, 8), 2)) {
          const sp3 = ensureSpace(d, y, 5, book.title, pageN); y = sp3.y; pageN = sp3.pageN;
          d.text(line, ML + 3, y + 3); y += 4;
        }
      }
    }
    footer(d, book.title, pageN);
  }
  return pageN;
}

function buildMapChapter(d, book, pageN) {
  let sp = chapterHeading(d, 'The Realm Map', pageN); const y0 = sp.y; pageN = sp.pageN;
  if (!book.map.nodes.length) {
    d.setFont(BOOK_FAMILY, 'italic'); d.setFontSize(9); st(d, MUTED);
    d.text('No settlements are bound into a realm yet.', ML, y0 + 4); footer(d, book.title, pageN); return pageN;
  }
  const frameY = y0 + 2, frameH = 150;
  rect(d, ML, frameY, CW, frameH, CREAM, TAN);
  // ⚠ THE EDGES GO IN UNCHANGED. `book.map.edges` is already `{from, to, type}` —
  // the shape forceLayout reads (graphLayout.js:111-112) and the shape the campaign
  // PDF's own map passes verbatim (generateCampaignPDF.js:336-339). This call used
  // to remap them to `{source, target}`, so `indexById.get(undefined)` missed and
  // the layout `continue`d past EVERY edge: every spring in the force simulation was
  // dropped and the realm was laid out as if nothing connected to anything. It is
  // invisible below 9 settlements (autoLayout returns circularLayout for ≤8 and
  // ignores edges), which is why no small fixture ever caught it. Do not "normalize"
  // this shape on the way in — the sink is silent.
  const positioned = autoLayout(
    book.map.nodes.map(n => ({ id: n.id, label: n.name })),
    book.map.edges,
  );
  const pos = new Map(positioned.map(p => [String(p.id), p]));
  const px = (v) => ML + 10 + v * (CW - 20);
  const py = (v) => frameY + 10 + v * (frameH - 20);
  sd(d, TAN); d.setLineWidth(0.3);
  for (const e of book.map.edges) {
    const a = pos.get(String(e.from)), b = pos.get(String(e.to));
    if (a && b) d.line(px(a.x), py(a.y), px(b.x), py(b.y));
  }
  for (const n of book.map.nodes) {
    const p = pos.get(String(n.id)); if (!p) continue;
    sf(d, GOLD); d.circle(px(p.x), py(p.y), 1.6, 'F');
    d.setFont(BOOK_FAMILY, 'normal'); d.setFontSize(7); st(d, INK);
    d.text(s(n.name), px(p.x) + 2.4, py(p.y) + 1);
  }
  footer(d, book.title, pageN);
  return pageN;
}

function buildReceiptsAppendix(d, book, pageN) {
  if (!book.receipts.length) return pageN;
  let sp = chapterHeading(d, 'Receipts - the forces between places', pageN); let y = sp.y; pageN = sp.pageN;
  for (const r of orderByName(book.receipts, (x) => x.name)) {
    const sp2 = ensureSpace(d, y, 8, book.title, pageN); y = sp2.y; pageN = sp2.pageN;
    d.setFont(BOOK_FAMILY, 'bold'); d.setFontSize(9); st(d, INK); d.text(s(r.name), ML, y + 3); y += 5;
    d.setFont(BOOK_FAMILY, 'normal'); d.setFontSize(8); st(d, BROWN);
    for (const src of r.sources.slice(0, 8)) {
      const sp3 = ensureSpace(d, y, 5, book.title, pageN); y = sp3.y; pageN = sp3.pageN;
      const line = `- ${src.from ? `${src.from}: ` : ''}${src.effect}${src.detail ? ` (${src.detail})` : ''}`;
      d.text(s(truncateAtWord(line, 90, '...')), ML + 3, y + 3); y += 4;
    }
    y += 3;
  }
  footer(d, book.title, pageN);
  return pageN;
}

/**
 * The State of the Realm chapter's RENDERED ROWS — split out of the painter so the
 * chapter's field reads are pinnable under this file's collector-not-bytes doctrine.
 * A siege row keys on `targetId`: liveSieges emits `{ targetId, coalition, frontCount,
 * visibility }` and carries NO `id` (src/domain/display/warStatus.js), so reading
 * `sg.id` paints the literal string 'undefined' for every besieged settlement. War-
 * exhaustion standings DO key on `id`. The campaign PDF's siege line is the twin read.
 * @param {any} realm collectRealmSummary's output
 * @returns {{ majors: string[], sieges: string[], weary: string[] }}
 */
export function realmChapterRows(realm) {
  const nameFor = typeof realm?.nameFor === 'function' ? realm.nameFor : (/** @type {any} */ id) => String(id);
  return {
    majors: (realm?.majors || []).map((/** @type {any} */ m) => m.headline || m.summary || String(m)),
    sieges: (realm?.sieges || []).map((/** @type {any} */ sg) => nameFor(sg.targetId)),
    weary: (realm?.weary || []).map((/** @type {any} */ w) => nameFor(w.id)),
  };
}

function buildRealmChapter(d, book, pageN) {
  const realm = book.realm;
  const wars = Array.isArray(book.warsEnded) ? book.warsEnded : [];
  // The chapter opens for a realm summary OR for a remembered war: a campaign can
  // have written a war down before its realm summary has anything to say.
  if (!realm?.present && !wars.length) return pageN;
  let sp = chapterHeading(d, 'State of the Realm', pageN); let y = sp.y; pageN = sp.pageN;
  const section = (label, rows) => {
    if (!rows || !rows.length) return;
    d.setFont(BOOK_FAMILY, 'bold'); d.setFontSize(8); st(d, GOLD); d.text(s(label).toUpperCase(), ML, y + 3); y += 5;
    d.setFont(BOOK_FAMILY, 'normal'); d.setFontSize(8); st(d, BROWN);
    for (const row of rows.slice(0, 10)) {
      const sp2 = ensureSpace(d, y, 5, book.title, pageN); y = sp2.y; pageN = sp2.pageN;
      d.text(s(`- ${row}`), ML + 3, y + 3); y += 4;
    }
    y += 3;
  };
  const rows = realmChapterRows(realm);
  section('Major headlines', rows.majors);
  section('Under siege', rows.sieges);
  section('War-weary', rows.weary);
  section('Wars that ended', wars);
  footer(d, book.title, pageN);
  return pageN;
}

/**
 * Paint + download the World Book. Fire-and-download (mirrors generateCampaignPDF):
 * returns nothing; calls doc.save(). The cover date is injectable via opts.now for
 * reproducible output; the pins walk collectWorldBook's structure, not these bytes.
 * `faithUnlocked` (default false) rides through to the realm collector — the premium
 * faith seam, so a free / lapsed / anon book is bound with no deity name in it.
 * @param {Object} campaign
 * @param {Array} allSaves
 * @param {{ mode?: 'dm' | 'player', now?: string, faithUnlocked?: boolean,
 *   loadFace?: Function }} [opts] `loadFace` is the embedded-face seam — see
 *   generateCampaignPDF.js for why it exists and who passes it.
 * @returns {Promise<void>} ASYNC since the embedded face is fetched.
 */
export async function generateWorldBook(campaign, allSaves = [], opts = {}) {
  if (!campaign) throw new Error('generateWorldBook: missing campaign');
  const startedAt = Date.now();
  const book = collectWorldBook(campaign, allSaves, opts);
  const d = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  // Before any setFont — see generateCampaignPDF.js.
  await registerBookFont(d, opts.loadFace);
  let pageN = 1;
  const generatedLabel = opts.now || new Date().toLocaleDateString('en-US');
  buildCover(d, book, generatedLabel);
  footer(d, book.title, pageN);
  pageN = buildChronicle(d, book, pageN);
  pageN = buildDossiers(d, book, pageN);
  pageN = buildMapChapter(d, book, pageN);
  pageN = buildRealmChapter(d, book, pageN);
  // Last chapter: its returned page count is not read again (the doc saves next).
  buildReceiptsAppendix(d, book, pageN);
  // ⚠ The kernel edge-trims BEFORE applying `max`, so a title whose 40th character
  // is a separator would download as `world-book-…-cliffs-.pdf`. Re-trimmed at the
  // call site (the kernel is deliberately untouched — several call sites mint
  // PERSISTED ids through its `max`), matching the two sibling exporters.
  const slug = slugify(searchLetters(book.title || 'world'), { max: 40, fallback: 'world' })
    .replace(/-+$/, '') || 'world';
  d.save(`world-book-${slug}${book.mode === 'player' ? '-player' : ''}.pdf`);

  // Export succeeded (doc.save triggered the download). The two sibling exporters
  // have always reported here; the World Book never did, so every book a buyer
  // successfully downloaded read in the funnel as an export that was asked for and
  // never arrived — its intent counterpart fires at CampaignFolder.jsx:147. Same
  // event, same moment, and the SAME payload shape the campaign sibling emits:
  // `canon_phase` is omitted at campaign scope (a multi-settlement export has no
  // single phase) and there is no narrative variant. `mode` is deliberately NOT a
  // prop — a new key would have to be documented in the taxonomy first.
  //
  // Fire-and-forget, exactly as the siblings are: an analytics fault must never
  // surface as an export failure. NOT emitted here: captureFingerprint's
  // per-settlement structural snapshots. The campaign PDF writes those, and adding a
  // second writer of the same snapshots is a data-shape decision, not funnel
  // consistency — recorded rather than smuggled in.
  try {
    track(EVENTS.PDF_EXPORT_COMPLETED, {
      scope: 'campaign',
      narrative_mode: false,
      duration_band: durationBand(Date.now() - startedAt),
    });
  } catch { /* analytics never breaks export */ }
}
import { officeAsHeld } from '../data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-33): the one print door of a person's office; at the end of the file, so no cited line moves
import { searchLetters } from '../lib/searchLetters.js'; // a file's name stands in plain letters (R92)
import { personShownOf } from '../domain/seat/rulerTitleShown.js'; // R90: the ruler by the official title, never by the trade
import { orderByName } from '../design/organic/lookOrder.js'; // LISTS 175, 218; at the end of the file, so no cited line moves

/**
 * Cover: the outside of the record book. The painting of a settlement of this size above, and under it, on the bare paper, what a clerk would
 * write on the first leaf: the name, one line of what the place is, then ruled fields. At the foot the maker's seal and motto, and across from
 * them the settlement's own emblem (HouseCountersealSeal, the mark the site gives it by its name).
 *
 * THE PICTURE STANDS ON THE FOOT OF THE SHEET, never stretched: US Letter shows less of its sky. What a crisis, a long name or a sentence needs
 * more, the picture gives by growing from its foot, so its paper reaches higher and the words with it (`roomFor`).
 *
 * One field a reader can type in: cover.campaign.
 */
import { statusCase } from '../../domain/display/labelCase.js'; import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';
import { terrainPrinted } from '../../domain/display/printedNames.js';
import { Page, View, Image } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { palette, type, pageOf, bodyWidth, groundOf, SIZE } from '../theme.js';
import { EditableText } from '../primitives/Editable.jsx';
import { Ledger } from '../primitives/Dense.jsx';
import { HouseCountersealSeal } from '../primitives/HouseCountersealSeal.jsx';
import { HOUSE_MOTTO } from '../../design/organic/logo.js';
import { BRAND_SEAL_PNG } from '../assets/brandSeal.js';
import { humanize, stripZwnj, cap, label as toLabel } from '../lib/format.js';
import { formatCount } from '../../domain/formatNumber.js';
import { printedDay } from '../../domain/display/printedDay.js';
import { UNTITLED_SETTLEMENT } from '../../domain/display/untitledSettlement.js';
import { safetyQualifierLed } from '../../domain/display/safetyShown.js'; // PAGE-1 SAFETY: the owner's line, led by its word
import { prosperityInCrisisLed } from '../../domain/display/prosperityInCrisis.js'; // COHERENCE-UPKEEP-6 (ruling D(iii)): the sentence led by the word it explains
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js'; // SPELLING 5 (E): a good's printed name, at the print site

/** The composed picture's height for a width of 1, and the share of it, from its foot, that is bare enough for words (public/print/cover-*.jpg). */
const PICTURE = { ratio: 1870 / 1323, words: 0.435 };
/** What the foot of the cover keeps for the seal: its margin, its height and a little air. */
const FOOT = { bottom: 34, seal: 46, air: 12 };
const LABELS = 96;

/** About how many lines a text takes: `em` is the face's mean letter, on the generous side. */
const linesOf = (text, size, width, em = 0.5) => (text ? Math.max(1, Math.ceil((String(text).length * size * em) / width)) : 0);

/** The room under the name: its long letters reach below their line, the more the larger they are. @param {number} size */
const underName = (size) => (size === SIZE.cover ? 12 : 7);

/** The size of the name: the largest at which it stands on one line, else on two with no word wider than the sheet. */
function nameSize(name, width) {
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length));
  if (linesOf(name, SIZE.cover, width, 0.58) <= 1) return SIZE.cover;
  return linesOf(name, SIZE.initial, width, 0.58) <= 2 && linesOf('x'.repeat(longest), SIZE.initial, width, 0.62) <= 1 ? SIZE.initial : SIZE.name;
}

/** How high the words of this cover stand, in points: counted, since the picture has to be set before the renderer has laid them out. */
function heightOf({ name, line, rows, width }) {
  const size = nameSize(name, width); const beside = width - LABELS;
  const row = (r) => 5.3 + 15 * Math.max(1, linesOf(`${r.value || ''}${[].concat(r.after || '').join('')}`, SIZE.body, beside)) + 12.5 * linesOf(r.note, SIZE.small, beside);
  return 17 + linesOf(name, size, width, 0.58) * size * 1.05 + underName(size) + linesOf(line, SIZE.line, width) * 17 + 20 + rows.reduce((sum, r) => sum + row(r), 0);
}

/** The crises as the cover names them: two in full, the rest by their number (more than two is wallpaper). */
function crisisRows(chips) {
  const top = chips.slice(0, 2); const more = chips.length - top.length;
  return top.map((c, i) => {
    const stored = c.label || c.icon || 'Crisis'; const said = crisisNamePrinted(stored);
    return {
      label: i ? '' : chips.length === 1 ? 'Active crisis' : 'Active crises',
      value: said === stored ? humanize(stored) : said, // a custom crisis in its own words, never its key
      note: [c.summary ? stripZwnj(c.summary) : '', i === top.length - 1 && more > 0 ? `${more} more inside.` : ''].filter(Boolean).join(' '),
    };
  });
}

export function Cover({ settlement, narrativeMode = false, vm, isFounder = false, isAnonymous = false, now = null, size = 'A4', paper = 'vellum', art = null }) {
  // The export date is the ONE non-reproducible byte on a cover, so it rides the
  // same injectable seam the World Book cover uses (generateWorldBook opts.now):
  // a caller/fixture may pass the already-formatted label, and omitting it keeps
  // the previous wall-clock behavior exactly.
  const date = printedDay(now);

  const ident = vm?.summary?.identity || {};
  const crisis = vm?.summary?.crisis?.chips || [];
  const situation = vm?.summary?.situation || {};
  const overview = vm?.overview || {};

  const name = ident.name || settlement?.name || UNTITLED_SETTLEMENT;
  const tier = ident.tier || (settlement?.tier ? cap(settlement.tier) : '');
  const race = ident.dominantRace || settlement?.dominantRace || settlement?.race || '';
  const region = terrainPrinted(ident.terrain || settlement?.terrain) || settlement?.region || '';

  // Stat strip values
  // §69.4: `num()` returns an UNGROUPED String(Math.round(n)), so the cover read
  // `8000` while Overview.jsx:39 in the SAME DOCUMENT read `8,000` via formatCount.
  const popValue = formatCount(ident.population);

  const prosperity = overview.prosperity || null;

  const safety = overview.safetyBand || overview.safety || null; // the word alone (row 1476): the crises stand by name below

  const defenseLabel = situation.defense?.readiness || null;

  // the governments, ONE 9: the government by its name, then the power in the seat
  const head = situation.power?.head || null;
  const govLabel = head ? head.seat : situation.power?.governanceType
    ? humanize(situation.power.governanceType)
    : null;
  const govName = head?.government || situation.power?.governingName || null;

  // TAIL-EXPORTS-PDF-2 (the chair's ruling E15 (1)): the cover names the first export the tab's Exports print
  // (tradeListDisplay.js :: tradeListsAsPrinted, the economics slice's `exportsShown`), with the mark that list keeps,
  // and none where a siege stops trade: the record's raw first export ("Salted fish (naval route only)") printed on a
  // village under siege that sends nothing out by any road. A view model without the slice reads the summary's top export,
  // the printed list's first too (MS-1 ROUTES 2: never the record's raw first export).
  const econ = vm?.economics;
  const topExport = Array.isArray(econ?.exportsShown)
    ? (!econ.tradeStopped && econ.exportsShown[0] ? toLabel(econ.exportsShown[0]) : null)
    : (situation.economy?.topExport || null);

  const id = vm?.identity || {}; const access = id.tradeAccess && id.tradeAccess !== 'random' ? cap(humanize(id.tradeAccess)) : null;
  const line = [tier, race && cap(race), popValue && `population ${popValue}`, access, id.age ? `${id.age} years old` : null, region && cap(region)].filter(Boolean).join(' · ');
  const rows = [
    (govName || govLabel) && { label: 'Governed by', value: govName || govLabel, after: govName && govLabel ? [' · ', govLabel] : '' },
    // Where a crisis in force lowered the word, the vm's one sentence says what the place is in ordinary years (ruling 1(a), REVIEW-UPKEEP-2).
    prosperity && { label: 'Prosperity', value: cap(prosperity), after: topExport ? [' · ', `Top export: ${goodNamePrinted(topExport)}`] : '', note: overview.prosperityInCrisis ? prosperityInCrisisLed(overview.prosperityInCrisis) : null },
    // Where the law stands two or more steps away, or the record holds what the word could not see, the owner's line (PAGE-1 SAFETY): in the DM's own document alone.
    safety && { label: 'Safety', value: String(statusCase(safety)), after: defenseLabel ? [' · ', `Defence: ${statusCase(defenseLabel)}`] : '', note: vm?.safetyQualifier ? safetyQualifierLed(vm.safetyQualifier) : null },
    ...crisisRows(crisis),
    { label: 'Printed', after: date },
    { label: 'Campaign', field: <EditableText name="cover.campaign" defaultValue="" showField hideIfEmpty={false} style={{ ...type.body, color: palette.ink }} /> },
  ].filter(Boolean);
  // ⛔ ONE TIER WORD PER COVER (STYLE-RULINGS-2 B1(d), 2026-11-09): an anonymous export is the free preview, and a founder is a signed-in
  // account, so the two never name one export; where a caller passes both, the preview's word stands. tests/pdf/restoredSubsections.test.js (B4)
  const marks = [isAnonymous ? 'Free preview. Forge your own at settlementforge.com' : isFounder ? 'Founder edition' : null, narrativeMode ? 'Enhanced' : null].filter(Boolean);
  return <CoverSheet heading="Settlement dossier" name={name} line={line} rows={rows} marks={marks} emblem={settlement?.name || ''} size={size} paper={paper} art={art} />;
}

/**
 * THE COVER'S SHEET, of words worked out already: the maker's above and the players' (PlayersPDF.jsx) are set alike.
 * @param {{ heading: string, name: string, line: string, rows: any[], marks?: string[], emblem?: string, size?: string, paper?: string, art?: string | null }} props
 */
export function CoverSheet({ heading, name, line, rows, marks = [], emblem = '', size = 'A4', paper = 'vellum', art = null }) {
  const geo = pageOf(size); const width = bodyWidth(size);
  const shownName = stripZwnj(name);
  const needed = heightOf({ name: shownName, line, rows, width }) + FOOT.bottom + FOOT.seal + FOOT.air;
  // the picture as wide as the sheet, or wider where the words ask for more of its paper
  const pictureW = Math.max(geo.width + 1, needed / (PICTURE.ratio * PICTURE.words)); const pictureH = pictureW * PICTURE.ratio;
  const top = geo.height - pictureH * PICTURE.words;
  return (
    <Page size={size} style={{ backgroundColor: groundOf(paper), padding: 0 }}>
      <View style={{ height: geo.height - 1 }}>
        {art && paper !== 'plain' && <Image src={art} style={{ position: 'absolute', top: geo.height + 1 - pictureH, left: (geo.width - pictureW) / 2, width: pictureW, height: pictureH }} />}
        <View style={{ position: 'absolute', top, left: geo.marginH, right: geo.marginH }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
            <Text style={type.label}>{heading}</Text>
            <View style={{ flexDirection: 'row' }}>
              {marks.map((m) => <Text key={m} style={{ ...type.label_plain, color: palette.muted, marginLeft: 12 }}>{m}</Text>)}
            </View>
          </View>
          {/* The name is plain Text, not a form field: it must always be seen, and be found by a search. */}
          <Text style={{ ...type.cover_title, fontSize: nameSize(shownName, width) }}>{shownName}</Text>
          <Text style={{ fontFamily: 'Lora', fontSize: SIZE.line, color: palette.second, marginTop: underName(nameSize(shownName, width)) }}>{line}</Text>
          <View style={{ height: 1.1, backgroundColor: palette.second, marginTop: 12 }} /><View style={{ height: 0.5, backgroundColor: palette.second, marginTop: 1.4, marginBottom: 5 }} />
          <Ledger rows={rows} labelWidth={LABELS} />
          <View style={{ height: 0.5, backgroundColor: palette.border, marginTop: -8 }} />
        </View>
        {/* The charter's close: the maker's seal, and the settlement's own emblem across from it. Both seals are inline pictures: an <Image>
            that cannot be read draws NOTHING and says so to no test. */}
        <View style={{ position: 'absolute', left: geo.marginH, right: geo.marginH, bottom: FOOT.bottom, flexDirection: 'row', alignItems: 'center' }}>
          <Image src={BRAND_SEAL_PNG} style={{ height: FOOT.seal, marginRight: 11 }} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: 'Lora', fontWeight: 700, fontSize: SIZE.section, color: palette.ink }}>SettlementForge</Text>
            <Text style={{ fontFamily: 'Lora', fontSize: SIZE.body, color: palette.muted, marginTop: 1 }}>{HOUSE_MOTTO}</Text>
          </View>
          {emblem && <HouseCountersealSeal seed={emblem} size={30} ink={palette.muted} />}
        </View>
      </View>
    </Page>
  );
}

export default Cover;

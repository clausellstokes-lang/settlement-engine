/**
 * PageChrome: a page's frame. Every page of the dossier is a page of its own here too: it starts at the
 * top of a new sheet, says at its head which settlement and which tab it belongs to, and the tab names there can be pressed on a screen.
 *
 * All a frame knows comes in the page's `chapter` (its shape stands at the head of SettlementPDF.jsx). No hook stands here or anywhere under
 * src/pdf, and no map lives in a module: the worker draws one document after another, and what one document knows must not reach the next.
 */
import { Page, View, Image, Link, Canvas } from '@react-pdf/renderer'; import { Text } from './PrintText.jsx';
import { palette, type, pageOf, bodyWidth, groundOf, sheetStyle, SIZE } from '../theme.js';
import { HouseCountersealSeal } from './HouseCountersealSeal.jsx';
import { BRAND_SEAL_PNG } from '../assets/brandSeal.js';
import { UNTITLED_SETTLEMENT } from '../../domain/display/untitledSettlement.js';
import NOTES_WORD from '../lib/notesWord.json';

// a fixed text carries no lineHeight (the renderer multiplies it at every relayout)
const HEAD = { fontFamily: 'Lora', fontSize: SIZE.small, color: palette.muted };
const FOOT = { fontFamily: 'Nunito', fontSize: SIZE.label, color: palette.faint };

/** @param {{ size?: string }} props the sheet's size: its margins are the foot's too */
export function Foot({ size = 'A4' }) {
  const { marginH } = pageOf(size);
  return (
    <View fixed style={{ position: 'absolute', bottom: 21, left: marginH, right: marginH, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}><Image src={BRAND_SEAL_PNG} style={{ height: 16, marginRight: 5 }} /><Text style={FOOT}>SettlementForge</Text></View>
      <Text style={FOOT} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
    </View>
  );
}

/**
 * The leaf a sheet stands on. In a bound book of vellum the yellower hair side always faces a hair side and the paler flesh side a flesh side, so
 * two sheets that lie open together match and the next two differ. Four leaves, turned about for the left hand, give every sheet another than its neighbour.
 * No leaves (plain paper, or a picture that could not be fetched): the sheet keeps its own ground.
 * @param {{ leaves?: { hair1?: string|null, hair2?: string|null, flesh1?: string|null, flesh2?: string|null } | null }} props
 */
export function Leaf({ leaves = null }) {
  if (!leaves) return null;
  return (
    <View fixed style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} render={({ pageNumber }) => {
      const right = pageNumber % 2 === 1; const opening = Math.floor(pageNumber / 2); const n = Math.floor(opening / 2) % 2;
      const src = leaves[`${opening % 2 ? 'hair' : 'flesh'}${(right ? n : 1 - n) + 1}`];
      return src ? <Image src={src} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, ...(right ? {} : { transform: 'scale(-1, 1)' }) }} /> : null;
    }} />
  );
}

/** The head's line, cut to the room beside the tabs: a page whose title holds the name says the name once, and a very long name ends in an ellipsis. */
export function headLine(name, title, room) {
  const fits = (words) => words.length * SIZE.small * 0.56 <= room; // Lora Bold's mean letter, on the generous side
  const tail = title ? `${title}, continued` : '';
  const whole = tail ? `${name} · ${tail}` : name;
  if (fits(whole)) return whole;
  if (tail && title.includes(name)) { // a page whose title holds the name says it once; a longer one is cut at a word, and still says that it goes on
    if (fits(tail)) return tail;
    const end = '… continued'; const piece = title.slice(0, Math.max(8, Math.floor(room / (SIZE.small * 0.56)) - end.length)); const word = piece.lastIndexOf(' ');
    return `${(word > piece.length / 2 ? piece.slice(0, word) : piece).trimEnd()}${end}`;
  }
  const left = Math.max(8, Math.floor(room / (SIZE.small * 0.56)) - (tail ? tail.length + 4 : 1));
  const piece = name.slice(0, left); const word = piece.lastIndexOf(' ');
  const cut = name.length > left ? `${(word > left / 2 ? piece.slice(0, word) : piece).trimEnd()}…` : name; // at a word's end, where there is one
  return tail ? `${cut} · ${tail}` : cut;
}
/** What the tabs take of the head's width: each its word in spaced capitals and its two margins. */
const tabsWide = (tabs) => tabs.reduce((sum, t) => sum + 18 + t.length * 6.9, 0);

/**
 * The head every page carries: whose dossier it is, the page's name from its second sheet on, and the tabs with the one it stands under.
 * @param {{ name: string, title?: string, tab?: string, tabs?: string[], size?: string, narrated?: boolean }} props
 */
export function RunningHead({ name, title = '', tab = '', tabs = [], size = 'A4', narrated = false }) {
  const line = `0.7pt solid ${palette.ink}`; const { marginH } = pageOf(size);
  const room = bodyWidth(size) - tabsWide(tabs) - (narrated ? 52 : 6);
  return (
    <View fixed style={{ position: 'absolute', top: 21, left: marginH, right: marginH, height: 21, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'stretch' }}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', borderBottom: line, paddingBottom: 5 }}>
        <Text style={{ ...HEAD, fontWeight: 700, color: palette.ink }} render={({ subPageNumber }) => headLine(String(name), subPageNumber > 1 ? title : '', room)} />
        {narrated && <Text style={{ ...HEAD, fontStyle: 'italic', marginLeft: 9 }}>Narrated</Text>}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'stretch' }}>
        {tabs.map((t) => (t === tab
          ? <View key={t} style={{ borderTop: line, borderLeft: line, borderRight: line, justifyContent: 'flex-end', paddingHorizontal: 9, paddingBottom: 5.7 }}><Text style={{ ...type.label, color: palette.ink, fontWeight: 800 }}>{t}</Text></View>
          : <Link key={t} src={`#part-${t}`} style={{ textDecoration: 'none', justifyContent: 'flex-end', paddingHorizontal: 9, paddingBottom: 5, borderBottom: line }}><Text style={{ ...type.label, color: palette.faint }}>{t}</Text></Link>))}
      </View>
    </View>
  );
}

const ROW = { fontFamily: 'Lora', fontSize: SIZE.entry, color: palette.second };
/** A tab's title page: its name in the middle of a whole sheet, and under it the pages that belong to it, each with its number. */
export function PartTitle({ part, name, pageNoOf, size = 'A4', paper = 'vellum', art = null }) {
  const { width, height } = pageOf(size);
  const rows = part.chapters.length; const block = 118 + rows * 23;
  return (
    <Page size={size} style={{ backgroundColor: groundOf(paper), padding: 0 }} id={`part-${part.title}`} bookmark={{ title: part.title, ref: `tab-${part.title}`, expanded: true }}>
      <View style={{ height: height - 1 }}>
      {art && paper !== 'plain' && <Image src={art} style={{ position: 'absolute', top: 0, left: 0, width: width + 1, height: height + 1 }} />}
      <View style={{ position: 'absolute', top: (height - block) / 2, left: 0, right: 0, alignItems: 'center' }}>
        <HouseCountersealSeal seed={name} size={20} ink={palette.muted} />
        <Text style={{ ...type.label, marginTop: 9, marginHorizontal: 60, textAlign: 'center' }}>{name}</Text>
        <Text style={{ fontFamily: 'Lora', fontWeight: 700, fontSize: SIZE.cover, color: palette.ink, marginTop: 2 }}>{part.title}</Text>
        <View style={{ width: 268, marginTop: 10 }}>
          <View style={{ height: 1.1, backgroundColor: palette.second }} /><View style={{ height: 0.5, backgroundColor: palette.second, marginTop: 1.4 }} />
          {part.chapters.map((c, i) => (
            <Link key={c.key} src={`#chapter-${c.key}`} style={{ textDecoration: 'none' }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4.5, borderBottom: i < rows - 1 ? `0.5pt solid ${palette.border}` : 'none' }}>
                <Text style={ROW}>{c.title}</Text>
                <Text style={{ ...ROW, width: 40, textAlign: 'right' }} render={() => `${pageNoOf(c.key) || ''}`} />
              </View>
            </Link>
          ))}
        </View>
      </View>
      </View>
    </Page>
  );
}
/** What a page leaves free on its last sheet: under the page's own rule the word Notes and dotted lines to write on. Too little room stays bare. */
export function RuledRest() {
  return (
    <Canvas style={{ flexGrow: 1 }} paint={(painter, width, height) => {
      const top = 15; const first = top + 38; const step = 21;
      if (!(height >= first + 3 * step)) return null; // also while the canvas is measured and has no height yet, or it claims a sheet for itself
      painter.moveTo(0, top).lineTo(width, top).lineWidth(0.75).strokeColor(palette.ink).stroke();
      painter.save().translate(0, top + 14).path(NOTES_WORD.d).fill(palette.gold).restore();
      painter.save(); for (let y = first; y <= height - 6; y += step) painter.moveTo(0, y).lineTo(width, y).lineWidth(0.7).dash(0.7, { space: 2.9 }).strokeColor(palette.dots).stroke(); painter.restore();
      return null;
    }} />
  );
}

/**
 * What a list says again at the head of a sheet it runs on to: its column heads, or the name of its group. `stood` is the page's
 * `chapter.stood`, the document's own memory of where each row stood; `of` is the list's own name, `k` the row's place in it. The row before it
 * stood on another sheet, so the reader is told again what he is reading. Without a memory nothing is said again.
 * @param {Map<string, number[]>|null|undefined} stood @param {string} of @param {number} k @param {number} pageNumber
 */
export function movedOn(stood, of, k, pageNumber) {
  if (!stood) return false;
  const list = stood.get(of) || []; if (!stood.has(of)) stood.set(of, list);
  const before = list[k - 1]; list[k] = pageNumber;
  return k > 0 && before != null && before !== pageNumber;
}
export function Again({ stood, of, k, children }) {
  return <View render={({ pageNumber }) => (movedOn(stood, of, k, pageNumber) ? children : null)} />;
}

/** What a list that runs on is called at the head of its next sheet, the same words on every page: the group's name, and that it goes on. The comma is the name's own: between two faces a line may end. @param {{ children: string, style?: any }} props */
export function Continued({ children, style = type.label }) {
  return <Text style={style}>{`${children},`}<Text style={{ color: palette.faint, letterSpacing: 0, textTransform: 'none' }}>{' continued'}</Text></Text>;
}

/** The frame of one page. `chapter` tells it the tab, the page's name, the size and the paper; without one it is a bare A4 sheet. */
export function PageChrome({ settlement, chapter = null, narrativeMode = false, children, ...pageProps }) {
  const size = chapter?.size || 'A4';
  return (
    <Page size={size} style={sheetStyle(size, chapter?.paper)} wrap {...pageProps}>
      <Leaf leaves={chapter?.leaves} />
      {chapter?.tab && <RunningHead name={settlement?.name || UNTITLED_SETTLEMENT} title={chapter.title} tab={chapter.tab} tabs={chapter.tabs} size={size} narrated={narrativeMode} />}
      {children}
      <RuledRest />
      <Foot size={size} />
    </Page>
  );
}

export default PageChrome;

/**
 * Register: the few forms the chapters share where a list is no plain ledger. A list sorted by what binds its rows, the kind in the
 * left margin and said again on every sheet the list runs on to; lines of words with a hairline between two; a fact of an entry
 * with its small label before it; and the key to the marks a list carries. HOOK-FREE, as every section.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { type, palette } from '../theme.js'; import { isMakersWords } from '../../domain/display/makersWords.js';
import { movedOn, Again, Continued } from '../primitives/PageChrome.jsx';

const HAIR = `0.5pt solid ${palette.border}`;

/**
 * One row of a list sorted by its kinds. The first row of a kind stands under a black rule with the kind in the margin; a row that
 * opens a new sheet says the kind again.
 * @param {{ stood?: Map<string, number[]>|null, of: string, k: number, kind: string, sub?: string[], count?: number, width?: number, id?: string, wrap?: boolean, children: any }} props
 *   `stood` the page's `chapter.stood`, `of` the list's own name, `k` the row's place in its kind, `count` how many
 *   the kind holds, `sub` smaller lines under it
 */
export function KindRow({ stood = null, of, k, kind, sub = [], count = 0, width = 104, id = undefined, wrap = false, children }) {
  const first = k === 0;
  const label = { ...type.label, letterSpacing: 0.6 };
  return (
    <View id={id} wrap={wrap} style={{ flexDirection: 'row', borderTop: first ? `0.75pt solid ${palette.ink}` : 'none' }}>
      <View style={{ width, paddingRight: 10, paddingTop: 5 }}>
        {first ? <View render={({ pageNumber }) => { movedOn(stood, of, k, pageNumber); return null; }} /> : null}{/* where the kind begins, or its second row would not know that it moved on */}
        {first ? <Text style={label}>{count ? `${kind} (${count})` : kind}</Text> : <Again stood={stood} of={of} k={k}><Continued style={label}>{kind}</Continued></Again>}
        {first ? sub.map((line) => <Text key={line} style={{ ...type.label_plain, marginTop: 1.5 }}>{line}</Text>) : null}
      </View>
      <View style={{ flex: 1, paddingTop: 2.8, paddingBottom: 3.6, borderTop: first ? 'none' : HAIR }}>{children}</View>
    </View>
  );
}

/** Lines of words, a hairline between two. @param {{ lines: string[], style?: any }} props */
export function PlainLines({ lines, style = type.body }) {
  return (
    <>
      {lines.filter(Boolean).map((line, i) => (
        <View key={i} wrap={false} style={{ paddingVertical: 2.4, borderTop: i ? HAIR : 'none' }}><Text style={style}>{line}</Text></View>
      ))}
    </>
  );
}

/** What would mend an issue: its label in a column of its own, a line each beside it. @param {{ fixes: string[] }} props */
export function Fixes({ fixes }) {
  return (
    <View style={{ flexDirection: 'row', marginTop: 2 }}>
      <Text style={{ ...type.label, color: palette.muted, width: 104, paddingRight: 8, paddingTop: 0.8 }}>Suggested fixes</Text>
      <View style={{ flex: 1 }}>{fixes.map((fix, i) => <Text key={i} style={type.small}>{fix}</Text>)}</View>
    </View>
  );
}

/** A smaller line of an entry with its name before it. @param {{ name: string, children: any }} props */
export function NamedLine({ name, children }) {
  return <Text style={{ ...type.small, marginTop: 1 }}><Text style={type.label_plain}>{`${name}: `}</Text>{children}</Text>;
}

/** What the marks beside the names of a list mean, on one line under it. @param {{ marks: Array<[string, string]> }} props */
export function KeyLine({ marks }) {
  if (!marks.length) return null;
  return (
    <Text style={{ ...type.small, fontStyle: 'italic', marginTop: 3 }}>
      {marks.map(([mark, words], i) => <Text key={mark}>{i ? '     ' : ''}<Text style={{ fontWeight: 700, fontStyle: 'normal', color: palette.gold }}>{`${mark} `}</Text>{words}</Text>)}
    </Text>
  );
}

/** Whether the maker wrote this line, laid in the record or kept beside it as an edit: such a line is printed as typed. @param {any} town @param {string} words */
export const typedByMaker = (town, words) => isMakersWords(town, words) || Object.values(town?._userEdits || {}).some((e) => /** @type {any} */ (e)?.value === words);

/** The star beside a name, in print, everywhere: the maker's own content, in the site's own words (ORDER.md, ruling 5). @type {[string, string]} */
export const CUSTOM_MARK = ['*', 'Custom content'];

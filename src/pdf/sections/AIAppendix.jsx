/**
 * AIAppendix: the page Guidance, printed only on a narrated copy whose narration wrote it, last in the book.
 *
 * Four parts, in order: the DM's compass (red flags, adventure hooks, one turn for a slow evening), what sets the place apart, its
 * small grievances, and who is tied to whom. The page stands under the head every narrated sheet carries.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand, LabelBlock } from '../primitives/Dense.jsx';
import { PlainLines } from './Register.jsx';
import { Heading } from '../primitives/Heading.jsx';
import { type, palette } from '../theme.js';
import { cap, oneCapital, safe } from '../lib/format.js';

/** Whether the page has anything in it: with no guidance written it is left out of the book, its line in Contents and its tab's title sheet with it (ORDER.md, ruling 4). @param {any} vm */
export function appendixHolds(vm) {
  const a = vm?.aiAppendix; const c = a?.dmCompass;
  const some = (list) => Array.isArray(list) && list.some((x) => textOf(x));
  return !!a && (some(c?.hooks) || some(c?.redFlags) || !!textOf(c?.twist) || some(a.identityMarkers) || some(a.frictionPoints) || a.connectionsMap?.length > 0);
}

export function AIAppendix({ settlement, chapter = null, narrativeMode, vm }) {
  // Defence-in-depth: only render when narrative content actually exists.
  if (!narrativeMode || !appendixHolds(vm)) return null;
  const a = vm.aiAppendix;
  const compass = a.dmCompass || {};
  const hasFlags = (compass.redFlags || []).length > 0;
  const hasHooks = (compass.hooks || []).length > 0;
  const twist = textOf(compass.twist);
  const hasDmCompass = hasFlags || hasHooks || !!twist;
  const hasIdentity = (a.identityMarkers || []).length > 0;
  const hasFriction = (a.frictionPoints || []).length > 0;
  const hasConnections = (a.connectionsMap || []).length > 0;

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand chapter={chapter} title="Guidance" />
      {/* the groups A to Z by the words printed, the lines in each as written (LISTS 212) */}
      {(hasFlags || hasHooks || twist) && (
        <>
          {hasFlags && <Part first title="Red flags"><PlainLines lines={(compass.redFlags || []).map(textOf)} /></Part>}
          {hasHooks && <Part first={!hasFlags} title="Adventure hooks"><PlainLines lines={(compass.hooks || []).map(textOf)} /></Part>}
          {twist && <Part first={!hasFlags && !hasHooks} title="If the session is dragging"><Text style={type.body}>{twist}</Text></Part>}
        </>
      )}

      {hasIdentity && (
        <Part first={!hasDmCompass} title="What sets it apart">
          {a.identityMarkers.filter((m) => textOf(m)).map((m, i) => (m?.label
            ? <LabelBlock key={`im-${i}`} first={i === 0} label={oneCapital(cap(safe(m.label)))}><Text style={type.body}>{textOf(m)}</Text></LabelBlock>
            : <View key={`im-${i}`} wrap={false} style={{ paddingVertical: 4.6, borderTop: i ? `0.5pt solid ${palette.border}` : 'none' }}><Text style={type.body}>{textOf(m)}</Text></View>))}
        </Part>
      )}

      {hasFriction && (
        <Part first={!hasDmCompass && !hasIdentity} title="Grievances">
          {orderByName(a.frictionPoints, whoOf).map((fp, i) => (
            <View key={`fp-${i}`} wrap={false} style={{ paddingVertical: 3, borderTop: i ? `0.5pt solid ${palette.border}` : 'none' }}>
              {(fp.who || fp.parties) && <Text style={type.body_em}>{whoOf(fp)}</Text>}
              <Text style={type.body}>{textOf(fp)}</Text>
            </View>
          ))}
        </Part>
      )}

      {hasConnections && (
        <Part first={!hasDmCompass && !hasIdentity && !hasFriction} title="Connections">
          <PlainLines lines={orderByName(orderByName(a.connectionsMap, (c) => endOf(c.to || c.target || c.b)), (c) => endOf(c.from || c.source || c.a)).map((c) => connectionLine(c, settlement))} />
        </Part>
      )}
    </PageChrome>
  );
}

/** One part of the page: its heading, then its lines. The first stands right under the page's own rule and draws none. */
function Part({ title, first = false, children }) {
  return <><Heading level={3} line={!first}>{title}</Heading>{children}</>;
}

function textOf(item) {
  if (!item) return '';
  // safe() = noLig + null-guard: defuse the Lora f-ligature substitution
  // (fi/fl/ff render a tofu glyph after the f). AI-narrative prose flows
  // through here, so it must be defused like the rest of the dossier text.
  if (typeof item === 'string') return safe(item);
  return safe(
    item.text || item.what || item.description || item.summary || item.label || item.title || item.detail || '',
  );
}

function endpointOf(e) {
  if (!e) return '–';
  if (typeof e === 'string') return e;
  return e.name || e.label || e.title || '–';
}

/** A name inside a sentence: its article small ("the Weavers"). @param {string} name */
const within = (name) => name.replace(/^The(?= )/, 'the');

/** What a tie runs through: a house of the place by its common name ("the toll house"), anything else as it is spelled. */
function throughName(via, settlement) {
  const bare = (v) => String(v || '').replace(/^the\s+/i, '').trim().toLowerCase();
  const houses = Array.isArray(settlement?.institutions) ? settlement.institutions : [];
  return houses.some((h) => h && bare(institutionHouseLabelShownIn(h, settlement)) === bare(via)) ? String(via).toLowerCase() : within(String(via));
}

/** A connection as one sentence, as the page says it (row 1581). @param {any} c @param {any} settlement @returns {string} */
export function connectionLine(c, settlement) {
  const nature = String(c?.nature || c?.relationship || c?.type || c?.kind || 'and').trim();
  const verb = nature.charAt(0).toLowerCase() + nature.slice(1);
  const line = `${endOf(c?.from || c?.source || c?.a)} ${verb} ${within(endOf(c?.to || c?.target || c?.b))}`;
  return safe(c?.via ? `${line}, through ${throughName(c.via, settlement)}` : c?.note ? `${line}. ${c.note}` : line);
}

export default AIAppendix;
import { institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 212; at the end of the file, so no cited line moves

/** Who a friction point names, as its line prints them. */
const whoOf = (fp) => { const p = fp?.who || fp?.parties; return Array.isArray(p) ? p.map((n, i) => (i ? within(String(n)) : String(n))).join(' and ') : String(p || ''); };
/** A connection's end, as its row prints it. */
const endOf = (end) => String(endpointOf(end) ?? '');

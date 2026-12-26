/**
 * AIAppendix — chapter 13. ONLY rendered when narrativeMode is true.
 *
 * Four AI-only sub-sections, in order:
 *   • DM Compass       — 3 ready-to-run hooks, 2 red-flag warnings, 1 twist
 *   • Identity Markers — 4–6 concrete sensory / physical details
 *   • Friction Points  — 3–5 named small-scale interpersonal grievances
 *   • Connections Map  — 4–8 NPC ↔ faction / institution edges
 *
 * Visually distinct from the rest of the dossier: slate accent rule, its
 * tint background tones, and an "AI-AUTHORED" eyebrow on every sub-block so
 * the GM remembers this content was generated, not derived from raw rules.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { Section } from '../primitives/Section.jsx';
import { Heading } from '../primitives/Heading.jsx';
import { type, palette, space, pt } from '../theme.js';
import { cap, oneCapital, safe } from '../lib/format.js';

/** What the appendix has to say, part by part; the document prints the page and its tab only where one of them holds (ORDER, ruling 4). */
function partsOf(vm) {
  const a = vm?.aiAppendix;
  return {
    hasDmCompass: !!(a?.dmCompass && ((a.dmCompass.hooks || []).length || (a.dmCompass.redFlags || []).length || a.dmCompass.twist)),
    hasIdentity: (a?.identityMarkers || []).length > 0,
    hasFriction: (a?.frictionPoints || []).length > 0,
    hasConnections: (a?.connectionsMap || []).length > 0,
  };
}
/** @param {any} vm @returns {boolean} */
export const appendixHolds = (vm) => Object.values(partsOf(vm)).some(Boolean);

export function AIAppendix({ settlement, chapter = null, narrativeMode, vm }) {
  // Defence-in-depth: only render when narrative content actually exists.
  if (!narrativeMode || !appendixHolds(vm)) return null;
  const a = vm.aiAppendix;
  const { hasDmCompass, hasIdentity, hasFriction, hasConnections } = partsOf(vm);

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <Section chapter={chapter} title="Guidance" accent={palette.ai}>
        {/* ── DM COMPASS ──────────────────────────────────────────── */}
        {hasDmCompass && (
          <View style={{ marginBottom: space.lg }}>
            {/* the groups A to Z by the words printed, the lines in each as written (LISTS 212) */}
            {(a.dmCompass.redFlags || []).length > 0 && (
              <View style={{ marginBottom: space.sm }}>
                <Text style={{ ...type.label_plain, color: palette.ai, fontSize: pt['8'], marginBottom: 6 }}>
                  Red flags
                </Text>
                {a.dmCompass.redFlags.map((f, i) => (
                  <View key={`rf-${i}`} style={{ flexDirection: 'row', marginBottom: 4 }} wrap={false}>
                    <Text style={{ ...type.body_em, color: palette.bad, marginRight: 6 }}>•</Text>
                    <Text style={{ ...type.body, flex: 1 }}>{textOf(f)}</Text>
                  </View>
                ))}
              </View>
            )}

            {(a.dmCompass.hooks || []).length > 0 && (
              <View style={{ marginBottom: space.sm }}>
                <Text style={{ ...type.label_plain, color: palette.ai, fontSize: pt['8'], marginBottom: 6 }}>
                  Adventure hooks
                </Text>
                {a.dmCompass.hooks.map((h, i) => (
                  <View
                    key={`h-${i}`}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'flex-start',
                      paddingVertical: 6,
                      borderBottom:
                        i < a.dmCompass.hooks.length - 1
                          ? `0.3pt solid ${palette.border}`
                          : undefined,
                    }}
                    wrap={false}
                  >
                    <Text
                      style={{
                        ...type.label_em,
                        color: palette.ai,
                        width: 24,
                        fontSize: pt['9'],
                      }}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </Text>
                    <Text style={{ ...type.body, flex: 1 }}>{textOf(h)}</Text>
                  </View>
                ))}
              </View>
            )}

            {a.dmCompass.twist && (
              <View style={{ marginBottom: space.sm }}>
                <Text style={{ ...type.label_plain, color: palette.ai, fontSize: pt['8'], marginBottom: 6 }}>
                  If the session is dragging
                </Text>
                <Text style={type.body}>{textOf(a.dmCompass.twist)}</Text>
              </View>
            )}
          </View>
        )}

        {/* ── IDENTITY MARKERS ────────────────────────────────────── */}
        {hasIdentity && (
          <View style={{ marginBottom: space.lg }}>
            <Heading level={3} color={palette.ai}>What sets it apart</Heading>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {a.identityMarkers.map((m, i) => (
                <View
                  key={`im-${i}`}
                  style={{
                    width: '48%',
                    paddingBottom: 4,
                    borderBottom: `0.3pt solid ${palette.border}`,
                    marginBottom: 6,
                  }}
                  wrap={false}
                >
                  {m.label && (
                    <Text style={{ ...type.label, color: palette.ai, fontSize: pt['7.5'], marginBottom: 2 }}>
                      {oneCapital(cap(safe(m.label)))}
                    </Text>
                  )}
                  <Text style={{ ...type.body, color: palette.ink }}>{textOf(m)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ── FRICTION POINTS ─────────────────────────────────────── */}
        {hasFriction && (
          <View style={{ marginBottom: space.lg }}>
            <Heading level={3} color={palette.ai}>Grievances</Heading>
            {orderByName(a.frictionPoints, whoOf).map((fp, i) => (
              <View
                key={`fp-${i}`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'flex-start',
                  paddingVertical: 6,
                  borderBottom:
                    i < a.frictionPoints.length - 1
                      ? `0.3pt solid ${palette.border}`
                      : undefined,
                }}
                wrap={false}
              >
                <Text
                  style={{
                    ...type.label_em,
                    color: palette.ai,
                    width: 24,
                    fontSize: pt['9'],
                  }}
                >
                  {String(i + 1).padStart(2, '0')}
                </Text>
                <View style={{ flex: 1 }}>
                  {(fp.who || fp.parties) && (
                    <Text style={{ ...type.body_em, color: palette.ink, marginBottom: 1 }}>{whoOf(fp)}</Text>
                  )}
                  <Text style={type.body}>{textOf(fp)}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ── CONNECTIONS MAP ─────────────────────────────────────── */}
        {hasConnections && (
          <View>
            <Heading level={3} color={palette.ai}>Connections</Heading>
            {orderByName(orderByName(a.connectionsMap, (c) => endOf(c.to || c.target || c.b)), (c) => endOf(c.from || c.source || c.a)).map((c, i) => (
              <View
                key={`cm-${i}`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 5,
                  borderBottom:
                    i < a.connectionsMap.length - 1 ? `0.3pt solid ${palette.border}` : undefined,
                }}
                wrap={false}
              >
                <Text style={{ ...type.body, color: palette.ink, flex: 1 }}>{connectionLine(c, settlement)}</Text>
              </View>
            ))}
          </View>
        )}
      </Section>
    </PageChrome>
  );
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

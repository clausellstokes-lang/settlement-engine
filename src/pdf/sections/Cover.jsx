/**
 * Cover — full-bleed first page of the dossier.
 *
 * The DM picks this folder up at the table. The cover answers in one glance:
 * what is this place, how big, what shape is it in, what's actively going
 * wrong, who's in charge. Everything below the gold rule is data so a referee
 * can prep without flipping past page 1.
 *
 * Editable: cover.name, cover.subtitle, cover.tagline, cover.campaign.
 */
import { statusCase } from '../../domain/display/labelCase.js'; import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';
import { terrainPrinted } from '../../domain/display/printedNames.js';
import { Page, View, Image } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { sheet, palette, type, page as pageGeo, pt } from '../theme.js';
import { EditableText } from '../primitives/Editable.jsx';
import { HouseDeviceSeal } from '../primitives/HouseDeviceSeal.jsx';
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

/** The foot of the cover, small enough for a third of the line. */
const COVER_FOOT = { ...type.cover_meta, fontSize: pt['9'], letterSpacing: 0, color: palette.muted };

function StatCell({ label, value, sub }) {
  return (
    <View
      style={{
        flex: 1,
        paddingRight: 10,
      }}
    >
      <Text
        style={{
          fontFamily: 'Nunito',
          fontSize: pt['7.5'],
          fontWeight: 700,
          color: palette.muted,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          fontFamily: 'Lora',
          fontSize: pt['16'],
          fontWeight: 700,
          color: palette.ink,
          marginTop: 2,
          lineHeight: 1.05,
        }}
      >
        {value === 0 || value ? value : '–'}
      </Text>
      {sub && (
        <Text
          style={{
            fontFamily: 'Nunito',
            fontSize: pt['8'],
            color: palette.muted,
            marginTop: 5,
          }}
        >
          {sub}
        </Text>
      )}
    </View>
  );
}

function CrisisRow({ chips }) {
  if (!chips?.length) return null;
  // Show up to two crises with summary text. More than that becomes wallpaper.
  const top = chips.slice(0, 2);
  return (
    <View style={{ marginTop: 14 }}>
      <Text
        style={{
          fontFamily: 'Nunito',
          fontSize: pt['8'],
          fontWeight: 800,
          color: palette.bad,
          marginBottom: 4,
        }}
      >
        {chips.length === 1 ? 'Active crisis' : 'Active crises'}
      </Text>
      {top.map((c, i) => (
        <View
          key={`crisis-${i}`}
          style={{
            flexDirection: 'row',
            marginBottom: 3,
          }}
        >
          <Text style={{ fontFamily: 'Lora', fontSize: pt['11'], color: palette.ink, fontWeight: 700, marginRight: 6 }}>
            {(() => { const stored = c.label || c.icon || 'Crisis'; const said = crisisNamePrinted(stored); return said === stored ? humanize(stored) : said; })()}
          </Text>
          {c.summary && (
            <Text
              style={{
                fontFamily: 'Lora',
                fontSize: pt['9.5'],
                color: palette.second,
                flex: 1,
                fontStyle: 'italic',
              }}
            >
              {stripZwnj(c.summary)}
            </Text>
          )}
        </View>
      ))}
      {chips.length > top.length && (
        <Text style={{ fontFamily: 'Nunito', fontSize: pt['8'], color: palette.muted, marginTop: 2 }}>
          {`${chips.length - top.length} more inside.`}
        </Text>
      )}
    </View>
  );
}

export function Cover({ settlement, narrativeMode = false, vm, isFounder = false, isAnonymous = false, now = null }) {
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
  const subtitle = [tier, race && cap(race), region && cap(region)].filter(Boolean).join('  ·  ');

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

  return (
    <Page size={pageGeo.A4.size} style={sheet.coverPage}>
      <View
        style={{
          flex: 1,
          paddingHorizontal: 60,
          paddingVertical: 56,
          position: 'relative',
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ ...type.cover_meta, color: palette.muted }}>Settlement dossier</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {/* Founder Edition mark — small gold-inked words, set
                to the left of the AI badge when both are present so
                "Founder + AI" reads naturally rather than stacking.
                ⛔ ONE TIER WORD PER COVER (STYLE-RULINGS-2 B1(d), 2026-11-09): an anonymous export
                is the free preview, and a founder is a signed-in account, so the two never name
                one export; where a caller passes both, the cover prints the preview's word and
                not this pill. tests/pdf/restoredSubsections.test.js (B4) */}
            {isFounder && !isAnonymous && (
              <View>
                <Text style={{ ...type.label, color: palette.ink, fontSize: pt['8'] }}>Founder edition</Text>
              </View>
            )}
            {narrativeMode && (
              <View>
                <Text style={{ ...type.label, color: palette.ai, fontSize: pt['8'] }}>Narrated</Text>
              </View>
            )}
          </View>
        </View>

        {/* ── Title block ───────────────────────────────────────── */}
        {/* Settlement name is plain Text, not a form field. The cover title
            must always render visibly and be extractable by text tools.

            THE HOUSE SEAL stands beside it (ODQ §934.17): the same painted wax the
            tab icon and the share card carry, struck small at the head of the
            dossier the way a seal is struck on a charter. It is an inline data URI
            and not a /public URL — @react-pdf reads an <Image src> string off the
            filesystem under node and over fetch in the worker, warns on failure and
            draws NOTHING, so a URL would let the mark vanish from the paid surface
            without one test going red. The title column takes flex so a long
            settlement name wraps beside the seal rather than under it. */}
        <View style={{ marginTop: 38, flexDirection: 'row', alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ ...type.cover_title, fontSize: pt['50'] }}>
              {stripZwnj(name).toUpperCase()}
            </Text>
            <View style={{ height: 2, width: 80, backgroundColor: palette.gold, marginTop: 14, marginBottom: 12 }} />
            <Text style={{ fontFamily: 'Lora', fontSize: pt['13'], color: palette.second, fontStyle: 'italic' }}>
              {subtitle}
            </Text>
          </View>
          <Image src={BRAND_SEAL_PNG} style={{ width: 44, height: 44, marginLeft: 20, marginTop: 6 }} />
        </View>

        {/* ── Headline stat strip ──────────────────────────────── */}
        <View style={{ marginTop: 24, flexDirection: 'row' }}>
          <StatCell
            label="Population"
            value={popValue}
          />
          {prosperity && (
            <StatCell
              label="Prosperity"
              value={cap(prosperity)}
              sub={topExport ? `Top export: ${goodNamePrinted(topExport)}` : null}
            />
          )}
          {safety && (
            <StatCell
              label="Safety"
              value={String(statusCase(safety))}
              sub={defenseLabel ? `Defence: ${statusCase(defenseLabel)}` : null}
            />
          )}
        </View>
        {/* The Prosperity cell's label, where a crisis in force lowered it, says what the place is in
            ordinary years (the chair's ruling 1(a), REVIEW-UPKEEP-2): the vm's one sentence. */}
        {prosperity && overview.prosperityInCrisis && (
          <Text style={{ fontFamily: 'Lora', fontSize: pt['10'], color: palette.second, fontStyle: 'italic', marginTop: 6 }}>
            {prosperityInCrisisLed(overview.prosperityInCrisis)}
          </Text>
        )}
        {/* The Safety cell's label, where the law stands two or more steps away or the record holds what the label could
            not see, carries the owner's line (PAGE-1 SAFETY): present only in the DM's own document (vm.safetyQualifier). */}
        {safety && vm?.safetyQualifier && (
          <Text style={{ fontFamily: 'Lora', fontSize: pt['10'], color: palette.second, fontStyle: 'italic', marginTop: 6 }}>
            {safetyQualifierLed(vm.safetyQualifier)}
          </Text>
        )}

        {/* ── Power line ───────────────────────────────────────── */}
        {(govLabel || govName) && (
          <View style={{ marginTop: 14, flexDirection: 'row', alignItems: 'baseline' }}>
            <Text
              style={{
                fontFamily: 'Nunito',
                fontSize: pt['8'],
                fontWeight: 800,
                color: palette.muted,
                marginRight: 6,
              }}
            >
              Governed by
            </Text>
            <Text style={{ fontFamily: 'Lora', fontSize: pt['11'], color: palette.ink, fontWeight: 700 }}>
              {govName || govLabel}
            </Text>
            {govName && govLabel && (
              <Text style={{ fontFamily: 'Lora', fontSize: pt['9'], color: palette.muted, marginLeft: 6, fontStyle: 'italic' }}>
                · {govLabel}
              </Text>
            )}
          </View>
        )}

        {/* ── Crises ──────────────────────────────────────────── */}
        <CrisisRow chips={crisis} />

        {/* ── Spacer pushes footer to bottom ──────────────────── */}
        <View style={{ flex: 1 }} />

        {/* Anonymous watermark — small parchment-stripe footer above
            the standard footer, only visible on PDFs exported without
            an account. Discourages bulk scraping for resale and frames
            the export as a "free preview" without being obnoxious.
            Wanderer/Cartographer/Founder accounts get clean exports. */}
        {isAnonymous && (
          <View
            style={{
              marginTop: 8,
            }}
            wrap={false}
          >
            <Text style={{ ...type.cover_meta, color: palette.muted, fontSize: pt['8'] }}>
              Free preview. Forge your own at settlementforge.com
            </Text>
          </View>
        )}

        <View
          style={{
            flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
            paddingTop: 12, borderTop: `0.5pt solid ${palette.border}`,
          }}
        >
          {/* The maker's device beside the subject's own seeded counterseal — the
              charter close, now in the export too (V-27c structured-path refactor).
              The counterseal seeds on the settlement name, the SAME seed the web
              colophon uses, so a settlement's mark is identical across surfaces. */}
          {/* Three thirds of one line (row 1483): the site, the campaign, the day. */}
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ marginRight: 5 }}><HouseDeviceSeal size={14} /></View>
            {settlement?.name && (
              <View style={{ marginRight: 5 }}><HouseCountersealSeal seed={settlement.name} size={30} /></View>
            )}
            <Text style={COVER_FOOT}>SettlementForge</Text>
          </View>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'baseline', paddingHorizontal: 6 }}>
            <Text style={{ ...COVER_FOOT, marginRight: 6 }}>Campaign</Text>
            <View style={{ flex: 1 }}>
              <EditableText
                name="cover.campaign"
                defaultValue=""
                showField
                hideIfEmpty={false}
                fallback="–"
                style={{ ...type.cover_meta, color: palette.muted }}
              />
            </View>
          </View>
          <Text style={{ ...COVER_FOOT, flex: 1, textAlign: 'right' }}>{`Printed ${date}`}</Text>
        </View>
        {/* The ceremonial motto caption — adjacent type, never inside the mark. */}
        <Text style={{ ...type.cover_meta, color: palette.faint, textAlign: 'center', marginTop: 6, fontSize: pt['7'] || 7 }}>
          {HOUSE_MOTTO}
        </Text>
      </View>
    </Page>
  );
}

export default Cover;

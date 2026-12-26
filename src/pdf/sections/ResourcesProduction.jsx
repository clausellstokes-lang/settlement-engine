/**
 * ResourcesProduction: the Resources chapter. What the land offers, who works it, the nearby grounds and goods, the
 * gaps, what could be sold abroad and what the land does, in the words and the form of the settlement's page
 * (src/components/new/tabs/ResourcesTab.jsx): entries on the bare page, a hairline between two.
 */
import { printedName, terrainPrinted } from '../../domain/display/printedNames.js';
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome, Again, Continued } from '../primitives/PageChrome.jsx';
import { ChapterBand, ChapterHeadline, LabelBlock, WordColumns } from '../primitives/Dense.jsx';
import { resourcesHeadline } from '../lib/headlines.js';
import { EditableProse } from '../primitives/Editable.jsx';
import { type, palette, space } from '../theme.js';
import { CUSTOM_MARK, KeyLine } from './Register.jsx';
import { resourceDisplayName, RESOURCE_DISPLAY_LABELS } from '../../domain/display/resourceDisplayName.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js'; // SPELLING 5 (E): a good's printed name, at the print site
import { cap, label, humanize } from '../lib/format.js';
import { ChapterPart, EntryBlock, FactLine } from './SupplyChainFlow.jsx';
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page

/** The one position of this chapter's own paragraph, under the heading it speaks of (row 1469). */
const GROUND = ['resources.groundAndWorkings'];

/**
 * The land's strategic value as one line (row 1529): the rating, then what it rests on, each with its full stop.
 * @param {unknown} value the record's line, "Medium - open country, but exposed to raids"
 */
function strategicValueLine(value) {
  const [rating, ...rest] = String(value).split(' - ');
  const why = rest.join(' - ').trim();
  const stopped = (s) => (/[.!?]$/.test(s) ? s : `${s}.`);
  return ['Strategic value:', stopped(rating.trim()), why ? stopped(cap(why)) : ''].filter(Boolean).join(' ');
}

/** A ground's or a good's printed name, its first letter a capital (row 1521). */
const groundName = (it) => cap(Object.hasOwn(RESOURCE_DISPLAY_LABELS, it) ? resourceDisplayName(it) : humanize(goodNamePrinted(label(it))));

/**
 * One of the terrain's two lists: its label, then the names in columns. THE RESOURCE LABEL SEAM (ODQ §934.22 item 2): these lists hold
 * a MIX of authored phrases, bare commodity words and raw RESOURCE_DATA keys; the catalogue's label is what prints.
 */
function TerrainList({ title, items, first = false }) {
  const names = orderByName(items || [], (t) => goodNamePrinted(resourceDisplayName(t))).map((t) => goodNamePrinted(resourceDisplayName(t)));
  return (
    <LabelBlock label={title} first={first}>
      {names.length > 0 ? <WordColumns items={names} /> : <Text style={{ ...type.small, fontStyle: 'italic' }}>None noted</Text>}
    </LabelBlock>
  );
}

export function ResourcesProduction({ settlement, chapter = null, narrativeMode, vm, stateProse }) {
  const r = vm.resources;
  const worked = r.exploitationEntries || [];
  // Each good of an export's name by its printed name ("armor" prints "armour"), in the headline and in the entry alike.
  const sold = (r.exportPotential || []).map((e) => ({
    product: String((typeof e === 'string' ? e : e?.product || e?.good || e?.name) || '').split(', ').map((g) => printedName(goodNamePrinted(g))).join(', '), value: e?.value, why: printedName(e?.reason || e?.note) || '',
  }));
  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Resources"
        accent={narrativeMode ? palette.ai : palette.gold}
        sub={r.terrain ? cap(terrainPrinted(r.terrain)) : null}
      />

      {!vm.reader && (<ChapterHeadline tone="gold">
        {/* resourcesHeadline reads exportPotential + nearbyDepleted; the old
            `primaryImports` key was never consulted, so the depleted-resources
            clause silently dropped. Pass the keys the function actually expects. */}
        {resourcesHeadline({ exportPotential: sold, nearbyDepleted: r.nearbyDepleted })}
      </ChapterHeadline>)}

      {/* ── Strategic value ────────────────────────────────────── */}
      {/* ONE strategic-value sentence in print (RULINGS-T2 T2-9 parity): the DM-editable
          generator line below is print's home for it, so printProse.js does not print
          DS-ECO-11's strategic-value lens beside it. */}
      {!vm.reader && r.strategicValue && (
        <View style={{ marginBottom: space.sm }}>
          <EditableProse name="resources.strategicValue" defaultValue={strategicValueLine(r.strategicValue)} lines={2} style={type.body} />
        </View>
      )}

      {/* ── Terrain advantages / criticals ─────────────────────── */}
      {(r.terrainAdvantages?.length > 0 || r.terrainCriticals?.length > 0) && (
        <View style={{ marginBottom: space.sm, borderTop: `0.75pt solid ${palette.ink}` }}>
          <TerrainList first title="Terrain advantages" items={r.terrainAdvantages} />
          <TerrainList title="Terrain criticals" items={r.terrainCriticals} />
        </View>
      )}

      {/* ── Economic strengths ─────────────────────────────────── */}
      {r.economicStrengths.length > 0 && (
        <ChapterPart title="What the land offers">
          <WordColumns items={orderByName(r.economicStrengths, (s) => String(label(s) || '')).map((s) => label(s))} />
        </ChapterPart>
      )}

      {/* ── What the land yields and who works it (row 1516) ───── */}
      <ChapterPart title="Resource exploitation" stateProse={stateProse} tab="resources" mounts={GROUND}>
        {worked.length > 0 && worked.map((e, i) => (
          <EntryBlock key={`w-${i}`} last={i === worked.length - 1} name={e.name} facts={[e.state, e.value]}>
            <FactLine label="Needs" value={e.needs} />
            <FactLine label="Goods" value={e.goods} />
            <FactLine label="Draws on" value={e.drawsOn} />
          </EntryBlock>
        ))}
      </ChapterPart>

      {/* ── Nearby resources ───────────────────────────────────── */}
      {(r.nearbyAbundant?.length > 0 || r.nearbyAvailable?.length > 0 || r.nearbyDepleted?.length > 0 || r.availableCommodities?.length > 0) && (
        <ChapterPart title="Nearby resources">
          {/* the Resources page's own three states, in its order (resourcesSaid.js) */}
          {r.nearbyAbundant?.length > 0 && <ResourceRow kicker="Abundant" items={r.nearbyAbundant} customNames={r.nearbyCustom} />}
          {r.nearbyAvailable?.length > 0 && <ResourceRow kicker="Available" items={r.nearbyAvailable} customNames={r.nearbyCustom} />}
          {r.nearbyDepleted?.length > 0 && <ResourceRow kicker="Depleted" items={r.nearbyDepleted} customNames={r.nearbyCustom} />}
          {r.availableCommodities?.length > 0 && (
            <ResourceRow kicker="Raw commodities" items={orderByName(r.availableCommodities, groundName)} />
          )}
          {[r.nearbyAbundant, r.nearbyAvailable, r.nearbyDepleted].some((list) => (list || []).some((it) => (r.nearbyCustom || []).includes(it))) && <KeyLine marks={[CUSTOM_MARK]} />}
        </ChapterPart>
      )}

      {/* ── Export potential ──────────────────────────────────── */}
      {sold.length > 0 && (
        <ChapterPart title="Export potential">
          {orderByName(sold, (e) => humanize(e.product))
            .map((e, i) => (
              <EntryBlock key={`exp-${i}`} name={cap(humanize(e.product)) || '–'}>
                {e.why && <Text style={type.body}>{e.why}</Text>}
              </EntryBlock>
            ))}
        </ChapterPart>
      )}

      {/* ── Terrain effects ───────────────────────────────────── */}
      {r.terrainEffects?.length > 0 && (
        <ChapterPart title="Terrain effects">
          {orderByName(r.terrainEffects, (te) => (te && typeof te === 'object' ? humanize(te.feature || te.terrain || te.name || '') : String(te))).map((te, i) => {
            const feature = typeof te === 'object' ? (te?.feature || te?.terrain || te?.name) : null;
            const effect  = typeof te === 'object' ? (te?.effect || te?.description) : String(te);
            return (
              <View key={`te-${i}`} wrap={false} style={{ flexDirection: 'row', paddingVertical: 2.4, borderTop: i ? `0.5pt solid ${palette.border}` : 'none' }}>
                {feature && <Text style={{ ...type.body_em, width: 146, paddingRight: 8 }}>{humanize(feature)}</Text>}
                <Text style={{ ...type.body, flex: 1 }}>{effect || ''}</Text>
              </View>
            );
          })}
        </ChapterPart>
      )}

      {/* ── Gaps & opportunities ──────────────────────────────── */}
      {(r.priorityNotes?.length > 0 || r.structuralGaps?.length > 0) && (
        <ChapterPart title="Gaps and opportunities">
          {r.priorityNotes?.length > 0 && r.priorityNotes.map((note, i) => <GapEntry key={`pn-${i}`} first={i === 0} stood={chapter?.stood} k={i} words={typeof note === 'string' ? note : (note?.text || label(note))} />)}
          {(r.structuralGaps || []).map((g, i) => (
            <GapEntry
              key={`gap-${i}`} stood={chapter?.stood} k={(r.priorityNotes?.length || 0) + i} first={i === 0 && !r.priorityNotes?.length} name={g && typeof g === 'object' && g.chain ? humanize(g.chain) : ''}
              words={g && typeof g === 'object' ? (g.impact || (g.missing || []).map(humanize).join(', ')) : String(g)}
            />
          ))}
        </ChapterPart>
      )}
    </PageChrome>
  );
}

/** One gap: the chain it breaks, where it names one, and its words; a hairline between two. */
function GapEntry({ name = '', words, first = false, stood = null, k = 0 }) {
  if (!name && !words) return null;
  return (
    <View wrap={false}>
      <Again stood={stood} of="gaps" k={k}><View style={{ marginBottom: 3 }}><Continued>Gaps and opportunities</Continued></View></Again>
      <View style={{ paddingVertical: 2.6, borderTop: first ? 'none' : `0.5pt solid ${palette.border}` }}>
        {name ? <Text style={type.body_em}>{name}</Text> : null}
        {words ? <Text style={type.body}>{words}</Text> : null}
      </View>
    </View>
  );
}

function ResourceRow({ kicker, items, customNames = [] }) {
  const customSet = new Set(customNames);
  return <LabelBlock label={kicker}><WordColumns items={items.map((it) => (customSet.has(it) ? `${humanize(goodNamePrinted(label(it)))} *` : groundName(it)))} /></LabelBlock>;
}

export default ResourcesProduction;


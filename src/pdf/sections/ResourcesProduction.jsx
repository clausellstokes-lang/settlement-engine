/**
 * ResourcesProduction: the Resources chapter. What the land offers, who works it, the nearby grounds and goods, the
 * gaps, what could be sold abroad and what the land does, in the words and the form of the settlement's page
 * (src/components/new/tabs/ResourcesTab.jsx): entries on the bare page, a hairline between two.
 *
 * Editable fields:
 *   - resources.strategicValue
 *   - resources.export.<i>.reason
 *   - resources.terrainEffect.<i>.effect
 *   - resources.priorityNote.<i>
 *   - resources.gap.<i>.impact
 */
import { printedName, terrainPrinted } from '../../domain/display/printedNames.js';
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand, ChapterHeadline, SafeText, Tag } from '../primitives/Dense.jsx';
import { resourcesHeadline } from '../lib/headlines.js';
import { Pill } from '../primitives/Pill.jsx';
import { EditableText, EditableProse } from '../primitives/Editable.jsx';
import { type, palette, space, pt } from '../theme.js';
import { resourceDisplayName, RESOURCE_DISPLAY_LABELS } from '../../domain/display/resourceDisplayName.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js'; // SPELLING 5 (E): a good's printed name, at the print site
import { cap, label, humanize } from '../lib/format.js';
import { ChapterPart, EntryBlock, FactLine } from './SupplyChainFlow.jsx';
import { tradeStoppedHere } from '../../domain/display/chainStateShown.js'; // SURFACES-3 item 2 (r4): the tab's siege reader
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
const groundName = (it) => cap(Object.hasOwn(RESOURCE_DISPLAY_LABELS, it) ? RESOURCE_DISPLAY_LABELS[it] : humanize(goodNamePrinted(label(it))));

/** The terrain's two lists, side by side: its label, then the names. */
function TerrainList({ title, tone, items }) {
  return (
    <View style={{ flex: 1 }} wrap={false}>
      <Text style={{ ...type.label, color: palette.muted, marginBottom: 2 }}>{title}</Text>
      {items?.length > 0 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {orderByName(items, (t) => goodNamePrinted(resourceDisplayName(t))).map((t, i) => (
            // THE RESOURCE LABEL SEAM (ODQ §934.22 item 2): these lists hold a MIX of authored phrases, bare
            // commodity words and raw RESOURCE_DATA keys; the catalogue's label is what prints.
            <Tag key={`${tone}-${i}`} tone={tone}>{goodNamePrinted(resourceDisplayName(t))}</Tag>
          ))}
        </View>
      ) : (
        <Text style={{ ...type.caption, color: palette.muted, fontStyle: 'italic' }}>None noted</Text>
      )}
    </View>
  );
}

export function ResourcesProduction({ settlement, chapter = null, narrativeMode, vm, stateProse }) {
  const r = vm.resources;
  const worked = r.exploitationEntries || [];
  const besieged = tradeStoppedHere(settlement);
  // Each good of an export's name by its printed name ("armor" prints "armour"), in the headline and in the entry alike.
  const sold = (r.exportPotential || []).map((e) => ({
    product: String((typeof e === 'string' ? e : e?.product || e?.good || e?.name) || '').split(', ').map((g) => printedName(goodNamePrinted(g))).join(', '), value: e?.value, why: printedName(e?.reason || e?.note) || '',
  }));
  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Resources"
        accent={narrativeMode ? palette.ai : palette.gold}
        sub={r.terrain ? cap(terrainPrinted(r.terrain)) : null}
      />

      <ChapterHeadline tone="gold">
        {/* resourcesHeadline reads exportPotential + nearbyDepleted; the old
            `primaryImports` key was never consulted, so the depleted-resources
            clause silently dropped. Pass the keys the function actually expects. */}
        {resourcesHeadline({ exportPotential: sold, nearbyDepleted: r.nearbyDepleted })}
      </ChapterHeadline>

      {/* ── Strategic value ────────────────────────────────────── */}
      {/* ONE strategic-value sentence in print (RULINGS-T2 T2-9 parity): the DM-editable
          generator line below is print's home for it, so printProse.js does not print
          DS-ECO-11's strategic-value lens beside it. */}
      {r.strategicValue && (
        <View style={{ marginBottom: space.sm }}>
          <EditableProse name="resources.strategicValue" defaultValue={strategicValueLine(r.strategicValue)} lines={2} style={type.body} />
        </View>
      )}

      {/* ── Terrain advantages / criticals ─────────────────────── */}
      {(r.terrainAdvantages?.length > 0 || r.terrainCriticals?.length > 0) && (
        <View style={{ flexDirection: 'row', gap: space.md, marginBottom: space.sm }}>
          <TerrainList title="Terrain advantages" tone="good" items={r.terrainAdvantages} />
          <TerrainList title="Terrain criticals" tone="bad" items={r.terrainCriticals} />
        </View>
      )}

      {/* ── Economic strengths ─────────────────────────────────── */}
      {r.economicStrengths.length > 0 && (
        <ChapterPart title="What the land offers">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {orderByName(r.economicStrengths, (s) => String(label(s) || '')).map((s, i) => (
              <Pill key={`es-${i}`} tone="good">{label(s)}</Pill>
            ))}
          </View>
        </ChapterPart>
      )}

      {/* ── What the land yields and who works it (row 1516) ───── */}
      <ChapterPart title="Resource exploitation" stateProse={stateProse} tab="resources" mounts={GROUND}>
        {worked.length > 0 && worked.map((e, i) => (
          <EntryBlock key={`w-${i}`} name={e.name} facts={[e.state, e.value]}>
            <FactLine label="Needs" value={e.needs} />
            <FactLine label="Goods" value={e.goods} />
            <FactLine label="Draws on" value={e.drawsOn} />
          </EntryBlock>
        ))}
      </ChapterPart>

      {/* ── Nearby resources ───────────────────────────────────── */}
      {(r.nearbyAbundant?.length > 0 || r.nearbyProven?.length > 0 || r.nearbyDepleted?.length > 0 || r.availableCommodities?.length > 0) && (
        <ChapterPart title="Nearby resources">
          {/* SURFACES-3 item 2 (r4): under a siege in force the grounds print first, never as "Abundant":
              the tab's reader (chainStateShown.js :: tradeStoppedHere, ResourcesTab.jsx's Nearby Resources). */}
          {/* PDF-2 item 2: a ground a house proves (`nearbyProven`) prints beside them, with no word of plenty, under the
              Resources page's own label for both. */}
          {((besieged && r.nearbyAbundant?.length > 0) || r.nearbyProven?.length > 0) && (
            <ResourceRow kicker="Also nearby" tone={r.nearbyProven?.length > 0 ? 'good' : 'muted'}
              items={[...(besieged ? r.nearbyAbundant || [] : []), ...(r.nearbyProven || [])]} customNames={r.nearbyCustom} />
          )}
          {r.nearbyDepleted?.length > 0 && (
            <ResourceRow kicker="Depleted" tone="bad" items={r.nearbyDepleted} customNames={r.nearbyCustom} />
          )}
          {!besieged && r.nearbyAbundant?.length > 0 && (
            <ResourceRow kicker="Abundant" tone="good" items={r.nearbyAbundant} customNames={r.nearbyCustom} />
          )}
          {r.availableCommodities?.length > 0 && (
            <ResourceRow kicker="Raw commodities" tone="muted" items={orderByName(r.availableCommodities, groundName)} />
          )}
        </ChapterPart>
      )}

      {/* ── Export potential ──────────────────────────────────── */}
      {sold.length > 0 && (
        <ChapterPart title="Export potential">
          {orderByName(sold, (e) => humanize(e.product))
            .map((e, i) => (
              <EntryBlock key={`exp-${i}`} name={cap(humanize(e.product)) || '–'}>
                {e.why && (
                  <EditableText
                    name={`resources.export.${i}.reason`}
                    defaultValue={e.why}
                    style={{ ...type.body, fontSize: pt['9'] }}
                  />
                )}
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
              <View key={`te-${i}`} wrap={false} style={{ flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 2 }}>
                {feature && (
                  <Text style={{ ...type.body_em, fontSize: pt['9'], width: 90 }}>
                    {humanize(feature)}
                  </Text>
                )}
                <View style={{ flex: 1 }}>
                  <EditableText
                    name={`resources.terrainEffect.${i}.effect`}
                    defaultValue={effect || ''}
                    style={{ ...type.body, fontSize: pt['9'] }}
                  />
                </View>
              </View>
            );
          })}
        </ChapterPart>
      )}

      {/* ── Gaps & opportunities ──────────────────────────────── */}
      {(r.priorityNotes?.length > 0 || r.structuralGaps?.length > 0) && (
        <ChapterPart title="Gaps & opportunities">
          {r.priorityNotes?.length > 0 && r.priorityNotes.map((note, i) => (
            <View key={`pn-${i}`} wrap={false} style={ENTRY}>
              <EditableText
                name={`resources.priorityNote.${i}`}
                defaultValue={typeof note === 'string' ? note : (note?.text || label(note))}
                style={{ ...type.body, fontSize: pt['9'] }}
              />
            </View>
          ))}
          {(r.structuralGaps || []).map((g, i) => {
            const isObj  = typeof g === 'object';
            const chain  = isObj ? g?.chain : null;
            const impact = isObj
              ? (g?.impact || (g?.missing || []).map(humanize).join(', '))
              : String(g);
            return (
              <View key={`gap-${i}`} wrap={false} style={ENTRY}>
                {chain && (
                  <Text style={{ ...type.body_em, fontSize: pt['9'] }}>
                    {humanize(chain)}
                  </Text>
                )}
                <EditableText
                  name={`resources.gap.${i}.impact`}
                  defaultValue={impact || ''}
                  style={{ ...type.body, fontSize: pt['9'] }}
                />
              </View>
            );
          })}
        </ChapterPart>
      )}
    </PageChrome>
  );
}

/** An entry with no name of its own: its text on the bare page, a hairline under it. */
const ENTRY = { paddingVertical: 3, borderBottom: `0.3pt solid ${palette.border}` };

function ResourceRow({ kicker, tone, items, customNames = [] }) {
  const customSet = new Set(customNames);
  return (
    <View style={{ marginBottom: 4 }} wrap={false}>
      {/* RUNG 3: 'Depleted' and 'Abundant' are the resource's STATE, not a section name. */}
      {kicker && <SafeText style={{ ...type.label_plain, color: tone === 'bad' ? palette.bad : palette.muted, marginBottom: 1 }}>{kicker}</SafeText>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {/* TAIL-DISPLAY-CIVIC-4 (V11): the catalogue's label, as the tab prints it; §14: a custom resource carries the
            print's custom mark "*", and its maker's own name. */}
        {items.map((it, i) => <Tag key={`r-${kicker}-${i}`} tone={tone}>{customSet.has(it) ? `${humanize(goodNamePrinted(label(it)))} *` : groundName(it)}</Tag>)}
      </View>
    </View>
  );
}

export default ResourcesProduction;

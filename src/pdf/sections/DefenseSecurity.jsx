/**
 * DefenseSecurity: the printed chapter Defence. Threat detail, forces, crime and
 * supporting capabilities.
 *
 *   - Active crisis override (siege/occupied/civil war)
 *   - The rating's word and the Safety mark (no average of the scores: COHERENCE-UPKEEP-7, W4)
 *   - Threat assessment: name, bar, mark, prose
 *   - Armed forces & fortifications, grouped (fortifications/standing/contracted/monster response/arcane)
 *   - Crime & public order: structure, kinds of crime, operations, criminal faction
 *   - Supporting capabilities (legal/medical/logistics/naval)
 *   - Vulnerabilities list
 *
 * Words are ink on the bare page: an entry is its name, its line of facts and its text, with a
 * hairline between two entries (row 1472). Each paragraph of the settlement's own stands under the
 * heading it speaks of (row 1469), and that heading prints for it where the rest of the part is
 * absent.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand, ChapterHeadline, StatStrip, BulletList } from '../primitives/Dense.jsx';
import { defenseHeadline, defenseTone } from '../lib/headlines.js';
import { Callout } from '../primitives/Callout.jsx';
import { GroupHead, Heading, HEADING_AHEAD } from '../primitives/Heading.jsx';
import { EditableProse } from '../primitives/Editable.jsx';
import { type, palette, space, pt } from '../theme.js';
import { statusCase } from '../../domain/display/labelCase.js'; import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';
import { safetyBandOf } from '../../domain/display/labelBands.js';
import { safetyQualifierLed } from '../../domain/display/safetyShown.js'; // PAGE-1 SAFETY: the owner's line, led by its word
import { cap, label, safe } from '../lib/format.js';
import { StateProse, statePositions } from '../primitives/StateProse.jsx';
import { scoreWordPrinted } from '../../domain/display/townText.js'; import { scoreBand } from '../../domain/display/defenseScoreBands.js';
import { crisesNamed } from '../../domain/display/crisesShown.js';
import { crisisNameShown, foodEnduranceLine } from '../../domain/display/defenseDisplay.js';
import { capabilityNameShown, capabilityStatusShown, criminalHouseShown, criminalPowerNamed } from '../../domain/display/defenceWordsShown.js';
import { institutionDisplayNameShownIn } from '../../domain/display/institutionDisplayNameShown.js'; // NAMES BUILD 6 (CN-4): a force's house through the door

// Armed-forces groups, as on the page.
const FORCE_GROUPS = [
  { key: 'fortifications', label: 'Fortifications' },
  { key: 'standing', label: 'Local forces' },
  { key: 'contracted', label: 'Contracted forces' },
  { key: 'charter', label: 'Monster response' },
  { key: 'arcane', label: 'Arcane defence' },
];

/** The settlement's own paragraphs, by the heading each stands under (row 1469). */
const PROSE_UNDER = Object.freeze({
  status: ['defense.militaryStatus'],
  guard: ['defense.postureHeader'],
  threat: ['defense.threatAssessment'],
  forces: ['defense.armedForces', 'defense.wallRationale'],
  crime: ['defense.publicOrder', 'defense.criminalStructure'],
  supporting: ['defense.supportingCapabilities'],
});
const PLACED = Object.values(PROSE_UNDER).flat();

/**
 * The heading of one part of the chapter, and right under it what it is handed (the paragraphs of the
 * settlement's own, or nothing). The two never part, so a heading never ends a page.
 */
function PartHeading({ title, children = null }) {
  const heading = <Heading level={3} marginTop={space.sm} marginBottom={3}>{title}</Heading>;
  return children ? <View wrap={false}>{heading}{children}</View> : heading;
}

/** A small label over a list inside a part. */
function GroupLabel({ children }) {
  return (
    <GroupHead>
      <Text style={{ ...type.label_plain, fontSize: pt['8'], color: palette.muted, marginTop: 3, marginBottom: 2 }}>{children}</Text>
    </GroupHead>
  );
}

/** One entry on the bare page, a hairline between it and the one before. */
function Entry({ first = false, children }) {
  return (
    <View wrap={false} style={{ paddingVertical: 3, ...(first ? {} : { borderTop: `0.4pt solid ${palette.border}` }) }}>
      {children}
    </View>
  );
}

const NAME = { ...type.body_em, fontSize: pt['9.5'], color: palette.ink };
const TEXT = { ...type.body, fontSize: pt['9'], color: palette.second, lineHeight: 1.4 };

export function DefenseSecurity({ settlement, chapter = null, narrativeMode, vm, stateProse }) {
  const d = vm.defense;
  const foodEndurance = foodEnduranceLine(settlement);
  const has = (part) => statePositions(stateProse, 'defense', PROSE_UNDER[part]).length > 0;
  const prose = (part) => has(part) && <StateProse stateProse={stateProse} tab="defense" mounts={PROSE_UNDER[part]} />;
  // A position with no heading here still prints, once, at the chapter's end.
  const unplaced = statePositions(stateProse, 'defense').map(([mount]) => mount).filter((mount) => !PLACED.includes(mount));
  const nameOfForce = (force) => institutionDisplayNameShownIn(force.name, settlement) || force.name; // UPKEEP-14 (the chair's row (1)): the label the roster prints ("Town gates"), never the catalogue key
  const namedCriminals = d.criminalFaction && criminalPowerNamed(d.criminalFaction.faction || d.criminalFaction.name); // sheet 10, row 1117
  const capabilities = orderByName((d.supportingCapabilities || []).filter((sc) => sc.label !== 'Economic Backing'), (sc) => String(capabilityNameShown(sc.label))); // T2-23: Economic Backing restates the threat row Economic Survival; dropped as on screen

  // Criminal capture prints in Power Structure since the UX consolidation (T2-20 parity).
  const crisesHere = crisesNamed(d.stress, (x) => String(crisisNamePrinted(crisisNameShown(x.type) || x.label) || '')); // ROUND 2 (5): every crisis in force, as the page names them

  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Defence"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      <ChapterHeadline tone={defenseTone(d)}>
        {defenseHeadline(d, vm.identity, settlement)}
      </ChapterHeadline>

      {/* ── Military status override ──────────────────────────────── */}
      {(d.militaryStress || has('status')) && (
        <Callout tone="bad" kicker={crisesHere.word}>
          {d.militaryStress && (
            <Text style={{ ...type.body_em, color: palette.bad, fontSize: pt['11'] }}>
              {safe(statusCase(crisesHere.names || crisisNamePrinted(crisisNameShown(d.militaryStress.type) || d.militaryStress.label) || cap(d.militaryStress.icon || 'Active')))}
            </Text>
          )}
          {d.militaryStress?.summary && (
            <EditableProse
              name="defense.militaryStress.summary"
              defaultValue={d.militaryStress.summary}
              lines={1}
              style={{ ...type.body, fontSize: pt['9.5'] }}
            />
          )}
          {prose('status')}
        </Callout>
      )}

      {/* ── The two marks at the head ────────────────────────────── */}
      <StatStrip
        stats={[
          // RUNG 3, BOTH SURFACES (ODQ §934.22 item 4): the screen's own badge is cased.
          { label: 'Defensive posture', value: statusCase(d.readiness?.label) },
          // ⛔ NO "Score avg" (COHERENCE-UPKEEP-7, the chair's ruling W4): the mean of the five scores says how the rating is worked out.
          // The mark alone (row 1476): a crisis stands by its own name below.
          { label: 'Safety', value: statusCase(safetyBandOf(d.safetyLabel) ?? d.safetyLabel) },
          // ⛔ NO "Watch to population" (PDF-CURE AR-22, the fifteenth chair's ruling, 2026-12-04): the figure is safetyProfile's order-keeping strength over criminal strength, not a head count.
        ]}
      />
      {/* The Safety mark's owner's line (PAGE-1 SAFETY; only in the DM's own document, vm.safetyQualifier). */}
      {d.safetyLabel && vm.safetyQualifier && (
        <Text style={{ ...type.italic, color: palette.second, fontSize: pt['9'], marginBottom: space.sm }}>{safe(safetyQualifierLed(vm.safetyQualifier))}</Text>
      )}

      {/* ── Guard assessment ─────────────────────────────────────── */}
      {(d.guardAssessment || has('guard')) && (
        <View>
          <PartHeading title="Guard assessment">{prose('guard')}</PartHeading>
          {d.guardAssessment && (
            <EditableProse
              name="defense.guardAssessment"
              defaultValue={d.guardAssessment}
              lines={2}
              style={{ ...type.body, fontSize: pt['9.5'] }}
            />
          )}
        </View>
      )}

      {/* ── Threat assessment ────────────────────────────────────── */}
      <PartHeading title="Threat assessment">{prose('threat')}</PartHeading>
      <Text minPresenceAhead={HEADING_AHEAD} style={{ ...type.caption, fontSize: pt['8'], color: palette.muted, fontStyle: 'italic', marginBottom: 4 }}>
        {`How ready the settlement is for each threat.${doorClosed(DOOR.REALM) ? '' : ' As your campaign goes on, only Disasters and famine is judged again.'}`}
      </Text>
      {orderByName(d.threatReadiness, (row) => threatPrinted(row.label)).map((row, i) => (
        <Entry key={`rd-${i}`} first={i === 0}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
            <Text style={{ ...NAME, flex: 1, marginRight: 6 }}>
              {safe(threatPrinted(row.label))}
            </Text>
            <View style={{ width: 56, height: 4, backgroundColor: palette.border, marginRight: 6, overflow: 'hidden' }}>
              <View style={{ width: `${Math.max(0, Math.min(100, row.score))}%`, height: '100%', backgroundColor: palette.muted }} />
            </View>
            {/* `row.status` is `scoreBand(score)`, the frozen four words of `defenseScoreBands.js`:
                they arrive in capitals and are re-cased at the print, as on the page. */}
            <Text style={{ ...type.pill, fontSize: pt['8'], color: palette.ink }}>
              {scoreWordPrinted(row.status)}
            </Text>
          </View>
          {row.assess ? <Text style={TEXT}>{safe(row.assess)}</Text> : null}
        </Entry>
      ))}

      {/* ── Food endurance (X-52, lane DEFENSE-3): the screen's line, from the same leaf ── */}
      {foodEndurance && (
        <Text style={{ ...TEXT, marginTop: 4 }}>
          <Text style={{ ...type.body_em, color: palette.ink }}>{foodEndurance.label}:</Text> {safe(foodEndurance.sentence)}
        </Text>
      )}

      {/* ── Armed forces & fortifications ────────────────────────── */}
      <View>
        <PartHeading title="Armed forces and fortifications">{prose('forces')}</PartHeading>
        {orderByName(FORCE_GROUPS, (group) => group.label).map(group => {
          const forces = orderByName(d.armedForces?.[group.key] || [], nameOfForce);
          if (!forces.length) return null;
          return (
            <View key={group.key} style={{ marginBottom: 4 }}>
              <GroupLabel>{group.label}</GroupLabel>
              {forces.map((force, i) => (
                <Entry key={`f-${group.key}-${i}`} first={i === 0}>
                  <Text style={NAME}>{safe(nameOfForce(force))}</Text>
                  {/* ⛔ NO "REQ" / "FORCED" BADGE (COHERENCE-UPKEEP-7, item 3; the round-three cut's class (b)): the
                      generator's provenance is not a fact of the town. */}
                  {force.desc && <Text style={TEXT}>{safe(force.desc)}</Text>}
                </Entry>
              ))}
            </View>
          );
        })}
        {!FORCE_GROUPS.some(g => (d.armedForces?.[g.key] || []).length) && (
          <Text style={{ ...TEXT, fontStyle: 'italic' }}>
            {/* TAIL-EXPORTS-PDF batch 1 (ruling E1): the Defense tab's own line (noForceLine.js) */}
            {safe(`${NO_FORCE_LEAD} ${NO_FORCE_REST}`)}
          </Text>
        )}
      </View>

      {/* ── Crime & public order ──────────────────────────────── */}
      {(d.criminalStructure || d.criminalOps?.length > 0 || d.crimeKinds?.length > 0 || namedCriminals || d.safetyLine || has('crime')) && (
        <View>
          {/* How safe the streets are, in the page's paragraph, first under the heading (row 1508). */}
          <PartHeading title="Crime and public order">
            {d.safetyLine && <Text style={{ ...type.body, fontSize: pt['9.5'], marginBottom: 4 }}>{safe(d.safetyLine)}</Text>}
          </PartHeading>
          {prose('crime')}
          {/* Criminal capture prints in Power Structure (UX consolidation 2026-10-30, RULINGS-T2
              T2-20 print parity: Power owns capture, Defense owns the structure). */}
          {d.criminalStructure && (
            <View wrap={false} style={{ marginBottom: 4 }}>
              {/* Parity with the screen's Defense tab: one status, one spelling, both surfaces. */}
              <Text style={NAME}>
                Criminal structure: {statusCase(d.criminalStructure.label)}
              </Text>
              {d.criminalStructure.note ? <Text style={TEXT}>{safe(d.criminalStructure.note)}</Text> : null}
            </View>
          )}
          {/* Each kind of crime with its lines, as on the page (row 1508). */}
          {d.crimeKinds?.length > 0 && (
            <View style={{ marginBottom: 4 }}>
              <GroupLabel>Kinds of crime</GroupLabel>
              {orderByName(d.crimeKinds, (kind) => cap(kind.type)).map((kind, i) => (
                <Entry key={`crm-${i}`} first={i === 0}>
                  <Text style={NAME}>{safe(cap(kind.type))}</Text>
                  {kind.said ? <Text style={TEXT}>{safe(kind.said)}</Text> : null}
                </Entry>
              ))}
            </View>
          )}
          {d.criminalOps?.length > 0 && (
            <View style={{ marginBottom: 4 }}>
              <GroupLabel>Criminal institutions</GroupLabel>
              {d.criminalOps.map((op, i) => (
                <Entry key={`cop-${i}`} first={i === 0}>
                  {/* ONE HOUSE, ONE NAME (row 1452): the name the settlement's other pages print, and never the
                      catalogue's grade ("(Powerful)": TAIL-EXPORTS-PDF-2, the chair's ruling E18). */}
                  <Text style={NAME}>{safe(typeof op?.name === 'string' ? criminalHouseShown(criminalHouseNameShown(op.name, settlement)) : label(op))}</Text>
                  {/* SEAM-PDF item 1: the house's own mark, said before its note, as the Defense tab says it */}
                  {op?.mark && <Text style={TEXT}>{safe(op.mark)}</Text>}
                  {op?.note && <Text style={TEXT}>{safe(op.note)}</Text>}
                </Entry>
              ))}
            </View>
          )}
          {/* T2-20: name and band only; the faction's description prints on its Power Structure card. */}
          {namedCriminals && (
            <Text style={{ ...NAME, marginBottom: 4 }}>
              Criminal power: {safe(d.criminalFaction.faction || d.criminalFaction.name)}
              {d.criminalFaction.powerLabel ? ` · ${safe(d.criminalFaction.powerLabel)}` : ''}
            </Text>
          )}
          {/* Order hooks print in the Plot Hooks chapter (RULINGS-CROSS X-2). */}
        </View>
      )}

      {/* ── Supporting capabilities ───────────────────────────── */}
      {(capabilities.length > 0 || has('supporting')) && (
        <View>
          <PartHeading title="Supporting capabilities">{prose('supporting')}</PartHeading>
          {capabilities.map((sc, i) => (
            <Entry key={`sc-${i}`} first={i === 0}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                <Text style={{ ...NAME, marginRight: 6 }}>{safe(capabilityNameShown(sc.label))}</Text>
                {capabilityStatusShown(sc)
                  ? <Text style={{ ...type.caption, fontSize: pt['8'], color: palette.muted, fontWeight: 700, flex: 1 }}>{safe(capabilityStatusShown(sc))}</Text>
                  : <View style={{ flex: 1 }} />}
                {/* ⛔ THE BAND WORD, NEVER THE DIGIT (R-5b item #20): what `DefenseTab` prints for the same score,
                    through the same two functions. */}
                {sc.score != null && (
                  <Text style={{ ...type.caption, fontSize: pt['8'], color: palette.ink, fontWeight: 700, marginLeft: 6 }}>
                    {scoreWordPrinted(scoreBand(Math.min(100, Math.max(0, sc.score))))}
                  </Text>
                )}
              </View>
              {sc.note ? <Text style={TEXT}>{safe(sc.note)}</Text> : null}
            </Entry>
          ))}
        </View>
      )}

      {/* ── Vulnerabilities ───────────────────────────────────── */}
      {d.vulnerabilities?.length > 0 && (
        <View>
          <PartHeading title="Vulnerabilities" />
          <BulletList
            items={orderByName(d.vulnerabilities, (v) => label(v) || (typeof v === 'string' ? v : ''))}
            tone="warn"
            itemRender={(v) => label(v) || (typeof v === 'string' ? v : '')}
          />
        </View>
      )}

      {unplaced.length > 0 && <StateProse stateProse={stateProse} tab="defense" mounts={unplaced} />}
    </PageChrome>
  );
}

export default DefenseSecurity;
import { NO_FORCE_LEAD, NO_FORCE_REST } from '../../domain/display/noForceLine.js'; // TAIL-EXPORTS-PDF batch 1 (ruling E1)
import { criminalHouseNameShown } from '../../domain/display/criminalHouseNameShown.js'; // row 1452: a listed criminal house under its one printed name
import { DOOR, doorClosed } from '../../lib/underDevelopment.js'; // DOORS 27 (X3): the threat caption's clause on re-judging is the closed Realm's; at the END, so no cited line moves
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
import { threatPrinted } from '../../domain/display/threatAssessment.js'; // LISTS W3: the threat as printed

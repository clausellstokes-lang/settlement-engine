/**
 * DefenseSecurity — chapter 04. Threat detail + criminal architecture +
 * supporting capabilities.
 *
 *   - Active military status override banner (siege/occupied/civil war)
 *   - Readiness banner (the rating's word; no average of the scores: COHERENCE-UPKEEP-7, W4)
 *   - Defense readiness rows (threat assessment reframed: label + bar + badge + prose)
 *   - Armed forces & fortifications, grouped (fortifications/standing/contracted/charter/arcane)
 *   - Criminal architecture: capture state, operations, criminal faction
 *   - Supporting capabilities (legal/medical/logistics/naval)
 *   - Vulnerabilities list
 */
import { View, Text } from '@react-pdf/renderer';
import { PageChrome } from '../primitives/PageChrome.jsx';
import {
  ChapterBand, ChapterHeadline, StatStrip, BulletList, HairRule, Tag,
} from '../primitives/Dense.jsx';
import { defenseHeadline, defenseTone } from '../lib/headlines.js';
import { Callout } from '../primitives/Callout.jsx';
import { EditableProse } from '../primitives/Editable.jsx';
import { type, palette, space, pt } from '../theme.js';
import { statusCase, tokenCase } from '../../domain/display/labelCase.js';
import { safetyQualifierLed } from '../../domain/display/safetyShown.js'; // PAGE-1 SAFETY: the owner's line, led by its word
import { cap, smart, label } from '../lib/format.js';
import { StateProse } from '../primitives/StateProse.jsx';
import { scoreWordPrinted } from '../../domain/display/townText.js'; import { scoreBand } from '../../domain/display/defenseScoreBands.js';
import { crisisNameShown, foodEnduranceLine } from '../../domain/display/defenseDisplay.js';
import { capabilityNameShown, capabilityStatusShown, crimeKindShown, criminalHouseShown, criminalPowerNamed } from '../../domain/display/defenceWordsShown.js';
import { institutionDisplayNameShownIn } from '../../domain/display/institutionDisplayNameShown.js'; // NAMES BUILD 6 (CN-4): a force's house through the door
// ⛔ A SECOND `statusCase` import (from `components/new/labelLadder.js`) sat on THIS line: a duplicate of line 23, and `src/pdf` may not reach into `src/components`. Removed; the line is kept so the prose-numerics ratchet's frozen path:line identities below do not shift.

// Armed-forces groups in render order, mirroring the web Defense tab.
const FORCE_GROUPS = [
  { key: 'fortifications', label: 'FORTIFICATIONS', accent: palette.muted },
  { key: 'standing', label: 'STANDING FORCES', accent: palette.bad },
  { key: 'contracted', label: 'CONTRACTED FORCES', accent: palette.gold },
  { key: 'charter', label: 'MONSTER RESPONSE', accent: palette.cool },
  { key: 'arcane', label: 'ARCANE DEFENCE', accent: palette.ai },
];

export function DefenseSecurity({ settlement, narrativeMode, vm, stateProse }) {
  const d = vm.defense;
  const foodEndurance = foodEnduranceLine(settlement);

  // Criminal capture prints in Power Structure since the UX consolidation (T2-20 parity).

  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        eyebrow="10"
        title="Defence & security"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      <ChapterHeadline tone={defenseTone(d)}>
        {defenseHeadline(d, vm.identity, settlement)}
      </ChapterHeadline>

      {/* ── The mounted state prose (the screen's ProseBlock positions) ── */}
      <StateProse stateProse={stateProse} tab="defense" />

      {/* ── Military status override ──────────────────────────────── */}
      {d.militaryStress && (
        <Callout tone="bad" kicker="ACTIVE CRISIS">
          <Text style={{ ...type.body_em, color: palette.bad, fontSize: pt['11'] }}>
            {statusCase(crisisNameShown(d.militaryStress.type) || d.militaryStress.label || cap(d.militaryStress.icon || 'Active'))}
          </Text>
          {d.militaryStress.summary && (
            <EditableProse
              name="defense.militaryStress.summary"
              defaultValue={d.militaryStress.summary}
              lines={1}
              style={{ ...type.body, fontSize: pt['9.5'] }}
            />
          )}
        </Callout>
      )}

      {/* ── Readiness strip ──────────────────────────────────────── */}
      <StatStrip
        stats={[
          // RUNG 3, BOTH SURFACES (ODQ §934.22 item 4): the screen's own badge is cased, and
          // a page that prints 'Well-Defended' where the tab prints 'Well-defended' is the
          // two-spellings defect this file's parity suite exists to refuse.
          { label: 'Readiness', value: statusCase(d.readiness?.label) },
          // ⛔ NO "Score avg" (COHERENCE-UPKEEP-7, the chair's ruling W4): the mean of the five scores says how the rating is worked out.
          { label: 'Safety', value: statusCase(d.safetyLabel) },
          // ⛔ NO "Watch to population" (PDF-CURE AR-22, the fifteenth chair's ruling, 2026-12-04): the figure is safetyProfile's order-keeping strength over criminal strength, not a head count; the Overview's cure (`Overview.jsx :: enforcementWords`), the stat absent.
          { label: 'Food resilience', value: smart(d.foodResilience) },
        ]}
      />
      {/* The Safety tile's owner's line (PAGE-1 SAFETY; only in the DM's own document, vm.safetyQualifier). */}
      {d.safetyLabel && vm.safetyQualifier && (
        <Text style={{ ...type.italic, color: palette.second, fontSize: pt['9'], marginBottom: space.sm }}>{safetyQualifierLed(vm.safetyQualifier)}</Text>
      )}

      {/* ── Guard assessment ─────────────────────────────────────── */}
      {d.guardAssessment && (
        <View style={{ marginBottom: space.sm }} wrap={false}>
          <Text style={{ ...type.label, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
            GUARD ASSESSMENT
          </Text>
          <EditableProse
            name="defense.guardAssessment"
            defaultValue={d.guardAssessment}
            lines={2}
            style={{ ...type.body, fontSize: pt['9.5'] }}
          />
        </View>
      )}

      {/* ── Defense readiness (threat assessment, reframed) ──────── */}
      <Text style={{ ...type.label, color: palette.bad, fontSize: pt['8'], marginBottom: 1 }}>
        THREAT ASSESSMENT
      </Text>
      <Text style={{ ...type.caption, fontSize: pt['7.5'], color: palette.muted, fontStyle: 'italic', marginBottom: 4 }}>
        {`How ready the settlement is for each threat.${doorClosed(DOOR.REALM) ? '' : ' As your campaign goes on, only Disasters and famine is judged again.'}`}
      </Text>
      {orderByName(d.threatReadiness, (row) => threatPrinted(row.label)).map((row, i) => (
        <View
          key={`rd-${i}`}
          wrap={false}
          style={{
            marginBottom: 4,
            padding: 5,
            backgroundColor: palette.card,
            borderWidth: 0.4,
            borderColor: palette.border,
            borderLeftWidth: 3,
            borderLeftColor: row.barColor,
            borderRadius: 2,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
            <Text style={{ ...type.body_em, fontSize: pt['10'], color: palette.ink, flex: 1, marginRight: 6 }}>
              {threatPrinted(row.label)}
            </Text>
            <View style={{ width: 56, height: 4, backgroundColor: palette.border, borderRadius: 2, marginRight: 6, overflow: 'hidden' }}>
              <View style={{ width: `${Math.max(0, Math.min(100, row.score))}%`, height: '100%', backgroundColor: row.barColor }} />
            </View>
            {/* `row.status` is `scoreBand(score)` — 'STRONG' / 'ADEQUATE' / 'WEAK' /
                'CRITICAL', the frozen four that `defenseScoreBands.js` forbids extending.
                Nothing here uppercased it: it arrives shouting from the vocabulary, which
                is why this site has no `.toUpperCase()` to delete. The screen re-cases it
                at the render rung (OverviewTab, DefenseTab) and leaves the constant alone;
                so does this. */}
            <Text style={{ ...type.pill, fontSize: pt['7.5'], color: row.statusColor }}>
              {scoreWordPrinted(row.status)}
            </Text>
          </View>
          <Text style={{ ...type.body, fontSize: pt['9'], color: palette.second, lineHeight: 1.4 }}>
            {row.assess}
          </Text>
        </View>
      ))}

      {/* ── Food endurance (X-52, lane DEFENSE-3): the screen's line, from the same leaf ── */}
      {foodEndurance && (
        <Text style={{ ...type.body, fontSize: pt['9'], color: palette.second, lineHeight: 1.4, marginBottom: 4 }}>
          <Text style={{ ...type.body_em, color: palette.ink }}>{foodEndurance.label}:</Text> {foodEndurance.sentence}
        </Text>
      )}

      {/* ── Armed forces & fortifications ────────────────────────── */}
      <View style={{ marginTop: space.sm }}>
        <HairRule />
        <Text style={{ ...type.label, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
          ARMED FORCES & FORTIFICATIONS
        </Text>
        {orderByName(FORCE_GROUPS, (group) => tokenCase(group.label)).map(group => {
          const forces = orderByName(d.armedForces?.[group.key] || [], (force) => institutionDisplayNameShownIn(force.name, settlement) || force.name);
          if (!forces.length) return null;
          return (
            <View key={group.key} style={{ marginBottom: 4 }}>
              <Text style={{ ...type.label_plain, fontSize: pt['7.5'], color: group.accent, marginBottom: 2 }}>
                {tokenCase(group.label)}
              </Text>
              {forces.map((force, i) => (
                <View
                  key={`f-${group.key}-${i}`}
                  wrap={false}
                  style={{
                    marginBottom: 3,
                    padding: 4,
                    backgroundColor: palette.card,
                    borderWidth: 0.4,
                    borderColor: palette.border,
                    borderLeftWidth: 2,
                    borderLeftColor: group.accent,
                    borderRadius: 2,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ ...type.body_em, fontSize: pt['9.5'], color: palette.ink, flex: 1, marginRight: 6 }}>
                      {/* UPKEEP-14 (the chair's row (1)): the label the roster prints ("Town gates"), never the catalogue key */}
                      {institutionDisplayNameShownIn(force.name, settlement) || force.name}
                    </Text>
                    {/* ⛔ NO "REQ" / "FORCED" BADGE (COHERENCE-UPKEEP-7, item 3; the round-three cut's class (b)): the
                        generator's provenance is not a fact of the town. */}
                  </View>
                  {force.desc && (
                    <Text style={{ ...type.caption, fontSize: pt['8'], color: palette.muted, lineHeight: 1.35, marginTop: 1 }}>
                      {force.desc}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          );
        })}
        {!FORCE_GROUPS.some(g => (d.armedForces?.[g.key] || []).length) && (
          <Text style={{ ...type.body, fontSize: pt['9'], color: palette.muted, fontStyle: 'italic' }}>
            {/* TAIL-EXPORTS-PDF batch 1 (ruling E1): the Defense tab's own line (noForceLine.js) */}
            {`${NO_FORCE_LEAD} ${NO_FORCE_REST}`}
          </Text>
        )}
      </View>

      {/* ── Criminal architecture ─────────────────────────────── */}
      {(d.criminalStructure || d.criminalOps?.length > 0 || d.crimeTypes?.length > 0 || d.criminalFaction) && (
        <View style={{ marginTop: space.sm }}>
          <HairRule />
          <Text style={{ ...type.label, color: palette.bad, fontSize: pt['8'], marginBottom: 3 }}>
            CRIME & PUBLIC ORDER
          </Text>
          {/* Criminal capture prints in Power Structure (UX consolidation 2026-10-30, RULINGS-T2
              T2-20 print parity: Power owns capture, Defense owns the structure). */}
          {d.criminalStructure && (
            <View
              wrap={false}
              style={{
                padding: 5,
                marginBottom: 4,
                backgroundColor: palette.card,
                borderWidth: 0.4,
                borderColor: palette.border,
                borderLeftWidth: 3,
                borderLeftColor: d.criminalStructure.color,
                borderRadius: 2,
              }}
            >
              {/* Parity with the screen's Defense tab, which cases the same classifier word
                  at its own mount: one status, one spelling, both surfaces. */}
              <Text style={{ ...type.label_plain, fontSize: pt['7.5'], color: palette.bad, marginBottom: 1 }}>
                Criminal structure · {statusCase(d.criminalStructure.label)}
              </Text>
              <Text style={{ ...type.caption, fontSize: pt['8'], color: palette.muted, lineHeight: 1.35 }}>
                {d.criminalStructure.note}
              </Text>
            </View>
          )}
          {d.crimeTypes?.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 3, marginBottom: 3 }}>
              {orderByName(d.crimeTypes, (ct) => String(crimeKindShown(label(ct)) || '')).map((ct, i) => (
                <Tag key={`crm-${i}`} tone="bad">{crimeKindShown(label(ct))}</Tag>
              ))}
            </View>
          )}
          {d.criminalOps?.length > 0 && (
            <View style={{ marginBottom: 4 }}>
              <Text style={{ ...type.label, fontSize: pt['7.5'], color: palette.muted, marginBottom: 2 }}>CRIMINAL INSTITUTIONS</Text>
              {d.criminalOps.map((op, i) => (
                <View
                  key={`cop-${i}`}
                  wrap={false}
                  style={{
                    marginBottom: 3,
                    padding: 4,
                    backgroundColor: palette.card,
                    borderWidth: 0.4,
                    borderColor: palette.border,
                    borderLeftWidth: 2,
                    borderLeftColor: palette.bad,
                    borderRadius: 2,
                  }}
                >
                  <Text style={{ ...type.body_em, fontSize: pt['9.5'], color: palette.bad, marginBottom: 1 }}>
                    {/* TAIL-EXPORTS-PDF-2 (the chair's ruling E18): the house by its label, the one display leaf
                        (institutionDisplayName.js :: institutionHouseLabel): no catalogue grade ("(Powerful)") beside
                        a power the record calls Minor or Suppressed. */}
                    {typeof op?.name === 'string' ? criminalHouseShown(institutionHouseLabelShownIn(op.name, settlement)) : label(op)}
                  </Text>
                  {/* SEAM-PDF item 1: the house's own mark, said before its note, as the Defense tab says it */}
                  {op?.mark && (
                    <Text style={{ ...type.caption, fontSize: pt['8'], color: palette.bad, lineHeight: 1.35, marginBottom: op?.note ? 1 : 0 }}>
                      {op.mark}
                    </Text>
                  )}
                  {op?.note && (
                    <Text style={{ ...type.caption, fontSize: pt['8'], color: palette.muted, lineHeight: 1.35 }}>
                      {op.note}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          )}
          {d.criminalFaction && criminalPowerNamed(d.criminalFaction.faction || d.criminalFaction.name) && (
            <View style={{ padding: 5, border: `0.4pt solid ${palette.bad}`, borderRadius: 2, marginBottom: 4 }}>
              {/* T2-20: name and band only; the faction's description prints on its Power
                  Structure card. */}
              <Text style={{ ...type.body_em, fontSize: pt['10'], color: palette.bad }}>
                Criminal power: {d.criminalFaction.faction || d.criminalFaction.name}
                {d.criminalFaction.powerLabel ? ` · ${d.criminalFaction.powerLabel}` : ''}
              </Text>
            </View>
          )}
          {/* Order hooks print in the Plot Hooks chapter (RULINGS-CROSS X-2). */}
        </View>
      )}

      {/* ── Supporting capabilities ───────────────────────────── */}
      {d.supportingCapabilities?.length > 0 && (
        <View style={{ marginTop: space.sm }}>
          <HairRule />
          <Text style={{ ...type.label, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
            SUPPORTING CAPABILITIES
          </Text>
          {/* T2-23: Economic Backing restates the threat row Economic Survival; dropped as on screen. */}
          {orderByName(d.supportingCapabilities.filter((sc) => sc.label !== 'Economic Backing'), (sc) => sc.label).map((sc, i) => (
            <View
              key={`sc-${i}`}
              wrap={false}
              style={{
                flexDirection: 'row',
                marginBottom: 3,
                padding: 4,
                backgroundColor: palette.card,
                borderWidth: 0.4,
                borderColor: palette.border,
                borderLeftWidth: 2,
                borderLeftColor: sc.color,
                borderRadius: 2,
                alignItems: 'flex-start',
              }}
            >
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 1 }}>
                  <Text style={{ ...type.body_em, fontSize: pt['9'], color: palette.ink, marginRight: 5 }}>
                    {capabilityNameShown(sc.label)}
                  </Text>
                  <Text style={{ ...type.caption, fontSize: pt['8'], color: sc.color, fontWeight: 700 }}>
                    {capabilityStatusShown(sc)}
                  </Text>
                </View>
                <Text style={{ ...type.caption, fontSize: pt['8'], color: palette.muted, lineHeight: 1.35 }}>
                  {sc.note}
                </Text>
              </View>
              {/* ⛔ THE BAND WORD, NEVER THE DIGIT (R-5b item #20, applied here at last). This
                  printed `Math.round(sc.score)` — a bare 0-100 — beside a row whose screen
                  twin prints the band word from the shared ladder, so one number read as two
                  verdicts across the two surfaces and the PDF was the one still speaking in
                  digits. It now prints exactly what `DefenseTab` prints for the same score,
                  through the same two functions, so the surfaces cannot drift by a word. */}
              {sc.score != null && (
                <Text style={{ ...type.caption, fontSize: pt['8'], color: sc.color, fontWeight: 700, marginLeft: 6 }}>
                  {scoreWordPrinted(scoreBand(Math.min(100, Math.max(0, sc.score))))}
                </Text>
              )}
            </View>
          ))}
        </View>
      )}

      {/* ── Vulnerabilities ───────────────────────────────────── */}
      {d.vulnerabilities?.length > 0 && (
        <View style={{ marginTop: space.sm }}>
          <HairRule />
          <Text style={{ ...type.label, color: palette.warn, fontSize: pt['8'], marginBottom: 3 }}>
            VULNERABILITIES
          </Text>
          <BulletList
            items={orderByName(d.vulnerabilities, (v) => label(v) || (typeof v === 'string' ? v : ''))}
            tone="warn"
            itemRender={(v) => label(v) || (typeof v === 'string' ? v : '')}
          />
        </View>
      )}
    </PageChrome>
  );
}

export default DefenseSecurity;
import { NO_FORCE_LEAD, NO_FORCE_REST } from '../../domain/display/noForceLine.js'; // TAIL-EXPORTS-PDF batch 1 (ruling E1)
import { institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js'; // TAIL-EXPORTS-PDF-2 (E18); NAMES BUILD 6 (CN-4): through the door
import { DOOR, doorClosed } from '../../lib/underDevelopment.js'; // DOORS 27 (X3): the threat caption's clause on re-judging is the closed Realm's; at the END, so no cited line moves
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
import { threatPrinted } from '../../domain/display/threatAssessment.js'; // LISTS W3: the threat as printed

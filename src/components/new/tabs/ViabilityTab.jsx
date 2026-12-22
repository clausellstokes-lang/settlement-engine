import { MentionText } from '../../ProseParagraph.jsx';
import React, { useMemo } from 'react';
import '../../../styles/organicDevices.css';
import '../../../styles/organicSystems.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { Entry, SectionFold, ClerksWord, Rating, labelWords } from '../../organic/Devices.jsx';
import { tokenCase } from '../labelLadder.js';
import { trimViabilitySummary } from '../../../domain/display/viabilityFilter.js';
import { useStore } from '../../../store/index.js';
import { FIRST_SURVEY_SENTENCE } from '../../../copy/sectionHelp.js';
import { SystemsLines } from './systemsLook.jsx';
import {NarrativeNote} from '../NarrativeNote';
// THE GENERAL DESK THROUGH ITS ONE CALLER (the registry's ARM 2), which also owns the
// §885.3 paid-surface gate: corpus prose never draws for a free gallery viewer.
import { generalDeskLines } from '../generalDeskRead.js';
// DS-DEF-12 (W2 DEF, 2026-11-07): the isolation-support finding, a defense-leaf block that speaks
// here, read through its gated reader (shared with the public prose composer, SW-B7b).
import { isolationDeskRead } from '../viabilityDeskRead.js';
import { drawnAtMount } from '../../../domain/display/stateProse/dossierMounts.js';
import { summaryOf, outlookOf, issueTextOf, stressTextOf, warningOf, warningTextOf } from './viabilityView.js';

/**
 * tabs/ViabilityTab.jsx: THE OUTLOOK, the Systems group's verdict, REBUILT IN PLACE IN THE NEW LOOK (LOOK SYSTEMS 1, the
 * twentieth chair, 2026-12-14; LOOK-ALL-COMMON). The same path, the same name, the same exports and the same props; its
 * derivations moved unchanged into `viabilityView.js` beside it, and every word it printed drawn with the kit's devices:
 * the verdict a rating word with the critical count its clerk's word, the summary, the page's one vintage label and the
 * desk's paragraph beneath; the supply-in-isolation card an entry; each list a section fold (open or shut on first paint
 * as before) whose head the frame's list reads, each row an entry with its category in the margin.
 */

/** The page's one first-survey vintage label (owner-queue #28 at one site per page, X-8). */
export const FIRST_SURVEY_LABEL = FIRST_SURVEY_SENTENCE;

/** DS-DEF-12's one position on this page (W2 DEF construction C3 to C5). */
const ISOLATION_SUPPORT_MOUNT = 'viability.isolationSupport';

// The summary trim lives in viabilityFilter.js, the module web and PDF already share, so the
// paid document trims exactly what the tab trims.
export { trimViabilitySummary };

/** An issue's suggested fixes, each after its arrow, under the label where the row printed one. */
function Fixes({ fixes, label = null }) {
  if (!(fixes?.length > 0)) return null;
  return (
    <div className="lk-outlook-fixes">
      {label && <p className="lk-entry__label">{label}</p>}
      {fixes.map((fix, j) => (
        <p key={j} className="lk-outlook-fix"><span className="lk-outlook-fix__mark">→</span><span><MentionText text={fix} /></span></p>
      ))}
    </div>
  );
}

/** A row's category, the margin word (the kit's accent form b), where the row has one. @param {any} category */
const kindOf = (category) => (category ? tokenCase(category) : undefined);

export function ViabilityTab({settlement:s, narrativeNote, publicDossier = false, playerView = false}) {
  // THE STAFF SEAM (the WarTab / RumorsTab spelling): the generator's own checks render for an
  // elevated viewer only, never on the player view or a public dossier (READER-R1 ruling 1).
  const elevated = useStore(st => (typeof st.isElevated === 'function' ? st.isElevated() : false));
  const showStaffChecks = elevated && !playerView && !publicDossier;
  // DS-GEN-11: the verdict, the contradiction count and the first-survey caveat, banded in
  // the town's own voice beside the three data the panel already prints.
  // ⭐ MEMOISED, AND ABOVE THE EARLY RETURN (rules-of-hooks; ARCH §4.1, X-F9, SEAM car 3g).
  const {verdictLines} = useMemo(
    () => generalDeskLines(s, {publicDossier, playerView, publicSite: 'general:viability', tier: s?.tier}).viability,
    [s, publicDossier, playerView],
  );
  if (!s?.economicViability) return <Surface as="article" className="lk-page lk-outlook-page"><p className="lk-outlook-line lk-i">No coherence data available. Forge a settlement first.</p></Surface>;
  const v = s.economicViability;
  const metrics = v.metrics || {};
  // DS-DEF-12: whether a place with no dependable road, river or port can keep itself supplied.
  // Silent on a connected town and on a free viewer's dossier (§885.3); a shared page prints the
  // lens the owner's player view drew, shipped at the save; unstamped, SILENT (viabilityDeskRead.js).
  const isolationProse = isolationDeskRead(s, { publicDossier, playerView });
  const isolationLine = drawnAtMount(ISOLATION_SUPPORT_MOUNT, isolationProse.isolationSupply)?.sentence || null;
  const summaryClean = summaryOf(s, v, publicDossier);
  const { stressConsequences, staffRows, byDesignIssues, criticalIssues, firstNoteAt, filteredWarnings, otherIssues, verdict } = outlookOf(s, v, showStaffChecks);

  return (
    <Surface as="article" className="lk-page lk-outlook-page">
      <NarrativeNote note={narrativeNote} />

      {/* ── THE VERDICT: the word, the critical count beside it, the summary, the page's one vintage label
          (owner-queue #28; RULINGS-CROSS X-8, T2-11), and DS-GEN-11's one lens (viability.verdict, T2-13). ── */}
      <div className="lk-outlook-verdict">
        <p className="lk-outlook-verdict__word">
          {/* The word alone: the shared leaf's tick or cross is a drawn mark, which the look does not print (the owner: no
              icon that is not a logo; the kit has no mark of its own for a verdict; T-34 point 3 (d)). */}
          <Rating word={verdict.label} />
          {metrics.criticalIssueCount>0&&<> <ClerksWord>{metrics.criticalIssueCount} critical</ClerksWord></>}
        </p>
        {summaryClean&&<p className="lk-prose"><MentionText text={summaryClean} /></p>}
        <p data-testid="viability-vintage" className="lk-detail lk-secondary">{FIRST_SURVEY_LABEL}</p>
        {verdictLines.length>0&&<SystemsLines lines={verdictLines} settlementName={s?.name} tier={s?.tier} className="lk-outlook-desk lk-i"/>}
      </div>

      {/* ── SUPPLY IN ISOLATION (DS-DEF-12, viability.isolationSupport) ── */}
      {isolationLine&&<div data-testid="viability-isolation-support">
        <Entry name="Supply in isolation"><p><MentionText text={isolationLine} /></p></Entry>
      </div>}

      {/* The generation receipt lives on the Versions tab (T2-14); the "Structural Crises" block is cut from the DM
          page (READER-R1 ruling 1): its rows are on the staff panel at the foot of this page. */}

      {/* ── CRITICAL ISSUES ── */}
      {criticalIssues.length>0&&<SectionFold head={`Critical Issues (${criticalIssues.length})`} id="viability-critical">
        {criticalIssues.map((issue,i)=>(
          <Entry key={i} name={issue.title} kind={kindOf(issue.category)}>
            <p><MentionText text={issueTextOf(issue, s)} /></p>
            {issue.priorityNote&&firstNoteAt.get(issue.priorityNote)===i&&<p className="lk-i"><MentionText text={issue.priorityNote} /></p>}
            <Fixes fixes={issue.suggestedFixes} label="Suggested fixes" />
          </Entry>
        ))}
      </SectionFold>}

      {/* ── OTHER ISSUES ── */}
      {otherIssues.length>0&&<SectionFold head={`Issues (${otherIssues.length})`} id="viability-issues">
        {otherIssues.map((issue,i)=>(
          <Entry key={i} name={issue.title} kind={kindOf(issue.category)}>
            <p><MentionText text={issueTextOf(issue, s)} /></p>
            <Fixes fixes={issue.suggestedFixes} />
          </Entry>
        ))}
      </SectionFold>}

      {/* ── ACTIVE STRESS EFFECTS ── */}
      {stressConsequences.length>0&&<SectionFold head={`Active Stress Effects (${stressConsequences.length})`} id="viability-stress">
        {stressConsequences.map((item,i)=>(
          <Entry key={i} name={item.title}><p><MentionText text={stressTextOf(item, s)} /></p></Entry>
        ))}
      </SectionFold>}

      {/* ── BY-DESIGN CONTRADICTIONS (shut, after the open facts: X-16 rung 5) ── */}
      {byDesignIssues.length>0&&<SectionFold head={`By-Design Contradictions (${byDesignIssues.length})`} open={false} id="viability-by-design">
        {byDesignIssues.map((v2,i)=>(
          <Entry key={i} name={v2.institution}>
            <p><MentionText text={v2.reason} /></p>
            {v2.suggestedFixes?.[0] && <p className="lk-i lk-secondary"><MentionText text={v2.suggestedFixes[0]} /></p>}
          </Entry>
        ))}
      </SectionFold>}

      {filteredWarnings.length>0&&<SectionFold head={`Warnings (${filteredWarnings.length})`} open={false} id="viability-warnings">
        {filteredWarnings.map((w,i)=>{
          const wobj = warningOf(w);
          return <Entry key={i} name={wobj.title} kind={kindOf(wobj.category)}>
            {wobj.description&&<p><MentionText text={warningTextOf(wobj, s)} /></p>}
            {wobj.impact&&<p className="lk-i"><span className="lk-entry__label">{labelWords('Impact')}</span> <MentionText text={wobj.impact} /></p>}
            <Fixes fixes={wobj.suggestedFixes} />
          </Entry>;
        })}
      </SectionFold>}

      {/* ── THE STAFF PANEL (READER-R1 ruling 1): the generator's own checks, verbatim, for an elevated (developer /
          admin) viewer only; never the player view, never a public dossier. ── */}
      {staffRows.length>0&&<SectionFold head={`Generator checks (staff) (${staffRows.length})`} id="viability-staff">
        {staffRows.map((row,i)=>(
          <p key={i} data-testid="viability-staff-check" className="lk-outlook-staff lk-detail">
            <span className="lk-secondary">{row.source}</span>
            {row.label&&<strong>{row.label}:</strong>}
            {row.text}
          </p>
        ))}
      </SectionFold>}
    </Surface>
  );
}

export default React.memo(ViabilityTab);

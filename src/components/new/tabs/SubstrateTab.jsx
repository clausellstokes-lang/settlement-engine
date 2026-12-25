/**
 * SubstrateTab — the Substrate sub-tab (Phase 5 W4e dossier depth). Surfaces OUR
 * 16-variable causal engine read (`deriveCausalState`) as a legible grid: every
 * system variable with its health band + 0–100 score, the systems under pressure
 * called out first.
 *
 * Settlement-only + pure read-model. OUR substrate reads the settlement's OWN
 * activeConditions (siege / outbreak / drawdown are already baked into the
 * scores), so — unlike THEIRS' SubstrateTab — no live campaign `worldState` is
 * threaded in. That keeps this tab a pure read of already-public settlement facts
 * with no leak surface, and it renders honestly for a standalone (non-campaign)
 * settlement too.
 *
 * Dormancy-correct: a settlement whose read-model yields nothing degrades to a
 * short note rather than a fabricated grid.
 *
 * FOUNDATIONS IN THE NEW LOOK (LOOK SUMMARY 2, 2026-12-15; the owner's order "get rid of the old look now in favor for
 * the new look on all surfaces", T-21 point 3). Rebuilt IN PLACE in the kit's devices (organic/Devices.jsx, its sheet
 * organicDevices.css, and this tab's own organicFoundations.css), in the forms the rebuilt tabs already have (the Magic
 * tab's facets above all): the page is the kit's page; the title a section head with its "?" pill; the sub-line a
 * detail line; the grid's caption a group label; each foundation a row of the kit's field list (its label with the
 * owner's colon, its band word in the page's ink) in the columns the owner ordered (NameColumns, 2026-09-19); the two
 * notes lines of the page. Every read is the read the old tab made, through the same helpers, in the same order, and
 * every word is the old tab's. The band's colour (the old pill's ground) is still read and no longer drawn: the word
 * carries the band, as on the Overview. The old hooks (`data-substrate-row`, `data-band`, the test ids) are kept.
 */

import '../../../styles/organicDevices.css';
import '../../../styles/organicFoundations.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionHead, labelWords } from '../../organic/Devices.jsx';
import { useMemo } from 'react';
import { activeConditionWords, conditionsSentence } from '../../../domain/display/conditionWords.js';
import { deriveMagicRelianceView } from '../../../domain/display/dossierViewModel.js';
import { FOUNDATIONS_COPY, foundationRowsShown } from '../../../domain/display/foundationRowsShown.js'; // the rows, their words and their order: the printed chapter's one reading too
import NameColumns from '../../primitives/NameColumns.jsx';
import { LABEL_VALUE_ROOM } from '../../primitives/NameColumns.jsx';

/**
 * `band` is the MODEL band (the machine value, kept on data-band so tests and tooling still read one
 * vocabulary); `word` is what a human sees (domain/display/foundationRowsShown.js).
 */
function BandPill({ band, word }) {
  return <span className="lk-fields__value" data-band={band}>{word}</span>;
}

/**
 * @param {{ settlement: any }} props
 */
export default function SubstrateTab({ settlement, reader = false }) {
  const rows = useMemo(() => foundationRowsShown(settlement, reader), [settlement, reader]);
  // THE ONE RELIANCE READING (lane MAGIC, chair ruling 2): the same word the Overview and the
  // Magic tab print, from the one derivation; absent where magic does not work.
  const magicReliance = useMemo(() => deriveMagicRelianceView(settlement), [settlement]);
  // THE TRIM (the owner, 2026-11-01, ODQ §934.103; rubric R4): the sentence under the rows
  // names the conditions the reading folds in, and says nothing when there are none
  // (domain/display/conditionWords.js, shared with print).
  const conditionWords = useMemo(() => activeConditionWords(settlement), [settlement]);

  if (rows.length === 0) {
    return (
      <Surface as="article" className="lk-page lk-foundations-page" data-testid="substrate-tab">
        <p className="lk-foundations-none lk-secondary">The settlement&apos;s underlying conditions have not been assessed.</p>
      </Surface>
    );
  }

  return (
    <Surface as="article" className="lk-page lk-foundations-page" data-testid="substrate-tab">
      {/* ⭐ UX CONSOLIDATION 2026-10-30 (RULINGS-T2 T2-25; RULINGS-CROSS X-12). The page title
          agrees with the tab's new label, "Foundations", and the sub-line keeps the old title's
          words. The framing paragraph is TRIMMED to its one fact (the readings include current
          conditions, which is why a row can disagree with its home page's first-survey reading)
          and the "Under pressure" callout is CUT: it restated the rows sorted worst-first right
          below it (999/1000). The sixteen rows are the engine view and stay (R7). */}
      <SectionHead id="substrate-foundations">
        <span data-testid="substrate-title">{FOUNDATIONS_COPY.title}</span>
      </SectionHead>
      <p className="lk-foundations-sub lk-detail">{FOUNDATIONS_COPY.sub}</p>

      {/* The 16-variable grid. */}
      {/* ⭐ THE FOUNDATIONS RUN IN COLUMNS (owner order 2026-09-19 — "sections like
          these … in two or three columns to conserve space"). Sixteen rows of a
          label and a band word is sixteen lines of page for sixteen readings, and
          the reading is a glance rather than a passage. NameColumns keeps DOM order
          as reading order DOWN each column, so the model's own row order survives.
          Each row is a row of the kit's field list, its band word at the right edge
          of its column exactly as it sat at the right edge of the page. */}
      <div className="lk-foundations-rows">
        <NameColumns count={rows.length} style={LABEL_VALUE_ROOM}>
          {rows.map(row => (
            <div key={row.key} data-substrate-row className="lk-fields__row lk-foundations-row">
              <span className="lk-fields__label">{labelWords(row.label)}</span>
              <BandPill band={row.band} word={row.word} />
            </div>
          ))}
        </NameColumns>
      </div>
      {magicReliance.shown && (
        <p data-testid="substrate-magic-reliance" className="lk-foundations-note">
          Reliance on magic: {magicReliance.word}
        </p>
      )}
      {/* THE BLOCK LAW (X-16; BUILD-W2-BLOCKLAW U3): the one fact sentence sits UNDER the rows
          it qualifies, never above them. It prints only when there is a condition to name. */}
      {conditionWords.length > 0 && (
        <p data-testid="substrate-conditions-note" className="lk-foundations-note">
          {conditionsSentence(conditionWords)}
        </p>
      )}
    </Surface>
  );
}

/**
 * MagicTab: the Magic sub-tab (Phase 5 W4e dossier depth), REBUILT IN PLACE IN THE NEW LOOK (LOOK SYSTEMS 1, the twentieth
 * chair, 2026-12-14; LOOK-ALL-COMMON). The same path, name, default export and props; its derivations moved unchanged into
 * `magicView.js` beside it, and every word drawn with the kit's devices: the title a head, the scope and the posture
 * lines beneath it; the six envelope facets a field list in the columns the owner ordered (NameColumns, 2026-09-19); the
 * roles, the dependence block and the deity's coupling each a section with a head the frame's list reads.
 *
 * Honest in a dead-magic world (config.magicExists === false, posture.magicExists false): it says so and prices no
 * envelope, rather than fabricating a magic economy that does not exist (OUR magic opt-out / dormancy law). Pure
 * read-model only: no store reads, no worldState, no leak surface.
 */
import { MentionText } from '../../ProseParagraph.jsx';
import '../../../styles/organicDevices.css';
import '../../../styles/organicSystems.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionHead, labelWords } from '../../organic/Devices.jsx';
import { orderByName } from '../../../design/organic/lookOrder.js';
import NameColumns from '../../primitives/NameColumns.jsx';
import { FACET_LABEL, magicOf, facetValueOf, facetWordOf, roleLinesOf, dependenceNotesOf } from './magicView.js';

// the six facets A to Z by the label printed (LISTS 2, Part 12)
const FACET_ORDER = orderByName(['availability', 'legality', 'institutionalControl', 'cost', 'risk', 'religiousAcceptance'], (key) => FACET_LABEL[key]);

/** One envelope facet, a row of the kit's field list: the label (with the look's colon) and its one word. */
function Facet({ label, value }) {
  const { word, capitalized } = facetWordOf(value);
  return (
    <div data-facet className="lk-fields__row lk-magic-facet">
      <span className="lk-fields__label">{labelWords(label)}</span>
      <span className={capitalized ? 'lk-fields__value lk-magic-cap' : 'lk-fields__value'}>{word}</span>
    </div>
  );
}

/**
 * @param {{ settlement: any, publicDossier?: boolean, playerView?: boolean }} props
 *   `publicDossier` (§885.3): a free, anonymous gallery viewer draws no corpus prose, so the
 *   DS-DEF-9 line is not drawn there; `playerView` is the desk audience, the PowerTab term.
 *   Both are threaded from OutputContainer's magic case.
 */
export default function MagicTab({ settlement, publicDossier = false, playerView = false }) {
  if (!settlement) return <Surface as="article" className="lk-page lk-magic-page"><p className="lk-magic-line">No settlement.</p></Surface>;
  const m = magicOf(settlement, { publicDossier, playerView });
  const { posture } = m;

  if (!posture.available) {
    return <Surface as="article" className="lk-page lk-magic-page" data-testid="magic-tab"><p className="lk-magic-line">Magic not assessed.</p></Surface>;
  }
  const { reliance, supply, relyFor, headlineScope, magicLine, magicFrozen, deity, magicCoupling } = m;

  return (
    <Surface as="article" className="lk-page lk-magic-page" data-testid="magic-tab">
      <SectionHead>Magic</SectionHead>
      {posture.magicExists && headlineScope && <div data-testid="magic-headline-scope" className="lk-magic-scope lk-detail lk-secondary">{headlineScope}</div>}
      <p className="lk-magic-display lk-prose">{posture.display}</p>

      {posture.magicExists ? (
        <>
          {/* The 6 envelope facets, in columns (owner order 2026-09-19): at six rows the primitive's own floor gives two
              columns and never three. */}
          <section className="lk-block">
            <SectionHead id="magic-standing">Standing</SectionHead>
            <div className="lk-magic-facets">
              <NameColumns count={FACET_ORDER.length}>
                {FACET_ORDER.map(key => (
                  <Facet key={key} label={FACET_LABEL[key]} value={facetValueOf(settlement, posture, key)} />
                ))}
              </NameColumns>
            </div>
          </section>

          {/* The 4 role lines. */}
          <section className="lk-block">
            <SectionHead id="magic-roles-head">Roles</SectionHead>
            <div data-testid="magic-roles">
              {reliance.shown && supply.statable && (
                <p data-testid="magic-reliance" className="lk-magic-row lk-strong">
                  Reliance on magic: {reliance.word}
                  {relyFor && <span data-testid="magic-reliance-for" className="lk-magic-plain"> · for {relyFor}</span>}
                  {supply.supply && <span data-testid="magic-reliance-source" className="lk-magic-plain"> · supplied by <MentionText text={supply.supply} structural /></span>}
                </p>
              )}
              {roleLinesOf(settlement, posture).map((line, i) => (
                <p key={i} data-role-line className="lk-magic-row">{line}</p>
              ))}
            </div>
          </section>

          {/* The dependence block (T2-15), UNDER the role bands it frames (the block law, X-16). The page's one
              first-survey stamp: `magicDependency` is a G5 generation-frozen record (owner-queue #28, X-8). */}
          {(magicFrozen || magicLine) && (
            <section className="lk-block" data-testid="magic-dependence">
              <SectionHead id="magic-dependence-head">Reliance on magic, as judged at the first survey</SectionHead>
              {magicLine
                ? <p className="lk-prose lk-i">{magicLine}</p>
                : magicFrozen && <p className="lk-prose">
                  This place leans on its spellcasters: some of what it eats or makes, or some of the
                  trouble it keeps at bay, depends on their work. Lose them to war, plague or politics
                  and the gap would show at once.
                </p>}
              {magicFrozen && dependenceNotesOf(settlement).map(({ label, note }, i) => (
                <p key={i} className="lk-magic-note lk-detail lk-i">{label}: {note}</p>
              ))}
            </section>
          )}

          {/* Deity and magic-legality coupling (self-gates to nothing without a major deity). */}
          {magicCoupling.length > 0 && (
            <section className="lk-block" data-testid="magic-deity-coupling">
              <SectionHead id="magic-deity-head">Deity &amp; magic</SectionHead>
              {magicCoupling.map((line, i) => (
                <p key={i} className="lk-prose">{deity.name}: {line}.</p>
              ))}
            </section>
          )}
        </>
      ) : null}
    </Surface>
  );
}

/**
 * MagicTab: the Magic sub-tab (Phase 5 W4e dossier depth), REBUILT IN PLACE IN THE NEW LOOK (LOOK SYSTEMS 1, the twentieth
 * chair, 2026-12-14; LOOK-ALL-COMMON). The same path, name, default export and props; its derivations moved unchanged into
 * `magicView.js` beside it, and every word drawn with the kit's devices: the six envelope facets a field list in the columns the owner ordered (NameColumns, 2026-09-19); the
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
import { LABEL_VALUE_ROOM } from '../../primitives/NameColumns.jsx'; import { townPrinted } from '../../../domain/display/townPrinted.js';
import { FACET_LABEL, facetsShownOf, magicOf, facetValueOf, facetWordOf, roleLinesOf, dependenceNotesOf } from './magicView.js';

// the six facets A to Z by the label printed (LISTS 2, Part 12)
const FACET_ORDER = orderByName(['availability', 'legality', 'institutionalControl', 'cost', 'risk', 'religiousAcceptance'], (key) => FACET_LABEL[key]);

/** One envelope facet, a row of the kit's field list: the label (with the look's colon) and its one word. */
function Facet({ facetKey, label, value }) {
  const { word, capitalized } = facetWordOf(facetKey, value);
  return (
    <div data-facet className="lk-fields__row lk-magic-facet">
      <span className="lk-fields__label">{labelWords(label)}</span>
      <span className={capitalized ? 'lk-fields__value lk-magic-cap' : 'lk-fields__value'}>{townPrinted(word)}</span>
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
  if (!settlement) return <Surface as="article" className="lk-page lk-magic-page"><p className="lk-magic-line">No magic recorded.</p></Surface>;
  const m = magicOf(settlement, { publicDossier, playerView });
  const { posture } = m;

  if (!posture.available) {
    return <Surface as="article" className="lk-page lk-magic-page" data-testid="magic-tab"><p className="lk-magic-line">No magic recorded.</p></Surface>;
  }
  const { reliance, supply, relyFor, magicLine, magicFrozen, deity, magicCoupling } = m;
  const facets = facetsShownOf(settlement, FACET_ORDER);

  return (
    <Surface as="article" className="lk-page lk-magic-page" data-testid="magic-tab">
      {/* NOTHING HERE OF THE MAGIC OF THE WORLD (the owner's order of 2026-12-25: "it is not for us to decide magic in the world at
          large just for the settlement"): the page opens with the settlement's own; where it has none, it says that alone. */}
      {posture.magicExists ? (
        <>
          {/* The envelope facets, in columns (owner order 2026-09-19): at five or six rows the primitive's own floor gives
              two columns and never three. */}
          <section className="lk-block">
            <SectionHead id="magic-standing">Magic in this settlement</SectionHead>
            <div className="lk-magic-facets">
              <NameColumns count={facets.length} style={LABEL_VALUE_ROOM}>
                {facets.map(key => (
                  <Facet key={key} facetKey={key} label={FACET_LABEL[key]} value={facetValueOf(settlement, posture, key)} />
                ))}
              </NameColumns>
            </div>
          </section>

          {/* The four uses of magic (sheet 10, row 1133), each drawn as the lines above: label and value. */}
          <section className="lk-block">
            <SectionHead id="magic-roles-head">Uses of magic</SectionHead>
            <div data-testid="magic-roles" className="lk-fields">
              {roleLinesOf(settlement, posture).map(({ label, value }) => (
                <div key={label} data-role-line className="lk-fields__row lk-magic-facet">
                  <span className="lk-fields__label">{labelWords(label)}</span>
                  <span className="lk-fields__value">{value}</span>
                </div>
              ))}
            </div>
          </section>

          {/* RELIANCE ON MAGIC (T2-15; sheet 10, row 1136): the one reading in bold, then what the record says of it,
              UNDER the role bands it frames (the block law, X-16). */}
          {((reliance.shown && supply.statable) || magicFrozen || magicLine) && (
            <section className="lk-block" data-testid="magic-dependence">
              <SectionHead id="magic-dependence-head">Reliance on magic</SectionHead>
              {reliance.shown && supply.statable && (
                <p data-testid="magic-reliance" className="lk-magic-row lk-strong">
                  {reliance.word}
                  {relyFor && <span data-testid="magic-reliance-for" className="lk-magic-plain"> · for {relyFor.toLowerCase()}</span>}
                  {supply.supply && <span data-testid="magic-reliance-source" className="lk-magic-plain"> · supplied by <MentionText text={supply.supplyInSentence || supply.supply} structural /></span>}
                </p>
              )}
              {magicLine
                ? <p className="lk-prose lk-i">{magicLine}</p>
                : magicFrozen && <p className="lk-prose">
                  This place leans on its spellcasters: some of what it eats or makes, or some of the
                  trouble it keeps at bay, depends on their work. If they were gone, it would show at once.
                </p>}
              {magicFrozen && dependenceNotesOf(settlement).map(({ label, note }, i) => (
                <p key={i} className="lk-magic-note lk-detail lk-i">{label}: {note}</p>
              ))}
            </section>
          )}

          {/* Deity and magic-legality coupling (self-gates to nothing without a major deity). */}
          {magicCoupling.length > 0 && (
            <section className="lk-block" data-testid="magic-deity-coupling">
              <SectionHead id="magic-deity-head">Deity and magic</SectionHead>
              {magicCoupling.map((line, i) => (
                <p key={i} className="lk-prose">{deity.name}: {line}.</p>
              ))}
            </section>
          )}
        </>
      ) : (
        <>
          <SectionHead>Magic</SectionHead>
          <p className="lk-magic-display lk-prose">{posture.display}</p>
        </>
      )}
    </Surface>
  );
}

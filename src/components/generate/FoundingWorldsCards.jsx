/**
 * FoundingWorldsCards.jsx: THE SAMPLE TOWNS' CARDS IN THE SITE GRAMMAR (SITE-PAGE CREATE FIRST, unit D).
 *
 * The same three sample towns as generate/FoundingWorlds.jsx (src/data/sampleSettlements.js), drawn in
 * the grammar (src/styles/siteGrammar.css under `.sg`, with this strip's own rules in
 * src/styles/foundingWorldsCards.css). Every word is the old component's, to the character. The act of
 * "Visit <name>" is NOT here: it is hooks/useSampleFork.js, the one act for every set of these cards
 * (the seventeenth chair's ruling 1), held on every mount by tests/components/createFirstScreen.guards.test.jsx.
 *
 * SELF-CONTAINED, SO ANOTHER PAGE MOUNTS IT AS IT IS: it takes `{ onNavigate }` and nothing else, reads the
 * store only through the hook, and depends on no page's class (it brings its own `.sg` root and both
 * stylesheets). Today it stands on Create's first screen (GenerateWizard.jsx); the landing's commons keep
 * the old component until a lane moves them.
 *
 * ON A FULL PAINTING, ON PAPER THAT IS OPAQUE (the seventeenth chair's ruling 5): the sheet that holds the
 * heading, the lead and the cards carries the house CARD surface inline, so no word stands bare on the
 * painting. "Visit <name>" takes the PLAIN face (the sixteenth chair's ruling 1 on Create: one gold action
 * on the first screen, and it is "Forge a town").
 *
 * The picture is a square plate in the house ring. It is not a fixed height: no page reserves this strip's
 * footprint today (the landing's reserve, SAMPLE_PLATE_H, is for the old component).
 */
import '../../styles/siteGrammar.css';
import '../../styles/foundingWorldsCards.css';
import { CARD } from '../theme.js';
import Button from '../primitives/Button.jsx';
import RefusalNotice from '../primitives/RefusalNotice.jsx';
import useSampleFork from '../../hooks/useSampleFork.js';
import { SAMPLE_SETTLEMENTS } from '../../data/sampleSettlements.js';
import { tierStockImage } from '../../domain/display/tierStockImage.js';

export default function FoundingWorldsCards({ onNavigate }) {
  const { forkSample, busyId, refusal } = useSampleFork({ onNavigate });

  if (!SAMPLE_SETTLEMENTS.length) return null;

  return (
    <section aria-label="Founding worlds" className="sg sg-fw">
      <div className="sg-sheet sg-fw-sheet" style={{ background: CARD }}>
        <div className="sg-head">
          <h2>Founding Worlds</h2>
          <p className="sg-deck">Fork one of these curated settlements into your own draft, all deterministic from their seed.</p>
        </div>
        {/* The refusal sits under the lead, above the cards the reader clicked, announced as well as shown. */}
        <RefusalNotice refusal={refusal} style={{ marginBottom: 'var(--space-6)' }} />
        <ul className="sg-cards">
          {SAMPLE_SETTLEMENTS.map((sample) => (
            <li key={sample.id}>
              <article className="sg-card sg-fw-card">
                {tierStockImage(sample.tier) && (
                  <figure className="sg-plate">
                    <div className="sg-plate-ring">
                      {/* The painting stands for the TIER, and says so: it is not a picture of this settlement. */}
                      <img src={tierStockImage(sample.tier)} alt={`A ${sample.tier} of the kind ${sample.name} is`} loading="lazy" />
                    </div>
                  </figure>
                )}
                <h3>{sample.name}</h3>
                <p className="sg-card-meta sg-fw-meta">{sample.tier} · {sample.terrain}</p>
                <p>{sample.teaser}</p>
                <ul className="sg-fw-tags">
                  {sample.tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
                <div className="sg-fw-foot">
                  <Button variant="secondary" size="sm" busy={busyId === sample.id} onClick={forkSample(sample)}>
                    {busyId === sample.id ? 'Visiting…' : `Visit ${sample.name}`}
                  </Button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

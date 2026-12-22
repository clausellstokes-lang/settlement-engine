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
 * THE PICTURE IS THE OLD STRIP (the chair, 2026-12-08 22:40 UTC): the card's full width at the old component's
 * height, cropped by cover, square corners, in the house's hairline ring, no shadow; so the landing's reserve
 * (home/LandingBelowFold.jsx, SAMPLE_PLATE_H) holds when the landing mounts these cards.
 * The height is equal to FoundingWorlds.jsx's constant, read from its source.
 * @enforced-by tests/components/foundingWorldsCardsPlate.test.jsx
 */
import '../../styles/siteGrammar.css';
import '../../styles/foundingWorldsCards.css';
import { CARD } from '../theme.js';
import Button from '../primitives/Button.jsx';
import RefusalNotice from '../primitives/RefusalNotice.jsx';
import useSampleFork from '../../hooks/useSampleFork.js';
import useSignInFirst from '../../hooks/useSignInFirst.js';
import { SAMPLE_SETTLEMENTS } from '../../data/sampleSettlements.js';
import { tierStockImage } from '../../domain/display/tierStockImage.js';

/** The old component's SAMPLE_PLATE_IMAGE_H (generate/FoundingWorlds.jsx), held equal to it by the test above. */
const SAMPLE_PLATE_IMAGE_H = 120;

export default function FoundingWorldsCards({ onNavigate, onPaper = false }) {
  const { forkSample, busyId, refusal } = useSampleFork({ onNavigate });
  const { signInFirst, openSignIn } = useSignInFirst();

  if (!SAMPLE_SETTLEMENTS.length) return null;

  const body = (
    <>
      <div className="sg-head">
        <h2>Sample settlements</h2>
      </div>
      {/* The refusal sits under the lead, above the cards the reader clicked, announced as well as shown. */}
      <RefusalNotice refusal={refusal} style={{ marginBottom: 'var(--space-6)' }} />
      <ul className="sg-cards">
        {SAMPLE_SETTLEMENTS.map((sample) => (
          <li key={sample.id}>
            <article className={onPaper ? 'sg-fw-col' : 'sg-card sg-fw-card'}>
              {tierStockImage(sample.tier) && (
                <figure className="sg-plate">
                  <div className="sg-plate-ring">
                    {/* The painting stands for the TIER, and says so: it is not a picture of this settlement. */}
                    <img src={tierStockImage(sample.tier)} alt={`A ${sample.tier} like ${sample.name}`} loading="lazy"
                      style={{ width: '100%', height: SAMPLE_PLATE_IMAGE_H, objectFit: 'cover' }} />
                  </div>
                </figure>
              )}
              <h3>{sample.name}</h3>
              <p className="sg-card-meta sg-fw-meta">{sample.tier.charAt(0).toUpperCase() + sample.tier.slice(1)} · {sample.terrain}</p>
              <p>{sample.teaser}</p>
              <ul className="sg-fw-tags">
                {sample.tags.map((tag) => <li key={tag}>{tag}</li>)}
              </ul>
              <div className="sg-fw-foot">
                <Button variant="secondary" size="sm" busy={busyId === sample.id} onClick={signInFirst(sample) ? openSignIn : forkSample(sample)}>
                  {busyId === sample.id ? 'Forging…' : signInFirst(sample) ? `Sign in to forge ${sample.name}` : `Forge your own ${sample.name}`}
                </Button>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </>
  );

  // ON THE FIRST SCREEN'S PAPER (`onPaper`; the owner's ruling of 2026-12-09, SITE-PAGE CREATE FIRST 4, the ruling
  // the lane's STATE asks for in HOW ANOTHER PAGE MOUNTS THE CARDS, step 3): the strip is no root of its own (it
  // stands in the page's one `.sg` root and its sheet), it has no sheet of paper of its own, and each town is a column
  // on the paper with no fill and no frame (`sg-fw-col`, src/styles/foundingWorldsCards.css). Any other mount keeps
  // its root, its sheet and its cards.
  if (onPaper) return <section aria-label="Sample settlements" className="sg-fw-paper">{body}</section>;
  return (
    <section aria-label="Sample settlements" className="sg sg-fw">
      <div className="sg-sheet sg-fw-sheet" style={{ background: CARD }}>
        {body}
      </div>
    </section>
  );
}

/**
 * howto/LivingWorldTab.jsx — the About page's "The Living World" tab.
 * Extracted from HowToUse.jsx (which sits at its line budget).
 *
 * The bridge from the static dossier to the premium living simulation:
 *   - the landing thesis ("It generates a town in seconds, then it runs the
 *     region for years"),
 *   - the 3-rung value ladder (anon TRIES / free SAVES + full-size generation /
 *     premium SIMULATES), lens-labeled — size is FREE and lives on the FREE rung,
 *   - each premium system as a claim + a "how it stays coherent" line + a premium
 *     chip + the opt-in / off-by-default / reversible qualifier.
 *
 * All copy lives in en.js (valueLadder / aboutLiving). Pure presentational.
 */

import { GOLD_TXT, GREEN, RED } from '../theme.js';
import { t, tx } from '../../copy/index.js';
import { ANON_MAX_SIZE_LABEL, SINGLE_DOSSIER_PRICE } from '../../config/tierFacts.js';
import { TIERS } from '../../config/pricing.js';
import Button from '../primitives/Button.jsx';
import { navigate } from '../../hooks/useRoute.js';
import { useStore } from '../../store/index.js';
import { SIGNIN_ADDRESS_MODE } from '../../lib/routes.js';
import { doorClosed, DOOR } from '../../lib/underDevelopment.js';
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';

// SITE-PAGE GUIDE (the seventeenth chair's rebuild, wave 4): this part of the Guide is composed in the site grammar
// as the rest of the page (src/styles/siteGrammar.css under `.sg`, the page's own rules in src/styles/guidePage.css).
// The dark thesis card, the slate left stripes, the premium pills, the rungs' coloured top rules, the columns and every
// inline size are gone; every word stays. A left stripe became a rubric head over a hairline (`.guide-rubric`), a
// premium pill its word in plain capitals (`.guide-caps`), the pantheon's rows a ruled list (`.guide-rows`), the
// diagram the grammar's plate. The legitimacy bands and the two labels keep their colours: they are meaning.

// The Cartographer price as the config holds it, never typed (RULED-3 VL11, SY1).
const CARTOGRAPHER_PRICE = `$${(TIERS.cartographer.priceCents / 100).toFixed(2)}`;
const CARTOGRAPHER_GLOSS = `Cartographer is the paid tier that runs the living simulation, ${CARTOGRAPHER_PRICE} a month.`;

/** The ladder's printed figures, each from the config: the no-account size, the
 *  dossier's PDF price and the Cartographer price (RULED-3 VL5, VL8, VL11). */
export const LADDER_VARS = Object.freeze({
  size: ANON_MAX_SIZE_LABEL, dossierPrice: SINGLE_DOSSIER_PRICE, price: CARTOGRAPHER_PRICE,
});

// 3-rung value ladder. Size is FREE — it lives on the FREE ("saves") rung, never
// pitched as premium.
function ValueLadder() {
  const rungs = ['tries', 'saves', 'simulates'];
  // P9: the ladder names each next rung — wire the already-authored CTA so a GM
  // can climb it. Kept ghost/low-emphasis so the three rungs don't become three
  // co-equal primaries.
  const ctaTargetFor = { tries: 'generate', saves: 'register', simulates: 'realm' };
  // The free-account rung opens the sign-in pop-up over the Guide in create account, the form its address shows
  // (SITE-PAGE SIGNIN 15, P7 G14); the other rungs travel as before.
  const setAuthModalOpen = useStore(s => s.setAuthModalOpen);
  // A signed-in person's press travels as it did before (E-32 (ii)): the pop-up is for a person with no account.
  const signedIn = useStore(s => (s.auth?.tier || 'anon') !== 'anon');
  return (
    <section className="guide-block">
      <h2>{t('valueLadder.heading')}</h2>
      {rungs.map(key => (
        // One rung: its h3, its line, the product's own Button as it is (the coloured top rules are gone).
        <div key={key} className="guide-group">
          <h3>{t(`valueLadder.rungs.${key}.tier`)}</h3>
          <p>
            {t(`valueLadder.rungs.${key}.body`, LADDER_VARS)}
            {/* The Realm is closed (lib/underDevelopment.js): the mark after the rung's text. */}
            {ctaTargetFor[key] === 'realm' && <UnderDevelopmentMark doors={DOOR.REALM} />}
          </p>
          {/* A rung that leads only into the closed Realm keeps its words and loses its button. */}
          {!(ctaTargetFor[key] === 'realm' && doorClosed(DOOR.REALM)) && (
            <div>
              <Button variant="ghost" size="sm" onClick={() => (ctaTargetFor[key] === 'register' && !signedIn ? setAuthModalOpen(true, SIGNIN_ADDRESS_MODE.register) : navigate(ctaTargetFor[key]))}>
                {t(`valueLadder.rungs.${key}.cta`)}
              </Button>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}

// One premium living-world system: claim + how-it-stays-coherent + premium chip +
// the opt-in / off-by-default / reversible qualifier.
function LivingSystemCard({ id }) {
  const title = t(`aboutLiving.systems.${id}.title`);
  const claim = t(`aboutLiving.systems.${id}.claim`);
  const coherence = t(`aboutLiving.systems.${id}.coherence`);
  // The left stripe became a rubric head over a hairline: the title, then the premium word in plain capitals.
  return (
    <div className="guide-group">
      <div className="guide-rubric">
        <span>{title}</span>
        {/* First-contact gloss: a native title= names the tier plainly as the paid simulation tier. */}
        <span className="guide-caps" title={CARTOGRAPHER_GLOSS}>{t('aboutLiving.premiumChip')}</span>
      </div>
      <p>{claim}</p>
      <p className="guide-aside">{coherence}</p>
    </div>
  );
}

// A fictional realm's pantheon caught mid-upheaval — a good patron losing its
// rightful claim to a rising dark cult under a compromised throne. Illustrative
// sample data (never a real save), labeled as such, so a FREE/anon reader can SEE
// the living-faith system the premium tier runs. Mirrors WarFaithSection's read
// surface (standings + legitimacy bands + contest odds + the divine mandate).
const SAMPLE_PANTHEON = Object.freeze({
  settlement: 'Highmoor',
  deities: Object.freeze([
    { name: 'Aurelia, the Dawnmother', tags: 'peaceful and good', share: 47, standing: 'ascendant', legitimacy: 0.33, isPatron: true },
    { name: 'Vorr, the Iron Maw', tags: 'warlike and evil', share: 36, standing: 'established', legitimacy: 0.58 },
    { name: 'The Hollow Choir', tags: 'neutral and neutral', share: 17, standing: 'cult', legitimacy: 0.18 },
  ]),
  contest: Object.freeze([
    { name: 'Vorr', odds: 55 }, { name: 'Aurelia', odds: 40 }, { name: 'The Hollow Choir', odds: 5 },
  ]),
  mandate: 'weakened while the faith is contested.',
});

/** 0..1 legitimacy → band + colour. Mirrors WarFaithSection.legitimacyBand. */
function legBand(v) {
  if (v >= 0.75) return { label: 'secure', color: GREEN };
  if (v >= 0.5) return { label: 'established', color: GOLD_TXT };
  if (v >= 0.25) return { label: 'tenuous', color: GOLD_TXT };
  return { label: 'contested', color: RED };
}

// A read-only showcase of the living pantheon (sample data, all readers). Slots
// before the value ladder so a free reader SEES the simulation depth, then climbs.
function PantheonTeaser() {
  const { settlement, deities, contest, mandate } = SAMPLE_PANTHEON;
  return (
    <section className="guide-block">
      <div className="guide-rubric">
        <span className="guide-caps">Sample pantheon</span>
        <span className="guide-caps" title={CARTOGRAPHER_GLOSS}>{t('aboutLiving.premiumChip')}</span>
      </div>
      <h3>The faiths of {settlement}, contested</h3>
      <p>
        Each settlement grows its own pantheon. Creeds win adherents, earn or lose the rightful claim to the
        patron seat, and rise or fall with who holds power.
      </p>
      <div className="guide-rows">
        {deities.map((d) => {
          const band = legBand(d.legitimacy);
          return (
            <div key={d.name}>
              <span>{d.name}{d.isPatron ? ' (patron)' : ''}</span>
              <span>
                {d.share}%, {d.standing}, {d.tags}, legitimacy{' '}
                <span style={{ color: band.color, fontWeight: 700 }}>{band.label}</span>
              </span>
            </div>
          );
        })}
      </div>
      <p>
        <span style={{ fontWeight: 700, color: RED }}>Faith contest:</span> a rival presses the patron&apos;s claim.
        Odds at the next advance: {contest.map((c, i) => `${i > 0 ? ', ' : ''}${c.name} ${c.odds}%`).join('')}.
      </p>
      <p>
        <span style={{ fontWeight: 700, color: RED }}>Divine mandate:</span> {mandate}
      </p>
    </section>
  );
}

export default function LivingWorldTab() {
  const systems = Object.keys(tx('aboutLiving.systems') || {});
  return (
    <>
      {/* Thesis: the dark card is gone; its head, the mark as its own line under it, and its paragraph stay. */}
      <h2>{t('aboutLiving.thesis')}</h2>
      {/* The living world runs on the closed Realm: the mark as its own line under the head, in its paper face. */}
      <UnderDevelopmentMark doors={DOOR.REALM} block />
      <p>{t('aboutLiving.thesisSub')}</p>

      {/* Settlement Progression — the six tiers as foundational world context,
          before the value-ladder pitch. The infographic is self-contained (its
          title and per-tier descriptions are baked into the art); the alt carries
          the same progression for screen readers, so no visible caption is needed.
          Set as the grammar's plate; nothing in it is redrawn. */}
      <figure className="sg-plate guide-block">
        <div className="sg-plate-ring">
          <img
            src="/backgrounds/settlement-progression.jpg"
            alt="Settlement Progression across the six sizes. A thorpe is a few huts and farmsteads with no formal defences; a hamlet adds basic services and a local trade and farming focus; a village has densely clustered homes, a church or chapel, a market, and some defences; a town is walled with diverse districts, markets and guilds, and a regional trade hub; a city has strong fortifications, many districts, extensive services, and major trade and industry; a metropolis has grand fortifications, advanced infrastructure, international trade, and complex governance. Each settlement grows through population, security, infrastructure, governance, and economy."
            loading="lazy"
          />
        </div>
      </figure>

      {/* A read-only taste of the living pantheon (sample data) — so a free reader
          SEES the simulation depth that the premium tier runs, before the pitch. */}
      <PantheonTeaser />

      {/* The value ladder — anon tries / free saves + full-size / premium simulates */}
      <ValueLadder />

      {/* The systems — P10: skip the intro + grid entirely when the copy subtree
          is missing/empty, so the lead-in never strands over a blank column. */}
      {systems.length > 0 && (
        <>
          <p>{t('aboutLiving.intro')}</p>
          {orderByName(systems, id => String(t(`aboutLiving.systems.${id}.title`))).map(id => <LivingSystemCard key={id} id={id} />)}
        </>
      )}

      {/* P8/P9: the tab sells Cartographer-tier simulation but the premium chips
          dead-end — close the upsell on the single high-emphasis next step. The
          ai variant ties it to the violet premium channel used for the chips. */}
      {!doorClosed(DOOR.REALM) && (
        <div>
          <Button variant="ai" size="lg" onClick={() => navigate('realm')}>
            See the Realm
          </Button>
        </div>
      )}
    </>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 162; at the end of the file, so no cited line moves

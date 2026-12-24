/**
 * founders/HallCovenant.jsx — THE COVENANT, as an illuminated document (§2/§2b).
 *
 * One surface states the deal; the Hall embodies it. The product already renders
 * a treaty as a document a DM can read — the covenant is the house's own treaty
 * with its founders, rendered by the same discipline: numbered clauses, and the
 * tense is permanent throughout.
 *
 * THE COPY IS LOAD-BEARING AND IS PINNED. Not one line may speak of payment,
 * price, purchase, or seats remaining for sale: the purchase class was abolished
 * before it ever sold (§1), and the covenant is the surface most likely to have
 * inherited the old sentence. tests/components/foundersHallPage.test.jsx asserts
 * the absence of that whole vocabulary.
 */
import { HALL_CHAIR_COUNT } from '../../lib/foundersHall.js';

/* COMPOSED IN THE SITE GRAMMAR (SITE-PAGE FOUNDERS 2): the covenant is a section under the grammar's rule, its
   heading the grammar's h2, its three sentences the same words as three numbered clauses (`.sg-clauses`, numbered
   by the Hall's own stylesheet, src/styles/foundersHall.css: figures, not words). Its gold rule and hairline went
   with the dark slab; the rule before it is the page's. */
export default function HallCovenant() {
  return (
    <section aria-label="The Founders’ Covenant">
      <h2>The Founders’ Covenant</h2>
      <div className="sg-prose sg-clauses">
        <p>
          The Hall has {HALL_CHAIR_COUNT} chairs. They are given by invitation and are
          not for sale. Each is held by one founder.
        </p>
        <p>
          As a founder, you have the Cartographer plan&rsquo;s features, with no renewal.
        </p>
        <p>
          You are named here only if you choose, and only by your public name.
        </p>
      </div>
    </section>
  );
}

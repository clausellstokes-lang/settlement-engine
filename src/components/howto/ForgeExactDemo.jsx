/**
 * howto/ForgeExactDemo.jsx: ABOUT'S TWO WAYS TO THE VILLAGE OF THE HOME PAGE (the owner, 2026-12-24): after the story of the granary, where a reader first
 * wants to see one, and at the foot of the page under its own heading. Both lead to its page in the Gallery (primitives/VisitSample.jsx), which is the same
 * settlement for everybody: the one its seed makes (src/data/samples/cnocby.record.json).
 */
import { fixture } from '../home/landingFixture.js';
import VisitSample from '../primitives/VisitSample.jsx';

/** "Visit Cnocby", in the grammar's action row. */
export function VisitTheVillage() {
  return (
    <div className="sg-actions">
      <VisitSample name={fixture.town.name} />
    </div>
  );
}

export default function ForgeExactDemo() {
  // THE SITE GRAMMAR (SITE-PAGE ABOUT, 2026-12-08): the grammar's h3 over its line in the reading prose, and the product's own Button as it is drawn, in the
  // grammar's action row. It renders inside About's close section (`.sg-prose`).
  return (
    <>
      <h3>The same settlement every time</h3>
      <p>
        <strong>{fixture.town.name}</strong>, the village on the home page, lies in the mountains on a road. Visit it, then open “Economics” under “Systems” to see what it lives on.
      </p>
      <VisitTheVillage />
    </>
  );
}

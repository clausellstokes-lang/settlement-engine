/**
 * compendium/CatalogHubs.jsx — the Calamity hub.
 *
 * Renders from the generated drift-contract artifact. Each entry carries a stable
 * slug anchor (id="calamity-<slug>") so a shared deep-link survives regeneration.
 *
 * The premade-deity roster is intentionally absent (owner ruling 2026-07-21: no
 * premade deities; deities enter a world only via custom-content authoring). The
 * deity roster hub, its generated data block, and its index rows were removed with
 * that ruling; custom-deity authoring lives in the My Custom Content workspace.
 *
 * The Map Lenses hub (with its district bands) and the Facets hub (the interior
 * grammar) are intentionally absent too (owner order 2026-09-16: remove the map
 * lenses and interior pages from the compendium; neither feature ships). Their
 * generated data blocks, dashboard cards, A to Z and search rows, and the per-entry
 * /compendium/lens-* pages went with them (docs/FIRST_CONTACT_BACKLOG.md).
 */

import { COMPENDIUM_DATA as CD } from '../../domain/compendium/generated/compendiumData.generated.js';
import { slug } from './registrySlug.js';
import { SectionIndex, RelatedRows, RollRow, classAnchor, countLeft } from './CompendiumRoll.jsx';
import { sectionSearch } from './compendiumSearchList.js';
import { orderByName } from '../../design/organic/lookOrder.js'; import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx'; import { DOOR } from '../../lib/underDevelopment.js';
import { CALAMITY_SEVERITY, CALAMITY_SEVERITY_HEAD, CALAMITY_STRIKES, cap } from '../../domain/compendium/sectionLists.js';

// ── CALAMITY — the one unified bucket, honestly ──────────────────────────────
// On the Institutions page's pattern (SITE-PAGE COMPENDIUM 12; `CompendiumRoll.jsx`): the lead as the page's note; an
// index of its classes; "Kinds" (each row at its address `calamity-<key>`) and "Severity" (its note first), a head and a
// roll each. UNDER A SEARCH the rows it finds, the best first (compendiumSearchList.js :: sectionSearch); a head and its note when a row
// shows or they are found.
const SEVERITY_NOTE = 'When you bring on a calamity yourself, you choose how hard it strikes.';
export function CalamityHub({ search = '' }) {
  const { calamity } = CD;
  const find = sectionSearch('calamity', search, [{ id: 'head-kinds', name: 'Kinds' }, { id: 'head-severity', name: CALAMITY_SEVERITY_HEAD, text: SEVERITY_NOTE }]);
  // The parts and the kinds A to Z as printed (LISTS 116 to 118); the severities keep their steps.
  const classes = orderByName([
    { head: 'Kinds', entry: 'head-kinds', rows: find.rows(orderByName(calamity.flavors, (f) => f.title).map((f) => ({ key: f.key, id: `calamity-${slug(f.key)}`, name: f.title, body: CALAMITY_STRIKES[f.key] })), (r) => r.id) },
    { head: CALAMITY_SEVERITY_HEAD, entry: 'head-severity', note: SEVERITY_NOTE, rows: find.rows(calamity.severityBands.map((b) => ({ key: b.key, name: cap(b.key), body: CALAMITY_SEVERITY[b.key] })), (r) => `calamity-severity-${slug(r.key)}`) },
  ], (k) => k.head).map((k) => ({ ...k, id: classAnchor(k.head) })).filter((k) => k.rows.length || find.has(k.entry));
  return (
    <>
      <div id="calamity" className="cx-anchor" />
      <div className="sg-prose cx-note">
        <p>
          A calamity is a rare disaster. It ruins a few of a settlement’s lesser institutions, kills some of its people, and
          drives others away. The land decides its kind, which changes only the telling: a flood and a fire do the same harm.
        </p>
        {/* only the Realm brings one */}
        <UnderDevelopmentMark doors={DOOR.REALM} block />
      </div>
      <SectionIndex items={classes.map((k) => ({ id: k.id, word: k.head, count: k.note ? countLeft(k.rows) : k.rows.length }))} />
      {classes.map((k) => (
        <section key={k.id} data-filter-keep="">
          <h2 id={k.id}>{k.head}</h2>
          {k.note && <p>{k.note}</p>}
          {k.rows.length > 0 && (
            <ul className="cx-roll">
              {k.rows.map((r) => (
                <RollRow key={r.key} id={r.id} name={r.name}><p>{r.body}</p></RollRow>))}
            </ul>)}
        </section>))}
      <RelatedRows entries={find.related} />
    </>
  );
}

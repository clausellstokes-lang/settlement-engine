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
import { SectionIndex, RollRow, NamedEntry, classAnchor } from './CompendiumRoll.jsx';
import { orderByName } from '../../design/organic/lookOrder.js';

// ── CALAMITY — the one unified bucket, honestly ──────────────────────────────
// On the Institutions page's pattern (SITE-PAGE COMPENDIUM 12; `CompendiumRoll.jsx`): the lead as the page's note; an
// index of its classes; "Flavours" (each row at its address `calamity-<key>`), "Severity bands" (its note first) and
// "Terrain chooses the flavour" a head and a roll each. The words as the page printed them. UNDER A SEARCH the rows
// shown are the rows the page showed before its rebuild: each row by its own printed text (its label and value, as
// the browser joined them), as the panel's in-place filter kept or hid each row; a head and its note shown when a row
// shows or they hold the string.
const SEVERITY_NOTE = 'Scale multiplies the deaths and the exodus a calamity brings; the rebuild cap sets how far the settlement can recover afterward. The moderate band is exactly 1 and 1, so a calamity you force strikes as a natural one does.';
export function CalamityHub({ search = '' }) {
  const { calamity } = CD;
  const q = String(search || '').trim().toLowerCase();
  const holds = (text) => !q || text.toLowerCase().includes(q);
  const open = !!q;
  // A terrain's flavour a link to that flavour's row; a type no flavour bears stays words.
  const flavourAddress = (k) => (calamity.flavors.some((f) => f.key === k) ? `calamity-${slug(k)}` : null);
  // STRICT E 2 (row of part 6): a kind's row names the terrains that draw it, not its key in code type.
  const drawnBy = (k) => `The kind for ${calamity.terrainMap.filter((t) => t.type === k).map((t) => t.terrain).join(' and ')}.`;
  const severity = (b) => <>Scale ×{b.scale} · rebuild cap {b.kFactor}</>;
  // The parts, the kinds and the lands A to Z as printed (LISTS 116 to 118); the bands keep their steps.
  const classes = orderByName([
    { head: 'Kinds', rows: orderByName(calamity.flavors, (f) => f.title).filter((f) => holds(`${f.title}${f.key}`)).map((f) => ({ key: f.key, id: `calamity-${slug(f.key)}`, name: f.title, body: drawnBy(f.key) })) },
    { head: 'Severity bands', note: SEVERITY_NOTE, rows: calamity.severityBands.filter((b) => holds([b.key, 'Scale ×', b.scale, ' · rebuild cap ', b.kFactor].join(''))).map((b) => ({ key: b.key, name: b.key, body: severity(b) })) },
    { head: 'Kind by terrain', rows: orderByName(calamity.terrainMap, (t) => t.terrain).filter((t) => holds(`${t.terrain}${t.type}`)).map((t) => ({ key: t.terrain, name: t.terrain, body: <NamedEntry to={flavourAddress(t.type)}>{calamity.flavors.find((f) => f.key === t.type)?.title || t.type}</NamedEntry> })) },
  ], (k) => k.head).map((k) => ({ ...k, id: classAnchor(k.head) })).filter((k) => k.rows.length || holds(`${k.head}${k.note || ''}`));
  return (
    <>
      <div id="calamity" className="cx-anchor" />
      <div className="sg-prose cx-note">
        <p>
          Every calamity is the Great Calamity. Its kind comes from the terrain and changes only the
          telling: a flood and a fire strike alike.
        </p>
      </div>
      <SectionIndex label="Calamity by class" items={classes.map((k) => ({ id: k.id, word: k.head, count: k.rows.length }))} />
      {classes.map((k) => (
        <section key={k.id}>
          <h2 id={k.id}>{k.head}</h2>
          {k.note && <p>{k.note}</p>}
          {k.rows.length > 0 && (
            <ul className="cx-roll">
              {k.rows.map((r) => (
                <RollRow key={r.key} id={r.id} name={r.name} open={open}><p>{r.body}</p></RollRow>))}
            </ul>)}
        </section>))}
    </>
  );
}

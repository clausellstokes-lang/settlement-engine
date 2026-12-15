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

// ── CALAMITY — the one unified bucket, honestly ──────────────────────────────
// On the Institutions page's pattern (SITE-PAGE COMPENDIUM 12; `CompendiumRoll.jsx`): the lead as the page's note; an
// index of its classes; "Flavours" (each row at its address `calamity-<key>`), "Severity bands" (its note first) and
// "Terrain chooses the flavour" a head and a roll each. The words as the page printed them. UNDER A SEARCH the rows
// shown are the rows the page showed before its rebuild: each row by its own printed text (its label and value, as
// the browser joined them), as the panel's in-place filter kept or hid each row; a head and its note shown when a row
// shows or they hold the string.
const SEVERITY_NOTE = 'Scale multiplies the deaths and exodus a calamity rolls; k-factor caps how far the settlement can rebuild afterward. The moderate band is exactly 1 and 1, so a forced strike is identical to a natural one.';
export function CalamityHub({ search = '' }) {
  const { calamity } = CD;
  const q = String(search || '').trim().toLowerCase();
  const holds = (text) => !q || text.toLowerCase().includes(q);
  const open = !!q;
  // A terrain's flavour a link to that flavour's row; a type no flavour bears stays words.
  const flavourAddress = (k) => (calamity.flavors.some((f) => f.key === k) ? `calamity-${slug(k)}` : null);
  const severity = (b) => <>scale ×{b.scale} · k-factor {b.kFactor}</>;
  const classes = [
    { head: 'Flavours', rows: calamity.flavors.filter((f) => holds(`${f.title}${f.key}`)).map((f) => ({ key: f.key, id: `calamity-${slug(f.key)}`, name: f.title, body: <code>{f.key}</code> })) },
    { head: 'Severity bands', note: SEVERITY_NOTE, rows: calamity.severityBands.filter((b) => holds([b.key, 'scale ×', b.scale, ' · k-factor ', b.kFactor].join(''))).map((b) => ({ key: b.key, name: b.key, body: severity(b) })) },
    { head: 'Terrain chooses the flavour', rows: calamity.terrainMap.filter((t) => holds(`${t.terrain}${t.type}`)).map((t) => ({ key: t.terrain, name: t.terrain, body: <NamedEntry to={flavourAddress(t.type)}>{t.type}</NamedEntry> })) },
  ].map((k) => ({ ...k, id: classAnchor(k.head) })).filter((k) => k.rows.length || holds(`${k.head}${k.note || ''}`));
  return (
    <>
      <div id="calamity" className="cx-anchor" />
      <div className="sg-prose cx-note">
        <p>
          There is one calamity mechanic: the Great Calamity. Its <em>type</em> is cosmetic flavour
          chosen from the terrain; the mechanics are the same underneath. A flood and a fire differ in
          the telling, not in the maths.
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

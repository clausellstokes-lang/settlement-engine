/**
 * howto/AboutManifesto.jsx — the BODY of /about/what-this-is, the trust page.
 *
 * THE ABOUT SPLIT (docs/DESIGN_ABOUT_PAGES.md, 2026-08-03) made this the body of a
 * real page rather than the contents of a collapsible. Two consequences live here:
 *
 *   - NO h1. The hero band's headline was promoted into the page's standard
 *     PageHeader (components/about/AboutWhatThisIs.jsx), so this subtree starts at
 *     h2 and the page has exactly one h1 — the a11y floor the accordion's
 *     card-local heading semantics never allowed (design §3).
 *   - STABLE SECTION IDS. Each band carries the anchor aboutMapping.js assigns it,
 *     so a deep link survives. Ids come from that one mapping writer, never typed
 *     here, or the redirect grammar and the rendered anchors could drift apart.
 *
 * A linear manifesto in six bands (THE DOCUMENTATION WAVE §1): hero + the whole-loop
 * schematic → the philosophy ladder (concrete before abstract) → THE COVENANT (each
 * promise claim → mechanism → inspectable receipt, every receipt verified) → the
 * mechanism in dependency order (the tick diagram BEFORE its text) → the AI section
 * (concession first, then the honest boundary story) → the close (the human, the
 * audit invitation, one quiet pricing link).
 *
 * Voice: plain declarative sentences, concrete nouns (iA register). The staccato-
 * fragment style is retired except as the one deliberate blockquote handle. EVERY
 * number renders from the generated compendium artifact or a config constant — zero
 * hand-typed counts (the registry-render law reaches the marketing surface too).
 *
 * The philosophy-ladder and mechanism prose reuse the best passages of the former DM
 * Philosophy and Under-the-Hood tabs (the latter now reaped); their register is
 * preserved, their mangled punctuation fixed.
 */

import { ANCHOR_OFFSET } from '../theme.js';
import { COMPENDIUM_DATA as CD } from '../../domain/compendium/generated/compendiumData.generated.js';
import { supportMailto } from '../../copy/support.js';
import { WholeLoopSchematic, TickDiagram } from './aboutSchematics.jsx';
import ForgeExactDemo from './ForgeExactDemo.jsx';
import FoundersRoll from './FoundersRoll.jsx';
import HouseColophon from '../organic/HouseColophon.jsx';
import { anchorFor } from '../../lib/aboutMapping.js';
import { DOOR } from '../../lib/underDevelopment.js';
import { shownOperations } from '../../lib/underDevelopmentOperations.js';
import { compendiumOperationsShown } from '../../lib/compendiumOperationsGate.js';
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';

// ── Presentational helpers ───────────────────────────────────────────────────
// THE SITE GRAMMAR (SITE-PAGE ABOUT, the seventeenth chair, 2026-12-08): the page is
// composed in the grammar's devices under the root `.sg` (about/AboutWhatThisIs.jsx):
// each band a section of the reading prose under the grammar's rule, with its h2; the
// two drawings plates with their captions; the h3 points the grammar's h3 over prose.
// No size, stripe, box, tint, corner or shadow of the page's own: the words stand in
// place and in order.

// THE ANCHOR LANDING OFFSET (theme.js ANCHOR_OFFSET: the painted arrow's header and
// hang plus one gutter; the derivation, never a sum, because the arrow scales with
// the page). Every band carries a
// PUBLISHED `#anchor`: the six manifesto fragments are live URLs, and /how-to?tab=
// and /compare* deep links are translated onto them. The painted header is sticky at
// top:0, so without a scroll margin each of those landings parks its <h2> UNDERNEATH
// the chrome — the reader arrives at a URL that names the section and a viewport that
// hides its heading. The guide page answered this at the split; this page did not,
// and all seven of its anchors were landing blind until the repair tail.
function Band({ id, title, children, first = false }) {
  return (
    <>
      {!first && <hr className="sg-rule" />}
      <section id={id} className="sg-prose" style={{ scrollMarginTop: ANCHOR_OFFSET }}>
        {title && <h2>{title}</h2>}
        {children}
      </section>
    </>
  );
}

/** A drawing of the subject's own, set as the grammar's plate: nothing inside it is redrawn. At desk width it
 *  spans the reading sheet, not its line (styles/aboutPage.css, the chair's ruling of 2026-12-08). A `bare`
 *  plate's ring draws no border and no fill (styles/aboutPage.css; the chair's T-46 point 3 (e), the five steps). */
function Plate({ caption, children, bare = false }) {
  return (
    <figure className="sg-plate sg-plate--sheet sg-block">
      <div className={bare ? 'sg-plate-ring sg-plate-ring--bare' : 'sg-plate-ring'}>{children}</div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function Mechanism({ title, children }) {
  return (
    <>
      <h3>{title}</h3>
      <p>{children}</p>
    </>
  );
}

const A = ({ href, children }) => <a href={href}>{children}</a>;

// ── The page ─────────────────────────────────────────────────────────────────
export default function AboutManifesto() {
  return (
    <>
      {/* ── BAND 1 · HERO ──────────────────────────────────────────────────────
          The headline that used to live here is now the PAGE header's title
          (AboutWhatThisIs.jsx) — one h1 per page, per design §3. What remains is
          the seal and the lead paragraph. */}
      <Band id={anchorFor('hero')} first>
        {/* The seal moment — the large house device + the motto caption in type
            (owner placement: the About page opens under the maker's seal). */}
        <div style={{ marginBottom: 18 }}><HouseColophon size={56} /></div>
        <p>
          You set the conditions: the terrain, the trade, the pressures on the region. A settlement
          is forged to fit them, with its institutions, its economy, who holds power and the secrets
          its people keep.
        </p>
      </Band>
      <Plate bare caption="Your conditions forge the dossier; the dossier draws the maps; AI writes the narration from it; play sets the next conditions.">
        <WholeLoopSchematic />
      </Plate>

      {/* ── BAND 2 · THE PHILOSOPHY LADDER ─────────────────────────────────── */}
      <Band id={anchorFor('premise')} title="Built from causes">
        <p>
          Ask a table what happened after they burned the granary. In most games, nothing:
          the fire was a scene, and the scene is over. Here the mill has no grain, so flour is
          scarce, so bread prices climb next season, so the garrison that ate on credit starts to
          grumble. Nobody wrote that chain. It falls out of the same supply web that built the
          settlement.
        </p>
        <p>
          The settlement meets every condition you set at once, so it holds together when players
          push on it.
        </p>
        <p>
          When a settlement lacks what a player looks for, the gap is part of the settlement. A frontier
          settlement has no one to lift a curse, because no institution there provides one. So the
          party asks who knows someone who does, how far they must travel, and what that help would
          cost.
        </p>
        <p>
          Sometimes what comes out is not what you pictured. You imagined a cathedral town; your
          conditions gave you a garrison and a black market. Ask why the church never reached this
          far, and what fills the space where it did not.
        </p>
      </Band>

      {/* ── BAND 2b · FOR EVERYONE AT THE TABLE ────────────────────────────────
          THE OWNER (2026-11-10, verbatim): "Treat Settlementforge as both canvas
          and world to explore for everyone at the table." The section's words are
          the chair's (version 2, every claim cut to what the census holds), landed exactly,
          pending the owner's veto (ABOUT-CURRENT A1;
          its sentence-by-sentence census is in docs/chair/2026-11-10/
          ABOUT-CURRENT-2026-11-10.md). */}
      <Band id={anchorFor('table')} title="A canvas to build on and a world to explore">
        <p>
          Homebrew rarely dies for want of ideas. It dies of bookkeeping. Thirty settlements need an
          economy, people with reasons and a history for each, all remembered when the party doubles
          back a year later. Every settlement you forge is yours. Name it. Forge again if it does not
          fit. Keep your own notes beside it. With Cartographer, rename anyone in it, add your own
          institutions and gods, and link your settlements as neighbours.
          {/* The custom content page is closed (lib/underDevelopment.js): the mark at the sentence's end. */}
          <UnderDevelopmentMark doors={DOOR.CUSTOM_CONTENT} />
        </p>
        <p>
          It is also somewhere to go. A city here is quarter after quarter of working institutions: the
          mill, the forge, the church, the watch, each with a named person who wants something. Ask
          where the smith&rsquo;s iron comes from, or who holds power and who opposes them, and there
          is an answer. Whichever way your players push, something is already there, so you can say
          yes without checking your notes.
        </p>
        <p>
          Hand them the settlement itself. A private link opens the players&rsquo; page: the
          settlement as a visitor knows it, its trade, its services, who governs, the faces worth
          knowing. Your secrets are left out, and so is anything you choose to hide. The link stays
          the same for the life of the settlement.
        </p>
      </Band>

      {/* ── BAND 4 · THE MECHANISM (tick diagram BEFORE the text) ──────────── */}
      <Band id={anchorFor('mechanism')} title="How a settlement is forged">
        <Plate caption="Your conditions and what came before go in; the same start always forges the same settlement.">
          <TickDiagram />
        </Plate>
        {/* Drawn only while the Compendium draws its Operations section (lib/compendiumOperationsGate.js; CURES AFTER 16, (32b),
            the chair's ruling of 14:43 UTC on 2026-12-19): no word moves. */}
        {compendiumOperationsShown() && (
        <p>
          The Compendium&rsquo;s <A href="/compendium?tab=operations">Operations</A> lists all{' '}
          {shownOperations(CD.operations.entries).length}, each with its class and whether it
          can be undone.
        </p>
        )}
        <p>
          As time passes, economies, institutions and who holds power change. No named character
          dies of it: that story is yours to tell.
          {/* The Realm is closed (lib/underDevelopment.js): the mark at the paragraph's end. */}
          <UnderDevelopmentMark doors={DOOR.REALM} />
        </p>
        <Mechanism title="What you set">
          Your priorities, trade route, terrain, stresses, the institutions you force or exclude and
          your neighbours are all conditions. Change one and you get a different settlement.
        </Mechanism>
        <Mechanism title="Priorities and supply chains">
          The five priorities make an institution more or less likely; they guarantee none. They also
          interact, so high Religion with low Magic tips a settlement toward heresy suppression.
          Production runs in a chain: a tannery needs hides, a leatherworker needs leather, an armourer
          needs leather and metal. Break one link and everything after it fails.
        </Mechanism>
        <Mechanism title="Magic can stand in for a broken supply chain">
          A high-magic settlement gains arcane institutions, and its magic makes up for shortages. A
          settlement with no farmland and no road can hold together on magic alone. Lower the magic and
          the same settlement shows a viability warning. The dossier shows which supply chains are real
          and which are propped up by magic or trade.
        </Mechanism>
        <Mechanism title="Prosperity is earned, not set">
          It comes from exports and their value, the number of income sources, trade access, how
          complete the supply chains are, safety, and the stresses in play. A comfortable settlement
          can rest on a fragile base. The dossier names which of these hold its prosperity up and which
          are missing, so you can see a decline coming.
        </Mechanism>
        <Mechanism title="Two stresses make a third">
          Famine in a divided settlement becomes a fight among its powers over food, which changes who
          hoards, who controls the grain and where the danger sits. The dossier names the combined
          stress beside its two parts.
        </Mechanism>
        <Mechanism title="Your neighbour changes the economy">
          A neighbour shapes a settlement before its institutions are chosen. A trade partner turns
          production toward exports that complement the partner&rsquo;s; a rival suppresses them; a patron leaves
          the settlement partly dependent on its demands. Otherwise identical conditions make two
          different economies, depending on who is next door.
        </Mechanism>
        <Mechanism title="Legitimacy bends power">
          A power&rsquo;s strength comes from its institutions and priorities, but it bends to how
          legitimate the government is. When the government falters, the ruling power weakens and crime
          grows to fill the gap. So every swing in the economy or the army shifts the balance of who
          holds the settlement.
        </Mechanism>
        <Mechanism title="What changes as time passes">
          Once a campaign moves forward, every settlement carries {CD.causal.variableCount} measures,
          such as food security, public legitimacy, defence readiness and criminal opportunity. Each
          has a score, a band ({CD.causal.bands.join(' / ')}) and the causes behind it. Over them stand{' '}
          {CD.pressures.count} pressures, each with its reasons, so &ldquo;high external threat&rdquo;
          always names the army or the famine behind it. As time passes they move together: a war
          drains the economy, which weakens the settlement, which pushes it back toward peace. That is
          why wars end on their own.
          {/* The Realm is closed (lib/underDevelopment.js): the mark at the paragraph's end. */}
          <UnderDevelopmentMark doors={DOOR.REALM} />
        </Mechanism>
        <Mechanism title="Every change has its reason">
          Each time a campaign moves forward, it records what changed in those measures, and
          the dossier shows the reason beside each change.
          {/* The Realm is closed (lib/underDevelopment.js): the mark at the paragraph's end. */}
          <UnderDevelopmentMark doors={DOOR.REALM} />
        </Mechanism>
      </Band>

      {/* ── BAND 5 · THE AI SECTION ────────────────────────────────────────── */}
      <Band id={anchorFor('ai')} title="Where the AI fits">
        {/* The strict pass, unit H, rows 41 to 43, ruled by the chair. */}
        <p>
          AI writes the narration. You can remove it at any time.
        </p>
        <p>
          The Surveyor answers from the settlement&rsquo;s own facts.
        </p>
        <p>
          The AI writes from the settlement&rsquo;s own dossier.
        </p>
      </Band>

      {/* ── BAND 6 · THE CLOSE ─────────────────────────────────────────────── */}
      <Band id={anchorFor('close')} title="Check every cause">
        <p>
          SettlementForge is built to be checked. The{' '}
          <A href="/compendium">Compendium</A> lists what a settlement is forged from. If a fact
          in a settlement has no cause you can follow, send what you were looking at through Feedback
          &amp; support, or <A href={supportMailto('A fact with no cause')}>email support</A>. The terms
          of a purchase are on the <A href="/pricing">pricing page</A>.
        </p>
        <ForgeExactDemo />
        {/* The promised credits roll — dormant until a founder opts in (170). */}
        <FoundersRoll />
      </Band>
    </>
  );
}

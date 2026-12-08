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

import {
  GOLD_TXT, INK, SECOND as SEC, MUTED as MUT, BORDER as BOR,
  serif_, sans, FS, SLATE, SLATE_DEEP, PROSE_MAX, ANCHOR_OFFSET,
} from '../theme.js';
import { COMPENDIUM_DATA as CD } from '../../domain/compendium/generated/compendiumData.generated.js';
import { supportMailto } from '../../copy/support.js';
import { WholeLoopSchematic, TickDiagram } from './aboutSchematics.jsx';
import ForgeExactDemo from './ForgeExactDemo.jsx';
import FoundersRoll from './FoundersRoll.jsx';
import HouseColophon from '../organic/HouseColophon.jsx';
import { anchorFor } from '../../lib/aboutMapping.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { DOOR } from '../../lib/underDevelopment.js';
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';

// ── Presentational helpers ───────────────────────────────────────────────────
const PROSE = { fontSize: FS.md, color: SEC, lineHeight: 1.75, fontFamily: sans };

// THE ANCHOR LANDING OFFSET (theme.js ANCHOR_OFFSET: the painted arrow's header and
// hang plus one gutter; the derivation, never a sum, because the arrow scales with
// the page). Every band carries a
// PUBLISHED `#anchor`: the six manifesto fragments are live URLs, and /how-to?tab=
// and /compare* deep links are translated onto them. The painted header is sticky at
// top:0, so without a scroll margin each of those landings parks its <h2> UNDERNEATH
// the chrome — the reader arrives at a URL that names the section and a viewport that
// hides its heading. The guide page answered this at the split; this page did not,
// and all seven of its anchors were landing blind until the repair tail.
function Band({ id, eyebrow, title, children, first = false }) {
  const mobile = useIsMobile();
  return (
    <section id={id} style={{ maxWidth: PROSE_MAX, margin: '0 auto', scrollMarginTop: ANCHOR_OFFSET,
      padding: first ? '4px 0 0' : '40px 0 0' }}>
      {eyebrow && (
        <div style={{ fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 800, letterSpacing: '0.14em',
          textTransform: 'uppercase', color: GOLD_TXT, marginBottom: 6 }}>{eyebrow}</div>
      )}
      {title && (
        <h2 style={{ fontFamily: serif_, fontSize: FS['22'], fontWeight: 600, color: INK,
          margin: '0 0 14px', lineHeight: 1.2 }}>{title}</h2>
      )}
      {children}
    </section>
  );
}

function Caption({ children }) {
  return (
    <p style={{ fontSize: FS.sm, color: MUT, fontStyle: 'italic', textAlign: 'center',
      margin: '8px auto 0', maxWidth: 560, lineHeight: 1.55, fontFamily: sans }}>{children}</p>
  );
}

function Mechanism({ title, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <h3 style={{ fontFamily: serif_, fontSize: FS.lg, fontWeight: 600, color: INK, margin: '0 0 6px' }}>{title}</h3>
      <p style={{ ...PROSE, fontSize: FS.sm, margin: 0 }}>{children}</p>
    </div>
  );
}

const A = ({ href, children }) => (
  <a href={href} style={{ color: GOLD_TXT, textDecoration: 'underline', textUnderlineOffset: 3, fontWeight: 600 }}>{children}</a>
);

// ── The page ─────────────────────────────────────────────────────────────────
export default function AboutManifesto() {
  return (
    <div style={{ padding: '8px 0 8px' }}>
      {/* ── BAND 1 · HERO ──────────────────────────────────────────────────────
          The headline that used to live here is now the PAGE header's title
          (AboutWhatThisIs.jsx) — one h1 per page, per design §3. What remains is
          the seal and the lead paragraph. */}
      <Band id={anchorFor('hero')} first>
        {/* The seal moment — the large house device + the motto caption in type
            (owner placement: the About page opens under the maker's seal). */}
        <div style={{ marginBottom: 18 }}><HouseColophon size={56} /></div>
        <p style={{ ...PROSE, margin: '0 0 24px' }}>
          You set the conditions (terrain, trade, the pressures a region is under) and the engine
          derives a settlement that fits them: its institutions, its economy, its power
          structure, the secrets its people carry. The same seed yields the
          same world, every time, so the town you prepped last week is byte-for-byte the town at
          the table tonight.
        </p>
      </Band>
      <div style={{ maxWidth: 780, margin: '8px auto 0', padding: '0 8px' }}>
        <WholeLoopSchematic />
        <Caption>
          The engine derives the dossier; the dossier draws the maps; the AI narrates
          from that state and never writes to it; play sets the constraints for the next turn.
        </Caption>
      </div>

      {/* ── BAND 2 · THE PHILOSOPHY LADDER ─────────────────────────────────── */}
      <Band id={anchorFor('premise')} title="The premise">
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          Ask a table what happened after they burned the granary. In most worlds, nothing:
          the fire was a scene, and the scene is over. Here, the mill has no grain to turn, so
          flour is scarce, so bread prices climb next season, so the garrison that ate on credit
          starts to grumble. Nobody scripted that chain. It fell out of the same supply web that
          built the town in the first place.
        </p>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          That is <strong style={{ color: INK }}>constraint-driven worldbuilding</strong>. You
          constrain what is possible, and the settlement that comes out satisfies every constraint
          at once. It is meaningfully
          different from rolling on a table or picking from a list,
          and it is why the coherence holds up when players push on it.
        </p>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          When a settlement lacks what a player is looking for, the gap is part of the world. The
          frontier town has no one to lift a curse because no institution here provides one. So the
          party asks who would know someone who does, how far they would have to travel, and what it
          would cost to bring that help here.
        </p>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          Sometimes what comes out is not what you pictured. You imagined a cathedral town; the
          constraints gave you a garrison and a black market. That is not the tool arguing with you.
          It is a variation worth sitting with. Why didn&rsquo;t the church reach this far, and what
          fills the space where it didn&rsquo;t? In worldbuilding the unexpected result usually deepens
          the setting more than the expected one would have, precisely because you had to earn it.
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
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          Homebrew rarely dies for want of ideas. It dies of bookkeeping. A world of thirty places
          needs an economy, a cast of people with reasons and a history for each, all of it
          remembered a year later when the party doubles back. Here that work is done and kept true.
          You set the frame: the terrain, the trade, the pressures, what the place cares about. A whole
          town stands inside it, and from then on it is yours. Name it. Reroll the draft if
          it does not fit. Keep your own notes beside it. With Cartographer, rename anyone in it, add
          your own institutions and gods, and link your towns as neighbours.
          {/* The custom content page is closed (lib/underDevelopment.js): the mark at the sentence's end. */}
          <UnderDevelopmentMark doors={DOOR.CUSTOM_CONTENT} />
        </p>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          It is also somewhere to go. A city here is quarter after quarter of working houses, the
          mill, the forge, the church, the watch, and each has a named person in it who wants
          something. Ask where the smith&rsquo;s iron comes from and there is an answer. Ask who holds
          power and who stands against them and there is an answer to that too. Whichever way your
          players push, there is already something there, so you can say yes without checking your
          notes for a contradiction.
        </p>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          Hand them the town itself. A private link opens the players&rsquo; own page: the town as a
          visitor would know it, its trade, its services, who governs, the faces worth knowing. Your
          secrets are left out, and so is anything you choose to hide. They read it between sessions
          and arrive with plans. The link stays the same for the life of the town.
        </p>
      </Band>

      {/* ── BAND 4 · THE MECHANISM (tick diagram BEFORE the text) ──────────── */}
      <Band id={anchorFor('mechanism')} title="One tick, in dependency order">
        <div style={{ margin: '4px auto 6px', maxWidth: 780 }}>
          <TickDiagram />
          <Caption>
            Your seed, your constraints and the prior state feed one deterministic tick.
          </Caption>
        </div>
        <p style={{ ...PROSE, margin: '14px 0 14px' }}>
          The <A href="/compendium?tab=operations">operation registry</A> lists all{' '}
          {CD.operations.count} operations the engine can perform, each with its class and whether it
          can be undone.
        </p>
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          The simulation moves world-level state: economies, institutions, the powers and who holds
          them. It kills no named character: that story is yours to tell.
        </p>
        <p style={{ ...PROSE, margin: '0 0 18px' }}>
          The town map is drawn from the same settlement as the dossier.
        </p>
        <Mechanism title="The inputs">
          Your slider
          values, trade route, terrain, stress conditions, forced or excluded institutions, and
          neighbour relationships are all constraints, and the engine finds the most internally
          coherent settlement that satisfies all of them at once. Change one constraint and you get
          a systematically different settlement.
        </Mechanism>
        <Mechanism title="Sliders shift probability; supply chains create fragility">
          The five priority sliders don&rsquo;t guarantee institutions. They shift their probability
          and interact, so a high-Religion, low-Magic town tips toward heresy suppression. Production
          is sequential: a tannery needs hides, a leatherworker needs tanned leather, an armorer needs
          both leather and metal. Break one link and the downstream chain fails, which is why a
          prosperous settlement can be one burned mill away from decline.
        </Mechanism>
        <Mechanism title="Magic can stand in for a broken supply chain">
          A high-magic town gains arcane institutions, and its magic also buffers against
          material shortfall. Arcane supply can substitute for missing infrastructure, so a town with
          no farmland and no road access can still hold together on magic alone. Lower the magic and
          that same town tips into a viability warning. The dossier&rsquo;s viability view shows which
          supply chains are real and which are being propped up by magic or trade.
        </Mechanism>
        <Mechanism title="Prosperity is an output">
          You don&rsquo;t set how prosperous a town is. It falls out of export volume and value, the
          number of income sources, trade access, how complete the supply chains are, the safety
          profile, and the stresses in play. A comfortable-looking settlement can rest on a fragile
          base, and the viability view names exactly which of those factors are holding the number up
          and which are absent, so the decline is one you can see coming.
        </Mechanism>
        <Mechanism title="Stresses compound into new conditions">
          Two stresses together make a third, named thing. Famine in a politically fractured town
          isn&rsquo;t only scarcity. It is food distribution contested by powers, which changes who
          is hoarding, which bloc controls the grain, and where the danger sits. The dossier names the
          compound condition, not just its parts, so you always know what you are actually running.
        </Mechanism>
        <Mechanism title="Who your neighbour is changes the economy">
          A settlement is shaped by its neighbour before its own institutions are even chosen. A trade
          partner skews production toward complementary exports; a rival suppresses them; a patron
          leaves the town partly dependent on what the patron demands. Two identical configurations
          become two different economies depending on who sits next door.
        </Mechanism>
        <Mechanism title="Legitimacy and the ruling power">
          A power’s raw strength comes from its institutions and priorities, but effective power bends to how legitimate the governing authority is. When governance falters, the ruling power weakens and criminal strength grows to fill the gap. So every economic or military swing shifts who holds the town, through its legitimacy.
        </Mechanism>
        <Mechanism title="The causal variables">
          Once a campaign advances, {CD.causal.variableCount} live causal variables sit under every
          settlement (food security, public legitimacy, defense readiness, criminal opportunity,
          and the rest) each with a score, a band ({CD.causal.bands.join(' / ')}), and named
          contributors. Above them ride {CD.pressures.count} pressures: the directional strain on
          the settlement, each carrying its own reasons, so &ldquo;high external threat&rdquo; always names
          the deployment or the famine driving it. Advance time and they shift together: a war drains
          economic capacity, which lowers the settlement&rsquo;s strength, which feeds the drive back
          toward peace. That loop is why the war layer ends its own wars; peace is the equilibrium it
          returns to, not a script.
        </Mechanism>
        <Mechanism title="Every change carries a why-trace">
          Each tick writes a before-and-after diff over the causal variables, with the reasons the
          dossier shows beside every delta.
        </Mechanism>
      </Band>

      {/* ── BAND 5 · THE AI SECTION ────────────────────────────────────────── */}
      <Band id={anchorFor('ai')} title="Where the AI fits">
        <p style={{ ...PROSE, margin: '0 0 14px' }}>
          The optional features here use generative AI, and the architecture below limits what it
          can do.
        </p>
        <div style={{ border: `1px solid ${BOR}`, borderLeft: `3px solid ${SLATE}`,
          padding: '14px 16px', background: `${SLATE}0A`, marginBottom: 16 }}>
          <p style={{ fontSize: FS.sm, color: SEC, lineHeight: 1.7, margin: 0, fontFamily: sans }}>
            The AI works in three stages, and each stage has exactly one job. An analyst
            <strong style={{ color: SLATE_DEEP }}> reads </strong>
            the simulated state: the facts the engine already derived. A compiler
            <strong style={{ color: SLATE_DEEP }}> proposes </strong>
            table-ready prose or a plan, grounded in those facts. And only the deterministic engine
            <strong style={{ color: SLATE_DEEP }}> writes </strong>
            to canon, through the same named operations everything else uses.
          </p>
        </div>
        <p style={{ ...PROSE, fontSize: FS.sm, margin: '0 0 14px' }}>
          Because the brief the AI works from is coherent, the fiction it produces stays consistent
          across many queries. Everything it needs is in the brief.
        </p>
      </Band>

      {/* ── BAND 6 · THE CLOSE ─────────────────────────────────────────────── */}
      <Band id={anchorFor('close')} title="Examine it thoroughly">
        <p style={{ ...PROSE, margin: '0 0 16px' }}>
          This is a tool built by one person for people who take their worlds seriously, and it is
          built to be inspected. Open the <A href="/compendium">Compendium</A> and read the catalogs
          the engine renders from its own registries. If a fact in a town has no cause you can
          follow, tell us what you were looking at: use Feedback &amp; support in the footer, or write
          to <A href={supportMailto('A fact with no cause')}>our support inbox</A>. The terms of a
          purchase are on the <A href="/pricing">pricing page</A>.
        </p>
        <ForgeExactDemo />
        {/* The promised credits roll — dormant until a founder opts in (170). */}
        <FoundersRoll />
      </Band>
    </div>
  );
}

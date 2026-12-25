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
 * THE LONG PAGES (the owner's words of 21:55 UTC on 2026-12-21): the whole text of the page, letter for letter from the
 * approved page, in this order: what this is, with the one drawing (the loop); who we are (the owner, 2026-12-24); built from causes,
 * with the sample village's button and a picture of its dossier; how a settlement is forged; yours to keep and to change; when time
 * passes, under the page's one door mark; the comparison (about/CompareSection.jsx); check every cause. What waits for a door stands
 * behind that door's own switch.
 *
 * Voice: plain declarative sentences, concrete nouns (iA register). The staccato-
 * fragment style is retired except as the one deliberate blockquote handle. EVERY
 * number renders from the generated compendium artifact or a config constant — zero
 * hand-typed counts (the registry-render law reaches the marketing surface too).
 */

import { ANCHOR_OFFSET } from '../theme.js';
import { COMPENDIUM_DATA as CD } from '../../domain/compendium/generated/compendiumData.generated.js';
import { supportMailto } from '../../copy/support.js';
import { WholeLoopSchematic } from './aboutSchematics.jsx';
import ForgeExactDemo, { ForgeExactButton } from './ForgeExactDemo.jsx';
import AboutDossierPage from './AboutDossierPage.jsx';
import FoundersRoll from './FoundersRoll.jsx';
import HouseColophon from '../organic/HouseColophon.jsx';
import CompareSection from '../about/CompareSection.jsx';
import { anchorFor } from '../../lib/aboutMapping.js';
import { DOOR } from '../../lib/underDevelopment.js';
import { shownOperations } from '../../lib/underDevelopmentOperations.js';
import { compendiumOperationsShown } from '../../lib/compendiumOperationsGate.js';
import { FREE_SAVE_LIMIT } from '../../config/tierFacts.js';
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx'; import { POWERS_PAGE_OPEN } from '../townPages/powersPageOpen.js';

// ── Presentational helpers ───────────────────────────────────────────────────
// THE SITE GRAMMAR (SITE-PAGE ABOUT, the seventeenth chair, 2026-12-08): the page is
// composed in the grammar's devices under the root `.sg` (about/AboutWhatThisIs.jsx):
// each band a section of the reading prose under the grammar's rule, with its h2; the
// drawing a plate with its caption; the h3 points the grammar's h3 over prose.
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

const A = ({ href, children }) => <a href={href}>{children}</a>;

// ── The page ─────────────────────────────────────────────────────────────────
export default function AboutManifesto() {
  return (
    <>
      <Band id={anchorFor('hero')} first>
        {/* The seal moment: the large house device + the motto caption in type
            (owner placement: the About page opens under the maker's seal). */}
        <div style={{ marginBottom: 18 }}><HouseColophon size={56} /></div>
        <p>SettlementForge makes villages, towns and cities for game masters. You set the conditions: the terrain, the trade, the pressures on the region. A settlement is forged to fit them, with its institutions, its economy, who holds power and the secrets its people keep.</p>
        <p>You run it from its dossier: the pages that tell you who governs, what the place lives on, and why. They hold no stat blocks and no prices in coin, so they fit whatever fantasy game you play. What becomes of the place is for you and your table.</p>
      </Band>

      <Plate bare caption="You set the first. Each of the others is forged from what stands before it.">
        <WholeLoopSchematic />
      </Plate>

      {/* WHO WE ARE, in the maker's own voice (the owner, 21:23 to 22:14 UTC on 2026-12-24: their life and their group in short, "keeping private
          information" out; "feel free to refer to me as "First Chancellor""; British spelling; "remove all quotes from that section": they ask the reader, and
          answer some of it only further down; "remove ANYTHING that gives away typical tell tale signs of AI generation"). It is their own account in their own
          order, told plainly, so it keeps their long sentences. Every fact is one they gave for this page; the salt and the fishmongers stand for whatever a
          table asks. No name, no address and no employer of theirs is said. */}
      <Band id={anchorFor('who')} title="Who we are">
        <p>Hi, you can call me First Chancellor. I’m a lifelong nerd, I live out on the east coast of the USA, and as a career I’m an environmental and climate change activist and lobbyist. I’ve been playing tabletop role-playing games for more than ten years, I run them too, and I really wanted to give my players an amazing experience, but I’m no Matt Mercer or Brennan Lee Mulligan. I don’t try to be. I’m absolutely horrible at improvisation, and a bit of a perfectionist, so I prepare to compensate.</p>
        <p>All of this started when I was a player. We’d be in a city and I’d ask, does this city have this, does that town have that, which probably seemed unrelated to the game master but made sense in my mind. In many cases they said no, because their mind was elsewhere or they thought what I was asking was inconsequential, which is fair, it does distract from the story. And I don’t argue with a game master who’s trying to make a fair and fun game for everyone, that’s rule number one. But what would it have taken for them to say sure? I think they just couldn’t see how the whole place fits together, and nobody wants to halt the game for five or ten minutes to think it through.</p>
        <p>I heard once that these games have three pillars, combat, roleplay and exploration, and I feel like the last one is sometimes underused, in games I’ve played and in games I’ve run, and I get why. You’re juggling it with your life and everything else there is to prep, and since it’s up to the players whether they explore or not, the convention is to give as few details as possible. Why would you flesh out a whole city if they might never look at it?</p>
        <p>When I say exploration I mostly mean freedom. Can I go to this shop, does this place have that, what if we buy up all the salt in town to make the bad guy nervous? You won’t have prepared for any of it, and it’s not easy to improvise, or more importantly to connect it all on the spot. If you do buy up the salt then the fish won’t keep, so now the fishmongers are involved.</p>
        <p>What matters most to me is that it’s cohesive, that everything has its place in the world and one thread can pull on another one, directly or indirectly. I want to build towns that make logical sense and give you the feeling of, this was already here. Cities are the most difficult for that. An inn by the road is easier because it’s contained and your players can only do so much damage there, but worlds revolve around their big cities, and those should be packed with people who have ties to the rumours and the markets and the secrets. When was the last time you played in one like that? I can think of a few, the really ambitious ones with a lot of official and third-party books behind them, and that’s about it.</p>
        <p>So I set out to make a tool that would take some of that load off me and give me and my players a world we could fully exploit. I’ve been working on it since late 2025 and my group has been helping me with it. And yes, it fleshes out the whole city even if nobody ever looks at it, I can’t help it. It’s quick though, and it’s there whenever you want it, and it helps us discover the world, even the one that lives only in my head, which has a lot in it I didn’t know about. Then I thought, let’s bring it to the world.</p>
      </Band>

      <Band id={anchorFor('premise')} title="Built from causes">
        <p>Your players burn the granary. In most games nothing comes of it: the fire was a scene, and the scene is over.</p>
        <p>Here you know what the fire cost, because the dossier says what the granary was worth. It could feed the town for months behind a shut gate. Without it, the town has what is in its kitchens, and that lasts weeks.</p>
        <p>Now add a famine. The harvest fails, so the town grows poor and unsafe, until few still accept its council’s right to rule. The people who hold the last of the grain become a power of their own, the Grain Holders.</p>
        <p>Nobody wrote that chain. It falls out of the same rules that built the town.</p>
        <p>Rather see one than read about it? This button forges a small mountain village, the same one for everyone. You need no account.</p>
        <ForgeExactButton />
      </Band>

      <Band id={anchorFor('mechanism')} title="How a settlement is forged">
        <p>The granary was there because you asked for a town. A village keeps none.</p>
        <h3>What you set</h3>
        <p>Size comes first. After it come the trade route, the terrain, what the land still yields, the regional threat and, if you want one, a crisis. Change any of them and you get a different settlement.</p>
        <p>Five priorities sway which institutions a settlement gets: Economy, Military, Magic, Religion and Crime. Raise Religion and a monastery becomes likelier, not certain. The five act together too, so high Religion with low Magic can give you a settlement that hunts magic as heresy.</p>
        <p>Sometimes what comes out is not what you pictured. Play the settlement you were given, or forge another: force what must stand and exclude what must not.</p>
        <p>With a free account you can set all of this on a tablet or larger screen, or leave any of it to chance. On a phone you choose the size, and chance does the rest.</p>
        <h3>What follows from it</h3>
        <p>Say you marked the town’s grain fields as depleted. The mill and the taverns now depend on the grain that carts bring in.</p>
        <p>The town need not be poorer for all that, because the carts keep it fed. Its wealth comes from its road and its trades, from the weight you gave its economy, and from being fed and safe. So a comfortable town can rest on a fragile base, and this one rests on a road.</p>
        <p>Power is built the same way. Each power draws its strength from the institutions behind it, and the one that rules needs its standing as well. Poverty, crime, hunger and weak defences wear that standing down, which is how a failed harvest reached the council.</p>
        <h3>What you can trace back</h3>
        <p>Start at the tavern. On “Economics” the dossier says: “Meals, ale and lodging here depend on grain brought in, which a siege, a closed road or a blockade would cut off.”</p>
        <p>Follow the bread back, on the same page, and you come to “Grain fields (depleted)”. That was your doing.</p>
        <AboutDossierPage />
        <p>“Power” does the same for the council: “Poverty and insecurity have cost the Town Council its standing.”</p>
        <p>Where magic stands in for a field or a road, the dossier marks it. Druids may coax a harvest from spent ground, and strong magic can supply a city that no road reaches. You can see what would fall if the magic failed.</p>
      </Band>

      <Band id={anchorFor('table')} title="Yours to keep and to change">
        <p>You can make up a town in an evening. The work is in keeping it: who ran the mill and what she wanted, still to hand when the party doubles back a year later.</p>
        <p>A saved settlement does the remembering, and a free account keeps {FREE_SAVE_LIMIT} of them. Your own notes stay with it, the burned granary among them.</p>
        <p>When you come back to one, “Foundations” sums the place up in {CD.causal.variableCount} measures, from its food to its law and order. Each has one word, such as “Strained”, and the weakest come first.</p>
        <p>You can change it too, though not on a phone: rename it and anyone in it, add or delete a person, put its story in your own words. Change its size, terrain or resources, add or remove an institution, a trade good or a crisis{POWERS_PAGE_OPEN ? ', or choose who rules' : ''}, and you see what else that changes before you save. Its Chronicle keeps every change, and you can go back to a version from the last 30 days.</p>
        <h3>At the table</h3>
        <p>Behind most of a town’s doors is a named person who wants something, from the granary keeper to the senior priestess. Ask where the smith’s iron comes from, or who holds power and who opposes them, and there is an answer. Whichever way your players turn, type the person, place or service they ask for: if the town has it, the dossier finds it.</p>
        <p>When a settlement lacks what a player looks for, the gap is part of the settlement. This town has no one to lift a curse, because none of its institutions can. So the party must ask who can, how far away they live, and what the help will cost.</p>
        <p>Hand your players the settlement. A private link opens their page: the settlement as a visitor knows it, with its trade, its services, who governs and the faces worth knowing. Your secrets are left out.</p>
      </Band>

      <Band id={anchorFor('time')} title="When time passes">
        <UnderDevelopmentMark doors={[DOOR.REALM, DOOR.CUSTOM_CONTENT]} block />
        <p>On its own, a settlement stays as you left it. In the Realm, the map your settlements share, you can let time run and read what changed and why. Burn the granary there and food runs shorter, and so does trust in the council.</p>
        <p>Neighbours trade there, and quarrel. A war drains the economy, which weakens the settlement, which pushes it back towards peace. No named character dies of it: that story is yours to tell.</p>
        <p>All of this comes with <A href="/pricing">Cartographer</A>, the paid plan. So do gods, guilds and goods of your own, and the Surveyor, the AI you ask about a settlement. The <A href="/roadmap">Roadmap</A> says what else is being built.</p>
      </Band>

      <CompareSection />

      <Band id={anchorFor('close')} title="Check every cause">
        <p>The <A href="/compendium">Compendium</A> lists what a settlement is forged from. If something in a settlement does not add up, write to Support, from your account or <A href={supportMailto('A fact with no cause')}>by email</A>, and say what you were looking at.</p>
        {/* Drawn only while the Compendium draws its Operations section (lib/compendiumOperationsGate.js; CURES AFTER 16, (32b),
            the chair's ruling of 14:43 UTC on 2026-12-19). */}
        {compendiumOperationsShown() && <p>The Compendium’s <A href="/compendium?tab=operations">Operations</A> lists the {shownOperations(CD.operations.entries).length} changes that can be made to your settlements, campaigns and account, each with its class and whether it can be undone.</p>}
        <ForgeExactDemo />
        <p>For one of your own, open “Forge”. Neither needs an account, and the <A href="/about/guide">Guide</A> takes it from there.</p>
        {/* The promised credits roll — dormant until a founder opts in (170). */}
        <FoundersRoll />
      </Band>
    </>
  );
}

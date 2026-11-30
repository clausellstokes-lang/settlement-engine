/**
 * tests/lint/partyPlacingLines.walker.test.js — POINT 128 U1 (PAGE-TRUTH, 2026-11-30): A LINE OF THE TOWN SAYS WHAT HAPPENS
 * THERE, NEVER WHO ARRIVES.
 *
 * THE OWNER'S RULE: the product is campaign-, setting- and DM-style-agnostic; a dossier supplies material, never a plot, and
 * never says what the DM did not give. A line that places the party ("The players arrive as this decision is being forced.",
 * "…a thread the party can pull.", "A guild merchant hired the party…") writes the DM's plot for them. COLD-READ PILOT 2
 * (SIZING.md (b), CONFIRMED on 900 + 900 births at b340f50a0) found one on the owner's page in 31.4% (C) and 36.0% (V) of
 * towns, and on the session screen in 12.6% and 16.2%: historyData.js (the infiltration hook alone, 16%), stressTypes.js
 * (7 of 15 crisis types), safetyProfile.js and power.generated.js. `crisisHooks.js` had already ruled such phrasing
 * "machinery" ("the DM decides what the players push on"). The rule the chair accepted (2026-11-30, Q3): where the rest
 * of the line stands, the party clause is deleted; where the party is the object, the act becomes the town's own; no new fact.
 *
 * WHAT THIS WALKS. Every quoted span (a '…', "…" or `…` literal, comments skipped) of every source module under src/data,
 * src/generators and src/domain, the trees that write a line of the town. A span that names the party (PARTY_RE) must be
 * one of two closed, exact-identity lists, keyed by file and text:
 *   - EXEMPT: the DM recorded it (a party impact, said back), another sense of the word, or a line addressed to the DM;
 *   - OWED: a party-placing line outside this unit, the twelfth chair's scope (ii) of 2026-11-30, INBOX point 128b.
 *     SHRINK-ONLY: a new party-placing line reds; an OWED line that is gone reds until its row is struck.
 * THE MUTANT: any of U1's fourteen lines put back (say "The players arrive as this decision is being forced.") reds it.
 * @enforcement-walker
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { DECREE_PARTY_DEED_POOLS } from '../../src/domain/display/stateProse/decreeProsePools.js';
import { STATE_LEAVES } from '../helpers/drawnProse.js';

const ROOT = join(__dirname, '..', '..');
const TREES = ['src/data', 'src/generators', 'src/domain'];
/** The party, named: the pilot's PARTY_RE (size.vocab.mjs), with "a party could", "a clever party may" and "my players". */
const PARTY_RE = /\b(the players|your players|my players|your party|the party|the PCs?|player characters?|adventurers like you|a (?:clever )?party (?:could|may)|you and your (?:companions|party|friends|group)|your (?:group|companions))\b/i;

/** @param {string} dir @param {string[]} out */
function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(js|jsx|mjs)$/.test(p)) out.push(p);
  }
  return out;
}
/** The quoted spans of one source line, raw ('…', "…", `…`; a span left open runs to the line's end; `//` ends the line). */
function spansOf(line) {
  const out = []; let q = null; let start = 0;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '\\') { i++; continue; } if (c === q) { out.push(line.slice(start, i)); q = null; } continue; }
    if (c === '/' && line[i + 1] === '/') break;
    if (c === "'" || c === '"' || c === '`') { q = c; start = i + 1; }
  }
  if (q) out.push(line.slice(start));
  return out;
}
/** Every span of the trees that names the party: `${file}\t${span}`. */
function partyLines() {
  const hits = [];
  for (const tree of TREES) {
    for (const file of walk(join(ROOT, tree))) {
      const rel = relative(ROOT, file).replace(/\\/g, '/');
      let inBlock = false;
      for (const line of readFileSync(file, 'utf8').split('\n')) {
        const t = line.trim();
        if (inBlock) { if (t.includes('*/')) inBlock = false; continue; }
        if (t.startsWith('/*')) { if (!t.includes('*/')) inBlock = true; continue; }
        if (t.startsWith('*') || t.startsWith('//')) continue;
        for (const s of spansOf(line)) if (PARTY_RE.test(s)) hits.push(`${rel}\t${s}`);
      }
    }
  }
  return hits.sort();
}

/**
 * Three EXEMPT spans are lines of the prose corpus, so they are COMPUTED from the shipped pools by key and vid, never quoted
 * (proseDrawnAnchors: a literal state-prose sentence in a test reds; the wording follows the corpus). A missing vid throws by name.
 * The decree pools are single-quoted in their source, so the span is the text with each apostrophe written `\\'`.
 */
const vidOf = (pool, vid, where) => {
  const found = (pool || []).filter((v) => v && v.vid === vid);
  if (found.length !== 1) throw new Error(`${where}: vid ${vid} not found exactly once (a vid is never renumbered)`);
  return found[0].text;
};
const deedLine = (poolKey, vid) => vidOf(DECREE_PARTY_DEED_POOLS[poolKey], vid, `DECREE_PARTY_DEED_POOLS.${poolKey}`).replace(/'/g, "\\'");
const stateLine = (leaf, blockId, poolKey, vid) => vidOf(STATE_LEAVES[leaf]?.[blockId]?.pools?.[poolKey], vid, `${leaf} ${blockId} ${poolKey}`);

/** EXEMPT: [file, why, span]. A line here never placed the party. */
const EXEMPT = [
  // the DM recorded it (a party impact, said back)
  ["src/domain/compendium/generated/compendiumData.generated.js", "the DM recorded it (a party impact, said back)", "Records the party's effect on the region as a world-pulse entry, so player action becomes part of the living world."],
  ["src/domain/display/humanizeEngineTokens.js", "the DM recorded it (a party impact, said back)", "The party brokered between them"],
  ["src/domain/display/humanizeEngineTokens.js", "the DM recorded it (a party impact, said back)", "The party inflamed things between them"],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "It came by the party\\'s hand, and the table only wrote it down."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "The party\\'s hand moved first here, and the table only noted it."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "It was suggested, and the party\\'s hand carried it through."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "It began as a suggestion, and the party acted on it."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "The Surveyor drew it up, and the party\\'s hand carried it out."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "It began as a Surveyor\\'s proposal and ended in the party\\'s hands."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "A power\\'s standing here was raised by the party\\'s hand."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "One of the town\\'s powers walks taller since the party took its side."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", deedLine('broker_relationship', 75)],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "The party stood between the two of them until the shouting stopped."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "What the town had been living under was lifted by the party\\'s hand."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "The thing everyone had learned to live with is simply gone, and the party saw to it."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "The trouble was blunted, though not ended, by the party\\'s hand."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "A person\\'s position in the town was advanced by the party\\'s hand."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "Somebody here stands further along than they did, and the party carried them."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "Something new settled on the town by the party\\'s hand."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "The town is living under something it was not living under before, and it arrived with the party."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", deedLine('inflame_relationship', 85)],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "Whatever the party did out there, the two of them stand further apart for it."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "The force behind the trouble was named at last, by the party\\'s hand."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "Somebody finally put a name to whoever is doing this, and the name came from the party."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "A person was taken out of the town\\'s affairs altogether by the party\\'s hand."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "One of the town\\'s own has no say in its affairs any more, and the party is the reason."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "The trouble that had its grip on the town was ended by the party\\'s hand."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "Whatever had been gnawing at the place, the party finished it, and the town knows whom to thank."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "A power\\'s standing here was cut down by the party\\'s hand."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "One of the town\\'s powers lost ground, and the party is why."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "The trouble was deepened by the party\\'s hand, whether or not that was the intent."],
  ["src/domain/display/stateProse/decreeProsePools.js", "the DM recorded it (a party impact, said back)", "What was bad got worse after the party passed through, and the town noticed."],
  ["src/domain/pendingEditsPreview.js", "the DM recorded it (a party impact, said back)", "${name}: would be backed by the party"],
  ["src/domain/worldPulse/partyImpactKinds.js", "the DM recorded it (a party impact, said back)", "The party ended an active stressor (broke the siege, cured the plague)."],
  ["src/domain/worldPulse/partyImpactKinds.js", "the DM recorded it (a party impact, said back)", "The party blunted but did not end a stressor."],
  ["src/domain/worldPulse/partyImpactKinds.js", "the DM recorded it (a party impact, said back)", "The party (or their failure) deepened a stressor."],
  ["src/domain/worldPulse/partyImpactKinds.js", "the DM recorded it (a party impact, said back)", "The party de-escalated a relationship between two settlements."],
  ["src/domain/worldPulse/partyImpactKinds.js", "the DM recorded it (a party impact, said back)", "The party escalated a relationship between two settlements."],
  ["src/domain/worldPulse/partyImpactKinds.js", "the DM recorded it (a party impact, said back)", "The party removed an active condition from a settlement."],
  ["src/domain/worldPulse/partyImpactKinds.js", "the DM recorded it (a party impact, said back)", "The party caused a new active condition."],
  ["src/domain/worldPulse/partyImpactKinds.js", "the DM recorded it (a party impact, said back)", "The party strengthened a power\\'s standing."],
  ["src/domain/worldPulse/partyImpactKinds.js", "the DM recorded it (a party impact, said back)", "The party weakened a power\\'s standing."],
  ["src/domain/worldPulse/partyImpactKinds.js", "the DM recorded it (a party impact, said back)", "The party advanced an NPC\\'s position."],
  ["src/domain/worldPulse/partyImpactKinds.js", "the DM recorded it (a party impact, said back)", "The party removed a key NPC (killed, exiled, captured)."],
  // another sense of the word (a party to a treaty, a side, gamblers, a holder)
  ["src/data/dossierCausalProse.generated.js", "another sense of the word (a party to a treaty, a side, gamblers, a holder)", "Terms were agreed at {settlement} for a place that had already changed hands, and the correction is still walking. The town will honour a clause about a town that no longer answers to the party that promised it."],
  ["src/data/dossierStateProse/warFaith.generated.js", "another sense of the word (a party to a treaty, a side, gamblers, a holder)", stateLine('warFaith', 'DS-WAR-4', 'Belligerent', 2)],
  ["src/data/people/titleSecretsPresentations.js", "another sense of the word (a party to a treaty, a side, gamblers, a holder)", "The players who lost the most would want their money back, and some of them would want more than money"],
  ["src/domain/display/settlementRumors.js", "another sense of the word (a party to a treaty, a side, gamblers, a holder)", "a court opening its books to the party it signed with"],
  ["src/domain/worldPulse/habitForkRegistry.js", "another sense of the word (a party to a treaty, a side, gamblers, a holder)", "grade a compromised payer against whether the leverage it minted ever produced anything for the party that holds it - HBF-40\\'s question over a yielded will, word for word, so the two close together"],
  // addressed to the DM, never a line of the town (a caption, the AI desk, the tool)
  ["src/data/roadmapLedger.js", "addressed to the DM, never a line of the town (a caption, the AI desk, the tool)", "Publish a world to the gallery as a player-safe view. The party reads the public projection; the private layer stays yours alone."],
  ["src/generators/steps/stepMetadata.js", "addressed to the DM, never a line of the town (a caption, the AI desk, the tool)", "Cast the named NPCs: rulers, power heads, plot-hook owners, and the merchant your players will ask about."],
  ["src/domain/ai/suggestedQuestions.js", "addressed to the DM, never a line of the town (a caption, the AI desk, the tool)", "What can I tell the players about ${name}?"],
  ["src/domain/ai/suggestedQuestions.js", "addressed to the DM, never a line of the town (a caption, the AI desk, the tool)", "What can I share with my players?"],
  ["src/domain/ai/suggestedQuestions.js", "addressed to the DM, never a line of the town (a caption, the AI desk, the tool)", "What can I share with my players?"],
  ["src/domain/aiCharter.js", "addressed to the DM, never a line of the town (a caption, the AI desk, the tool)", "party_impact kinds, campaign-scoped outcomes the party caused:"],
  ["src/domain/aiCharter.js", "addressed to the DM, never a line of the town (a caption, the AI desk, the tool)", "s account): \"The party"],
  ["src/domain/aiCharter.js", "addressed to the DM, never a line of the town (a caption, the AI desk, the tool)", "the town's opinion of the party"],
  ["src/domain/crisis/crisisPage.js", "addressed to the DM, never a line of the town (a caption, the AI desk, the tool)", "What the players see first"],
  ["src/domain/summary/tonightSheet.js", "addressed to the DM, never a line of the town (a caption, the AI desk, the tool)", "What the players test first"],
];

/** OWED (INBOX point 128b, the chair's scope (ii)): [file, span]. SHRINK-ONLY: strike a row when its line is cured; never add one. */
const OWED = [
  ["src/data/narrativeData.js", "The gates of ${r} are closed. There are people on the walls. This is not the relaxed watch of a settlement going about its day. These are people watching the treeline. A face shows at the grille of the small side gate, sees your group, and is gone."],
  ["src/data/traditionProse.js", "${x.name} failed badly this year, and the townsfolk are looking for someone to blame; a party could point that anger somewhere, or calm it."],
  ["src/data/traditionProse.js", "The failure of ${x.name} has soured the mood in ${x.town}; muttered blame is hardening into sides, and a clever party could tip it either way."],
  ["src/data/traditionProse.js", "${x.name} came apart this year. Someone profited from the disgrace, or arranged it. The party may be the ones to find out who."],
  ["src/data/traditionProse.js", "${x.town} set aside ${x.name} this year, and the older folk call it an ill omen: a rumour a party could confirm, dispel, or exploit."],
  ["src/data/traditionProse.js", "The setting-aside of ${x.name} has emboldened those who always resented it and alarmed those who need it kept. The party is caught between them."],
  ["src/data/traditionProse.js", "${x.name} was a triumph this year, and ${x.town} is thick with visitors, coin, and the cut-purses who follow both: the party arrives at the height of it."],
  ["src/data/traditionProse.js", "The triumph of ${x.name} has made ${x.town} the envy of its neighbours; someone means to spoil it, and the party may be the only ones who notice in time."],
  ["src/data/traditionProse.js", "${x.name} was traded away under the overlord and now survives only in secret; the party may be asked to help keep it or to stamp it out."],
  ["src/data/traditionProse.js", "The banned rite of ${x.name} is still kept behind closed doors in ${x.town}, and word of it has reached the wrong ears. The party arrives as the net tightens."],
  ["src/data/traditionProse.js", "${x.name} has returned to ${x.town} now the overlord is gone, but the first free keeping stirs up who collaborated and who resisted. The party is in the middle of it."],
  ["src/data/traditionProse.js", "${x.name}, brought by newcomers, has taken root in ${x.town}, and it chafes against the older custom; the party may be asked to broker, or to take a side."],
  ["src/data/traditionProse.js", "The settlers' rite of ${x.name} has grown too large for the old families of ${x.town} to ignore, and the friction is turning into something a party could be hired over."],
  ["src/domain/events/factionResponses.js", "A junior factor approaches the party with a fast-money proposition involving 'reorganized' goods."],
  ["src/domain/events/factionResponses.js", "A young acolyte begs the party to escort relief carts past hostile checkpoints."],
  ["src/domain/events/factionResponses.js", "A cleric quietly approaches the party with evidence of similar corruption inside the temple itself."],
  ["src/domain/events/factionResponses.js", "A captain offers the party gold to identify whoever set the fire: accuracy not strictly required."],
  ["src/domain/events/factionResponses.js", "A rookie watch member begs the party for help. They have evidence pointing higher up than anyone wants to look."],
  ["src/domain/events/factionResponses.js", "A wrongly-accused merchant offers the party a fortune to clear their name before the watch makes the charge stick."],
  ["src/domain/events/factionResponses.js", "A refugee family offers the party shelter in exchange for help getting past the watch checkpoint."],
  ["src/domain/events/factionResponses.js", "The captain offers the party a contract: track the raiders to their hideout."],
  ["src/domain/events/factionResponses.js", "A senior officer asks the party to look into the new captain\\'s background."],
  ["src/domain/events/factionResponses.js", "A shop owner who used to be untouchable approaches the party: they\\'ll pay anything for protection."],
  ["src/domain/events/factionResponses.js", "A cell leader offers the party a cut to silence a witness who saw too much during the granary fire."],
  ["src/domain/events/factionResponses.js", "A guild fixer offers the party impossible coin to escort a caravan along the secret route."],
  ["src/domain/events/factionResponses.js", "A guild contact wants the party to make sure a specific candidate becomes the next watch captain."],
  ["src/domain/events/factionResponses.js", "A refugee elder asks the party to help free a young relative from the guild\\'s grip."],
  ["src/domain/hookEscalation.js", "Direct intervention by the players."],
];

describe('POINT 128 U1: no line of the town places the party', () => {
  const found = partyLines();
  const exempt = EXEMPT.map(([f, , s]) => `${f}\t${s}`);
  const owed = OWED.map(([f, s]) => `${f}\t${s}`);

  it('every span that names the party is EXEMPT or OWED (a new one reds)', () => {
    expect(found.filter((h) => !exempt.includes(h) && !owed.includes(h))).toEqual([]);
  });

  it('the OWED list only shrinks: each row is still in the tree (strike it when cured)', () => {
    expect(owed.filter((h) => !found.includes(h))).toEqual([]);
  });

  it('the EXEMPT list is exact: each row is still in the tree', () => {
    expect(exempt.filter((h) => !found.includes(h))).toEqual([]);
  });

  it('exact, as a multiset (a span printed twice is listed twice), and never vacuous', () => {
    expect(found).toEqual([...exempt, ...owed].sort());
    expect(OWED.length).toBe(28); // INBOX point 128b at the cut: TRAD_HOOKS 12, factionResponses 14, hookEscalation 1, the arrival scene 1
  });
});
